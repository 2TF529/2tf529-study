# Nuốt ngoại ngữ trên 2TF529

Điểm vào là `/nuot-ngoai-ngu.html`. Ba khóa là `/nuot-ngoai-ngu/kanji.html`, `/nuot-ngoai-ngu/hsk.html` và `/nuot-ngoai-ngu/topik.html`. Nội dung của ba ZIP và bốn CSV tham khảo không nằm trong build. Các bài tiếng Việt trong thư mục bài học do 2TF529 biên soạn cho bản này.

| Khóa | Bài học | Từ và cụm từ | Ngữ pháp | Đoạn đọc | Từ điển mở |
|---|---:|---:|---:|---:|---:|
| Kanji | 10 | 84 | 10 | 7 | 2.408 Kanji |
| HSK | 12 | 100 | 12 | 7 | 3.004 Hán tự |
| TOPIK | 11 | 92 | 11 | 7 | 11.111 Hanja có dữ liệu đọc Hàn và/hoặc Hán Việt |

Các cấp nhập môn N5, HSK 1 và TOPIK 1 có 6 chủ đề và 52 mục từ mỗi khóa. Học liệu mở rộng do 2TF529 biên soạn, giữ ID của mọi mục cũ. Ba bìa vector là minh họa gốc của 2TF529.

Mỗi khóa có một bài tự luyện đọc ba câu mở bằng engine đề thi hiện có. Các cấp học là lộ trình gợi ý cho nội dung mở đầu. Các nhãn JLPT trong KANJIDIC2 thuộc hệ cấp cũ, không phải danh sách Kanji N5–N1 chính thức. Từ điển chữ có thể có chú giải tiếng Anh hoặc âm Hán Việt, tùy trường có trong nguồn. Liên kết liên ngôn ngữ tra cùng ký tự, không suy diễn âm đọc hay nghĩa giống nhau.

## Nguồn và quyền phân phối

- **KANJIDIC2** bản `2026-360` của Electronic Dictionary Research and Development Group. Điều khoản [CC BY-SA 4.0 của EDRDG](https://www.edrdg.org/edrdg/licence.html). Đóng gói lại các trường đọc Nhật/Hàn, Hán Việt, nghĩa tiếng Anh và thông tin bộ/nét thành `ja-dict` và `ko-dict`.
- **KanjiVG**, © Ulrich Apel, [CC BY-SA 3.0](https://github.com/KanjiVG/kanjivg/blob/9b39713b8901dbd8ac7fc69d27935168e3e44553/README.md). Commit `9b39713b8901dbd8ac7fc69d27935168e3e44553`. Chọn hình chính, trích đường nét và thành phần vào JSON. [Giấy phép kèm bản phát hành](/language/licenses/KanjiVG-COPYING.txt).
- **Unicode Unihan 17.0.0**, © Unicode, Inc., [Unicode License](/language/licenses/Unicode-License.txt). Trích Pinyin, biến thể giản/phồn thể, bộ, âm Hán Việt và nghĩa tiếng Anh. Bộ Kangxi có 214 mục.
- **Make Me a Hanzi**, © 2016 Shaunak Kishore và © 1999 Arphic Technology Co., Ltd. Dữ liệu đồ họa theo [Arphic Public License](/language/licenses/Arphic-Public-License.txt). Commit `bddc96d41bef78427ed0e034e9f7e31d71fd1b92`. Đóng gói lại một tập con các đường viền và trung tuyến gốc, giữ hệ tọa độ nguồn. [Dữ liệu nguồn tương ứng](https://raw.githubusercontent.com/skishore/makemeahanzi/bddc96d41bef78427ed0e034e9f7e31d71fd1b92/graphics.txt). Từ điển riêng của Make Me a Hanzi không được nhập.

Trình đóng gói dùng `scripts/pack_open_language_data.py` với thư mục đầu vào có `kanjidic2.xml.gz`, `kanjivg.zip` tại commit trên, `Unihan.zip` và `graphics.txt` tại commit trên. Giấy phép dữ liệu dẫn xuất giữ theo từng nguồn. [Đối chiếu số nét](language-stroke-audit.md) phân biệt số nét được ghi và hình thực hành. Bản phát hành dùng nét KanjiVG cho tiếng Nhật, Arphic/Make Me a Hanzi cho tiếng Trung, và lưới luyện Hangul cho tiếng Hàn.

## Lưu trữ và giới hạn

IndexedDB `2tf529:language:progress` tách ba khóa. Tiến độ, sổ tay và SRS hoạt động trên trình duyệt và có bản sao lưu JSON. Cache tĩnh tối đa 9 gói, loại gói lớn hơn 1,5 MiB khỏi cache ghi bền vững. Xóa cache không chạm IndexedDB. Trình phát chỉ chọn giọng báo `localService` với đúng locale. Micro được xin sau nút Thu giọng và dừng khi rời màn hình; bản thu nằm trong tab.

Nhận diện hình dáng dùng gán tối ưu trên mọi chữ phù hợp trong bài đang học có số nét lệch tối đa hai. Kiểm tra thứ tự/chiều dùng đối chiếu tuần tự với đường nét của chữ đang chọn. Hai phép này mang tính luyện tập. Bài mở đầu chưa phải giáo trình đủ cấp. Chưa có dữ liệu pitch accent, đề chính thức mới, audio thu sẵn hay chấm nét Hangul.
