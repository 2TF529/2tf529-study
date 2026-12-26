"""Check the static catalog against its source exams without changing data."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
from urllib.parse import unquote


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--assets", type=Path)
    args = parser.parse_args()
    root = args.root
    data = root / "data"
    exams = read(data / "index.json")
    ids = read(data / "id-map.json")
    explore = read(data / "explore-index.json")
    topics = read(data / "topic-index.json")
    grades = [grade for grade in read(data / "taxonomy.json")["grades"] if grade != "unclassified"]
    expected_paths = {e["id"]: e["file"] for e in exams}
    assert len(expected_paths) == len(exams), "Duplicate exam ID"
    assert ids == expected_paths, "ID map drift"
    assert Counter(e[0] for e in explore) == Counter(expected_paths.keys()), "Explore index drift"
    assert set(expected_paths.values()) == {
        path.relative_to(root).as_posix()
        for grade in grades for path in (data / grade).glob("*/*/*.json")
    }, "Exam file coverage mismatch"

    drift = {}
    for name, rows, field in (("explore", explore, 1), ("topic", topics, "grade")):
        for grade in grades:
            expected = [row for row in rows if row[field] == grade]
            path = data / "chunks" / f"{name}-{grade}.json"
            actual = read(path) if path.exists() else []
            if name == "explore":
                assert all(len(row) == 10 or row[10] == ids[row[0]] for row in actual), path
            if expected != ([row[:10] for row in actual] if name == "explore" else actual):
                drift[f"{name}-{grade}"] = [len(actual), len(expected)]
            subject_field = 2 if name == "explore" else "subjectSlug"
            for subject in read(data / "taxonomy.json")["subjects"]:
                partition = data / "chunks" / f"{name}-{grade}-{subject}.json"
                if partition.exists():
                    assert read(partition) == [row for row in actual if row[subject_field] == subject], partition

    answers = Counter()
    questions = {}
    cdn_paths = set()
    duplicate_question_ids = 0
    question_total = 0
    for e in exams:
        raw = (root / e["file"]).read_text(encoding="utf-8")
        exam = json.loads(raw)
        assert exam["id"] == e["id"], e["file"]
        assert len(exam["questions"]) == e["questionCount"], e["file"]
        question_total += len(exam["questions"])
        questions[e["id"]] = {q["id"] for q in exam["questions"]}
        duplicate_question_ids += len(exam["questions"]) - len(questions[e["id"]])
        for q in exam["questions"]:
            answers[(q["type"], "missing" if q.get("answer") in (None, "", []) else "present")] += 1
        cdn_paths.update(unquote(p) for p in re.findall(
            r'https://cdn\.jsdelivr\.net/gh/[^/@]+/2tf529-assets(?:@[^/]+)?/([^\s"\'<>?\\]+)', raw
        ))
    for t in topics:
        assert t["questionId"] in questions[t["examId"]], t
        assert t["examFile"] == ids[t["examId"]], t

    imported = []
    imported_manifest = data / "imported/manifest.json"
    if imported_manifest.exists():
        imported = read(data / "chunks/explore-unclassified.json")
        manifest = read(imported_manifest)
        assert manifest["exams"] == len(imported)
        assert manifest["questions"] == sum(row[8] for row in imported)
        assert len({row[0] for row in imported}) == len(imported)
        imported_questions = {}
        for row in imported:
            exam = read(root / row[10])
            assert row[0] == exam["id"] and row[0] not in ids and row[1] is None
            assert row[8] == len(exam["questions"])
            imported_questions[row[0]] = {q["id"] for q in exam["questions"]}
            assert len(imported_questions[row[0]]) == row[8]
            for q in exam["questions"]:
                answer = q["answer"]
                if q["type"] == "single" and answer is not None:
                    assert answer in [choice[0] for choice in q["options"]], exam["id"]
                if q["type"] == "true_false" and answer is not None:
                    assert len(answer) == len(q["statements"]) and set(answer) <= {"D", "S"}, exam["id"]
                if q.get("passageId"):
                    assert q["passageId"] in exam["passages"], exam["id"]
        imported_topics = read(data / "chunks/topic-unclassified.json")
        assert all(row["questionId"] in imported_questions[row["examId"]] for row in imported_topics)
    hts = []
    hts_root = data / "hts"
    if (hts_root / "manifest.json").exists():
        hts = read(hts_root / "explore-index.json")
        hts_ids = read(hts_root / "id-map.json")
        hts_topics = read(hts_root / "topic-index.json")
        manifest = read(hts_root / "manifest.json")
        assert manifest["exams"] == len(hts) == len(hts_ids)
        assert manifest["questions"] == sum(row[8] for row in hts)
        assert len({row[0] for row in hts}) == len(hts)
        hts_question_ids = {}
        for row in hts:
            exam = read(root / row[10])
            assert row[0] == exam["id"] and row[0] not in ids and hts_ids[row[0]] == row[10]
            assert row[1] == (exam["grade"] or "unclassified") and row[8] == len(exam["questions"])
            assert row[2] == exam["subjectSlug"] and row[3] == exam["examType"]
            hts_question_ids[row[0]] = {q["id"] for q in exam["questions"]}
            assert len(hts_question_ids[row[0]]) == row[8]
            for q in exam["questions"]:
                answer = q["answer"]
                if q["type"] == "single" and answer is not None:
                    assert answer in [choice[0] for choice in q["options"]], exam["id"]
                if q["type"] == "true_false" and answer is not None:
                    assert len(answer) == len(q["statements"]) and set(answer) <= {"D", "S"}, exam["id"]
                if q.get("passageId"):
                    assert q["passageId"] in exam["passages"], exam["id"]
            for image in re.findall(r'<img\b[^>]*\bsrc=["\']([^"\']+)', json.dumps(exam, ensure_ascii=False).replace(r'\"', '"'), re.I):
                assert image.startswith("/exam-media/") and (root / "public" / image.lstrip("/")).is_file(), row[0]
        assert all(h["questionId"] in hts_question_ids[h["examId"]] and hts_ids[h["examId"]] == h["examFile"]
                   for h in hts_topics)
        taxonomy = read(data / "taxonomy.json")
        for grade in taxonomy["grades"]:
            for subject in ["", *taxonomy["subjects"]]:
                scope = f"{grade}-{subject}" if subject else grade
                assert read(hts_root/"chunks"/f"explore-{scope}.json") == [
                    r for r in hts if r[1] == grade and (not subject or r[2] == subject)]
                assert read(hts_root/"chunks"/f"topic-{scope}.json") == [
                    r for r in hts_topics if r["grade"] == grade and (not subject or r["subjectSlug"] == subject)]
    stats = read(data / "stats.json")
    assert stats["examCount"] == len(exams) + len(imported) + len(hts)
    assert stats["questionCount"] == question_total + sum(row[8] for row in [*imported, *hts])

    missing = sorted(p for p in cdn_paths if args.assets and not (args.assets / p).is_file())
    print(json.dumps({
        "exams": len(exams), "questions": question_total, "chunkCountsActualExpected": drift,
        "importedExams": len(imported), "importedQuestions": sum(row[8] for row in imported),
        "htsExams": len(hts), "htsQuestions": sum(row[8] for row in hts),
        "duplicateQuestionIdsWithinExams": duplicate_question_ids,
        "answers": {" / ".join(key): count for key, count in answers.items()},
        "jsDelivrPaths": len(cdn_paths), "missingFromAssetClone": len(missing) if args.assets else None,
        "missingExamples": missing[:5],
    }, ensure_ascii=False, indent=2))
    return bool(drift)


if __name__ == "__main__":
    raise SystemExit(main())
