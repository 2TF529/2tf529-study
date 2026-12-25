/* =========================================================
   js/formulas-data.js — Dữ liệu Công thức Vật Lý cốt lõi
   Nhóm theo 8 lĩnh vực; mỗi công thức đều có chú thích ký hiệu riêng.
   ========================================================= */
window.PHYSICS_FORMULAS = [
  {
    id: 'mech',
    label: 'Cơ học',
    color: '#10b981',
    items: [
      {
        name: 'Chuyển động thẳng biến đổi đều',
        tex: 'v = v_0 + at, \\qquad s = v_0 t + \\tfrac{1}{2}at^2, \\qquad v^2 - v_0^2 = 2as',
        vars: [
          { sym: 'v_0,\\, v', desc: 'Vận tốc đầu và vận tốc tức thời', unit: 'm/s' },
          { sym: 'a', desc: 'Gia tốc không đổi', unit: 'm/s²' },
          { sym: 't', desc: 'Thời gian chuyển động', unit: 's' },
          { sym: 's', desc: 'Độ dịch chuyển (hoặc quãng đường khi không đổi chiều)', unit: 'm' }
        ],
        note: 'Chọn chiều dương cùng chiều chuyển động; nhanh dần đều khi a·v > 0.'
      },
      {
        name: 'Rơi tự do',
        tex: 'v = gt, \\qquad h = \\tfrac{1}{2}gt^2, \\qquad v = \\sqrt{2gh}',
        vars: [
          { sym: 'g', desc: 'Gia tốc trọng trường (~9,8 m/s²)', unit: 'm/s²' },
          { sym: 'h', desc: 'Độ cao rơi', unit: 'm' },
          { sym: 't', desc: 'Thời gian rơi', unit: 's' },
          { sym: 'v', desc: 'Vận tốc tại thời điểm t', unit: 'm/s' }
        ],
        note: 'Bỏ qua sức cản không khí, vật thả không vận tốc đầu (v₀ = 0).'
      },
      {
        name: 'Chuyển động ném xiên',
        tex: 'x = (v_0\\cos\\alpha)t, \\quad y = (v_0\\sin\\alpha)t - \\tfrac{1}{2}gt^2, \\quad L = \\dfrac{v_0^2\\sin 2\\alpha}{g}',
        vars: [
          { sym: 'v_0', desc: 'Vận tốc ban đầu', unit: 'm/s' },
          { sym: '\\alpha', desc: 'Góc ném so với phương ngang', unit: 'rad hoặc °' },
          { sym: 'x,\\, y', desc: 'Tọa độ ngang và thẳng đứng của vật', unit: 'm' },
          { sym: 'L', desc: 'Tầm bay xa (khi ném và chạm cùng mức)', unit: 'm' }
        ],
        note: 'Tầm xa cực đại khi α = 45° (bỏ qua lực cản).'
      },
      {
        name: 'Chuyển động tròn đều',
        tex: 'v = \\omega r = \\dfrac{2\\pi r}{T}, \\qquad a_{\\text{ht}} = \\dfrac{v^2}{r} = \\omega^2 r',
        vars: [
          { sym: 'v', desc: 'Tốc độ dài', unit: 'm/s' },
          { sym: '\\omega', desc: 'Tốc độ góc', unit: 'rad/s' },
          { sym: 'r', desc: 'Bán kính quỹ đạo tròn', unit: 'm' },
          { sym: 'T', desc: 'Chu kỳ quay (T = 1/f)', unit: 's' },
          { sym: 'a_{\\text{ht}}', desc: 'Gia tốc hướng tâm (luôn hướng vào tâm)', unit: 'm/s²' }
        ]
      },
      {
        name: 'Định luật II Newton',
        tex: '\\vec{F}_{\\text{hl}} = m\\vec{a}',
        vars: [
          { sym: '\\vec{F}_{\\text{hl}}', desc: 'Hợp lực tác dụng lên vật', unit: 'N' },
          { sym: 'm', desc: 'Khối lượng của vật', unit: 'kg' },
          { sym: '\\vec{a}', desc: 'Gia tốc của vật (cùng hướng hợp lực)', unit: 'm/s²' }
        ],
        note: 'Chỉ áp dụng trong hệ quy chiếu quán tính.'
      },
      {
        name: 'Định luật III Newton',
        tex: '\\vec{F}_{12} = -\\vec{F}_{21}',
        vars: [
          { sym: '\\vec{F}_{12}', desc: 'Lực do vật 1 tác dụng lên vật 2', unit: 'N' },
          { sym: '\\vec{F}_{21}', desc: 'Phản lực do vật 2 tác dụng lên vật 1', unit: 'N' }
        ],
        note: 'Hai lực cùng phương, cùng độ lớn, ngược chiều và đặt vào hai vật khác nhau.'
      },
      {
        name: 'Lực ma sát trượt',
        tex: 'F_{\\text{ms}} = \\mu N',
        vars: [
          { sym: 'F_{\\text{ms}}', desc: 'Độ lớn lực ma sát trượt', unit: 'N' },
          { sym: '\\mu', desc: 'Hệ số ma sát trượt (không thứ nguyên)', unit: '—' },
          { sym: 'N', desc: 'Độ lớn phản lực vuông góc mặt tiếp xúc', unit: 'N' }
        ]
      },
      {
        name: 'Lực đàn hồi (Định luật Hooke)',
        tex: 'F_{\\text{dh}} = k|\\Delta \\ell|',
        vars: [
          { sym: 'F_{\\text{dh}}', desc: 'Độ lớn lực đàn hồi', unit: 'N' },
          { sym: 'k', desc: 'Độ cứng của lò xo', unit: 'N/m' },
          { sym: '\\Delta \\ell', desc: 'Độ biến dạng (ℓ − ℓ₀)', unit: 'm' }
        ],
        note: 'Áp dụng trong giới hạn đàn hồi của vật.'
      },
      {
        name: 'Lực vạn vật hấp dẫn',
        tex: 'F_{\\text{hd}} = G\\dfrac{m_1 m_2}{r^2}',
        vars: [
          { sym: 'G', desc: 'Hằng số hấp dẫn (6,674×10⁻¹¹)', unit: 'N·m²/kg²' },
          { sym: 'm_1,\\, m_2', desc: 'Khối lượng hai chất điểm', unit: 'kg' },
          { sym: 'r', desc: 'Khoảng cách giữa tâm hai vật', unit: 'm' }
        ]
      },
      {
        name: 'Động lượng & Xung lượng của lực',
        tex: '\\vec{p} = m\\vec{v}, \\qquad \\Delta\\vec{p} = \\vec{F}\\Delta t',
        vars: [
          { sym: '\\vec{p}', desc: 'Động lượng của vật', unit: 'kg·m/s' },
          { sym: 'm', desc: 'Khối lượng', unit: 'kg' },
          { sym: '\\vec{v}', desc: 'Vận tốc', unit: 'm/s' },
          { sym: '\\vec{F}\\Delta t', desc: 'Xung lượng của lực trong khoảng thời gian Δt', unit: 'N·s' }
        ],
        note: 'Hệ kín: tổng động lượng trước và sau tương tác được bảo toàn.'
      },
      {
        name: 'Công cơ học & Công suất',
        tex: 'A = F s \\cos\\alpha, \\qquad P = \\dfrac{A}{t} = F v',
        vars: [
          { sym: 'A', desc: 'Công cơ học', unit: 'J' },
          { sym: 'F', desc: 'Độ lớn lực tác dụng không đổi', unit: 'N' },
          { sym: 's', desc: 'Quãng đường / độ dịch chuyển', unit: 'm' },
          { sym: '\\alpha', desc: 'Góc hợp bởi lực và hướng chuyển động', unit: '°' },
          { sym: 'P', desc: 'Công suất', unit: 'W' },
          { sym: 't', desc: 'Thời gian thực hiện công', unit: 's' }
        ]
      },
      {
        name: 'Động năng, Thế năng & Bảo toàn cơ năng',
        tex: 'W_{\\text{đ}} = \\tfrac{1}{2}mv^2, \\qquad W_{\\text{t}} = mgh, \\qquad W = W_{\\text{đ}} + W_{\\text{t}} = \\text{const}',
        vars: [
          { sym: 'W_{\\text{đ}}', desc: 'Động năng', unit: 'J' },
          { sym: 'W_{\\text{t}}', desc: 'Thế năng trọng trường (so với mốc h = 0)', unit: 'J' },
          { sym: 'W', desc: 'Cơ năng toàn phần', unit: 'J' },
          { sym: 'h', desc: 'Độ cao so với mốc thế năng', unit: 'm' }
        ],
        note: 'Cơ năng bảo toàn khi chỉ có lực thế (trọng lực, đàn hồi) sinh công.'
      },
      {
        name: 'Mô men lực (Cân bằng vật rắn)',
        tex: 'M = F\\,d',
        vars: [
          { sym: 'M', desc: 'Mô men lực đối với trục quay', unit: 'N·m' },
          { sym: 'F', desc: 'Độ lớn lực tác dụng', unit: 'N' },
          { sym: 'd', desc: 'Cánh tay đòn (khoảng cách từ trục đến giá lực)', unit: 'm' }
        ]
      }
    ]
  },
  {
    id: 'fluid',
    label: 'Chất lưu',
    color: '#06b6d4',
    items: [
      {
        name: 'Áp suất',
        tex: 'p = \\dfrac{F_{\\perp}}{S}',
        vars: [
          { sym: 'p', desc: 'Áp suất', unit: 'Pa (N/m²)' },
          { sym: 'F_{\\perp}', desc: 'Áp lực vuông góc lên bề mặt', unit: 'N' },
          { sym: 'S', desc: 'Diện tích mặt bị ép', unit: 'm²' }
        ]
      },
      {
        name: 'Áp suất thủy tĩnh',
        tex: 'p = p_0 + \\rho g h',
        vars: [
          { sym: 'p_0', desc: 'Áp suất khí quyển trên mặt thoáng', unit: 'Pa' },
          { sym: '\\rho', desc: 'Khối lượng riêng chất lỏng', unit: 'kg/m³' },
          { sym: 'g', desc: 'Gia tốc trọng trường', unit: 'm/s²' },
          { sym: 'h', desc: 'Độ sâu tính từ mặt thoáng', unit: 'm' }
        ]
      },
      {
        name: 'Lực đẩy Archimedes',
        tex: 'F_A = \\rho g V_{\\text{chìm}}',
        vars: [
          { sym: 'F_A', desc: 'Độ lớn lực đẩy Archimedes hướng thẳng đứng lên', unit: 'N' },
          { sym: '\\rho', desc: 'Khối lượng riêng của chất lỏng/khí', unit: 'kg/m³' },
          { sym: 'V_{\\text{chìm}}', desc: 'Thể tích phần vật chiếm chỗ chất lưu', unit: 'm³' }
        ]
      },
      {
        name: 'Phương trình liên tục',
        tex: 'A_1 v_1 = A_2 v_2 = \\text{const}',
        vars: [
          { sym: 'A_1,\\, A_2', desc: 'Diện tích tiết diện ống dòng', unit: 'm²' },
          { sym: 'v_1,\\, v_2', desc: 'Tốc độ dòng chảy qua mỗi tiết diện', unit: 'm/s' }
        ],
        note: 'Dành cho chất lưu lý tưởng không nén được, chảy ổn định.'
      },
      {
        name: 'Phương trình Bernoulli',
        tex: 'p + \\tfrac{1}{2}\\rho v^2 + \\rho g h = \\text{const}',
        vars: [
          { sym: 'p', desc: 'Áp suất tĩnh của dòng chất lưu', unit: 'Pa' },
          { sym: '\\rho', desc: 'Khối lượng riêng chất lưu', unit: 'kg/m³' },
          { sym: 'v', desc: 'Tốc độ dòng chảy', unit: 'm/s' },
          { sym: 'h', desc: 'Độ cao so với mốc thế năng', unit: 'm' }
        ],
        note: 'Chỗ ống hẹp: v tăng nên áp suất tĩnh p giảm.'
      }
    ]
  },
  {
    id: 'wave',
    label: 'Dao động & Sóng',
    color: '#8b5cf6',
    items: [
      {
        name: 'Phương trình dao động điều hòa',
        tex: 'x = A\\cos(\\omega t + \\varphi), \\qquad v = -\\omega A\\sin(\\omega t + \\varphi)',
        vars: [
          { sym: 'x', desc: 'Li độ tại thời điểm t', unit: 'm' },
          { sym: 'A', desc: 'Biên độ dao động (A > 0)', unit: 'm' },
          { sym: '\\omega', desc: 'Tần số góc (ω = 2πf = 2π/T)', unit: 'rad/s' },
          { sym: '\\varphi', desc: 'Pha ban đầu tại t = 0', unit: 'rad' }
        ]
      },
      {
        name: 'Hệ thức độc lập thời gian',
        tex: 'A^2 = x^2 + \\dfrac{v^2}{\\omega^2}, \\qquad a = -\\omega^2 x',
        vars: [
          { sym: 'x,\\, v,\\, a', desc: 'Li độ, vận tốc và gia tốc tức thời', unit: 'm; m/s; m/s²' },
          { sym: 'A', desc: 'Biên độ dao động', unit: 'm' },
          { sym: '\\omega', desc: 'Tần số góc', unit: 'rad/s' }
        ]
      },
      {
        name: 'Con lắc lò xo',
        tex: '\\omega = \\sqrt{\\dfrac{k}{m}}, \\qquad T = 2\\pi\\sqrt{\\dfrac{m}{k}}',
        vars: [
          { sym: 'k', desc: 'Độ cứng lò xo', unit: 'N/m' },
          { sym: 'm', desc: 'Khối lượng vật nặng', unit: 'kg' },
          { sym: 'T', desc: 'Chu kỳ dao động riêng', unit: 's' }
        ]
      },
      {
        name: 'Con lắc đơn (góc nhỏ)',
        tex: '\\omega = \\sqrt{\\dfrac{g}{\\ell}}, \\qquad T = 2\\pi\\sqrt{\\dfrac{\\ell}{g}}',
        vars: [
          { sym: '\\ell', desc: 'Chiều dài dây treo', unit: 'm' },
          { sym: 'g', desc: 'Gia tốc trọng trường', unit: 'm/s²' },
          { sym: 'T', desc: 'Chu kỳ dao động nhỏ (α₀ ≲ 10°)', unit: 's' }
        ]
      },
      {
        name: 'Cơ năng dao động điều hòa',
        tex: 'W = \\tfrac{1}{2}m\\omega^2 A^2 = \\tfrac{1}{2}kA^2 = W_{\\text{đ}} + W_{\\text{t}}',
        vars: [
          { sym: 'W', desc: 'Cơ năng toàn phần (không đổi nếu không ma sát)', unit: 'J' },
          { sym: 'A', desc: 'Biên độ dao động', unit: 'm' },
          { sym: 'k', desc: 'Độ cứng (hoặc mω²)', unit: 'N/m' }
        ]
      },
      {
        name: 'Bước sóng & Tốc độ truyền sóng',
        tex: '\\lambda = vT = \\dfrac{v}{f}',
        vars: [
          { sym: '\\lambda', desc: 'Bước sóng (quãng đường sóng đi trong 1 chu kỳ)', unit: 'm' },
          { sym: 'v', desc: 'Tốc độ truyền sóng trong môi trường', unit: 'm/s' },
          { sym: 'T,\\, f', desc: 'Chu kỳ và tần số sóng', unit: 's; Hz' }
        ]
      },
      {
        name: 'Độ lệch pha sóng',
        tex: '\\Delta\\varphi = \\dfrac{2\\pi d}{\\lambda}',
        vars: [
          { sym: '\\Delta\\varphi', desc: 'Độ lệch pha giữa hai điểm trên cùng phương truyền', unit: 'rad' },
          { sym: 'd', desc: 'Khoảng cách giữa hai điểm', unit: 'm' },
          { sym: '\\lambda', desc: 'Bước sóng', unit: 'm' }
        ]
      },
      {
        name: 'Sóng dừng trên dây hai đầu cố định',
        tex: '\\ell = k\\dfrac{\\lambda}{2} \\qquad (k = 1, 2, 3, \\dots)',
        vars: [
          { sym: '\\ell', desc: 'Chiều dài dây', unit: 'm' },
          { sym: 'k', desc: 'Số bó sóng (bụng sóng)', unit: '—' },
          { sym: '\\lambda', desc: 'Bước sóng', unit: 'm' }
        ],
        note: 'Số nút sóng = k + 1.'
      },
      {
        name: 'Hiệu ứng Doppler',
        tex: "f' = f_0\\dfrac{v \\pm v_o}{v \\mp v_s}",
        vars: [
          { sym: 'f_0,\\, f\'', desc: 'Tần số phát của nguồn và tần số máy thu nghe được', unit: 'Hz' },
          { sym: 'v', desc: 'Tốc độ sóng âm trong môi trường', unit: 'm/s' },
          { sym: 'v_o,\\, v_s', desc: 'Tốc độ người quan sát và nguồn âm', unit: 'm/s' }
        ],
        note: 'Dấu trên khi lại gần nhau (tần số tăng), dấu dưới khi ra xa nhau.'
      }
    ]
  },
  {
    id: 'thermo',
    label: 'Nhiệt học',
    color: '#f97316',
    items: [
      {
        name: 'Quy đổi các thang nhiệt độ',
        tex: 'T(\\text{K}) = t(^{\\circ}\\text{C}) + 273{,}15, \\qquad t(^{\\circ}\\text{F}) = 1{,}8\\,t(^{\\circ}\\text{C}) + 32',
        vars: [
          { sym: 'T', desc: 'Nhiệt độ tuyệt đối', unit: 'K' },
          { sym: 't(^{\\circ}\\text{C})', desc: 'Nhiệt độ Celsius', unit: '°C' },
          { sym: 't(^{\\circ}\\text{F})', desc: 'Nhiệt độ Fahrenheit', unit: '°F' }
        ]
      },
      {
        name: 'Nhiệt lượng thu vào / tỏa ra',
        tex: 'Q = mc\\Delta T',
        vars: [
          { sym: 'Q', desc: 'Nhiệt lượng trao đổi', unit: 'J' },
          { sym: 'm', desc: 'Khối lượng chất', unit: 'kg' },
          { sym: 'c', desc: 'Nhiệt dung riêng', unit: 'J/(kg·K)' },
          { sym: '\\Delta T', desc: 'Độ biến thiên nhiệt độ (T₂ − T₁)', unit: 'K hoặc °C' }
        ]
      },
      {
        name: 'Nhiệt chuyển thể (nóng chảy / hóa hơi)',
        tex: 'Q = \\lambda m, \\qquad Q = Lm',
        vars: [
          { sym: '\\lambda', desc: 'Nhiệt nóng chảy riêng', unit: 'J/kg' },
          { sym: 'L', desc: 'Nhiệt hóa hơi riêng', unit: 'J/kg' },
          { sym: 'm', desc: 'Khối lượng chất chuyển thể', unit: 'kg' }
        ]
      },
      {
        name: 'Phương trình trạng thái khí lý tưởng',
        tex: 'pV = nRT \\quad \\Longleftrightarrow \\quad \\dfrac{p_1 V_1}{T_1} = \\dfrac{p_2 V_2}{T_2}',
        vars: [
          { sym: 'p', desc: 'Áp suất khí', unit: 'Pa' },
          { sym: 'V', desc: 'Thể tích khí', unit: 'm³' },
          { sym: 'n', desc: 'Số mol khí', unit: 'mol' },
          { sym: 'R', desc: 'Hằng số khí lý tưởng (8,314)', unit: 'J/(mol·K)' },
          { sym: 'T', desc: 'Nhiệt độ tuyệt đối (phải đổi sang K)', unit: 'K' }
        ]
      },
      {
        name: 'Ba đẳng quá trình khí lý tưởng',
        tex: 'pV = \\text{const} \\;(T); \\qquad \\dfrac{V}{T} = \\text{const} \\;(p); \\qquad \\dfrac{p}{T} = \\text{const} \\;(V)',
        vars: [
          { sym: '(T)', desc: 'Đẳng nhiệt (Định luật Boyle)', unit: '—' },
          { sym: '(p)', desc: 'Đẳng áp (Định luật Charles)', unit: '—' },
          { sym: '(V)', desc: 'Đẳng tích (Định luật Gay-Lussac)', unit: '—' }
        ]
      },
      {
        name: 'Nguyên lý I Nhiệt động lực học',
        tex: '\\Delta U = A + Q',
        vars: [
          { sym: '\\Delta U', desc: 'Độ biến thiên nội năng của hệ', unit: 'J' },
          { sym: 'A', desc: 'Công (hệ nhận: A > 0; hệ thực hiện: A < 0)', unit: 'J' },
          { sym: 'Q', desc: 'Nhiệt lượng (hệ nhận: Q > 0; hệ tỏa: Q < 0)', unit: 'J' }
        ],
        note: 'Theo quy ước SGK GDPT 2018.'
      },
      {
        name: 'Quá trình đoạn nhiệt',
        tex: 'pV^{\\gamma} = \\text{const}, \\qquad TV^{\\gamma - 1} = \\text{const}',
        vars: [
          { sym: '\\gamma', desc: 'Chỉ số đoạn nhiệt (Cₚ / Cᵥ)', unit: '—' },
          { sym: 'p,\\, V,\\, T', desc: 'Áp suất, thể tích và nhiệt độ tuyệt đối', unit: 'Pa; m³; K' }
        ],
        note: 'Khí đơn nguyên tử: γ = 5/3; lưỡng nguyên tử: γ = 7/5.'
      },
      {
        name: 'Hiệu suất chu trình Carnot',
        tex: 'H_{\\max} = 1 - \\dfrac{T_2}{T_1}',
        vars: [
          { sym: 'H_{\\max}', desc: 'Hiệu suất tối đa của động cơ nhiệt', unit: '— (nhân 100%)' },
          { sym: 'T_1', desc: 'Nhiệt độ nguồn nóng', unit: 'K' },
          { sym: 'T_2', desc: 'Nhiệt độ nguồn lạnh (T₂ < T₁)', unit: 'K' }
        ]
      }
    ]
  },
  {
    id: 'elec',
    label: 'Điện học',
    color: '#0284c7',
    items: [
      {
        name: 'Định luật Coulomb',
        tex: 'F = k\\dfrac{|q_1 q_2|}{\\varepsilon r^2}',
        vars: [
          { sym: 'F', desc: 'Lực tương tác tĩnh điện giữa hai điện tích điểm', unit: 'N' },
          { sym: 'k', desc: 'Hằng số Coulomb (8,988×10⁹)', unit: 'N·m²/C²' },
          { sym: 'q_1,\\, q_2', desc: 'Độ lớn hai điện tích', unit: 'C' },
          { sym: '\\varepsilon', desc: 'Hằng số điện môi (chân không: ε = 1)', unit: '—' },
          { sym: 'r', desc: 'Khoảng cách giữa hai điện tích', unit: 'm' }
        ]
      },
      {
        name: 'Cường độ điện trường',
        tex: '\\vec{E} = \\dfrac{\\vec{F}}{q}, \\qquad E = k\\dfrac{|Q|}{\\varepsilon r^2}',
        vars: [
          { sym: '\\vec{E}', desc: 'Vector cường độ điện trường', unit: 'V/m (N/C)' },
          { sym: 'Q', desc: 'Điện tích nguồn gây ra điện trường', unit: 'C' },
          { sym: 'q', desc: 'Điện tích thử đặt vào điện trường', unit: 'C' }
        ]
      },
      {
        name: 'Công lực điện & Hiệu điện thế',
        tex: 'A_{MN} = qEd = qU_{MN}',
        vars: [
          { sym: 'A_{MN}', desc: 'Công của lực điện khi q đi từ M đến N', unit: 'J' },
          { sym: 'E', desc: 'Cường độ điện trường đều', unit: 'V/m' },
          { sym: 'd', desc: 'Hình chiếu độ dịch chuyển lên phương đường sức', unit: 'm' },
          { sym: 'U_{MN}', desc: 'Hiệu điện thế giữa M và N (Vₘ − Vₙ)', unit: 'V' }
        ]
      },
      {
        name: 'Tụ điện & Năng lượng điện trường',
        tex: 'C = \\dfrac{Q}{U}, \\qquad W = \\tfrac{1}{2}CU^2 = \\dfrac{Q^2}{2C}',
        vars: [
          { sym: 'C', desc: 'Điện dung của tụ điện', unit: 'F' },
          { sym: 'Q', desc: 'Điện tích tích trên bản tụ', unit: 'C' },
          { sym: 'U', desc: 'Hiệu điện thế giữa hai bản', unit: 'V' },
          { sym: 'W', desc: 'Năng lượng điện trường trong tụ', unit: 'J' }
        ]
      },
      {
        name: 'Định luật Ohm cho đoạn mạch',
        tex: 'I = \\dfrac{U}{R}, \\qquad R = \\rho\\dfrac{\\ell}{S}',
        vars: [
          { sym: 'I', desc: 'Cường độ dòng điện', unit: 'A' },
          { sym: 'U', desc: 'Hiệu điện thế hai đầu đoạn mạch', unit: 'V' },
          { sym: 'R', desc: 'Điện trở đoạn mạch', unit: 'Ω' },
          { sym: '\\rho', desc: 'Điện trở suất vật liệu', unit: 'Ω·m' },
          { sym: '\\ell,\\, S', desc: 'Chiều dài và tiết diện dây dẫn', unit: 'm; m²' }
        ]
      },
      {
        name: 'Định luật Ohm toàn mạch',
        tex: 'I = \\dfrac{\\mathcal{E}}{R + r}, \\qquad U = \\mathcal{E} - Ir',
        vars: [
          { sym: '\\mathcal{E}', desc: 'Suất điện động của nguồn điện', unit: 'V' },
          { sym: 'r', desc: 'Điện trở trong của nguồn', unit: 'Ω' },
          { sym: 'R', desc: 'Điện trở tương đương mạch ngoài', unit: 'Ω' },
          { sym: 'U', desc: 'Hiệu điện thế mạch ngoài', unit: 'V' }
        ]
      },
      {
        name: 'Công suất điện & Định luật Joule–Lenz',
        tex: 'P = UI = I^2 R = \\dfrac{U^2}{R}, \\qquad Q = I^2 Rt',
        vars: [
          { sym: 'P', desc: 'Công suất tiêu thụ điện', unit: 'W' },
          { sym: 'Q', desc: 'Nhiệt lượng tỏa ra trên điện trở R', unit: 'J' },
          { sym: 't', desc: 'Thời gian dòng điện chạy qua', unit: 's' }
        ]
      }
    ]
  },
  {
    id: 'mag',
    label: 'Từ trường & CƯĐT',
    color: '#0d9488',
    items: [
      {
        name: 'Lực từ lên dây dẫn mang dòng điện',
        tex: 'F = B I \\ell \\sin\\alpha',
        vars: [
          { sym: 'F', desc: 'Độ lớn lực từ (quy tắc bàn tay trái)', unit: 'N' },
          { sym: 'B', desc: 'Cảm ứng từ', unit: 'T (Tesla)' },
          { sym: 'I', desc: 'Cường độ dòng điện trong dây', unit: 'A' },
          { sym: '\\ell', desc: 'Chiều dài đoạn dây trong từ trường', unit: 'm' },
          { sym: '\\alpha', desc: 'Góc giữa dây dẫn và vector cảm ứng từ B', unit: '°' }
        ]
      },
      {
        name: 'Lực Lorentz lên hạt mang điện',
        tex: 'f_L = |q| v B \\sin\\alpha',
        vars: [
          { sym: 'f_L', desc: 'Độ lớn lực Lorentz', unit: 'N' },
          { sym: 'q', desc: 'Điện tích của hạt', unit: 'C' },
          { sym: 'v', desc: 'Tốc độ hạt chuyển động', unit: 'm/s' },
          { sym: 'B', desc: 'Độ lớn cảm ứng từ', unit: 'T' },
          { sym: '\\alpha', desc: 'Góc hợp bởi vector vận tốc và vector B', unit: '°' }
        ]
      },
      {
        name: 'Từ thông',
        tex: '\\Phi = N B S \\cos\\alpha',
        vars: [
          { sym: '\\Phi', desc: 'Từ thông gửi qua khung dây N vòng', unit: 'Wb (Weber)' },
          { sym: 'N', desc: 'Số vòng dây của khung', unit: '—' },
          { sym: 'S', desc: 'Diện tích mỗi vòng dây', unit: 'm²' },
          { sym: '\\alpha', desc: 'Góc giữa pháp tuyến mặt khung và B', unit: '°' }
        ]
      },
      {
        name: 'Định luật cảm ứng điện từ Faraday–Lenz',
        tex: 'e_c = -N\\dfrac{\\Delta\\Phi}{\\Delta t}',
        vars: [
          { sym: 'e_c', desc: 'Suất điện động cảm ứng', unit: 'V' },
          { sym: '\\Delta\\Phi', desc: 'Độ biến thiên từ thông qua 1 vòng dây', unit: 'Wb' },
          { sym: '\\Delta t', desc: 'Thời gian xảy ra biến thiên', unit: 's' }
        ],
        note: 'Dấu (−) biểu thị định luật Lenz: dòng cảm ứng chống lại nguyên nhân sinh ra nó.'
      },
      {
        name: 'Suất điện động thanh dẫn chuyển động',
        tex: '|e_c| = B \\ell v \\sin\\theta',
        vars: [
          { sym: '\\ell', desc: 'Chiều dài thanh dẫn', unit: 'm' },
          { sym: 'v', desc: 'Tốc độ chuyển động của thanh', unit: 'm/s' },
          { sym: '\\theta', desc: 'Góc giữa phương chuyển động v và B', unit: '°' }
        ]
      },
      {
        name: 'Mạch điện xoay chiều RLC nối tiếp',
        tex: 'Z = \\sqrt{R^2 + (Z_L - Z_C)^2}, \\qquad Z_L = \\omega L, \\qquad Z_C = \\dfrac{1}{\\omega C}',
        vars: [
          { sym: 'Z', desc: 'Tổng trở mạch RLC', unit: 'Ω' },
          { sym: 'Z_L,\\, Z_C', desc: 'Cảm kháng và dung kháng', unit: 'Ω' },
          { sym: 'L,\\, C', desc: 'Độ tự cảm và điện dung', unit: 'H; F' },
          { sym: '\\omega', desc: 'Tần số góc dòng xoay chiều (ω = 2πf)', unit: 'rad/s' }
        ],
        note: 'Cộng hưởng khi $Z_L = Z_C \\; (\\omega = 1/\\sqrt{LC})$.'
      },
      {
        name: 'Máy biến áp lý tưởng',
        tex: '\\dfrac{U_1}{U_2} = \\dfrac{N_1}{N_2} = \\dfrac{I_2}{I_1}',
        vars: [
          { sym: 'U_1,\\, U_2', desc: 'Điện áp hiệu dụng sơ cấp và thứ cấp', unit: 'V' },
          { sym: 'N_1,\\, N_2', desc: 'Số vòng dây cuộn sơ cấp và thứ cấp', unit: 'vòng' },
          { sym: 'I_1,\\, I_2', desc: 'Cường độ dòng hiệu dụng hai cuộn', unit: 'A' }
        ]
      }
    ]
  },
  {
    id: 'optics',
    label: 'Quang học',
    color: '#eab308',
    items: [
      {
        name: 'Định luật phản xạ ánh sáng',
        tex: "i' = i",
        vars: [
          { sym: 'i', desc: 'Góc tới (hợp bởi tia tới và pháp tuyến)', unit: '°' },
          { sym: "i'", desc: 'Góc phản xạ', unit: '°' }
        ]
      },
      {
        name: 'Định luật khúc xạ Snell',
        tex: 'n_1 \\sin i = n_2 \\sin r',
        vars: [
          { sym: 'n_1,\\, n_2', desc: 'Chiết suất môi trường tới và môi trường khúc xạ', unit: '—' },
          { sym: 'i,\\, r', desc: 'Góc tới và góc khúc xạ', unit: '°' }
        ]
      },
      {
        name: 'Phản xạ toàn phần',
        tex: '\\sin i_{\\text{gh}} = \\dfrac{n_2}{n_1} \\qquad (n_1 > n_2)',
        vars: [
          { sym: 'i_{\\text{gh}}', desc: 'Góc giới hạn phản xạ toàn phần', unit: '°' },
          { sym: 'n_1,\\, n_2', desc: 'Chiết suất môi trường chiết quang hơn và kém hơn', unit: '—' }
        ],
        note: 'Xảy ra khi ánh sáng đi từ n₁ > n₂ và góc tới i ≥ i_gh.'
      },
      {
        name: 'Công thức thấu kính mỏng',
        tex: '\\dfrac{1}{f} = \\dfrac{1}{d} + \\dfrac{1}{d\'}, \\qquad D = \\dfrac{1}{f}',
        vars: [
          { sym: 'f', desc: 'Tiêu cự (f > 0: hội tụ; f < 0: phân kỳ)', unit: 'm' },
          { sym: 'd', desc: 'Khoảng cách từ vật đến quang tâm', unit: 'm' },
          { sym: "d'", desc: 'Khoảng cách từ ảnh đến quang tâm (d′ > 0: ảnh thật)', unit: 'm' },
          { sym: 'D', desc: 'Độ tụ của thấu kính', unit: 'dp (đi-ốp)' }
        ]
      },
      {
        name: 'Độ phóng đại ảnh qua thấu kính',
        tex: "k = -\\dfrac{d'}{d} = \\dfrac{\\overline{A'B'}}{\\overline{AB}}",
        vars: [
          { sym: 'k', desc: 'Số phóng đại (k < 0: ngược chiều; k > 0: cùng chiều)', unit: '—' },
          { sym: 'AB,\\, A\'B\'', desc: 'Chiều cao vật và ảnh', unit: 'm' }
        ]
      },
      {
        name: 'Giao thoa ánh sáng (Khe Young)',
        tex: 'i = \\dfrac{\\lambda D}{a}, \\qquad x_k = k\\,i',
        vars: [
          { sym: 'i', desc: 'Khoảng vân (giữa hai vân sáng liên tiếp)', unit: 'm' },
          { sym: '\\lambda', desc: 'Bước sóng ánh sáng đơn sắc', unit: 'm' },
          { sym: 'D', desc: 'Khoảng cách từ mặt phẳng hai khe đến màn', unit: 'm' },
          { sym: 'a', desc: 'Khoảng cách giữa hai khe sáng', unit: 'm' },
          { sym: 'x_k', desc: 'Tọa độ vân sáng bậc k (k ∈ ℤ)', unit: 'm' }
        ]
      }
    ]
  },
  {
    id: 'modern',
    label: 'Hiện đại & Hạt nhân',
    color: '#6366f1',
    items: [
      {
        name: 'Năng lượng photon',
        tex: '\\varepsilon = hf = \\dfrac{hc}{\\lambda}',
        vars: [
          { sym: '\\varepsilon', desc: 'Năng lượng của một photon', unit: 'J hoặc eV' },
          { sym: 'h', desc: 'Hằng số Planck (6,626×10⁻³⁴)', unit: 'J·s' },
          { sym: 'c', desc: 'Tốc độ ánh sáng trong chân không (~3×10⁸)', unit: 'm/s' },
          { sym: 'f,\\, \\lambda', desc: 'Tần số và bước sóng ánh sáng', unit: 'Hz; m' }
        ]
      },
      {
        name: 'Phương trình quang điện Einstein',
        tex: '\\dfrac{hc}{\\lambda} = A + \\tfrac{1}{2}m_e v_{0\\max}^2',
        vars: [
          { sym: 'A', desc: 'Công thoát electron khỏi kim loại (hc/λ₀)', unit: 'J hoặc eV' },
          { sym: 'm_e', desc: 'Khối lượng electron (9,109×10⁻³¹)', unit: 'kg' },
          { sym: 'v_{0\\max}', desc: 'Vận tốc ban đầu cực đại của quang electron', unit: 'm/s' }
        ],
        note: 'Xảy ra khi λ ≤ λ₀ (giới hạn quang điện).'
      },
      {
        name: 'Mức năng lượng nguyên tử Bohr (Hydro)',
        tex: 'E_n = -\\dfrac{13{,}6}{n^2}\\,\\text{eV}, \\qquad hf = E_{\\text{cao}} - E_{\\text{thấp}}',
        vars: [
          { sym: 'n', desc: 'Số lượng tử chính (n = 1, 2, 3, ...)', unit: '—' },
          { sym: 'E_n', desc: 'Năng lượng trạng thái dừng thứ n', unit: 'eV' }
        ]
      },
      {
        name: 'Bước sóng de Broglie',
        tex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}',
        vars: [
          { sym: '\\lambda', desc: 'Bước sóng vật chất của hạt', unit: 'm' },
          { sym: 'p', desc: 'Động lượng của hạt', unit: 'kg·m/s' }
        ]
      },
      {
        name: 'Định luật phóng xạ',
        tex: 'N(t) = N_0\\,2^{-t/T} = N_0 e^{-\\lambda t}, \\qquad \\lambda = \\dfrac{\\ln 2}{T}',
        vars: [
          { sym: 'N_0,\\, N(t)', desc: 'Số hạt nhân ban đầu và còn lại tại thời điểm t', unit: 'hạt' },
          { sym: 'T', desc: 'Chu kỳ bán rã', unit: 's (hoặc ngày, năm)' },
          { sym: '\\lambda', desc: 'Hằng số phóng xạ', unit: 's⁻¹' }
        ]
      },
      {
        name: 'Độ hụt khối & Năng lượng liên kết',
        tex: '\\Delta m = Zm_p + (A - Z)m_n - m_X, \\qquad W_{\\text{lk}} = \\Delta m\\,c^2',
        vars: [
          { sym: 'Z,\\, A', desc: 'Số proton và số khối hạt nhân', unit: '—' },
          { sym: 'm_p,\\, m_n', desc: 'Khối lượng proton và neutron tự do', unit: 'u hoặc kg' },
          { sym: 'm_X', desc: 'Khối lượng hạt nhân X', unit: 'u hoặc kg' },
          { sym: 'W_{\\text{lk}}', desc: 'Năng lượng liên kết (1 u·c² ≈ 931,5 MeV)', unit: 'MeV hoặc J' }
        ]
      },
      {
        name: 'Hệ thức Einstein (Khối lượng – Năng lượng)',
        tex: 'E = m c^2',
        vars: [
          { sym: 'E', desc: 'Năng lượng nghỉ / toàn phần', unit: 'J' },
          { sym: 'm', desc: 'Khối lượng', unit: 'kg' },
          { sym: 'c', desc: 'Tốc độ ánh sáng trong chân không', unit: 'm/s' }
        ]
      }
    ]
  }
];
