"""Transactional local question bank and adapter for the Telegram exam export."""
from collections import Counter
from contextlib import closing
import argparse
import hashlib
import json
from pathlib import Path
import re
import sqlite3
import unicodedata
import uuid
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SUBJECTS = {
    "Toán học": "toan", "Ngữ văn": "van", "Tiếng Anh": "anh", "Vật lý": "li",
    "Hóa học": "hoa", "Sinh học": "sinh", "Lịch sử": "su", "Địa lý": "dia",
    "Tin học": "tin", "Kinh tế và pháp luật": "gdktpl", "Tư duy Khoa học": "tong-hop",
}
TYPES = {"practice": "luyen-de", "mock": "thi-thu", "official": "de-chinh-thuc", "9study": "9study"}
SCHEMA = """
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS exams (
    id TEXT PRIMARY KEY, grade TEXT, subject TEXT NOT NULL, exam_type TEXT NOT NULL,
    year INTEGER, qa TEXT NOT NULL, source TEXT NOT NULL, title TEXT NOT NULL,
    duration_seconds INTEGER, digest TEXT NOT NULL, payload TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS exams_filter ON exams(grade, subject, exam_type, year, id);
CREATE INDEX IF NOT EXISTS exams_digest ON exams(digest);
CREATE TABLE IF NOT EXISTS passages (
    id TEXT PRIMARY KEY, content TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY, digest TEXT NOT NULL, type TEXT NOT NULL, content TEXT NOT NULL,
    chapter TEXT, topic TEXT, passage_id TEXT REFERENCES passages(id), payload TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS questions_digest ON questions(digest);
CREATE TABLE IF NOT EXISTS exam_questions (
    exam_id TEXT REFERENCES exams(id) ON DELETE CASCADE,
    position INTEGER NOT NULL, question_id TEXT REFERENCES questions(id),
    source_question_id TEXT, points REAL,
    PRIMARY KEY(exam_id, position)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS assets (
    locator TEXT PRIMARY KEY, sha256 TEXT, source TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS assets_digest ON assets(sha256);
CREATE TABLE IF NOT EXISTS user_attempts (
    id TEXT PRIMARY KEY, exam_id TEXT NOT NULL, completed_at TEXT, payload TEXT NOT NULL
);
CREATE VIRTUAL TABLE IF NOT EXISTS exam_search USING fts5(exam_id UNINDEXED, title, tokenize='unicode61 remove_diacritics 2');
CREATE TABLE IF NOT EXISTS engine_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
"""
ASSET = re.compile(r"""(?:src=["']|!\[[^\]]*\]\()((?:https://)[^\s"'<>\)]+)""", re.I)
TF_ANSWER = re.compile(r"([A-Z])\s*:\s*(True|False)", re.I)


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def canonical(value):
    if isinstance(value, str):
        return unicodedata.normalize("NFC", value.replace("\r\n", "\n").replace("\r", "\n")).strip()
    if isinstance(value, dict):
        return {key: canonical(val) for key, val in value.items()}
    if isinstance(value, list):
        return [canonical(val) for val in value]
    return value


def digest(value):
    return hashlib.sha256(dump(canonical(value)).encode("utf-8")).hexdigest()


def search_text(value):
    return "".join(c for c in unicodedata.normalize("NFD", value.lower()) if not unicodedata.combining(c)).replace("đ", "d")


def catalog_page(db, *, grade=None, subject=None, exam_type=None, year=None, query="", after="", size=40):
    """Local cursor contract. Reuse the same filters for subsequent pages."""
    tokens = re.findall(r"\w+", search_text(query))
    order = "exam_search.rowid" if tokens else "e.id"
    source = "exam_search JOIN exams e ON e.rowid = exam_search.rowid" if tokens else "exams e"
    values = [int(after or 0) if tokens else after]
    conditions = [f"{order} > ?", "e.qa IN ('legacy', 'web-ready')"]
    for column, value in (("grade", grade), ("subject", subject), ("exam_type", exam_type), ("year", year)):
        if column == "grade" and value == "unclassified":
            conditions.append("e.grade IS NULL")
        elif value is not None:
            conditions.append(f"e.{column} = ?")
            values.append(value)
    if tokens:
        conditions.append("exam_search MATCH ?")
        values.append(" ".join('"' + token + '"*' for token in tokens))
    size = max(20, min(size, 50))
    values.append(size + 1)
    matches = db.execute(f"""
        SELECT e.id, e.title, e.grade, e.subject, e.exam_type, e.year, e.duration_seconds, {order}
        FROM {source} WHERE {' AND '.join(conditions)} ORDER BY {order} LIMIT ?
    """, values).fetchall()
    return [row[:-1] for row in matches[:size]], str(matches[size - 1][-1]) if len(matches) > size else None


def initialize_search(db):
    if db.execute("SELECT 1 FROM engine_meta WHERE key='fts_rowid'").fetchone():
        return
    db.execute("DELETE FROM exam_search")
    db.executemany("INSERT INTO exam_search(rowid, exam_id, title) VALUES (?, ?, ?)", (
        (rowid, key, search_text(title)) for rowid, key, title in db.execute("SELECT rowid, id, title FROM exams")
    ))
    db.execute("INSERT INTO engine_meta VALUES ('fts_rowid', '1')")


def question_adapter(q, position, passages):
    kind = q["type"]
    content = q.get("question") or ""
    result = {
        "id": position, "content": content, "explanation": q.get("explanation"),
        "chuong": q.get("chapter"), "dang": q.get("topic"),
        "sourceQuestionId": q.get("questionId"), "sourceQuestionLinkId": q.get("eqId"),
        "sourceSection": q.get("section"),
    }
    group = q.get("groupContent")
    if group:
        key = digest(group)
        passages.setdefault(key, group)
        result["passageId"] = key
    options = q.get("options") or []
    labels = [str(o.get("label") or "").strip().upper() for o in options]
    supplied = q.get("correctAnswer")
    if kind == "MULTIPLE_CHOICE":
        if len(labels) < 2 or len(set(labels)) != len(labels) or any(not re.fullmatch("[A-Z]", label) for label in labels):
            return None, "invalid_options"
        result.update(type="single", options=[f"{label}. {opt.get('text') or ''}" for label, opt in zip(labels, options)])
        marked = [label for label, opt in zip(labels, options) if opt.get("isCorrect") is True]
        answer = str(supplied).strip().upper() if supplied is not None else ""
        if len(marked) > 1 or (answer and (answer not in labels or marked and answer != marked[0])):
            return None, "ambiguous_choice"
        result["answer"] = answer or (marked[0] if marked else None)
        result["answerProvenance"] = "correctAnswer" if answer else "isCorrect" if marked else None
    elif kind == "TRUE_FALSE_STATEMENT":
        if len(labels) < 2 or len(set(labels)) != len(labels) or any(not re.fullmatch("[A-Z]", label) for label in labels):
            return None, "invalid_statements"
        pairs = TF_ANSWER.findall(str(supplied or ""))
        answers = {key.upper(): "D" if value.lower() == "true" else "S" for key, value in pairs}
        if supplied and (len(pairs) != len(labels) or set(answers) != set(labels)
                         or TF_ANSWER.sub("", str(supplied)).strip("; \t\r\n")):
            return None, "ambiguous_true_false"
        result.update(type="true_false", statements=[o.get("text") or "" for o in options],
                      answer=[answers[label] for label in labels] if answers else None,
                      answerProvenance="correctAnswer" if answers else None)
    elif kind == "SHORT_ANSWER":
        answer = str(supplied).strip() if supplied is not None else ""
        result.update(type="short_answer", answer=answer or None,
                      answerProvenance="correctAnswer" if answer else None)
    else:
        return None, f"unsupported:{kind}"
    return (result, None) if content.strip() else (None, "empty_question")


def question_identity(question, passage, *, raw):
    return {
        "type": question["type"],
        "content": question.get("question" if raw else "content"),
        "options": question.get("options"),
        "statements": question.get("statements"),
        "answer": question.get("correctAnswer" if raw else "answer"),
        "passage": passage,
    }


def put_exam(db, *, exam_id, grade, subject, exam_type, year, title, duration, source, qa, payload, bank, raw):
    db.execute("DELETE FROM exam_questions WHERE exam_id = ?", (exam_id,))
    fingerprint = digest([item[0] for item in bank])
    db.execute("""
        INSERT INTO exams VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET grade=excluded.grade, subject=excluded.subject,
          exam_type=excluded.exam_type, year=excluded.year, qa=excluded.qa, title=excluded.title,
          duration_seconds=excluded.duration_seconds, digest=excluded.digest, payload=excluded.payload
    """, (exam_id, grade, subject, exam_type, year, qa, source, title, duration, fingerprint, dump(payload)))
    rowid = db.execute("SELECT rowid FROM exams WHERE id = ?", (exam_id,)).fetchone()[0]
    db.execute("DELETE FROM exam_search WHERE rowid = ?", (rowid,))
    db.execute("INSERT INTO exam_search(rowid, exam_id, title) VALUES (?, ?, ?)", (rowid, exam_id, search_text(title)))
    for position, (identity, q, passage) in enumerate(bank, 1):
        question_digest = digest(identity)
        chapter, topic = (q.get("chapter"), q.get("topic")) if raw else (q.get("chuong"), q.get("dang"))
        question_id = digest([question_digest, chapter, topic, q.get("explanation")])
        passage_id = digest(passage) if passage else None
        if passage_id:
            db.execute("INSERT OR IGNORE INTO passages VALUES (?, ?)", (passage_id, passage))
        db.execute("INSERT OR IGNORE INTO questions VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                   (question_id, question_digest, q["type"], identity["content"] or "", chapter, topic, passage_id, dump(q)))
        db.execute("INSERT INTO exam_questions VALUES (?, ?, ?, ?, ?)",
                   (exam_id, position, question_id, q.get("questionId" if raw else "id"), None))
    return fingerprint


def import_legacy(db, repo):
    for entry in json.loads((repo / "data/index.json").read_text(encoding="utf-8")):
        exam = json.loads((repo / entry["file"]).read_text(encoding="utf-8"))
        passages = exam.get("passages") or {}
        bank = [(question_identity(q, passages.get(q.get("passageId")), raw=False), q,
                 passages.get(q.get("passageId"))) for q in exam["questions"]]
        meta = {key: val for key, val in exam.items() if key not in {"questions", "passages"}}
        put_exam(db, exam_id=exam["id"], grade=exam["grade"], subject=exam["subjectSlug"],
                 exam_type=exam["examType"], year=exam["year"], title=exam["title"],
                 duration=round(exam["duration"] * 60) if exam["duration"] else None,
                 source=entry["file"], qa="legacy", payload=meta, bank=bank, raw=False)


def index_assets(db, repo, asset_root):
    for entry in json.loads((repo / "data/index.json").read_text(encoding="utf-8")):
        raw = (repo / entry["file"]).read_text(encoding="utf-8").replace(r'\"', '"')
        for locator in set(ASSET.findall(raw)):
            existing = db.execute("SELECT sha256 FROM assets WHERE locator = ?", (locator,)).fetchone()
            if existing and existing[0]:
                continue
            url = urlsplit(locator)
            match = re.fullmatch(r"/gh/[^/@]+/2tf529-assets(?:@[^/]+)?/(.+)", unquote(url.path))
            asset_digest = None
            if url.hostname == "cdn.jsdelivr.net" and match:
                path = (asset_root / match[1]).resolve()
                if path.is_relative_to(asset_root) and path.is_file():
                    with path.open("rb") as image:
                        asset_digest = hashlib.file_digest(image, "sha256").hexdigest()
            db.execute("""
                INSERT INTO assets VALUES (?, ?, ?)
                ON CONFLICT(locator) DO UPDATE SET sha256=excluded.sha256
            """, (locator, asset_digest, entry["file"]))


def import_source(db, records, authorized, existing_titles):
    seen_ids = set()
    seen_hashes = {}
    counts = Counter()
    results = []
    web_exams = []
    for exam in records:
        source_id = str(uuid.UUID(exam["examId"]))
        if source_id in seen_ids:
            raise ValueError(f"Repeated source ID: {source_id}")
        seen_ids.add(source_id)
        exam_id = "nguon-" + source_id
        source = "de_thi_full.json"
        subject = SUBJECTS[exam["subject"]]
        kind = TYPES[exam["examType"]]
        year = exam.get("year")
        duration = exam.get("durationSeconds")
        passages = {}
        questions = []
        bank = []
        flags = Counter()
        issues = []
        counts["title_collisions"] += canonical(exam["title"]).casefold() in existing_titles
        counts["count_mismatches"] += exam["totalQuestions"] != len(exam["questions"])
        for position, q in enumerate(exam["questions"], 1):
            counts["questions"] += 1
            counts["missing_correct_answer_field"] += "correctAnswer" not in q
            counts["missing_correct_answer_value"] += q.get("correctAnswer") in (None, "")
            counts["with_explanation"] += bool(q.get("explanation"))
            if q["type"] == "MULTIPLE_CHOICE":
                marked = sum(o.get("isCorrect") is True for o in q["options"])
                counts["choice_no_flag"] += marked == 0
                counts["choice_multiple_flags"] += marked > 1
            normalized, issue = question_adapter(q, position, passages)
            passage = q.get("groupContent")
            bank.append((question_identity(q, passage, raw=True), q, passage))
            if issue:
                issues.append({"position": position, "sourceQuestionId": q.get("questionId"), "reason": issue})
                flags[issue] += 1
                counts[issue] += 1
            else:
                counts["normalized_missing_answer"] += normalized["answer"] is None
                questions.append(normalized)
            for locator in ASSET.findall(dump(q).replace(r'\"', '"')):
                db.execute("INSERT OR IGNORE INTO assets VALUES (?, NULL, ?)", (locator, source))
        if not questions:
            flags["no_supported_questions"] += 1
        if not authorized:
            flags["rights_pending"] += 1
        duplicate_of = None
        if len(questions) == len(bank):
            web_hash = digest([question_identity(q, passages.get(q.get("passageId")), raw=False) for q in questions])
            legacy = db.execute("SELECT id FROM exams WHERE qa='legacy' AND digest=? LIMIT 1", (web_hash,)).fetchone()
            duplicate_of = (legacy[0] if legacy else None) or seen_hashes.get(web_hash)
            if duplicate_of:
                flags["exact_duplicate"] += 1
            else:
                seen_hashes[web_hash] = exam_id
        qa = "duplicate" if duplicate_of else "review" if flags else "web-ready"
        counts[qa] += 1
        meta = {key: val for key, val in exam.items() if key != "questions"}
        put_exam(db, exam_id=exam_id, grade=None, subject=subject, exam_type=kind, year=year,
                 duration=duration, source=source, title=exam["title"], qa=qa, payload=meta, bank=bank, raw=True)
        results.append({"id": exam_id, "title": exam["title"], "qa": qa, "flags": dict(flags),
                        "duplicateOf": duplicate_of, "declaredCount": exam["totalQuestions"],
                        "actualCount": len(bank), "issues": issues})
        if qa == "web-ready":
            keyed = sum(q["answer"] is not None for q in questions)
            web_exams.append({
                "id": exam_id, "grade": None, "subjectSlug": subject, "examType": kind,
                "year": year, "title": exam["title"], "duration": duration / 60 if duration else None,
                "durationSeconds": duration, "answerSource": "source" if keyed == len(questions) else "partial" if keyed else "missing",
                "source": {"file": source, "id": source_id, "slug": exam["slug"], "tier": exam["tier"]},
                "passages": passages, "questions": questions,
            })
    return web_exams, dict(counts), results


def write_json(path, value):
    content = dump(value)
    if path.is_file() and path.read_text(encoding="utf-8") == content:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(content, encoding="utf-8")
    temporary.replace(path)


def export_web(destination, exams, taxonomy, legacy):
    rows = []
    topics = []
    for exam in sorted(exams, key=lambda e: e["id"]):
        file = f"imported/{exam['subjectSlug']}/{exam['id']}.json"
        write_json(destination / file, exam)
        rows.append([exam["id"], None, exam["subjectSlug"], exam["examType"], exam["year"], "",
                     exam["title"], exam["duration"], len(exam["questions"]), exam["answerSource"], f"data/{file}"])
        for q in exam["questions"]:
            if q["chuong"]:
                topics.append({"grade": "unclassified", "subjectSlug": exam["subjectSlug"], "chuong": q["chuong"],
                               "dang": q["dang"] or "", "examId": exam["id"], "examFile": f"data/{file}",
                               "questionId": q["id"], "qtype": q["type"]})
    write_json(destination / "chunks/topic-unclassified.json", topics)
    write_json(destination / "chunks/explore-unclassified.json", rows)
    for subject in taxonomy["subjects"]:
        write_json(destination / f"chunks/explore-unclassified-{subject}.json", [row for row in rows if row[2] == subject])
        write_json(destination / f"chunks/topic-unclassified-{subject}.json", [row for row in topics if row["subjectSlug"] == subject])
    imported = {"version": digest(rows), "exams": len(rows), "questions": sum(row[8] for row in rows),
                "subjects": sorted({row[2] for row in rows})}
    write_json(destination / "imported/manifest.json", imported)
    secondary = destination / "hts/manifest.json"
    hts = json.loads(secondary.read_text(encoding="utf8")) if secondary.is_file() else {}
    write_json(destination / "stats.json", {
        "examCount": len(legacy) + imported["exams"] + hts.get("exams", 0),
        "questionCount": sum(row["questionCount"] for row in legacy) + imported["questions"] + hts.get("questions", 0),
        "subjectCount": len({row["subjectSlug"] for row in legacy} | set(imported["subjects"]) | set(hts.get("subjects", []))),
    })


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--database", type=Path)
    parser.add_argument("--legacy", action="store_true", help="Load existing exams before matching exact duplicates")
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--rights-confirmed", action="store_true")
    parser.add_argument("--export-data", type=Path)
    parser.add_argument("--report", type=Path)
    parser.add_argument("--asset-root", type=Path, help="Index and hash authorized local copies of legacy images")
    args = parser.parse_args()
    if not args.dry_run and not args.database:
        parser.error("--database is required outside dry-run")
    if args.export_data and (args.dry_run or not args.rights_confirmed):
        parser.error("Export requires a committed import and confirmed rights")
    records = json.loads(args.source.read_text(encoding="utf-8-sig"))
    legacy = json.loads((args.root / "data/index.json").read_text(encoding="utf-8"))
    titles = {canonical(e["title"]).casefold() for e in legacy}
    with closing(sqlite3.connect(":memory:" if args.dry_run else args.database)) as db:
        db.executescript(SCHEMA)
        with db:
            initialize_search(db)
            if args.legacy and not db.execute("SELECT 1 FROM exams WHERE qa='legacy' LIMIT 1").fetchone():
                import_legacy(db, args.root)
            web_exams, counts, results = import_source(db, records, args.rights_confirmed, titles)
            if args.asset_root:
                index_assets(db, args.root, args.asset_root.resolve())
                counts["asset_locators"], counts["assets_hashed"], counts["unique_asset_hashes"] = db.execute(
                    "SELECT count(*), count(sha256), count(DISTINCT sha256) FROM assets"
                ).fetchone()
            assert not db.execute("PRAGMA foreign_key_check").fetchone()
    if args.export_data:
        export_web(args.export_data, web_exams,
                   json.loads((args.root / "data/taxonomy.json").read_text(encoding="utf-8")), legacy)
    summary = {"source_exams": len(records), **counts,
               "web_questions": sum(len(exam["questions"]) for exam in web_exams)}
    if args.report:
        write_json(args.report, {"summary": summary, "exams": results})
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
