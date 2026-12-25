# Ngân hàng đề local

`data/l9`, `data/l10`, `data/l11` và `data/l12` tiếp tục cung cấp dữ liệu cho các link cũ. `public/` và `src/` là nguồn của bản Astro. Chạy các lệnh Python dưới đây từ thư mục repo bằng Python 3.11 trở lên có FTS5.

```powershell
python scripts/check_catalog.py --assets D:/2TF529/2tf529-assets
python -m unittest discover -s scripts -p test_data_engine.py
python scripts/build_index.py --chunks-only
python scripts/data_engine.py <de_thi_full.json> --dry-run --legacy --report <bao-cao.json>
python scripts/data_engine.py <de_thi_full.json> --database <question-bank.sqlite> --legacy --asset-root D:/2TF529/2tf529-assets --rights-confirmed --report <bao-cao.json>
npm ci
npm run build
```

SQLite lưu đề, câu, đoạn dùng chung, thứ tự câu, đáp án gốc, nguồn ảnh và SHA-256 khi có bản ảnh local. Các ID nguồn và dữ liệu QA vẫn nằm trong SQLite. Thêm `--export-data <thu-muc-staging>` sau khi xác nhận quyền sử dụng và duyệt báo cáo để xuất đề đủ điều kiện. Kiểm tra bản xuất trước khi đưa vào `data/imported` và các chunk `*-unclassified*.json`. Chỉ xuất cả đề khi toàn bộ câu có trình hiển thị tương thích và đáp án hiện có đủ rõ để chấm. Đề thiếu một số đáp án vẫn có thể xuất với trạng thái một phần. Bản được xuất giữ lớp, năm, thời lượng và điểm trống nếu nguồn thiếu.

SHA-256 so sánh cấu trúc câu có thứ tự, nội dung, lựa chọn, khóa đáp án và đoạn dùng chung. Chuẩn hóa Unicode NFC, xuống dòng và khoảng trắng đầu cuối. Tên trùng được báo cáo riêng. Câu gần trùng và đáp án mâu thuẫn cần con người rà. Với ảnh, cùng SHA-256 nghĩa là byte giống nhau, mỗi địa chỉ và nguồn vẫn được lưu.

SQLite dùng transaction và khóa ngoại cho một lượt import. Giữ cơ sở dữ liệu ngoài repo và sao lưu tệp khi đóng kết nối trước khi thay nguồn đầu vào. Chạy lại cùng nguồn cập nhật theo ID và giữ nguyên các tệp JSON có nội dung giống nhau. Khôi phục bộ JSON bằng revision Git đã kiểm thử. Thư mục xuất trống giúp đối soát một snapshot mới khi bộ đề thay đổi hoặc loại bỏ đề.

`StudyData` là điểm vào đọc catalog, chủ đề và đề của frontend. Bản static truyền metadata theo lớp và môn. Các URL cũ tra qua ID map, còn các link catalog mới có đường dẫn đề trực tiếp. `catalog_page()` cung cấp truy vấn SQLite với bộ lọc kết hợp, FTS5 tiếng Việt và cursor ổn định của snapshot, 20–50 kết quả mỗi trang. Dùng cùng bộ lọc cho từng cursor.

Ở quy mô hàng triệu đề, đưa truy vấn catalog và tra ID vào API có snapshot version, cursor và chỉ mục tìm kiếm. API đọc metadata đã phân vùng, còn nội dung đề và ảnh nằm trong object storage theo version hoặc hash. Tải từng trang kết quả từ API qua `StudyData`. Chỉ đưa bộ lọc JavaScript phía trình duyệt vào các tập metadata nhỏ. SQLite và benchmark loopback giúp kiểm tra pipeline local. Độ trễ API, CDN, số lượng phân vùng và ngưỡng nén cần được đo trên hạ tầng dự kiến.
