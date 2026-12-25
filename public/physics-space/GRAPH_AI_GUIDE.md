# PhysicsSpace — Hướng dẫn cú pháp đồ thị & Schema URL

Tài liệu mô tả chuẩn cú pháp và định dạng URL của **PhysicsSpace**:
- **Máy tính đồ thị** (`#math?fn=...`)
- **Mô phỏng tương tác** (`#sim=<slug>&...`)
- **Các route khác** (`#home`, `#math/formulas`, `#chem/...`, `#mindmap`, `#study`, `#stories`, `#constants`, `?lang=`, `?q=`)

---

## 1. Định dạng URL chuẩn cho Máy tính đồ thị (`#math`)

```text
<BASE_URL>#math?fn=<EXPR_1>&fn=<EXPR_2>&fn=<EXPR_3>
```

- **`#math`**: mở trực tiếp **Máy tính đồ thị**.
- **Tham số query:** mỗi dòng biểu thức là một cặp `fn=<biểu_thức_đã_URL_encode>`.
  - Bộ đọc liên kết hỗ trợ thêm alias `expr=` và `f=`; định dạng chuẩn sử dụng `fn=`.
  - Biểu thức **phải được URL-encode** (`encodeURIComponent`):
    - khoảng trắng → `%20`
    - `+` → `%2B`
    - `(` `)` → `%28` `%29`
    - `^` → `%5E`
    - `,` → `%2C`
    - `=` → `%3D`
    - `<` `>` → `%3C` `%3E`
- **Giới hạn độ dài URL:**
  - Phần sau dấu `#` (**hash fragment**) không được gửi lên máy chủ.
  - Để đảm bảo tương thích trên nhiều ứng dụng chia sẻ, nên giữ tổng độ dài URL dưới ~2.000 ký tự.

---

## 2. Quy tắc cú pháp biểu thức đồ thị

### 2.1. Toán tử & hằng số
- Phép toán: `+`, `-`, `*`, `/`, `^` (lũy thừa), ngoặc tròn `(` `)`, giá trị tuyệt đối `|expr|`.
- Nhân ẩn: hỗ trợ `2x`, `ax`, `a(x+1)`, `ac_1`, `2sin(x)`.
- Hằng số: `pi` (π), `tau` (2π), `e` (cơ số tự nhiên).
- Biến trục hoành: `x`.

### 2.2. Hàm số hợp lệ
| Nhóm | Tên hàm |
|---|---|
| Lượng giác | `sin`, `cos`, `tan`, `cot`, `sec`, `csc` |
| Lượng giác ngược | `asin` / `arcsin`, `acos` / `arccos`, `atan` / `arctan`, `acot` / `arccot`, `asec` / `arcsec`, `acsc` / `arccsc` |
| Hyperbolic | `sinh`, `cosh`, `tanh`, `coth`, `sech`, `csch` |
| Hyperbolic ngược | `asinh` / `arcsinh`, `acosh` / `arccosh`, `atanh` / `arctanh` |
| Đại số & Mũ/Log | `abs`, `sqrt`, `cbrt`, `ln`, `log` (cơ số 10), `log2`, `exp` |
| Làm tròn / Tiện ích | `floor`, `ceil`, `round`, `sign`, `min(a, b)`, `max(a, b)`, `mod(a, b)` |

### 2.3. Biến tham số & biến có chỉ số dưới (Subscript)
- **Biến 1 chữ cái:** `a`, `b`, `c`, `k`, `m`, `n`, `t`, `w`... (mọi chữ cái khác `x`, `e`, `pi`, `tau`).
- **Biến có chỉ số dưới:** dạng `[chữ]_[chữ_hoặc_số]` như **`c_4`**, **`a_1`**, **`x_0`**, **`v_0`**, **`m_2`**.
  - Mỗi biến chỉ số dưới được xem là một tham số / thanh trượt độc lập.
  - `x` là biến trục hoành; `x_0`, `x_1` là tham số riêng biệt.
  - Hỗ trợ nhân ẩn trước biến chỉ số dưới (`ac_1` được hiểu là `a * c_1`).
- Ký tự hợp lệ: `0-9 a-z A-Z _ + - * / ^ ( ) { } | : . , = < > <= >= !=`.

### 2.4. Các dạng dòng biểu thức đặc biệt
| Dạng | Ví dụ cú pháp thô | Ghi chú |
|---|---|---|
| Hàm số tường minh | `y = x^2 - 2x + 1` hoặc `x^2 - 2x + 1` | Tiền tố `y =` hoặc `f(x) =` đều hợp lệ |
| Giá trị tuyệt đối | `|x - 2|` hoặc `abs(x - 2)` | Tự động chuẩn hóa và hiển thị LaTeX |
| Hàm từng đoạn / có điều kiện | `{x < 0: -x, x >= 0: x^2}` hoặc `{-1 < x < 2: sin(x), 0}` | Hỗ trợ điều kiện kép và render `\begin{cases}` |
| Phương trình hai biến (ẩn) | `x^2 + y^2 = 9`, `x^2/9 + y^2/4 = 1`, `y^2 = 4x` | Vẽ đường cong bằng Marching Squares |
| Bất phương trình hai biến | `x^2 + y^2 <= 9`, `y^2 > x` | Tô miền nghiệm + biên liền/đứt nét |
| Đồ thị tham số | `(cos(t), sin(t))` hoặc `x = cos(t), y = sin(2*t)` | Miền mặc định `0 ≤ t ≤ 2π`, chỉnh được dưới dòng lệnh |
| Tọa độ cực | `r = 2 + cos(3*theta)` hoặc `r = 3*sin(2*θ)` | Miền mặc định `0 ≤ θ ≤ 2π`, chỉnh được dưới dòng lệnh |
| Đường thẳng đứng | `x = 2`, `x = a`, `x = pi/2` | Vẽ đường thẳng đứng tại hoành độ cho trước |
| Bất phương trình | `y <= x^2`, `y > sin(x)`, `x >= -1` | Tô miền nghiệm trên mặt phẳng tọa độ |
| Điểm không tên | `(2, 3)` hoặc `(0, 1), (1, 3)` | Có thể kéo thả trực tiếp trên đồ thị |
| Điểm có tên | `A = (-2, 4)` hoặc `P(a, a^2)` | Kéo thả có **dính số nguyên** (bật/tắt trong ⚙ Cài đặt) |
| Hình học tọa độ | `segment((x1,y1), (x2,y2))`, `line((x1,y1), (x2,y2))`, `vector((x1,y1), (x2,y2))`, `circle((x0,y0), r)`, `polygon((x1,y1), (x2,y2), ...)` | Hỗ trợ tô màu & tùy chỉnh nét bằng `[...]` |
| Trường vectơ 2D | `field(P(x, y), Q(x, y))` | Ví dụ: `field(-y, x)`, vẽ lưới mũi tên chuẩn hóa theo độ lớn |

### 2.5. Tô màu & tùy chỉnh nét bằng hậu tố `[...]`
Mọi biểu thức (đặc biệt `polygon`, `circle`, `segment`, `line`, `vector`, hàm số, `field`) đều hỗ trợ khối `[...]` ở **cuối dòng** (phân cách thuộc tính bằng `,` hoặc `;`):

| Tùy chọn | Ví dụ | Ý nghĩa |
|---|---|---|
| Màu nhanh | `[#38bdf8]`, `[red]` | Đặt màu nét (và màu nền mờ mặc định) |
| `color:` / `stroke:` | `[stroke:#0f172a]` hoặc `[stroke:none]` | Màu viền; `none` / `0` để ẩn viền |
| `fill:` | `[fill:#fde2c4]` hoặc `[fill:none]` | Màu tô nền cho `polygon` / `circle` |
| `fill:<số>` / `opacity:` / `alpha:` | `[fill:0.95]` hoặc `[opacity:0.4]` | Độ mờ `0` – `1` |
| `width:` / `w:` | `[width:3]` | Độ dày nét vẽ (`0.5` – `12` px) |
| `dots:0` / `nodots` | `[nodots]` | Ẩn chấm tròn ở đỉnh/đầu mút |
| `dash` / `dashed` | `[dashed]` | Vẽ nét đứt |

- **URL-encode** khi nhúng vào `#math?fn=`:
  - `[` → `%5B`, `]` → `%5D`, `#` → `%23`, `:` → `%3A`, `,` → `%2C`.
- **Ví dụ:**
  - Đa giác tô màu, ẩn chấm đỉnh: `polygon((-3,1),(0,5),(3,1)) [fill:#e2e8f0, stroke:#1e293b, opacity:0.95, width:2, nodots]`
  - Đường tròn tô đặc: `circle((-1,0), 0.35) [fill:#38bdf8, stroke:#0284c7, opacity:1, nodots]`
  - Đoạn thẳng nét dày: `segment((-1,-2),(1,-2)) [stroke:#ef4444, width:3, nodots]`
  - Đa giác không viền: `polygon((-2,-1),(2,-1),(0,-3)) [fill:#fde2c4, stroke:none, opacity:1, nodots]`

---

## 3. Ví dụ chuỗi `#math?fn=...` (đã URL-encode)

Ghép sau địa chỉ gốc `<BASE_URL>`:

1. **Parabol, đường thẳng & điểm đánh dấu:**
   - Biểu thức: `x^2 - 2x - 1`, `x + 1`, `A = (-1, 0)`
   - Hash query:
     ```text
     #math?fn=x%5E2%20-%202x%20-%201&fn=x%20%2B%201&fn=A%20%3D%20%28-1%2C%200%29
     ```

2. **Dao động điều hòa & vận tốc có tham số:**
   - Biểu thức: `a*sin(b*x+c)`, `a*b*cos(b*x+c)`
   - Hash query:
     ```text
     #math?fn=a%2Asin%28b%2Ax%2Bc%29&fn=a%2Ab%2Acos%28b%2Ax%2Bc%29
     ```

3. **Dao động tắt dần & đường bao:**
   - Biểu thức: `exp(-0.2*x)*cos(3*x)`, `exp(-0.2*x)`, `-exp(-0.2*x)`
   - Hash query:
     ```text
     #math?fn=exp%28-0.2%2Ax%29%2Acos%283%2Ax%29&fn=exp%28-0.2%2Ax%29&fn=-exp%28-0.2%2Ax%29
     ```

4. **Sử dụng biến chỉ số dưới (`c_1`, `c_2`, `x_0`):**
   - Biểu thức: `c_1*(x - x_0)^2 + c_2`
   - Hash query:
     ```text
     #math?fn=c_1%2A%28x%20-%20x_0%29%5E2%20%2B%20c_2
     ```

---

## 4. Quy tắc xuất biểu thức & chế độ Import / Export Text

1. Mọi tên hàm phải nằm trong bảng mục 2.2 (`ln(x)`, `log(x)`, `sqrt(x)`, `pi`...).
2. Không sử dụng LaTeX thô (`\frac`, `\sin`, `\cdot`); dùng cú pháp ASCII (`sin(x)`, `(x+1)/(x-1)`, `x^2`).
3. Khi có nhiều tham số cùng loại, ưu tiên biến chỉ số dưới (`a_1`, `a_2`, `c_0`, `x_0`...).
4. Chọn định dạng theo số lượng dòng:
   - **Tối đa 20 dòng:** xuất 1 chuỗi `#math?fn=...` đã URL-encode.
   - **Trên 20 dòng:** xuất định dạng **Import Text** (không cần URL-encode).

### 4.1. Định dạng Import / Export Text
Mở **Công cụ nâng cao** (nút biểu tượng lưới 4 ô ở thanh công cụ dọc bên phải `#math`) → **Workspace & Vật lý** → **Nhập Text** hoặc **Xuất Text**.

- Xuất dạng khối văn bản thuần, mỗi biểu thức một dòng riêng.
- Dòng bắt đầu bằng `#` hoặc `//` là ghi chú phân lớp và được bỏ qua khi nhập.
- **Thứ tự vẽ từ sau ra trước** (dòng trên vẽ trước, dòng dưới vẽ đè lên trên).
- Gắn hậu tố `[fill:#..., stroke:#..., opacity:..., width:..., nodots]` cuối từng dòng khi cần định dạng chi tiết.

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

Xem chi tiết quản lý Workspace tại `WORKSPACE_GUIDE.md`.

---

## 5. Schema URL cho mô phỏng tương tác (`#sim=`) & toàn bộ route

### 5.1. Cách router đọc URL (`parseRouteParams()`)
- Phần sau dấu `#` được tách theo `?` thành `head` (route chính) và `hashQuery` (`URLSearchParams`).
- Khi đọc tham số: ưu tiên `hashParams.get(k)`, nếu không có thì đọc từ `searchParams.get(k)`.
- Với `#sim=`: hỗ trợ cả `&` và `?` (`#sim=<slug>&c0=...&c1=...` hoặc `#sim=<slug>?c0=...&c1=...`).

### 5.2. Bảng các route được hỗ trợ
| Route | Chức năng | Ghi chú tham số |
|---|---|---|
| `#home` | Trang chủ | Có thể kèm `?q=<từ_khóa>` |
| `#sim=<slug>&...` | Mở mô phỏng tương tác | Hỗ trợ cả `?sim=<id>`, tham số điều khiển `key` hoặc `c0`, `c1`, ... |
| `#math?fn=<expr>&...` | Máy tính đồ thị | Lặp lại `fn=` cho từng dòng; alias: `expr=`, `f=` |
| `#math/formulas` | Tab Công thức Toán | Đạo hàm, nguyên hàm, tích phân, lượng giác |
| `#chem` / `#chem/ptable` | Hóa học — Bảng tuần hoàn | Mở tab `ptable` |
| `#chem/sims` | Hóa học — Mô phỏng | Mở tab `sims` |
| `#chem/ref` | Hóa học — Tra cứu | Mở tab `ref` |
| `#mindmap` | Sơ đồ tư duy | Mở toàn màn hình sơ đồ tư duy |
| `#study` | Tài liệu học tập | Mở mục tài liệu ôn tập |
| `#stories` | Chuyện các nhà vật lý | Có thể kèm `id=<storyId>` (ví dụ `#stories?id=newton`) |
| `#constants` | Hằng số vật lý | Mở bảng hằng số |

**Tham số toàn cục:**
- `lang=<vi_VN|en_US|de_DE|ru_RU>`: chuyển ngôn ngữ giao diện.
- `q=<từ_khóa>`: tự động điền và lọc ô tìm kiếm ở Trang chủ.

### 5.3. Quy tắc chuyển `id` mô phỏng sang `<slug>`
- Cắt bỏ tiền tố (nếu có): `v10_`, `v11_`, `v12_`, `khtn_`, `sc10_`, `sc11_`, `sc12_`, `dh_`.
- Thay dấu gạch dưới `_` thành gạch ngang `-` (ví dụ: `beats_sound` → `beats-sound`).
- Bộ đọc liên kết chấp nhận cả `id` gốc lẫn `slug` (không phân biệt hoa/thường).

### 5.4. Quy tắc tham số điều khiển của mô phỏng
- Mỗi control (`slider`, `select`, `toggle`) được ánh xạ theo thứ tự:
  1. `ctrl.key` (nếu khai báo `key` riêng), hoặc
  2. **`c0`, `c1`, `c2`, ...** theo thứ tự control được tạo trong `def.create(api)`.
- Định dạng giá trị hợp lệ:
  - **`slider`**: số thực (kẹp trong `[min, max]` theo `step`).
  - **`toggle`**: `1`, `0`, `true`, `false`, `on`, `off`, `yes`, `no` (khi ghi URL dùng `1` / `0`).
  - **`select`**: khớp đúng chuỗi `option.value`.

### 5.5. Ví dụ URL mô phỏng tương tác
- **Hiện tượng phách sóng âm (`beats_sound`)**:
  - `c0`: `f₁` (`min: 6`, `max: 20`, `step: 0.5`, mặc định `10` Hz)
  - `c1`: `f₂` (`min: 6`, `max: 20`, `step: 0.5`, mặc định `12` Hz)
  - URL mẫu:
    ```text
    <BASE_URL>#sim=beats-sound&c0=10&c1=12
    ```
  - Kèm ngôn ngữ tiếng Việt:
    ```text
    <BASE_URL>#sim=beats-sound&c0=14&c1=16&lang=vi_VN
    ```

Chỉ truyền `c0`, `c1`, ... khi xác định chính xác thứ tự control và miền giá trị của đúng mô phỏng; nếu không, chỉ xuất `<BASE_URL>#sim=<slug>`.
