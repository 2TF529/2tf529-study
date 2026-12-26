import tempfile
import unittest
from pathlib import Path

from PIL import Image

from import_hoclieusteam_md import html, media_references, parse_question, resolve_media


class MarkdownImportTests(unittest.TestCase):
    def test_choice_rejects_conflicting_key(self):
        question, reason = parse_question(
            "Trắc nghiệm nhiều lựa chọn", 1,
            "Thủ đô Việt Nam?\n- **A.** Hà Nội ✅\n- **B.** Huế\n\n**Đáp án:** B", None,
        )
        self.assertEqual(reason, "ambiguous_choice")
        self.assertIsNone(question["answer"])
        self.assertEqual(question["sourceAnswer"], "B")

    def test_true_false_preserves_subquestions_and_binary_source(self):
        question, reason = parse_question("Đúng/Sai", 7, """
Đọc mệnh đề:
- **a.** Điều một — **Đúng**
- **b.** Điều hai — **Sai**
""", None)
        self.assertIsNone(reason)
        self.assertEqual(question["answer"], ["D", "S"])
        question, reason = parse_question("Đúng/Sai", 8, """
Điện trường bằng không.
- **A.** Đúng
- **B.** Sai ✅

**Đáp án:** B
""", None)
        self.assertIsNone(reason)
        self.assertEqual(question["answer"], ["S"])
        self.assertEqual(question["statements"], ["Điện trường bằng không."])

    def test_image_source_url_is_distinct_from_external_or_missing_image(self):
        assets, issues = media_references("- Nguồn: https://example.org/anh.jpg\nNhắc tới hình học.", None)
        self.assertEqual((assets, issues), ({}, set()))
        self.assertEqual(media_references("Ảnh: /storage/exam/chart.png", None)[1], {"missing_image"})
        self.assertEqual(media_references("![Hình](https://example.org/chart.png)", None)[1], {"external_image"})
        self.assertEqual(media_references("Thẻ `<img src=\"https://example.org/x.png\">` dùng làm gì?", None)[1], set())
        with tempfile.TemporaryDirectory() as directory:
            local = Path(directory).resolve()
            Image.new("RGB", (2, 2), "white").save(local / "figure.png")
            asset, error = resolve_media("/figure.png", local)
            self.assertIsNone(error)
            self.assertEqual(asset[2], "png")
            self.assertEqual(resolve_media("/../figure.png", local)[1], "missing_image")

    def test_markdown_preserves_latex_inside_tables(self):
        rendered = html("| Đại lượng | Giá trị |\n|---|---|\n| Công | $$\\frac{F}{d}$$ |")
        self.assertIn("<table>", rendered)
        self.assertIn(r"$$\frac{F}{d}$$", rendered)


if __name__ == "__main__":
    unittest.main()
