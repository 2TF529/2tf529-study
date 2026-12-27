import sqlite3
from contextlib import closing
import unittest

from data_engine import SCHEMA, catalog_page, digest, question_adapter, search_text


class EngineTests(unittest.TestCase):
    def test_canonical_hash(self):
        self.assertEqual(digest({"b": "e\u0301\r\n", "a": 1}), digest({"a": 1, "b": "é"}))
        self.assertNotEqual(digest(["Câu hỏi", "A"]), digest(["Câu hỏi", "B"]))

    def test_choice_needs_consistent_key(self):
        q = {"type": "MULTIPLE_CHOICE", "question": "Chọn đáp án", "options": [
            {"label": "A", "text": "Một", "isCorrect": True},
            {"label": "B", "text": "Hai", "isCorrect": True},
        ]}
        self.assertEqual(question_adapter(q, 1, {})[1], "ambiguous_choice")
        q["options"][1]["isCorrect"] = False
        self.assertEqual(question_adapter(q, 1, {})[0]["answer"], "A")
        q["correctAnswer"] = "B"
        self.assertEqual(question_adapter(q, 1, {})[1], "ambiguous_choice")
        q["options"][0]["isCorrect"] = False
        q["correctAnswer"] = None
        self.assertIsNone(question_adapter(q, 1, {})[0]["answer"])

    def test_true_false_explicit_false_and_passage(self):
        q = {"type": "TRUE_FALSE_STATEMENT", "question": "Hãy đánh giá", "groupContent": "Đoạn văn",
             "options": [{"label": "A", "text": "Một"}, {"label": "B", "text": "Hai"}],
             "correctAnswer": "A: True; B: False"}
        passages = {}
        translated, error = question_adapter(q, 1, passages)
        self.assertIsNone(error)
        self.assertEqual(translated["answer"], ["D", "S"])
        self.assertEqual(passages[translated["passageId"]], "Đoạn văn")
        q["correctAnswer"] = "A: True; A: False"
        self.assertEqual(question_adapter(q, 1, {})[1], "ambiguous_true_false")

    def test_cursor_and_accent_folded_search(self):
        with closing(sqlite3.connect(":memory:")) as db:
            db.executescript(SCHEMA)
            rows = [(f"a-{i:02}", "Động học") for i in range(42)]
            db.executemany("""
                INSERT INTO exams(id, grade, subject, exam_type, year, qa, source, title, digest, payload)
                VALUES (?, NULL, 'li', 'thi-thu', 2026, 'web-ready', 'test', ?, 'digest', '{}')
            """, rows)
            db.executemany("INSERT INTO exam_search VALUES (?, ?)", [(key, search_text(title)) for key, title in rows])
            first, cursor = catalog_page(db, query="dong hoc", grade="unclassified", size=20)
            second, tail = catalog_page(db, query="động học", grade="unclassified", after=cursor, size=20)
            third, end = catalog_page(db, query="Động học", grade="unclassified", after=tail, size=20)
            self.assertEqual([row[0] for row in first + second + third], [row[0] for row in rows])
            self.assertIsNone(end)


if __name__ == "__main__":
    unittest.main()
