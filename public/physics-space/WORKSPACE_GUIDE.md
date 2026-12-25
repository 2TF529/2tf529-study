# Hướng dẫn sử dụng Workspace & Vật lý

Tài liệu mô tả cách sử dụng mục **Workspace & Vật lý** trong **Công cụ nâng cao** (mở bằng nút biểu tượng lưới 4 ô ở thanh công cụ dọc bên phải màn hình **Máy tính đồ thị** `#math`).

---

## 1. Vị trí mở Workspace & Vật lý

1. Mở route `#math`.
2. Nhấn nút **Công cụ nâng cao** (biểu tượng lưới 4 ô màu xanh ngọc) trên thanh công cụ dọc bên phải đồ thị.
3. Mở mục **Workspace & Vật lý** trong ngăn kéo bên phải (hoặc nhấn **Mở rộng** để hiển thị toàn khung đồ thị dạng lưới 3 cột).
4. Nhấn phím `Esc` để thu gọn từ chế độ toàn khung về ngăn kéo, hoặc nhấn `Esc` lần nữa để đóng ngăn kéo.

---

## 2. Mô hình Vật lý nhanh

Các nút mẫu nạp sẵn hệ phương trình, tham số và khung nhìn tọa độ tương ứng:

| Tên mẫu | Nội dung chính | Tham số chính |
|---|---|---|
| **Dao động điều hòa** | Li độ, vận tốc và điểm động `M` | `A`, `w`, `p`, `t_0` (lặp) |
| **Sóng cơ truyền đi** | Sóng sin truyền theo thời gian và 2 biên `A`, `-A` | `A`, `k`, `w`, `t_0` (lặp) |
| **Chuyển động ném xiên** | Quỹ đạo tham số và điểm động `P` | `v_0`, `a_0`, `g`, `t_0` (lặp) |
| **Chuyển động tròn đều** | Đường tròn, vectơ bán kính và điểm `P` | `R`, `w`, `t_0` (lặp) |
| **Cộng hưởng RLC** | Đường đáp ứng biên độ theo tần số và tiệm cận cộng hưởng | `U`, `R`, `L`, `C` |
| **Dao động điện từ LC** | Điện tích, dòng điện và đường biên `q_0 * w` | `q_0`, `w` |

---

## 3. Quản lý nhiều Workspace

Dữ liệu Workspace được lưu cục bộ trong `localStorage` của trình duyệt (giới hạn tối đa 20 bản lưu gần nhất). Mỗi bản lưu bao gồm: danh sách biểu thức, màu sắc, trạng thái ẩn/hiện, khóa, ghi chú, miền xác định, tham số, cấu hình thanh trượt, tâm/tỷ lệ khung nhìn và bảng dữ liệu thống kê.

- **Lưu:** Nhập tên vào ô `Tên workspace mới...` rồi nhấn **Lưu**.
- **Chọn workspace:** Nhấn menu chọn danh sách workspace để chuyển đổi bản ghi.
- **Tải:** Nhấn **Tải** để nạp lại toàn bộ trạng thái của workspace đang chọn.
- **Xóa:** Nhấn **Xóa** để gỡ workspace đang chọn khỏi danh sách lưu cục bộ.
- **Khôi phục:** Nhấn **Khôi phục** để lấy lại bản tự động lưu gần nhất (nếu có).

---

## 4. Xuất đồ thị

- **Xuất SVG:** Tạo tệp đồ thị dạng vectơ `.svg`.
- **Xuất PDF:** Mở hộp thoại in / xuất tệp `.pdf` của khung đồ thị hiện tại.

---

## 5. Nhập Text / Xuất Text

Chức năng này dùng để sao lưu, chỉnh sửa hoặc nạp hàng loạt nhiều dòng biểu thức cùng lúc mà không bị giới hạn độ dài URL.

### 5.1. Mở hộp thoại
- Nhấn **Nhập Text** để dán nội dung nhiều dòng hoặc tải tệp (`.txt`, `.md`, `.graph`, `.csv`).
- Nhấn **Xuất Text** để xem toàn bộ danh sách biểu thức hiện tại kèm thẻ định dạng `[...]`, sau đó nhấn **Sao chép** hoặc **Tải .txt**.

### 5.2. Quy tắc định dạng Text
- Mỗi biểu thức nằm trên **một dòng riêng biệt**.
- Dòng trống được bỏ qua tự động.
- Dòng ghi chú bắt đầu bằng `#` hoặc `//` được bỏ qua khi biên dịch.
- Thứ tự vẽ tuân theo **từ trên xuống dưới** (dòng sau vẽ đè lên dòng trước).
- Tùy chọn **Thay thế toàn bộ danh sách hiện tại**:
  - Bật: xóa danh sách cũ và thay bằng nội dung mới nhập.
  - Tắt: nối thêm các dòng mới vào cuối danh sách hiện tại.

### 5.3. Hậu tố tùy chỉnh màu & nét `[...]`
Đặt khối `[...]` ở cuối dòng biểu thức, phân cách thuộc tính bằng `,` hoặc `;`:

| Thuộc tính | Ví dụ | Ý nghĩa |
|---|---|---|
| `[#<hex>]` / `[<tên_màu>]` | `[#38bdf8]`, `[red]` | Đặt màu nhanh cho nét vẽ |
| `stroke:` / `color:` | `[stroke:#0f172a]`, `[stroke:none]` | Màu viền hoặc ẩn viền (`none` / `0`) |
| `fill:` | `[fill:#fde2c4]`, `[fill:none]` | Màu tô nền cho `polygon` / `circle` |
| `opacity:` / `alpha:` / `fill:<số>` | `[opacity:0.95]` | Độ mờ trong khoảng `0` – `1` |
| `width:` / `w:` | `[width:2.5]` | Độ dày nét (`0.5` – `12` px) |
| `nodots` / `dots:0` | `[nodots]` | Ẩn chấm tròn ở đỉnh hoặc đầu mút |
| `dash` / `dashed` | `[dashed]` | Vẽ nét đứt |

### 5.4. Ví dụ tệp Text hợp lệ
```text
# Lớp 1: Nền
polygon((-3,1),(0,5),(3,1)) [fill:#e2e8f0, stroke:#1e293b, opacity:0.95, width:2, nodots]

# Lớp 2: Khối chính
polygon((-2,1),(2,1),(1.4,-2.5),(0,-3.3),(-1.4,-2.5)) [fill:#fde2c4, stroke:#9a6b4c, opacity:1, width:1.8, nodots]

# Lớp 3: Chi tiết trên cùng
circle((-0.8,-0.2), 0.35) [fill:#38bdf8, stroke:#0284c7, opacity:1, width:2, nodots]
circle((0.8,-0.2), 0.35) [fill:#38bdf8, stroke:#0284c7, opacity:1, width:2, nodots]
segment((-0.5,-1.9),(0.5,-1.9)) [stroke:#ef4444, width:2.5, nodots]
```
