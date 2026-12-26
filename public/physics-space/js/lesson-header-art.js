/* =========================================================
   js/lesson-header-art.js — Hình minh họa chi tiết, đa sắc
   dành riêng cho TIÊU ĐỀ trang bài học (renderLessonPage).
   Trang mục lục vẫn giữ nguyên icon gọn nhẹ từ lesson-visuals.js.
   Bắt đầu hoàn thiện đầy đủ 16 bài KHTN (khtn-01 .. khtn-16).
   ========================================================= */
(function initLessonHeaderArt() {
  'use strict';

  const wrap = (body) =>
    `<svg viewBox="0 0 220 144" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  const ART = {
    // KHTN-01: Lực và tác dụng của lực (Khối hộp + phân tích vectơ F, Fx, Fy)
    'khtn-01': wrap(`
      <defs>
        <linearGradient id="k01_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="100%" stop-color="#d1fae5" stop-opacity="0.3"/></linearGradient>
        <linearGradient id="k01_boxTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>
        <linearGradient id="k01_boxFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient>
        <linearGradient id="k01_boxSide" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="100%" stop-color="#92400e"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k01_sky)"/>
      <path d="M16 112h188" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M24 112l-8 10M44 112l-8 10M64 112l-8 10M84 112l-8 10M104 112l-8 10M124 112l-8 10M144 112l-8 10M164 112l-8 10M184 112l-8 10M200 112l-8 10" stroke="#0d9488" stroke-opacity="0.35" stroke-width="1.6"/>
      <ellipse cx="64" cy="111" rx="34" ry="4.5" fill="#064e3b" fill-opacity="0.16"/>
      <polygon points="34,74 78,74 92,62 48,62" fill="url(#k01_boxTop)"/>
      <rect x="34" y="74" width="44" height="36" rx="2" fill="url(#k01_boxFront)"/>
      <polygon points="78,74 92,62 92,98 78,110" fill="url(#k01_boxSide)"/>
      <path d="M48 82h16M48 92h10" stroke="#fef3c7" stroke-opacity="0.65" stroke-width="2" stroke-linecap="round"/>
      <circle cx="85" cy="86" r="3.6" fill="#0f766e"/>
      <!-- Phân tích vectơ Fx, Fy, F -->
      <line x1="85" y1="86" x2="174" y2="86" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/>
      <polygon points="174,86 164,80 164,92" fill="#0284c7"/>
      <line x1="85" y1="86" x2="85" y2="28" stroke="#059669" stroke-width="3" stroke-linecap="round"/>
      <polygon points="85,28 79,38 91,38" fill="#059669"/>
      <line x1="174" y1="86" x2="174" y2="28" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="85" y1="28" x2="174" y2="28" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="85" y1="86" x2="172" y2="30" stroke="#e11d48" stroke-width="3.6" stroke-linecap="round"/>
      <polygon points="174,28 162,28 169,39" fill="#e11d48"/>
      <path d="M114 86a29 29 0 0 0-5-16" stroke="#e11d48" stroke-width="2" fill="none"/>
      <text x="122" y="79" font-size="11" font-weight="700" fill="#be123c" font-family="system-ui,sans-serif">α</text>
      <text x="126" y="42" font-size="12" font-weight="800" fill="#e11d48" font-family="system-ui,sans-serif">F</text>
      <text x="150" y="102" font-size="11" font-weight="800" fill="#0284c7" font-family="system-ui,sans-serif">Fx</text>
      <text x="64" y="40" font-size="11" font-weight="800" fill="#059669" font-family="system-ui,sans-serif">Fy</text>
    `),

    // KHTN-02: Năng lượng và chuyển hoá năng lượng
    'khtn-02': wrap(`
      <defs>
        <radialGradient id="k02_sun" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fde047"/><stop offset="65%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ea580c" stop-opacity="0"/></radialGradient>
        <linearGradient id="k02_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#e0f2fe" stop-opacity="0.55"/></linearGradient>
        <linearGradient id="k02_bolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#f97316"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k02_bg)"/>
      <!-- Mặt trời (Quang năng) -->
      <circle cx="48" cy="72" r="34" fill="url(#k02_sun)" opacity="0.4"/>
      <circle cx="48" cy="72" r="19" fill="#fbbf24"/>
      <circle cx="48" cy="72" r="14" fill="#fef08a"/>
      <g stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round">
        <line x1="48" y1="44" x2="48" y2="36"/><line x1="48" y1="100" x2="48" y2="108"/>
        <line x1="20" y1="72" x2="12" y2="72"/><line x1="28" y1="52" x2="22" y2="46"/>
        <line x1="28" y1="92" x2="22" y2="98"/>
      </g>
      <!-- Cung chuyển hoá -->
      <path d="M84 52c14-12 38-12 52 0" stroke="#0284c7" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <polygon points="139,55 129,52 135,44" fill="#0284c7"/>
      <path d="M136 92c-14 12-38 12-52 0" stroke="#059669" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <polygon points="81,89 91,92 85,100" fill="#059669"/>
      <!-- Pin / Tấm thu ở giữa -->
      <rect x="92" y="57" width="36" height="30" rx="7" fill="#0ea5e9"/>
      <path d="M98 72h24M110 62v20" stroke="#e0f2fe" stroke-width="1.8" stroke-opacity="0.8"/>
      <!-- Điện năng -->
      <circle cx="172" cy="72" r="28" fill="#0ea5e9" fill-opacity="0.14"/>
      <circle cx="172" cy="72" r="21" fill="#0284c7" fill-opacity="0.18"/>
      <polygon points="175,46 156,76 170,76 166,99 188,67 174,67" fill="url(#k02_bolt)" stroke="#ea580c" stroke-width="1.4" stroke-linejoin="round"/>
    `),

    // KHTN-03: Năng lượng tái tạo (Cảnh đồi xanh + tua-bin gió 3 cánh + mặt trời + pin mặt trời 3D)
    'khtn-03': wrap(`
      <defs>
        <linearGradient id="k03_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="65%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#dcfce7"/></linearGradient>
        <radialGradient id="k03_sunGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.95"/><stop offset="55%" stop-color="#facc15" stop-opacity="0.35"/><stop offset="100%" stop-color="#facc15" stop-opacity="0"/></radialGradient>
        <linearGradient id="k03_hill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient>
        <linearGradient id="k03_hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient>
        <linearGradient id="k03_panel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>
        <linearGradient id="k03_pole" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k03_sky)"/>
      <!-- Mây mềm -->
      <path d="M22 36h28a8 8 0 0 0 1-16 11 11 0 0 0-20-3 7 7 0 0 0-9 19Z" fill="#ffffff" fill-opacity="0.78"/>
      <!-- Mặt trời tỏa sáng -->
      <circle cx="170" cy="38" r="32" fill="url(#k03_sunGlow)"/>
      <circle cx="170" cy="38" r="15" fill="#fbbf24"/>
      <circle cx="170" cy="38" r="11" fill="#fef08a"/>
      <g stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.85">
        <line x1="170" y1="16" x2="170" y2="11"/><line x1="170" y1="60" x2="170" y2="65"/>
        <line x1="148" y1="38" x2="143" y2="38"/><line x1="192" y1="38" x2="197" y2="38"/>
        <line x1="154" y1="22" x2="150" y2="18"/><line x1="186" y1="54" x2="190" y2="58"/>
        <line x1="186" y1="22" x2="190" y2="18"/><line x1="154" y1="54" x2="150" y2="58"/>
      </g>
      <!-- Tia gió nhẹ -->
      <path d="M18 68c12-4 22-4 34 0M10 80c14-3 26-3 40 0" stroke="#0284c7" stroke-opacity="0.38" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      <!-- Đồi xanh phân lớp -->
      <path d="M0 108c46-24 98-20 144 0 28 12 52 8 76-4v40H0Z" fill="url(#k03_hill1)"/>
      <path d="M0 118c64-12 128-22 220 2v24H0Z" fill="url(#k03_hill2)"/>
      <!-- Tua-bin gió chính -->
      <polygon points="71,116 74,48 79,48 82,116" fill="url(#k03_pole)"/>
      <polygon points="76.5,47 71,14 80,14" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
      <polygon points="76.5,47 109,62 103,70" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="0.9"/>
      <polygon points="76.5,47 46,66 43,57" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
      <circle cx="76.5" cy="47" r="4.8" fill="#0f766e"/>
      <circle cx="76.5" cy="47" r="2.2" fill="#e2e8f0"/>
      <!-- Tua-bin gió xa (tạo chiều sâu) -->
      <polygon points="116,110 117.5,64 120.5,64 122,110" fill="#e2e8f0"/>
      <path d="M119 64l-4-20 6 0zM119 64l19 10-4 5zM119 64l-18 12-3-5z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.7"/>
      <circle cx="119" cy="64" r="2.8" fill="#0d9488"/>
      <!-- Tấm pin mặt trời 3D -->
      <rect x="155" y="108" width="6" height="19" rx="2" fill="#475569"/>
      <rect x="142" y="124" width="32" height="5" rx="2.5" fill="#334155"/>
      <polygon points="128,112 142,78 196,78 182,112" fill="url(#k03_panel)" stroke="#e2e8f0" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="147" y1="78" x2="133" y2="112" stroke="#93c5fd" stroke-width="1.2" stroke-opacity="0.75"/>
      <line x1="162" y1="78" x2="148" y2="112" stroke="#93c5fd" stroke-width="1.2" stroke-opacity="0.75"/>
      <line x1="178" y1="78" x2="164" y2="112" stroke="#93c5fd" stroke-width="1.2" stroke-opacity="0.75"/>
      <line x1="137" y1="89" x2="191" y2="89" stroke="#93c5fd" stroke-width="1.2" stroke-opacity="0.75"/>
      <line x1="132" y1="100" x2="186" y2="100" stroke="#93c5fd" stroke-width="1.2" stroke-opacity="0.75"/>
      <!-- Ánh phản chiếu trên pin -->
      <polygon points="145,80 159,80 143,110 132,110" fill="#ffffff" fill-opacity="0.16"/>
    `),

    // KHTN-04: Sự phản xạ ánh sáng. Ảnh qua gương phẳng
    'khtn-04': wrap(`
      <defs>
        <linearGradient id="k04_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="100%" stop-color="#ecfeff"/></linearGradient>
        <linearGradient id="k04_mirror" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#0891b2"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k04_bg)"/>
      <!-- Gương phẳng -->
      <rect x="136" y="18" width="8" height="108" rx="3" fill="url(#k04_mirror)"/>
      <path d="M144 26l10-8M144 42l10-8M144 58l10-8M144 74l10-8M144 90l10-8M144 106l10-8M144 122l10-8" stroke="#0891b2" stroke-opacity="0.55" stroke-width="1.8"/>
      <!-- Pháp tuyến -->
      <line x1="28" y1="72" x2="136" y2="72" stroke="#64748b" stroke-width="1.6" stroke-dasharray="5 4"/>
      <!-- Tia tới & phản xạ -->
      <line x1="42" y1="24" x2="136" y2="72" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      <polygon points="94,50 83,50 88,41" fill="#f59e0b"/>
      <line x1="136" y1="72" x2="42" y2="120" stroke="#e11d48" stroke-width="3" stroke-linecap="round"/>
      <polygon points="84,99 95,99 90,108" fill="#e11d48"/>
      <!-- Góc tới i và i' -->
      <path d="M108 72a28 28 0 0 1 3-13" stroke="#f59e0b" stroke-width="2" fill="none"/>
      <path d="M108 72a28 28 0 0 0 3 13" stroke="#e11d48" stroke-width="2" fill="none"/>
      <text x="98" y="65" font-size="11" font-weight="800" fill="#d97706" font-family="system-ui,sans-serif">i</text>
      <text x="96" y="88" font-size="11" font-weight="800" fill="#e11d48" font-family="system-ui,sans-serif">i'</text>
      <!-- Vật (mũi tên/nến) và ảnh ảo đối xứng -->
      <line x1="184" y1="44" x2="184" y2="100" stroke="#0891b2" stroke-width="2.4" stroke-dasharray="4 3" stroke-opacity="0.65"/>
      <circle cx="184" cy="40" r="4" fill="#0891b2" fill-opacity="0.45"/>
      <line x1="136" y1="72" x2="184" y2="44" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity="0.55"/>
    `),

    // KHTN-05: Áp suất chất lỏng & Máy nén thuỷ lực
    'khtn-05': wrap(`
      <defs>
        <linearGradient id="k05_bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="100%" stop-color="#e0f2fe" stop-opacity="0.55"/></linearGradient>
        <linearGradient id="k05_water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>
        <linearGradient id="k05_piston" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="50%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k05_bg)"/>
      <!-- Ống chữ U liên thông chứa chất lỏng -->
      <path d="M36 52h28v52h52V66h68v56a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V52Z" fill="url(#k05_water)"/>
      <path d="M34 32v88a10 10 0 0 0 10 10h132a10 10 0 0 0 10-10V32" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M64 32v72h52V32" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- Pít-tông nhỏ & lớn -->
      <rect x="35" y="48" width="28" height="9" rx="2" fill="url(#k05_piston)" stroke="#475569" stroke-width="1.5"/>
      <rect x="46" y="26" width="6" height="22" fill="#64748b"/>
      <rect x="117" y="60" width="68" height="9" rx="2" fill="url(#k05_piston)" stroke="#475569" stroke-width="1.5"/>
      <rect x="147" y="46" width="8" height="14" fill="#64748b"/>
      <!-- Ô tô nâng trên pít-tông lớn -->
      <path d="M126 44h50l-4-11h-10l-6-8h-18l-6 8h-6z" fill="#e11d48"/>
      <circle cx="137" cy="45" r="5" fill="#1e293b"/><circle cx="165" cy="45" r="5" fill="#1e293b"/>
      <!-- Mũi tên lực -->
      <line x1="49" y1="12" x2="49" y2="29" stroke="#e11d48" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="49,33 44,24 54,24" fill="#e11d48"/>
      <text x="19" y="26" font-size="11" font-weight="800" fill="#e11d48" font-family="system-ui,sans-serif">F1</text>
      <text x="188" y="42" font-size="11" font-weight="800" fill="#0369a1" font-family="system-ui,sans-serif">F2</text>
      <circle cx="52" cy="88" r="2.2" fill="#e0f2fe" fill-opacity="0.7"/>
      <circle cx="138" cy="96" r="3" fill="#e0f2fe" fill-opacity="0.65"/>
      <circle cx="164" cy="112" r="2.4" fill="#e0f2fe" fill-opacity="0.6"/>
    `),

    // KHTN-06: Lực đẩy Archimedes
    'khtn-06': wrap(`
      <defs>
        <linearGradient id="k06_bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ecfeff"/><stop offset="100%" stop-color="#e0f2fe" stop-opacity="0.5"/></linearGradient>
        <linearGradient id="k06_liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.65"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0.88"/></linearGradient>
        <linearGradient id="k06_blk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#c2410c"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k06_bg)"/>
      <!-- Cốc nước -->
      <path d="M56 54c18-5 36 5 54 0s36 5 54 0v62a12 12 0 0 1-12 12H68a12 12 0 0 1-12-12Z" fill="url(#k06_liq)"/>
      <path d="M54 24v92a14 14 0 0 0 14 14h84a14 14 0 0 0 14-14V24" stroke="#0f172a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <!-- Khối chìm -->
      <rect x="86" y="64" width="48" height="40" rx="6" fill="url(#k06_blk)" stroke="#fff" stroke-opacity="0.5" stroke-width="1.6"/>
      <!-- Bọt khí -->
      <circle cx="74" cy="96" r="3" fill="#e0f2fe" fill-opacity="0.8"/>
      <circle cx="144" cy="78" r="2.6" fill="#e0f2fe" fill-opacity="0.8"/>
      <circle cx="150" cy="102" r="3.4" fill="#e0f2fe" fill-opacity="0.7"/>
      <!-- Vectơ FA hướng lên & P hướng xuống -->
      <line x1="110" y1="68" x2="110" y2="18" stroke="#059669" stroke-width="3.6" stroke-linecap="round"/>
      <polygon points="110,14 103,26 117,26" fill="#059669"/>
      <text x="122" y="29" font-size="12" font-weight="800" fill="#059669" font-family="system-ui,sans-serif">FA</text>
      <line x1="110" y1="98" x2="110" y2="124" stroke="#e11d48" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="110,128 104,118 116,118" fill="#e11d48"/>
      <text x="122" y="122" font-size="12" font-weight="800" fill="#e11d48" font-family="system-ui,sans-serif">P</text>
    `),

    // KHTN-07: Bài toán vương miện Archimedes
    'khtn-07': wrap(`
      <defs>
        <linearGradient id="k07_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#fef3c7" stop-opacity="0.55"/></linearGradient>
        <linearGradient id="k07_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k07_bg)"/>
      <!-- Cán cân -->
      <line x1="110" y1="16" x2="110" y2="44" stroke="#78350f" stroke-width="3"/>
      <polygon points="110,44 96,64 124,64" fill="#b45309"/>
      <!-- Bệ / mặt nước tràn -->
      <path d="M26 118h168" stroke="#d97706" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Vương miện vàng -->
      <path d="M62 104l10-44 22 22 16-30 16 30 22-22 10 44Z" fill="url(#k07_gold)" stroke="#92400e" stroke-width="2" stroke-linejoin="round"/>
      <rect x="60" y="102" width="100" height="12" rx="4" fill="url(#k07_gold)" stroke="#92400e" stroke-width="2"/>
      <!-- Ngọc trên vương miện -->
      <circle cx="110" cy="48" r="5" fill="#e11d48" stroke="#fff" stroke-width="1.2"/>
      <circle cx="72" cy="56" r="4.2" fill="#0ea5e9" stroke="#fff" stroke-width="1.1"/>
      <circle cx="148" cy="56" r="4.2" fill="#10b981" stroke="#fff" stroke-width="1.1"/>
      <circle cx="110" cy="108" r="3" fill="#e11d48"/>
      <circle cx="88" cy="108" r="2.6" fill="#0ea5e9"/>
      <circle cx="132" cy="108" r="2.6" fill="#10b981"/>
    `),

    // KHTN-08: Sự nổi của tàu thép
    'khtn-08': wrap(`
      <defs>
        <linearGradient id="k08_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient>
        <linearGradient id="k08_sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient>
        <linearGradient id="k08_hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="68%" stop-color="#1e293b"/><stop offset="70%" stop-color="#e11d48"/><stop offset="100%" stop-color="#be123c"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k08_sky)"/>
      <!-- Mây -->
      <path d="M24 30h24a7 7 0 0 0 1-14 9 9 0 0 0-17-2 6 6 0 0 0-8 16Z" fill="#fff" fill-opacity="0.82"/>
      <!-- Ống khói & khoang lái tàu -->
      <rect x="92" y="34" width="16" height="20" rx="2" fill="#e11d48"/>
      <rect x="92" y="34" width="16" height="6" fill="#1e293b"/>
      <rect x="66" y="54" width="84" height="20" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <rect x="52" y="72" width="114" height="16" rx="3" fill="#e2e8f0"/>
      <g fill="#0284c7"><rect x="76" y="60" width="8" height="6" rx="1"/><rect x="90" y="60" width="8" height="6" rx="1"/><rect x="104" y="60" width="8" height="6" rx="1"/><rect x="118" y="60" width="8" height="6" rx="1"/><rect x="132" y="60" width="8" height="6" rx="1"/></g>
      <!-- Thân tàu thép -->
      <polygon points="30,86 192,86 176,116 48,116" fill="url(#k08_hull)"/>
      <!-- Sóng biển -->
      <path d="M0 108c20-8 40 8 60 0s40 8 60 0 40 8 60 0 28 6 40 0v36H0Z" fill="url(#k08_sea)"/>
      <path d="M12 122c16-4 32 4 48 0M116 124c16-4 32 4 48 0" stroke="#7dd3fc" stroke-opacity="0.6" stroke-width="2" stroke-linecap="round"/>
    `),

    // KHTN-09: Khúc xạ ánh sáng
    'khtn-09': wrap(`
      <defs>
        <linearGradient id="k09_water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0.65"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="#f8fafc"/>
      <rect x="0" y="72" width="220" height="72" rx="14" fill="url(#k09_water)"/>
      <line x1="14" y1="72" x2="206" y2="72" stroke="#0284c7" stroke-width="2.2"/>
      <line x1="110" y1="12" x2="110" y2="132" stroke="#475569" stroke-width="1.6" stroke-dasharray="5 4"/>
      <!-- Tia tới & tia khúc xạ -->
      <line x1="42" y1="16" x2="110" y2="72" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round"/>
      <polygon points="81,48 70,46 76,38" fill="#f59e0b"/>
      <line x1="110" y1="72" x2="146" y2="128" stroke="#e11d48" stroke-width="3.4" stroke-linecap="round"/>
      <polygon points="131,105 121,100 130,94" fill="#e11d48"/>
      <circle cx="110" cy="72" r="5" fill="#fef08a" stroke="#f59e0b" stroke-width="1.6"/>
      <path d="M110 44a28 28 0 0 0-21 10" stroke="#f59e0b" stroke-width="2" fill="none"/>
      <path d="M110 100a28 28 0 0 0 15-5" stroke="#e11d48" stroke-width="2" fill="none"/>
      <text x="90" y="42" font-size="11" font-weight="800" fill="#d97706" font-family="system-ui,sans-serif">i</text>
      <text x="116" y="114" font-size="11" font-weight="800" fill="#e11d48" font-family="system-ui,sans-serif">r</text>
    `),

    // KHTN-10: Phản xạ toàn phần (Cáp quang phát sáng)
    'khtn-10': wrap(`
      <defs>
        <linearGradient id="k10_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>
        <linearGradient id="k10_core" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#22d3ee"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k10_bg)"/>
      <!-- Vỏ & lõi sợi quang -->
      <path d="M14 96c40 0 56-48 96-48s56 48 96 48" stroke="#334155" stroke-width="34" stroke-linecap="round" fill="none"/>
      <path d="M14 96c40 0 56-48 96-48s56 48 96 48" stroke="#64748b" stroke-width="22" stroke-linecap="round" fill="none" stroke-opacity="0.4"/>
      <path d="M14 96c40 0 56-48 96-48s56 48 96 48" stroke="#0ea5e9" stroke-width="18" stroke-linecap="round" fill="none" stroke-opacity="0.18"/>
      <!-- Tia sáng phản xạ toàn phần liên tiếp -->
      <polyline points="18,92 48,78 76,74 102,42 134,58 158,64 188,92 204,96" stroke="url(#k10_core)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="48" cy="78" r="3.5" fill="#7dd3fc"/>
      <circle cx="102" cy="42" r="4" fill="#c4b5fd"/>
      <circle cx="158" cy="64" r="3.5" fill="#67e8f9"/>
      <circle cx="188" cy="92" r="4" fill="#fde047"/>
    `),

    // KHTN-11: Lăng kính (Tán sắc cầu vồng ROYGBIV)
    'khtn-11': wrap(`
      <defs>
        <linearGradient id="k11_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
        <linearGradient id="k11_prism" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.52"/><stop offset="50%" stop-color="#7dd3fc" stop-opacity="0.22"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0.45"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="url(#k11_bg)"/>
      <!-- Chùm sáng trắng tới -->
      <line x1="12" y1="90" x2="72" y2="70" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      <!-- Dải tán sắc cầu vồng -->
      <polygon points="104,64 208,42 208,118 118,86" fill="#ffffff" fill-opacity="0.06"/>
      <line x1="108" y1="64" x2="208" y2="42" stroke="#ef4444" stroke-width="3.2"/>
      <line x1="110" y1="68" x2="208" y2="54" stroke="#f97316" stroke-width="3"/>
      <line x1="112" y1="72" x2="208" y2="66" stroke="#eab308" stroke-width="3"/>
      <line x1="113" y1="76" x2="208" y2="78" stroke="#22c55e" stroke-width="3"/>
      <line x1="115" y1="80" x2="208" y2="90" stroke="#06b6d4" stroke-width="3"/>
      <line x1="116" y1="83" x2="208" y2="102" stroke="#3b82f6" stroke-width="3"/>
      <line x1="118" y1="86" x2="208" y2="114" stroke="#a855f7" stroke-width="3.2"/>
      <!-- Lăng kính thủy tinh -->
      <polygon points="94,20 144,116 44,116" fill="url(#k11_prism)" stroke="#e0f2fe" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="94" y1="24" x2="118" y2="110" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.6"/>
    `),

    // KHTN-12: Thấu kính (Hội tụ 3 tia đặc biệt)
    'khtn-12': wrap(`
      <defs>
        <linearGradient id="k12_lens" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#67e8f9" stop-opacity="0.65"/><stop offset="50%" stop-color="#e0f2fe" stop-opacity="0.9"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0.65"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="#f0f9ff"/>
      <line x1="12" y1="72" x2="208" y2="72" stroke="#475569" stroke-width="1.5" stroke-dasharray="5 4"/>
      <!-- Thấu kính hội tụ -->
      <path d="M110 18c20 26 20 82 0 108-20-26-20-82 0-108Z" fill="url(#k12_lens)" stroke="#0284c7" stroke-width="2.2"/>
      <circle cx="68" cy="72" r="3" fill="#0284c7"/><circle cx="152" cy="72" r="3" fill="#0284c7"/>
      <text x="64" y="88" font-size="10" font-weight="800" fill="#0284c7" font-family="system-ui,sans-serif">F</text>
      <text x="148" y="88" font-size="10" font-weight="800" fill="#0284c7" font-family="system-ui,sans-serif">F'</text>
      <!-- Vật sáng AB -->
      <line x1="36" y1="72" x2="36" y2="40" stroke="#059669" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="36,34 31,43 41,43" fill="#059669"/>
      <!-- Ba tia đặc biệt -->
      <polyline points="36,38 110,38 188,108" stroke="#e11d48" stroke-width="2.2" fill="none"/>
      <line x1="36" y1="38" x2="188" y2="108" stroke="#f59e0b" stroke-width="2.2"/>
      <polyline points="36,38 110,104 188,104" stroke="#7c3aed" stroke-width="2.2" fill="none" stroke-opacity="0.85"/>
      <!-- Ảnh A'B' -->
      <line x1="184" y1="72" x2="184" y2="102" stroke="#0284c7" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="184,108 179,99 189,99" fill="#0284c7"/>
    `),

    // KHTN-13: Thực hành: Đo tiêu cự của thấu kính hội tụ
    'khtn-13': wrap(`
      <defs>
        <linearGradient id="k13_lens" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.75"/><stop offset="100%" stop-color="#0ea5e9" stop-opacity="0.45"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="#f0fdfa"/>
      <!-- Giá quang học có vạch chia -->
      <rect x="16" y="108" width="188" height="12" rx="4" fill="#334155"/>
      <g stroke="#cbd5e1" stroke-width="1.3"><line x1="30" y1="108" x2="30" y2="114"/><line x1="50" y1="108" x2="50" y2="113"/><line x1="70" y1="108" x2="70" y2="114"/><line x1="90" y1="108" x2="90" y2="113"/><line x1="110" y1="108" x2="110" y2="114"/><line x1="130" y1="108" x2="130" y2="113"/><line x1="150" y1="108" x2="150" y2="114"/><line x1="170" y1="108" x2="170" y2="113"/><line x1="190" y1="108" x2="190" y2="114"/></g>
      <!-- Nguồn sáng / Nến -->
      <rect x="34" y="64" width="14" height="44" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
      <path d="M41 44c5 8 7 12 0 20-7-8-5-12 0-20Z" fill="#f59e0b"/>
      <path d="M41 50c2 4 3 6 0 11-3-5-2-7 0-11Z" fill="#fef08a"/>
      <!-- Thấu kính trên giá -->
      <rect x="106" y="88" width="8" height="20" fill="#64748b"/>
      <path d="M110 26c14 18 14 48 0 66-14-18-14-48 0-66Z" fill="url(#k13_lens)" stroke="#0284c7" stroke-width="2"/>
      <!-- Màn hứng ảnh -->
      <rect x="174" y="34" width="10" height="74" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>
      <path d="M174 78c-4-6-5-9 0-15" fill="#f59e0b" fill-opacity="0.75"/>
      <!-- Tia sáng -->
      <line x1="41" y1="54" x2="110" y2="54" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="4 3"/>
      <line x1="110" y1="54" x2="174" y2="71" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="4 3"/>
    `),

    // KHTN-14: Kính lúp. Bài tập thấu kính
    'khtn-14': wrap(`
      <defs>
        <radialGradient id="k14_glass" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.95"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0.45"/></radialGradient>
        <linearGradient id="k14_handle" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="#fffbeb"/>
      <!-- Lưới/mẫu vật bên dưới -->
      <g stroke="#cbd5e1" stroke-width="1.3"><line x1="34" y1="40" x2="150" y2="40"/><line x1="34" y1="62" x2="150" y2="62"/><line x1="34" y1="84" x2="150" y2="84"/><line x1="56" y1="22" x2="56" y2="106"/><line x1="88" y1="22" x2="88" y2="106"/><line x1="120" y1="22" x2="120" y2="106"/></g>
      <!-- Cán kính lúp -->
      <path d="M126 88l50 40" stroke="url(#k14_handle)" stroke-width="14" stroke-linecap="round"/>
      <path d="M122 85l10 8" stroke="#94a3b8" stroke-width="10" stroke-linecap="round"/>
      <!-- Vành & mặt kính lúp -->
      <circle cx="92" cy="60" r="38" fill="url(#k14_glass)" stroke="#0f172a" stroke-width="5"/>
      <circle cx="92" cy="60" r="35" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <!-- Lá cây được phóng to -->
      <path d="M74 74c8-26 30-34 40-32-2 18-16 34-40 32Z" fill="#10b981"/>
      <path d="M76 72l32-26" stroke="#d1fae5" stroke-width="2" stroke-linecap="round"/>
      <!-- Vệt sáng bóng -->
      <path d="M68 42a26 26 0 0 1 24-12" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-opacity="0.8"/>
    `),

    // KHTN-15: Điện trở. Định luật Ohm
    'khtn-15': wrap(`
      <defs>
        <linearGradient id="k15_res" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="#fffbeb"/>
      <!-- Khung mạch điện -->
      <rect x="36" y="34" width="148" height="76" rx="12" stroke="#334155" stroke-width="3.2" fill="none"/>
      <!-- Điện trở có vạch màu -->
      <rect x="74" y="20" width="72" height="28" rx="10" fill="url(#k15_res)" stroke="#92400e" stroke-width="2"/>
      <rect x="88" y="21" width="7" height="26" fill="#e11d48"/>
      <rect x="103" y="21" width="7" height="26" fill="#0284c7"/>
      <rect x="118" y="21" width="7" height="26" fill="#1e293b"/>
      <rect x="131" y="21" width="5" height="26" fill="#facc15"/>
      <!-- Nguồn pin phía dưới -->
      <rect x="92" y="96" width="36" height="28" rx="5" fill="#fef3c7"/>
      <line x1="104" y1="92" x2="104" y2="126" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>
      <line x1="116" y1="100" x2="116" y2="118" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
      <!-- Các hạt dòng điện chạy -->
      <circle cx="36" cy="72" r="4.5" fill="#0284c7"/>
      <circle cx="184" cy="72" r="4.5" fill="#0284c7"/>
      <circle cx="62" cy="110" r="4.5" fill="#0284c7"/>
      <circle cx="158" cy="110" r="4.5" fill="#0284c7"/>
      <text x="103" y="76" font-size="14" font-weight="800" fill="#b45309" font-family="system-ui,sans-serif">Ω</text>
    `),

    // KHTN-16: Tác dụng của dòng điện xoay chiều
    'khtn-16': wrap(`
      <defs>
        <radialGradient id="k16_glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/><stop offset="60%" stop-color="#fbbf24" stop-opacity="0.3"/><stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
        <linearGradient id="k16_wave" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#0284c7"/><stop offset="50%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#e11d48"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="220" height="144" rx="14" fill="#f8fafc"/>
      <!-- Quầng sáng & bóng đèn -->
      <circle cx="68" cy="64" r="46" fill="url(#k16_glow)"/>
      <path d="M68 28a24 24 0 0 0-14 43c3 2.5 4 6 4 10h20c0-4 1-7.5 4-10a24 24 0 0 0-14-43Z" fill="#fef08a" stroke="#f59e0b" stroke-width="2.4"/>
      <path d="M60 64c2-8 4-8 6 0s4 8 6 0 4-8 4 0" stroke="#ea580c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="57" y="81" width="22" height="12" rx="3" fill="#64748b"/>
      <rect x="61" y="93" width="14" height="6" rx="3" fill="#334155"/>
      <!-- Sóng sin xoay chiều -->
      <line x1="112" y1="72" x2="206" y2="72" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>
      <path d="M114 72c12-38 24-38 36 0s24 38 36 0 14-24 20-12" stroke="url(#k16_wave)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <circle cx="132" cy="44" r="3.8" fill="#7c3aed"/>
      <circle cx="168" cy="100" r="3.8" fill="#e11d48"/>
    `)
  };

  window.PhysicsSpaceLessonHeaderArt = {
    register(map) {
      if (map && typeof map === 'object') Object.assign(ART, map);
    },
    get(lessonId) {
      return (lessonId && ART[lessonId]) || null;
    },
    has(lessonId) {
      return !!(lessonId && ART[lessonId]);
    },
    count() {
      return Object.keys(ART).length;
    }
  };
})();
