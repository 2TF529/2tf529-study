"""Import the supplied HocLieuSteam Markdown and XLSX snapshot into 2TF529."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from contextlib import closing
from html import escape
from pathlib import Path
from urllib.parse import unquote, urlsplit
import hashlib
import json
import re
import shutil
import sqlite3

from markdown_it import MarkdownIt
from openpyxl import load_workbook
from PIL import Image

from data_engine import ROOT, SCHEMA, digest, initialize_search, put_exam, question_identity, search_text, write_json

EXAM = re.compile(r"^# (?P<title>[^\n]+)\n(?=\n*- Nguồn:[ \t]*https?://)", re.M)
HEADING = re.compile(r"^### Câu (?P<number>\d+) \((?P<kind>[^\n]+)\)[ \t]*$|^## (?P<section>[^\n]+)$", re.M)
FIELD = re.compile(r"^\*\*(Đáp án|Giải thích):\*\*[ \t]*", re.M)
OPTION = re.compile(r"^[-*] \*\*([A-Za-z])\.\*\*[ \t]*", re.M)
MEDIA = re.compile(
    r"""!\[[^\]\n]*\]\(\s*(?:<([^>]+)>|([^\s)]+))[^\n]*?\)|<img\b[^>]*>|^\s*Ảnh:\s*(\S+)|^\s*(!\[[^\]\n]*\]\[[^\]\n]*\])""",
    re.I | re.M,
)
SRC = re.compile(r"""\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))""", re.I)
IMAGE_CUE = re.compile(
    r"\b(?:nhu\s+(?:hinh(?: ve| minh hoa| ben| duoi| sau|\s+\d+)|do thi|bieu do|so do)|"
    r"(?:dua vao|quan sat|theo|xem)\s+(?:hinh ve|hinh minh hoa|do thi|bieu do|so do)|"
    r"(?:hinh(?: ve)?|do thi|bieu do|so do)\s+(?:ben (?:duoi|canh|tren|phai|trai)|sau day|duoi day|tren day|di kem|duoc cho ben))\b"
)
CODES = re.compile(r"```[^\n]*\n.*?^```[^\n]*|`[^`\n]*`", re.M | re.S)
MATH = re.compile(r"\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|(?<![\\$])\$(?!\$)[^\n$]+?(?<!\\)\$(?!\$)")
MD = MarkdownIt("commonmark", {"html": True, "breaks": True}).enable("table")
SUBJECTS = {
    "toan": ("toan", "math"), "van": ("ngu van", "literature", "van hoc"),
    "anh": ("tieng anh", "english", "ngu phap tieng anh"), "li": ("vat li", "vat ly", "physics"),
    "hoa": ("hoa hoc", "chemistry"), "sinh": ("sinh hoc", "biology", "di truyen hoc"),
    "su": ("lich su", "history"), "dia": ("dia li", "dia ly", "geography"),
    "tin": ("tin hoc", "tin", "mang may tinh", "tri tue nhan tao"),
    "gdktpl": ("giao duc kinh te va phap luat", "kinh te va phap luat", "kinh te phap luat",
               "civic education", "giao duc cong dan", "gdkt & pl", "gdkt&pl"),
    "gdqp": ("giao duc quoc phong", "quoc phong an ninh", "gdqp"),
    "cn-nn": ("cong nghe nong nghiep", "cong nghe trong trot", "cong nghe chan nuoi", "lam nghiep"),
    "cn-cn": ("cong nghe cong nghiep", "cong nghe co khi", "cong nghe dien", "ky thuat dien", "ki thuat dien",
              "co khi che tao", "cong nghe - co khi"),
}
SCHOOL_OTHER = {"middle-school", "university", "other", "language", "primary-school", "DOL_RELEASE"}
TYPES = {"PRACTICE": "luyen-de", "OFFICIAL": "de-chinh-thuc", "REFERENCE": "tham-khao",
         "Thi tốt nghiệp THPT": "totnghiep", "high-school": "chua-ro-loai"}
QUESTION_TYPES = {"Trắc nghiệm nhiều lựa chọn": "single", "Đúng/Sai": "true_false", "Trả lời ngắn": "short_answer"}
ID_PREFIX = "hts-"


def html(text):
    parts = []
    def protect(match):
        parts.append(escape(match[0], quote=False))
        return f"HTSMATHTOKEN{len(parts)-1}END"
    rendered = MD.render(MATH.sub(protect, text))
    return re.sub(r"HTSMATHTOKEN(\d+)END", lambda m: parts[int(m[1])], rendered)


def fingerprint(text):
    text = re.sub(r"</?(?:p|div|br|strong|em|span|table|thead|tbody|tr|td|th|b|i|ul|ol|li|sub|sup)\b[^>]*>",
                  " ", text or "", flags=re.I)
    from html import unescape
    return re.sub(r"\s+", " ", unescape(text)).strip()


def identity(q, passage):
    return question_identity({
        **q, "content": fingerprint(q["content"]),
        "options": [fingerprint(v) for v in q.get("options", [])] or None,
        "statements": [fingerprint(v) for v in q.get("statements", [])] or None
    }, fingerprint(passage) or None, raw=False)


def stock_fingerprints(root, legacy):
    for path in [*(root / row["file"] for row in legacy), *(root/"data/imported").glob("*/*.json")]:
        exam = json.loads(path.read_text(encoding="utf8"))
        passages = exam.get("passages") or {}
        normalized = [identity(q, passages.get(q.get("passageId"))) for q in exam["questions"]]
        yield digest(normalized), exam["id"]


def metadata(book):
    with closing(load_workbook(book, read_only=True, data_only=True)) as workbook:
        rows = iter(workbook.worksheets[0].values)
        keys = next(rows)
        result = {}
        for values in rows:
            data = dict(zip(keys, values))
            if data["URL"]:
                if data["URL"] in result:
                    raise ValueError("XLSX contains duplicate URLs")
                result[data["URL"]] = data
        return result


def classify(title, subject_label, index, flags):
    subject = search_text(subject_label.strip())
    matches = [name for name, aliases in SUBJECTS.items() if any(
        re.match(r"^" + re.escape(alias) + r"(?:$|\W)", subject) for alias in aliases
    )]
    if len(matches) != 1 or re.search(r"lich su\s*(?:/|va)\s*(?:dia|giao duc)|hoa hoc\s+11\s+va\s+vat li", subject):
        flags.add("subject_review")
    course = matches[0] if len(matches) == 1 else "chua-ro"
    title_plain = search_text(title)
    levels = set(re.findall(r"\b(?:lop|khoi|grade)\s*(9|10|11|12)\b", title_plain))
    aliases = SUBJECTS.get(course, ())
    if aliases:
        pattern = r"\b(?:" + "|".join(map(re.escape, aliases)) + r")\s+(?:lop\s+|khoi\s+)?(9|10|11|12)(?=\b|a\d)"
        levels.update(re.findall(pattern + r"(?!\s+(?:cau\b|de\s+[^-]|phut\b))", subject + "\n" + title_plain))
    if len(levels) > 1:
        flags.add("grade_conflict")
    grade = f"l{next(iter(levels))}" if len(levels) == 1 else None
    raw_type = index.get("EXAMTYPE")
    if raw_type in SCHOOL_OTHER:
        flags.add("outside_high_school")
    elif raw_type not in TYPES:
        flags.add("exam_type_review")
    kind = TYPES.get(raw_type, "chua-ro-loai")
    if re.search(r"\b(?:thi thu|de thi thu)\b", title_plain):
        kind = "thi-thu"
    elif re.search(r"\bthi tot nghiep thpt\b", title_plain):
        kind = "totnghiep"
    for pattern, prefix in ((r"giua\s+(?:hoc\s+)?ki", "giuaki"), (r"cuoi\s+(?:hoc\s+)?ki", "cuoiki")):
        term = re.search(pattern + r"\s*(ii|i|1|2)\b", title_plain)
        if term:
            kind = prefix + ("2" if term[1] in {"ii", "2"} else "1")
    return course, grade, kind


def resolve_media(value, asset_root):
    if not value:
        return None, "missing_image"
    url = urlsplit(value)
    if url.scheme or url.netloc or value.startswith("//"):
        return None, "external_image"
    logical = Path(unquote(url.path).lstrip("/"))
    if not asset_root or ".." in logical.parts or url.query or url.fragment:
        return None, "missing_image"
    pic = (asset_root / logical).resolve()
    if not pic.is_relative_to(asset_root) or not pic.is_file():
        return None, "missing_image"
    try:
        with Image.open(pic) as image:
            extension = {"PNG":"png","JPEG":"jpg","WEBP":"webp","GIF":"gif"}.get(image.format)
            width, height = image.size
            if not extension or width * height > 16_000_000 or pic.stat().st_size > 8_000_000:
                return None, "invalid_image"
            image.verify()
    except (OSError, ValueError, Image.DecompressionBombError):
        return None, "invalid_image"
    sha = hashlib.sha256(pic.read_bytes()).hexdigest()
    return (pic, sha, extension), None


def media_references(text, asset_root):
    found = {}
    issues = set()
    prose = CODES.sub("", text)
    for m in MEDIA.finditer(prose):
        raw = m[1] or m[2] or m[3]
        if not raw and m[0].lower().startswith("<img"):
            src = SRC.search(m[0])
            raw = next((v for v in src.groups() if v), None) if src else None
            if not raw:
                before = prose[prose.rfind("\n", 0, m.start())+1:m.start()]
                if re.search(r"\b(?:thẻ|tag|cú pháp)\b", before, re.I):
                    continue
        if raw in found:
            continue
        asset, error = resolve_media(raw, asset_root)
        if error:
            issues.add(error)
        else:
            found[raw] = asset
    return found, issues


def parse_question(kind, number, body, section):
    fields = list(FIELD.finditer(body))
    prompt = body[:fields[0].start()] if fields else body
    blocks = {field[1]:body[field.end():fields[i+1].start() if i+1<len(fields) else len(body)].strip()
              for i,field in enumerate(fields)}
    q = {"id": number, "type": QUESTION_TYPES.get(kind, kind), "answer": None,
         "explanation": blocks.get("Giải thích"), "chuong": None, "dang": None, "sourceSection": section,
         "sourceAnswer": blocks.get("Đáp án")}
    reason = None
    if kind in ("Trắc nghiệm nhiều lựa chọn", "Đúng/Sai"):
        markers = list(OPTION.finditer(prompt))
        if len(markers) < 2 or len({m[1].upper() for m in markers}) != len(markers):
            reason = "invalid_options"
        choices = [(m[1].upper(), prompt[m.end():markers[i+1].start() if i+1<len(markers) else len(prompt)].strip())
                   for i,m in enumerate(markers)]
        if markers:
            prompt = prompt[:markers[0].start()]
        if kind == "Trắc nghiệm nhiều lựa chọn":
            marked = [key for key,text in choices if re.search(r"✅\s*$",text)]
            labels = {k for k,_ in choices}
            answer = (blocks.get("Đáp án") or "").strip()
            if answer and answer not in labels or len(marked)>1 or (marked and answer and answer != marked[0]):
                reason = "ambiguous_choice"
            elif answer or marked:
                q["answer"] = answer or marked[0]
            q["options"] = [f"{key}. {re.sub(r'✅\s*$', '', text).strip()}" for key,text in choices]
        else:
            parsed = [re.search(r"\s+—\s+\*\*(Đúng|Sai)\*\*\s*$",value) for _,value in choices]
            binary = {key:{"dung":"D","sai":"S"}.get(search_text(re.sub(r"✅\s*$","",value)).strip(". "))
                      for key,value in choices}
            supplied = (blocks.get("Đáp án") or "").strip()
            marked = [key for key,value in choices if re.search(r"✅\s*$", value)]
            q["statements"] = [value[:match.start()].rstrip() if match else value
                               for (_,value),match in zip(choices,parsed)]
            if choices and all(parsed):
                q["answer"] = ["D" if m[1]=="Đúng" else "S" for m in parsed]
            elif len(binary) == 2 and set(binary.values()) == {"D","S"} and prompt.strip():
                q["statements"] = [prompt.strip()]
                prompt = "Xác định mệnh đề sau đúng hay sai."
                if len(marked) > 1 or supplied and supplied not in binary or (supplied and marked and supplied != marked[0]):
                    reason = "ambiguous_true_false"
                elif supplied or marked:
                    q["answer"] = [binary[supplied or marked[0]]]
            elif any(parsed) or supplied or marked:
                reason = "ambiguous_true_false"
    elif kind == "Trả lời ngắn":
        answer = blocks.get("Đáp án")
        if answer and ("\n" in answer or len(answer) > 100):
            reason = "non_exact_short_answer"
        else:
            q["answer"] = answer or None
    else:
        reason = f"unsupported:{kind}"
    q["content"] = prompt.strip()
    if not q["content"]:
        reason = "empty_question"
    if reason:
        q["sourceRaw"] = body
    return q, reason


def exam_records(doc, indexes, asset_root):
    headings = list(EXAM.finditer(doc))
    seen = set()
    for i,m in enumerate(headings):
        body = doc[m.end():headings[i+1].start() if i+1<len(headings) else len(doc)]
        body = re.sub(r"\n---\s*$","",body)
        title = m["title"].strip()
        field = dict(re.findall(r"^- (Nguồn|Môn|Năm|Thời gian|Tổng số câu|Có đáp án):[ \t]*(.*)$",body,re.M))
        url = field.get("Nguồn")
        if url not in indexes or url in seen:
            raise ValueError(f"MD/XLSX URL missing or repeated: {url!r}")
        seen.add(url)
        index = indexes[url]
        flags = set()
        question_issues = []
        kind_counts = Counter()
        assets, image_flags = media_references(body,asset_root)
        flags.update(image_flags)
        grade_fields = classify(title,field.get("Môn",""),index,flags)
        course, grade, exam_type = grade_fields
        if title != str(index.get("TITLE") or "").strip() or field.get("Môn","").strip()!=str(index.get("SUBJECT") or "").strip():
            flags.add("metadata_mismatch")
        year = int(index["YEAR"]) if str(index.get("YEAR") or "").isdigit() else None
        if year and not 2000 <= year <= 2027:
            flags.add("odd_year")
        duration = int(index["DURATION"])*60 if str(index.get("DURATION") or "").isdigit() and index["DURATION"] else None
        md_duration = re.fullmatch(r"(\d+)\s*phút", field.get("Thời gian",""))
        if (int(md_duration[1])*60 if md_duration else None) != duration or field.get("Năm","") != str(year or ""):
            flags.add("metadata_mismatch")
        if field.get("Có đáp án") != index.get("CO_DAP_AN"):
            flags.add("metadata_mismatch")
        markers = list(HEADING.finditer(body))
        preface = re.sub(r"^- (Nguồn|Môn|Năm|Thời gian|Tổng số câu|Có đáp án):.*$", "", body[:markers[0].start()], flags=re.M).strip() if markers else ""
        section = None
        section_passage = None
        questions = []
        passages = {}
        for j,h in enumerate(markers):
            segment = body[h.end():markers[j+1].start() if j+1<len(markers) else len(body)]
            if h["section"] is not None:
                section = h["section"]
                section_passage = segment.strip()
                continue
            number = len(questions)+1
            q, reason = parse_question(h["kind"],number,segment,section)
            q["sourceQuestionId"] = f"{index['SLUG']}:{number}"
            q["sourceNumber"] = int(h["number"])
            if section and re.match(r"^(?:chủ đề|chương|bài)\s+\d+\b", section, re.I):
                q["chuong"] = section
            kind_counts[h["kind"]] += 1
            if reason:
                flags.add(reason)
                question_issues.append([number,reason])
            passage = "\n\n".join(x for x in [preface, section_passage] if x)
            if passage:
                pid = digest(passage)
                passages[pid] = passage
                q["passageId"] = pid
            review = search_text(CODES.sub("",q["content"]))
            if not assets and not image_flags and IMAGE_CUE.search(review):
                flags.add("image_context_review")
                question_issues.append([number,"image_context_review"])
            questions.append(q)
        if len(questions) != int(index.get("SO_CAU_LAY_DUOC") or 0) or len(questions) != int(index.get("TOTALQUESTIONS") or 0) or str(len(questions)) != field.get("Tổng số câu"):
            flags.add("count_mismatch")
        if index.get("CO_DAP_AN")=="Không" and any(q["answer"] is not None for q in questions):
            flags.add("answer_metadata_mismatch")
        if not questions:
            flags.add("empty_exam")
        exam_id = ID_PREFIX + hashlib.sha256(url.encode()).hexdigest()[:24]
        yield {"id": exam_id, "grade": grade, "subjectSlug": course, "examType": exam_type, "year": year,
               "title": title, "durationSeconds": duration, "duration": duration/60 if duration else None,
               "source":{"url":url,"slug":index["SLUG"],"catalog":"hoclieusteam","subjectLabel":field.get("Môn",""),
                         "examType":index.get("EXAMTYPE"),"difficulty":index.get("DIFFICULTY")},
               "passages":passages,"questions":questions}, flags, question_issues, kind_counts, assets
    if seen != indexes.keys():
        raise ValueError("XLSX contains additional URLs absent from MD")


def render_exam(exam, sources):
    def markup(value):
        if value is None:
            return None
        for old, (_, sha, ext) in sources.items():
            value = value.replace(old, f"/exam-media/{sha}.{ext}")
        value = re.sub(r"(?im)(\b(?:thẻ|tag|cú pháp)\b[^\n]*?)(<img\b(?![^>]*\bsrc\s*=)[^>]*>)",
                       lambda match: match[1] + escape(match[2]), value)
        return html(value)
    questions = [{**{k:v for k,v in q.items() if k != "sourceRaw"},
                  "content":markup(q["content"]),"explanation":markup(q["explanation"])} for q in exam["questions"]]
    for q in questions:
        if "options" in q:
            q["options"] = [label + ". " + markup(text) for label,text in (x.split(". ",1) for x in q["options"])]
        if "statements" in q:
            q["statements"] = [markup(value) for value in q["statements"]]
    return {**exam,"questions":questions,"passages":{k:markup(v) for k,v in exam["passages"].items()}}


def export_web(taxonomy, exams, destination, source_root, assets, media_output):
    base = destination / "hts"
    expected = set()
    rows, topics, ids = [], [], {}
    for exam in sorted(exams,key=lambda e:e["id"]):
        path = f'hts/exams/{exam["subjectSlug"]}/{exam["id"]}.json'
        expected.add(destination / path)
        write_json(destination / path,exam)
        grade = exam["grade"] or "unclassified"
        ids[exam["id"]] = "data/"+path
        rows.append([exam["id"], grade, exam["subjectSlug"], exam["examType"], exam["year"], "",
                     exam["title"], exam["duration"], len(exam["questions"]), exam["answerSource"], "data/"+path])
        for q in exam["questions"]:
            if q["chuong"]:
                topics.append({"grade":grade,"subjectSlug":exam["subjectSlug"],"chuong":q["chuong"],"dang":q["dang"] or "",
                               "examId":exam["id"],"examFile":"data/"+path,"questionId":q["id"],"qtype":q["type"]})
    stale = set((base / "exams").glob("*/*.json")) - expected
    if stale:
        raise ValueError("Export target contains obsolete exams. Export into a clean staging directory.")
    write_json(base/"explore-index.json",rows)
    write_json(base/"topic-index.json",topics)
    write_json(base/"id-map.json",ids)
    manifest = {"version": digest(rows),"exams":len(rows),"questions":sum(row[8] for row in rows),
                "subjects":sorted({row[2] for row in rows})}
    write_json(base/"manifest.json",manifest)
    for grade in taxonomy["grades"]:
        for subject in ["", *taxonomy["subjects"]]:
            scope = f"{grade}-{subject}" if subject else grade
            write_json(base/"chunks"/f"explore-{scope}.json",
                       [row for row in rows if row[1]==grade and (not subject or row[2]==subject)])
            write_json(base/"chunks"/f"topic-{scope}.json",
                       [row for row in topics if row["grade"]==grade and (not subject or row["subjectSlug"]==subject)])
    old = json.loads((source_root / "data/imported/manifest.json").read_text(encoding="utf8"))
    legacy = json.loads((source_root / "data/index.json").read_text(encoding="utf8"))
    write_json(destination/"stats.json",{
        "examCount":len(legacy)+old["exams"]+manifest["exams"],
        "questionCount":sum(row["questionCount"] for row in legacy)+old["questions"]+manifest["questions"],
        "subjectCount":len(set(old["subjects"])|set(manifest["subjects"])|{row["subjectSlug"] for row in legacy}),
    })
    if assets and media_output:
        media_output.mkdir(parents=True,exist_ok=True)
        for local,sha,extension in assets.values():
            shutil.copyfile(local,media_output/f"{sha}.{extension}")


def run(args):
    indexes = metadata(args.xlsx)
    taxonomy = json.loads((args.root/"data/taxonomy.json").read_text(encoding="utf8"))
    legacy = json.loads((args.root/"data/index.json").read_text(encoding="utf8"))
    existing_titles={search_text(e["title"].strip()) for e in legacy}
    existing_titles.update(search_text(exam["title"].strip()) for path in (args.root/"data/imported").glob("*/*.json")
                           for exam in [json.loads(path.read_text(encoding="utf8"))])
    report = []
    counts = Counter()
    publish = []
    exported_assets = {}
    with closing(sqlite3.connect(args.database)) as db:
        db.executescript(SCHEMA)
        initialize_search(db)
        if not db.execute("SELECT 1 FROM exams WHERE qa='legacy' LIMIT 1").fetchone():
            raise ValueError("Use the current SQLite bank with the legacy collection already loaded.")
        existing = {digest: exam_id for digest,exam_id in db.execute(
            "SELECT digest,id FROM exams WHERE qa IN ('legacy','web-ready') AND id NOT LIKE 'hts-%'")}
        existing.update(stock_fingerprints(args.root,legacy))
        seen = {}
        for exam, flags, issues, types, assets in exam_records(args.md.read_text(encoding="utf-8-sig"),indexes,args.asset_root):
            counts["source_exams"]+=1
            questions = exam["questions"]
            counts["source_questions"]+=len(questions)
            counts["question_without_key"]+=sum(q["answer"] is None for q in questions)
            if search_text(exam["title"].strip()) in existing_titles:
                counts["title_collision"]+=1
            if any(kind.startswith("unsupported:") for kind in flags):
                counts["unsupported_exams"]+=1
            keyed = sum(q["answer"] is not None for q in questions)
            if not keyed:
                counts["exam_without_key"]+=1
            exam["answerSource"] = "source" if keyed == len(questions) else "partial" if keyed else "missing"
            # Match across HTML/Markdown whitespace and formatting, while keeping mathematical text and answer order.
            bank=[(identity(q,exam["passages"].get(q.get("passageId"))),q,exam["passages"].get(q.get("passageId"))) for q in questions]
            exact = digest([a for a,_,_ in bank])
            near = digest([dict(a,answer=None) for a,_,_ in bank])
            duplicate_of = existing.get(exact) or seen.get(exact)
            if duplicate_of:
                flags.add("exact_duplicate")
            if not flags:
                seen[exact]=exam["id"]
            if assets and not args.media_output:
                flags.add("local_image_export_disabled")
            if {"missing_image","external_image","invalid_image"} & flags:
                state = "images-rejected"
            elif flags - {"exact_duplicate"}:
                state = "review"
            elif duplicate_of:
                state = "duplicate"
            elif args.rights_confirmed:
                state = "web-ready"
            else:
                state = "rights-review"
            counts[state]+=1
            counts.update(flags)
            report.append({"id":exam["id"],"title":exam["title"],"source":exam["source"],"state":state,
                           "questions":len(questions),"withoutKey":len(questions)-keyed,"grade":exam["grade"],
                           "issues":issues,"flags":sorted(flags),"duplicateOf":duplicate_of,"contentWithoutAnswers":near,
                           "questionTypes":dict(types)})
            if not args.dry_run:
                if state == "web-ready":
                    publish.append(render_exam(exam,assets))
                    exported_assets.update(assets)
                put_exam(db,exam_id=exam["id"],grade=exam["grade"],subject=exam["subjectSlug"],exam_type=exam["examType"],
                         year=exam["year"],title=exam["title"],duration=exam["durationSeconds"],source=exam["source"]["url"],
                         qa=state,payload={k:v for k,v in exam.items() if k not in {"questions","passages"}},bank=bank,raw=False)
                for locator, (_, sha, _extension) in assets.items():
                    db.execute("INSERT OR REPLACE INTO assets VALUES (?, ?, ?)", (locator, sha, exam["source"]["url"]))
        if args.dry_run:
            db.rollback()
        else:
            assert not db.execute("PRAGMA foreign_key_check").fetchone()
            db.commit()
    if args.export_data:
        export_web(taxonomy,publish,args.export_data,args.root,exported_assets,args.media_output)
    payload = {"summary":dict(counts),"exams":report}
    write_json(args.report,payload)
    print(json.dumps(payload["summary"],ensure_ascii=False,indent=2))


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("md", type=Path)
    p.add_argument("xlsx", type=Path)
    p.add_argument("--database", type=Path, required=True)
    p.add_argument("--root", type=Path, default=ROOT)
    p.add_argument("--report", type=Path, required=True)
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--rights-confirmed", action="store_true")
    p.add_argument("--export-data", type=Path)
    p.add_argument("--asset-root", type=lambda path: Path(path).resolve(), help="Authorized source images, preserving the original relative paths")
    p.add_argument("--media-output", type=Path, help="Output directory served as /exam-media/")
    args = p.parse_args()
    if args.export_data and (args.dry_run or not args.rights_confirmed):
        p.error("Export requires a real import and confirmed distribution rights")
    run(args)
