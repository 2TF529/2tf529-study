/* =========================================================
   js/formulas-proofs.js — Cách chứng minh chi tiết cho 62
   công thức trong window.PHYSICS_FORMULAS (khóa theo id:index).
   ========================================================= */
window.PHYSICS_PROOFS = {
  // === 1. CƠ HỌC (13) ===
  'mech:0': [
    { text: 'Xuất phát từ định nghĩa gia tốc không đổi:', tex: 'a = \\frac{dv}{dt} = \\text{const} \\implies \\int_{v_0}^{v} dv = \\int_0^t a\\,dt \\implies v = v_0 + at' },
    { text: 'Tích phân vận tốc theo thời gian để tìm độ dịch chuyển:', tex: 's = \\int_0^t v\\,dt = \\int_0^t (v_0 + at)\\,dt = v_0 t + \\tfrac{1}{2}at^2' },
    { text: 'Khử biến thời gian $t = (v - v_0)/a$ và thay vào phương trình s:', tex: 's = v_0\\frac{v - v_0}{a} + \\frac{1}{2}a\\left(\\frac{v - v_0}{a}\\right)^2 = \\frac{v^2 - v_0^2}{2a} \\implies v^2 - v_0^2 = 2as' }
  ],
  'mech:1': [
    { text: 'Rơi tự do là trường hợp riêng của chuyển động thẳng nhanh dần đều theo phương thẳng đứng với vận tốc đầu bằng 0 và gia tốc bằng g:', tex: 'v_0 = 0,\\quad a = g' },
    { text: 'Thay vào ba công thức động học thẳng biến đổi đều:', tex: 'v = gt, \\qquad h = \\tfrac{1}{2}gt^2, \\qquad v^2 = 2gh \\implies v = \\sqrt{2gh}' }
  ],
  'mech:2': [
    { text: 'Phân tích vận tốc đầu v₀ theo hai trục Ox (ngang) và Oy (thẳng đứng hướng lên):', tex: 'v_{0x} = v_0\\cos\\alpha, \\qquad v_{0y} = v_0\\sin\\alpha' },
    { text: 'Bỏ qua lực cản: theo Ox vật chuyển động thẳng đều ($a_x = 0$), theo Oy chịu gia tốc trọng trường ($a_y = -g$):', tex: 'x = (v_0\\cos\\alpha)t, \\qquad y = (v_0\\sin\\alpha)t - \\tfrac{1}{2}gt^2' },
    { text: 'Vật chạm đất (y = 0, t > 0) sau thời gian bay $T_{\\text{bay}} = \\frac{2v_0\\sin\\alpha}{g}$. Thay vào x được tầm xa:', tex: 'L = (v_0\\cos\\alpha)\\frac{2v_0\\sin\\alpha}{g} = \\frac{v_0^2\\sin 2\\alpha}{g}' }
  ],
  'mech:3': [
    { text: 'Cung tròn dài $\\Delta s = r\\Delta\\theta$ trong thời gian Δt cho liên hệ vận tốc dài và tốc độ góc:', tex: 'v = \\frac{ds}{dt} = r\\frac{d\\theta}{dt} = \\omega r = \\frac{2\\pi r}{T}' },
    { text: 'Trong chuyển động tròn đều, vectơ vận tốc đổi hướng một góc $\\Delta\\theta = \\omega\\Delta t$ nên độ biến thiên vận tốc hướng về tâm là $\\Delta v \\approx v\\Delta\\theta$:', tex: 'a_{\\text{ht}} = \\lim_{\\Delta t \\to 0}\\frac{\\Delta v}{\\Delta t} = v\\omega = \\frac{v^2}{r} = \\omega^2 r' }
  ],
  'mech:4': [
    { text: 'Dạng tổng quát của định luật II Newton phát biểu rằng hợp lực bằng tốc độ biến thiên động lượng:', tex: '\\vec{F}_{\\text{hl}} = \\frac{d\\vec{p}}{dt} = \\frac{d(m\\vec{v})}{dt}' },
    { text: 'Với hệ có khối lượng m không đổi (vật cổ điển v ≪ c), đưa m ra ngoài đạo hàm:', tex: '\\vec{F}_{\\text{hl}} = m\\frac{d\\vec{v}}{dt} = m\\vec{a}' }
  ],
  'mech:5': [
    { text: 'Xét hệ cô lập gồm hai vật (1) và (2) chỉ tương tác lẫn nhau. Theo định luật bảo toàn động lượng:', tex: '\\vec{p}_1 + \\vec{p}_2 = \\text{const} \\implies \\frac{d\\vec{p}_1}{dt} + \\frac{d\\vec{p}_2}{dt} = \\vec{0}' },
    { text: 'Mỗi đạo hàm $d\\vec{p}/dt$ chính là lực tác dụng lên vật đó, suy ra hai lực trực đối:', tex: '\\vec{F}_{21} + \\vec{F}_{12} = \\vec{0} \\implies \\vec{F}_{12} = -\\vec{F}_{21}' }
  ],
  'mech:6': [
    { text: 'Đây là định luật thực nghiệm Amontons–Coulomb về lực ma sát khô giữa hai bề mặt rắn.' },
    { text: 'Ở cấp độ vi mô, diện tích tiếp xúc thực tỉ lệ thuận với áp lực pháp tuyến N ép hai mặt vào nhau, vì vậy độ lớn lực cản trượt cũng tỉ lệ với N:', tex: 'F_{\\text{ms}} = \\mu N' }
  ],
  'mech:7': [
    { text: 'Trong giới hạn đàn hồi, biến dạng tỉ đối $\\varepsilon = \\Delta\\ell/\\ell_0$ tỉ lệ thuận với ứng suất pháp tuyến $\\sigma = F/S$ (định luật Hooke vật liệu):', tex: '\\frac{F}{S} = E\\frac{|\\Delta\\ell|}{\\ell_0}' },
    { text: 'Đặt $k = ES/\\ell_0$ là độ cứng đặc trưng của lò xo (hằng số hình học và vật liệu):', tex: 'F_{\\text{dh}} = k|\\Delta\\ell|' }
  ],
  'mech:8': [
    { text: 'Từ định luật III Kepler $(T^2 \\propto r^3)$ và công thức lực hướng tâm $F = m\\frac{4\\pi^2 r}{T^2}$ trên quỹ đạo tròn quanh nguồn khối lượng M:', tex: 'F = \\frac{4\\pi^2 m r}{c\\,r^3} \\propto \\frac{m}{r^2}' },
    { text: 'Theo định luật III Newton, lực đối xứng giữa hai khối lượng m₁ và m₂ nên phải tỉ lệ với tích m₁m₂ cùng hằng số hấp dẫn G:', tex: 'F_{\\text{hd}} = G\\frac{m_1 m_2}{r^2}' }
  ],
  'mech:9': [
    { text: 'Định nghĩa động lượng là đại lượng đặc trưng cho chuyển động về cả khối lượng lẫn vận tốc: $\\vec{p} = m\\vec{v}$.' },
    { text: 'Tích phân định luật II Newton theo thời gian trong khoảng Δt (với lực 𝐅 trung bình không đổi):', tex: '\\Delta\\vec{p} = \\int_{t_1}^{t_2} \\vec{F}\\,dt = \\vec{F}\\Delta t' }
  ],
  'mech:10': [
    { text: 'Công của lực không đổi chỉ do thành phần lực dọc theo độ dịch chuyển s sinh ra $(F_{\\parallel} = F\\cos\\alpha)$:', tex: 'A = \\vec{F}\\cdot\\vec{s} = F s \\cos\\alpha' },
    { text: 'Công suất là tốc độ sinh công. Khi lực cùng hướng chuyển động (α = 0) và s = vt:', tex: 'P = \\frac{dA}{dt} = F\\frac{ds}{dt} = Fv' }
  ],
  'mech:11': [
    { text: 'Từ định lý công – động năng: công hợp lực $dA = F\\,ds = m\\frac{dv}{dt}ds = mv\\,dv$:', tex: 'W_{\\text{đ}} = \\int_0^v mv\\,dv = \\tfrac{1}{2}mv^2' },
    { text: 'Công trọng lực từ độ cao h xuống mốc 0 là $A_{\\text{trọng}} = mgh$, định nghĩa thế năng $W_t = mgh$.' },
    { text: 'Khi chỉ có lực bảo toàn sinh công, độ tăng động năng bằng độ giảm thế năng $(\\Delta W_{\\text{đ}} = -\\Delta W_t)$:', tex: 'W_{\\text{đ}} + W_{\\text{t}} = \\text{const}' }
  ],
  'mech:12': [
    { text: 'Xét tác dụng làm quay quanh trục O tại vị trí vectơ bán kính 𝐫: công vô cùng bé khi quay góc dθ là $dA = F_t r\\,d\\theta = (F\\sin\\alpha)r\\,d\\theta$.' },
    { text: 'Gọi $d = r\\sin\\alpha$ là khoảng cách vuông góc (cánh tay đòn) từ trục quay đến giá của lực:', tex: 'M = \\frac{dA}{d\\theta} = F\\,d' }
  ],

  // === 2. CHẤT LƯU (5) ===
  'fluid:0': [
    { text: 'Áp suất định nghĩa là độ lớn lực nén vuông góc tác dụng trên một đơn vị diện tích mặt bị ép:' },
    { text: 'Với áp lực phân bố đều lên diện tích S:', tex: 'p = \\frac{F_{\\perp}}{S}' }
  ],
  'fluid:1': [
    { text: 'Xét cột chất lỏng hình trụ tiết diện S, cao h, khối lượng riêng ρ nằm cân bằng dưới áp suất khí quyển p₀.' },
    { text: 'Trọng lượng cột lỏng là P = mg = ρVg = ρShg. Áp suất ở đáy bằng áp suất mặt thoáng cộng áp suất do cột lỏng gây ra:', tex: 'p = p_0 + \\frac{\\rho S h g}{S} = p_0 + \\rho g h' }
  ],
  'fluid:2': [
    { text: 'Xét khối lập phương/hình trụ diện tích đáy S, cao h chìm trong chất lỏng. Áp suất mặt trên là $p_1 = p_0 + \\rho gz$, mặt dưới là $p_2 = p_0 + \\rho g(z + h)$.' },
    { text: 'Hợp lực hướng lên do chênh lệch áp suất $(V_{\\text{chìm}} = Sh)$:', tex: 'F_A = (p_2 - p_1)S = \\rho g h S = \\rho g V_{\\text{chìm}}' }
  ],
  'fluid:3': [
    { text: 'Với chất lỏng không nén được (ρ = const) chảy ổn định trong ống dòng, khối lượng chất lỏng đi vào bằng khối lượng đi ra trong thời gian Δt:', tex: '\\rho A_1 v_1 \\Delta t = \\rho A_2 v_2 \\Delta t' },
    { text: 'Rút gọn ρ và Δt hai vế:', tex: 'A_1 v_1 = A_2 v_2 = \\text{const}' }
  ],
  'fluid:4': [
    { text: 'Áp dụng định lý công – năng lượng cho phần tử chất lỏng thể tích ΔV chuyển từ mặt cắt 1 sang mặt cắt 2 (bỏ qua ma sát nhớt):', tex: '(p_1 - p_2)\\Delta V = \\tfrac{1}{2}\\rho\\Delta V(v_2^2 - v_1^2) + \\rho\\Delta V g(h_2 - h_1)' },
    { text: 'Chia cả hai vế cho ΔV và chuyển các đại lượng cùng chỉ số về một vế:', tex: 'p_1 + \\tfrac{1}{2}\\rho v_1^2 + \\rho g h_1 = p_2 + \\tfrac{1}{2}\\rho v_2^2 + \\rho g h_2 = \\text{const}' }
  ],

  // === 3. SÓNG & DAO ĐỘNG (9) ===
  'wave:0': [
    { text: 'Dao động điều hòa thỏa mãn phương trình vi phân bậc hai:', tex: '\\ddot{x} + \\omega^2 x = 0' },
    { text: 'Nghiệm tổng quát có dạng hình cos với biên độ A và pha ban đầu φ:', tex: 'x = A\\cos(\\omega t + \\varphi)' },
    { text: 'Lấy đạo hàm theo thời gian t để được vận tốc:', tex: 'v = \\dot{x} = -\\omega A\\sin(\\omega t + \\varphi)' }
  ],
  'wave:1': [
    { text: 'Từ $x/A = \\cos(\\omega t + \\varphi)$ và $v/(\\omega A) = -\\sin(\\omega t + \\varphi)$, áp dụng hằng đẳng thức $\\sin^2 + \\cos^2 = 1$:', tex: '\\frac{x^2}{A^2} + \\frac{v^2}{\\omega^2 A^2} = 1 \\implies A^2 = x^2 + \\frac{v^2}{\\omega^2}' },
    { text: 'Đạo hàm v thêm một lần theo t thu được gia tốc:', tex: 'a = \\dot{v} = -\\omega^2 A\\cos(\\omega t + \\varphi) = -\\omega^2 x' }
  ],
  'wave:2': [
    { text: 'Áp dụng định luật II Newton cho vật gắn lò xo chịu lực kéo về $F = -kx$:', tex: 'm\\ddot{x} = -kx \\implies \\ddot{x} + \\frac{k}{m}x = 0' },
    { text: 'So sánh với phương trình chuẩn $\\ddot{x} + \\omega^2 x = 0$:', tex: '\\omega = \\sqrt{\\frac{k}{m}}, \\qquad T = \\frac{2\\pi}{\\omega} = 2\\pi\\sqrt{\\frac{m}{k}}' }
  ],
  'wave:3': [
    { text: 'Phương trình động lực học theo phương tiếp tuyến của con lắc đơn là $m\\ell\\ddot{\\theta} = -mg\\sin\\theta$.' },
    { text: 'Với góc lệch nhỏ (θ ≲ 10°), gần đúng $\\sin\\theta \\approx \\theta$ (đơn vị radian):', tex: '\\ddot{\\theta} + \\frac{g}{\\ell}\\theta = 0 \\implies \\omega = \\sqrt{\\frac{g}{\\ell}}, \\qquad T = 2\\pi\\sqrt{\\frac{\\ell}{g}}' }
  ],
  'wave:4': [
    { text: 'Cộng động năng và thế năng tại thời điểm bất kỳ (dùng k = mω²):', tex: 'W = \\tfrac{1}{2}mv^2 + \\tfrac{1}{2}kx^2 = \\tfrac{1}{2}m\\omega^2 A^2\\sin^2(\\omega t+\\varphi) + \\tfrac{1}{2}m\\omega^2 A^2\\cos^2(\\omega t+\\varphi)' },
    { text: 'Áp dụng $\\sin^2 + \\cos^2 = 1$ thấy cơ năng không phụ thuộc thời gian:', tex: 'W = \\tfrac{1}{2}m\\omega^2 A^2 = \\tfrac{1}{2}kA^2' }
  ],
  'wave:5': [
    { text: 'Bước sóng λ là quãng đường sóng truyền đi trong đúng một chu kỳ T.' },
    { text: 'Với tốc độ truyền sóng v không đổi và f = 1/T:', tex: '\\lambda = vT = \\frac{v}{f}' }
  ],
  'wave:6': [
    { text: 'Hai điểm cách nhau d trên cùng một phương truyền sóng có thời gian truyền trễ Δt = d/v.' },
    { text: 'Độ lệch pha tương ứng $\\Delta\\varphi = \\omega\\Delta t = \\frac{2\\pi}{T}\\cdot\\frac{d}{v}$, thay $vT = \\lambda$:', tex: '\\Delta\\varphi = \\frac{2\\pi d}{\\lambda}' }
  ],
  'wave:7': [
    { text: 'Trên dây có hai đầu cố định, cả hai đầu bắt buộc là nút sóng (biên độ bằng 0).' },
    { text: 'Khoảng cách giữa hai nút liên tiếp bằng λ/2 nên chiều dài dây ℓ phải là số nguyên lần nửa bước sóng:', tex: '\\ell = k\\frac{\\lambda}{2} \\qquad (k = 1, 2, 3, \\dots)' }
  ],
  'wave:8': [
    { text: 'Nguồn phát chu kỳ T₀ tạo bước sóng nén về phía trước là $\\lambda^{\\prime} = (v \\mp v_s)T_0$.' },
    { text: 'Người quan sát chuyển động với vận tốc v_o đón sóng có vận tốc tương đối $v_{\\text{rel}} = v \\pm v_o$ nên thu được tần số:', tex: "f' = \\frac{v \\pm v_o}{\\lambda'} = f_0\\frac{v \\pm v_o}{v \\mp v_s}" }
  ],

  // === 4. NHIỆT HỌC (8) ===
  'thermo:0': [
    { text: 'Thang Kelvin có cùng độ lớn bậc chia với Celsius nhưng mốc 0 K là độ không tuyệt đối (−273,15 °C):', tex: 'T(\\text{K}) = t(^{\\circ}\\text{C}) + 273{,}15' },
    { text: 'Thang Fahrenheit đặt điểm đóng băng ở 32 °F và sôi ở 212 °F (khoảng 180 độ ứng với 100 độ Celsius, tỉ số 180/100 = 1,8):', tex: 't(^{\\circ}\\text{F}) = 1{,}8\\,t(^{\\circ}\\text{C}) + 32' }
  ],
  'thermo:1': [
    { text: 'Thực nghiệm cho thấy nhiệt lượng cần làm thay đổi nhiệt độ một vật không đổi pha tỉ lệ thuận với khối lượng m và độ biến thiên nhiệt độ ΔT.' },
    { text: 'Hệ số tỉ lệ đặc trưng cho từng chất là nhiệt dung riêng c:', tex: 'Q = mc\\Delta T' }
  ],
  'thermo:2': [
    { text: 'Trong quá trình chuyển thể (nóng chảy hoặc hóa hơi) ở áp suất không đổi, nhiệt độ giữ nguyên và toàn bộ nhiệt lượng dùng để phá vỡ liên kết phân tử.' },
    { text: 'Nhiệt lượng tỉ lệ với khối lượng chất đã chuyển thể, với hằng số nhiệt nóng chảy riêng λ hoặc nhiệt hóa hơi riêng L:', tex: 'Q = \\lambda m, \\qquad Q = Lm' }
  ],
  'thermo:3': [
    { text: 'Kết hợp định luật Boyle ($pV = \\text{const}$ khi T đổi) và Charles ($V/T = \\text{const}$ khi p đổi) qua quá trình trung gian đẳng nhiệt rồi đẳng áp:', tex: '\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}' },
    { text: 'Theo định luật Avogadro, với 1 mol khí ở điều kiện chuẩn, hằng số này bằng R ≈ 8,314 J/(mol·K), suy ra cho n mol:', tex: 'pV = nRT' }
  ],
  'thermo:4': [
    { text: 'Từ phương trình trạng thái khí lý tưởng pV/T = nR = const, lần lượt cố định từng thông số:' },
    { text: 'Đẳng nhiệt (T = const) ⇒ $pV = \\text{const}$ (Boyle); Đẳng áp (p = const) ⇒ $V/T = \\text{const}$ (Charles); Đẳng tích (V = const) ⇒ $p/T = \\text{const}$ (Gay-Lussac).' }
  ],
  'thermo:5': [
    { text: 'Đây là dạng phát biểu của định luật bảo toàn năng lượng áp dụng cho hệ nhiệt động lực học.' },
    { text: 'Độ biến thiên nội năng ΔU của hệ bằng tổng công A hệ nhận được (A > 0 khi nén) và nhiệt lượng Q hệ nhận được (Q > 0 khi thu nhiệt):', tex: '\\Delta U = A + Q' }
  ],
  'thermo:6': [
    { text: 'Quá trình đoạn nhiệt không trao đổi nhiệt (Q = 0) ⇒ dU = −pdV ⇒ nCᵥ dT = −(nRT/V)dV.' },
    { text: 'Dùng hệ thức Mayer Cₚ − Cᵥ = R và đặt γ = Cₚ/Cᵥ, tách biến rồi lấy tích phân:', tex: '\\frac{dT}{T} + (\\gamma - 1)\\frac{dV}{V} = 0 \\implies TV^{\\gamma-1} = \\text{const}' },
    { text: 'Thay T = pV/(nR) thu được phương trình Poisson:', tex: 'pV^{\\gamma} = \\text{const}' }
  ],
  'thermo:7': [
    { text: 'Chu trình Carnot gồm 2 đẳng nhiệt (T₁, T₂) và 2 đoạn nhiệt. Nhiệt nhận ở T₁ là Q₁ = nRT₁ ln(V₂/V₁), nhiệt tỏa ở T₂ là |Q₂| = nRT₂ ln(V₃/V₄).' },
    { text: 'Từ hai nhánh đoạn nhiệt có V₂/V₁ = V₃/V₄ nên |Q₂|/Q₁ = T₂/T₁. Suy ra hiệu suất cực đại:', tex: 'H_{\\max} = \\frac{Q_1 - |Q_2|}{Q_1} = 1 - \\frac{T_2}{T_1}' }
  ],

  // === 5. ĐIỆN HỌC (7) ===
  'elec:0': [
    { text: 'Định luật thực nghiệm Coulomb xác định lực tương tác tĩnh điện giữa hai điện tích điểm tỉ lệ thuận với tích |q₁q₂| và tỉ lệ nghịch với bình phương khoảng cách r.' },
    { text: 'Trong môi trường điện môi đồng chất hằng số ε:', tex: 'F = k\\frac{|q_1 q_2|}{\\varepsilon r^2}' }
  ],
  'elec:1': [
    { text: 'Cường độ điện trường định nghĩa bằng lực điện tác dụng lên một đơn vị điện tích thử dương đặt tại điểm xét: $\\vec{E} = \\vec{F}/q$.' },
    { text: 'Thay lực Coulomb do điện tích điểm Q gây ra lên q rồi rút gọn q:', tex: 'E = \\frac{1}{q}\\cdot k\\frac{|Qq|}{\\varepsilon r^2} = k\\frac{|Q|}{\\varepsilon r^2}' }
  ],
  'elec:2': [
    { text: 'Trong điện trường đều 𝐄, lực điện $\\vec{F} = q\\vec{E}$ không đổi nên công từ M đến N chỉ phụ thuộc hình chiếu d của MN lên phương 𝐄:', tex: 'A_{MN} = qEd' },
    { text: 'Theo định nghĩa hiệu điện thế $U_{MN} = A_{MN}/q$:', tex: 'A_{MN} = qU_{MN} \\implies U_{MN} = Ed' }
  ],
  'elec:3': [
    { text: 'Điện dung C đặc trưng khả năng tích điện của tụ: $C = Q/U$ (không phụ thuộc Q, U với tụ tuyến tính).' },
    { text: 'Tích phân công vi mô $dW = u\\,dq = (q/C)\\,dq$ để nạp điện tích từ 0 đến Q:', tex: 'W = \\int_0^Q \\frac{q}{C}\\,dq = \\frac{Q^2}{2C} = \\tfrac{1}{2}CU^2' }
  ],
  'elec:4': [
    { text: 'Dạng vi mô định luật Ohm trong vật dẫn đồng chất: mật độ dòng $J = \\sigma E = E/\\rho$.' },
    { text: 'Với dây dẫn tiết diện đều S, dài ℓ có $J = I/S$ và $E = U/\\ell$:', tex: '\\frac{I}{S} = \\frac{U}{\\rho\\ell} \\implies I = \\frac{U}{R} \\quad \\text{với}\\quad R = \\rho\\frac{\\ell}{S}' }
  ],
  'elec:5': [
    { text: 'Trong một chu kỳ, công của nguồn điện $\\mathcal{E}I\\Delta t$ bằng tổng nhiệt lượng tỏa ra trên điện trở ngoài R và điện trở trong r:', tex: '\\mathcal{E}I\\Delta t = I^2 R\\Delta t + I^2 r\\Delta t' },
    { text: 'Rút gọn IΔt và tính hiệu điện thế mạch ngoài $U = IR$:', tex: 'I = \\frac{\\mathcal{E}}{R + r}, \\qquad U = \\mathcal{E} - Ir' }
  ],
  'elec:6': [
    { text: 'Công của lực điện đưa lượng điện tích q = It qua đoạn mạch hiệu điện thế U là $A = qU = UIt$.' },
    { text: 'Công suất $P = A/t = UI$. Kết hợp định luật Ohm $U = IR$ thu được công thức nhiệt Joule–Lenz:', tex: 'P = UI = I^2 R = \\frac{U^2}{R}, \\qquad Q = I^2 Rt' }
  ],

  // === 6. TỪ TRƯỜNG (7) ===
  'mag:0': [
    { text: 'Mỗi hạt mang điện q trôi với vận tốc v_d trong dây chịu lực Lorentz $f = qv_d B\\sin\\alpha$.' },
    { text: 'Cộng cho toàn bộ N = nSℓ hạt tải trong đoạn dây dài ℓ (với dòng điện I = nqv_d S):', tex: 'F = (nS\\ell)(qv_d B\\sin\\alpha) = B I \\ell \\sin\\alpha' }
  ],
  'mag:1': [
    { text: 'Đây là biểu thức thực nghiệm của phần từ trong lực Lorentz $\\vec{f}_L = q(\\vec{v} \\times \\vec{B})$.' },
    { text: 'Lấy độ lớn của tích có hướng với góc α giữa vectơ vận tốc 𝐯 và cảm ứng từ 𝐁:', tex: 'f_L = |q| v B \\sin\\alpha' }
  ],
  'mag:2': [
    { text: 'Từ thông đo số đường sức từ đi xuyên qua mặt diện tích S: $\\Phi = \\int \\vec{B}\\cdot d\\vec{S}$.' },
    { text: 'Với từ trường đều 𝐁 và khung phẳng N vòng (góc α giữa 𝐁 và pháp tuyến 𝐧):', tex: '\\Phi = N B S \\cos\\alpha' }
  ],
  'mag:3': [
    { text: 'Thực nghiệm Faraday chứng minh độ lớn suất điện động cảm ứng tỉ lệ thuận với tốc độ biến thiên từ thông qua mạch kín.' },
    { text: 'Dấu trừ biểu thị định luật Lenz (dòng cảm ứng sinh từ trường chống lại nguyên nhân gây biến thiên từ thông):', tex: 'e_c = -N\\frac{\\Delta\\Phi}{\\Delta t}' }
  ],
  'mag:4': [
    { text: 'Trong thời gian Δt, thanh dài ℓ chuyển động với vận tốc v (hợp góc θ với 𝐁) quét diện tích $\\Delta S = \\ell v\\Delta t\\sin\\theta$.' },
    { text: 'Thay biến thiên từ thông $\\Delta\\Phi = B\\Delta S$ vào định luật Faraday:', tex: '|e_c| = \\frac{\\Delta\\Phi}{\\Delta t} = B\\ell v\\sin\\theta' }
  ],
  'mag:5': [
    { text: 'Trong mạch RLC nối tiếp, hiệu điện thế u_L sớm pha π/2 còn u_C trễ pha π/2 so với u_R (cùng pha i).' },
    { text: 'Áp dụng định lý Pythagoras cho giản đồ vectơ (giản đồ Fresnel):', tex: 'U = \\sqrt{U_R^2 + (U_L - U_C)^2} \\implies Z = \\frac{U}{I} = \\sqrt{R^2 + (Z_L - Z_C)^2}' }
  ],
  'mag:6': [
    { text: 'Trong máy biến áp lý tưởng, cùng một từ thông biến thiên Φ(t) xuyên qua cả cuộn sơ cấp (N₁) và thứ cấp (N₂):', tex: 'U_1 = N_1\\left|\\frac{d\\Phi}{dt}\\right|,\\; U_2 = N_2\\left|\\frac{d\\Phi}{dt}\\right| \\implies \\frac{U_1}{U_2} = \\frac{N_1}{N_2}' },
    { text: 'Bỏ qua hao phí, công suất hai cuộn bằng nhau ($U_1 I_1 = U_2 I_2$) suy ra $U_1/U_2 = I_2/I_1$.' }
  ],

  // === 7. QUANG HỌC (6) ===
  'optics:0': [
    { text: 'Áp dụng nguyên lý Fermat (ánh sáng đi theo đường tốn ít thời gian nhất) từ A đến B qua gương phẳng (đối xứng B thành B′).' },
    { text: 'Đường ngắn nhất AB′ là đường thẳng, từ tính chất tam giác đồng dạng tại điểm tới suy ra góc phản xạ bằng góc tới:', tex: "i' = i" }
  ],
  'optics:1': [
    { text: 'Theo nguyên lý Fermat, tối thiểu hóa tổng thời gian truyền t = s₁/v₁ + s₂/v₂ = (n₁s₁ + n₂s₂)/c theo hoành độ điểm tới x (dt/dx = 0):', tex: 'n_1\\frac{x}{\\sqrt{h_1^2 + x^2}} - n_2\\frac{d-x}{\\sqrt{h_2^2 + (d-x)^2}} = 0' },
    { text: 'Thay định nghĩa hàm sin góc tới và góc khúc xạ:', tex: 'n_1\\sin i = n_2\\sin r' }
  ],
  'optics:2': [
    { text: 'Khi ánh sáng truyền từ môi trường chiết suất lớn (n₁) sang nhỏ hơn (n₂), r > i nên tia khúc xạ ló sát mặt phân cách ($r = 90^{\\circ}$) đúng tại góc tới hạn i_gh.' },
    { text: 'Thay $r = 90^{\\circ}$ $(\\sin r = 1)$ vào định luật Snell:', tex: 'n_1\\sin i_{\\text{gh}} = n_2 \\cdot 1 \\implies \\sin i_{\\text{gh}} = \\frac{n_2}{n_1}' }
  ],
  'optics:3': [
    { text: 'Từ hai cặp tam giác đồng dạng tạo bởi vật AB, ảnh A′B′ và tiêu điểm ảnh F′ qua thấu kính mỏng:', tex: "\\frac{A'B'}{AB} = \\frac{d'}{d} = \\frac{d' - f}{f}" },
    { text: 'Chia cả hai vế đẳng thức $d^{\\prime}/d = (d^{\\prime} - f)/f$ cho d′ và sắp xếp lại (độ tụ D = 1/f):', tex: "\\frac{1}{f} = \\frac{1}{d} + \\frac{1}{d'}, \\qquad D = \\frac{1}{f}" }
  ],
  'optics:4': [
    { text: 'Theo quy ước đại số cho thấu kính mỏng (vật thật d > 0, ảnh thật d′ > 0 ngược chiều vật nên mang dấu âm):', tex: "\\frac{\\overline{A'B'}}{\\overline{AB}} = -\\frac{d'}{d}" },
    { text: 'Vì vậy độ phóng đại đại số là $k = -d^{\\prime}/d$ (ảnh thật ngược chiều có k < 0; ảnh ảo cùng chiều có k > 0).' }
  ],
  'optics:5': [
    { text: 'Hai khe S₁, S₂ cách nhau a, màn cách D (D ≫ a, x). Hiệu đường đi tới điểm M tọa độ x là:', tex: '\\Delta d = d_2 - d_1 \\approx \\frac{a x}{D}' },
    { text: 'Vân sáng bậc k xuất hiện khi $\\Delta d = k\\lambda$:', tex: 'x_k = k\\frac{\\lambda D}{a} = k\\,i \\qquad \\text{với}\\qquad i = \\frac{\\lambda D}{a}' }
  ],

  // === 8. VẬT LÝ HIỆN ĐẠI (7) ===
  'modern:0': [
    { text: 'Theo giả thuyết lượng tử Planck (1900), bức xạ điện từ được phát ra và hấp thụ theo từng lượng tử năng lượng (photon) rời rạc tỉ lệ với tần số f.' },
    { text: 'Kết hợp liên hệ sóng f = c/λ:', tex: '\\varepsilon = hf = \\frac{hc}{\\lambda}' }
  ],
  'modern:1': [
    { text: 'Mỗi photon mang năng lượng $\\varepsilon = hf = hc/\\lambda$ va chạm hoàn toàn với một electron ở bề mặt kim loại.' },
    { text: 'Theo bảo toàn năng lượng, một phần dùng để thắng công thoát A, phần dư chuyển thành động năng cực đại của electron bật ra:', tex: '\\frac{hc}{\\lambda} = A + \\tfrac{1}{2}m_e v_{0\\max}^2' }
  ],
  'modern:2': [
    { text: 'Trong mẫu nguyên tử Bohr (1913), mô men động lượng lượng tử hóa $mvr = n\\hbar$ kết hợp lực Coulomb = lực hướng tâm cho bán kính $r_n = n^2 r_0$.' },
    { text: 'Tính tổng năng lượng Eₙ = W_đ + Wₜ = −k e²/(2rₙ) thay hằng số được $E_n = -13{,}6/n^2\\text{ eV}$. Khi chuyển quỹ đạo, phát/hấp thụ photon:', tex: 'hf = E_{\\text{cao}} - E_{\\text{thấp}}' }
  ],
  'modern:3': [
    { text: 'Theo thuyết tương đối hẹp, photon không có khối lượng nghỉ thỏa mãn $E = pc$. Kết hợp với Planck $E = hc/\\lambda$ suy ra $p = h/\\lambda$.' },
    { text: 'Louis de Broglie (1924) đề xuất mọi hạt vật chất có động lượng $p = mv$ đều có tính chất sóng tương ứng:', tex: '\\lambda = \\frac{h}{p} = \\frac{h}{mv}' }
  ],
  'modern:4': [
    { text: 'Số hạt nhân phân rã dN trong thời gian dt tỉ lệ thuận với số hạt nhân hiện có N và hằng số phóng xạ λ:', tex: '\\frac{dN}{dt} = -\\lambda N \\implies \\ln\\frac{N(t)}{N_0} = -\\lambda t \\implies N(t) = N_0 e^{-\\lambda t}' },
    { text: 'Tại chu kỳ bán rã t = T, $N(T) = N_0/2 \\Rightarrow e^{-\\lambda T} = \\tfrac{1}{2} \\Rightarrow \\lambda = \\frac{\\ln 2}{T}$, suy ra:', tex: 'N(t) = N_0\\,2^{-t/T}' }
  ],
  'modern:5': [
    { text: 'Thực nghiệm khối phổ cho thấy khối lượng hạt nhân m_X luôn nhỏ hơn tổng khối lượng Z proton và (A − Z) neutron riêng lẻ tạo nên nó:', tex: '\\Delta m = Zm_p + (A - Z)m_n - m_X > 0' },
    { text: 'Theo hệ thức khối lượng – năng lượng Einstein, độ hụt khối này chuyển hóa thành năng lượng liên kết giữ hạt nhân bền vững:', tex: 'W_{\\text{lk}} = \\Delta m\\,c^2' }
  ],
  'modern:6': [
    { text: 'Trong thuyết tương đối hẹp, từ định lý công – năng lượng tương đối tính với $p = \\gamma mv$:', tex: 'dK = F\\,dx = v\\,dp = v\\,d(\\gamma mv) = c^2 d(\\gamma m)' },
    { text: 'Tích phân từ nghỉ (v = 0, γ = 1) được động năng $K = (\\gamma - 1)m_0 c^2$. Cộng năng lượng nghỉ $E_0 = m_0 c^2$ và đặt $m = \\gamma m_0$:', tex: 'E = K + E_0 = m c^2' }
  ]
};
