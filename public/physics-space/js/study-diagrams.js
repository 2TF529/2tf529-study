/* =========================================================
   js/study-diagrams.js — Hình vẽ minh họa SVG sạch, sắc nét
   cho từng chủ đề & nhánh kiến thức trong phần Học liệu.
   Tự động tương thích nền sáng / nền tối nhờ dùng currentColor & accent.
   ========================================================= */
window.STUDY_DIAGRAMS = (function () {
  'use strict';

  const D = {
    // 1. Đồ thị v(t) chuyển động thẳng biến đổi đều
    sm_kin_uam: {
      caption: 'Đồ thị v(t) của chuyển động thẳng biến đổi đều: diện tích tô màu là độ dịch chuyển Δx.',
      svg: `<svg viewBox="0 0 320 135" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs><marker id="arA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z" fill="currentColor"/></marker></defs>
        <polygon points="48,108 48,78 260,30 260,108" fill="#10b981" fill-opacity="0.16"/>
        <line x1="48" y1="112" x2="292" y2="112" stroke="currentColor" stroke-width="1.6" marker-end="url(#arA)"/>
        <line x1="48" y1="112" x2="48" y2="14" stroke="currentColor" stroke-width="1.6" marker-end="url(#arA)"/>
        <line x1="48" y1="78" x2="260" y2="30" stroke="#059669" stroke-width="2.6"/>
        <line x1="48" y1="78" x2="260" y2="78" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.2"/>
        <line x1="260" y1="30" x2="260" y2="112" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.2"/>
        <circle cx="48" cy="78" r="3.5" fill="#059669"/>
        <circle cx="260" cy="30" r="3.5" fill="#059669"/>
        <text x="296" y="116" font-size="11" fill="currentColor" font-weight="700">t</text>
        <text x="36" y="18" font-size="11" fill="currentColor" font-weight="700">v</text>
        <text x="26" y="82" font-size="10" fill="currentColor">v₀</text>
        <text x="266" y="34" font-size="10" fill="#059669" font-weight="700">v = v₀ + at</text>
        <text x="255" y="126" font-size="10" fill="currentColor">t</text>
        <text x="128" y="96" font-size="10.5" fill="#047857" font-weight="700">S = Δx = v₀t + ½at²</text>
        <text x="165" y="65" font-size="9.5" fill="#047857">½at²</text>
      </svg>`
    },

    // 2. Chuyển động ném xiên
    sm_kin_proj: {
      caption: 'Quỹ đạo parabol ném xiên với góc α, phân tích vận tốc v₀ thành v₀ₓ và v₀ᵧ.',
      svg: `<svg viewBox="0 0 320 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs><marker id="arP" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#0284c7"/></marker></defs>
        <line x1="28" y1="116" x2="296" y2="116" stroke="currentColor" stroke-width="1.6"/>
        <line x1="36" y1="116" x2="36" y2="16" stroke="currentColor" stroke-width="1.4"/>
        <path d="M36 116 Q155 -8 274 116" stroke="#10b981" stroke-width="2.5" fill="none"/>
        <line x1="36" y1="116" x2="94" y2="62" stroke="#0284c7" stroke-width="2.2" marker-end="url(#arP)"/>
        <line x1="155" y1="54" x2="155" y2="116" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.3"/>
        <circle cx="155" cy="54" r="3.8" fill="#10b981"/>
        <path d="M62 116 A26 26 0 0 0 55 98" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="65" y="106" font-size="10.5" fill="#d97706" font-weight="700">α</text>
        <text x="72" y="59" font-size="10.5" fill="#0284c7" font-weight="700">v₀</text>
        <text x="161" y="88" font-size="10" fill="currentColor" font-weight="600">H_max</text>
        <text x="148" y="131" font-size="10.5" fill="currentColor" font-weight="700">L = v₀²sin2α / g</text>
      </svg>`
    },

    // 3. Chuyển động tròn đều
    sm_kin_circ: {
      caption: 'Trong chuyển động tròn đều, vector vận tốc v tiếp tuyến quỹ đạo và gia tốc hướng tâm a luôn hướng về tâm O.',
      svg: `<svg viewBox="0 0 320 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="160" cy="70" r="48" stroke="#10b981" stroke-width="2.2" stroke-dasharray="5 3"/>
        <circle cx="160" cy="70" r="3" fill="currentColor"/>
        <line x1="160" y1="70" x2="200" y2="43" stroke="currentColor" stroke-width="1.5"/>
        <circle cx="200" cy="43" r="4.5" fill="#10b981"/>
        <line x1="200" y1="43" x2="226" y2="82" stroke="#0284c7" stroke-width="2.2"/>
        <polygon points="229,87 221,82 229,77" fill="#0284c7"/>
        <line x1="200" y1="43" x2="173" y2="61" stroke="#e11d48" stroke-width="2.2"/>
        <polygon points="168,64 173,56 178,64" fill="#e11d48"/>
        <text x="150" y="82" font-size="10.5" fill="currentColor" font-weight="700">O</text>
        <text x="180" y="51" font-size="10" fill="currentColor">r</text>
        <text x="232" y="84" font-size="10.5" fill="#0284c7" font-weight="700">v⃗ = ωr</text>
        <text x="148" y="49" font-size="10" fill="#e11d48" font-weight="700">a⃗_ht</text>
      </svg>`
    },

    // 4. Mặt phẳng nghiêng & phân tích lực (tọa độ chính xác theo α = 21.63°)
    sm_dyn_newton: {
      caption: 'Phân tích trọng lực P thành Pₓ = mg·sinα dọc mặt nghiêng và Pᵧ = mg·cosα vuông góc mặt nghiêng.',
      svg: `<svg viewBox="0 0 320 156" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="mmArrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,1.5 L8.5,5 L0,8.5 z" fill="#0284c7"/>
          </marker>
          <marker id="mmArrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,1.5 L8.5,5 L0,8.5 z" fill="#e11d48"/>
          </marker>
          <marker id="mmArrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,1.5 L8.5,5 L0,8.5 z" fill="#d97706"/>
          </marker>
          <marker id="mmArrRoseSoft" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,1.8 L8.2,5 L0,8.2 z" fill="#fb7185"/>
          </marker>
        </defs>
        <!-- Ground baseline & hatching -->
        <line x1="22" y1="136" x2="294" y2="136" stroke="#64748b" stroke-width="1.4" stroke-opacity="0.55"/>
        <path d="M30,136 l-6,7 M46,136 l-6,7 M62,136 l-6,7 M78,136 l-6,7 M94,136 l-6,7 M110,136 l-6,7 M126,136 l-6,7 M142,136 l-6,7 M158,136 l-6,7 M174,136 l-6,7 M190,136 l-6,7 M206,136 l-6,7 M222,136 l-6,7 M238,136 l-6,7 M254,136 l-6,7 M270,136 l-6,7 M286,136 l-6,7" stroke="#64748b" stroke-width="1" stroke-opacity="0.35"/>
        <!-- Inclined plane wedge (α = atan2(92,232) = 21.63°) -->
        <polygon points="40,136 272,136 272,44" fill="#64748b" fill-opacity="0.14" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Right-angle symbol -->
        <polyline points="262,136 262,126 272,126" fill="none" stroke="#64748b" stroke-width="1.1"/>
        <!-- Angle α arc & label -->
        <path d="M84,136 A44,44 0 0,0 80.9,119.8" fill="none" stroke="#0f172a" stroke-width="1.3" stroke-opacity="0.7"/>
        <text x="90" y="130" font-size="11.5" font-style="italic" font-weight="700" fill="#0f172a">α</text>
        <!-- Block flush on slope at t=0.50 (156,90) rotated -21.63° -->
        <g transform="translate(156,90) rotate(-21.63)">
          <rect x="-22" y="-26" width="44" height="26" rx="3.5" fill="#10b981" fill-opacity="0.32" stroke="#059669" stroke-width="2"/>
          <!-- Dashed component decomposition P_x, P_y from CM (0,-13) -->
          <line x1="0" y1="-13" x2="-19.5" y2="-13" stroke="#fb7185" stroke-width="1.6" stroke-dasharray="3.5 2.5" marker-end="url(#mmArrRoseSoft)"/>
          <line x1="0" y1="-13" x2="0" y2="36.2" stroke="#fb7185" stroke-width="1.6" stroke-dasharray="3.5 2.5" marker-end="url(#mmArrRoseSoft)"/>
          <polyline points="-19.5,-13 -19.5,36.2 0,36.2" fill="none" stroke="#fb7185" stroke-width="1" stroke-dasharray="2.5 2.5" stroke-opacity="0.65"/>
          <!-- Normal force N (perp to slope, equal to P_y) -->
          <line x1="0" y1="-13" x2="0" y2="-61" stroke="#0284c7" stroke-width="2.2" marker-end="url(#mmArrBlue)"/>
          <!-- Friction / tension T along slope -->
          <line x1="0" y1="-13" x2="46" y2="-13" stroke="#d97706" stroke-width="2.2" marker-end="url(#mmArrAmber)"/>
          <!-- Center of mass dot -->
          <circle cx="0" cy="-13" r="2.7" fill="#0f172a" stroke="#fff" stroke-width="0.9"/>
        </g>
        <!-- Vertical weight vector P = mg from true CM (151.2, 77.9) -->
        <line x1="151.2" y1="77.9" x2="151.2" y2="130" stroke="#e11d48" stroke-width="2.4" marker-end="url(#mmArrRed)"/>
        <!-- Crisp non-overlapping labels -->
        <text x="139" y="25" font-size="11.5" font-weight="800" fill="#0284c7">N&#x20D7;</text>
        <text x="199" y="57" font-size="11" font-weight="800" fill="#d97706">T&#x20D7;</text>
        <text x="115" y="96" font-size="10.5" font-weight="700" fill="#e11d48">Pₓ</text>
        <text x="174" y="114" font-size="10.5" font-weight="700" fill="#e11d48">Pᵧ</text>
        <text x="157" y="131" font-size="11" font-weight="800" fill="#e11d48">P&#x20D7; = mg</text>
      </svg>`
    },

    // 5. Đường cua nghiêng
    sm_dyn_banked: {
      caption: 'Thành phần ngang N·sinβ đóng vai trò lực hướng tâm giúp xe vào cua bán kính r an toàn.',
      svg: `<svg viewBox="0 0 320 135" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="40" y1="112" x2="275" y2="112" stroke="currentColor" stroke-width="1.5"/>
        <line x1="40" y1="112" x2="265" y2="48" stroke="currentColor" stroke-width="2"/>
        <g transform="translate(155,79) rotate(-16)">
          <rect x="-20" y="-18" width="40" height="18" rx="4" fill="#0284c7" fill-opacity="0.25" stroke="#0284c7" stroke-width="1.8"/>
          <line x1="0" y1="-9" x2="0" y2="-52" stroke="#10b981" stroke-width="2.2"/>
          <text x="4" y="-44" font-size="10.5" fill="#059669" font-weight="700">N⃗</text>
        </g>
        <line x1="152" y1="71" x2="152" y2="110" stroke="#e11d48" stroke-width="2"/>
        <line x1="138" y1="36" x2="96" y2="36" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 2"/>
        <text x="76" y="39" font-size="9.5" fill="#d97706" font-weight="700">N sinβ = mv²/r</text>
        <text x="158" y="103" font-size="10" fill="#e11d48" font-weight="700">mg</text>
        <text x="68" y="106" font-size="10" fill="currentColor" font-weight="700">β</text>
      </svg>`
    },

    // 6. Áp suất thủy tĩnh & lực đẩy Ác-si-mét
    sm_fl_hydro: {
      caption: 'Chênh lệch áp suất giữa đáy dưới p₂ và mặt trên p₁ tạo nên lực đẩy Ác-si-mét F<sub>A</sub> = ρgV<sub>chìm</sub>.',
      svg: `<svg viewBox="0 0 320 135" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="92" y="28" width="136" height="92" rx="4" fill="#06b6d4" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>
        <rect x="130" y="54" width="60" height="44" rx="4" fill="#f59e0b" fill-opacity="0.28" stroke="#d97706" stroke-width="1.8"/>
        <line x1="160" y1="54" x2="160" y2="32" stroke="#0891b2" stroke-width="1.8"/>
        <line x1="160" y1="114" x2="160" y2="86" stroke="#059669" stroke-width="2.4"/>
        <polygon points="160,80 155,89 165,89" fill="#059669"/>
        <text x="170" y="92" font-size="10.5" fill="#059669" font-weight="700">F<tspan dy="2.5" font-size="7.5">A</tspan></text>
        <text x="146" y="77" font-size="10" fill="#b45309" font-weight="700">V<tspan dy="2.5" font-size="7.2">chìm</tspan></text>
        <text x="236" y="42" font-size="10" fill="currentColor">p₀</text>
        <text x="236" y="102" font-size="10" fill="#0891b2" font-weight="700">p = p₀ + ρgh</text>
      </svg>`
    },

    // 7. Ống Venturi / Bernoulli
    sm_fl_bernoulli: {
      caption: 'Tại đoạn ống hẹp (A₂ < A₁), tốc độ dòng chảy tăng (v₂ > v₁) nên áp suất tĩnh giảm (p₂ < p₁).',
      svg: `<svg viewBox="0 0 320 130" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M28 32 L105 32 Q128 32 136 50 L184 50 Q192 32 215 32 L292 32" stroke="currentColor" stroke-width="2"/>
        <path d="M28 102 L105 102 Q128 102 136 84 L184 84 Q192 102 215 102 L292 102" stroke="currentColor" stroke-width="2"/>
        <line x1="48" y1="67" x2="92" y2="67" stroke="#06b6d4" stroke-width="2.2"/>
        <line x1="138" y1="67" x2="184" y2="67" stroke="#0284c7" stroke-width="2.8"/>
        <line x1="224" y1="67" x2="268" y2="67" stroke="#06b6d4" stroke-width="2.2"/>
        <text x="48" y="57" font-size="10" fill="currentColor" font-weight="700">A₁, v₁, p₁</text>
        <text x="132" y="42" font-size="10" fill="#0284c7" font-weight="700">A₂, v₂↑, p₂↓</text>
        <text x="108" y="120" font-size="10" fill="currentColor">p + ½ρv² = const</text>
      </svg>`
    },

    // 8. Dao động điều hòa (đồ thị cos chính xác, chạm đúng +A và −A)
    sm_shm_core: {
      caption: 'Hình chiếu chuyển động tròn đều lên trục x cho đồ thị dao động điều hòa x(t) = A·cos(ωt + φ).',
      svg: `<svg viewBox="0 0 320 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="mmShmArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,1.5 L8.5,5 L0,8.5 z" fill="#475569"/>
          </marker>
        </defs>
        <line x1="44" y1="26" x2="292" y2="26" stroke="#8b5cf6" stroke-width="1" stroke-dasharray="3.5 3" stroke-opacity="0.55"/>
        <line x1="44" y1="102" x2="292" y2="102" stroke="#8b5cf6" stroke-width="1" stroke-dasharray="3.5 3" stroke-opacity="0.55"/>
        <line x1="26" y1="64" x2="298" y2="64" stroke="#475569" stroke-width="1.35" marker-end="url(#mmShmArr)"/>
        <line x1="44" y1="114" x2="44" y2="12" stroke="#475569" stroke-width="1.35" marker-end="url(#mmShmArr)"/>
        <path d="M44.0,26.0 L50.3,29.0 L56.5,37.8 L62.8,51.0 L69.0,64.0 L75.3,77.0 L81.5,90.2 L87.8,99.0 L94.0,102.0 L100.3,99.0 L106.5,90.2 L112.8,77.0 L119.0,64.0 L125.3,51.0 L131.5,37.8 L137.8,29.0 L144.0,26.0 L150.3,29.0 L156.5,37.8 L162.8,51.0 L169.0,64.0 L175.3,77.0 L181.5,90.2 L187.8,99.0 L194.0,102.0 L200.3,99.0 L206.5,90.2 L212.8,77.0 L219.0,64.0 L225.3,51.0 L231.5,37.8 L237.8,29.0 L244.0,26.0 L250.3,29.0 L256.5,37.8 L262.8,51.0 L269.0,64.0 L275.3,77.0 L281.5,90.2 L287.8,99.0" stroke="#7c3aed" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <!-- Period T bracket between two peaks -->
        <line x1="44" y1="18" x2="144" y2="18" stroke="#0284c7" stroke-width="1.2"/>
        <line x1="144" y1="15" x2="144" y2="25" stroke="#0284c7" stroke-width="1.1" stroke-dasharray="2 2"/>
        <text x="91" y="14" font-size="9.5" fill="#0284c7" font-weight="800">T</text>
        <text x="30" y="16" font-size="10" fill="#475569" font-weight="700">x</text>
        <text x="20" y="30" font-size="10" fill="#7c3aed" font-weight="700">+A</text>
        <text x="20" y="105" font-size="10" fill="#7c3aed" font-weight="700">−A</text>
        <text x="295" y="77" font-size="10" fill="#475569" font-weight="700">t</text>
        <text x="116" y="123" font-size="10.5" fill="#6d28d9" font-weight="700">x(t) = A cos(ωt + φ)</text>
      </svg>`
    },

    // 8b. Phản xạ & Sóng dừng (n = 3 bụng, 4 nút trên 2 đầu cố định)
    mw_rf: {
      caption: 'Sóng dừng trên dây 2 đầu cố định (n = 3): các nút đứng yên, các bụng dao động biên độ cực đại, khoảng cách giữa hai nút liên tiếp là λ/2.',
      svg: `<svg viewBox="0 0 320 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Fixed walls -->
        <line x1="44" y1="22" x2="44" y2="104" stroke="#475569" stroke-width="2.2"/>
        <path d="M44,26 l-7,6 M44,38 l-7,6 M44,50 l-7,6 M44,62 l-7,6 M44,74 l-7,6 M44,86 l-7,6 M44,98 l-7,6" stroke="#64748b" stroke-width="1" stroke-opacity="0.5"/>
        <line x1="278" y1="22" x2="278" y2="104" stroke="#475569" stroke-width="2.2"/>
        <path d="M278,26 l7,-6 M278,38 l7,-6 M278,50 l7,-6 M278,62 l7,-6 M278,74 l7,-6 M278,86 l7,-6 M278,98 l7,-6" stroke="#64748b" stroke-width="1" stroke-opacity="0.5"/>
        <!-- Equilibrium axis -->
        <line x1="44" y1="63" x2="278" y2="63" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4 3"/>
        <!-- Shaded standing wave loops -->
        <path d="M44,63 Q83,-3 122,63 Q161,129 200,63 Q239,-3 278,63 Q239,129 200,63 Q161,-3 122,63 Q83,129 44,63 Z" fill="#8b5cf6" fill-opacity="0.12"/>
        <!-- Primary & opposite-phase envelopes -->
        <path d="M44,63 Q83,-3 122,63 Q161,129 200,63 Q239,-3 278,63" stroke="#7c3aed" stroke-width="2.4" fill="none"/>
        <path d="M44,63 Q83,129 122,63 Q161,-3 200,63 Q239,129 278,63" stroke="#a78bfa" stroke-width="1.8" stroke-dasharray="5 3.5" fill="none"/>
        <!-- Antinode double arrow -->
        <line x1="83" y1="32" x2="83" y2="94" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="2.5 2"/>
        <circle cx="83" cy="30" r="2.8" fill="#0284c7"/>
        <circle cx="161" cy="96" r="2.8" fill="#0284c7"/>
        <circle cx="239" cy="30" r="2.8" fill="#0284c7"/>
        <!-- Nodes -->
        <circle cx="44" cy="63" r="3.4" fill="#e11d48" stroke="#fff" stroke-width="1"/>
        <circle cx="122" cy="63" r="3.4" fill="#e11d48" stroke="#fff" stroke-width="1"/>
        <circle cx="200" cy="63" r="3.4" fill="#e11d48" stroke="#fff" stroke-width="1"/>
        <circle cx="278" cy="63" r="3.4" fill="#e11d48" stroke="#fff" stroke-width="1"/>
        <!-- Wavelength λ/2 bracket -->
        <line x1="122" y1="112" x2="200" y2="112" stroke="#e11d48" stroke-width="1.3"/>
        <line x1="122" y1="108" x2="122" y2="116" stroke="#e11d48" stroke-width="1.3"/>
        <line x1="200" y1="108" x2="200" y2="116" stroke="#e11d48" stroke-width="1.3"/>
        <text x="153" y="126" font-size="10.5" fill="#e11d48" font-weight="800">λ/2</text>
        <!-- Crisp labels -->
        <text x="70" y="21" font-size="10" fill="#0284c7" font-weight="700">Bụng</text>
        <text x="112" y="53" font-size="9.5" fill="#e11d48" font-weight="700">Nút</text>
        <text x="190" y="53" font-size="9.5" fill="#e11d48" font-weight="700">Nút</text>
        <text x="226" y="21" font-size="10" fill="#0284c7" font-weight="700">Bụng</text>
      </svg>`
    },

    // 9. Giao thoa khe Young
    sm_wave_young: {
      caption: 'Sơ đồ thí nghiệm khe Young: hai nguồn kết hợp S₁, S₂ cách nhau a, chiếu tới màn cách D.',
      svg: `<svg viewBox="0 0 320 130" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="60" y1="16" x2="60" y2="114" stroke="currentColor" stroke-width="2.4"/>
        <rect x="57" y="42" width="6" height="8" fill="var(--surface, #fff)"/>
        <rect x="57" y="80" width="6" height="8" fill="var(--surface, #fff)"/>
        <line x1="255" y1="16" x2="255" y2="114" stroke="currentColor" stroke-width="2"/>
        <line x1="60" y1="46" x2="255" y2="34" stroke="#8b5cf6" stroke-width="1.6"/>
        <line x1="60" y1="84" x2="255" y2="34" stroke="#0284c7" stroke-width="1.6"/>
        <line x1="60" y1="65" x2="255" y2="65" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1"/>
        <circle cx="255" cy="34" r="3.5" fill="#f59e0b"/>
        <text x="42" y="49" font-size="10" fill="currentColor" font-weight="700">S₁</text>
        <text x="42" y="87" font-size="10" fill="currentColor" font-weight="700">S₂</text>
        <text x="46" y="69" font-size="9.5" fill="#7c3aed" font-weight="700">a</text>
        <text x="150" y="79" font-size="10" fill="currentColor" font-weight="700">D</text>
        <text x="262" y="37" font-size="10" fill="#d97706" font-weight="700">x_k = k·i</text>
      </svg>`
    },

    // 10. Chu trình Carnot P-V
    sm_th_carnot: {
      caption: 'Giản đồ p–V của chu trình Carnot: 2 đường đẳng nhiệt (T₁, T₂) xen kẽ 2 đường đoạn nhiệt.',
      svg: `<svg viewBox="0 0 320 135" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="42" y1="112" x2="288" y2="112" stroke="currentColor" stroke-width="1.5"/>
        <line x1="42" y1="112" x2="42" y2="14" stroke="currentColor" stroke-width="1.5"/>
        <path d="M84 32 Q132 54 188 64 Q212 84 242 96 Q178 90 120 76 Q98 56 84 32 Z" fill="#f97316" fill-opacity="0.16" stroke="#f97316" stroke-width="2.2"/>
        <text x="74" y="28" font-size="10" fill="currentColor" font-weight="700">1</text>
        <text x="190" y="60" font-size="10" fill="currentColor" font-weight="700">2</text>
        <text x="246" y="100" font-size="10" fill="currentColor" font-weight="700">3</text>
        <text x="108" y="84" font-size="10" fill="currentColor" font-weight="700">4</text>
        <text x="130" y="42" font-size="10" fill="#ea580c" font-weight="700">T₁ (nhận Q₁)</text>
        <text x="148" y="104" font-size="10" fill="#0284c7" font-weight="700">T₂ (nhả Q₂)</text>
        <text x="28" y="20" font-size="11" fill="currentColor" font-weight="700">p</text>
        <text x="291" y="116" font-size="11" fill="currentColor" font-weight="700">V</text>
      </svg>`
    },

    // 11. Giản đồ Fresnel RLC
    sm_em_rlc: {
      caption: 'Giản đồ vector (phasor) mạch RLC nối tiếp: Z_L hướng lên, Z_C hướng xuống, R nằm ngang.',
      svg: `<svg viewBox="0 0 320 135" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="80" y1="82" x2="210" y2="82" stroke="#059669" stroke-width="2.4"/>
        <line x1="80" y1="82" x2="80" y2="22" stroke="#0284c7" stroke-width="2.2"/>
        <line x1="80" y1="82" x2="80" y2="118" stroke="#f59e0b" stroke-width="2.2"/>
        <line x1="80" y1="82" x2="210" y2="38" stroke="#e11d48" stroke-width="2.6"/>
        <line x1="210" y1="38" x2="210" y2="82" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.2"/>
        <text x="142" y="96" font-size="10.5" fill="#059669" font-weight="700">R</text>
        <text x="58" y="29" font-size="10.5" fill="#0284c7" font-weight="700">Z_L</text>
        <text x="58" y="116" font-size="10.5" fill="#d97706" font-weight="700">Z_C</text>
        <text x="148" y="51" font-size="11" fill="#e11d48" font-weight="700">Z</text>
        <text x="218" y="64" font-size="10" fill="currentColor">Z_L − Z_C</text>
        <text x="108" y="76" font-size="10.5" fill="#e11d48" font-weight="700">φ</text>
      </svg>`
    },

    sm_op_snell: {
      caption: "Tia sáng khúc xạ & phản xạ tại mặt phân cách không khí (n₁ = 1,00) – thủy tinh (n₂ = 1,50): góc tới 45° cho góc khúc xạ chính xác 28,1°.",
      svg: `<svg viewBox="0 0 360 165" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="snellGlass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0.06"/>
      </linearGradient>
    </defs>
    <rect x="20" y="84" width="320" height="68" rx="4" fill="url(#snellGlass)"/>
    <line x1="20" y1="84" x2="340" y2="84" stroke="currentColor" stroke-width="1.8"/>
    <line x1="180" y1="12" x2="180" y2="152" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.3"/>
    <!-- Incident ray -->
    <line x1="127.7" y1="31.7" x2="180" y2="84" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
    <polygon points="159.9,63.9 152.2,60.3 156.3,56.2" fill="#f59e0b"/>
    <!-- Weak reflected ray -->
    <line x1="180" y1="84" x2="224.5" y2="39.5" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 2" stroke-opacity="0.72"/>
    <polygon points="209.9,54.1 207.1,60.2 203.8,56.9" fill="#f59e0b"/>
    <!-- Refracted ray -->
    <line x1="180" y1="84" x2="214.9" y2="149.3" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/>
    <polygon points="202.2,125.6 195.8,119.8 201.0,117.1" fill="#0284c7"/>
    <!-- Angle arcs -->
    <path d="M 180 58 A 26 26 0 0 0 161.6 65.6" stroke="#f59e0b" stroke-width="1.5"/>
    <path d="M 180 110 A 26 26 0 0 1 192.3 106.9" stroke="#0284c7" stroke-width="1.5"/>
    <path d="M 180 61 A 23 23 0 0 1 196.3 67.7" stroke="#f59e0b" stroke-width="1.2" stroke-opacity="0.65"/>
    <circle cx="180" cy="84" r="3.2" fill="currentColor"/>
    <text x="32" y="72" font-size="10.5" fill="currentColor" font-weight="700">n₁ = 1,00</text>
    <text x="32" y="101" font-size="10.5" fill="#0284c7" font-weight="700">n₂ = 1,50 (&gt; n₁)</text>
    <text x="155" y="51" font-size="10.5" fill="#d97706" font-weight="700">i = 45°</text>
    <text x="187" y="54" font-size="9.5" fill="#d97706" fill-opacity="0.85" font-weight="600">i′</text>
    <text x="186" y="121" font-size="10.5" fill="#0284c7" font-weight="700">r = 28,1°</text>
    <text x="186" y="21" font-size="9.5" fill="#64748b" font-weight="600">N (pháp tuyến)</text>
    <text x="230" y="143" font-size="10" fill="currentColor" font-weight="700">n₁ sin i = n₂ sin r</text>
  </svg>`
    },

    sm_op_lens: {
      caption: "3 tia sáng đặc biệt qua thấu kính hội tụ tạo ảnh thật ngược chiều chính xác tại giao điểm B′: 1/f = 1/d + 1/d′.",
      svg: `<svg viewBox="0 0 360 168" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lensGlass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.16"/>
        <stop offset="50%" stop-color="#0ea5e9" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.16"/>
      </linearGradient>
    </defs>
    <!-- Principal axis -->
    <line x1="18" y1="84" x2="344" y2="84" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.65"/>
    <!-- Lens body -->
    <path d="M 170 20 Q 181 84 170 148 Q 159 84 170 20 Z" fill="url(#lensGlass)" stroke="#0284c7" stroke-width="1.9"/>
    <!-- Ray 1: parallel -> F' -> B' -->
    <line x1="74" y1="48" x2="170" y2="48" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="130.4,48.0 123.5,50.5 123.5,45.5" fill="#f59e0b"/>
    <line x1="170" y1="48" x2="304.4" y2="134.4" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="242.9,94.9 235.7,93.3 238.5,89.0" fill="#f59e0b"/>
    <!-- Ray 2: through optical center O -->
    <line x1="74" y1="48" x2="304.4" y2="134.4" stroke="#8b5cf6" stroke-width="1.9"/>
    <polygon points="155.7,78.6 148.4,78.6 150.1,73.9" fill="#8b5cf6"/>
    <!-- Ray 3: through F -> parallel -->
    <line x1="74" y1="48" x2="170" y2="134.4" stroke="#06b6d4" stroke-width="1.8"/>
    <polygon points="119.7,89.1 113.4,86.6 116.5,83.1" fill="#06b6d4"/>
    <line x1="170" y1="134.4" x2="304.4" y2="134.4" stroke="#06b6d4" stroke-width="1.8"/>
    <polygon points="240.5,134.4 234.2,136.7 234.2,132.1" fill="#06b6d4"/>
    <!-- Object AB -->
    <line x1="74" y1="84" x2="74" y2="48" stroke="#10b981" stroke-width="2.8"/>
    <polygon points="74.0,45.2 76.9,53.3 71.1,53.3" fill="#10b981"/>
    <!-- Image A'B' -->
    <line x1="304.4" y1="84" x2="304.4" y2="134.4" stroke="#e11d48" stroke-width="2.8"/>
    <polygon points="304.4,136.6 301.5,128.5 307.3,128.5" fill="#e11d48"/>
    <!-- Focal points -->
    <circle cx="114" cy="84" r="3" fill="#0284c7"/>
    <circle cx="226" cy="84" r="3" fill="#0284c7"/>
    <circle cx="170" cy="84" r="2.6" fill="currentColor"/>
    <!-- Distance brackets -->
    <line x1="74" y1="154" x2="170" y2="154" stroke="#10b981" stroke-width="1.2" stroke-dasharray="3 2"/>
    <line x1="170" y1="154" x2="304.4" y2="154" stroke="#e11d48" stroke-width="1.2" stroke-dasharray="3 2"/>
    <text x="114" y="164" font-size="9.5" fill="#059669" font-weight="700">d</text>
    <text x="235" y="164" font-size="9.5" fill="#e11d48" font-weight="700">d′</text>
    <!-- Labels -->
    <text x="70" y="98" font-size="10.5" fill="#059669" font-weight="700">A</text>
    <text x="69" y="41" font-size="10.5" fill="#059669" font-weight="700">B</text>
    <text x="110" y="99" font-size="10" fill="#0284c7" font-weight="700">F</text>
    <text x="222" y="76" font-size="10" fill="#0284c7" font-weight="700">F′</text>
    <text x="158" y="98" font-size="10" fill="currentColor" font-weight="700">O</text>
    <text x="299.4" y="76" font-size="10.5" fill="#e11d48" font-weight="700">A′</text>
    <text x="299.4" y="147.4" font-size="10.5" fill="#e11d48" font-weight="700">B′</text>
    <text x="220" y="25" font-size="10" fill="currentColor" font-weight="700">1/f = 1/d + 1/d′</text>
  </svg>`
    },

    sm_op_mirror: {
      caption: "Sơ đồ tạo ảnh thật ngược chiều qua gương cầu lõm (f = R/2) với 3 tia sáng đặc biệt hội tụ tại B′.",
      svg: `<svg viewBox="0 0 360 168" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Principal axis -->
    <line x1="24" y1="86" x2="338" y2="86" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.65"/>
    <!-- Mirror arc -->
    <path d="M 280.3 26.0 A 130 130 0 0 1 280.3 146.0" stroke="#0284c7" stroke-width="3.2" stroke-linecap="round"/>
    <!-- Hatching on back of mirror -->
    <line x1="285.7" y1="33.0" x2="292.7" y2="28.0" stroke="#64748b" stroke-width="1.1"/><line x1="291.9" y1="50.1" x2="298.9" y2="45.1" stroke="#64748b" stroke-width="1.1"/><line x1="295.7" y1="67.9" x2="302.7" y2="62.9" stroke="#64748b" stroke-width="1.1"/><line x1="297.0" y1="86.0" x2="304.0" y2="81.0" stroke="#64748b" stroke-width="1.1"/><line x1="295.7" y1="104.1" x2="302.7" y2="99.1" stroke="#64748b" stroke-width="1.1"/><line x1="291.9" y1="121.9" x2="298.9" y2="116.9" stroke="#64748b" stroke-width="1.1"/><line x1="285.7" y1="139.0" x2="292.7" y2="134.0" stroke="#64748b" stroke-width="1.1"/>
    <!-- Ray 1: parallel -> mirror -> through F -> B' -->
    <line x1="120" y1="44" x2="288.0" y2="44" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="207.6,44.0 200.7,46.5 200.7,41.5" fill="#f59e0b"/>
    <line x1="288.0" y1="44" x2="191.6" y2="110.8" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="244.6,74.1 248.8,68.1 251.7,72.3" fill="#f59e0b"/>
    <!-- Ray 2: through F -> mirror -> parallel to B' -->
    <line x1="120" y1="44" x2="292.6" y2="110.8" stroke="#06b6d4" stroke-width="1.9"/>
    <polygon points="195.7,73.3 188.6,73.2 190.4,68.6" fill="#06b6d4"/>
    <line x1="292.6" y1="110.8" x2="191.6" y2="110.8" stroke="#06b6d4" stroke-width="1.9"/>
    <polygon points="233.6,110.8 240.2,108.4 240.2,113.3" fill="#06b6d4"/>
    <!-- Ray 3: through C -> B' -->
    <line x1="120" y1="44" x2="191.6" y2="110.8" stroke="#8b5cf6" stroke-width="1.6" stroke-dasharray="4 2"/>
    <!-- Object AB -->
    <line x1="120" y1="86" x2="120" y2="44" stroke="#10b981" stroke-width="2.8"/>
    <polygon points="120.0,41.5 122.9,49.5 117.1,49.5" fill="#10b981"/>
    <!-- Image A'B' -->
    <line x1="191.6" y1="86" x2="191.6" y2="110.8" stroke="#e11d48" stroke-width="2.8"/>
    <polygon points="191.6,114.0 188.7,106.0 194.5,106.0" fill="#e11d48"/>
    <!-- Key points -->
    <circle cx="165" cy="86" r="3" fill="#8b5cf6"/>
    <circle cx="230" cy="86" r="3" fill="#0284c7"/>
    <circle cx="295" cy="86" r="2.6" fill="currentColor"/>
    <text x="116" y="101" font-size="10.5" fill="#059669" font-weight="700">A</text>
    <text x="116" y="37" font-size="10.5" fill="#059669" font-weight="700">B</text>
    <text x="161" y="101" font-size="10" fill="#7c3aed" font-weight="700">C</text>
    <text x="226" y="101" font-size="10" fill="#0284c7" font-weight="700">F</text>
    <text x="301" y="100" font-size="10" fill="currentColor" font-weight="700">O</text>
    <text x="186.59090909090912" y="78" font-size="10.5" fill="#e11d48" font-weight="700">A′</text>
    <text x="186.59090909090912" y="123.81818181818181" font-size="10.5" fill="#e11d48" font-weight="700">B′</text>
    <text x="30" y="25" font-size="10" fill="currentColor" font-weight="700">Gương cầu lõm: f = R/2</text>
  </svg>`
    },

    sm_op_prism: {
      caption: "Chùm ánh sáng trắng đi qua lăng kính chiết suất thay đổi theo bước sóng bị tán sắc từ đỏ (lệch ít nhất) đến tím (lệch nhiều nhất).",
      svg: `<svg viewBox="0 0 360 165" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="prismFill" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.48"/>
        <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0.28"/>
      </linearGradient>
    </defs>
    <!-- White incident ray -->
    <line x1="22" y1="102" x2="139" y2="80" stroke="#94a3b8" stroke-width="4.2" stroke-linecap="round"/>
    <line x1="22" y1="102" x2="139" y2="80" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/>
    <polygon points="86.7,89.8 79.8,93.9 78.8,88.5" fill="#64748b"/>
    <!-- Dispersed rays inside & outside -->
    
      <line x1="139" y1="80" x2="204.0" y2="77.0" stroke="#ef4444" stroke-width="1.9" stroke-opacity="0.88"/>
      <line x1="204.0" y1="77.0" x2="330" y2="89.0" stroke="#ef4444" stroke-width="2.3" stroke-linecap="round"/>
    
      <line x1="139" y1="80" x2="206.3" y2="81.0" stroke="#f97316" stroke-width="1.9" stroke-opacity="0.88"/>
      <line x1="206.3" y1="81.0" x2="330" y2="97.3" stroke="#f97316" stroke-width="2.3" stroke-linecap="round"/>
    
      <line x1="139" y1="80" x2="208.7" y2="85.0" stroke="#eab308" stroke-width="1.9" stroke-opacity="0.88"/>
      <line x1="208.7" y1="85.0" x2="330" y2="105.7" stroke="#eab308" stroke-width="2.3" stroke-linecap="round"/>
    
      <line x1="139" y1="80" x2="211.0" y2="89.0" stroke="#22c55e" stroke-width="1.9" stroke-opacity="0.88"/>
      <line x1="211.0" y1="89.0" x2="330" y2="114.0" stroke="#22c55e" stroke-width="2.3" stroke-linecap="round"/>
    
      <line x1="139" y1="80" x2="213.3" y2="93.0" stroke="#06b6d4" stroke-width="1.9" stroke-opacity="0.88"/>
      <line x1="213.3" y1="93.0" x2="330" y2="122.3" stroke="#06b6d4" stroke-width="2.3" stroke-linecap="round"/>
    
      <line x1="139" y1="80" x2="215.7" y2="97.0" stroke="#3b82f6" stroke-width="1.9" stroke-opacity="0.88"/>
      <line x1="215.7" y1="97.0" x2="330" y2="130.7" stroke="#3b82f6" stroke-width="2.3" stroke-linecap="round"/>
    
      <line x1="139" y1="80" x2="218.0" y2="101.0" stroke="#8b5cf6" stroke-width="1.9" stroke-opacity="0.88"/>
      <line x1="218.0" y1="101.0" x2="330" y2="139.0" stroke="#8b5cf6" stroke-width="2.3" stroke-linecap="round"/>
    
    <!-- Prism triangle -->
    <polygon points="172,22 102,144 242,144" fill="url(#prismFill)" stroke="#0284c7" stroke-width="2.1" stroke-linejoin="round"/>
    <!-- Apex angle A arc -->
    <path d="M 162 40 A 20 20 0 0 0 182 40" stroke="#0284c7" stroke-width="1.3"/>
    <text x="168" y="54" font-size="10.5" fill="#0284c7" font-weight="700">A</text>
    <!-- Labels -->
    <text x="20" y="90" font-size="10" fill="currentColor" font-weight="700">Ánh sáng trắng</text>
    <text x="280" y="83" font-size="10" fill="#dc2626" font-weight="700">Đỏ (n_min)</text>
    <text x="275" y="152" font-size="10" fill="#7c3aed" font-weight="700">Tím (n_max)</text>
    <text x="28" y="154" font-size="9.5" fill="#64748b" font-weight="600">D_min = 2i_m − A</text>
  </svg>`
    },

    sm_op_tir: {
      caption: "Nguyên lý truyền ánh sáng trong sợi quang: tia sáng phản xạ toàn phần liên tiếp trong lõi (n₁ > n₂) khi i ≥ i_gh.",
      svg: `<svg viewBox="0 0 360 155" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fiberCore" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.18"/>
        <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0.18"/>
      </linearGradient>
    </defs>
    <!-- Cladding -->
    <rect x="28" y="28" width="304" height="92" rx="8" fill="#64748b" fill-opacity="0.14" stroke="#64748b" stroke-width="1.3"/>
    <!-- Core -->
    <rect x="28" y="48" width="304" height="52" fill="url(#fiberCore)" stroke="#0284c7" stroke-width="1.8"/>
    <!-- Normal at first bounce -->
    <line x1="120" y1="30" x2="120" y2="74" stroke="#64748b" stroke-dasharray="3 2" stroke-width="1.1"/>
    <!-- Zigzag light ray undergoing TIR -->
    <polyline points="12,86 28,76 120,48 212,100 304,48 348,74" stroke="#f59e0b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <polygon points="83.3,59.2 76.9,64.0 75.3,58.7" fill="#f59e0b"/>
    <polygon points="171.2,77.0 163.4,75.7 166.1,70.9" fill="#f59e0b"/>
    <polygon points="263.2,71.0 258.1,77.1 255.4,72.3" fill="#f59e0b"/>
    <!-- Angle marker -->
    <path d="M 103 53 A 18 18 0 0 0 120 66" stroke="#f59e0b" stroke-width="1.3"/>
    <text x="90" y="69" font-size="9.5" fill="#d97706" font-weight="700">i ≥ i_gh</text>
    <!-- Labels -->
    <text x="36" y="42" font-size="9.5" fill="#64748b" font-weight="700">Lớp vỏ (n₂)</text>
    <text x="36" y="92" font-size="9.5" fill="#0284c7" font-weight="700">Lõi sợi quang (n₁ &gt; n₂)</text>
    <text x="115" y="140" font-size="10" fill="currentColor" font-weight="700">sin i_gh = n₂ / n₁</text>
  </svg>`
    },

    sm_op_lens_virt: {
      caption: "Kính lúp (thấu kính hội tụ đặt vật trong tiêu cự d < f): đường kéo dài các tia ló giao nhau tạo ảnh ảo cùng chiều lớn hơn vật.",
      svg: `<svg viewBox="0 0 360 165" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lensVirtGlass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.16"/>
        <stop offset="50%" stop-color="#0ea5e9" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.16"/>
      </linearGradient>
    </defs>
    <!-- Principal axis -->
    <line x1="20" y1="96" x2="340" y2="96" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.65"/>
    <!-- Lens -->
    <path d="M 180 22 Q 190 96 180 152 Q 170 96 180 22 Z" fill="url(#lensVirtGlass)" stroke="#0284c7" stroke-width="1.9"/>
    <!-- Ray 1: parallel -> F', extended backward to B' -->
    <line x1="142" y1="68" x2="180" y2="68" stroke="#f59e0b" stroke-width="2"/>
    <line x1="180" y1="68" x2="278" y2="110.9" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="227.4,88.7 220.1,88.3 222.1,83.7" fill="#f59e0b"/>
    <line x1="180" y1="68" x2="86.5" y2="27.1" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3"/>
    <!-- Ray 2: through O, extended backward to B' -->
    <line x1="142" y1="68" x2="236" y2="137.3" stroke="#8b5cf6" stroke-width="1.9"/>
    <polygon points="216.5,122.9 209.4,120.8 212.4,116.8" fill="#8b5cf6"/>
    <line x1="142" y1="68" x2="86.5" y2="27.1" stroke="#8b5cf6" stroke-width="1.5" stroke-dasharray="4 3"/>
    <!-- Object AB -->
    <line x1="142" y1="96" x2="142" y2="68" stroke="#10b981" stroke-width="2.8"/>
    <polygon points="142.0,65.2 144.7,72.7 139.3,72.7" fill="#10b981"/>
    <!-- Virtual Image A'B' (dashed) -->
    <line x1="86.5" y1="96" x2="86.5" y2="27.1" stroke="#e11d48" stroke-width="2.8" stroke-dasharray="5 3"/>
    <polygon points="86.5,24.9 89.4,33.0 83.5,33.0" fill="#e11d48"/>
    <!-- Focal points -->
    <circle cx="116" cy="96" r="3" fill="#0284c7"/>
    <circle cx="244" cy="96" r="3" fill="#0284c7"/>
    <circle cx="180" cy="96" r="2.6" fill="currentColor"/>
    <text x="78.46153846153845" y="111" font-size="10.5" fill="#e11d48" font-weight="700">A′</text>
    <text x="81.46153846153845" y="21.076923076923066" font-size="10.5" fill="#e11d48" font-weight="700">B′</text>
    <text x="138" y="111" font-size="10.5" fill="#059669" font-weight="700">A</text>
    <text x="137" y="62" font-size="10.5" fill="#059669" font-weight="700">B</text>
    <text x="112" y="111" font-size="10" fill="#0284c7" font-weight="700">F</text>
    <text x="241" y="111" font-size="10" fill="#0284c7" font-weight="700">F′</text>
    <text x="206" y="29" font-size="10" fill="currentColor" font-weight="700">d &lt; f → Ảnh ảo phóng đại</text>
  </svg>`
    },

    sm_op_diff: {
      caption: "Đồ thị phân bố cường độ nhiễu xạ Fraunhofer qua một khe I(θ) = I₀(sinβ/β)² với cực đại giữa rộng gấp đôi cực đại phụ.",
      svg: `<svg viewBox="0 0 360 160" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="diffGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.04"/>
      </linearGradient>
    </defs>
    <!-- Axes -->
    <line x1="34" y1="128" x2="328" y2="128" stroke="currentColor" stroke-width="1.4"/>
    <line x1="180" y1="128" x2="180" y2="18" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.2"/>
    <!-- Filled sinc^2 curve -->
    <polygon points="48.0,128 48.0,128.0 49.1,128.0 50.2,128.0 51.3,127.9 52.4,127.9 53.5,127.8 54.6,127.8 55.7,127.7 56.8,127.6 57.9,127.5 59.0,127.4 60.1,127.2 61.2,127.1 62.3,127.0 63.4,126.9 64.5,126.8 65.6,126.7 66.7,126.6 67.8,126.5 68.9,126.5 70.0,126.4 71.1,126.4 72.2,126.4 73.3,126.4 74.4,126.5 75.5,126.5 76.6,126.6 77.7,126.7 78.8,126.8 79.9,126.9 81.0,127.0 82.1,127.2 83.2,127.3 84.3,127.4 85.4,127.6 86.5,127.7 87.6,127.8 88.7,127.9 89.8,127.9 90.9,128.0 92.0,128.0 93.1,128.0 94.2,127.9 95.3,127.9 96.4,127.7 97.5,127.6 98.6,127.4 99.7,127.2 100.8,127.0 101.9,126.7 103.0,126.4 104.1,126.1 105.2,125.8 106.3,125.5 107.4,125.2 108.5,124.9 109.6,124.6 110.7,124.3 111.8,124.1 112.9,123.8 114.0,123.7 115.1,123.6 116.2,123.5 117.3,123.5 118.4,123.5 119.5,123.6 120.6,123.8 121.7,124.0 122.8,124.2 123.9,124.5 125.0,124.9 126.1,125.3 127.2,125.7 128.3,126.1 129.4,126.5 130.5,126.9 131.6,127.2 132.7,127.5 133.8,127.8 134.9,127.9 136.0,128.0 137.1,127.9 138.2,127.7 139.3,127.4 140.4,126.9 141.5,126.1 142.6,125.2 143.7,124.1 144.8,122.7 145.9,121.2 147.0,119.4 148.1,117.3 149.2,115.0 150.3,112.5 151.4,109.7 152.5,106.7 153.6,103.6 154.7,100.2 155.8,96.6 156.9,92.9 158.0,89.1 159.1,85.2 160.2,81.1 161.3,77.1 162.4,73.0 163.5,69.0 164.6,65.0 165.7,61.1 166.8,57.3 167.9,53.6 169.0,50.2 170.1,47.0 171.2,44.0 172.3,41.3 173.4,38.9 174.5,36.8 175.6,35.1 176.7,33.8 177.8,32.8 178.9,32.2 180.0,32.0 181.1,32.2 182.2,32.8 183.3,33.8 184.4,35.1 185.5,36.8 186.6,38.9 187.7,41.3 188.8,44.0 189.9,47.0 191.0,50.2 192.1,53.6 193.2,57.3 194.3,61.1 195.4,65.0 196.5,69.0 197.6,73.0 198.7,77.1 199.8,81.1 200.9,85.2 202.0,89.1 203.1,92.9 204.2,96.6 205.3,100.2 206.4,103.6 207.5,106.7 208.6,109.7 209.7,112.5 210.8,115.0 211.9,117.3 213.0,119.4 214.1,121.2 215.2,122.7 216.3,124.1 217.4,125.2 218.5,126.1 219.6,126.9 220.7,127.4 221.8,127.7 222.9,127.9 224.0,128.0 225.1,127.9 226.2,127.8 227.3,127.5 228.4,127.2 229.5,126.9 230.6,126.5 231.7,126.1 232.8,125.7 233.9,125.3 235.0,124.9 236.1,124.5 237.2,124.2 238.3,124.0 239.4,123.8 240.5,123.6 241.6,123.5 242.7,123.5 243.8,123.5 244.9,123.6 246.0,123.7 247.1,123.8 248.2,124.1 249.3,124.3 250.4,124.6 251.5,124.9 252.6,125.2 253.7,125.5 254.8,125.8 255.9,126.1 257.0,126.4 258.1,126.7 259.2,127.0 260.3,127.2 261.4,127.4 262.5,127.6 263.6,127.7 264.7,127.9 265.8,127.9 266.9,128.0 268.0,128.0 269.1,128.0 270.2,127.9 271.3,127.9 272.4,127.8 273.5,127.7 274.6,127.6 275.7,127.4 276.8,127.3 277.9,127.2 279.0,127.0 280.1,126.9 281.2,126.8 282.3,126.7 283.4,126.6 284.5,126.5 285.6,126.5 286.7,126.4 287.8,126.4 288.9,126.4 290.0,126.4 291.1,126.5 292.2,126.5 293.3,126.6 294.4,126.7 295.5,126.8 296.6,126.9 297.7,127.0 298.8,127.1 299.9,127.2 301.0,127.4 302.1,127.5 303.2,127.6 304.3,127.7 305.4,127.8 306.5,127.8 307.6,127.9 308.7,127.9 309.8,128.0 310.9,128.0 312.0,128.0 312.0,128" fill="url(#diffGrad)"/>
    <path d="M 48.0,128.0 L 49.1,128.0 L 50.2,128.0 L 51.3,127.9 L 52.4,127.9 L 53.5,127.8 L 54.6,127.8 L 55.7,127.7 L 56.8,127.6 L 57.9,127.5 L 59.0,127.4 L 60.1,127.2 L 61.2,127.1 L 62.3,127.0 L 63.4,126.9 L 64.5,126.8 L 65.6,126.7 L 66.7,126.6 L 67.8,126.5 L 68.9,126.5 L 70.0,126.4 L 71.1,126.4 L 72.2,126.4 L 73.3,126.4 L 74.4,126.5 L 75.5,126.5 L 76.6,126.6 L 77.7,126.7 L 78.8,126.8 L 79.9,126.9 L 81.0,127.0 L 82.1,127.2 L 83.2,127.3 L 84.3,127.4 L 85.4,127.6 L 86.5,127.7 L 87.6,127.8 L 88.7,127.9 L 89.8,127.9 L 90.9,128.0 L 92.0,128.0 L 93.1,128.0 L 94.2,127.9 L 95.3,127.9 L 96.4,127.7 L 97.5,127.6 L 98.6,127.4 L 99.7,127.2 L 100.8,127.0 L 101.9,126.7 L 103.0,126.4 L 104.1,126.1 L 105.2,125.8 L 106.3,125.5 L 107.4,125.2 L 108.5,124.9 L 109.6,124.6 L 110.7,124.3 L 111.8,124.1 L 112.9,123.8 L 114.0,123.7 L 115.1,123.6 L 116.2,123.5 L 117.3,123.5 L 118.4,123.5 L 119.5,123.6 L 120.6,123.8 L 121.7,124.0 L 122.8,124.2 L 123.9,124.5 L 125.0,124.9 L 126.1,125.3 L 127.2,125.7 L 128.3,126.1 L 129.4,126.5 L 130.5,126.9 L 131.6,127.2 L 132.7,127.5 L 133.8,127.8 L 134.9,127.9 L 136.0,128.0 L 137.1,127.9 L 138.2,127.7 L 139.3,127.4 L 140.4,126.9 L 141.5,126.1 L 142.6,125.2 L 143.7,124.1 L 144.8,122.7 L 145.9,121.2 L 147.0,119.4 L 148.1,117.3 L 149.2,115.0 L 150.3,112.5 L 151.4,109.7 L 152.5,106.7 L 153.6,103.6 L 154.7,100.2 L 155.8,96.6 L 156.9,92.9 L 158.0,89.1 L 159.1,85.2 L 160.2,81.1 L 161.3,77.1 L 162.4,73.0 L 163.5,69.0 L 164.6,65.0 L 165.7,61.1 L 166.8,57.3 L 167.9,53.6 L 169.0,50.2 L 170.1,47.0 L 171.2,44.0 L 172.3,41.3 L 173.4,38.9 L 174.5,36.8 L 175.6,35.1 L 176.7,33.8 L 177.8,32.8 L 178.9,32.2 L 180.0,32.0 L 181.1,32.2 L 182.2,32.8 L 183.3,33.8 L 184.4,35.1 L 185.5,36.8 L 186.6,38.9 L 187.7,41.3 L 188.8,44.0 L 189.9,47.0 L 191.0,50.2 L 192.1,53.6 L 193.2,57.3 L 194.3,61.1 L 195.4,65.0 L 196.5,69.0 L 197.6,73.0 L 198.7,77.1 L 199.8,81.1 L 200.9,85.2 L 202.0,89.1 L 203.1,92.9 L 204.2,96.6 L 205.3,100.2 L 206.4,103.6 L 207.5,106.7 L 208.6,109.7 L 209.7,112.5 L 210.8,115.0 L 211.9,117.3 L 213.0,119.4 L 214.1,121.2 L 215.2,122.7 L 216.3,124.1 L 217.4,125.2 L 218.5,126.1 L 219.6,126.9 L 220.7,127.4 L 221.8,127.7 L 222.9,127.9 L 224.0,128.0 L 225.1,127.9 L 226.2,127.8 L 227.3,127.5 L 228.4,127.2 L 229.5,126.9 L 230.6,126.5 L 231.7,126.1 L 232.8,125.7 L 233.9,125.3 L 235.0,124.9 L 236.1,124.5 L 237.2,124.2 L 238.3,124.0 L 239.4,123.8 L 240.5,123.6 L 241.6,123.5 L 242.7,123.5 L 243.8,123.5 L 244.9,123.6 L 246.0,123.7 L 247.1,123.8 L 248.2,124.1 L 249.3,124.3 L 250.4,124.6 L 251.5,124.9 L 252.6,125.2 L 253.7,125.5 L 254.8,125.8 L 255.9,126.1 L 257.0,126.4 L 258.1,126.7 L 259.2,127.0 L 260.3,127.2 L 261.4,127.4 L 262.5,127.6 L 263.6,127.7 L 264.7,127.9 L 265.8,127.9 L 266.9,128.0 L 268.0,128.0 L 269.1,128.0 L 270.2,127.9 L 271.3,127.9 L 272.4,127.8 L 273.5,127.7 L 274.6,127.6 L 275.7,127.4 L 276.8,127.3 L 277.9,127.2 L 279.0,127.0 L 280.1,126.9 L 281.2,126.8 L 282.3,126.7 L 283.4,126.6 L 284.5,126.5 L 285.6,126.5 L 286.7,126.4 L 287.8,126.4 L 288.9,126.4 L 290.0,126.4 L 291.1,126.5 L 292.2,126.5 L 293.3,126.6 L 294.4,126.7 L 295.5,126.8 L 296.6,126.9 L 297.7,127.0 L 298.8,127.1 L 299.9,127.2 L 301.0,127.4 L 302.1,127.5 L 303.2,127.6 L 304.3,127.7 L 305.4,127.8 L 306.5,127.8 L 307.6,127.9 L 308.7,127.9 L 309.8,128.0 L 310.9,128.0 L 312.0,128.0" stroke="#7c3aed" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- Ticks for minima -->
    <line x1="92" y1="125" x2="92" y2="131" stroke="currentColor" stroke-width="1.3"/><line x1="136" y1="125" x2="136" y2="131" stroke="currentColor" stroke-width="1.3"/><line x1="224" y1="125" x2="224" y2="131" stroke="currentColor" stroke-width="1.3"/><line x1="268" y1="125" x2="268" y2="131" stroke="currentColor" stroke-width="1.3"/>
    <text x="76" y="143" font-size="9" fill="currentColor">−2λ/a</text>
    <text x="123" y="143" font-size="9" fill="currentColor">−λ/a</text>
    <text x="177" y="143" font-size="9.5" fill="#7c3aed" font-weight="700">0</text>
    <text x="215" y="143" font-size="9" fill="currentColor">λ/a</text>
    <text x="257" y="143" font-size="9" fill="currentColor">2λ/a</text>
    <text x="186" y="29" font-size="10" fill="#7c3aed" font-weight="700">I₀ (cực đại giữa)</text>
    <text x="275" y="153" font-size="9.5" fill="currentColor" font-weight="700">sin θ</text>
    <text x="26" y="153" font-size="9.5" fill="#64748b" font-weight="600">I(θ) = I₀ (sin β / β)²</text>
  </svg>`
    },

    sm_op_brewster: {
      caption: "Ở góc tới Brewster (tan θ_B = n₂/n₁ = 1,5 → θ_B ≈ 56,3°), tia phản xạ vuông góc tia khúc xạ và bị phân cực toàn phần.",
      svg: `<svg viewBox="0 0 360 165" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="brewGlass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0.06"/>
      </linearGradient>
    </defs>
    <rect x="20" y="84" width="320" height="68" rx="4" fill="url(#brewGlass)"/>
    <line x1="20" y1="84" x2="340" y2="84" stroke="currentColor" stroke-width="1.8"/>
    <line x1="180" y1="14" x2="180" y2="152" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.2"/>
    <!-- Unpolarized incident ray -->
    <line x1="116.8" y1="41.8" x2="180" y2="84" stroke="#f59e0b" stroke-width="2.5"/>
    <polygon points="154.8,67.2 147.1,65.3 150.1,60.8" fill="#f59e0b"/>
    <!-- 100% s-polarized reflected ray -->
    <line x1="180" y1="84" x2="243.2" y2="41.8" stroke="#e11d48" stroke-width="2.4"/>
    <polygon points="219.9,57.4 215.2,63.8 212.2,59.3" fill="#e11d48"/>
    <!-- Dots indicating perpendicular polarization on reflected ray -->
    <circle cx="200.2" cy="70.5" r="2.7" fill="#fff" stroke="#e11d48" stroke-width="1.4"/><circle cx="225.5" cy="53.6" r="2.7" fill="#fff" stroke="#e11d48" stroke-width="1.4"/>
    <!-- Partially polarized refracted ray -->
    <line x1="180" y1="84" x2="222.2" y2="147.2" stroke="#0284c7" stroke-width="2.4"/>
    <polygon points="206.6,123.9 200.2,119.2 204.7,116.2" fill="#0284c7"/>
    <!-- Exact 90° right-angle symbol between reflected & refracted rays -->
    <polyline points="190.0,77.3 196.6,87.3 186.7,94.0" stroke="#10b981" stroke-width="1.6" fill="none"/>
    <text x="197" y="90" font-size="9.5" fill="#059669" font-weight="700">90°</text>
    <text x="132" y="59" font-size="10" fill="#d97706" font-weight="700">θ_B</text>
    <text x="242" y="34" font-size="9.5" fill="#e11d48" font-weight="700">Phân cực toàn phần</text>
    <text x="30" y="72" font-size="10" fill="currentColor" font-weight="700">n₁ = 1,0</text>
    <text x="30" y="102" font-size="10" fill="#0284c7" font-weight="700">n₂ = 1,5</text>
    <text x="228" y="143" font-size="10" fill="currentColor" font-weight="700">tan θ_B = n₂ / n₁</text>
  </svg>`
    },

    // 14. Nhiễu xạ Bragg
    sm_sl_bragg: {
      caption: 'Hiệu đường đi của hai tia X phản xạ trên hai mặt phẳng tinh thể kề nhau bằng 2d·sinθ.',
      svg: `<svg viewBox="0 0 320 125" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="40" y1="54" x2="280" y2="54" stroke="#ec4899" stroke-width="1.4" stroke-dasharray="5 3"/>
        <line x1="40" y1="92" x2="280" y2="92" stroke="#ec4899" stroke-width="1.4" stroke-dasharray="5 3"/>
        <line x1="74" y1="14" x2="140" y2="54" stroke="#0284c7" stroke-width="2"/>
        <line x1="140" y1="54" x2="206" y2="14" stroke="#0284c7" stroke-width="2"/>
        <line x1="60" y1="30" x2="160" y2="92" stroke="#f59e0b" stroke-width="2"/>
        <line x1="160" y1="92" x2="260" y2="30" stroke="#f59e0b" stroke-width="2"/>
        <line x1="255" y1="54" x2="255" y2="92" stroke="currentColor" stroke-width="1.5"/>
        <text x="261" y="77" font-size="10.5" fill="currentColor" font-weight="700">d</text>
        <text x="115" y="50" font-size="10" fill="#0284c7" font-weight="700">θ</text>
        <text x="122" y="114" font-size="10.5" fill="currentColor" font-weight="700">2d·sinθ = kλ</text>
      </svg>`
    },

    // 15. Mẫu nguyên tử Bohr
    sm_nu_bohr: {
      caption: 'Chuyển dời electron từ quỹ đạo dừng bậc cao về bậc thấp phát ra photon hf = E_cao − E_thấp.',
      svg: `<svg viewBox="0 0 320 130" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="135" cy="65" r="18" stroke="#64748b" stroke-width="1.4"/>
        <circle cx="135" cy="65" r="34" stroke="#64748b" stroke-width="1.4"/>
        <circle cx="135" cy="65" r="50" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="135" cy="65" r="6" fill="#f43f5e"/>
        <circle cx="185" cy="65" r="4" fill="#0284c7"/>
        <path d="M181 65 Q172 60 169 65" stroke="#eab308" stroke-width="2" fill="none"/>
        <text x="198" y="34" font-size="10" fill="currentColor" font-weight="700">n=3 (−1,51 eV)</text>
        <text x="198" y="58" font-size="10" fill="currentColor" font-weight="700">n=2 (−3,40 eV)</text>
        <text x="198" y="82" font-size="10" fill="#f43f5e" font-weight="700">n=1 (−13,6 eV)</text>
        <text x="198" y="106" font-size="10" fill="#ca8a04" font-weight="700">→ Photon λ = 656 nm</text>
      </svg>`
    }
  };

  // Branch-level fallback illustrations so EVERY card has visual context
  const BRANCH_FALLBACK = {
    mech: D.sm_dyn_newton,
    fluid: D.sm_fl_hydro,
    wave: D.sm_shm_core,
    thermo: D.sm_th_carnot,
    em: D.sm_em_rlc,
    optics: D.sm_op_snell,
    solid: D.sm_sl_bragg,
    nuc: D.sm_nu_bohr,
    mod: D.sm_nu_bohr,
    energy_math: D.sm_kin_uam
  };

  return {
    get(itemId, branchId) {
      return D[itemId] || BRANCH_FALLBACK[branchId] || null;
    }
  };
})();
