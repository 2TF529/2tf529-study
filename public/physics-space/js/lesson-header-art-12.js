/* =========================================================
   js/lesson-header-art-12.js — 25 hình minh họa chi tiết
   cho toàn bộ Vật lí 12 (12-01 .. 12-25), hỗ trợ cả Sáng & Tối
   thông qua biến CSS (--art-surface, --art-*-ink).
     • Chương I (12-01..07): Vật lí nhiệt — rose / coral / amber
     • Chương II (12-08..13): Khí lí tưởng — sky / cyan / blue
     • Chương III (12-14..20): Từ trường — violet / indigo
     • Chương IV (12-21..25): Vật lí hạt nhân — emerald / teal
   ========================================================= */
(function registerGrade12Art() {
  'use strict';

  const wrap = (body) =>
    `<svg viewBox="0 0 220 144" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  const ART12 = {
    // ===== CHƯƠNG I. VẬT LÍ NHIỆT (rose) =====
    '12-01': wrap(`
      <defs>
        <linearGradient id="g12_01_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="100%" stop-color="#ffe4e6"/></linearGradient>
      </defs>
      <rect width="220" height="144" rx="14" fill="url(#g12_01_bg)"/>
      <!-- Rắn (mạng tinh thể) -->
      <rect x="14" y="34" width="52" height="76" rx="10" fill="var(--art-surface, #fff)" fill-opacity="0.88" stroke="#fb7185" stroke-opacity="0.55" stroke-width="1.6"/>
      <g fill="#f43f5e"><circle cx="28" cy="52" r="4.2"/><circle cx="40" cy="52" r="4.2"/><circle cx="52" cy="52" r="4.2"/>
      <circle cx="28" cy="70" r="4.2"/><circle cx="40" cy="70" r="4.2"/><circle cx="52" cy="70" r="4.2"/>
      <circle cx="28" cy="88" r="4.2"/><circle cx="40" cy="88" r="4.2"/><circle cx="52" cy="88" r="4.2"/></g>
      <path d="M28 52h24M28 70h24M28 88h24M28 52v36M40 52v36M52 52v36" stroke="#fda4af" stroke-opacity="0.55" stroke-width="1.2"/>
      <!-- Lỏng -->
      <rect x="84" y="34" width="52" height="76" rx="10" fill="var(--art-surface, #fff)" fill-opacity="0.88" stroke="#fb7185" stroke-opacity="0.5" stroke-width="1.6"/>
      <path d="M86 68c12-4 24 4 48 0v34a8 8 0 0 1-8 8H94a8 8 0 0 1-8-8Z" fill="#f43f5e" fill-opacity="0.24"/>
      <g fill="#fb7185"><circle cx="96" cy="80" r="4.2"/><circle cx="110" cy="76" r="4.2"/><circle cx="122" cy="86" r="4.2"/><circle cx="102" cy="95" r="4.2"/><circle cx="118" cy="98" r="4.2"/></g>
      <!-- Khí -->
      <rect x="154" y="34" width="52" height="76" rx="10" fill="var(--art-surface, #fff)" fill-opacity="0.88" stroke="#fb923c" stroke-opacity="0.5" stroke-width="1.6"/>
      <g fill="#fb923c"><circle cx="168" cy="49" r="3.8"/><circle cx="192" cy="56" r="3.8"/><circle cx="176" cy="74" r="3.8"/><circle cx="195" cy="92" r="3.8"/><circle cx="166" cy="96" r="3.8"/></g>
      <path d="M168 49l8-6M192 56l6 8M176 74l-8 8M195 92l-6 6" stroke="#fdba74" stroke-opacity="0.7" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Mũi tên chuyển thể -->
      <path d="M68 72h12M76 68l5 4-5 4" stroke="var(--art-rose-ink, #be123c)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M138 72h12M146 68l5 4-5 4" stroke="#fb923c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    `),

    '12-02': wrap(`
      <defs>
        <linearGradient id="g12_02_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="100%" stop-color="#ffedd5"/></linearGradient>
        <linearGradient id="g12_02_gas" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185" stop-opacity="0.22"/><stop offset="100%" stop-color="#e11d48" stop-opacity="0.42"/></linearGradient>
      </defs>
      <rect width="220" height="144" rx="14" fill="url(#g12_02_bg)"/>
      <!-- Xy-lanh & pít-tông -->
      <rect x="48" y="34" width="96" height="82" rx="8" fill="url(#g12_02_gas)" stroke="var(--art-rose-ink, #9f1239)" stroke-width="2.2"/>
      <rect x="44" y="48" width="104" height="13" rx="4" fill="#94a3b8" fill-opacity="0.82" stroke="var(--art-ink, #334155)" stroke-width="1.6"/>
      <rect x="92" y="16" width="8" height="32" rx="2" fill="var(--art-ink, #475569)" fill-opacity="0.85"/>
      <!-- Phân tử nội năng -->
      <g fill="#fb7185"><circle cx="72" cy="84" r="4.2"/><circle cx="96" cy="76" r="4.2"/><circle cx="122" cy="88" r="4.2"/><circle cx="84" cy="100" r="3.8"/><circle cx="114" cy="104" r="3.8"/></g>
      <!-- Nhiệt Q truyền vào -->
      <path d="M152 84h40M160 77l-7 7 7 7" stroke="#fb923c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="172" y="69" font-size="12" font-weight="800" fill="#fb923c" font-family="system-ui,sans-serif">Q</text>
      <!-- Công A tác dụng -->
      <path d="M108 14v24M102 32l6 6 6-6" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="118" y="28" font-size="12" font-weight="800" fill="var(--art-rose-ink, #be123c)" font-family="system-ui,sans-serif">A</text>
      <!-- Ngọn lửa nhẹ dưới đáy -->
      <path d="M96 130c8-8 10-12 0-20-10 8-8 12 0 20Z" fill="#fb923c"/>
    `),

    '12-03': wrap(`
      <defs>
        <linearGradient id="g12_03_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="100%" stop-color="#ffe4e6"/></linearGradient>
        <linearGradient id="g12_03_m1" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#e11d48"/><stop offset="100%" stop-color="#fda4af"/></linearGradient>
        <linearGradient id="g12_03_m2" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#f97316"/><stop offset="100%" stop-color="#fcd34d"/></linearGradient>
      </defs>
      <rect width="220" height="144" rx="14" fill="url(#g12_03_bg)"/>
      <!-- 3 nhiệt kế °C / K / °F -->
      <g transform="translate(52,16)">
        <rect x="4" y="0" width="16" height="86" rx="8" fill="var(--art-surface, #fff)" fill-opacity="0.88" stroke="#fb7185" stroke-width="1.8"/>
        <rect x="8" y="34" width="8" height="54" rx="4" fill="url(#g12_03_m1)"/>
        <circle cx="12" cy="94" r="13" fill="#f43f5e" stroke="#fda4af" stroke-width="1.6"/>
        <text x="12" y="121" text-anchor="middle" font-size="11" font-weight="800" fill="var(--art-rose-ink, #be123c)" font-family="system-ui,sans-serif">°C</text>
      </g>
      <g transform="translate(98,16)">
        <rect x="4" y="0" width="16" height="86" rx="8" fill="var(--art-surface, #fff)" fill-opacity="0.88" stroke="#fb923c" stroke-width="1.8"/>
        <rect x="8" y="20" width="8" height="68" rx="4" fill="url(#g12_03_m2)"/>
        <circle cx="12" cy="94" r="13" fill="#f97316" stroke="#fdba74" stroke-width="1.6"/>
        <text x="12" y="121" text-anchor="middle" font-size="11" font-weight="800" fill="#fb923c" font-family="system-ui,sans-serif">K</text>
      </g>
      <g transform="translate(144,16)">
        <rect x="4" y="0" width="16" height="86" rx="8" fill="var(--art-surface, #fff)" fill-opacity="0.88" stroke="#f43f5e" stroke-width="1.8"/>
        <rect x="8" y="48" width="8" height="40" rx="4" fill="#fb7185"/>
        <circle cx="12" cy="94" r="13" fill="#e11d48" stroke="#fda4af" stroke-width="1.6"/>
        <text x="12" y="121" text-anchor="middle" font-size="11" font-weight="800" fill="var(--art-rose-ink, #b91c1c)" font-family="system-ui,sans-serif">°F</text>
      </g>
      <line x1="36" y1="50" x2="184" y2="50" stroke="#fda4af" stroke-dasharray="4 3" stroke-opacity="0.45" stroke-width="1.4"/>
    `),

    '12-04': wrap(`
      <defs>
        <linearGradient id="g12_04_liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185" stop-opacity="0.42"/><stop offset="100%" stop-color="#e11d48" stop-opacity="0.72"/></linearGradient>
      </defs>
      <rect width="220" height="144" rx="14" fill="#fff1f2"/>
      <!-- Cốc đun -->
      <path d="M72 48h76v48a12 12 0 0 1-12 12H84a12 12 0 0 1-12-12Z" fill="url(#g12_04_liq)"/>
      <path d="M70 28v68a14 14 0 0 0 14 14h52a14 14 0 0 0 14-14V28" stroke="var(--art-rose-ink, #881337)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <!-- Nhiệt kế cắm vào -->
      <rect x="124" y="14" width="10" height="66" rx="5" fill="var(--art-surface, #fff)" fill-opacity="0.9" stroke="#fb7185" stroke-width="1.6"/>
      <rect x="127" y="34" width="4" height="44" rx="2" fill="#f43f5e"/>
      <circle cx="129" cy="80" r="6" fill="#f43f5e"/>
      <!-- Ngọn lửa đun -->
      <path d="M98 134c7-9 9-14 0-22-9 8-7 13 0 22Z" fill="#f97316"/>
      <path d="M122 134c7-9 9-14 0-22-9 8-7 13 0 22Z" fill="#fb923c"/>
      <path d="M110 134c9-11 11-16 0-26-11 10-9 15 0 26Z" fill="#f43f5e"/>
      <path d="M94 34c0-5 4-7 4-12M110 34c0-5 4-7 4-12" stroke="#fda4af" stroke-opacity="0.65" stroke-width="2" stroke-linecap="round"/>
    `),

    '12-05': wrap(`
      <rect width="220" height="144" rx="14" fill="#fff1f2"/>
      <!-- Bông tuyết / Tinh thể băng -->
      <g transform="translate(88,68)" stroke="#fb7185" stroke-width="2.8" stroke-linecap="round">
        <line x1="0" y1="-34" x2="0" y2="34"/><line x1="-29" y1="-17" x2="29" y2="17"/><line x1="-29" y1="17" x2="29" y2="-17"/>
        <circle cx="0" cy="0" r="9" fill="#f43f5e" fill-opacity="0.28" stroke="#fda4af" stroke-width="1.8"/>
      </g>
      <!-- Giọt nước tan chảy -->
      <path d="M148 48c10 16 14 24 14 32a14 14 0 0 1-28 0c0-8 4-16 14-32Z" fill="#fb7185" fill-opacity="0.82" stroke="#fda4af" stroke-width="1.8"/>
      <path d="M122 68h14M130 62l7 6-7 6" stroke="var(--art-rose-ink, #f43f5e)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40 116c26-6 52 6 78 0s42 4 64 0" stroke="#fda4af" stroke-opacity="0.65" stroke-width="3.4" stroke-linecap="round"/>
    `),

    '12-06': wrap(`
      <rect width="220" height="144" rx="14" fill="#fff1f2"/>
      <!-- Đĩa/bình nước sôi -->
      <path d="M52 86h116v22a12 12 0 0 1-12 12H64a12 12 0 0 1-12-12Z" fill="#f43f5e" fill-opacity="0.72"/>
      <rect x="46" y="114" width="128" height="7" rx="3.5" fill="var(--art-rose-ink, #881337)" fill-opacity="0.85"/>
      <!-- Luồng hơi bốc lên -->
      <path d="M80 78c-6-14 6-22 0-36s6-16 0-22" stroke="#fb7185" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <path d="M110 78c-6-14 6-22 0-36s6-16 0-22" stroke="#f43f5e" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <path d="M140 78c-6-14 6-22 0-36s6-16 0-22" stroke="#fb923c" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <circle cx="88" cy="100" r="3.8" fill="#ffe4e6" fill-opacity="0.85"/>
      <circle cx="118" cy="106" r="4.6" fill="#ffe4e6" fill-opacity="0.85"/>
      <circle cx="144" cy="98" r="3.2" fill="#ffe4e6" fill-opacity="0.85"/>
    `),

    '12-07': wrap(`
      <rect width="220" height="144" rx="14" fill="#fff1f2"/>
      <!-- Đồ thị cân bằng nhiệt -->
      <path d="M36 22v96h156" stroke="var(--art-ink, #881337)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M40 34c26 24 62 34 144 38" stroke="#fb7185" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M40 106c26-18 62-28 144-32" stroke="#38bdf8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <line x1="36" y1="73" x2="188" y2="73" stroke="var(--art-rose-ink, #be123c)" stroke-dasharray="5 4" stroke-width="1.5" stroke-opacity="0.7"/>
      <circle cx="152" cy="73" r="5" fill="#f43f5e" stroke="var(--art-surface, #fff)" stroke-width="1.8"/>
    `),

    // ===== CHƯƠNG II. KHÍ LÍ TƯỞNG (sky) =====
    '12-08': wrap(`
      <rect width="220" height="144" rx="14" fill="#f0f9ff"/>
      <rect x="34" y="22" width="152" height="100" rx="12" fill="var(--art-surface-soft, #e0f2fe)" stroke="#38bdf8" stroke-width="2.2"/>
      <g fill="#38bdf8">
        <circle cx="64" cy="48" r="5.5"/><circle cx="112" cy="40" r="5.5"/><circle cx="156" cy="56" r="5.5"/>
        <circle cx="84" cy="84" r="5.5"/><circle cx="136" cy="96" r="5.5"/><circle cx="164" cy="100" r="5"/>
      </g>
      <g stroke="var(--art-sky-ink, #0369a1)" stroke-width="1.8" stroke-linecap="round">
        <line x1="64" y1="48" x2="84" y2="62"/><line x1="112" y1="40" x2="132" y2="30"/>
        <line x1="156" y1="56" x2="142" y2="72"/><line x1="84" y1="84" x2="62" y2="96"/>
        <line x1="136" y1="96" x2="112" y2="82"/>
      </g>
    `),

    '12-09': wrap(`
      <rect width="220" height="144" rx="14" fill="#f0f9ff"/>
      <!-- Đồ thị hyperbol Boyle p-V -->
      <path d="M36 20v98h154" stroke="var(--art-ink, #0c4a6e)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M48 28c14 54 46 74 136 82" stroke="#38bdf8" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M48 28c14 54 46 74 136 82v8H48Z" fill="#38bdf8" fill-opacity="0.18"/>
      <circle cx="72" cy="64" r="5" fill="#0ea5e9" stroke="var(--art-surface, #fff)" stroke-width="1.6"/>
      <circle cx="134" cy="96" r="5" fill="#38bdf8" stroke="var(--art-surface, #fff)" stroke-width="1.6"/>
      <text x="20" y="32" font-size="11" font-weight="800" fill="var(--art-sky-ink, #0369a1)" font-family="system-ui,sans-serif">p</text>
      <text x="186" y="132" font-size="11" font-weight="800" fill="var(--art-sky-ink, #0369a1)" font-family="system-ui,sans-serif">V</text>
    `),

    '12-10': wrap(`
      <rect width="220" height="144" rx="14" fill="#f0f9ff"/>
      <!-- Khinh khí cầu Charles -->
      <path d="M72 52a28 28 0 1 1 56 0c0 16-14 26-20 38H92c-6-12-20-22-20-38Z" fill="#0ea5e9" fill-opacity="0.82" stroke="var(--art-sky-ink, #0369a1)" stroke-width="1.8"/>
      <path d="M88 26c-6 18-6 44 2 62M112 26c6 18 6 44-2 62" stroke="#e0f2fe" stroke-opacity="0.7" stroke-width="1.6"/>
      <rect x="90" y="96" width="20" height="15" rx="3" fill="#d97706"/>
      <line x1="94" y1="90" x2="94" y2="96" stroke="#f59e0b" stroke-width="1.4"/>
      <line x1="106" y1="90" x2="106" y2="96" stroke="#f59e0b" stroke-width="1.4"/>
      <!-- Đường thẳng V-T -->
      <path d="M144 106L194 42" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
      <path d="M144 114h56M144 114V38" stroke="var(--art-ink, #0c4a6e)" stroke-width="1.8"/>
    `),

    '12-11': wrap(`
      <rect width="220" height="144" rx="14" fill="#f0f9ff"/>
      <rect x="38" y="42" width="110" height="72" rx="14" fill="#0ea5e9" fill-opacity="0.24" stroke="var(--art-sky-ink, #0369a1)" stroke-width="2.2"/>
      <g fill="#38bdf8"><circle cx="62" cy="68" r="4.5"/><circle cx="92" cy="86" r="4.5"/><circle cx="122" cy="66" r="4.5"/><circle cx="76" cy="96" r="4"/><circle cx="116" cy="96" r="4"/></g>
      <!-- Đồng hồ áp suất -->
      <circle cx="168" cy="56" r="24" fill="var(--art-surface, #fff)" fill-opacity="0.92" stroke="var(--art-sky-ink, #0369a1)" stroke-width="2.2"/>
      <line x1="168" y1="56" x2="181" y2="42" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="168" cy="56" r="3.2" fill="var(--art-ink, #0f172a)"/>
      <line x1="148" y1="68" x2="144" y2="74" stroke="var(--art-sky-ink, #0369a1)" stroke-width="2.6"/>
    `),

    '12-12': wrap(`
      <rect width="220" height="144" rx="14" fill="#f0f9ff"/>
      <!-- Thành bình phản xạ va chạm -->
      <rect x="168" y="18" width="16" height="108" rx="4" fill="var(--art-sky-ink, #0369a1)" fill-opacity="0.85"/>
      <g fill="#38bdf8">
        <circle cx="52" cy="48" r="7.5"/><circle cx="84" cy="92" r="7.5"/><circle cx="136" cy="66" r="7.5"/>
      </g>
      <path d="M62 48h98l-28 24" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M94 92l68-14" stroke="#0ea5e9" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M168 72l-14 0M160 66l-8 6 8 6" stroke="#fb7185" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    `),

    '12-13': wrap(`
      <rect width="220" height="144" rx="14" fill="#f0f9ff"/>
      <path d="M36 22v96h154" stroke="var(--art-ink, #0c4a6e)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M52 34c18 46 46 66 118 74" stroke="#38bdf8" stroke-width="2.6" fill="none"/>
      <path d="M72 28c18 40 42 58 106 66" stroke="#22d3ee" stroke-width="2.2" stroke-dasharray="5 4" fill="none"/>
      <polygon points="74,56 128,56 128,88 74,76" fill="#38bdf8" fill-opacity="0.22" stroke="var(--art-sky-ink, #0369a1)" stroke-width="1.8"/>
    `),

    // ===== CHƯƠNG III. TỪ TRƯỜNG (violet) =====
    '12-14': wrap(`
      <rect width="220" height="144" rx="14" fill="#f5f3ff"/>
      <!-- Đường sức từ đối xứng -->
      <ellipse cx="110" cy="72" rx="78" ry="48" stroke="#a78bfa" stroke-opacity="0.5" stroke-width="1.8" fill="none"/>
      <ellipse cx="110" cy="72" rx="60" ry="34" stroke="#8b5cf6" stroke-opacity="0.65" stroke-width="1.8" fill="none"/>
      <ellipse cx="110" cy="72" rx="44" ry="20" stroke="#c4b5fd" stroke-width="1.8" fill="none"/>
      <!-- Nam châm thẳng N / S -->
      <rect x="66" y="58" width="44" height="28" rx="4" fill="#f43f5e"/>
      <rect x="110" y="58" width="44" height="28" rx="4" fill="#6366f1"/>
      <text x="88" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">N</text>
      <text x="132" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">S</text>
    `),

    '12-15': wrap(`
      <rect width="220" height="144" rx="14" fill="#f5f3ff"/>
      <!-- Nam châm chữ U -->
      <path d="M54 30h28v62a28 28 0 0 0 56 0V30h28v62a56 56 0 0 1-112 0Z" fill="#7c3aed" fill-opacity="0.88"/>
      <rect x="54" y="30" width="28" height="18" fill="#f43f5e"/>
      <rect x="138" y="30" width="28" height="18" fill="#6366f1"/>
      <!-- Dây dẫn mang dòng điện -->
      <line x1="28" y1="68" x2="192" y2="68" stroke="#f59e0b" stroke-width="5.5" stroke-linecap="round"/>
      <!-- Vectơ lực từ hướng lên -->
      <line x1="110" y1="66" x2="110" y2="18" stroke="var(--art-violet-ink, #7c3aed)" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="110,12 102,24 118,24" fill="var(--art-violet-ink, #7c3aed)"/>
      <text x="122" y="28" font-size="12" font-weight="800" fill="var(--art-violet-ink, #6d28d9)" font-family="system-ui,sans-serif">F</text>
    `),

    '12-16': wrap(`
      <rect width="220" height="144" rx="14" fill="#f5f3ff"/>
      <!-- Đường sức từ xuyên qua vòng dây -->
      <g stroke="#a78bfa" stroke-width="2.2" stroke-linecap="round">
        <line x1="78" y1="18" x2="78" y2="126"/><line x1="110" y1="14" x2="110" y2="130"/><line x1="142" y1="18" x2="142" y2="126"/>
      </g>
      <!-- Khung dây dẫn đồng -->
      <ellipse cx="110" cy="72" rx="58" ry="22" stroke="#f59e0b" stroke-width="5.5" fill="#fbbf24" fill-opacity="0.16"/>
      <polygon points="154,56 168,66 154,72" fill="#fbbf24"/>
      <text x="172" y="42" font-size="12" font-weight="800" fill="var(--art-violet-ink, #6d28d9)" font-family="system-ui,sans-serif">Φ</text>
    `),

    '12-17': wrap(`
      <rect width="220" height="144" rx="14" fill="#f5f3ff"/>
      <rect x="26" y="42" width="26" height="60" rx="4" fill="#f43f5e"/>
      <rect x="114" y="42" width="26" height="60" rx="4" fill="#6366f1"/>
      <!-- Khung quay -->
      <rect x="64" y="46" width="38" height="52" rx="4" stroke="#f59e0b" stroke-width="3.6" fill="#8b5cf6" fill-opacity="0.2" transform="rotate(-14 83 72)"/>
      <!-- Sóng sin đầu ra -->
      <path d="M148 72c10-28 20-28 30 0s20 28 30 0" stroke="#a78bfa" stroke-width="3" stroke-linecap="round" fill="none"/>
    `),

    '12-18': wrap(`
      <rect width="220" height="144" rx="14" fill="#f5f3ff"/>
      <!-- Lõi sắt biến áp -->
      <rect x="52" y="28" width="116" height="88" rx="10" stroke="var(--art-ink, #475569)" stroke-opacity="0.7" stroke-width="16" fill="none"/>
      <!-- Cuộn sơ cấp -->
      <g stroke="#f59e0b" stroke-width="4.2" stroke-linecap="round">
        <line x1="36" y1="50" x2="68" y2="50"/><line x1="36" y1="66" x2="68" y2="66"/><line x1="36" y1="82" x2="68" y2="82"/><line x1="36" y1="98" x2="68" y2="98"/>
      </g>
      <!-- Cuộn thứ cấp -->
      <g stroke="#a78bfa" stroke-width="4.2" stroke-linecap="round">
        <line x1="152" y1="44" x2="184" y2="44"/><line x1="152" y1="58" x2="184" y2="58"/><line x1="152" y1="72" x2="184" y2="72"/><line x1="152" y1="86" x2="184" y2="86"/><line x1="152" y1="100" x2="184" y2="100"/>
      </g>
    `),

    '12-19': wrap(`
      <rect width="220" height="144" rx="14" fill="#f5f3ff"/>
      <line x1="16" y1="72" x2="204" y2="72" stroke="var(--art-line-muted, #64748b)" stroke-width="1.5" stroke-dasharray="5 4"/>
      <!-- Sóng E (tím) -->
      <path d="M18 72c16-44 32-44 48 0s32 44 48 0 32-44 48 0 24 28 40 0" stroke="#a78bfa" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- Sóng B (hồng) -->
      <path d="M18 72c16 24 32 24 48 0s32-24 48 0 32 24 48 0 24-18 40 0" stroke="#fb7185" stroke-width="2.6" stroke-dasharray="5 3" fill="none" stroke-linecap="round"/>
      <text x="58" y="34" font-size="11" font-weight="800" fill="var(--art-violet-ink, #7c3aed)" font-family="system-ui,sans-serif">E</text>
      <text x="58" y="114" font-size="11" font-weight="800" fill="#fb7185" font-family="system-ui,sans-serif">B</text>
    `),

    '12-20': wrap(`
      <rect width="220" height="144" rx="14" fill="#f5f3ff"/>
      <!-- Ống dây solenoid -->
      <path d="M40 52c8-20 16 60 24 40s16-60 24-40 16 60 24 40 16-60 24-40 16 60 24 40 16-60 24-40" stroke="#a78bfa" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      <line x1="20" y1="72" x2="200" y2="72" stroke="#818cf8" stroke-width="2.2"/>
      <polygon points="200,72 190,66 190,78" fill="#818cf8"/>
    `),

    // ===== CHƯƠNG IV. VẬT LÍ HẠT NHÂN (emerald) =====
    '12-21': wrap(`
      <rect width="220" height="144" rx="14" fill="#ecfdf5"/>
      <ellipse cx="110" cy="72" rx="76" ry="28" transform="rotate(-18 110 72)" stroke="#34d399" stroke-opacity="0.7" stroke-width="1.8" fill="none"/>
      <ellipse cx="110" cy="72" rx="76" ry="28" transform="rotate(24 110 72)" stroke="#10b981" stroke-opacity="0.7" stroke-width="1.8" fill="none"/>
      <!-- Hạt nhân proton + neutron -->
      <circle cx="102" cy="66" r="10" fill="#f43f5e"/>
      <circle cx="118" cy="68" r="10" fill="#14b8a6"/>
      <circle cx="109" cy="80" r="10" fill="#10b981"/>
      <circle cx="96" cy="79" r="9" fill="#14b8a6"/>
      <circle cx="122" cy="81" r="9" fill="#f43f5e"/>
      <!-- Electron -->
      <circle cx="176" cy="52" r="4.8" fill="#38bdf8"/>
      <circle cx="46" cy="94" r="4.8" fill="#38bdf8"/>
    `),

    '12-22': wrap(`
      <rect width="220" height="144" rx="14" fill="#ecfdf5"/>
      <circle cx="110" cy="72" r="46" fill="#34d399" fill-opacity="0.16"/>
      <!-- Hai hạt nhân con sau phân hạch -->
      <circle cx="76" cy="72" r="18" fill="#10b981" stroke="var(--art-surface, #fff)" stroke-width="1.8"/>
      <circle cx="144" cy="72" r="18" fill="#14b8a6" stroke="var(--art-surface, #fff)" stroke-width="1.8"/>
      <!-- Neutron bay ra -->
      <circle cx="110" cy="24" r="5.5" fill="#fb7185"/>
      <circle cx="182" cy="36" r="5.5" fill="#fb7185"/>
      <circle cx="180" cy="108" r="5.5" fill="#fb7185"/>
      <path d="M110 62V34M132 62l40-22M132 82l40 22" stroke="#34d399" stroke-width="2.2" stroke-dasharray="4 3"/>
    `),

    '12-23': wrap(`
      <rect width="220" height="144" rx="14" fill="#ecfdf5"/>
      <!-- Đường cong phân rã phóng xạ -->
      <path d="M36 22v96h154" stroke="var(--art-ink, #065f46)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M42 28c16 46 42 74 142 84" stroke="#34d399" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M42 28c16 46 42 74 142 84v6H42Z" fill="#34d399" fill-opacity="0.18"/>
      <circle cx="80" cy="72" r="4.8" fill="#fb7185" stroke="var(--art-surface, #fff)" stroke-width="1.5"/>
      <circle cx="122" cy="96" r="4.8" fill="#fbbf24" stroke="var(--art-surface, #fff)" stroke-width="1.5"/>
      <text x="150" y="42" font-size="11" font-weight="800" fill="var(--art-emerald-ink, #047857)" font-family="system-ui,sans-serif">α · β · γ</text>
    `),

    '12-24': wrap(`
      <rect width="220" height="144" rx="14" fill="#ecfdf5"/>
      <!-- Tháp làm mát nhà máy hạt nhân -->
      <path d="M62 122l18-68h40l18 68Z" fill="#94a3b8" fill-opacity="0.72" stroke="var(--art-emerald-ink, #0f766e)" stroke-width="2"/>
      <path d="M74 122l12-68M126 122l-12-68" stroke="var(--art-line-muted, #94a3b8)" stroke-width="1.4"/>
      <!-- Cột hơi nước sạch -->
      <path d="M84 48c0-16 14-24 28-18 14-12 36-4 32 14" fill="#34d399" fill-opacity="0.26" stroke="#34d399" stroke-width="1.8"/>
      <!-- Tòa nhà lò phản ứng -->
      <rect x="148" y="82" width="42" height="40" rx="6" fill="#10b981" fill-opacity="0.88"/>
      <circle cx="169" cy="102" r="10" fill="var(--art-surface, #d1fae5)"/>
      <rect x="28" y="120" width="174" height="6" rx="3" fill="var(--art-emerald-ink, #065f46)" fill-opacity="0.85"/>
    `),

    '12-25': wrap(`
      <rect width="220" height="144" rx="14" fill="#ecfdf5"/>
      <!-- Thẻ công thức E = Δmc² -->
      <rect x="34" y="34" width="152" height="76" rx="16" fill="var(--art-surface, #fff)" fill-opacity="0.9" stroke="#34d399" stroke-width="2.2"/>
      <text x="110" y="79" text-anchor="middle" font-size="22" font-weight="800" fill="var(--art-emerald-ink, #047857)" font-family="system-ui,sans-serif">E = Δm·c²</text>
      <circle cx="48" cy="48" r="3.8" fill="#34d399"/>
      <circle cx="172" cy="96" r="3.8" fill="#10b981"/>
    `)
  };

  if (window.PhysicsSpaceLessonHeaderArt && typeof window.PhysicsSpaceLessonHeaderArt.register === 'function') {
    window.PhysicsSpaceLessonHeaderArt.register(ART12);
  }
})();
