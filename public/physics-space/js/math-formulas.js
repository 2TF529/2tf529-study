(() => {
  'use strict';

  // Dữ liệu công thức Toán học (Đạo hàm · Nguyên hàm & Tích phân · Lượng giác) từ Cơ bản đến Nâng cao
  const MATH_SECTIONS = [
    {
      id: 'deriv',
      title: 'Đạo hàm',
      short: 'Đạo hàm',
      color: '#2563eb',
      groups: [
        {
          name: 'Quy tắc tính đạo hàm',
          level: 'basic',
          items: [
            { label: 'Đạo hàm tại một điểm', tex: "f'(x_0) = \\lim_{\\Delta x \\to 0} \\frac{f(x_0 + \\Delta x) - f(x_0)}{\\Delta x}", note: 'Hệ số góc tiếp tuyến của đồ thị tại x₀' },
            { label: 'Tổng & Hiệu', tex: '(u \\pm v)\' = u\' \\pm v\'', note: '(k·u)\' = k·u\' với k ∈ ℝ' },
            { label: 'Tích & Thương', tex: "(u\\cdot v)' = u'v + uv', \\qquad \\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}", note: 'Điều kiện v(x) ≠ 0' },
            { label: 'Nghịch đảo', tex: "\\left(\\frac{1}{v}\\right)' = -\\frac{v'}{v^2}", note: 'Điều kiện v(x) ≠ 0' },
            { label: 'Hàm hợp (Chain Rule)', tex: '[f(u(x))]\' = f\'(u)\\cdot u\'(x) \\quad\\Leftrightarrow\\quad \\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}', note: 'Quy tắc cốt lõi khi giải toán và Vật lý' },
            { label: 'Hàm ngược', tex: "(f^{-1})'(y_0) = \\frac{1}{f'(x_0)}", note: 'Với y₀ = f(x₀), f\'(x₀) ≠ 0' }
          ]
        },
        {
          name: 'Bảng công thức đạo hàm (Sơ cấp ↔ Hàm hợp)',
          level: 'basic',
          kind: 'compare',
          cols: ['Đạo hàm của hàm sơ cấp', 'Đạo hàm của hàm hợp'],
          bands: [
            {
              rows: [
                { left: "(c)' = 0 \\quad (c\\text{: hằng số})", right: '' },
                { left: "(x^{\\alpha})' = \\alpha \\cdot x^{\\alpha-1}", right: "(u^{\\alpha})' = \\alpha \\cdot u^{\\alpha-1} \\cdot u'" },
                { left: "\\left(\\frac{1}{x}\\right)' = -\\frac{1}{x^2} \\quad (x \\ne 0)", right: "\\left(\\frac{1}{u}\\right)' = -\\frac{u'}{u^2} \\quad (u \\ne 0)" },
                { left: "(\\sqrt{x})' = \\frac{1}{2\\sqrt{x}} \\quad (x > 0)", right: "(\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}} \\quad (u > 0)" }
              ]
            },
            {
              rows: [
                { left: "(\\sin x)' = \\cos x", right: "(\\sin u)' = u' \\cdot \\cos u" },
                { left: "(\\cos x)' = -\\sin x", right: "(\\cos u)' = -u' \\cdot \\sin u" },
                { left: "(\\tan x)' = \\frac{1}{\\cos^2 x} \\quad (\\cos x \\ne 0)", right: "(\\tan u)' = \\frac{u'}{\\cos^2 u} \\quad (\\cos u \\ne 0)" },
                { left: "(\\cot x)' = -\\frac{1}{\\sin^2 x} \\quad (\\sin x \\ne 0)", right: "(\\cot u)' = -\\frac{u'}{\\sin^2 u} \\quad (\\sin u \\ne 0)" }
              ]
            },
            {
              rows: [
                { left: "(e^x)' = e^x", right: "(e^u)' = u' \\cdot e^u" },
                { left: "(a^x)' = a^x \\cdot \\ln a", right: "(a^u)' = u' \\cdot a^u \\cdot \\ln a" },
                { left: "(\\ln|x|)' = \\frac{1}{x}", right: "(\\ln|u|)' = \\frac{u'}{u}" },
                { left: "(\\log_a|x|)' = \\frac{1}{x \\cdot \\ln a}", right: "(\\log_a|u|)' = \\frac{u'}{u \\cdot \\ln a}" }
              ]
            }
          ],
          specials: [
            "\\left(\\frac{ax + b}{cx + d}\\right)' = \\frac{ad - bc}{(cx + d)^2}",
            "\\left(\\frac{ax^2 + bx + c}{dx + e}\\right)' = \\frac{adx^2 + 2aex + be - cd}{(dx + e)^2}",
            "\\left(\\frac{ax^2 + bx + c}{dx^2 + ex + f}\\right)' = \\frac{(ae - bd)x^2 + 2(af - cd)x + (bf - ce)}{(dx^2 + ex + f)^2}"
          ]
        },
        {
          name: 'Hàm lượng giác ngược & Hyperbolic',
          level: 'adv',
          items: [
            { label: 'Arcsin & Arccos', tex: "(\\arcsin x)' = \\frac{1}{\\sqrt{1-x^2}}, \\qquad (\\arccos x)' = -\\frac{1}{\\sqrt{1-x^2}}", note: '|x| < 1' },
            { label: 'Arctan & Arccot', tex: "(\\arctan x)' = \\frac{1}{1+x^2}, \\qquad (\\operatorname{arccot} x)' = -\\frac{1}{1+x^2}", note: 'Mọi x ∈ ℝ' },
            { label: 'Sinh & Cosh', tex: "(\\sinh x)' = \\cosh x, \\qquad (\\cosh x)' = \\sinh x", note: 'sinh x = (eˣ − e⁻ˣ)/2, cosh x = (eˣ + e⁻ˣ)/2' },
            { label: 'Tanh & Coth', tex: "(\\tanh x)' = \\frac{1}{\\cosh^2 x}, \\qquad (\\coth x)' = -\\frac{1}{\\sinh^2 x}", note: 'Với coth x cần x ≠ 0' },
            { label: 'Đạo hàm hàm ẩn', tex: "F(x,y) = 0 \\implies y' = -\\frac{F_x}{F_y}", note: 'Điều kiện F_y ≠ 0' },
            { label: 'Đạo hàm tham số', tex: "\\begin{cases} x = x(t) \\\\ y = y(t) \\end{cases} \\implies \\frac{dy}{dx} = \\frac{y'(t)}{x'(t)}", note: 'y\'\'ₓₓ = (y\'ₓ)\'_t / x\'(t)' }
          ]
        },
        {
          name: 'Đạo hàm cấp cao, Taylor & Định lý',
          level: 'adv',
          items: [
            { label: 'Công thức Leibniz', tex: "(u\\cdot v)^{(n)} = \\sum_{k=0}^{n} \\binom{n}{k} u^{(k)} v^{(n-k)}", note: 'Đạo hàm cấp n của một tích' },
            { label: 'Đạo hàm cấp n đặc biệt', tex: "(\\sin x)^{(n)} = \\sin\\!\\left(x + \\frac{n\\pi}{2}\\right), \\quad (\\cos x)^{(n)} = \\cos\\!\\left(x + \\frac{n\\pi}{2}\\right)", note: '(eᵃˣ)⁽ⁿ⁾ = aⁿeᵃˣ, (ln x)⁽ⁿ⁾ = (−1)ⁿ⁻¹(n−1)!/xⁿ' },
            { label: 'Khai triển Taylor', tex: "f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(x_0)}{n!}(x - x_0)^n", note: 'Tại x₀ = 0 gọi là chuỗi Maclaurin' },
            { label: 'Chuỗi Maclaurin phổ biến', tex: "e^x = \\sum_{n=0}^\\infty \\frac{x^n}{n!}, \\quad \\sin x = \\sum_{n=0}^\\infty \\frac{(-1)^n x^{2n+1}}{(2n+1)!}, \\quad \\cos x = \\sum_{n=0}^\\infty \\frac{(-1)^n x^{2n}}{(2n)!}", note: 'Xấp xỉ nhỏ: sin x ≈ x, cos x ≈ 1 − x²/2, eˣ ≈ 1 + x' },
            { label: 'Định lý Lagrange (MVT)', tex: "\\exists c \\in (a,b): \\; f'(c) = \\frac{f(b) - f(a)}{b - a}", note: 'f liên tục trên [a,b], khả vi trên (a,b)' },
            { label: "Quy tắc L'Hôpital", tex: "\\lim_{x \\to x_0} \\frac{f(x)}{g(x)} = \\lim_{x \\to x_0} \\frac{f'(x)}{g'(x)}", note: 'Áp dụng cho dạng vô định 0/0 hoặc ∞/∞' }
          ]
        }
      ]
    },
    {
      id: 'integ',
      title: 'Nguyên hàm & Tích phân',
      short: 'Nguyên hàm',
      color: '#059669',
      groups: [
        {
          name: 'Bảng công thức nguyên hàm (Cơ bản ↔ Mở rộng ax + b)',
          level: 'basic',
          kind: 'compare',
          cols: ['Nguyên hàm hàm cơ bản', 'Nguyên hàm mở rộng (ax + b)'],
          bands: [
            {
              rows: [
                { left: "\\int k\\,dx = kx + C \\quad (k\\text{: hằng số})", right: "\\int f(ax+b)\\,dx = \\frac{1}{a}F(ax+b) + C" },
                { left: "\\int x^{\\alpha}\\,dx = \\frac{x^{\\alpha+1}}{\\alpha+1} + C \\quad (\\alpha \\ne -1)", right: "\\int (ax+b)^{\\alpha}\\,dx = \\frac{1}{a}\\cdot\\frac{(ax+b)^{\\alpha+1}}{\\alpha+1} + C" },
                { left: "\\int \\frac{dx}{x} = \\ln|x| + C", right: "\\int \\frac{dx}{ax+b} = \\frac{1}{a}\\ln|ax+b| + C" },
                { left: "\\int \\frac{dx}{x^2} = -\\frac{1}{x} + C", right: "\\int \\frac{dx}{(ax+b)^2} = -\\frac{1}{a(ax+b)} + C" },
                { left: "\\int \\frac{dx}{\\sqrt{x}} = 2\\sqrt{x} + C", right: "\\int \\frac{dx}{\\sqrt{ax+b}} = \\frac{2}{a}\\sqrt{ax+b} + C" }
              ]
            },
            {
              rows: [
                { left: "\\int \\sin x\\,dx = -\\cos x + C", right: "\\int \\sin(ax+b)\\,dx = -\\frac{1}{a}\\cos(ax+b) + C" },
                { left: "\\int \\cos x\\,dx = \\sin x + C", right: "\\int \\cos(ax+b)\\,dx = \\frac{1}{a}\\sin(ax+b) + C" },
                { left: "\\int \\frac{dx}{\\cos^2 x} = \\tan x + C", right: "\\int \\frac{dx}{\\cos^2(ax+b)} = \\frac{1}{a}\\tan(ax+b) + C" },
                { left: "\\int \\frac{dx}{\\sin^2 x} = -\\cot x + C", right: "\\int \\frac{dx}{\\sin^2(ax+b)} = -\\frac{1}{a}\\cot(ax+b) + C" }
              ]
            },
            {
              rows: [
                { left: "\\int e^x\\,dx = e^x + C", right: "\\int e^{ax+b}\\,dx = \\frac{1}{a}e^{ax+b} + C" },
                { left: "\\int a^x\\,dx = \\frac{a^x}{\\ln a} + C \\quad (a>0, a\\ne 1)", right: "\\int e^{kx}\\,dx = \\frac{1}{k}e^{kx} + C \\quad (k\\ne 0)" }
              ]
            }
          ],
          specials: [
            "\\int f(x)\\,dx = F(x) + C, \\qquad \\int_a^b f(x)\\,dx = F(b) - F(a)",
            "\\int \\tan x\\,dx = -\\ln|\\cos x| + C, \\qquad \\int \\cot x\\,dx = \\ln|\\sin x| + C"
          ]
        },
        {
          name: 'Phương pháp tính tích phân',
          level: 'basic',
          items: [
            { label: 'Đổi biến số', tex: "\\int f(u(x))u'(x)\\,dx = \\int f(u)\\,du = F(u(x)) + C", note: 'Với tích phân xác định: đổi cận theo biến mới u' },
            { label: 'Tích phân từng phần', tex: "\\int u\\,dv = u\\cdot v - \\int v\\,du", note: 'Thứ tự ưu tiên đặt u: Nhất log – Nhì đa – Tam lượng – Tứ mũ' },
            { label: 'Hàm chẵn & Hàm lẻ', tex: "\\int_{-a}^{a} f_{\\text{chẵn}}(x)\\,dx = 2\\int_0^a f(x)\\,dx, \\qquad \\int_{-a}^{a} f_{\\text{lẻ}}(x)\\,dx = 0", note: 'Cận đối xứng [−a, a]' },
            { label: 'Hàm tuần hoàn chu kỳ T', tex: "\\int_{a}^{a+T} f(x)\\,dx = \\int_0^T f(x)\\,dx", note: 'Với f(x + T) = f(x)' }
          ]
        },
        {
          name: 'Phân thức hữu tỉ & Căn thức nâng cao',
          level: 'adv',
          items: [
            { label: 'Dạng arctan', tex: "\\int \\frac{dx}{x^2 + a^2} = \\frac{1}{a}\\arctan\\frac{x}{a} + C", note: 'Với a > 0' },
            { label: 'Dạng phân thức hiệu', tex: "\\int \\frac{dx}{x^2 - a^2} = \\frac{1}{2a}\\ln\\left|\\frac{x - a}{x + a}\\right| + C", note: 'Với a > 0, |x| ≠ a' },
            { label: 'Dạng arcsin', tex: "\\int \\frac{dx}{\\sqrt{a^2 - x^2}} = \\arcsin\\frac{x}{a} + C", note: 'Với a > 0, |x| < a' },
            { label: 'Dạng logarit căn thức', tex: "\\int \\frac{dx}{\\sqrt{x^2 \\pm a^2}} = \\ln\\left|x + \\sqrt{x^2 \\pm a^2}\\right| + C", note: 'Phổ biến trong cơ học & điện từ học' },
            { label: 'Căn bậc hai của (a² − x²)', tex: "\\int \\sqrt{a^2 - x^2}\\,dx = \\frac{x}{2}\\sqrt{a^2 - x^2} + \\frac{a^2}{2}\\arcsin\\frac{x}{a} + C", note: 'Đặt x = a sin t để chứng minh' },
            { label: 'Logarit & Nghịch đảo lượng giác', tex: "\\int \\ln x\\,dx = x\\ln x - x + C, \\qquad \\int \\frac{dx}{\\cos x} = \\ln|\\sec x + \\tan x| + C", note: '∫ ln x dx dùng từng phần: u = ln x, dv = dx' }
          ]
        },
        {
          name: 'Truy hồi, Đặc biệt & Ứng dụng hình học',
          level: 'adv',
          items: [
            { label: 'Công thức truy hồi sinⁿx', tex: "\\int \\sin^n x\\,dx = -\\frac{\\sin^{n-1}x\\cos x}{n} + \\frac{n-1}{n}\\int \\sin^{n-2}x\\,dx", note: 'Với n ≥ 2; tương tự cho cosⁿx' },
            { label: 'Tích phân Gauss', tex: "\\int_{-\\infty}^{+\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}, \\qquad \\int_{-\\infty}^{+\\infty} e^{-a x^2}\\,dx = \\sqrt{\\frac{\\pi}{a}}", note: 'Nền tảng phân bố chuẩn & thống kê Maxwell–Boltzmann' },
            { label: 'Diện tích & Thể tích tròn xoay', tex: "S = \\int_a^b |f(x) - g(x)|\\,dx, \\qquad V_x = \\pi \\int_a^b f^2(x)\\,dx", note: 'Quay quanh trục Ox trên [a, b]' },
            { label: 'Độ dài cung đường cong', tex: "L = \\int_a^b \\sqrt{1 + [f'(x)]^2}\\,dx", note: 'Dạng tham số: ∫ √(x\'(t)² + y\'(t)²) dt' },
            { label: 'Giá trị trung bình của hàm', tex: "\\bar{f} = \\frac{1}{b-a}\\int_a^b f(x)\\,dx", note: 'Ứng dụng tính I_eff, U_eff, v_tb trong Vật lý' },
            { label: 'Tích phân từng phần suy rộng', tex: "\\int x^n e^{ax}\\,dx = \\frac{x^n e^{ax}}{a} - \\frac{n}{a}\\int x^{n-1} e^{ax}\\,dx", note: 'Mở rộng bằng phương pháp cột (DI method)' }
          ]
        }
      ]
    },
    {
      id: 'trig',
      title: 'Lượng giác',
      short: 'Lượng giác',
      color: '#7c3aed',
      groups: [
        {
          name: 'Hệ thức cơ bản & Giá trị đặc biệt',
          level: 'basic',
          items: [
            { label: 'Hệ thức Pitago', tex: "\\sin^2 x + \\cos^2 x = 1, \\qquad 1 + \\tan^2 x = \\frac{1}{\\cos^2 x}, \\qquad 1 + \\cot^2 x = \\frac{1}{\\sin^2 x}", note: 'tan x · cot x = 1' },
            { label: 'Tỉ số lượng giác', tex: "\\tan x = \\frac{\\sin x}{\\cos x}, \\qquad \\cot x = \\frac{\\cos x}{\\sin x}", note: 'Đổi góc: 180° = π rad, 1 rad ≈ 57,3°' },
            { label: 'Góc đặc biệt (sin)', tex: "\\sin 0 = 0,\\; \\sin\\frac{\\pi}{6} = \\frac{1}{2},\\; \\sin\\frac{\\pi}{4} = \\frac{\\sqrt{2}}{2},\\; \\sin\\frac{\\pi}{3} = \\frac{\\sqrt{3}}{2},\\; \\sin\\frac{\\pi}{2} = 1", note: 'cos có thứ tự ngược lại từ 1 về 0' },
            { label: 'Góc đặc biệt (tan)', tex: "\\tan 0 = 0,\\; \\tan\\frac{\\pi}{6} = \\frac{\\sqrt{3}}{3},\\; \\tan\\frac{\\pi}{4} = 1,\\; \\tan\\frac{\\pi}{3} = \\sqrt{3}", note: 'tan(π/2) không xác định' },
            { label: 'Cung liên kết', tex: "\\sin(-x)=-\\sin x,\\; \\cos(-x)=\\cos x,\\; \\sin(\\pi-x)=\\sin x,\\; \\cos(\\frac{\\pi}{2}-x)=\\sin x", note: 'Cos đối – Sin bù – Phụ chéo – Hơn kém π tan/cot' }
          ]
        },
        {
          name: 'Công thức cộng, nhân đôi & hạ bậc',
          level: 'basic',
          items: [
            { label: 'Công thức cộng sin & cos', tex: "\\sin(a \\pm b) = \\sin a\\cos b \\pm \\cos a\\sin b, \\quad \\cos(a \\pm b) = \\cos a\\cos b \\mp \\sin a\\sin b", note: 'Sin thì sin cos cos sin; Cos thì cos cos sin sin dấu trừ' },
            { label: 'Công thức cộng tan', tex: "\\tan(a \\pm b) = \\frac{\\tan a \\pm \\tan b}{1 \\mp \\tan a\\tan b}", note: 'Với các biểu thức có nghĩa' },
            { label: 'Nhân đôi', tex: "\\sin 2a = 2\\sin a\\cos a, \\quad \\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a", note: 'tan 2a = 2tan a / (1 − tan²a)' },
            { label: 'Hạ bậc', tex: "\\sin^2 a = \\frac{1 - \\cos 2a}{2}, \\qquad \\cos^2 a = \\frac{1 + \\cos 2a}{2}, \\qquad \\tan^2 a = \\frac{1 - \\cos 2a}{1 + \\cos 2a}", note: 'Rất hay dùng khi tính tích phân & công suất xoay chiều' },
            { label: 'Công thức nhân ba', tex: "\\sin 3a = 3\\sin a - 4\\sin^3 a, \\qquad \\cos 3a = 4\\cos^3 a - 3\\cos a", note: 'Dùng rút gọn bậc ba và giải phương trình' },
            { label: 'Biến đổi góc nửa (t = tan a/2)', tex: "\\sin a = \\frac{2t}{1+t^2}, \\qquad \\cos a = \\frac{1-t^2}{1+t^2}, \\qquad \\tan a = \\frac{2t}{1-t^2}", note: 'Hữu ích khi giải phương trình & tích phân hữu tỉ lượng giác' }
          ]
        },
        {
          name: 'Biến đổi Tích ↔ Tổng & Phương trình',
          level: 'basic',
          items: [
            { label: 'Tích thành tổng', tex: "\\cos a\\cos b = \\tfrac{1}{2}[\\cos(a-b)+\\cos(a+b)], \\quad \\sin a\\sin b = \\tfrac{1}{2}[\\cos(a-b)-\\cos(a+b)]", note: 'sin a·cos b = ½[sin(a−b) + sin(a+b)]' },
            { label: 'Tổng thành tích', tex: "\\sin u + \\sin v = 2\\sin\\frac{u+v}{2}\\cos\\frac{u-v}{2}, \\quad \\cos u + \\cos v = 2\\cos\\frac{u+v}{2}\\cos\\frac{u-v}{2}", note: 'cos u − cos v = −2sin((u+v)/2)·sin((u−v)/2)' },
            { label: 'Cộng dao động điều hòa', tex: "a\\sin x + b\\cos x = \\sqrt{a^2+b^2}\\sin(x + \\varphi)", note: 'Với cos φ = a/√(a²+b²), sin φ = b/√(a²+b²)' },
            { label: 'Phương trình sin & cos', tex: "\\sin x = \\sin\\alpha \\Leftrightarrow x = \\alpha + k2\\pi \\;\\vee\\; x = \\pi - \\alpha + k2\\pi", note: 'cos x = cos α ⇔ x = ±α + k2π (k ∈ ℤ)' },
            { label: 'Phương trình tan & cot', tex: "\\tan x = \\tan\\alpha \\Leftrightarrow x = \\alpha + k\\pi, \\qquad \\cot x = \\cot\\alpha \\Leftrightarrow x = \\alpha + k\\pi", note: 'Chu kỳ nghiệm là kπ (k ∈ ℤ)' }
          ]
        },
        {
          name: 'Lượng giác nâng cao: Euler, De Moivre & Tam giác',
          level: 'adv',
          items: [
            { label: 'Công thức Euler', tex: "e^{ix} = \\cos x + i\\sin x, \\qquad e^{i\\pi} + 1 = 0", note: 'cos x = (eⁱˣ + e⁻ⁱˣ)/2; sin x = (eⁱˣ − e⁻ⁱˣ)/(2i)' },
            { label: 'Công thức De Moivre', tex: "(\\cos x + i\\sin x)^n = \\cos(nx) + i\\sin(nx)", note: 'Áp dụng với mọi n ∈ ℤ' },
            { label: 'Định lý Hàm Sin', tex: "\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R", note: 'R là bán kính đường tròn ngoại tiếp' },
            { label: 'Định lý Hàm Cô-sin', tex: "a^2 = b^2 + c^2 - 2bc\\cos A", note: 'Tổng hợp hai vectơ & hai dao động cùng tần số' },
            { label: 'Hệ thức Hyperbolic', tex: "\\cosh^2 x - \\sinh^2 x = 1, \\qquad \\sinh(2x) = 2\\sinh x\\cosh x", note: 'Liên hệ: cos(ix) = cosh x, sin(ix) = i sinh x' },
            { label: 'Diện tích tam giác & Heron', tex: "S = \\frac{1}{2}ab\\sin C = \\sqrt{p(p-a)(p-b)(p-c)}", note: 'Với nửa chu vi p = (a + b + c)/2' }
          ]
        }
      ]
    }
  ];

  let activeSection = 'all';
  let activeLevel = 'all';
  let searchQuery = '';
  let rendered = false;

  function renderTex(tex) {
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(tex, { throwOnError: false, displayMode: true });
      } catch (_) {}
    }
    return `<code>${tex.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`;
  }

  function renderBody(container) {
    const q = searchQuery.trim().toLowerCase();
    let html = '';
    let matchCount = 0;

    MATH_SECTIONS.forEach(sec => {
      if (activeSection !== 'all' && sec.id !== activeSection) return;
      let secHtml = '';
      sec.groups.forEach(grp => {
        if (activeLevel !== 'all' && grp.level !== activeLevel) return;
        const lvlBadge = grp.level === 'adv'
          ? '<span class="mf-badge mf-badge-adv">Nâng cao</span>'
          : '<span class="mf-badge mf-badge-basic">Cơ bản</span>';

        if (grp.kind === 'compare') {
          const bandRows = [];
          (grp.bands || []).forEach((band, bi) => {
            const rows = (band.rows || []).filter(r => {
              if (!q) return true;
              return (
                (r.left || '').toLowerCase().includes(q) ||
                (r.right || '').toLowerCase().includes(q) ||
                grp.name.toLowerCase().includes(q) ||
                sec.title.toLowerCase().includes(q)
              );
            });
            rows.forEach((r, ri) => {
              const cls = (bi > 0 && ri === 0) ? ' class="mf-band-start"' : '';
              const lSafe = (r.left || '').replace(/"/g, '&quot;');
              const rSafe = (r.right || '').replace(/"/g, '&quot;');
              const lCell = r.left
                ? `<td data-copy-tex="${lSafe}" title="Nhấn để sao chép LaTeX"><div class="mf-compare-cell"><span class="mf-compare-dot"></span>${renderTex(r.left)}</div></td>`
                : '<td class="is-empty"></td>';
              const rCell = r.right
                ? `<td data-copy-tex="${rSafe}" title="Nhấn để sao chép LaTeX"><div class="mf-compare-cell"><span class="mf-compare-dot"></span>${renderTex(r.right)}</div></td>`
                : '<td class="is-empty"></td>';
              bandRows.push(`<tr${cls}>${lCell}${rCell}</tr>`);
            });
          });
          const specials = (grp.specials || []).filter(s => !q || s.toLowerCase().includes(q) || 'đặc biệt'.includes(q) || grp.name.toLowerCase().includes(q) || sec.title.toLowerCase().includes(q));
          if (!bandRows.length && !specials.length) return;
          matchCount += bandRows.length + specials.length;

          const tableHtml = bandRows.length ? `
            <div class="mf-compare-wrap">
              <table class="mf-compare-table">
                <thead><tr><th>${grp.cols[0]}</th><th>${grp.cols[1]}</th></tr></thead>
                <tbody>${bandRows.join('')}</tbody>
              </table>
            </div>` : '';
          const specHtml = specials.length ? `
            <div class="mf-special-box">
              <div class="mf-special-title">Đặc biệt</div>
              <div class="mf-special-list">
                ${specials.map(s => `<div class="mf-special-item" data-copy-tex="${s.replace(/"/g, '&quot;')}" title="Nhấn để sao chép LaTeX"><span class="mf-compare-dot"></span>${renderTex(s)}</div>`).join('')}
              </div>
            </div>` : '';

          secHtml += `
            <div class="mf-group">
              <div class="mf-group-head">
                <h4>${grp.name}</h4>
                ${lvlBadge}
              </div>
              ${tableHtml}
              ${specHtml}
            </div>
          `;
          return;
        }

        const items = grp.items.filter(it => {
          if (!q) return true;
          return (
            it.label.toLowerCase().includes(q) ||
            it.note.toLowerCase().includes(q) ||
            it.tex.toLowerCase().includes(q) ||
            grp.name.toLowerCase().includes(q) ||
            sec.title.toLowerCase().includes(q)
          );
        });
        if (!items.length) return;
        matchCount += items.length;

        const cards = items.map(it => {
          const safeTex = it.tex.replace(/"/g, '&quot;');
          return `
            <article class="mf-card" data-copy-tex="${safeTex}" title="Nhấn để sao chép mã LaTeX">
              <div class="mf-card-head">
                <strong>${it.label}</strong>
                <span class="mf-copy-hint">Sao chép LaTeX</span>
              </div>
              <div class="mf-math">${renderTex(it.tex)}</div>
              ${it.note ? `<div class="mf-note">${it.note}</div>` : ''}
            </article>
          `;
        }).join('');

        secHtml += `
          <div class="mf-group">
            <div class="mf-group-head">
              <h4>${grp.name}</h4>
              ${lvlBadge}
            </div>
            <div class="mf-grid">${cards}</div>
          </div>
        `;
      });

      if (secHtml) {
        html += `
          <section class="mf-section" style="--mf-accent:${sec.color}">
            <h3 class="mf-sec-title"><span class="mf-sec-dot"></span>${sec.title}</h3>
            ${secHtml}
          </section>
        `;
      }
    });

    if (!matchCount) {
      html = '<div class="mf-empty">Không tìm thấy công thức phù hợp. Thử từ khóa khác (ví dụ: <em>sin</em>, <em>Taylor</em>, <em>Gauss</em>, <em>từng phần</em>).</div>';
    }
    container.innerHTML = html;

    container.querySelectorAll('[data-copy-tex]').forEach(el => {
      el.addEventListener('click', () => {
        const tex = el.getAttribute('data-copy-tex') || '';
        const hint = el.querySelector('.mf-copy-hint');
        const done = () => {
          el.classList.add('is-copied');
          if (hint) {
            const old = hint.textContent;
            hint.innerHTML = window.IconKit ? ('Đã chép ' + window.IconKit.svg('check', { size: 12 })) : 'Đã chép';
            setTimeout(() => {
              hint.textContent = old;
              el.classList.remove('is-copied');
            }, 1200);
          } else {
            setTimeout(() => el.classList.remove('is-copied'), 900);
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(tex).then(done).catch(done);
        } else {
          done();
        }
      });
    });
  }

  function mountMathFormulas() {
    const modal = document.getElementById('desmosModal');
    if (!modal || modal.dataset.mfMounted === '1') return;
    const dialog = modal.querySelector('.rf-dialog');
    const head = modal.querySelector('.rf-head');
    const body = modal.querySelector('.ds-body');
    if (!dialog || !head || !body) return;
    modal.dataset.mfMounted = '1';
    modal.classList.add('is-head-collapsed');

    // Keep hidden internal tabBar purely for state compatibility (no floating overlap bar)
    const tabBar = document.createElement('div');
    tabBar.className = 'ch-tabs ds-tabs';
    tabBar.hidden = true;
    tabBar.innerHTML = `
      <div class="ds-tabs-left">
        <button type="button" class="ch-tab active" data-ds-tab="graph">Máy tính đồ thị</button>
        <button type="button" class="ch-tab" data-ds-tab="formulas">Công thức Toán (Đạo hàm · Nguyên hàm · Lượng giác)</button>
      </div>
    `;
    head.insertAdjacentElement('afterend', tabBar);

    const closeModal = () => {
      if (typeof window.__closeDesmosCalc__ === 'function') window.__closeDesmosCalc__();
      else document.getElementById('dsCloseBtn')?.click();
    };

    // Clean corner Back button inside graphing stage (next to ⚙)
    const dsStageEl = document.getElementById('dsStage');
    if (dsStageEl && !document.getElementById('dsGraphBackBtn')) {
      const gBack = document.createElement('button');
      gBack.type = 'button';
      gBack.id = 'dsGraphBackBtn';
      gBack.className = 'ds-graph-back-btn';
      gBack.title = 'Quay lại';
      gBack.setAttribute('aria-label', 'Quay lại');
      gBack.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>Quay lại</span>';
      gBack.addEventListener('click', closeModal);
      dsStageEl.appendChild(gBack);
    }

    // Pane công thức
    const pane = document.createElement('div');
    pane.className = 'mf-pane';
    pane.id = 'dsFormulasPane';
    pane.hidden = true;
    pane.innerHTML = `
      <div class="mf-toolbar">
        <div class="mf-pills" role="tablist" aria-label="Chọn chủ đề công thức">
          <button type="button" class="mf-pill active" data-mf-sec="all">Tất cả</button>
          <button type="button" class="mf-pill" data-mf-sec="deriv">Đạo hàm</button>
          <button type="button" class="mf-pill" data-mf-sec="integ">Nguyên hàm &amp; Tích phân</button>
          <button type="button" class="mf-pill" data-mf-sec="trig">Lượng giác</button>
        </div>
        <div class="mf-toolbar-right">
          <select class="mf-level-select" id="mfLevelSelect" aria-label="Lọc theo mức độ">
            <option value="all">Mọi mức độ</option>
            <option value="basic">Cơ bản</option>
            <option value="adv">Nâng cao</option>
          </select>
          <input type="search" class="mf-search" id="mfSearchInput" placeholder="Tìm công thức (sin, e^x, Taylor, Gauss…)" autocomplete="off">
          <button type="button" class="mf-back-btn" id="mfBackBtn" title="Quay lại" aria-label="Quay lại">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
            <span>Quay lại</span>
          </button>
        </div>
      </div>
      <div class="mf-scroll" id="mfContent"></div>
    `;
    pane.querySelector('#mfBackBtn')?.addEventListener('click', closeModal);
    body.insertAdjacentElement('afterend', pane);

    const contentEl = pane.querySelector('#mfContent');
    const searchEl = pane.querySelector('#mfSearchInput');
    const levelEl = pane.querySelector('#mfLevelSelect');

    const setDesmosTab = (target) => {
      const showFormulas = target === 'formulas';
      tabBar.querySelectorAll('[data-ds-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-ds-tab') === target));
      body.style.display = showFormulas ? 'none' : '';
      pane.hidden = !showFormulas;
      modal.classList.toggle('is-formulas-tab', showFormulas);
      if (showFormulas && !rendered) {
        renderBody(contentEl);
        rendered = true;
      }
      if (!showFormulas) {
        window.dispatchEvent(new Event('resize'));
      }
      if (modal.classList.contains('open')) {
        window.__syncDesmosHash__?.(true);
      }
    };
    window.__setDesmosTab__ = setDesmosTab;

    tabBar.querySelectorAll('[data-ds-tab]').forEach(btn => {
      btn.addEventListener('click', () => setDesmosTab(btn.getAttribute('data-ds-tab')));
    });

    pane.querySelectorAll('.mf-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        activeSection = pill.getAttribute('data-mf-sec') || 'all';
        pane.querySelectorAll('.mf-pill').forEach(p => p.classList.toggle('active', p === pill));
        renderBody(contentEl);
      });
    });

    levelEl.addEventListener('change', () => {
      activeLevel = levelEl.value || 'all';
      renderBody(contentEl);
    });

    let deb = null;
    searchEl.addEventListener('input', () => {
      clearTimeout(deb);
      deb = setTimeout(() => {
        searchQuery = searchEl.value || '';
        renderBody(contentEl);
      }, 90);
    });
  }

  // Modal Toán học được inject động khi bấm mở → dùng MutationObserver nhẹ để gắn ngay khi xuất hiện
  if (document.getElementById('desmosModal')) {
    mountMathFormulas();
  } else {
    const mo = new MutationObserver(() => {
      if (document.getElementById('desmosModal')) {
        mountMathFormulas();
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', mountMathFormulas);
  }
})();
