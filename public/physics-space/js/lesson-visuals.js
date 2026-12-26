/* =========================================================
   js/lesson-visuals.js — Icon & hình minh họa vẽ tay (SVG)
   riêng cho từng bài học (122 bài: KHTN, 10, 11, 12, CĐ, ĐH).
   ========================================================= */
(function initLessonVisuals() {
  'use strict';

  const sv = (body) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  const ar = (body) =>
    `<svg viewBox="0 0 120 84" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  // Kho icon nhỏ (24x24) đa dạng cho huy hiệu góc trái mỗi bài
  const ICONS = {
    atom: sv('<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-60 12 12)"/>'),
    shield: sv('<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M12 8v4"/><circle cx="12" cy="15.5" r=".7" fill="currentColor" stroke="none"/>'),
    caliper: sv('<path d="M3 10h18"/><path d="M5 6v8"/><path d="M9 10v6"/><path d="M13 10v3"/><path d="M17 10v6"/><path d="M19 6v8"/>'),
    route: sv('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h3a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>'),
    gauge: sv('<path d="M5 18a8 8 0 1 1 14 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.5" fill="currentColor" stroke="none"/>'),
    stopwatch: sv('<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2"/><path d="M9 3h6"/><path d="M12 3v3"/>'),
    chart: sv('<path d="M4 19h16"/><path d="M4 19V5"/><path d="M6 16l4-5 4 2 5-6"/>'),
    accel: sv('<path d="M3 18h18"/><path d="M5 15l12-6"/><path d="M13 8l4 1-2 4"/>'),
    linear: sv('<path d="M4 19h16"/><path d="M4 19V5"/><path d="M5 17L19 7"/><circle cx="10" cy="13.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="9.9" r="1.2" fill="currentColor" stroke="none"/>'),
    fall: sv('<circle cx="12" cy="5" r="2.2" fill="currentColor" stroke="none"/><path d="M12 9v10"/><path d="M8.5 15.5L12 19l3.5-3.5"/>'),
    dropLab: sv('<path d="M12 3c3 4.2 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0C6.5 10 9 7.2 12 3z"/><path d="M9 14a3 3 0 0 0 3 2.5"/>'),
    arc: sv('<path d="M3 19c4-13 12-13 18 0"/><path d="M3 19h18"/><circle cx="11" cy="9.3" r="1.8" fill="currentColor" stroke="none"/>'),
    vectors: sv('<circle cx="6" cy="18" r="1.5" fill="currentColor" stroke="none"/><path d="M6 18l11-4"/><path d="M6 18l6-11"/><path d="M6 18l12-12" stroke-dasharray="2.5 2"/>'),
    skate: sv('<rect x="4" y="10" width="9" height="5" rx="1.5"/><path d="M13 12.5h7"/><path d="M17 9.5l3 3-3 3"/><path d="M3 18h18"/>'),
    fma: sv('<rect x="3" y="9" width="7" height="7" rx="1.2"/><path d="M10 12.5h10"/><path d="M16.5 9l3.5 3.5-3.5 3.5"/>'),
    action: sv('<path d="M4 10h8"/><path d="M9 7l3 3-3 3"/><path d="M20 15h-8"/><path d="M15 12l-3 3 3 3"/>'),
    weight: sv('<path d="M12 3v6"/><circle cx="12" cy="11.5" r="3"/><path d="M12 14.5v6"/><path d="M9 17.5l3 3 3-3"/>'),
    friction: sv('<path d="M3 18h18"/><path d="M5 18l2 2M9 18l2 2M13 18l2 2M17 18l2 2"/><rect x="7" y="10" width="8" height="6" rx="1"/><path d="M7 13H3"/>'),
    wing: sv('<path d="M3 14c4-6 12-6 18-1-5 2-12 3-18 1z"/><path d="M6 7h10"/><path d="M4 19h12"/>'),
    checklist: sv('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>'),
    lever: sv('<path d="M3 12l18-3"/><polygon points="12,12 9,19 15,19"/><circle cx="5" cy="10" r="1.8"/><circle cx="19" cy="7.3" r="1.8"/>'),
    springScale: sv('<circle cx="12" cy="5" r="2"/><path d="M12 7v2"/><rect x="8" y="9" width="8" height="9" rx="1.5"/><path d="M12 12v3"/><path d="M12 18v3"/>'),
    work: sv('<path d="M4 18h16"/><rect x="5" y="11" width="6" height="5" rx="1"/><path d="M11 13.5h8M16 10.5l3 3-3 3"/>'),
    bolt: sv('<polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/>'),
    pendulum: sv('<path d="M6 4h12"/><path d="M12 4l4.5 11"/><circle cx="17.5" cy="16.5" r="2.8"/>'),
    roller: sv('<path d="M3 16c3-9 6-9 9 0s6 6 9-6"/><circle cx="7.5" cy="9.8" r="1.8" fill="currentColor" stroke="none"/>'),
    efficiency: sv('<circle cx="12" cy="12" r="8"/><path d="M12 12l5-3"/><path d="M12 4v3M20 12h-3"/>'),
    momentum: sv('<circle cx="7" cy="12" r="3.5"/><path d="M11 12h9M17 9l3 3-3 3"/>'),
    collide: sv('<circle cx="7" cy="12" r="3.2"/><circle cx="17" cy="12" r="3.2"/><path d="M11 6l1 2.5M13 6l-1 2.5M12 16v2.5"/>'),
    labCart: sv('<rect x="3" y="10" width="7" height="4" rx="1"/><rect x="14" y="10" width="7" height="4" rx="1"/><circle cx="5" cy="16" r="1.2"/><circle cx="8.5" cy="16" r="1.2"/><circle cx="15.5" cy="16" r="1.2"/><circle cx="19" cy="16" r="1.2"/><path d="M3 18h18"/>'),
    orbit: sv('<circle cx="12" cy="12" r="8"/><circle cx="18" cy="6.8" r="2" fill="currentColor" stroke="none"/><path d="M12 12l6-5.2"/>'),
    centripetal: sv('<circle cx="12" cy="12" r="7.5" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><path d="M19.5 12h-5"/><path d="M16.5 9.8L14.3 12l2.2 2.2"/>'),
    spring: sv('<path d="M3 12h3l1.5-4 3 8 3-8 3 8 1.5-4H21"/>'),
    beaker: sv('<path d="M6 4h12v13a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V4z"/><path d="M6 12h12"/><path d="M9 16h2"/>'),
    sine: sv('<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 4-6 5-4"/>'),
    compass: sv('<circle cx="12" cy="12" r="8"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>'),
    damped: sv('<path d="M2 12c1.5-7 3-7 4.5 0s2.5 5 4 0 2.5-3.5 4 0 2.5 2 4 0 2.5-.8 3.5 0"/>'),
    wave: sv('<path d="M2 13c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/><path d="M2 18h20"/>'),
    slinky: sv('<ellipse cx="6" cy="12" rx="2" ry="5"/><ellipse cx="10" cy="12" rx="2" ry="5"/><ellipse cx="14" cy="12" rx="2" ry="5"/><ellipse cx="18" cy="12" rx="2" ry="5"/>'),
    mic: sv('<rect x="9" y="4" width="6" height="10" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M8 21h8"/>'),
    radio: sv('<circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13"/>'),
    interfere: sv('<circle cx="9" cy="12" r="4"/><circle cx="15" cy="12" r="4"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/>'),
    standing: sv('<path d="M2 12c3-6 6-6 9 0s6 6 9 0"/><path d="M2 12c3 6 6 6 9 0s6-6 9 0" opacity=".65"/>'),
    speaker: sv('<polygon points="4 9 9 9 14 5 14 19 9 15 4 15 4 9"/><path d="M17.5 9a4 4 0 0 1 0 6M20 6.5a8 8 0 0 1 0 11"/>'),
    charge: sv('<circle cx="7" cy="12" r="3"/><path d="M5.6 12h2.8M7 10.6v2.8"/><circle cx="17" cy="12" r="3"/><path d="M15.6 12h2.8"/>'),
    efield: sv('<circle cx="12" cy="12" r="2.8"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'),
    plates: sv('<path d="M5 6h14M5 18h14"/><path d="M9 9v6M12 9v6M15 9v6" stroke-dasharray="2 1.5"/>'),
    capacitor: sv('<path d="M3 12h6.5M14.5 12H21"/><path d="M9.5 6v12M14.5 6v12"/>'),
    current: sv('<path d="M3 12h18"/><path d="M7 9l3 3-3 3M14 9l3 3-3 3"/>'),
    resistor: sv('<path d="M2 12h3l1.5-3.5 3 7 3-7 3 7 1.5-3.5H22"/>'),
    battery: sv('<rect x="3" y="8" width="15" height="8" rx="1.5"/><path d="M18 10.5h2v3h-2"/><path d="M7 12h2M13 12h2M14 11v2"/>'),
    bulb: sv('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
    molecules: sv('<circle cx="7" cy="7" r="2"/><circle cx="17" cy="8" r="2"/><circle cx="12" cy="17" r="2"/><circle cx="6" cy="16" r="1.4"/><circle cx="18" cy="16" r="1.4"/>'),
    flame: sv('<path d="M12 3c2 4 6 6.2 6 10.5a6 6 0 0 1-12 0C6 10.5 8 8.3 9.5 7c0 2 1.2 3 2.5 3-.8-2.5-.5-5 0-7z"/>'),
    thermo: sv('<path d="M14 14.5V5a2 2 0 1 0-4 0v9.5a3.5 3.5 0 1 0 4 0z"/><path d="M12 9v8"/>'),
    piston: sv('<rect x="6" y="4" width="12" height="16" rx="1"/><path d="M6 10h12"/><path d="M12 4v6"/>'),
    ice: sv('<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/><circle cx="12" cy="12" r="2"/>'),
    steam: sv('<path d="M7 16c0-2 2-2 2-4s-2-2-2-4M12 16c0-2 2-2 2-4s-2-2-2-4M17 16c0-2 2-2 2-4s-2-2-2-4"/>'),
    boyle: sv('<path d="M4 19h16M4 19V5"/><path d="M6 7c2 7 6 9 13 10"/>'),
    charles: sv('<path d="M4 19h16M4 19V5"/><path d="M5 16L19 7"/>'),
    magnet: sv('<path d="M6 4v7a6 6 0 0 0 12 0V4"/><path d="M6 8h4M14 8h4"/>'),
    coil: sv('<path d="M4 15c0-4 3-4 3 0s3 4 3 0 3-4 3 0 3 4 3 0 4-4 4 0"/>'),
    flux: sv('<rect x="6" y="7" width="12" height="10" rx="1"/><path d="M4 4l16 16M9 3l2 4M15 3l2 4"/>'),
    generator: sv('<circle cx="12" cy="12" r="7"/><path d="M7.5 12c1.5-3 3-3 4.5 0s3 3 4.5 0"/>'),
    nucleus: sv('<circle cx="10" cy="10" r="2.2"/><circle cx="14" cy="10" r="2.2"/><circle cx="12" cy="13.5" r="2.2"/><circle cx="9.5" cy="13.5" r="2.2"/><circle cx="14.5" cy="13.5" r="2.2"/>'),
    radiation: sv('<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M12 4a8 8 0 0 1 6.9 4l-3.5 2A4 4 0 0 0 12 8V4zM12 20a8 8 0 0 1-6.9-4l3.5-2a4 4 0 0 0 3.4 2v4zM4 12a8 8 0 0 1 1.1-4l3.5 2a4 4 0 0 0-.6 2H4z"/>'),
    cooling: sv('<path d="M7 20l2-12h6l2 12H7z"/><path d="M10 6c0-1.5 2-2 2-3M14 6c0-1.5 2-2 2-3"/>'),
    mirror: sv('<path d="M16 4v16"/><path d="M16 7l3-2M16 12l3-2M16 17l3-2"/><path d="M5 6l11 6-11 6"/>'),
    ship: sv('<path d="M3 16l2.5 3h13l2.5-3H3z"/><path d="M6 16v-4h12v4"/><path d="M10 12V8h4v4"/>'),
    crown: sv('<path d="M4 17l2-9 6 5 6-5 2 9H4z"/><path d="M4 20h16"/>'),
    refract: sv('<path d="M3 12h18" stroke-dasharray="2.5 2"/><path d="M6 4l6 8 4 8"/>'),
    fiber: sv('<path d="M3 15c4 0 5-6 9-6s5 6 9 6"/><path d="M3 11l3 3 3-3 3 3 3-3 3 3 3-3"/>'),
    prism: sv('<polygon points="12 4 21 19 3 19 12 4"/><path d="M2 13h6"/><path d="M16 11l6-2M17 14l5 1"/>'),
    lens: sv('<path d="M12 4c3.5 3 3.5 13 0 16-3.5-3-3.5-13 0-16z"/><path d="M3 12h18" stroke-dasharray="2 2"/>'),
    magnifier: sv('<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>'),
    moon: sv('<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'),
    satellite: sv('<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M3 7l6 3M15 14l6 3M3 11l4-2M17 15l4-2"/>'),
    diode: sv('<path d="M3 12h6M15 12h6"/><polygon points="9 7 15 12 9 17 9 7"/><path d="M15 7v10"/>'),
    crystal: sv('<path d="M12 3l7 4.5v9L12 21l-7-4.5v-9L12 3z"/><path d="M12 12l7-4.5M12 12v9M12 12L5 7.5"/>'),
    wind: sv('<path d="M3 9h10a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 14h14a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 18h7"/>'),
    book: sv('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>')
  };

  // Bản đồ từng bài học -> { tone, icon, art (SVG minh họa vẽ tay riêng) }
  const LESSONS = {
    // ================= VẬT LÍ 10 (34 bài) =================
    '10-01': {
      tone: 'amber', icon: ICONS.atom,
      art: ar('<ellipse cx="60" cy="42" rx="44" ry="15" transform="rotate(-18 60 42)"/><ellipse cx="60" cy="42" rx="44" ry="15" transform="rotate(24 60 42)"/><circle cx="60" cy="42" r="8" fill="currentColor" fill-opacity=".18"/><circle cx="96" cy="28" r="3.5" fill="currentColor"/><circle cx="24" cy="54" r="3" fill="currentColor"/><path d="M18 22l12-6M98 60l10 6" stroke-dasharray="3 3"/>')
    },
    '10-02': {
      tone: 'emerald', icon: ICONS.shield,
      art: ar('<path d="M60 10l34 12v24c0 18-14 29-34 34-20-5-34-16-34-34V22L60 10z" fill="currentColor" fill-opacity=".08"/><path d="M60 28v20"/><circle cx="60" cy="57" r="2.8" fill="currentColor"/><path d="M22 66l-8 10M98 66l8 10" stroke-dasharray="3 3"/>')
    },
    '10-03': {
      tone: 'teal', icon: ICONS.caliper,
      art: ar('<rect x="14" y="34" width="92" height="18" rx="3" fill="currentColor" fill-opacity=".08"/><path d="M24 34v10M34 34v6M44 34v10M54 34v6M64 34v10M74 34v6M84 34v10M94 34v6"/><rect x="38" y="24" width="26" height="36" rx="2"/><path d="M46 60v12M56 60v12" stroke-dasharray="2 2"/><path d="M18 70h84" stroke-dasharray="3 3"/>')
    },
    '10-04': {
      tone: 'sky', icon: ICONS.route,
      art: ar('<circle cx="22" cy="64" r="5" fill="currentColor" fill-opacity=".22"/><circle cx="96" cy="24" r="5" fill="currentColor" fill-opacity=".22"/><path d="M22 64c12-34 32 10 46-18s16-14 28-22" stroke-dasharray="4 3"/><path d="M27 61L91 27"/><path d="M84 26l7 1-3 7"/>')
    },
    '10-05': {
      tone: 'sky', icon: ICONS.gauge,
      art: ar('<path d="M24 64a38 38 0 1 1 72 0" fill="currentColor" fill-opacity=".08"/><path d="M60 62l22-24"/><circle cx="60" cy="62" r="5" fill="currentColor"/><path d="M32 48l6 3M44 34l3 5M60 28v6M76 34l-3 5M88 48l-6 3"/><path d="M20 72h80" stroke-dasharray="3 3"/>')
    },
    '10-06': {
      tone: 'teal', icon: ICONS.stopwatch,
      art: ar('<circle cx="48" cy="46" r="24" fill="currentColor" fill-opacity=".08"/><path d="M48 30v16l10 8"/><path d="M40 16h16M48 16v6"/><path d="M84 24v44M96 24v44"/><circle cx="90" cy="46" r="4" fill="currentColor"/><path d="M74 68h36"/>')
    },
    '10-07': {
      tone: 'indigo', icon: ICONS.chart,
      art: ar('<path d="M20 70h88M20 70V14"/><path d="M20 62l22-18h24l26-24" stroke-width="2.3"/><path d="M42 44v26M66 44v26M92 20v50" stroke-dasharray="3 3" opacity=".6"/><circle cx="42" cy="44" r="3" fill="currentColor"/><circle cx="66" cy="44" r="3" fill="currentColor"/><circle cx="92" cy="20" r="3" fill="currentColor"/>')
    },
    '10-08': {
      tone: 'cyan', icon: ICONS.accel,
      art: ar('<path d="M16 68h90"/><circle cx="26" cy="56" r="4"/><circle cx="44" cy="56" r="4"/><circle cx="68" cy="56" r="4"/><circle cx="98" cy="56" r="4" fill="currentColor" fill-opacity=".28"/><path d="M24 38h24M44 33l6 5-6 5"/><path d="M58 26h44M96 21l6 5-6 5"/>')
    },
    '10-09': {
      tone: 'sky', icon: ICONS.linear,
      art: ar('<path d="M18 70h88M18 70V16"/><path d="M18 60L96 22" stroke-width="2.3"/><path d="M18 70h78V22" fill="currentColor" fill-opacity=".07" stroke="none"/><path d="M56 41v29" stroke-dasharray="3 3"/><circle cx="56" cy="41" r="3.2" fill="currentColor"/><circle cx="96" cy="22" r="3.2" fill="currentColor"/>')
    },
    '10-10': {
      tone: 'indigo', icon: ICONS.fall,
      art: ar('<circle cx="60" cy="14" r="5" fill="currentColor" fill-opacity=".2"/><circle cx="60" cy="28" r="5" fill="currentColor" fill-opacity=".35"/><circle cx="60" cy="48" r="5" fill="currentColor" fill-opacity=".55"/><circle cx="60" cy="70" r="5" fill="currentColor"/><path d="M84 18v52M78 62l6 8 6-8"/><path d="M28 74h64" stroke-dasharray="3 3"/>')
    },
    '10-11': {
      tone: 'teal', icon: ICONS.dropLab,
      art: ar('<path d="M36 14v58M24 72h72"/><path d="M36 22h34"/><circle cx="62" cy="30" r="4.5" fill="currentColor"/><rect x="52" y="42" width="20" height="8" rx="1.5" fill="currentColor" fill-opacity=".14"/><rect x="52" y="60" width="20" height="8" rx="1.5" fill="currentColor" fill-opacity=".14"/><path d="M62 34v22" stroke-dasharray="3 3"/>')
    },
    '10-12': {
      tone: 'orange', icon: ICONS.arc,
      art: ar('<path d="M16 70h90"/><path d="M22 68C38 10 74 10 98 68" stroke-width="2.2" stroke-dasharray="5 3"/><circle cx="58" cy="24" r="5" fill="currentColor"/><path d="M22 68l20-26M36 42h6v6"/><path d="M58 24h22M74 20l6 4-6 4"/>')
    },
    '10-13': {
      tone: 'emerald', icon: ICONS.vectors,
      art: ar('<circle cx="24" cy="64" r="4.5" fill="currentColor"/><path d="M24 64l52-10M69 49l7 5-5 7"/><path d="M24 64l22-40M39 27l7-3 2 7"/><path d="M46 24l52-10M76 54l22-40" stroke-dasharray="4 3" opacity=".6"/><path d="M24 64l74-50" stroke-width="2.3"/><path d="M90 14l8 0-3 8"/>')
    },
    '10-14': {
      tone: 'emerald', icon: ICONS.skate,
      art: ar('<path d="M14 64h92"/><rect x="30" y="38" width="38" height="20" rx="4" fill="currentColor" fill-opacity=".12"/><circle cx="40" cy="61" r="4"/><circle cx="58" cy="61" r="4"/><path d="M74 48h28M94 42l8 6-8 6"/><path d="M20 26h44" stroke-dasharray="3 3"/>')
    },
    '10-15': {
      tone: 'emerald', icon: ICONS.fma,
      art: ar('<path d="M14 66h92"/><rect x="28" y="34" width="32" height="28" rx="4" fill="currentColor" fill-opacity=".16"/><path d="M60 48h42M94 42l8 6-8 6" stroke-width="2.3"/><path d="M36 22h32M62 18l6 4-6 4" stroke-dasharray="3 2"/>')
    },
    '10-16': {
      tone: 'emerald', icon: ICONS.action,
      art: ar('<circle cx="44" cy="46" r="14" fill="currentColor" fill-opacity=".14"/><circle cx="76" cy="46" r="14" fill="currentColor" fill-opacity=".14"/><path d="M56 34H18M24 29l-6 5 6 5"/><path d="M64 58h38M96 53l6 5-6 5"/>')
    },
    '10-17': {
      tone: 'amber', icon: ICONS.weight,
      art: ar('<path d="M36 14h48"/><path d="M60 14v24"/><rect x="44" y="38" width="32" height="22" rx="4" fill="currentColor" fill-opacity=".15"/><path d="M60 60v16M55 71l5 5 5-5"/><path d="M60 36V18M55 23l5-5 5 5"/>')
    },
    '10-18': {
      tone: 'orange', icon: ICONS.friction,
      art: ar('<path d="M14 60h92"/><path d="M18 60l6 8M30 60l6 8M42 60l6 8M54 60l6 8M66 60l6 8M78 60l6 8M90 60l6 8" opacity=".6"/><rect x="40" y="32" width="40" height="26" rx="3" fill="currentColor" fill-opacity=".14"/><path d="M80 45h24M98 40l6 5-6 5"/><path d="M40 52H16M22 47l-6 5 6 5"/>')
    },
    '10-19': {
      tone: 'cyan', icon: ICONS.wing,
      art: ar('<path d="M22 48c16-22 50-20 76-4-20 8-54 12-76 4z" fill="currentColor" fill-opacity=".16"/><path d="M14 26c22-4 58-12 92-2" stroke-dasharray="4 3"/><path d="M14 66c26 4 64 2 92-4" stroke-dasharray="4 3"/><path d="M58 34V14M53 19l5-5 5 5"/>')
    },
    '10-20': {
      tone: 'slate', icon: ICONS.checklist,
      art: ar('<path d="M20 70L88 30L88 70Z" fill="currentColor" fill-opacity=".1"/><rect x="46" y="32" width="22" height="18" rx="2" transform="rotate(-30 57 41)" fill="currentColor" fill-opacity=".22"/><path d="M54 44v22M50 61l4 5 4-5"/><path d="M68 38l18-10"/>')
    },
    '10-21': {
      tone: 'amber', icon: ICONS.lever,
      art: ar('<path d="M18 48L102 30" stroke-width="2.5"/><polygon points="60,40 48,70 72,70" fill="currentColor" fill-opacity=".16"/><circle cx="26" cy="40" r="8" fill="currentColor" fill-opacity=".2"/><rect x="86" y="18" width="14" height="14" rx="2" fill="currentColor" fill-opacity=".2"/>')
    },
    '10-22': {
      tone: 'teal', icon: ICONS.springScale,
      art: ar('<path d="M60 12v14"/><rect x="46" y="26" width="28" height="30" rx="4" fill="currentColor" fill-opacity=".12"/><path d="M52 34h16M52 40h12M52 46h16"/><path d="M60 56v12"/><circle cx="60" cy="70" r="6" fill="currentColor" fill-opacity=".22"/><path d="M24 22l22 14M96 22L74 36" stroke-dasharray="3 3"/>')
    },
    '10-23': {
      tone: 'amber', icon: ICONS.work,
      art: ar('<path d="M14 66h92"/><rect x="24" y="38" width="28" height="24" rx="3" fill="currentColor" fill-opacity=".16"/><path d="M52 46l30-16M75 29l7 1-3 7" stroke-width="2.2"/><path d="M56 58h42M92 53l6 5-6 5" stroke-dasharray="4 3"/>')
    },
    '10-24': {
      tone: 'amber', icon: ICONS.bolt,
      art: ar('<polygon points="64 10 30 48 56 48 50 76 90 36 62 36 64 10" fill="currentColor" fill-opacity=".18"/><path d="M20 26h14M16 36h10M86 58h16M88 68h10" stroke-dasharray="3 3"/>')
    },
    '10-25': {
      tone: 'orange', icon: ICONS.pendulum,
      art: ar('<path d="M36 12h48"/><path d="M60 12l22 40" stroke-width="2"/><path d="M60 12L36 52" stroke-dasharray="4 3" opacity=".5"/><path d="M36 52a30 30 0 0 0 46 0" stroke-dasharray="3 3"/><circle cx="84" cy="56" r="8" fill="currentColor" fill-opacity=".25"/><circle cx="36" cy="56" r="6" opacity=".45"/>')
    },
    '10-26': {
      tone: 'amber', icon: ICONS.roller,
      art: ar('<path d="M14 26c16 0 22 42 42 42s24-34 50-34" stroke-width="2.2"/><circle cx="28" cy="36" r="5" fill="currentColor" fill-opacity=".3"/><circle cx="56" cy="61" r="6" fill="currentColor"/><circle cx="96" cy="28" r="5" fill="currentColor" fill-opacity=".3"/><path d="M14 74h92" stroke-dasharray="3 3"/>')
    },
    '10-27': {
      tone: 'emerald', icon: ICONS.efficiency,
      art: ar('<circle cx="48" cy="44" r="24" fill="currentColor" fill-opacity=".08"/><path d="M48 44l14-14"/><path d="M48 20v6M72 44h-6M24 44h6"/><path d="M84 32h18M96 26l6 6-6 6"/><path d="M84 56h12M92 52l4 4-4 4" opacity=".6"/>')
    },
    '10-28': {
      tone: 'orange', icon: ICONS.momentum,
      art: ar('<circle cx="34" cy="42" r="14" fill="currentColor" fill-opacity=".2"/><path d="M52 42h48M92 36l8 6-8 6" stroke-width="2.3"/><path d="M14 34h12M12 42h10M14 50h12" stroke-dasharray="3 2"/><path d="M14 68h92" stroke-dasharray="3 3"/>')
    },
    '10-29': {
      tone: 'orange', icon: ICONS.collide,
      art: ar('<circle cx="36" cy="44" r="14" fill="currentColor" fill-opacity=".18"/><circle cx="84" cy="44" r="14" fill="currentColor" fill-opacity=".18"/><path d="M58 18l2 10M64 18l-2 10M60 58v10M52 24l4 6M68 24l-4 6"/><path d="M22 44H12M98 44h10"/>')
    },
    '10-30': {
      tone: 'teal', icon: ICONS.labCart,
      art: ar('<path d="M12 62h96"/><rect x="20" y="38" width="28" height="16" rx="3" fill="currentColor" fill-opacity=".16"/><rect x="70" y="38" width="28" height="16" rx="3" fill="currentColor" fill-opacity=".16"/><circle cx="28" cy="57" r="3.5"/><circle cx="40" cy="57" r="3.5"/><circle cx="78" cy="57" r="3.5"/><circle cx="90" cy="57" r="3.5"/><path d="M52 46h14M62 42l4 4-4 4"/>')
    },
    '10-31': {
      tone: 'indigo', icon: ICONS.orbit,
      art: ar('<circle cx="60" cy="42" r="28" stroke-dasharray="4 3"/><circle cx="60" cy="42" r="4" fill="currentColor"/><circle cx="84" cy="28" r="6" fill="currentColor" fill-opacity=".28"/><path d="M60 42l24-14"/><path d="M84 28l12 18M91 44l5 2 1-6"/>')
    },
    '10-32': {
      tone: 'indigo', icon: ICONS.centripetal,
      art: ar('<circle cx="60" cy="42" r="28"/><circle cx="60" cy="42" r="4" fill="currentColor"/><circle cx="88" cy="42" r="5" fill="currentColor" fill-opacity=".3"/><path d="M82 42H68M73 37l-5 5 5 5" stroke-width="2.2"/><path d="M88 42V22M84 27l4-5 4 5"/>')
    },
    '10-33': {
      tone: 'teal', icon: ICONS.spring,
      art: ar('<path d="M12 42h16l6-16 10 32 10-32 10 32 10-32 10 32 6-16h18" stroke-width="2.2"/><path d="M12 22v40M108 22v40"/><path d="M108 42h10" stroke-dasharray="2 2"/>')
    },
    '10-34': {
      tone: 'cyan', icon: ICONS.beaker,
      art: ar('<path d="M36 16h48v44a10 10 0 0 1-10 10H46a10 10 0 0 1-10-10V16z" fill="currentColor" fill-opacity=".08"/><path d="M36 38c12-4 24 4 48 0" fill="currentColor" fill-opacity=".2"/><path d="M46 48h8M46 56h12M68 54v8M64 58l4 4 4-4"/>')
    },

    // ================= VẬT LÍ 11 (26 bài) =================
    '11-01': {
      tone: 'violet', icon: ICONS.sine,
      art: ar('<path d="M12 42h96" stroke-dasharray="3 3"/><path d="M14 42c12-30 24-30 36 0s24 30 36 0 16-24 20-16" stroke-width="2.2"/><circle cx="32" cy="20" r="4" fill="currentColor"/>')
    },
    '11-02': {
      tone: 'violet', icon: ICONS.compass,
      art: ar('<circle cx="44" cy="42" r="24"/><path d="M14 42h92M44 12v60" stroke-dasharray="3 3" opacity=".6"/><path d="M44 42l18-16"/><circle cx="62" cy="26" r="4" fill="currentColor"/><path d="M62 26h28" stroke-dasharray="3 2"/>')
    },
    '11-03': {
      tone: 'violet', icon: ICONS.chart,
      art: ar('<path d="M14 42h92"/><path d="M16 42c10-26 20-26 30 0s20 26 30 0 20-26 30 0" stroke-width="2"/><path d="M16 20c10 22 20 44 30 22s20-44 30-22 20 44 30 22" stroke-dasharray="4 3" opacity=".7"/>')
    },
    '11-04': {
      tone: 'slate', icon: ICONS.checklist,
      art: ar('<rect x="26" y="14" width="68" height="56" rx="6" fill="currentColor" fill-opacity=".08"/><path d="M38 30c8-10 16 10 24 0s16 10 20 0"/><path d="M38 48h44M38 58h28"/>')
    },
    '11-05': {
      tone: 'amber', icon: ICONS.pendulum,
      art: ar('<path d="M16 68h88"/><path d="M22 68c16-36 30-36 38 0" stroke-dasharray="4 3"/><path d="M60 68c8-36 22-36 38 0"/><path d="M60 16v48" stroke-dasharray="2 2"/><circle cx="60" cy="40" r="5" fill="currentColor"/>')
    },
    '11-06': {
      tone: 'rose', icon: ICONS.damped,
      art: ar('<path d="M12 42h96" stroke-dasharray="3 3"/><path d="M14 42c6-32 12-32 18 0s11 22 17 0 10-15 16 0 10 9 16 0 10-5 15 0 8 2 12 0" stroke-width="2.1"/><path d="M18 14c24 8 54 18 88 24" stroke-dasharray="3 3" opacity=".6"/>')
    },
    '11-07': {
      tone: 'slate', icon: ICONS.roller,
      art: ar('<path d="M16 68h88M16 68V16"/><path d="M18 62c18-38 32-38 50 0"/><path d="M18 24c18 38 32 38 50 0" stroke-dasharray="4 3"/><path d="M18 24h54" stroke-dasharray="2 2"/>')
    },
    '11-08': {
      tone: 'cyan', icon: ICONS.wave,
      art: ar('<path d="M12 46c10-24 20-24 30 0s20 24 30 0 20-24 30 0" stroke-width="2.2"/><path d="M27 24h44M27 20v8M71 20v8"/><path d="M42 46v20M38 62l4 4 4-4"/>')
    },
    '11-09': {
      tone: 'cyan', icon: ICONS.slinky,
      art: ar('<ellipse cx="26" cy="42" rx="6" ry="20"/><ellipse cx="38" cy="42" rx="6" ry="20"/><ellipse cx="50" cy="42" rx="6" ry="20"/><ellipse cx="62" cy="42" rx="6" ry="20"/><ellipse cx="78" cy="42" rx="6" ry="20"/><ellipse cx="94" cy="42" rx="6" ry="20"/><path d="M26 70h68M86 66l8 4-8 4"/>')
    },
    '11-10': {
      tone: 'teal', icon: ICONS.mic,
      art: ar('<rect x="28" y="22" width="18" height="30" rx="9" fill="currentColor" fill-opacity=".14"/><path d="M20 40a17 17 0 0 0 34 0M37 57v13M28 70h18"/><path d="M64 42c6-16 12 16 18 0s12 16 18 0" stroke-width="2"/>')
    },
    '11-11': {
      tone: 'indigo', icon: ICONS.radio,
      art: ar('<path d="M14 42h92"/><path d="M16 42c10-24 20-24 30 0s20 24 30 0 20-24 30 0" stroke-width="2"/><path d="M16 42c10-10 20-10 30 0s20 10 30 0 20-10 30 0" stroke-dasharray="4 3"/><circle cx="31" cy="24" r="3" fill="currentColor"/>')
    },
    '11-12': {
      tone: 'violet', icon: ICONS.interfere,
      art: ar('<circle cx="42" cy="42" r="10"/><circle cx="42" cy="42" r="20" stroke-dasharray="4 3"/><circle cx="42" cy="42" r="30" opacity=".6"/><circle cx="78" cy="42" r="10"/><circle cx="78" cy="42" r="20" stroke-dasharray="4 3"/><circle cx="78" cy="42" r="30" opacity=".6"/>')
    },
    '11-13': {
      tone: 'violet', icon: ICONS.standing,
      art: ar('<path d="M14 42c15-26 30-26 45 0s30 26 45 0" stroke-width="2.2"/><path d="M14 42c15 26 30 26 45 0s30-26 45 0" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="14" cy="42" r="3.5" fill="currentColor"/><circle cx="59" cy="42" r="3.5" fill="currentColor"/><circle cx="104" cy="42" r="3.5" fill="currentColor"/>')
    },
    '11-14': {
      tone: 'slate', icon: ICONS.speaker,
      art: ar('<polygon points="22,32 38,32 54,18 54,66 38,52 22,52" fill="currentColor" fill-opacity=".16"/><path d="M64 30a16 16 0 0 1 0 24M76 22a28 28 0 0 1 0 40M88 14a40 40 0 0 1 0 56"/>')
    },
    '11-15': {
      tone: 'teal', icon: ICONS.stopwatch,
      art: ar('<rect x="18" y="34" width="66" height="16" rx="4" fill="currentColor" fill-opacity=".1"/><path d="M84 42h18M18 26c14 6 24-6 36 0s16-6 26 0" stroke-dasharray="3 2"/><rect x="48" y="28" width="6" height="28" fill="currentColor" fill-opacity=".28"/>')
    },
    '11-16': {
      tone: 'sky', icon: ICONS.charge,
      art: ar('<circle cx="32" cy="42" r="14" fill="currentColor" fill-opacity=".18"/><path d="M26 42h12M32 36v12"/><circle cx="88" cy="42" r="14" fill="currentColor" fill-opacity=".1"/><path d="M82 42h12"/><path d="M50 42h20M64 37l6 5-6 5" stroke-dasharray="3 2"/>')
    },
    '11-17': {
      tone: 'sky', icon: ICONS.efield,
      art: ar('<circle cx="60" cy="42" r="10" fill="currentColor" fill-opacity=".25"/><path d="M60 12v14M60 58v14M16 42h28M76 42h28M28 18l18 14M92 18L74 32M28 66l18-14M92 66L74 52"/>')
    },
    '11-18': {
      tone: 'sky', icon: ICONS.plates,
      art: ar('<path d="M22 20h76M22 64h76" stroke-width="3"/><path d="M36 26v32M52 26v32M68 26v32M84 26v32"/><path d="M32 52l4 6 4-6M64 52l4 6 4-6"/>')
    },
    '11-19': {
      tone: 'indigo', icon: ICONS.bolt,
      art: ar('<path d="M20 68L92 20" stroke-dasharray="4 3"/><circle cx="36" cy="56" r="8" fill="currentColor" fill-opacity=".22"/><path d="M44 51l32-22M70 28l7 1-3 7"/><path d="M20 68h78"/>')
    },
    '11-20': {
      tone: 'indigo', icon: ICONS.gauge,
      art: ar('<circle cx="60" cy="42" r="12" fill="currentColor" fill-opacity=".2"/><circle cx="60" cy="42" r="24" stroke-dasharray="4 3"/><circle cx="60" cy="42" r="36" stroke-dasharray="2 3" opacity=".6"/>')
    },
    '11-21': {
      tone: 'amber', icon: ICONS.capacitor,
      art: ar('<path d="M16 42h34M70 42h34" stroke-width="2.2"/><path d="M50 16v52M70 16v52" stroke-width="3.2"/><path d="M56 26h8M56 42h8M56 58h8" stroke-dasharray="2 2"/>')
    },
    '11-22': {
      tone: 'amber', icon: ICONS.current,
      art: ar('<rect x="16" y="28" width="88" height="28" rx="14" fill="currentColor" fill-opacity=".08"/><circle cx="36" cy="42" r="5" fill="currentColor"/><circle cx="60" cy="42" r="5" fill="currentColor" fill-opacity=".6"/><circle cx="84" cy="42" r="5" fill="currentColor" fill-opacity=".3"/><path d="M28 18h64M84 13l8 5-8 5"/>')
    },
    '11-23': {
      tone: 'emerald', icon: ICONS.resistor,
      art: ar('<path d="M14 42h16l6-14 8 28 8-28 8 28 8-28 8 28 6-14h18" stroke-width="2.2"/><path d="M24 68h72" stroke-dasharray="3 3"/><circle cx="34" cy="68" r="2.5" fill="currentColor"/><circle cx="86" cy="68" r="2.5" fill="currentColor"/>')
    },
    '11-24': {
      tone: 'amber', icon: ICONS.battery,
      art: ar('<rect x="24" y="24" width="66" height="36" rx="6" fill="currentColor" fill-opacity=".1"/><path d="M90 34h8v16h-8"/><path d="M36 42h14M66 42h14M73 35v14"/>')
    },
    '11-25': {
      tone: 'amber', icon: ICONS.bulb,
      art: ar('<path d="M60 14a22 22 0 0 0-12 40c2 1.5 3 4 3 6h18c0-2 1-4.5 3-6a22 22 0 0 0-12-40z" fill="currentColor" fill-opacity=".14"/><path d="M51 68h18M54 74h12"/><path d="M26 24l8 5M94 24l-8 5M60 6v5M20 42h8M92 42h8"/>')
    },
    '11-26': {
      tone: 'teal', icon: ICONS.battery,
      art: ar('<rect x="18" y="30" width="38" height="24" rx="4" fill="currentColor" fill-opacity=".12"/><circle cx="84" cy="42" r="16" fill="currentColor" fill-opacity=".08"/><path d="M56 36h14M56 48h14M84 42l8-7"/>')
    },

    // ================= VẬT LÍ 12 (25 bài) =================
    '12-01': {
      tone: 'cyan', icon: ICONS.molecules,
      art: ar('<rect x="14" y="24" width="24" height="38" rx="3" fill="currentColor" fill-opacity=".1"/><circle cx="22" cy="36" r="2.5" fill="currentColor"/><circle cx="30" cy="36" r="2.5" fill="currentColor"/><circle cx="22" cy="46" r="2.5" fill="currentColor"/><circle cx="30" cy="46" r="2.5" fill="currentColor"/><rect x="48" y="24" width="24" height="38" rx="3" fill="currentColor" fill-opacity=".06"/><circle cx="56" cy="48" r="2.5" fill="currentColor"/><circle cx="64" cy="44" r="2.5" fill="currentColor"/><circle cx="58" cy="54" r="2.5" fill="currentColor"/><rect x="82" y="24" width="24" height="38" rx="3" stroke-dasharray="3 3"/><circle cx="90" cy="32" r="2.5" fill="currentColor"/><circle cx="98" cy="50" r="2.5" fill="currentColor"/><circle cx="88" cy="54" r="2.5" fill="currentColor"/>')
    },
    '12-02': {
      tone: 'rose', icon: ICONS.flame,
      art: ar('<rect x="28" y="22" width="44" height="44" rx="6" fill="currentColor" fill-opacity=".1"/><path d="M50 56c-8-4-10-12-4-20 2 4 4 6 6 2 4 6 4 14-2 18z" fill="currentColor" fill-opacity=".28"/><path d="M72 44h24M88 38l8 6-8 6"/>')
    },
    '12-03': {
      tone: 'rose', icon: ICONS.thermo,
      art: ar('<rect x="48" y="12" width="16" height="44" rx="8" fill="currentColor" fill-opacity=".1"/><circle cx="56" cy="60" r="12" fill="currentColor" fill-opacity=".24"/><path d="M56 24v32" stroke-width="3"/><path d="M72 20h10M72 32h8M72 44h10"/>')
    },
    '12-04': {
      tone: 'orange', icon: ICONS.beaker,
      art: ar('<path d="M36 22h48v30a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V22z" fill="currentColor" fill-opacity=".1"/><path d="M36 42h48" stroke-dasharray="3 2"/><path d="M44 72c6-6 10-6 16 0s10-6 16 0"/>')
    },
    '12-05': {
      tone: 'cyan', icon: ICONS.ice,
      art: ar('<path d="M46 14v56M22 28l48 28M70 28L22 56" stroke-width="2"/><circle cx="46" cy="42" r="8" fill="currentColor" fill-opacity=".16"/><path d="M84 42a8 8 0 0 1-10 8c0-6 10-14 10-14s8 6 0 6z"/>')
    },
    '12-06': {
      tone: 'sky', icon: ICONS.steam,
      art: ar('<path d="M26 56h68v10a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V56z" fill="currentColor" fill-opacity=".2"/><path d="M40 46c0-10 10-10 10-20s-10-10-10-16M60 46c0-10 10-10 10-20s-10-10-10-16M80 46c0-10 10-10 10-20s-10-10-10-16"/>')
    },
    '12-07': {
      tone: 'slate', icon: ICONS.chart,
      art: ar('<path d="M16 70h88M16 70V14"/><path d="M18 62l20-16h18l22-18h18l8-10" stroke-width="2.2"/><circle cx="38" cy="46" r="3" fill="currentColor"/><circle cx="56" cy="46" r="3" fill="currentColor"/><circle cx="78" cy="28" r="3" fill="currentColor"/>')
    },
    '12-08': {
      tone: 'sky', icon: ICONS.molecules,
      art: ar('<rect x="20" y="16" width="80" height="52" rx="8" fill="currentColor" fill-opacity=".06"/><circle cx="38" cy="34" r="4" fill="currentColor"/><path d="M42 32l14-8"/><circle cx="78" cy="30" r="4" fill="currentColor"/><path d="M74 32l-12 10"/><circle cx="56" cy="54" r="4" fill="currentColor"/><path d="M52 50l-14-8"/>')
    },
    '12-09': {
      tone: 'indigo', icon: ICONS.boyle,
      art: ar('<path d="M18 70h86M18 70V14"/><path d="M26 18c8 26 24 40 72 44" stroke-width="2.3"/><circle cx="40" cy="40" r="3.5" fill="currentColor"/><circle cx="74" cy="56" r="3.5" fill="currentColor"/><path d="M40 40v30M74 56v14" stroke-dasharray="3 3" opacity=".55"/>')
    },
    '12-10': {
      tone: 'rose', icon: ICONS.charles,
      art: ar('<path d="M18 70h86M18 70V14"/><path d="M20 60L96 18" stroke-width="2.3"/><path d="M12 64l8-4" stroke-dasharray="3 2"/><circle cx="56" cy="40" r="3.5" fill="currentColor"/><circle cx="88" cy="22" r="3.5" fill="currentColor"/>')
    },
    '12-11': {
      tone: 'purple', icon: ICONS.piston,
      art: ar('<rect x="34" y="16" width="52" height="54" rx="4" fill="currentColor" fill-opacity=".08"/><path d="M34 38h52" stroke-width="3"/><path d="M60 8v30"/><circle cx="48" cy="54" r="3" fill="currentColor"/><circle cx="68" cy="50" r="3" fill="currentColor"/><circle cx="60" cy="60" r="3" fill="currentColor"/>')
    },
    '12-12': {
      tone: 'orange', icon: ICONS.molecules,
      art: ar('<rect x="20" y="18" width="80" height="48" rx="6" stroke-dasharray="4 3"/><circle cx="42" cy="36" r="4" fill="currentColor"/><path d="M42 36l-20-6M42 36l14 14"/><circle cx="78" cy="46" r="4" fill="currentColor"/><path d="M78 46l20-8M78 46l-10-18"/>')
    },
    '12-13': {
      tone: 'slate', icon: ICONS.checklist,
      art: ar('<rect x="22" y="14" width="76" height="56" rx="6" fill="currentColor" fill-opacity=".08"/><path d="M34 56c10-20 26-26 48-28"/><path d="M34 30h24M34 40h18"/>')
    },
    '12-14': {
      tone: 'purple', icon: ICONS.magnet,
      art: ar('<path d="M36 18v26a24 24 0 0 0 48 0V18" stroke-width="2.6"/><path d="M36 30h14M70 30h14"/><path d="M26 24c-12 18-12 40 20 50M94 24c12 18 12 40-20 50" stroke-dasharray="4 3"/>')
    },
    '12-15': {
      tone: 'purple', icon: ICONS.coil,
      art: ar('<path d="M24 20v44M96 20v44" stroke-dasharray="4 3"/><path d="M42 42h36" stroke-width="3"/><circle cx="60" cy="42" r="14" fill="currentColor" fill-opacity=".1"/><path d="M60 28V12M55 17l5-5 5 5"/>')
    },
    '12-16': {
      tone: 'indigo', icon: ICONS.flux,
      art: ar('<rect x="34" y="24" width="52" height="36" rx="4" transform="skewX(-12)" fill="currentColor" fill-opacity=".14"/><path d="M24 12l64 60M42 10l54 50M14 28l48 44" opacity=".65"/>')
    },
    '12-17': {
      tone: 'indigo', icon: ICONS.generator,
      art: ar('<circle cx="48" cy="42" r="24" fill="currentColor" fill-opacity=".1"/><path d="M34 42l28-14v28L34 42z"/><path d="M78 42c6-18 12 18 18 0s8 10 12 0" stroke-width="2.2"/>')
    },
    '12-18': {
      tone: 'teal', icon: ICONS.coil,
      art: ar('<rect x="26" y="18" width="24" height="48" rx="4" fill="currentColor" fill-opacity=".12"/><rect x="70" y="18" width="24" height="48" rx="4" fill="currentColor" fill-opacity=".12"/><path d="M18 30h16M18 42h16M18 54h16M86 30h16M86 42h16M86 54h16"/><path d="M50 32h20M50 52h20" stroke-dasharray="3 2"/>')
    },
    '12-19': {
      tone: 'violet', icon: ICONS.radio,
      art: ar('<path d="M12 42h96"/><path d="M16 42c10-28 20-28 30 0s20 28 30 0 20-28 30 0" stroke-width="2.2"/><path d="M16 42c8-12 22-12 30 0s22 12 30 0 22-12 30 0" stroke-dasharray="4 3"/>')
    },
    '12-20': {
      tone: 'slate', icon: ICONS.magnet,
      art: ar('<rect x="24" y="28" width="72" height="28" rx="4" fill="currentColor" fill-opacity=".12"/><path d="M60 28v28"/><path d="M14 42h10M96 42h10M24 20c20-10 52-10 72 0M24 64c20 10 52 10 72 0" stroke-dasharray="4 3"/>')
    },
    '12-21': {
      tone: 'indigo', icon: ICONS.nucleus,
      art: ar('<circle cx="52" cy="36" r="9" fill="currentColor" fill-opacity=".28"/><circle cx="68" cy="36" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="60" cy="49" r="9" fill="currentColor" fill-opacity=".28"/><circle cx="44" cy="48" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="76" cy="48" r="9" fill="currentColor" fill-opacity=".14"/><ellipse cx="60" cy="42" rx="44" ry="18" stroke-dasharray="4 3"/>')
    },
    '12-22': {
      tone: 'amber', icon: ICONS.bolt,
      art: ar('<circle cx="30" cy="42" r="10" fill="currentColor" fill-opacity=".2"/><circle cx="52" cy="42" r="14" fill="currentColor" fill-opacity=".28"/><path d="M68 42h16M78 36l6 6-6 6"/><circle cx="96" cy="26" r="7" fill="currentColor" fill-opacity=".18"/><circle cx="96" cy="58" r="7" fill="currentColor" fill-opacity=".18"/>')
    },
    '12-23': {
      tone: 'rose', icon: ICONS.radiation,
      art: ar('<circle cx="60" cy="42" r="6" fill="currentColor"/><path d="M60 12a30 30 0 0 1 26 15L72 35a14 14 0 0 0-12-7V12z" fill="currentColor" fill-opacity=".16"/><path d="M60 72a30 30 0 0 1-26-15l14-8a14 14 0 0 0 12 7v16z" fill="currentColor" fill-opacity=".16"/><path d="M30 42a30 30 0 0 1 4-15l14 8a14 14 0 0 0-2 7H30z" fill="currentColor" fill-opacity=".16"/>')
    },
    '12-24': {
      tone: 'teal', icon: ICONS.cooling,
      art: ar('<path d="M28 70l10-42h24l10 42H28z" fill="currentColor" fill-opacity=".14"/><path d="M40 20c0-6 10-8 10-12M54 20c0-6 10-8 10-12"/><path d="M78 70V40h20v30" fill="currentColor" fill-opacity=".08"/>')
    },
    '12-25': {
      tone: 'slate', icon: ICONS.chart,
      art: ar('<path d="M18 70h86M18 70V14"/><path d="M22 18c10 30 28 42 74 48" stroke-width="2.2"/><path d="M42 46v24M62 56v14M82 62v8" stroke-dasharray="3 3"/>')
    },

    // ================= KHTN 6-9 (15 bài) =================
    'khtn-01': {
      tone: 'emerald', icon: ICONS.fma,
      art: ar('<rect x="26" y="34" width="32" height="26" rx="4" fill="currentColor" fill-opacity=".15"/><path d="M58 47h42M92 41l8 6-8 6"/><path d="M14 66h92" stroke-dasharray="3 3"/>')
    },
    'khtn-02': {
      tone: 'amber', icon: ICONS.bolt,
      art: ar('<circle cx="32" cy="42" r="14" fill="currentColor" fill-opacity=".14"/><path d="M50 42h18M62 37l6 5-6 5"/><polygon points="88 18 74 42 84 42 80 66 98 38 86 38 88 18" fill="currentColor" fill-opacity=".2"/>')
    },
    'khtn-03': {
      tone: 'emerald', icon: ICONS.wind,
      art: ar('<path d="M42 72V36"/><circle cx="42" cy="34" r="3" fill="currentColor"/><path d="M42 34L32 14M42 34l22-8M42 34l-14 20" stroke-width="2.4"/><circle cx="88" cy="24" r="9" fill="currentColor" fill-opacity=".18"/><path d="M74 68h32l-4-14H78l-4 14z"/>')
    },
    'khtn-04': {
      tone: 'cyan', icon: ICONS.mirror,
      art: ar('<path d="M84 14v56" stroke-width="3"/><path d="M84 20l10-6M84 36l10-6M84 52l10-6M84 68l10-6" opacity=".6"/><path d="M22 18l62 24-62 24" stroke-width="2"/><path d="M22 42h62" stroke-dasharray="3 3"/>')
    },
    'khtn-05': {
      tone: 'sky', icon: ICONS.piston,
      art: ar('<path d="M20 26h20v36h40V26h20v46H20V26z" fill="currentColor" fill-opacity=".12"/><path d="M20 34h20M80 42h20" stroke-width="3"/><path d="M30 12v18M90 36V18"/>')
    },
    'khtn-06': {
      tone: 'cyan', icon: ICONS.beaker,
      art: ar('<path d="M26 26h68v38a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8V26z" fill="currentColor" fill-opacity=".08"/><path d="M26 38c14-4 28 4 68 0" fill="currentColor" fill-opacity=".18"/><rect x="46" y="34" width="28" height="22" rx="4" fill="currentColor" fill-opacity=".22"/><path d="M60 56V20M55 25l5-5 5 5"/>')
    },
    'khtn-07': {
      tone: 'amber', icon: ICONS.crown,
      art: ar('<path d="M28 58l8-28 24 18 24-18 8 28H28z" fill="currentColor" fill-opacity=".2"/><path d="M28 66h64"/><circle cx="36" cy="24" r="3" fill="currentColor"/><circle cx="60" cy="18" r="3" fill="currentColor"/><circle cx="84" cy="24" r="3" fill="currentColor"/>')
    },
    'khtn-08': {
      tone: 'sky', icon: ICONS.ship,
      art: ar('<path d="M18 50l10 14h64l10-14H18z" fill="currentColor" fill-opacity=".2"/><path d="M32 50V32h56v18"/><path d="M46 32V20h28v12"/><path d="M12 66c12-4 24 4 36 0s24 4 36 0 16 2 24 0" stroke-width="2"/>')
    },
    'khtn-09': {
      tone: 'cyan', icon: ICONS.refract,
      art: ar('<path d="M14 42h92" stroke-dasharray="4 3"/><path d="M60 12v60" stroke-dasharray="2 3" opacity=".6"/><path d="M28 14l32 28 18 32" stroke-width="2.3"/><path d="M14 42h92v34H14z" fill="currentColor" fill-opacity=".07" stroke="none"/>')
    },
    'khtn-10': {
      tone: 'indigo', icon: ICONS.fiber,
      art: ar('<path d="M12 52c22 0 28-24 48-24s26 24 48 24" stroke-width="14" stroke-opacity=".14"/><path d="M12 50l18-16 18 14 20-16 20 16 20-10" stroke-width="2"/>')
    },
    'khtn-11': {
      tone: 'violet', icon: ICONS.prism,
      art: ar('<polygon points="60,14 96,68 24,68" fill="currentColor" fill-opacity=".12"/><path d="M12 48l30-8" stroke-width="2.2"/><path d="M78 36l30-10M82 44l28-4M86 52l24 2" stroke-width="1.8"/>')
    },
    'khtn-12': {
      tone: 'cyan', icon: ICONS.lens,
      art: ar('<path d="M60 12c14 14 14 46 0 60-14-14-14-46 0-60z" fill="currentColor" fill-opacity=".14"/><path d="M14 42h92" stroke-dasharray="3 3"/><path d="M14 28h46l36 14M14 56h46l36-14"/>')
    },
    'khtn-13': {
      tone: 'teal', icon: ICONS.caliper,
      art: ar('<path d="M14 66h92"/><path d="M22 66V30M22 30l4-6 4 6"/><path d="M56 18c10 12 10 34 0 46-10-12-10-34 0-46z" fill="currentColor" fill-opacity=".14"/><rect x="86" y="24" width="6" height="42" fill="currentColor" fill-opacity=".24"/><path d="M22 30h34l30 22" stroke-dasharray="3 2"/>')
    },
    'khtn-14': {
      tone: 'amber', icon: ICONS.magnifier,
      art: ar('<circle cx="52" cy="36" r="22" fill="currentColor" fill-opacity=".12"/><path d="M68 52l26 22" stroke-width="5"/><path d="M40 36c6-8 14-8 24 0" opacity=".6"/>')
    },
    'khtn-15': {
      tone: 'amber', icon: ICONS.resistor,
      art: ar('<path d="M14 28h18l6-10 8 20 8-20 8 20 6-10h32" stroke-width="2"/><path d="M14 60c12-16 24 16 36 0s24 16 36 0 14 8 20 0" stroke-width="2" stroke-dasharray="4 3"/>')
    },

    // ================= CHUYÊN ĐỀ (9 bài) =================
    'cd-10-01': {
      tone: 'indigo', icon: ICONS.moon,
      art: ar('<circle cx="56" cy="42" r="20" fill="currentColor" fill-opacity=".16"/><ellipse cx="56" cy="42" rx="44" ry="16" transform="rotate(-14 56 42)" stroke-dasharray="4 3"/><circle cx="96" cy="32" r="7" fill="currentColor" fill-opacity=".35"/>')
    },
    'cd-10-02': {
      tone: 'emerald', icon: ICONS.sun,
      art: ar('<circle cx="60" cy="24" r="10" fill="currentColor" fill-opacity=".22"/><path d="M60 6v6M42 24h-6M84 24h-6M48 12l4 4M72 12l-4 4"/><path d="M22 68l10-20h56l10 20H22z" fill="currentColor" fill-opacity=".12"/><path d="M44 48v20M60 48v20M76 48v20M28 58h64"/>')
    },
    'cd-11-01': {
      tone: 'indigo', icon: ICONS.satellite,
      art: ar('<circle cx="48" cy="46" r="18" fill="currentColor" fill-opacity=".16"/><ellipse cx="56" cy="42" rx="44" ry="20" transform="rotate(-22 56 42)" stroke-dasharray="4 3"/><rect x="82" y="18" width="12" height="10" rx="2" fill="currentColor" fill-opacity=".3"/><path d="M74 20l8 2M94 24l8 2"/>')
    },
    'cd-11-02': {
      tone: 'teal', icon: ICONS.radio,
      art: ar('<path d="M28 70l10-34 10 34M31 54h14"/><circle cx="38" cy="28" r="4" fill="currentColor"/><path d="M52 18a20 20 0 0 1 0 26M64 12a30 30 0 0 1 0 38M76 6a40 40 0 0 1 0 50"/>')
    },
    'cd-12-01': {
      tone: 'violet', icon: ICONS.sine,
      art: ar('<path d="M12 42h96" stroke-dasharray="3 3"/><path d="M14 42c12-30 24-30 36 0s24 30 36 0 16-24 20-16" stroke-width="2.4"/><path d="M32 18v24M68 66V42" stroke-dasharray="2 2"/>')
    },
    'cd-12-02': {
      tone: 'purple', icon: ICONS.capacitor,
      art: ar('<path d="M12 42h14l4-10 6 20 6-20 6 20 4-10h12M64 26v32M76 26v32M76 42h12c0-8 6-8 6 0s6 8 6 0h10"/>')
    },
    'cd-12-03': {
      tone: 'amber', icon: ICONS.diode,
      art: ar('<rect x="18" y="20" width="18" height="44" rx="3" fill="currentColor" fill-opacity=".12"/><rect x="44" y="20" width="18" height="44" rx="3" fill="currentColor" fill-opacity=".12"/><polygon points="78,30 96,42 78,54" fill="currentColor" fill-opacity=".22"/><path d="M96 30v24M62 42h16M96 42h12"/>')
    },
    'cd-12-04': {
      tone: 'sky', icon: ICONS.sun,
      art: ar('<path d="M20 64h80" stroke-width="3"/><path d="M26 16l28 42M46 16l28 42" stroke-dasharray="4 3"/><circle cx="72" cy="40" r="5" fill="currentColor"/><path d="M76 36l22-18M90 18h8v8"/>')
    },
    'cd-12-05': {
      tone: 'violet', icon: ICONS.atom,
      art: ar('<circle cx="48" cy="42" r="5" fill="currentColor"/><circle cx="48" cy="42" r="14"/><circle cx="48" cy="42" r="24"/><circle cx="48" cy="42" r="34" stroke-dasharray="3 3"/><path d="M90 18v48M98 18v48M106 18v48" stroke-width="2.4"/>')
    },

    // ================= ĐẠI HỌC (13 bài) =================
    'dh-01': {
      tone: 'indigo', icon: ICONS.orbit,
      art: ar('<ellipse cx="60" cy="42" rx="44" ry="26"/><circle cx="40" cy="42" r="8" fill="currentColor" fill-opacity=".26"/><path d="M40 42L88 22A44 26 0 0 1 98 46Z" fill="currentColor" fill-opacity=".14"/><circle cx="88" cy="22" r="4" fill="currentColor"/>')
    },
    'dh-02': {
      tone: 'cyan', icon: ICONS.wing,
      art: ar('<path d="M12 24h32c14 0 18 10 32 10h32M12 60h32c14 0 18-10 32-10h32" stroke-width="2.2"/><path d="M18 42h84" stroke-dasharray="5 3"/><path d="M26 36v12M78 39v6"/>')
    },
    'dh-03': {
      tone: 'violet', icon: ICONS.pendulum,
      art: ar('<path d="M42 12h36"/><path d="M60 12c-16 14-20 42 4 56 22-8 22-38-4-56z" fill="currentColor" fill-opacity=".14"/><circle cx="60" cy="18" r="3" fill="currentColor"/><circle cx="64" cy="48" r="4" fill="currentColor"/>')
    },
    'dh-04': {
      tone: 'amber', icon: ICONS.weight,
      art: ar('<path d="M16 70h88"/><circle cx="60" cy="48" r="20" fill="currentColor" fill-opacity=".14"/><circle cx="60" cy="24" r="10" fill="currentColor" fill-opacity=".12"/><circle cx="60" cy="58" r="4" fill="currentColor"/>')
    },
    'dh-05': {
      tone: 'rose', icon: ICONS.boyle,
      art: ar('<path d="M18 70h86M18 70V14"/><path d="M32 22c14 10 30 14 52 14l8 22c-16-4-34-8-52-18L32 22z" fill="currentColor" fill-opacity=".14"/>')
    },
    'dh-06': {
      tone: 'orange', icon: ICONS.flame,
      art: ar('<path d="M18 70h86M18 70V14"/><path d="M28 16c6 30 18 44 68 48" stroke-width="2.4"/><path d="M28 24c10 20 26 30 68 34" stroke-dasharray="4 3" opacity=".6"/>')
    },
    'dh-07': {
      tone: 'sky', icon: ICONS.speaker,
      art: ar('<circle cx="70" cy="42" r="10"/><circle cx="60" cy="42" r="20"/><circle cx="48" cy="42" r="30"/><circle cx="74" cy="42" r="3.5" fill="currentColor"/><path d="M78 42h24M94 37l8 5-8 5"/>')
    },
    'dh-08': {
      tone: 'violet', icon: ICONS.wave,
      art: ar('<path d="M12 42c16-24 32-24 48 0s32 24 48 0" stroke-dasharray="4 3"/><path d="M12 42c4-14 8 14 12 0s8 14 12 0 8 14 12 0 8 14 12 0 8 14 12 0 8 14 12 0 8 14 12 0 8 14 12 0" stroke-width="1.8"/>')
    },
    'dh-09': {
      tone: 'cyan', icon: ICONS.interfere,
      art: ar('<path d="M36 12v22M36 50v22" stroke-width="3"/><path d="M12 42h24" stroke-width="2"/><path d="M36 42l56-26M36 42l56 26" stroke-dasharray="3 3"/><path d="M92 14v56"/><path d="M92 42c-16-8-16-20 0-24M92 42c-16 8-16 20 0 24" stroke-width="2"/>')
    },
    'dh-10': {
      tone: 'indigo', icon: ICONS.lens,
      art: ar('<circle cx="40" cy="42" r="22" fill="currentColor" fill-opacity=".1"/><path d="M40 24v36M26 32v20M54 32v20"/><circle cx="80" cy="42" r="22" fill="currentColor" fill-opacity=".1"/><path d="M62 42h36M68 28h24M68 56h24"/>')
    },
    'dh-11': {
      tone: 'purple', icon: ICONS.capacitor,
      art: ar('<path d="M24 22h72v40H24V22z" fill="currentColor" fill-opacity=".06"/><path d="M52 12v20M68 12v20"/><path d="M44 62c0-10 8-10 8 0s8-10 8 0 8-10 8 0 8-10 8 0" stroke-width="2.2"/>')
    },
    'dh-12': {
      tone: 'emerald', icon: ICONS.diode,
      art: ar('<rect x="24" y="24" width="36" height="36" rx="4" fill="currentColor" fill-opacity=".14"/><rect x="60" y="24" width="36" height="36" rx="4" fill="currentColor" fill-opacity=".06"/><polygon points="50,32 72,42 50,52" fill="currentColor" fill-opacity=".28"/><path d="M72 32v20M12 42h12M96 42h12"/>')
    },
    'dh-13': {
      tone: 'teal', icon: ICONS.crystal,
      art: ar('<circle cx="30" cy="52" r="3.5" fill="currentColor"/><circle cx="50" cy="52" r="3.5" fill="currentColor"/><circle cx="70" cy="52" r="3.5" fill="currentColor"/><circle cx="90" cy="52" r="3.5" fill="currentColor"/><circle cx="30" cy="68" r="3.5" fill="currentColor"/><circle cx="50" cy="68" r="3.5" fill="currentColor"/><circle cx="70" cy="68" r="3.5" fill="currentColor"/><circle cx="90" cy="68" r="3.5" fill="currentColor"/><path d="M20 20l40 32 40-32" stroke-width="2"/><path d="M36 16l34 52 34-52" stroke-dasharray="4 3"/>')
    }
  };

  window.PhysicsSpaceLessonVisuals = {
    get(lessonId) {
      return (lessonId && LESSONS[lessonId]) || null;
    },
    has(lessonId) {
      return !!(lessonId && LESSONS[lessonId]);
    },
    count() {
      return Object.keys(LESSONS).length;
    }
  };
})();
