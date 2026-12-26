/* =========================================================
   js/app.js — Bộ máy điều phối trung tâm, thanh thời gian (Timeline) & Canvas
   ========================================================= */
(() => {
  'use strict';

  const bundles = window.PhysicsSimCatalog.groups;
  const _EXP_SIMS = bundles.experimental;
  const _PROMOTED_EXP = _EXP_SIMS.filter(s => !s.experimental);
  const _STAGING_EXP = _EXP_SIMS.filter(s => s.experimental);
  const _GRADE_ORDER = ['KHTN', '10', '11', '12', 'CD', 'DH'];
  const _MAIN_SIMS = [
    ...bundles.foundations,
    ...bundles.mechanics,
    ...bundles.waves_electro,
    ...bundles.thermo_modern,
    ...bundles.special_topics,
    ...bundles.advanced
  ];
  const SIMS = [];
  _GRADE_ORDER.forEach(g => {
    SIMS.push(..._MAIN_SIMS.filter(s => s.grade === g));
    SIMS.push(..._PROMOTED_EXP.filter(s => s.grade === g));
  });
  SIMS.push(..._MAIN_SIMS.filter(s => !_GRADE_ORDER.includes(s.grade)));
  SIMS.push(..._PROMOTED_EXP.filter(s => !_GRADE_ORDER.includes(s.grade)));
  SIMS.push(..._STAGING_EXP);
  // Biến dùng chung toàn trang cho tổng số bài mô phỏng
  window.SIM_TOTAL = SIMS.length;

  const canvas = $('simCanvas');
  const ctx = canvas.getContext('2d');
  const canvasBox = $('canvasBox');
  const panelEl = $('controlPanel');
  const statusEl = $('statusText');
  const simListEl = $('simList');
  const searchInput = $('searchInput');
  const tlSlider = $('tlSlider');
  const tlTimeBadge = $('tlTimeBadge');
  const tlPlayBtn = $('tlPlayBtn');
  const tlSpeedSel = $('tlSpeed');
  const api = createPanelAPI(panelEl, statusEl);

  let TL_MAX = 60; // độ dài thanh thời gian mặc định theo từng bài (giây)
  let freeTime = false;
  try { window.SHOW_VEC_DECOMP = localStorage.getItem('vl_thpt_vec_decomp') === '1'; } catch (_) { window.SHOW_VEC_DECOMP = false; }
  let activeGrade = (window.__PLAB_I18N__?.getGroupMode?.() === 'topic') ? 'all' : '12';
  try { const _sg = localStorage.getItem('vl_thpt_grade'); if (_sg) activeGrade = _sg; } catch (_) {}
  let activeCat = 'all';
  let activeTopicCluster = 'all';
  window.__getTopicClusterFilter__ = () => activeTopicCluster;
  window.__setTopicClusterFilter__ = (key) => {
    activeTopicCluster = key || 'all';
    if (typeof refreshAllLists === 'function') refreshAllLists();
  };
  function simCategory(s) {
    const id = s.id || '';
    if (['lens','refraction','reflection','prism','magnifier','fiber','focal_lab','interference','photoelectric'].includes(id)) return 'quang';
    if (['heating','gas','piston_eq','thermo_scales','thermal_motion','maxwell_speed','hot_air_balloon','carnot','adiabatic'].includes(id)) return 'nhiet';
    if (['rutherford','decay','fission','binding_energy','isotopes'].includes(id)) return 'hatnhan';
    if (['earth_moon','satellite','bohr','em_wave'].includes(id)) return 'hiendai';
    if (['ohm','ac_effects','efield','capacitor','dc_circuit','coulomb','vi_curve','charge_in_e','emf_internal','electrolysis','bfield','faraday','ac_gen','lorentz_wire','transformer','flux','rlc','lc_oscillation'].includes(id)) return 'dien';
    return 'co';
  }
  let activeKind = 'all';
  try {
    const savedKind = localStorage.getItem('vl_thpt_kind');
    if (savedKind === 'concept' || savedKind === 'classic' || savedKind === 'exp' || savedKind === 'all') activeKind = savedKind;
  } catch (_) {}
  const CLASSIC_IDS = new Set([
    'atwood',
    'two_body_incline',
    'banked_turn',
    'pendulum_grav',
    'bar_rollers',
    'disk_monkey',
    'roly_poly',
    'physical_pendulum',
    'carnot',
    'ship_buoyancy',
    'hydraulic_car',
    'archimedes_crown',
    'hot_air_balloon'
  ]);
  function simKind(s) {
    if (s && s.experimental) return 'exp';
    return CLASSIC_IDS.has(s.id) ? 'classic' : 'concept';
  }
  function syncKindCounts() {
    const kp = $('kindPills');
    if (!kp) return;
    const main = SIMS.filter(s => !s.experimental);
    const expCount = SIMS.filter(s => s.experimental).length;
    const classicCount = main.filter(s => CLASSIC_IDS.has(s.id)).length;
    const conceptCount = main.length - classicCount;
    const counts = { all: SIMS.length, concept: conceptCount, classic: classicCount, exp: expCount };
    kp.querySelectorAll('.cat-pill').forEach(btn => {
      const k = btn.dataset.kind;
      if (!Object.prototype.hasOwnProperty.call(counts, k)) return;
      const base = String(btn.textContent || '').replace(/\s*\(\d+\)\s*$/, '').trim();
      if (base) btn.textContent = `${base} (${counts[k]})`;
    });
  }
  let activeSimIdx = 0;
  let simulationRequest = 0;
  let activeInstance = null;
  let simulationFrame = 0;
  let playing = true;
  let autoReplay = true;
  let simTime = 0;
  let speed = 1;
  let cssW = 600, cssH = 400, viewScale = 1;
  let uz = 1, px = 0, py = 0, curDpr = 1, curRW = 600, curRH = 400, pinching = false, _lastInst = null;
  let lastTime = performance.now();

  function syncPlayUI() {
    const _i18n = window.__PLAB_I18N__;
    const _tr = (k, fb) => (_i18n && _i18n.t && _i18n.t(k) !== k) ? _i18n.t(k) : fb;
    $('playBtn').textContent = playing ? _tr('topbar.pause', __t('s.190f5927')) : _tr('topbar.play', __t('s.caaa440e'));
    $('playBtn').classList.toggle('paused', !playing);
    if (window.IconKit) tlPlayBtn.innerHTML = window.IconKit.svg(playing ? 'pause' : 'play', { size: 15 });
    else tlPlayBtn.textContent = playing ? '||' : '>';
    tlPlayBtn.classList.toggle('paused', !playing);
  }

  function syncTimelineUI() {
    const clamped = freeTime ? Math.min(simTime, TL_MAX) : clamp(simTime, 0, TL_MAX);
    tlSlider.value = clamped;
    tlTimeBadge.textContent = `t = ${fmt(simTime, 1)} s`;
  }

  function seekTo(targetT) {
    if (!activeInstance) return;
    targetT = clamp(targetT, 0, TL_MAX);
    playing = false;
    syncPlayUI();
    activeInstance.reset?.();
    const step = 0.025;
    let elapsed = 0;
    while (elapsed + step <= targetT) {
      activeInstance.update?.(step, cssW, cssH);
      elapsed += step;
    }
    const rem = targetT - elapsed;
    if (rem > 0.0005) activeInstance.update?.(rem, cssW, cssH);
    simTime = targetT;
    syncTimelineUI();
  }

  function resizeCanvas() {
    const r = canvasBox.getBoundingClientRect();
    const realW = Math.max(200, Math.floor(r.width));
    const realH = Math.max(160, Math.floor(r.height));
    const MIN_LOGICAL_W = 620; // thiết kế mô phỏng cho khung rộng: màn hẹp sẽ thu nhỏ thay vì bị cắt
    viewScale = realW < MIN_LOGICAL_W ? realW / MIN_LOGICAL_W : 1;
    cssW = Math.round(realW / viewScale);
    cssH = Math.round(realH / viewScale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(realW * dpr);
    canvas.height = Math.round(realH * dpr);
    curDpr = dpr; curRW = realW; curRH = realH;
    clampView(); applyView();
  }
  function clampView() {
    uz = Math.max(1, Math.min(4, uz));
    px = Math.min(0, Math.max(curRW * (1 - uz), px));
    py = Math.min(0, Math.max(curRH * (1 - uz), py));
  }
  function applyView() {
    const sc = curDpr * viewScale * uz;
    ctx.setTransform(sc, 0, 0, sc, curDpr * px, curDpr * py);
  }
  function updateZoomBadge() {
    const b = document.getElementById('zoomResetBtn');
    if (!b) return;
    b.style.display = uz > 1.02 ? 'block' : 'none';
    const pct = Math.round(uz * 100) + __t('s.41c77d14');
    b.innerHTML = window.IconKit ? (window.IconKit.svg('search', { size: 13 }) + ' ' + pct) : pct;
  }
  new ResizeObserver(resizeCanvas).observe(canvasBox);
  window.addEventListener('resize', resizeCanvas);

  const introView = $('introView');
  const timelineBar = $('timelineBar');
  let showingIntro = true;


  const GRADE_ICON_SVG = {
    KHTN: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6m-5 0v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7 15h10"/></svg>',
    '10': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c4-8 10-8 18-2"/><circle cx="17" cy="9" r="2.2" fill="currentColor"/><path d="M3 19h18"/></svg>',
    '11': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2.5-6 5.5-6 8 0s5.5 6 8 0c1-2.4 2-3 4-3"/></svg>',
    '12': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/></svg>',
    CD: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 9 22 9.5 16.8 14 18.5 21 12 17.2 5.5 21 7.2 14 2 9.5 9 9"/></svg>',
    DH: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/></svg>',
  };

  const SIM_ICON_ART = {
    intro: '<circle cx="12" cy="12" r="2.4" fill="#34d399"/><ellipse cx="12" cy="12" rx="9.2" ry="3.8" stroke="#6ee7b7" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="9.2" ry="3.8" stroke="#38bdf8" stroke-width="1.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.2" ry="3.8" stroke="#a78bfa" stroke-width="1.8" transform="rotate(-60 12 12)"/>',

    // KHTN (1-13)
    lens: '<path d="M12 3c3.2 4 3.2 14 0 18-3.2-4-3.2-14 0-18z" fill="#38bdf8" fill-opacity=".35" stroke="#38bdf8" stroke-width="1.7"/><path d="M2 8h9l9 5M2 16h9l9-5" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/><line x1="2" y1="12" x2="22" y2="12" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.2"/>',
    refraction: '<rect x="2" y="12" width="20" height="9" rx="1" fill="#0ea5e9" fill-opacity=".3"/><line x1="2" y1="12" x2="22" y2="12" stroke="#38bdf8" stroke-width="1.6"/><line x1="12" y1="3" x2="12" y2="21" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.2"/><path d="M5 4l7 8 4 8" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    pull_angle: '<line x1="2" y1="19" x2="22" y2="19" stroke="#94a3b8" stroke-width="1.8"/><rect x="4" y="11" width="9" height="8" rx="1.5" fill="#14b8a6" fill-opacity=".4" stroke="#2dd4bf" stroke-width="1.7"/><path d="M13 13l7-5M17 7.8l3 .2-.8 2.9" stroke="#fbbf24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 13h5" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.2"/>',
    archimedes: '<path d="M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#0ea5e9" fill-opacity=".28" stroke="#38bdf8" stroke-width="1.6"/><path d="M5 10c2-1.5 4-1.5 6 0s4 1.5 8 0" stroke="#7dd3fc" stroke-width="1.6"/><rect x="8" y="8" width="8" height="7" rx="1.5" fill="#fb923c" stroke="#fed7aa" stroke-width="1.3"/><path d="M12 17v-5M9.5 14l2.5-2.5L14.5 14" stroke="#34d399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    reflection: '<line x1="2" y1="18" x2="22" y2="18" stroke="#38bdf8" stroke-width="2.4"/><line x1="12" y1="4" x2="12" y2="18" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.2"/><path d="M4 6l8 12 8-12" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    prism: '<polygon points="12,3 20,19 4,19" fill="#e0f2fe" fill-opacity=".22" stroke="#7dd3fc" stroke-width="1.8" stroke-linejoin="round"/><line x1="1.5" y1="13" x2="8.2" y2="11.6" stroke="#fff" stroke-width="2"/><path d="M15.6 11l6.8-2" stroke="#f43f5e" stroke-width="1.6"/><path d="M16.1 12.6l6.4-.4" stroke="#facc15" stroke-width="1.6"/><path d="M16.7 14.3l5.7 1.4" stroke="#34d399" stroke-width="1.6"/><path d="M17.2 15.8l5 3" stroke="#60a5fa" stroke-width="1.6"/>',
    ohm: '<path d="M2 12h4l1.5-4 2.5 8 2.5-8 2.5 8 1.5-4H22" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="9.5" stroke="#38bdf8" stroke-opacity=".35" stroke-width="1.4"/>',
    renewables: '<circle cx="6.5" cy="6.5" r="3" fill="#fde047"/><path d="M15 20V11" stroke="#cbd5e1" stroke-width="1.8"/><path d="M15 11l-4-3M15 11l5-1M15 11l-1 5" stroke="#34d399" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="11" r="1.4" fill="#fff"/><path d="M3 19c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" stroke="#38bdf8" stroke-width="1.7" stroke-linecap="round"/>',
    magnifier: '<circle cx="10.5" cy="10.5" r="6" fill="#38bdf8" fill-opacity=".22" stroke="#7dd3fc" stroke-width="2"/><line x1="15.2" y1="15.2" x2="20.5" y2="20.5" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/><path d="M8.5 11.5h4M10.5 9.5v4" stroke="#fde047" stroke-width="1.5" stroke-linecap="round"/>',
    fiber: '<rect x="2" y="7" width="20" height="10" rx="5" fill="#0ea5e9" fill-opacity=".2" stroke="#38bdf8" stroke-width="1.6"/><path d="M3 12l4-3.5 5 7 5-7 4 3.5" stroke="#fde047" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    ac_effects: '<circle cx="12" cy="10" r="5" fill="#fde047" fill-opacity=".3" stroke="#facc15" stroke-width="1.8"/><path d="M9.5 15h5M10 18h4" stroke="#cbd5e1" stroke-width="1.7" stroke-linecap="round"/><path d="M4 20c2-3 4 3 6 0s4 3 6 0 4 3 4 0" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round"/>',
    focal_lab: '<path d="M12 4c2.8 3.6 2.8 12.4 0 16-2.8-3.6-2.8-12.4 0-16z" fill="#2dd4bf" fill-opacity=".3" stroke="#2dd4bf" stroke-width="1.6"/><path d="M4 7v10M4 7h4M4 12h3M4 17h4" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/><path d="M20 9v6M17 9h3M18 12h2M17 15h3" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round"/>',
    energy_cycle: '<circle cx="12" cy="12" r="7.5" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="10 4"/><circle cx="12" cy="12" r="3" fill="#fde047"/><path d="M12 2.5l2.2 2.2-2.2 2.2M12 21.5l-2.2-2.2 2.2-2.2" stroke="#34d399" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    hydraulic_car: '<path d="M5 10v8h14v-6" fill="none" stroke="#38bdf8" stroke-width="2"/><line x1="3" y1="10" x2="7" y2="10" stroke="#fbbf24" stroke-width="2"/><rect x="13" y="8" width="7" height="3.5" rx="1" fill="#fb7185"/><circle cx="15" cy="12" r="1" fill="#e2e8f0"/><circle cx="18.5" cy="12" r="1" fill="#e2e8f0"/>',
    ship_buoyancy: '<path d="M3 16c2 1.6 4 1.6 6 0s4-1.6 6 0 4 1.6 6 0" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M4.5 11.5h15l-2 4h-11l-2-4z" fill="#475569" stroke="#94a3b8" stroke-width="1.3"/><rect x="8.5" y="7.5" width="7" height="4" rx="1" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/><rect x="12.5" y="4.5" width="2.5" height="3" fill="#ef4444"/>',

    // Grade 10 (14-32)
    graphs: '<path d="M3 20h18M4 20V4" stroke="#94a3b8" stroke-width="1.6"/><path d="M5 17c4-2 8-8 14-12" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><path d="M5 12h14" stroke="#fbbf24" stroke-dasharray="3 2" stroke-width="1.6"/>',
    projectile: '<path d="M3 19Q11 2 20 18" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 2"/><circle cx="12" cy="8.5" r="2.6" fill="#fbbf24"/><line x1="2" y1="19" x2="22" y2="19" stroke="#94a3b8" stroke-width="1.6"/>',
    incline: '<polygon points="3,19 21,19 21,7" fill="#334155" fill-opacity=".6" stroke="#94a3b8" stroke-width="1.6"/><rect x="10.2" y="7.2" width="6.2" height="5" rx="1" transform="rotate(-33 13 10)" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/><path d="M13 11v6" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round"/>',
    drag: '<circle cx="12" cy="14" r="3.6" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/><path d="M12 10V4M9.5 6.5L12 4l2.5 2.5" stroke="#34d399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 17.6V22" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round"/>',
    lever: '<polygon points="12,13 9,20 15,20" fill="#fbbf24"/><line x1="3" y1="13" x2="21" y2="9.5" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/><rect x="3" y="8" width="4.5" height="4.5" rx="1" fill="#38bdf8"/><rect x="17" y="4" width="4" height="4.8" rx="1" fill="#fb7185"/>',
    energy: '<path d="M3 19h18" stroke="#94a3b8" stroke-width="1.5"/><rect x="4" y="6" width="4.2" height="13" rx="1" fill="#38bdf8"/><rect x="9.9" y="10" width="4.2" height="9" rx="1" fill="#fbbf24"/><rect x="15.8" y="6" width="4.2" height="13" rx="1" fill="#34d399"/>',
    collision: '<rect x="2" y="15.5" width="20" height="4" rx="1" fill="#475569"/><rect x="3" y="9.5" width="7.2" height="5" rx="1.4" fill="#3b82f6" stroke="#bae6fd" stroke-width="1"/><rect x="13.8" y="9.5" width="7.2" height="5" rx="1.4" fill="#f97316" stroke="#fed7aa" stroke-width="1"/><path d="M12 6v2M10 8l1.2 1.2M14 8l-1.2 1.2" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>',
    circular: '<circle cx="12" cy="12" r="7.5" stroke="#38bdf8" stroke-dasharray="3 2" stroke-width="1.6"/><circle cx="12" cy="12" r="1.8" fill="#cbd5e1"/><circle cx="19.5" cy="12" r="2.6" fill="#fbbf24"/><path d="M19.5 9.5V4M17.5 6l2-2 2 2" stroke="#34d399" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    hooke: '<line x1="7" y1="3" x2="17" y2="3" stroke="#cbd5e1" stroke-width="2.2"/><path d="M12 3v2l-3 1.8 6 2-6 2 6 2-3 1.8V16" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round"/><rect x="8.5" y="16" width="7" height="5" rx="1.2" fill="#fb923c" stroke="#fed7aa" stroke-width="1"/>',
    force_comp: '<path d="M4 19L19 6" stroke="#34d399" stroke-width="2.2" stroke-linecap="round"/><path d="M4 19h11M4 19V9" stroke="#38bdf8" stroke-width="1.9" stroke-linecap="round"/><path d="M15 19l4-13M4 9l15-3" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.2"/><circle cx="4" cy="19" r="2" fill="#fde047"/>',
    impulse: '<circle cx="7" cy="12" r="4" fill="#38bdf8"/><path d="M11.5 12h9M17.5 8.5L21 12l-3.5 3.5" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 5v14" stroke="#f43f5e" stroke-dasharray="2 2" stroke-width="1.4"/>',
    collision_2d: '<circle cx="7" cy="14" r="2.8" fill="#38bdf8"/><circle cx="15" cy="9" r="2.8" fill="#fb923c"/><path d="M7 14l4.5-2.5M15 9l5-3M11.5 11.5L18 18" stroke="#fde047" stroke-width="1.7" stroke-linecap="round"/>',
    pressure: '<path d="M5 3h14v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#0ea5e9" fill-opacity=".35" stroke="#38bdf8" stroke-width="1.6"/><path d="M19 8l3 1M19 13l3.5 2M19 17.5l3 2.5" stroke="#7dd3fc" stroke-width="1.7" stroke-linecap="round"/>',
    freefall_tube: '<rect x="7" y="3" width="10" height="18" rx="3" fill="#e0f2fe" fill-opacity=".14" stroke="#7dd3fc" stroke-width="1.6"/><circle cx="10.2" cy="11" r="2" fill="#fb923c"/><path d="M14 9.5c1.5 0 2 1.2 1.4 2.5s-2 1.5-2.4.3" stroke="#f8fafc" stroke-width="1.5" stroke-linecap="round"/><path d="M12 15v4" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/>',
    newton1: '<path d="M2 8l6 10h8l6-10" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="16" r="2.6" fill="#38bdf8"/>',
    banked_turn: '<path d="M3 18L21 9" stroke="#64748b" stroke-width="3" stroke-linecap="round"/><rect x="9.2" y="8" width="6.5" height="4.5" rx="1.2" transform="rotate(-26 12 10)" fill="#f97316"/><path d="M12 12l-4-2" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/>',
    distance_disp: '<path d="M4 17Q8 4 12 12T20 8" stroke="#38bdf8" stroke-width="2" fill="none"/><path d="M4 17L20 8" stroke="#fbbf24" stroke-dasharray="3 2" stroke-width="1.8"/><circle cx="4" cy="17" r="2" fill="#34d399"/><circle cx="20" cy="8" r="2" fill="#f43f5e"/>',
    power_winch: '<circle cx="12" cy="5.5" r="2.6" stroke="#cbd5e1" stroke-width="1.6"/><line x1="9.5" y1="6.5" x2="7.5" y2="14" stroke="#94a3b8" stroke-width="1.5"/><line x1="14.5" y1="6.5" x2="16.5" y2="11" stroke="#94a3b8" stroke-width="1.5"/><rect x="5" y="14" width="5" height="5" rx="1" fill="#38bdf8"/><rect x="14" y="11" width="5" height="5" rx="1" fill="#fb923c"/>',
    elastic_stress: '<line x1="4" y1="12" x2="8" y2="12" stroke="#cbd5e1" stroke-width="2"/><rect x="8" y="8.5" width="8" height="7" rx="1.5" fill="#38bdf8" fill-opacity=".35" stroke="#38bdf8" stroke-width="1.7"/><path d="M16 12h5M18.5 9.5L21 12l-2.5 2.5M5 9.5L2.5 12 5 14.5" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    two_body_incline: '<polygon points="3,19 15,6 15,19" fill="#38bdf8" fill-opacity=".18" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="15.8" cy="5.5" r="2.1" fill="#fbbf24"/><rect x="6.5" y="10.2" width="5" height="3.6" rx=".7" transform="rotate(-47 9 12)" fill="#38bdf8"/><rect x="15.5" y="11" width="4.4" height="4.4" rx=".8" fill="#fb7185"/><path d="M10.5 10.5L15 5.2M17.7 6v5" stroke="#e2e8f0" stroke-width="1.3"/>',

    // Grade 11 (33-52)
    shm: '<circle cx="8" cy="12" r="5" stroke="#a78bfa" stroke-width="1.7"/><circle cx="11.5" cy="8.5" r="1.8" fill="#fbbf24"/><path d="M13 12c2-6 4 6 6 0s2-3 3-3" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>',
    shm_energy: '<path d="M3 19Q12 3 21 19" stroke="#fbbf24" stroke-width="2" fill="none"/><path d="M3 5Q12 21 21 5" stroke="#38bdf8" stroke-width="2" fill="none"/><line x1="3" y1="5" x2="21" y2="5" stroke="#34d399" stroke-dasharray="2 2" stroke-width="1.2"/>',
    resonance: '<path d="M2 19h20" stroke="#94a3b8" stroke-width="1.4"/><path d="M3 18c5 0 6-14 9-14s4 14 9 14" stroke="#a78bfa" stroke-width="2.2" fill="none"/><line x1="12" y1="4" x2="12" y2="19" stroke="#fbbf24" stroke-dasharray="2 2" stroke-width="1.4"/>',
    wave_type: '<path d="M2 8c2-4 4-4 6 0s4 4 6 0 4-4 6 0" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><path d="M3 16h2M7 16h1.2M10.5 16h1M14 16h1.2M18 16h3" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/>',
    interference: '<circle cx="8" cy="12" r="2.5" stroke="#38bdf8" stroke-width="1.5"/><circle cx="8" cy="12" r="5.5" stroke="#38bdf8" stroke-opacity=".6" stroke-width="1.3"/><circle cx="16" cy="12" r="2.5" stroke="#a78bfa" stroke-width="1.5"/><circle cx="16" cy="12" r="5.5" stroke="#a78bfa" stroke-opacity=".6" stroke-width="1.3"/>',
    standing: '<path d="M2 12c3-7 7-7 10 0s7 7 10 0" stroke="#38bdf8" stroke-width="2"/><path d="M2 12c3 7 7 7 10 0s7-7 10 0" stroke="#a78bfa" stroke-width="1.8" stroke-dasharray="2 2"/><circle cx="2" cy="12" r="1.5" fill="#fff"/><circle cx="12" cy="12" r="1.5" fill="#fff"/><circle cx="22" cy="12" r="1.5" fill="#fff"/>',
    efield: '<circle cx="7" cy="12" r="3" fill="#f43f5e"/><circle cx="17" cy="12" r="3" fill="#3b82f6"/><path d="M10 10.5c1.5-2 2.5-2 4 0M10 13.5c1.5 2 2.5 2 4 0M7 9c2-4 8-4 10 0M7 15c2 4 8 4 10 0" stroke="#e2e8f0" stroke-width="1.3" fill="none"/>',
    capacitor: '<line x1="2" y1="12" x2="9.5" y2="12" stroke="#cbd5e1" stroke-width="2"/><line x1="14.5" y1="12" x2="22" y2="12" stroke="#cbd5e1" stroke-width="2"/><line x1="9.5" y1="5" x2="9.5" y2="19" stroke="#38bdf8" stroke-width="2.6"/><line x1="14.5" y1="5" x2="14.5" y2="19" stroke="#fb7185" stroke-width="2.6"/>',
    dc_circuit: '<rect x="4" y="5" width="16" height="14" rx="2" stroke="#38bdf8" stroke-width="1.7"/><circle cx="12" cy="5" r="2.6" fill="#fde047"/><line x1="10" y1="19" x2="10" y2="16" stroke="#34d399" stroke-width="2"/><line x1="14" y1="21" x2="14" y2="17" stroke="#fb7185" stroke-width="2"/>',
    phase_diff: '<path d="M2 12c3-6 7-6 10 0s7 6 10 0" stroke="#38bdf8" stroke-width="1.9"/><path d="M2 16c3-10 7-10 10-4s7 6 10-4" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="3 2"/>',
    em_wave: '<path d="M2 12c3-7 7-7 10 0s7 7 10 0" stroke="#fb7185" stroke-width="2"/><path d="M2 12c3 4 7 4 10 0s7-4 10 0" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="2.5 1.8"/><line x1="2" y1="12" x2="22" y2="12" stroke="#cbd5e1" stroke-width="1"/>',
    coulomb: '<circle cx="6.5" cy="12" r="3" fill="#f43f5e"/><circle cx="17.5" cy="12" r="3" fill="#3b82f6"/><path d="M10.5 12h3M10 10l-1.5 2 1.5 2M14 10l1.5 2-1.5 2" stroke="#fde047" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    vi_curve: '<path d="M4 20h17M4 20V4" stroke="#94a3b8" stroke-width="1.5"/><path d="M4 20L19 6" stroke="#38bdf8" stroke-width="1.9"/><path d="M4 20Q14 19 20 5" stroke="#fbbf24" stroke-width="1.9" fill="none"/>',
    pendulum_grav: '<line x1="7" y1="3" x2="17" y2="3" stroke="#cbd5e1" stroke-width="2"/><line x1="12" y1="3" x2="17" y2="15" stroke="#a78bfa" stroke-width="1.7"/><circle cx="17" cy="16" r="3" fill="#fbbf24"/><path d="M7 16c3 3 7 3 10 0" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.2"/>',
    wave_phase: '<path d="M2 12c3-7 7-7 10 0s7 7 10 0" stroke="#38bdf8" stroke-width="2"/><circle cx="7" cy="7.5" r="2.2" fill="#fbbf24"/><circle cx="17" cy="16.5" r="2.2" fill="#f43f5e"/>',
    charge_in_e: '<line x1="3" y1="5" x2="21" y2="5" stroke="#f43f5e" stroke-width="2"/><line x1="3" y1="19" x2="21" y2="19" stroke="#3b82f6" stroke-width="2"/><path d="M3 10Q13 10 20 17" stroke="#fde047" stroke-width="2" fill="none"/><circle cx="12" cy="11.6" r="2" fill="#34d399"/>',
    emf_internal: '<path d="M4 20h17M4 20V4" stroke="#94a3b8" stroke-width="1.5"/><line x1="4" y1="6" x2="19" y2="18" stroke="#fb7185" stroke-width="2.2" stroke-linecap="round"/><circle cx="4" cy="6" r="1.8" fill="#fde047"/>',
    bar_rollers: '<rect x="3" y="9" width="18" height="3.2" rx="1.2" fill="#38bdf8"/><circle cx="7.5" cy="15.2" r="2.8" fill="#fbbf24" stroke="#f8fafc" stroke-width="1"/><circle cx="16.5" cy="15.2" r="2.8" fill="#fbbf24" stroke="#f8fafc" stroke-width="1"/><path d="M5 6.5h4M15 6.5h4" stroke="#34d399" stroke-width="1.3" stroke-linecap="round"/>',
    disk_monkey: '<circle cx="13" cy="10" r="6.5" fill="#38bdf8" fill-opacity=".18" stroke="#38bdf8" stroke-width="1.6"/><circle cx="14.5" cy="13" r="1.8" fill="#fb7185"/><line x1="6.5" y1="10" x2="6.5" y2="17" stroke="#34d399" stroke-width="1.5"/><circle cx="6.5" cy="18.2" r="2.2" fill="#a0522d" stroke="#34d399" stroke-width="1"/>',
    roly_poly: '<path d="M5 13a7 7 0 0 0 14 0Z" fill="#38bdf8"/><path d="M8 13a4 4 0 0 1 8 0" fill="#fde047"/><circle cx="12" cy="15.5" r="1.4" fill="#10b981"/><line x1="3" y1="20" x2="21" y2="20" stroke="#94a3b8" stroke-width="1.5"/>',
    physical_pendulum: '<line x1="5" y1="3.5" x2="19" y2="3.5" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/><polygon points="12,3.5 18.5,11 12,18.5 5.5,11" fill="#10b981" fill-opacity=".28" stroke="#10b981" stroke-width="1.7"/><circle cx="12" cy="11" r="1.8" fill="#ef4444"/><circle cx="12" cy="3.5" r="1.5" fill="#f8fafc"/>',

    // Grade 12 (53-69)
    heating: '<path d="M10 4a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0z" fill="#fb7185" fill-opacity=".3" stroke="#fb923c" stroke-width="1.7"/><circle cx="12" cy="16" r="2.2" fill="#f43f5e"/><path d="M17 7c1 1.5 1 3 0 4.5M20 6c1 2 1 4 0 6" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round"/>',
    gas: '<rect x="5" y="5" width="14" height="15" rx="2" fill="#38bdf8" fill-opacity=".18" stroke="#94a3b8" stroke-width="1.7"/><line x1="5" y1="10" x2="19" y2="10" stroke="#fb923c" stroke-width="2.6"/><circle cx="9" cy="15" r="1.3" fill="#fde047"/><circle cx="14" cy="14" r="1.3" fill="#38bdf8"/><circle cx="12" cy="17.5" r="1.3" fill="#fb7185"/>',
    piston_eq: '<rect x="5" y="7" width="14" height="13" rx="2" fill="#38bdf8" fill-opacity=".18" stroke="#94a3b8" stroke-width="1.7"/><line x1="5" y1="12" x2="19" y2="12" stroke="#64748b" stroke-width="2.8"/><rect x="8.5" y="3.5" width="7" height="4.5" rx="1" fill="#ef4444"/><path d="M12 18v-3.5M10.5 16l1.5-1.5 1.5 1.5" stroke="#10b981" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    bfield: '<path d="M5 12h14" stroke="#94a3b8" stroke-width="1.4"/><path d="M7 12c0-4 2.5-6 5-6s5 2 5 6-2.5 6-5 6-5-2-5-6z" stroke="#38bdf8" stroke-width="1.6" fill="none"/><path d="M3 12c0-6 4-8 9-8s9 2 9 8-4 8-9 8-9-2-9-8z" stroke="#fb923c" stroke-width="1.3" stroke-dasharray="2 2" fill="none"/>',
    faraday: '<rect x="2" y="9" width="8" height="6" rx="1" fill="#ef4444"/><rect x="6" y="9" width="4" height="6" fill="#3b82f6"/><path d="M13 7c1.5 0 2 10 0 10M16 7c1.5 0 2 10 0 10M19 7c1.5 0 2 10 0 10" stroke="#fbbf24" stroke-width="1.9" stroke-linecap="round"/>',
    ac_gen: '<circle cx="12" cy="12" r="8" stroke="#fb923c" stroke-width="1.7"/><path d="M6 12c2-4.5 4-4.5 6 0s4 4.5 6 0" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>',
    rutherford: '<circle cx="12" cy="12" r="3" fill="#fbbf24"/><path d="M2 8h5c3 0 5 1.5 7 4s4 4 8 4" stroke="#38bdf8" stroke-width="1.6" fill="none"/><path d="M2 16h5c2.5 0 4-1 5.5-2.5" stroke="#fb7185" stroke-width="1.6" fill="none"/>',
    decay: '<path d="M4 20h17M4 20V4" stroke="#94a3b8" stroke-width="1.5"/><path d="M5 6c2 8 6 12 15 13" stroke="#fb923c" stroke-width="2.2" fill="none"/><circle cx="8" cy="11.5" r="1.8" fill="#fde047"/>',
    fission: '<circle cx="10" cy="12" r="3.4" fill="#34d399"/><circle cx="17.5" cy="7.5" r="2.2" fill="#fb923c"/><circle cx="17.5" cy="16.5" r="2.2" fill="#38bdf8"/><path d="M2 12h4.2M13 10l2.5-1.5M13 14l2.5 1.5" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>',
    thermo_scales: '<rect x="6" y="4" width="4" height="14" rx="2" stroke="#38bdf8" stroke-width="1.6"/><circle cx="8" cy="18" r="2.8" fill="#38bdf8"/><rect x="14" y="4" width="4" height="14" rx="2" stroke="#fb923c" stroke-width="1.6"/><circle cx="16" cy="18" r="2.8" fill="#fb923c"/>',
    lorentz_wire: '<rect x="3" y="10" width="18" height="4" rx="2" fill="#fbbf24"/><path d="M12 10V3M9.5 5.5L12 3l2.5 2.5" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="19" r="1.3" fill="#38bdf8"/><circle cx="18" cy="19" r="1.3" fill="#38bdf8"/>',
    transformer: '<rect x="4" y="5" width="16" height="14" rx="2" stroke="#94a3b8" stroke-width="2.2"/><path d="M7.5 8v8M9.5 8v8" stroke="#38bdf8" stroke-width="1.8"/><path d="M14.5 7v10M16.5 7v10" stroke="#fb923c" stroke-width="1.8"/>',
    binding_energy: '<circle cx="9.5" cy="10" r="2.6" fill="#f43f5e"/><circle cx="14.5" cy="10" r="2.6" fill="#38bdf8"/><circle cx="9.5" cy="14.5" r="2.6" fill="#38bdf8"/><circle cx="14.5" cy="14.5" r="2.6" fill="#f43f5e"/>',
    flux: '<rect x="6" y="7" width="12" height="10" rx="1.5" transform="skewX(-14)" fill="#38bdf8" fill-opacity=".22" stroke="#38bdf8" stroke-width="1.8"/><path d="M4 4l16 16M15 4l3 3M6 17l-2 3" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round"/>',
    isotopes: '<circle cx="12" cy="12" r="7.5" stroke="#fb923c" stroke-opacity=".6" stroke-width="1.4"/><circle cx="10.2" cy="11" r="2.3" fill="#f43f5e"/><circle cx="13.8" cy="11" r="2.3" fill="#94a3b8"/><circle cx="12" cy="14" r="2.3" fill="#f43f5e"/><circle cx="19.5" cy="12" r="1.6" fill="#38bdf8"/>',
    thermal_motion: '<circle cx="7" cy="8" r="2" fill="#fb7185"/><circle cx="16" cy="7" r="2" fill="#38bdf8"/><circle cx="11" cy="14" r="2" fill="#fbbf24"/><circle cx="18" cy="16" r="2" fill="#34d399"/><path d="M8.5 7l2.5-1.5M14.5 8.5l-2 2M12.5 15l3 1" stroke="#cbd5e1" stroke-width="1.2" stroke-linecap="round"/>',
    maxwell_speed: '<path d="M3 19h18" stroke="#94a3b8" stroke-width="1.5"/><path d="M3 19C6 19 7 6 10 6s5 13 11 13" stroke="#38bdf8" stroke-width="2" fill="none"/><path d="M3 19C7 19 9.5 10 13.5 10s5 9 7.5 9" stroke="#fb923c" stroke-width="1.8" stroke-dasharray="2.5 1.8" fill="none"/>',
    hot_air_balloon: '<path d="M12 2.5C7.6 2.5 5 5.6 5 9.2c0 3 2.4 5.6 4.4 7.4h5.2c2-1.8 4.4-4.4 4.4-7.4 0-3.6-2.6-6.7-7-6.7z" fill="#ef4444" fill-opacity=".85" stroke="#fca5a5" stroke-width="1.2"/><path d="M12 2.5c-1.8 2.2-2.6 4.6-2.6 7 0 2.5.8 4.9 1.6 7.1h2c.8-2.2 1.6-4.6 1.6-7.1 0-2.4-.8-4.8-2.6-7z" fill="#fde047"/><path d="M9.8 16.8l.4 2.4M14.2 16.8l-.4 2.4" stroke="#cbd5e1" stroke-width="1.2"/><rect x="9.6" y="19.2" width="4.8" height="3" rx=".7" fill="#d97706"/>',

    // Chuyên đề (70-74)
    earth_moon: '<circle cx="8" cy="12" r="4.5" fill="#fde047"/><circle cx="16.5" cy="10" r="2.6" fill="#38bdf8"/><circle cx="20.5" cy="6.5" r="1.2" fill="#cbd5e1"/><circle cx="12" cy="12" r="8.5" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.1"/>',
    satellite: '<circle cx="12" cy="12" r="4.6" fill="#0ea5e9" stroke="#7dd3fc" stroke-width="1.2"/><ellipse cx="12" cy="12" rx="9.5" ry="4.5" transform="rotate(-24 12 12)" stroke="#e2e8f0" stroke-width="1.4"/><circle cx="19.5" cy="8.5" r="2" fill="#fbbf24"/>',
    rlc: '<path d="M2 12h4l1-3 2 6 1-3h3" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round"/><line x1="13" y1="8" x2="13" y2="16" stroke="#fbbf24" stroke-width="2"/><line x1="16" y1="8" x2="16" y2="16" stroke="#f472b6" stroke-width="2"/><line x1="16" y1="12" x2="22" y2="12" stroke="#cbd5e1" stroke-width="1.6"/>',
    photoelectric: '<rect x="5" y="15" width="14" height="3.5" rx="1" fill="#94a3b8"/><path d="M5 4l6 10M9 4l4 8" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round"/><path d="M13 13l5-5M15.5 7.5l2.8.2-.2 2.8" stroke="#34d399" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    bohr: '<circle cx="12" cy="12" r="2.2" fill="#f472b6"/><circle cx="12" cy="12" r="5.5" stroke="#38bdf8" stroke-width="1.5"/><circle cx="12" cy="12" r="9" stroke="#a78bfa" stroke-width="1.4"/><circle cx="17.5" cy="12" r="1.5" fill="#fde047"/><circle cx="12" cy="3" r="1.5" fill="#34d399"/>',
    // Đại học (76-78)
    carnot: '<path d="M5 17C6 9 11 7 19 6" stroke="#ef4444" stroke-width="2" fill="none"/><path d="M19 6c0 6-3 10-7 12" stroke="#f59e0b" stroke-width="2" fill="none"/><path d="M12 18c-3 1-5 1-7-1" stroke="#38bdf8" stroke-width="2" fill="none"/><circle cx="5" cy="17" r="1.6" fill="#a78bfa"/><circle cx="19" cy="6" r="1.6" fill="#fde047"/>',
    adiabatic: '<path d="M4 20h17M4 20V4" stroke="#94a3b8" stroke-width="1.4"/><path d="M5 6c3 8 8 11 15 12" stroke="#fb7185" stroke-width="2.1" fill="none"/><path d="M5 9c4 5 9 7 15 8" stroke="#38bdf8" stroke-dasharray="2.5 2" stroke-width="1.6" fill="none"/>',
    doppler: '<circle cx="8" cy="12" r="2.6" fill="#fb7185"/><circle cx="9.5" cy="12" r="5.2" stroke="#38bdf8" stroke-width="1.3" fill="none"/><circle cx="11.5" cy="12" r="8" stroke="#38bdf8" stroke-opacity=".65" stroke-width="1.2" fill="none"/>',
    bernoulli: '<path d="M2 8h5c3 0 3 2.5 5 2.5s2-2.5 5-2.5h5v8h-5c-3 0-3-2.5-5-2.5s-2 2.5-5 2.5H2z" fill="#38bdf8" fill-opacity=".28" stroke="#0284c7" stroke-width="1.4"/><path d="M4 12h16" stroke="#fb7185" stroke-width="1.5" stroke-dasharray="3 2"/>',
    kepler: '<ellipse cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-15 12 12)" fill="none" stroke="#818cf8" stroke-width="1.5"/><circle cx="9" cy="12.8" r="2.8" fill="#f59e0b"/><circle cx="19" cy="10" r="1.8" fill="#38bdf8"/>',
    diffraction: '<rect x="5" y="4" width="2" height="6" fill="#64748b"/><rect x="5" y="14" width="2" height="6" fill="#64748b"/><path d="M7 12h4l6-6m-6 6l6 6m-6-6h7" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round"/>',
    polarization: '<rect x="8" y="4" width="3" height="16" rx="1" fill="#38bdf8" fill-opacity=".35" stroke="#0284c7" stroke-width="1.2"/><rect x="14" y="5" width="3" height="14" rx="1" transform="rotate(14 15.5 12)" fill="#a855f7" fill-opacity=".35" stroke="#7c3aed" stroke-width="1.2"/><path d="M2 12h20" stroke="#f59e0b" stroke-width="1.5"/>',
    bragg: '<path d="M3 11h18M3 17h18" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M4 4l8 7 8-7M6 10l6 7 6-7" fill="none" stroke="#f43f5e" stroke-width="1.5"/>',
    pn_junction: '<rect x="3" y="6" width="8.5" height="12" rx="1.5" fill="#fb7185" fill-opacity=".4" stroke="#e11d48" stroke-width="1.3"/><rect x="12.5" y="6" width="8.5" height="12" rx="1.5" fill="#38bdf8" fill-opacity=".4" stroke="#0284c7" stroke-width="1.3"/><path d="M11.5 6v12" stroke="#f59e0b" stroke-width="1.6"/>',
    lc_oscillation: '<path d="M6 6h12v2.5M18 15.5V18H6v-4.5M6 10.5V6" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="3.5" y1="10.5" x2="8.5" y2="10.5" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/><line x1="3.5" y1="13.5" x2="8.5" y2="13.5" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/><path d="M18 8.5c2.6 0 2.6 2.3 0 2.3s2.6 2.4 0 2.4 2.6 2.3 0 2.3" stroke="#10b981" stroke-width="1.7" fill="none" stroke-linecap="round"/><circle cx="12" cy="6" r="1.4" fill="#ef4444"/>',
    phase_group_vel: '<path d="M2 12c2.5-7 5.5-7 8 0s5.5 7 8 0 2-3.5 4-3.5" stroke="#2563eb" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M2 12c3-5.5 7-5.5 10-5.5s7 0 10 5.5" stroke="#f97316" stroke-width="1.4" stroke-dasharray="2.5 2" fill="none"/><path d="M2 12c3 5.5 7 5.5 10 5.5s7 0 10-5.5" stroke="#f97316" stroke-width="1.4" stroke-dasharray="2.5 2" fill="none"/><circle cx="8" cy="8.2" r="1.8" fill="#0891b2"/><circle cx="12" cy="6.5" r="1.9" fill="#e11d48"/>',
    electrolysis: '<path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" fill="#38bdf8" fill-opacity=".22" stroke="#0284c7" stroke-width="1.5"/><rect x="8.2" y="4" width="2.4" height="12" rx=".6" fill="#dc2626"/><rect x="13.4" y="4" width="2.4" height="12" rx=".6" fill="#64748b"/><circle cx="9.4" cy="17.5" r="1.1" fill="#e0f2fe"/><circle cx="14.6" cy="16.5" r="1" fill="#e0f2fe"/>',
  };

  function getSimIconSvg(id) {
    const def = SIMS.find(s => s.id === id);
    const body = (def && def.iconSvg) || SIM_ICON_ART[id] || SIM_ICON_ART.intro;
    return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  function simThumbHtml(id, grade, num) {
    return `<div class="sim-thumb" data-g="${grade}">${getSimIconSvg(id)}<span class="sim-thumb-num">${num}</span></div>`;
  }

  // Inject matching mini SVG icons into Trang 0 quick-launch chips
  (function hydrateIntroChips() {
    document.querySelectorAll('#introQuickChips .intro-chip[data-icon]').forEach(ch => {
      if (ch.querySelector('svg')) return;
      const svg = getSimIconSvg(ch.dataset.icon);
      ch.insertAdjacentHTML('afterbegin', svg);
    });
  })();

  const SIM_PREFIX_RE = /^(?:v10|v11|v12|khtn|sc10|sc11|sc12|dh)_/;
  function simToSlug(id) {
    return String(id || '').replace(SIM_PREFIX_RE, '').replace(/_/g, '-');
  }
  function findSimIndexBySlugOrId(token) {
    const clean = decodeURIComponent(String(token || '')).trim().toLowerCase();
    if (!clean) return -1;
    let idx = SIMS.findIndex(s => s.id.toLowerCase() === clean);
    if (idx >= 0) return idx;
    const norm = clean.replace(SIM_PREFIX_RE, '').replace(/_/g, '-');
    return SIMS.findIndex(s => simToSlug(s.id).toLowerCase() === norm);
  }
  let _suppressHashUpdate = false;
  function setRouteHash(hash) {
    if (_suppressHashUpdate) return;
    const normalized = hash ? (hash.startsWith('#') ? hash : '#' + hash) : '#home';
    if (location.hash !== normalized) {
      history.replaceState(null, '', normalized);
    }
  }
  const LAST_ROUTE_KEY = 'ps_last_route';
  const KNTT_BAI_TO_SIM = {
    '12-01': 'thermal_motion', '12-02': 'first_law', '12-03': 'thermo_scales',
    '12-04': 'specific_heat', '12-05': 'latent_fusion', '12-06': 'latent_vapor',
    '12-08': 'maxwell_speed', '12-09': 'gas', '12-10': 'gas', '12-11': 'piston_eq', '12-12': 'maxwell_speed',
    '12-14': 'bfield', '12-15': 'lorentz_wire', '12-16': 'flux', '12-17': 'ac_gen', '12-18': 'transformer', '12-19': 'em_wave',
    '12-21': 'rutherford', '12-22': 'fission', '12-23': 'decay',
    '11-01': 'shm', '11-03': 'phase_diff', '11-05': 'shm_energy', '11-06': 'resonance',
    '11-08': 'wave_type', '11-09': 'wave_type', '11-10': 'wave_phase', '11-11': 'em_wave',
    '11-12': 'interference', '11-13': 'standing', '11-15': 'standing',
    '11-16': 'coulomb', '11-17': 'efield', '11-18': 'charge_in_e', '11-21': 'capacitor',
    '11-23': 'ohm', '11-24': 'emf_internal', '11-26': 'emf_internal',
    '10-04': 'distance_disp', '10-06': 'graphs', '10-07': 'graphs', '10-09': 'graphs',
    '10-10': 'freefall_tube', '10-11': 'freefall_tube', '10-12': 'projectile',
    '10-13': 'force_comp', '10-15': 'atwood', '10-16': 'collision', '10-18': 'incline',
    '10-19': 'drag', '10-21': 'lever', '10-22': 'force_comp',
    '10-26': 'energy', '10-29': 'collision', '10-32': 'circular', '10-33': 'hooke', '10-34': 'pressure'
  };
  function saveLastRoute(entry) {
    try {
      if (!entry || typeof entry !== 'object') return;
      localStorage.setItem(LAST_ROUTE_KEY, JSON.stringify({ ...entry, ts: Date.now() }));
    } catch (_) {}
  }
  function loadLastRoute() {
    try {
      const raw = localStorage.getItem(LAST_ROUTE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (_) { return null; }
  }
  function openLessonById(baiId, urlGetParam = null) {
    const clean = String(baiId || '').trim().toLowerCase();
    if (!clean) return false;
    if (typeof window.__KNTT_OPEN_LESSON__ === 'function' && window.__KNTT_OPEN_LESSON__(clean, urlGetParam)) {
      saveLastRoute({ view: 'bai', baiId: clean });
      return true;
    }
    const fallbackSim = KNTT_BAI_TO_SIM[clean];
    if (fallbackSim) {
      const idx = findSimIndexBySlugOrId(fallbackSim);
      if (idx >= 0) {
        window.__closeMindMap__?.();
        loadSim(idx, urlGetParam);
        saveLastRoute({ view: 'bai', baiId: clean, simId: SIMS[idx].id });
        return true;
      }
    }
    return false;
  }
  window.__openLessonById__ = openLessonById;
  window.__getLastRoute__ = loadLastRoute;

  function parseRouteParams() {
    const searchParams = new URLSearchParams(location.search || '');
    const rawHash = location.hash.replace(/^#/, '').trim();
    const [headPart, hashQuery = ''] = rawHash.split('?');
    const hashParams = new URLSearchParams(hashQuery);
    const getParam = (k) => hashParams.get(k) ?? searchParams.get(k);

    let head = headPart || '';
    // Support #sim=slug&other=... and #bai=12-16&sim=... in addition to ?query
    if (head.includes('&') && (head.startsWith('sim=') || head.startsWith('bai='))) {
      const hp = new URLSearchParams(head);
      const leadKey = head.startsWith('bai=') ? 'bai' : 'sim';
      head = leadKey + '=' + (hp.get(leadKey) || '');
      for (const [k, v] of hp.entries()) {
        if (k !== leadKey && !hashParams.has(k)) hashParams.set(k, v);
      }
    }
    return { head, rawHash, getParam, hashParams, searchParams };
  }

  function applyHashRoute() {
    const { head, getParam } = parseRouteParams();

    // Optional ?lang=... query parameter support
    const langParam = getParam('lang');
    if (langParam && window.__PLAB_I18N__?.setLang) {
      window.__PLAB_I18N__.setLang(langParam);
    }

    // Optional ?q=... search query support (auto-populate search input on Page 0)
    const searchQ = getParam('q');
    if (searchQ !== null) {
      const si = document.getElementById('searchInput') || document.querySelector('.p0-search-input');
      if (si) {
        si.value = searchQ;
        si.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    const baiToken = head.startsWith('bai=') ? head.slice(4) : getParam('bai');
    const simToken = head.startsWith('sim=') ? head.slice(4) : getParam('sim');
    const tabToken = (!head && getParam('tab')) ? getParam('tab') : head;

    if (!baiToken && !simToken && (!tabToken || tabToken === 'home')) {
      if (head === 'home' && !showingIntro) loadIntro();
      else if (!head) setRouteHash('#home');
      return;
    }

    _suppressHashUpdate = true;
    try {
      if (baiToken) {
        if (openLessonById(baiToken, getParam)) return;
      }
      if (simToken) {
        const idx = findSimIndexBySlugOrId(simToken);
        if (idx >= 0) {
          window.__closeMindMap__?.();
          loadSim(idx, getParam);
        }
        return;
      }
      if (tabToken === 'mindmap') {
        window.__openMindMap__?.();
      } else if (tabToken === 'math') {
        window.__openDesmosCalc__?.();
        setTimeout(() => window.__setDesmosTab__?.('graph'), 30);
      } else if (tabToken === 'math/formulas') {
        window.__openDesmosCalc__?.();
        setTimeout(() => window.__setDesmosTab__?.('formulas'), 30);
      } else if (tabToken === 'chem' || tabToken === 'chem/ptable') {
        window.__openChemHub__?.();
        setTimeout(() => document.querySelector('#chemModal [data-ch-tab="ptable"]')?.click(), 30);
      } else if (tabToken === 'chem/sims') {
        window.__openChemHub__?.();
        setTimeout(() => document.querySelector('#chemModal [data-ch-tab="sims"]')?.click(), 30);
      } else if (tabToken === 'chem/ref') {
        window.__openChemHub__?.();
        setTimeout(() => document.querySelector('#chemModal [data-ch-tab="ref"]')?.click(), 30);
      } else if (tabToken === 'study') {
        window.__openStudyMaterials__?.();
      } else if (tabToken === 'stories') {
        const stId = getParam('id');
        window.__openPhysicistStories__?.(stId || undefined);
      } else if (tabToken === 'constants') {
        window.__openPhysicsConstants__?.();
      } else if (tabToken === 'admin') {
        window.__openAdminPanel__?.();
      }
    } finally {
      _suppressHashUpdate = false;
    }
  }
  window.__simToSlug__ = simToSlug;
  window.__setRouteHash__ = setRouteHash;
  window.__parseRouteParams__ = parseRouteParams;
  window.addEventListener('hashchange', applyHashRoute);
  window.addEventListener('popstate', applyHashRoute);

  window.__openSimById__ = (simId) => {
    const i = findSimIndexBySlugOrId(simId);
    if (i >= 0) { window.__closeMindMap__?.(); loadSim(i); }
  };
  window.__getActiveSimId__ = () => {
    if (!showingIntro && typeof activeSimIdx === 'number' && activeSimIdx >= 0 && SIMS[activeSimIdx]) {
      return SIMS[activeSimIdx].id;
    }
    return null;
  };
  window.__getSimTitleById__ = (simId) => {
    const sim = SIMS.find(s => s.id === simId);
    if (!sim) return simId;
    return window.__PLAB_I18N__?.simTitle ? window.__PLAB_I18N__.simTitle(sim) : (sim.title || simId);
  };
  window.__getSimIconSvg__ = (simId) => getSimIconSvg(simId);
  window.__getSimGrade__ = (simId) => {
    const sim = SIMS.find(s => s.id === simId);
    return sim ? sim.grade : '12';
  };
  if (typeof renderOfflineTex === 'function') window.renderOfflineTex = renderOfflineTex;

  function loadIntro() {
    ++simulationRequest;
    window.DragHint?.detach?.();
    window.__closeMindMap__?.();
    showingIntro = true;
    setRouteHash('#home');
    document.body.classList.add('intro-active');
    document.body.classList.add('no-timeline');
    activeInstance?.cleanup?.();
    activeInstance = null;
    updateSimulationFrame();
    playing = false;
    syncPlayUI();
    introView.classList.add('open');
    timelineBar.style.display = 'none';
    const _ti0 = $('topIcon'); if (_ti0) { _ti0.dataset.g = '0'; _ti0.innerHTML = getSimIconSvg('intro'); }
    const _tb0 = $('topNumBadge'); if (_tb0) { _tb0.textContent = '0'; _tb0.dataset.g = '0'; _tb0.title = __t('s.cb6a4331'); }
    const _hi18n = window.__PLAB_I18N__;
    const _htr = (k, fb) => (_hi18n && _hi18n.t && _hi18n.t(k) !== k) ? _hi18n.t(k) : fb;
    $('topTitle').textContent = _htr('home.topTitle', __t('s.fc95a4ef'));
    $('topSub').textContent = _htr('home.topSub', __t('s.538be3c8'));
    $('hintChip').textContent = _htr('home.versionChip', __t('s.049b6c77'));
    api.clear();
    api.setStatus(_htr('home.statusHtml', __t('s.32265a7e')));
    renderSidebar();
  }

  introView.querySelectorAll('[data-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetIdx = parseInt(btn.dataset.jump, 10);
      if (targetIdx === 0) {
        const searchHub = $('p0SearchHub') || $('lessonCatalogSec') || searchInput;
        if (searchHub && typeof searchHub.scrollIntoView === 'function') {
          searchHub.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setTimeout(() => {
          if (searchInput && typeof searchInput.focus === 'function') {
            try { searchInput.focus({ preventScroll: true }); } catch (_) { searchInput.focus(); }
          }
        }, 350);
        return;
      }
      loadSim(targetIdx);
    });
  });

  (function initHeroCarousel() {
    const hero = introView.querySelector('.intro-hero.intro-banner.ref-hero');
    const track = $('heroCarouselTrack');
    const trackDark = $('heroCarouselTrackDark');
    const dotsWrap = $('heroCarouselDots');
    if (!hero || !track || !dotsWrap) return;

    const slides = track.querySelectorAll('.hero-carousel-slide');
    const dots = Array.from(dotsWrap.querySelectorAll('.hero-dot'));
    const total = Math.min(slides.length, dots.length);
    if (total < 2) return;

    let idx = 0;
    let timer = null;
    let paused = false;
    const INTERVAL_MS = 7000;

    function go(nextIdx) {
      idx = ((nextIdx % total) + total) % total;
      const offset = `translate3d(-${idx * 100}%, 0, 0)`;
      track.style.transform = offset;
      if (trackDark) trackDark.style.transform = offset;
      dots.forEach((d, i) => {
        const active = i === idx;
        d.classList.toggle('active', active);
        d.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function start() {
      stop();
      timer = setInterval(() => {
        if (!paused && !document.hidden && introView.classList.contains('open')) {
          go(idx + 1);
        }
      }, INTERVAL_MS);
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = parseInt(dot.dataset.slide, 10);
        if (!Number.isNaN(target)) {
          go(target);
          start();
        }
      });
    });

    hero.addEventListener('mouseenter', () => { paused = true; });
    hero.addEventListener('mouseleave', () => { paused = false; });

    let touchStartX = null;
    hero.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) >= 45) {
        go(idx + (dx < 0 ? 1 : -1));
        start();
      }
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    go(0);
    start();
  })();

  function normSearchText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  const SIDEBAR_COLLAPSE_KEY = 'plab_sidebar_collapsed';
  let collapsedGroups = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SIDEBAR_COLLAPSE_KEY) || '{}');
      return (saved && typeof saved === 'object') ? saved : {};
    } catch {
      return {};
    }
  })();

  function isGroupCollapsed(key) {
    if (Object.prototype.hasOwnProperty.call(collapsedGroups, key)) {
      return !!collapsedGroups[key];
    }
    return key === 'EXP';
  }

  function toggleGroupCollapsed(key) {
    collapsedGroups[key] = !isGroupCollapsed(key);
    try {
      localStorage.setItem(SIDEBAR_COLLAPSE_KEY, JSON.stringify(collapsedGroups));
    } catch {}
    renderSidebar();
  }

  function createCollapsibleHeader(key, gAttr, iconHtml, label, count, isExpanded) {
    const gh = document.createElement('button');
    gh.type = 'button';
    gh.className = 'group-header group-header-toggle';
    gh.dataset.g = gAttr;
    gh.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    gh.innerHTML = `<span class="group-header-icon">${iconHtml}</span><span class="group-header-label">${label} (${count})</span><span class="group-header-caret" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></span>`;
    gh.addEventListener('click', () => toggleGroupCollapsed(key));
    return gh;
  }

  const isTopicView = () => {
    const i18n = window.__PLAB_I18N__;
    const gMode = i18n ? i18n.getGroupMode() : 'curriculum';
    return gMode === 'topic' || (typeof ilSort !== 'undefined' && ilSort === 'topic');
  };

  const GRADE_ORDER = ['KHTN', '10', '11', '12', 'CD', 'DH'];

  function getSimDisplayMeta(s, idx) {
    if (s.experimental) {
      const ei = SIMS.filter(x => x.experimental).indexOf(s);
      return { num: `0.${ei + 1}`, gAttr: 'EXP' };
    }
    const i18n = window.__PLAB_I18N__;
    if (isTopicView() && i18n && Array.isArray(i18n.TOPIC_CLUSTERS)) {
      const cKey = i18n.simTopicCluster(s);
      const ci = i18n.TOPIC_CLUSTERS.findIndex(tc => tc.key === cKey);
      if (ci >= 0) {
        const tc = i18n.TOPIC_CLUSTERS[ci];
        const clusterItems = SIMS.filter(x => !x.experimental && i18n.simTopicCluster(x) === cKey);
        const ii = clusterItems.indexOf(s);
        return { num: `${ci + 1}.${ii + 1}`, gAttr: tc.colorGrade };
      }
    }
    const gi = GRADE_ORDER.indexOf(s.grade);
    if (gi >= 0) {
      const gItems = SIMS.filter(x => !x.experimental && x.grade === s.grade);
      if (s.grade === 'DH' && i18n && Array.isArray(i18n.TOPIC_CLUSTERS)) {
        const cKey = i18n.simTopicCluster(s);
        const nonEmptyClusters = i18n.TOPIC_CLUSTERS.filter(tc => gItems.some(x => i18n.simTopicCluster(x) === tc.key));
        const sci = nonEmptyClusters.findIndex(tc => tc.key === cKey);
        if (sci >= 0) {
          const subItems = gItems.filter(x => i18n.simTopicCluster(x) === cKey);
          const ii = subItems.indexOf(s);
          return { num: `${gi + 1}.${sci + 1}.${ii + 1}`, gAttr: s.grade };
        }
      }
      const ii = gItems.indexOf(s);
      return { num: `${gi + 1}.${ii + 1}`, gAttr: s.grade };
    }
    return { num: `${idx + 1}`, gAttr: s.grade };
  }

  function renderSidebar() {
    const i18n = window.__PLAB_I18N__;
    const gMode = isTopicView() ? 'topic' : 'curriculum';
    const rawQ = (searchInput.value || '').trim();
    const q = rawQ.toLowerCase();
    const qNorm = normSearchText(rawQ);
    let totalShown = 0;
    simListEl.innerHTML = '';

    // Item 0: Overview / Introduction page
    if (!qNorm || normSearchText(T('ui.overviewSearch')).includes(qNorm)) {
      totalShown++;
      const btn0 = document.createElement('button');
      btn0.className = 'sim-item' + (showingIntro ? ' active' : '');
      btn0.dataset.g = '0';
      const t0 = T('ui.overviewName');
      const s0 = T('ui.overviewSub');
      btn0.innerHTML = `${simThumbHtml('intro', '0', '0')}<div class="sim-meta"><div class="sim-name">${t0}</div><div class="sim-topic">${s0}</div></div>`;
      btn0.addEventListener('click', () => {
        loadIntro();
        $('sidebar').classList.remove('open');
        $('backdrop').classList.remove('open');
      });
      simListEl.appendChild(btn0);
    }

    const matchSearch = (s) => {
      if (!qNorm) return true;
      const locTitle = i18n ? i18n.simTitle(s) : (s.title || '');
      const locTopic = i18n ? i18n.simTopic(s) : (s.topic || '');
      const formulasTxt = Array.isArray(s.formulas) ? s.formulas.join(' ') : '';
      const latexTxt = (typeof SIM_LATEX !== 'undefined' && Array.isArray(SIM_LATEX[s.id])) ? SIM_LATEX[s.id].join(' ') : '';
      const hay = [s.title || '', s.topic || '', locTitle, locTopic, s.hint || '', formulasTxt, latexTxt].join(' ');
      return hay.toLowerCase().includes(q) || normSearchText(hay).includes(qNorm);
    };

    const appendSimBtn = (s, idx, numOverride, groupOverride) => {
      const locTitle = i18n ? i18n.simTitle(s) : s.title;
      const locTopic = i18n ? i18n.simTopic(s) : s.topic;
      const kindTxt = s.experimental ? __t('exp.badge') : T('ui.kind.' + simKind(s));
      const gAttr = groupOverride || s.grade;
      const numLabel = numOverride || getSimDisplayMeta(s, idx).num;
      const btn = document.createElement('button');
      btn.className = 'sim-item' + (s.experimental ? ' is-exp' : '') + (!showingIntro && idx === activeSimIdx ? ' active' : '');
      btn.dataset.g = gAttr;
      btn.innerHTML = `${simThumbHtml(s.id, gAttr, numLabel)}<div class="sim-meta"><div class="sim-name">${locTitle}</div><div class="sim-topic">${locTopic}<span class="sim-kind-tag ${s.experimental ? 'exp' : simKind(s)}">${kindTxt}</span></div></div>`;
      btn.addEventListener('click', () => {
        loadSim(idx);
        $('sidebar').classList.remove('open');
        $('backdrop').classList.remove('open');
      });
      simListEl.appendChild(btn);
    };

    if (gMode === 'topic' && i18n && Array.isArray(i18n.TOPIC_CLUSTERS)) {
      i18n.TOPIC_CLUSTERS.forEach(tc => {
        if (activeTopicCluster !== 'all' && tc.key !== activeTopicCluster) return;
        const items = SIMS.map((s, idx) => ({ s, idx })).filter(({ s }) => {
          if (s.experimental) return false;
          if (i18n.simTopicCluster(s) !== tc.key) return false;
          if (activeGrade !== 'all' && s.grade !== activeGrade) return false;
          if (activeCat !== 'all' && simCategory(s) !== activeCat) return false;
          if (activeKind !== 'all' && simKind(s) !== activeKind) return false;
          return matchSearch(s);
        });
        if (!items.length) return;
        const cKey = 'topic:' + tc.key;
        const showItems = !isGroupCollapsed(cKey) || !!qNorm;
        totalShown += items.length;
        const iconHtml = `<span style="font-size:11px;line-height:1">${tc.icon}</span>`;
        simListEl.appendChild(createCollapsibleHeader(cKey, tc.colorGrade, iconHtml, tc.label, items.length, showItems));
        if (showItems) {
          items.forEach(({ s, idx }) => {
            const meta = getSimDisplayMeta(s, idx);
            appendSimBtn(s, idx, meta.num, meta.gAttr);
          });
        }
      });
    } else {
      const groups = ['KHTN', '10', '11', '12', 'CD', 'DH'].map(key => ({ key, label: T('ui.group.' + key) }));
      groups.forEach(g => {
        if (activeGrade !== 'all' && activeGrade !== g.key) return;
        const items = SIMS.map((s, idx) => ({ s, idx })).filter(({ s }) => {
          if (s.experimental) return false;
          if (s.grade !== g.key) return false;
          if (activeCat !== 'all' && simCategory(s) !== activeCat) return false;
          if (activeKind !== 'all' && simKind(s) !== activeKind) return false;
          return matchSearch(s);
        });
        if (!items.length) return;
        const cKey = 'grade:' + g.key;
        const showItems = !isGroupCollapsed(cKey) || !!qNorm;
        totalShown += items.length;
        simListEl.appendChild(createCollapsibleHeader(cKey, g.key, GRADE_ICON_SVG[g.key] || '', g.label, items.length, showItems));
        if (showItems) {
          if (g.key === 'DH' && i18n && Array.isArray(i18n.TOPIC_CLUSTERS)) {
            i18n.TOPIC_CLUSTERS.forEach(tc => {
              const subItems = items.filter(({ s }) => i18n.simTopicCluster(s) === tc.key);
              if (!subItems.length) return;
              const subKey = 'grade:DH:' + tc.key;
              const showSub = !isGroupCollapsed(subKey) || !!qNorm;
              const subIcon = `<span style="font-size:10px;line-height:1">${tc.icon}</span>`;
              const subHdr = createCollapsibleHeader(subKey, tc.colorGrade, subIcon, tc.label, subItems.length, showSub);
              subHdr.classList.add('is-sub');
              simListEl.appendChild(subHdr);
              if (showSub) {
                subItems.forEach(({ s, idx }) => appendSimBtn(s, idx));
              }
            });
          } else {
            items.forEach(({ s, idx }) => appendSimBtn(s, idx));
          }
        }
      });
    }

    // Section 0.x: Experimental / Staging simulations (pinned at the bottom of sidebar, collapsed by default)
    const expItems = SIMS.map((s, idx) => ({ s, idx })).filter(({ s }) => s.experimental && matchSearch(s));
    if (expItems.length) {
      const showExp = !isGroupCollapsed('EXP') || !!qNorm;
      totalShown += expItems.length;
      const expIcon = window.IconKit ? window.IconKit.svg('flask', { size: 12 }) : '';
      simListEl.appendChild(createCollapsibleHeader('EXP', 'EXP', expIcon, __t('exp.groupHeader'), expItems.length, showExp));
      if (showExp) {
        expItems.forEach(({ s, idx }, ei) => appendSimBtn(s, idx, `0.${ei + 1}`, 'EXP'));
      }
    }

    if (totalShown === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'padding:18px 14px;text-align:center;font-size:12.5px;color:var(--muted,#64748b);';
      empty.textContent = T('ui.noResult', rawQ);
      simListEl.appendChild(empty);
    }
  }

  function loadSim(idx, urlGetParam = null) {
    const request = ++simulationRequest;
    const selected = SIMS[(idx + SIMS.length) % SIMS.length];
    if (!selected.create) {
      const initialHash = location.hash;
      const loading = $('hintChip');
      loading.textContent = 'Đang tải mô phỏng…';
      window.PhysicsSimCatalog.load(selected).then(() => {
        if (request !== simulationRequest) return;
        const lessonHash = selected.lessonId && location.hash === '#bai=' + selected.lessonId;
        if (!lessonHash && location.hash !== initialHash) return;
        const previous = _suppressHashUpdate;
        _suppressHashUpdate = previous || lessonHash;
        try {
          loadSim(idx, urlGetParam);
        } finally {
          _suppressHashUpdate = previous;
        }
      }).catch(() => {
        if (request === simulationRequest) loading.textContent = 'Không tải được mô phỏng. Hãy tải lại trang.';
      });
      return;
    }
    window.__closeMindMap__?.();
    showingIntro = false;
    document.body.classList.remove('intro-active');
    introView.classList.remove('open');
    activeSimIdx = (idx + SIMS.length) % SIMS.length;
    const NO_TIMELINE = new Set([
      'lens', 'refraction', 'reflection', 'prism', 'ohm', 'renewables', 'magnifier', 'fiber', 'ac_effects', 'archimedes', 'energy_cycle', 'focal_lab',
      'force_comp', 'pressure', 'elastic_stress', 'banked_turn', 'lever', 'hooke', 'power_winch',
      'coulomb', 'vi_curve', 'emf_internal', 'efield', 'capacitor', 'dc_circuit',
      'thermo_scales', 'lorentz_wire', 'binding_energy', 'maxwell_speed', 'gas', 'piston_eq', 'bfield', 'faraday', 'flux', 'isotopes', 'transformer',
      'rlc', 'photoelectric', 'bohr',
      'diffraction', 'bragg', 'polarization', 'pn_junction'
    ]);
    const simIdPreview = SIMS[activeSimIdx].id;
    const hideTimeline = NO_TIMELINE.has(simIdPreview);
    timelineBar.style.display = hideTimeline ? 'none' : 'flex';
    document.body.classList.toggle('no-timeline', hideTimeline);
    const def = SIMS[activeSimIdx];
    const _dm = getSimDisplayMeta(def, activeSimIdx);
    setRouteHash('sim=' + simToSlug(def.id));
    if (!_suppressHashUpdate) saveLastRoute({ view: 'sim', simId: def.id, grade: def.grade || '12' });
    const _ti = $('topIcon'); if (_ti) { _ti.dataset.g = _dm.gAttr; _ti.innerHTML = getSimIconSvg(def.id); }
    const _tb = $('topNumBadge'); if (_tb) { _tb.textContent = _dm.num; _tb.dataset.g = _dm.gAttr; _tb.title = def.experimental ? __t('exp.groupHeader') : __t('s.06f212e1', activeSimIdx + 1, SIMS.length); }
    $('topTitle').textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.simTitle(def) : def.title;
    const localizedTopic = window.__PLAB_I18N__.simTopic(def);
    $('topSub').textContent = ((def.grade === 'CD' || def.grade === 'DH') ? '' :
      def.grade === 'KHTN' ? __t('s.13db8071') + ' ' : __t('s.689e211e', def.grade) + ' ') + localizedTopic;
    const hasText = value => typeof value === 'string' && !/^s\.[0-9a-f]{8}$/.test(value);
    const hint = hasText(def.hint) ? def.hint : 'Dùng bảng điều khiển để thay đổi thông số mô phỏng.';
    $('hintChip').textContent = hint;
    activeInstance?.cleanup?.();
    if (statusEl) {
      statusEl.textContent = hint;
      if (statusEl.parentNode === panelEl?.querySelector('.status-side-card')) {
        statusEl.remove();
      }
    }
    api.clear();
    TL_MAX = def.tlMax || 60;
    freeTime = !!def.freeTime;
    tlSlider.max = TL_MAX;
    const ticksEl = document.querySelector('.tl-ticks');
    if (ticksEl) {
      ticksEl.innerHTML = [0, 0.25, 0.5, 0.75, 1].map(f => `<span>${Math.round(TL_MAX * f)}s</span>`).join('');
    }
    playing = true;
    autoReplay = true;
    const _rb = $('tlReplayBtn');
    if (_rb) {
      _rb.classList.add('active');
      _rb.setAttribute('aria-pressed', 'true');
      _rb.title = __t('s.ps_replay_on');
    }
    simTime = 0;
    syncPlayUI();
    syncTimelineUI();
    activeInstance = def.create(api);
    updateSimulationFrame();
    window.DragHint?.attach?.({ simId: def.id, instance: activeInstance, canvasBox: $('canvasBox'), canvas });
    const HAS_INCLINED_VEC = new Set([
      'pull_angle', 'projectile', 'force_comp', 'collision_2d',
      'energy', 'circular',
      'efield', 'satellite'
    ]);
    if (HAS_INCLINED_VEC.has(def.id)) {
      api.addToggle({
        label: window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.decomposeInclined') : __t('s.76b27cdf'),
        checked: !!window.SHOW_VEC_DECOMP,
        onChange: v => { window.SHOW_VEC_DECOMP = v; try { localStorage.setItem('vl_thpt_vec_decomp', v ? '1' : '0'); } catch (_) {} }
      });
    }
    if (urlGetParam && typeof api.applyControlParams === 'function') {
      api.applyControlParams(urlGetParam);
    }
    api.addFormulaCard(def.formulas?.filter(value => typeof value !== 'string' || hasText(value)),
      hasText(def.guide) ? def.guide : '', def.id, def.proof);
    if (statusEl && panelEl) {
      const sCard = document.createElement('details');
      sCard.className = 'card status-side-card ps-fold-card';
      const sHead = document.createElement('summary');
      sHead.className = 'ps-fold-sum ssc-head';
      const sLbl = document.createElement('span');
      sLbl.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.statusNotes') : __t('s.1d6fcaaf');
      const sCaret = document.createElement('span');
      sCaret.className = 'ps-fold-caret';
      sCaret.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
      sHead.appendChild(sLbl);
      sHead.appendChild(sCaret);
      sCard.appendChild(sHead);
      sCard.appendChild(statusEl);
      panelEl.appendChild(sCard);
    }
    if (panelEl) {
      const _i18n = window.__PLAB_I18N__;
      const _lang = _i18n ? _i18n.getLang() : 'vi_VN';
      const _cluster = (_i18n && _i18n.simTopicCluster) ? _i18n.simTopicCluster(def) : 'mechanics';
      const _PED = {
        vi_VN: {
          inqTitle: 'Gợi ý khám phá',
          noteTitle: 'Phạm vi mô hình',
          prompts: {
            mechanics: 'Thử giữ nguyên một thông số rồi thay đổi thông số còn lại gấp đôi: đại lượng nào biến thiên tuyến tính, đại lượng nào biến thiên theo bình phương?',
            fluids: 'Quan sát sự thay đổi lực đẩy hoặc áp suất khi đổi độ sâu và khối lượng riêng chất lỏng. Khi nào vật bắt đầu nổi hẳn lên mặt thoáng?',
            waves: 'Điều chỉnh tần số hoặc biên độ và theo dõi khoảng cách giữa hai cực đại liên tiếp. Bước sóng thay đổi hay giữ nguyên?',
            thermo: 'So sánh chiều trao đổi nhiệt và độ biến thiên nội năng khi nén hoặc giãn khí. Quá trình nào giữ nhiệt độ gần như không đổi?',
            electro: 'Thử đổi dấu điện tích hoặc tăng điện trở trong mạch: chiều vectơ trường / dòng điện và số đo tức thời thay đổi ra sao?',
            magnet: 'Thay đổi tốc độ biến thiên từ thông hoặc cường độ từ trường và quan sát ngay khoảnh khắc cảm ứng đạt cực đại.',
            optics: 'Dịch chuyển vật qua các mốc đặc biệt (trong tiêu cự, tại F, tại 2F) để xem khi nào tia ló hội tụ thật hoặc đổi chiều ảnh.',
            modern: 'Thay đổi năng lượng / bước sóng kích thích để tìm ngưỡng xuất hiện hiện tượng. Có phải mọi bức xạ đều gây ra hiệu ứng như nhau?'
          },
          notes: {
            mechanics: 'Mô phỏng 2D lí tưởng hóa: bỏ qua sức cản không khí, khối lượng dây/ròng rọc và biến dạng vật rắn trừ khi có thanh trượt bật riêng.',
            fluids: 'Giả thiết chất lỏng không nén được và dòng chảy ổn định; chưa tính đến độ nhớt hoặc xoáy rối thực tế ở biên.',
            waves: 'Giả thiết môi trường đồng chất, đẳng hướng; biên độ được chuẩn hóa trên màn hình để dễ quan sát giao thoa và pha.',
            thermo: 'Dùng mô hình khí lí tưởng và quá trình chuẩn tĩnh; bỏ qua thất thoát nhiệt qua thành bình trừ khi có thiết lập riêng.',
            electro: 'Dây dẫn và nguồn điện được lí tưởng hóa; các đường sức điện và mật độ mũi tên chỉ mang tính minh họa trực quan.',
            magnet: 'Từ trường xét theo mô hình đều hoặc đối xứng đơn giản; bỏ qua hiệu ứng trễ từ và dòng điện rò ngoài phạm vi bài.',
            optics: 'Dùng mô hình thấu kính mỏng, tia cận trục và nguồn sáng điểm; chưa mô phỏng quang sai hay tán sắc bậc cao ngoài mô phỏng chuyên biệt.',
            modern: 'Các mức năng lượng, quỹ đạo và hạt được biểu diễn theo mô hình giáo khoa giúp trực quan hóa nguyên lí, không theo đúng tỉ lệ kích thước thực.'
          }
        },
        en_US: {
          inqTitle: 'Exploration prompt',
          noteTitle: 'Model scope',
          prompts: {
            mechanics: 'Hold one control steady and double another: which output changes linearly and which scales with the square?',
            fluids: 'Watch how buoyant force or pressure shifts with depth and fluid density. When does the object lift clear of the fluid?',
            waves: 'Adjust frequency or amplitude and watch the gap between adjacent peaks. Does the wavelength change or stay fixed?',
            thermo: 'Compare heat flow and internal energy as the gas expands or compresses. Which process keeps temperature steady?',
            electro: 'Flip the charge sign or raise circuit resistance: how do field/current direction and live readings respond?',
            magnet: 'Vary how fast magnetic flux or field strength changes, and notice the instant the induced response peaks.',
            optics: 'Move the object across key landmarks (inside f, at F, at 2F) to observe where rays converge or invert the image.',
            modern: 'Sweep the incoming energy or wavelength to locate the threshold. Do all frequencies trigger the effect equally?'
          },
          notes: {
            mechanics: 'Idealized 2D model: air drag, rope/pulley mass, and rigid-body deformation are neglected unless explicitly toggled.',
            fluids: 'Assumes an incompressible, steady fluid without wall turbulence or real-world viscosity effects unless shown.',
            waves: 'Assumes a uniform, isotropic medium; visual amplitudes are scaled so phase and interference stay readable.',
            thermo: 'Uses an ideal gas and quasi-static steps; thermal losses through container walls are ignored.',
            electro: 'Wires and ideal meters are assumed; field-line density illustrates qualitative strength rather than exact scale.',
            magnet: 'Uses idealized uniform or symmetric fields; hysteresis and stray leakage currents are omitted.',
            optics: 'Uses thin-lens, paraxial-ray, and point-source approximations without spherical aberration.',
            modern: 'Energy levels, orbits, and particles are schematic for conceptual clarity and are not drawn to physical scale.'
          }
        },
        de_DE: {
          inqTitle: 'Entdeckerfrage',
          noteTitle: 'Modellgrenzen',
          prompts: {
            mechanics: 'Halte einen Parameter fest und verdopple einen anderen: Was wächst linear, was quadratisch?',
            fluids: 'Beobachte Auftrieb und Druck bei Änderung von Tiefe und Dichte. Wann steigt der Körper an die Oberfläche?',
            waves: 'Ändere Frequenz oder Amplitude und vergleiche den Abstand zweier Maxima. Ändert sich die Wellenlänge?',
            thermo: 'Vergleiche Wärmeaustausch und innere Energie bei Kompression oder Expansion. Wann bleibt die Temperatur konstant?',
            electro: 'Kehre das Ladungsvorzeichen um oder erhöhe den Widerstand: Wie reagieren Feldrichtung und Messwerte?',
            magnet: 'Ändere die Geschwindigkeit der Flussänderung und achte auf den Moment der maximalen Induktion.',
            optics: 'Verschiebe den Gegenstand über f und 2f, um zu sehen, wann sich reelle oder virtuelle Bilder umkehren.',
            modern: 'Variiere Energie oder Wellenlänge, um die Schwelle zu finden. Wirken alle Frequenzen gleich?'
          },
          notes: {
            mechanics: 'Idealisiertes 2D-Modell ohne Luftwiderstand und Seil-/Rollenmasse, sofern nicht anders einstellbar.',
            fluids: 'Inkompressible, stationäre Strömung ohne reale Turbulenzen oder Wandreibung.',
            waves: 'Homogenes, isotropes Medium; Amplituden sind zur besseren Sichtbarkeit skaliert.',
            thermo: 'Ideales Gas und quasistatische Zustandsänderungen ohne Wärmeverluste nach außen.',
            electro: 'Ideale Leitungen und Messgeräte; Feldlinien dienen der qualitativen Veranschaulichung.',
            magnet: 'Idealisierte symmetrische Felder ohne Hysterese oder Streuverluste.',
            optics: 'Dünne Linse und achsennahe Strahlen ohne Abbildungsfehler.',
            modern: 'Schematische Darstellung von Energieniveaus und Teilchen ohne maßstabsgetreue Größenverhältnisse.'
          }
        },
        ru_RU: {
          inqTitle: 'Вопрос для наблюдения',
          noteTitle: 'Границы модели',
          prompts: {
            mechanics: 'Зафиксируйте один параметр и удвойте другой: какие величины растут линейно, а какие квадратично?',
            fluids: 'Проследите, как меняются сила Архимеда и давление с глубиной и плотностью жидкости.',
            waves: 'Меняйте частоту или амплитуду и наблюдайте за расстоянием между соседними максимумами.',
            thermo: 'Сравните теплообмен и внутреннюю энергию при сжатии и расширении газа.',
            electro: 'Измените знак заряда или сопротивление цепи: как меняются направление поля/тока и показания?',
            magnet: 'Меняйте скорость изменения магнитного потока и отметьте момент максимальной индукции.',
            optics: 'Перемещайте предмет через фокусы F и 2F, наблюдая за переворотом и типом изображения.',
            modern: 'Меняйте энергию или длину волны излучения, чтобы найти пороговое значение.'
          },
          notes: {
            mechanics: 'Идеализированная 2D-модель: сопротивление воздуха и масса нитей/блоков не учитываются, если не включено отдельно.',
            fluids: 'Предполагается несжимаемая стационарная жидкость без турбулентности у стенок.',
            waves: 'Однородная изотропная среда; амплитуда масштабирована для наглядности фазы и интерференции.',
            thermo: 'Модель идеального газа и квазистатических процессов без теплопотерь через стенки.',
            electro: 'Идеальные провода и приборы; плотность силовых линий носит наглядный характер.',
            magnet: 'Идеализированные симметричные поля без гистерезиса и токов утечки.',
            optics: 'Приближение тонкой линзы и параксиальных лучей без аберраций.',
            modern: 'Уровни энергии, орбиты и частицы изображены схематически без реального масштаба.'
          }
        }
      };
      const _pPack = _PED[_lang] || _PED.en_US;
      const inqCard = document.createElement('details');
      inqCard.className = 'card ps-inquiry-card ps-fold-card';
      inqCard.innerHTML =
        `<summary class="ps-fold-sum ps-inq-head">` +
          `<span style="display:inline-flex;align-items:center;gap:6px;">` +
          `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>` +
          `<span>${_pPack.inqTitle}</span>` +
          `</span>` +
          `<span class="ps-fold-caret"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></span>` +
        `</summary>` +
        `<p class="ps-inq-body">${_pPack.prompts[_cluster] || _pPack.prompts.mechanics}</p>`;
      panelEl.appendChild(inqCard);

      const noteEl = document.createElement('details');
      noteEl.className = 'card ps-model-note';
      noteEl.innerHTML =
        `<summary class="ps-mn-head">` +
          `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>` +
          `<span>${_pPack.noteTitle}</span>` +
          `<svg class="ps-mn-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>` +
        `</summary>` +
        `<p class="ps-mn-body">${_pPack.notes[_cluster] || _pPack.notes.mechanics}</p>`;
      panelEl.appendChild(noteEl);
    }
    renderSidebar();
  }

  // Pointer handling on canvas
  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - px) / (viewScale * uz), y: (e.clientY - r.top - py) / (viewScale * uz) };
  }
  // Zoom bằng 2 ngón (pinch) + kéo bằng 2 ngón; 1 ngón vẫn dùng để kéo thả vật trong mô phỏng
  const _ptrs = new Map(); let _pz = null;
  const zoomBtn = document.createElement('button');
  zoomBtn.id = 'zoomResetBtn'; zoomBtn.type = 'button'; zoomBtn.className = 'zoom-reset-btn';
  zoomBtn.addEventListener('click', () => { uz = 1; px = 0; py = 0; applyView(); updateZoomBadge(); });
  canvasBox.appendChild(zoomBtn);
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    _ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (_ptrs.size === 2) {
      activeInstance?.onPointerUp?.();
      const [a, b] = [..._ptrs.values()];
      const r = canvas.getBoundingClientRect();
      _pz = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, uz, px, py, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top };
      pinching = true;
    }
    if (_ptrs.size >= 2) e.stopImmediatePropagation();
  }, true);
  window.addEventListener('pointermove', e => {
    if (!_ptrs.has(e.pointerId)) return;
    _ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pinching) return;
    if (_ptrs.size >= 2 && _pz) {
      const [a, b] = [..._ptrs.values()];
      const r = canvas.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const nz = Math.max(1, Math.min(4, _pz.uz * d / _pz.d));
      const k = nz / _pz.uz;
      px = ((a.x + b.x) / 2 - r.left) - (_pz.mx - _pz.px) * k;
      py = ((a.y + b.y) / 2 - r.top) - (_pz.my - _pz.py) * k;
      uz = nz; clampView(); applyView(); updateZoomBadge();
    }
    e.stopImmediatePropagation();
  }, true);
  const _endPtr = e => {
    if (!_ptrs.delete(e.pointerId)) return;
    if (pinching) {
      e.stopImmediatePropagation();
      if (_ptrs.size < 2) _pz = null;
      if (_ptrs.size === 0) pinching = false;
    }
  };
  window.addEventListener('pointerup', _endPtr, true);
  window.addEventListener('pointercancel', _endPtr, true);
  canvas.addEventListener('pointerdown', e => {
    window.DragHint?.dismiss?.();
    const p = getPos(e);
    activeInstance?.onPointerDown?.(p.x, p.y, cssW, cssH, e.button);
  });
  canvas.addEventListener('contextmenu', e => {
    const p = getPos(e);
    if (activeInstance?.onContextMenu?.(e, p.x, p.y, cssW, cssH)) {
      e.preventDefault();
    }
  });
  window.addEventListener('pointermove', e => {
    const p = getPos(e);
    activeInstance?.onPointerMove?.(p.x, p.y, cssW, cssH);
  });
  window.addEventListener('pointerup', () => activeInstance?.onPointerUp?.());

  // Timeline controls
  tlSlider.addEventListener('input', () => seekTo(parseFloat(tlSlider.value)));
  $('tlBackBtn').addEventListener('click', () => seekTo(simTime - 0.1));
  $('tlFwdBtn').addEventListener('click', () => seekTo(simTime + 0.1));
  const restartTimeline = (resetSim = true) => {
    simTime = 0;
    if (resetSim) activeInstance?.reset?.();
    playing = true;
    syncPlayUI();
    syncTimelineUI();
  };
  window.__plabRestartTime = () => restartTimeline(false);

  const tlRestartBtn = $('tlRestartBtn');
  if (tlRestartBtn) {
    tlRestartBtn.addEventListener('click', () => restartTimeline(true));
  }

  const togglePlay = () => {
    if (!playing && !freeTime && simTime >= TL_MAX - 0.001) {
      simTime = 0;
      activeInstance?.reset?.();
      syncTimelineUI();
    }
    playing = !playing;
    syncPlayUI();
  };
  const tlReplayBtn = $('tlReplayBtn');
  const syncReplayUI = () => {
    if (!tlReplayBtn) return;
    tlReplayBtn.classList.toggle('active', autoReplay);
    tlReplayBtn.setAttribute('aria-pressed', autoReplay ? 'true' : 'false');
    tlReplayBtn.title = autoReplay ? __t('s.ps_replay_on') : __t('s.ps_replay_off');
  };
  if (tlReplayBtn) {
    syncReplayUI();
    tlReplayBtn.addEventListener('click', () => {
      autoReplay = !autoReplay;
      syncReplayUI();
    });
  }
  tlPlayBtn.addEventListener('click', togglePlay);
  tlSpeedSel.addEventListener('change', () => { speed = parseFloat(tlSpeedSel.value); });

  // Topbar actions
  $('playBtn').addEventListener('click', togglePlay);
  $('resetBtn').addEventListener('click', () => {
    simTime = 0;
    activeInstance?.reset?.();
    syncTimelineUI();
  });
  const goPrevSim = () => {
    if (showingIntro) loadSim(SIMS.length - 1);
    else if (activeSimIdx === 0) loadIntro();
    else loadSim(activeSimIdx - 1);
  };
  const goNextSim = () => {
    if (showingIntro) loadSim(0);
    else if (activeSimIdx === SIMS.length - 1) loadIntro();
    else loadSim(activeSimIdx + 1);
  };
  $('prevBtn')?.addEventListener('click', goPrevSim);
  $('nextBtn')?.addEventListener('click', goNextSim);
  $('homeTopBtn')?.addEventListener('click', () => loadIntro());
  window.__loadIntro__ = loadIntro;
  try {
    if (localStorage.getItem('vl_thpt_compact') !== '0') document.body.classList.add('compact-ui');
    else document.body.classList.remove('compact-ui');
  } catch (_) {}
  const compactBtn = $('compactBtn');
  if (compactBtn) {
    try {
      if (localStorage.getItem('vl_thpt_compact') !== '0') {
        document.body.classList.add('compact-ui');
        compactBtn.textContent = __t('s.9f5ad217');
      } else {
        document.body.classList.remove('compact-ui');
        compactBtn.textContent = __t('s.ee6daf8c');
      }
    } catch (_) {}
    compactBtn.addEventListener('click', () => {
      document.body.classList.toggle('compact-ui');
      const isC = document.body.classList.contains('compact-ui');
      compactBtn.textContent = isC ? __t('s.9f5ad217') : __t('s.ee6daf8c');
      try { localStorage.setItem('vl_thpt_compact', isC ? '1' : '0'); } catch (_) {}
    });
  }
  $('themeBtn')?.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    document.body.dataset.theme = isDark ? 'dark' : 'light';
    if ($('themeBtn')) $('themeBtn').innerHTML = window.IconKit ? window.IconKit.svg(isDark ? 'sun' : 'moon', { size: 16 }) : (isDark ? 'Sun' : 'Moon');
    try { localStorage.setItem('vl_thpt_theme', isDark ? 'dark' : 'light'); } catch (_) {}
  });
  try {
    if (window.innerWidth > 900 && localStorage.getItem('vl_thpt_sb_collapsed') === '1') {
      document.body.classList.add('sidebar-collapsed');
    }
  } catch (_) {}
  function syncMenuBtnIcon() {
    const mb = $('menuBtn');
    if (!mb) return;
    const isCollapsed = document.body.classList.contains('sidebar-collapsed');
    if (window.innerWidth > 900) {
      mb.textContent = isCollapsed ? '☰' : '◧';
      mb.title = isCollapsed ? __t('s.a62edcc8') : __t('s.949a0828');
    } else {
      mb.textContent = '☰';
      mb.title = __t('s.b77edc01');
    }
  }
  syncMenuBtnIcon();
  $('menuBtn').addEventListener('click', () => {
    if (window.innerWidth > 900) {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      try { localStorage.setItem('vl_thpt_sb_collapsed', collapsed ? '1' : '0'); } catch (_) {}
      syncMenuBtnIcon();
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
      setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
    } else {
      $('sidebar').classList.toggle('open');
      $('backdrop').classList.toggle('open');
    }
  });
  $('backdrop').addEventListener('click', () => {
    $('sidebar').classList.remove('open');
    $('backdrop').classList.remove('open');
  });
  const refreshAllLists = () => {
    renderSidebar();
    if (typeof renderIntroLessonGrid === 'function') renderIntroLessonGrid();
  };
  searchInput.addEventListener('input', () => {
    const ds = document.getElementById('sbDrawerSearchInput');
    if (ds && ds.value !== searchInput.value) ds.value = searchInput.value;
    const cb = document.getElementById('searchClearBtn');
    if (cb) cb.hidden = !searchInput.value.trim();
    refreshAllLists();
  });
  $('catPills')?.addEventListener('click', e => {
    const btn = e.target.closest('.cat-pill');
    if (!btn) return;
    $('catPills').querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    refreshAllLists();
  });
  if ($('kindPills')) {
    syncKindCounts();
    $('kindPills').querySelectorAll('.cat-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.kind === activeKind);
    });
    $('kindPills').addEventListener('click', e => {
      const btn = e.target.closest('.cat-pill');
      if (!btn) return;
      $('kindPills').querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      activeKind = btn.dataset.kind;
      try { localStorage.setItem('vl_thpt_kind', activeKind); } catch (_) {}
      refreshAllLists();
    });
  }
  (() => {
    const track = $('classicTrack');
    const vp = $('classicViewport');
    if (!track || !vp) return;
    // Clone cards once for a seamless infinite auto-scroll loop
    const originals = Array.from(track.children);
    originals.forEach(node => {
      const clone = node.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      track.appendChild(clone);
    });
    track.addEventListener('click', e => {
      const card = e.target.closest('.classic-card[data-sim-id]');
      if (!card) return;
      const targetId = card.dataset.simId;
      const idx = SIMS.findIndex(s => s.id === targetId);
      if (idx >= 0) loadSim(idx);
    });
    const nudge = (dir) => {
      track.style.animationPlayState = 'paused';
      vp.scrollBy({ left: dir * 304, behavior: 'smooth' });
      setTimeout(() => { track.style.animationPlayState = ''; }, 1800);
    };
    $('classicPrevBtn')?.addEventListener('click', () => nudge(-1));
    $('classicNextBtn')?.addEventListener('click', () => nudge(1));
  })();
  $('filterPills').addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    $('filterPills').querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    activeGrade = btn.dataset.grade;
    ilGrade = activeGrade;
    try {
      localStorage.setItem('vl_thpt_grade', activeGrade);
      localStorage.setItem('vl_thpt_il_grade', ilGrade);
    } catch (_) {}
    document.querySelectorAll('.ref-qcard[data-il-grade]').forEach(q => {
      q.classList.toggle('active', activeGrade !== 'all' && q.dataset.ilGrade === activeGrade);
    });
    const lbl = $('ilActiveLabel');
    const clr = $('ilClearFilterBtn');
    if (lbl) lbl.textContent = T('ui.catalog', T('ui.gradeName.' + activeGrade));
    if (clr) clr.hidden = (activeGrade === 'all' && activeCat === 'all' && activeKind === 'all' && !(searchInput.value || '').trim());
    refreshAllLists();
  });

  try {
    const savedTheme = localStorage.getItem('vl_thpt_theme');
    // Mặc định là chế độ sáng nếu người dùng chưa lưu cài đặt
    const isDarkInit = savedTheme === 'dark';
    document.body.classList.toggle('dark', isDarkInit);
    document.body.dataset.theme = isDarkInit ? 'dark' : 'light';
    if ($('themeBtn')) $('themeBtn').innerHTML = window.IconKit ? window.IconKit.svg(isDarkInit ? 'sun' : 'moon', { size: 16 }) : (isDarkInit ? 'Sun' : 'Moon');
  } catch (_) {
    document.body.dataset.theme = document.body.classList.contains('dark') ? 'dark' : 'light';
  }

  let _frameErrCount = 0;
  function updateSimulationFrame() {
    if (document.hidden || !activeInstance) {
      cancelAnimationFrame(simulationFrame);
      simulationFrame = 0;
    } else if (!simulationFrame) {
      lastTime = performance.now();
      simulationFrame = requestAnimationFrame(frame);
    }
  }
  document.addEventListener('visibilitychange', updateSimulationFrame);
  window.addEventListener('pagehide', event => {
    cancelAnimationFrame(simulationFrame);
    simulationFrame = 0;
    if (!event.persisted) {
      ++simulationRequest;
      window.DragHint?.detach?.();
      activeInstance?.cleanup?.();
      activeInstance = null;
    }
  });
  window.addEventListener('pageshow', updateSimulationFrame);

  function frame(now) {
    simulationFrame = requestAnimationFrame(frame);
    const rawDt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;
    if (document.hidden || showingIntro || !activeInstance
      || document.body.classList.contains('mindmap-active')
      || document.body.classList.contains('study-active')
      || document.body.classList.contains('stories-active')
      || document.getElementById('desmosModal')?.classList.contains('open')
      || document.getElementById('chemModal')?.classList.contains('open')
      || document.getElementById('physConstBackdrop')?.classList.contains('open')) return;
    try {
      if (_lastInst !== activeInstance) { _lastInst = activeInstance; uz = 1; px = 0; py = 0; updateZoomBadge(); }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = C().bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      applyView();
      if (playing) {
        const dt = rawDt * speed;
        activeInstance.update?.(dt, cssW, cssH);
        simTime += dt;
        if (!freeTime && simTime >= TL_MAX) {
          if (autoReplay) {
            simTime = simTime % TL_MAX;
          } else {
            simTime = TL_MAX;
            playing = false;
            syncPlayUI();
          }
        }
        syncTimelineUI();
      }
      activeInstance.draw?.(ctx, cssW, cssH);
      _frameErrCount = 0;
    } catch (err) {
      if (++_frameErrCount <= 3) console.error(__t('s.97ee348c'), err);
    }
  }


  // Wire Sidebar Close Button
  const _sClose = $('sidebarCloseBtn');
  if (_sClose) _sClose.addEventListener('click', () => {
    $('sidebar')?.classList.remove('open');
    $('backdrop')?.classList.remove('open');
  });
  window.addEventListener('orientationchange', () => setTimeout(() => { if (typeof resizeCanvas === 'function') resizeCanvas(); }, 180));



  const topicColorClassMap = {
    mechanics: 'q-amber',
    fluids: 'q-green',
    waves: 'q-purple',
    thermo: 'q-rose',
    electro: 'q-sky',
    magnet: 'q-teal',
    optics: 'q-green',
    modern: 'q-purple'
  };

  function ensureRefTopicGrid() {
    let grid = $('refTopicGrid');
    if (!grid) {
      const sec = $('quickAccessSec');
      const refGrades = sec?.querySelector('.ref-quick-3x2');
      if (refGrades && refGrades.parentNode) {
        grid = document.createElement('div');
        grid.id = 'refTopicGrid';
        grid.className = 'ref-topic-grid';
        refGrades.insertAdjacentElement('afterend', grid);
      }
    }
    return grid;
  }

  const TOPIC_SVGS = {
    mechanics: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="17" cy="22" r="9.5" stroke="#10b981" stroke-width="2.2" fill="rgba(16,185,129,0.14)"/>
      <circle cx="17" cy="22" r="3.4" fill="#10b981"/>
      <path d="M17 10v3M17 31v3M5 22h3M26 22h3M8.5 13.5l2.2 2.2M23.3 28.3l2.2 2.2M25.5 13.5l-2.2 2.2M10.7 28.3l-2.2 2.2" stroke="#10b981" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M21 12c4-5 10-5 13 0" stroke="#059669" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="2.5 2"/>
      <path d="M31.5 9.5l3 2.8-3.8 1.2" stroke="#059669" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    fluids: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 6C15 13 10 18.5 10 24.5C10 30 14.5 34.5 20 34.5C25.5 34.5 30 30 30 24.5C30 18.5 25 13 20 6Z" fill="rgba(6,182,212,0.18)" stroke="#06b6d4" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M14.5 25.5c1.2 2.8 3.6 4.4 6.5 4.4" stroke="#0891b2" stroke-width="2" stroke-linecap="round"/>
      <path d="M5 17c3-1.4 5.5-1.4 8.5 0M26.5 17c3-1.4 5.5-1.4 8.5 0" stroke="#22d3ee" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="17" cy="21" r="1.4" fill="#cffafe"/>
    </svg>`,
    waves: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="4" y1="20" x2="36" y2="20" stroke="#8b5cf6" stroke-opacity="0.35" stroke-width="1.4" stroke-dasharray="2.5 2.5"/>
      <path d="M4 20C8 8 12 8 16 20C20 32 24 32 28 20C32 8 34.5 12 36 16" stroke="#8b5cf6" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="10" cy="11" r="2.2" fill="#a78bfa"/>
      <circle cx="22" cy="29" r="2.2" fill="#7c3aed"/>
      <circle cx="33" cy="11.5" r="2" fill="#c4b5fd"/>
    </svg>`,
    thermo: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 9a4 4 0 0 1 8 0v14.2a7 7 0 1 1-8 0V9Z" fill="rgba(249,115,22,0.14)" stroke="#f97316" stroke-width="2.1"/>
      <line x1="20" y1="15" x2="20" y2="28" stroke="#ea580c" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="20" cy="28.5" r="3.6" fill="#f97316"/>
      <path d="M28 11h4M28 16h3M28 21h4" stroke="#fb923c" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    electro: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="14" fill="rgba(234,179,8,0.12)" stroke="#eab308" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="3 2.5"/>
      <path d="M22.5 6.5L11.5 21.5H20L17.5 33.5L28.5 18.5H20L22.5 6.5Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`,
    magnet: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11 10v11a9 9 0 0 0 18 0V10" stroke="#3b82f6" stroke-width="5.2" stroke-linecap="butt"/>
      <path d="M11 10v11a9 9 0 0 0 9 9" stroke="#ef4444" stroke-width="5.2" stroke-linecap="butt"/>
      <rect x="8.4" y="6.5" width="5.2" height="5" rx="1" fill="#e2e8f0" stroke="#64748b" stroke-width="1"/>
      <rect x="26.4" y="6.5" width="5.2" height="5" rx="1" fill="#e2e8f0" stroke="#64748b" stroke-width="1"/>
      <path d="M15.5 7.5c2.5-2.5 6.5-2.5 9 0M16 14c2-2 6-2 8 0" stroke="#0284c7" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 2"/>
    </svg>`,
    optics: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="3" y1="22" x2="14.5" y2="19.5" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
      <polygon points="20,7 9,31 31,31" fill="rgba(56,189,248,0.16)" stroke="#0ea5e9" stroke-width="2.1" stroke-linejoin="round"/>
      <line x1="25.5" y1="19" x2="37" y2="14" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
      <line x1="26.2" y1="20.6" x2="37.5" y2="18.8" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
      <line x1="26.8" y1="22.3" x2="37.5" y2="23.5" stroke="#22c55e" stroke-width="2" stroke-linecap="round"/>
      <line x1="27.5" y1="24" x2="36.8" y2="28" stroke="#6366f1" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    modern: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="20" cy="20" rx="14.5" ry="5.5" transform="rotate(0 20 20)" stroke="#6366f1" stroke-width="1.7"/>
      <ellipse cx="20" cy="20" rx="14.5" ry="5.5" transform="rotate(60 20 20)" stroke="#a855f7" stroke-width="1.7"/>
      <ellipse cx="20" cy="20" rx="14.5" ry="5.5" transform="rotate(120 20 20)" stroke="#ec4899" stroke-width="1.7"/>
      <circle cx="20" cy="20" r="3.4" fill="#6366f1"/>
      <circle cx="33" cy="20" r="1.8" fill="#4f46e5"/>
      <circle cx="13.5" cy="8.5" r="1.8" fill="#9333ea"/>
      <circle cx="13.5" cy="31.5" r="1.8" fill="#db2777"/>
    </svg>`
  };

  const TOPIC_IMGS = {
    mechanics: 'data:image/webp;base64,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',
    fluids: 'data:image/webp;base64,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',
    waves: 'data:image/webp;base64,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',
    thermo: 'data:image/webp;base64,UklGRpYHAABXRUJQVlA4IIoHAADQIgCdASqAAIAAPkkkj0UioiGTSdyMKASEsYN8coDsVuDwswIuY32/R9/efUA5zfmA/aD1XPQz6Bf7G9Z96Eflxey1+73ovf/+tg9EMM3Of1R6incvA3LoYO6fJodLZEHfsDy9Ka0E/HcHDrg4nFwEhwK+35cu7X8ShcGlYzrIN95bLHAsivhMzjqv5pGXLu6k9+Jvi8Mbkb+aHYKxPRL/GB6yB6N1gC/kAShiwpIHcn/z7dQLZhL1LMXC3MWHYC0ou+Jk8yvCyB0wbVdR9JWtg/ypze9linyPsbQSxljb+2cORgmBFuoNq9g82aoa+iPeK+cwsX0xtuimlULW7gQlO4hquI8AYxRbyTFdYn/gnsOYgoXnF+uFtXHe5abEAAD+/rQ2I9ZszOvjVLQXNzmjHMpewbDiUQh+4zWbz/H11DRq9MIxIyhJr9ZVmvwi1bvm1Q4nyPbkR0iAdUEoJ8oXurvzcVI30vKJbyAR+rvQtQRUc1/rVtWrrsY29aNS50oKXpUDZzNuzkOjxfygxVlWwmrDLU7vnRu9U0aLcDTiQAwDktFz+KH5kjU/s3S38M2JkGKaMPSAJkpv5MOAHXj+H1g/bwxl54nP9Zu415tczImDt9s7m+50DlUqZ51wG9J1LAiiVzBMAV3bpwkasRwL0DAGNRqg9IQuW06xCDr9dwrcD8hDgnxmc7aVSUDVOhLP0RjUgfvQqWaJRTAJyuuEsS+c2I5/nj6WxQ8JXjpl5Y4xi1s+IASjdXHuOETXST6IMgwRamvXo4MUP+SXNh/oCDhH6mK/Szm0Twjb7GqJXde0ocJZcZexjzUP2CvLZSAD6+fFOo5nDYn33Ae/Q6rngjwoHjEaSS5NcptxnOktlM91Ec24+p9MkAnp3XdiqhHbdYVKi/SGOnTAEXOlJTBEjUQMENCWtaIWuDO3z+oXPzClPml/j/PbxJZbS/A7EHeW46V7cVeSptbqcZwIT9W68LZ5us1jvymim52Xis80pfhbQknBddZcLs6bkoImgOXPzCDKXFwPWPhOp7eHve9QU/CwEjW04ivsrBVNwt/wM5EaFVRmkjYkxFIVGqnNYskkhIt+41K1Rb7VvJJENHzQMcTsxP+lIaUurpUXfCOn4Qyo1M6ItAPwUfdTBI/E4aHovzL9c9Dzq2WUxq1oeIqt0UmHEY9b6oyMUNzIi30c9LXboa2AFuxj+senDiXfCP+RRF9cVWqOT/9ZbJG+AmuMw4yTvbwJ4rBT37Ce2jGSPOgTKQ9HRH5Z7OnbouN2uUHMcVDMHmxKh6xrVbBGUzCFxzhbzkmZq78nVmblAZouYg6kbjNhF6/UPGbP34fzepehXsRF6+WOyhlQdqJ6rXukse2Pgqvz9C4Uz6G5CTRO/UDvRnn3YcjjZHXDXZIZVZae8e+tYCWaYSHOfXg9QBPbD0x1Ewp7JsnzJYEViMlgoqEah53jKqy0aahrKJTm6MakFaTZGU+zEb4EpZscP1JyWR+IeDUCeqtlUqg68EOt9zEgkxyd0z8KZIo8Zb9baqSuLMLcAlXD+cLpVgM7gAdNXHSch84mcqVoGyKon3Foq83fxJ8oo9Mmfd3oCD5OxBXSJzlJeuc62FIGfMUMbg8mZUu+dES66e76Jq+DA1ZvYD5lvjSlR2yhWek/p7hcNVu50NzFGMbF6BZW1mJ6Z+UvAO3D7WV67woa7mBsCwjn/PQ+fRPxp1/Wyj7iXdEwyHDZbB+U/Yl6yg7XXQq912zCfQpWaLWCb09XCRIEAsKzg11Rxrm2tpWC5cK2oZFsXrOhROT80QP+Flj60Gq/8d2bqw92hAdX5SxIEAYkCMOU2QfJI+c/7bPLdfChUz1dDgeQp+yYK8pTOcAAdKUnZDHljGvDmBsqipJIOyHAtrLKWGeXTT3JTeU6usOFJeMLufChMRg3q3grDliSdww7IEpByI5Maa6zp4ZEmkCJGK2/7304KLz1yv0zTF2HCOCvaETEnbHrGN86TBHVUdI6Sjo89I+iRRxTaw2BqnPdh4AhlRpsK/bnpm0nuc91CYK08V0mt2y3u4W313bX6M283Fym4I2N/6w95pblSoQ2udGZqa+C4LUtZj/ZV19Faeo2CyNgRQ8Sa0z5ePh7iA21EDFGgVcUdy9TvaKe3TMORMznd53LvwuH+E+aLLA+xMl9xRNH8l699PdbwYw+rffhUrlOv2+O//KZgsC+Ns5OgxhmCTWel00FCY9CJXAreg0pXKbxYaFIpd900avkuuGLyeQBDqZjgR9AiTyM50cjbFJDgFuaJ6VAkxIdR8dhv2dIjaAURFmBNULk0ALYKp9jEi93+W7pIghOHo6T7ff4cTk5dCCahulgpS/jUhszf2n/ndn+78h//9DytHrsIpe25OXgGTUCXu1hNW6reL8ME9LCQznc2z7hnPhqcMn6BshlPdoETuDsa5udWhYF5fyDg/4KtcPAqPNsYp67dZkoDyoJEDPRgMdBIgO+UGcxkK5AzVDj27GAeqOpbJ7XLT54wYGmnFsdRX+bP/mtTZ96IIG7Akn6fVoAW13ItIKbWceiOgaA5etnXY+sAAAA',
    electro: 'data:image/webp;base64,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',
    magnet: 'data:image/webp;base64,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',
    optics: 'data:image/webp;base64,UklGRkgFAABXRUJQVlA4IDwFAAAQIACdASqAAIAAPkkkj0WioiESyjTAKASEsZaTDyEoCTuP88k+BMlf6UsGD2Z/nX0Pv8P1gP2V9QH7K+vN58Ho5dRBvLn7oelG0r5/6Fw4QJYJHdVNbWp3vcx2crxz5dgdkIHU17wH0qhfdzJYNYE+VKHr5adhRaG7yDTi+gl9ktx3eF2IXNdicFawOyMlUBzeU/8rca6VTQjFm8/+Y0uE4ZT+uBK7wzBZHpa6yQeygbUNtx4e4HSQXDKg1sqkvxbBLezU5jxR2OEy3x0HK/ZKb5ryzpr/hB9EONbMw1bQZtpVJo/8KR2QHSnS61g3e3MDKkOf6tq/HOMvxF6qlM6WQhyBENEj2m0QAP79wJ2RKiAeTacNik05Py7wyWigM2OS8aigk1cmWbm2vIAV+b4SS8MUDzupn0AvdY4Mab0lrZvutgEfE7Bl9Doa5RLghax0QG+HnAUT638CoSjNtVIciugBfKvz4NlR1MnflcA4mybQALmOhObqp6eJv5ByeaYMdUTLL1BVW2hb3HkDvwUSw6zB3Hu8IEPTWwXI/2R5JYfXifRw+HyPyH5HHXaZ4+xfRuZ2d8BAxveIvoVUhGZ0jAv/JnmBpjAoZluhf/6Hh3WWYOilATP1Wqhue6tU8EBs5kncz0ebi7LhwTaTdWCGoBQGHO01mAMXzDChgbyChsOnIutKR9eB4FUI4uUSAAtoXheIxt/6EeIpwsCSzboMBYXWcZeKVYYMGX+ne+6Q2+alpVEYmazWAK6ViZvgPVGaEixHuylk/1xnz9zGbV0zsQQVuU+FZXi9rDSxj9Si9LWmCxzD4CzubJiJ2OVRThd4ssvBDvnV+LdoyF5we66JPnwOKwPo40QtiGGuZb3v25AnQc9FG5itf/LnACRAva1VhV2/CXs1SarkW9sYOsQsLyE9PGVkZYTBUxcveTAVzed6S7RHx3h5nzumX2Cvn01a5mGV1cf2uaw57IOFquk366rR88bn8SqdVGtmcFwK9LoQcqTvU+eKkdwhx9KXFBdCqNzRDHpRTupJTJdT/PJgdTq9mTcc9Of0Dx/cCgXSJ1OaaJW36wGFraRnqTLYrrfYcjsj2PU/PZOUtaRx4oMMf/+UDQqWoYNncTQRmRwGJq4Jcwnf50rlTsoVKSVkGwm+MK8yeYbHOfH1P1HJPx2qcQVy/Eer2X8PPoIOz/4uOeew14BpoJ1z/z85x8OAYlVUEh5kA6n8Oieoy9UaLTOTtsg7CvnRTWx888cqYMgsJrAMeOTfq2Q4hlLdzWfYglaET+a0IHuIa57aF8RJXGXPT4mqM8zoTtpJPUrqLYYP/uD2G9wts2YXfno4j6rpAN5eKzY3aFmXvxDLqUyi36Z91I6e18f3h+SpcxTQ3dUsZ1zUZCTX7pzG7GQsa5ilPOfi8imI5gon3NeH1QOd6MiUOX+2IyOB+9d1JYrnvL0BObdnxZdDkpYUYvAEw6UAx33yq228yIcyqr8h257oL3HJCVgvMIL7a0IMISD/FRyrWR19ejyL+a4xuzOsGN8MssX3+OL92S2M/tMvU1J43Fwz0q2OcGt4LoihuLxgIDC+rcJQrDd1dmjj2UB+7AIY7ipwS4M6NPAZoFHGfmZY6ink9y80u3uO9RSSQqAxV+X50qasjihKZ0PQZt02tiQ/urF6qXGxWVgn/JS2TLhRhlBO34QIf0utGCq4134cWIHOJfoeyQNMKXED48QTpbsGgL70KrHiMAaL2rF/cuu8d0rGqwbeigBAowPmM+simnYF8UccDUDTpBQopcQAAA==',
    modern: 'data:image/webp;base64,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'
  };

  const TOPIC_BG_ART = {
    mechanics: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#b45309" stroke-width="1.8" opacity="0.9">
        <path d="M10 102 C 35 12, 85 12, 128 102" stroke-dasharray="4 4"/>
        <circle cx="38" cy="48" r="3.5" fill="#d97706" stroke="none"/>
        <circle cx="72" cy="30" r="3.5" fill="#d97706" stroke="none"/>
        <circle cx="106" cy="58" r="3.5" fill="#d97706" stroke="none"/>
        <line x1="10" y1="102" x2="170" y2="102" stroke-opacity="0.6"/>
      </g>
      <g transform="translate(132,70)" stroke="#92400e" stroke-width="2.4">
        <circle cx="0" cy="0" r="24" fill="rgba(217,119,6,0.12)"/>
        <circle cx="0" cy="0" r="9"/>
        <path d="M0 -30v6M0 24v6M-30 0h6M24 0h6M-21 -21l4.5 4.5M16.5 16.5l4.5 4.5M21 -21l-4.5 4.5M-16.5 16.5l-4.5 4.5" stroke-linecap="round"/>
      </g>
      <g transform="translate(94,94)" stroke="#b45309" stroke-width="2">
        <circle cx="0" cy="0" r="14" fill="rgba(245,158,11,0.12)"/>
        <circle cx="0" cy="0" r="5"/>
        <path d="M0 -18v4M0 14v4M-18 0h4M14 0h4" stroke-linecap="round"/>
      </g>
    </svg>`,
    fluids: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#047857" stroke-width="2" stroke-linecap="round">
        <path d="M-4 32 C 42 32, 68 18, 108 18 C 142 18, 158 34, 184 34"/>
        <path d="M-4 54 C 46 54, 68 38, 108 38 C 144 38, 158 56, 184 56"/>
        <path d="M-4 76 C 46 76, 70 90, 110 90 C 144 90, 158 76, 184 76"/>
        <path d="M-4 98 C 42 98, 70 110, 110 110 C 144 110, 158 98, 184 98"/>
      </g>
      <path d="M126 24 C 106 50, 96 64, 96 78 C 96 95, 109 106, 126 106 C 143 106, 156 95, 156 78 C 156 64, 146 50, 126 24Z" fill="rgba(16,185,129,0.18)" stroke="#065f46" stroke-width="2.2"/>
      <circle cx="118" cy="70" r="3" fill="#047857"/>
      <circle cx="144" cy="40" r="4" fill="rgba(16,185,129,0.3)" stroke="#047857" stroke-width="1.4"/>
      <circle cx="164" cy="64" r="2.8" fill="rgba(16,185,129,0.35)"/>
    </svg>`,
    waves: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="0" y1="64" x2="180" y2="64" stroke="#6d28d9" stroke-width="1.4" stroke-dasharray="4 4"/>
      <path d="M-4 64 C 18 14, 42 14, 64 64 C 86 114, 110 114, 132 64 C 154 14, 168 24, 184 54" stroke="#5b21b6" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-4 64 C 24 32, 48 32, 76 64 C 104 96, 128 96, 156 64 C 168 50, 176 44, 184 44" stroke="#7c3aed" stroke-width="1.7" stroke-dasharray="3 3" stroke-linecap="round"/>
      <circle cx="132" cy="64" r="28" stroke="#6d28d9" stroke-width="1.6" fill="rgba(139,92,246,0.10)"/>
      <line x1="132" y1="64" x2="152" y2="45" stroke="#5b21b6" stroke-width="2"/>
      <circle cx="30" cy="27" r="4" fill="#6d28d9"/>
      <circle cx="98" cy="101" r="4" fill="#6d28d9"/>
      <circle cx="152" cy="45" r="3.5" fill="#7c3aed"/>
    </svg>`,
    thermo: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#be123c" stroke-width="1.6" stroke-opacity="0.75">
        <line x1="12" y1="104" x2="108" y2="104"/>
        <line x1="12" y1="104" x2="12" y2="26"/>
        <path d="M22 30 C 32 72, 62 90, 106 94" stroke-width="2.4"/>
        <path d="M36 22 C 46 62, 74 78, 112 82" stroke-width="1.7" stroke-dasharray="4 3"/>
      </g>
      <g transform="translate(136,20)">
        <path d="M10 10 a10 10 0 0 1 20 0 v38 a18 18 0 1 1 -20 0 Z" fill="rgba(225,29,72,0.14)" stroke="#9f1239" stroke-width="2.2"/>
        <circle cx="20" cy="64" r="10" fill="rgba(225,29,72,0.45)"/>
        <line x1="20" y1="26" x2="20" y2="64" stroke="#be123c" stroke-width="5" stroke-linecap="round"/>
      </g>
      <path d="M118 28 C113 38, 123 44, 118 54" stroke="#e11d48" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M170 22 C165 32, 175 38, 170 48" stroke="#e11d48" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    electro: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#0369a1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M16 40 H44 L50 28 L58 52 L66 28 L74 52 L80 40 H108"/>
        <path d="M16 88 H58 M72 88 H108"/>
        <line x1="58" y1="70" x2="58" y2="106" stroke-width="2.6"/>
        <line x1="72" y1="70" x2="72" y2="106" stroke-width="2.6"/>
        <circle cx="16" cy="40" r="3" fill="#0369a1"/>
        <circle cx="16" cy="88" r="3" fill="#0369a1"/>
      </g>
      <circle cx="136" cy="64" r="34" stroke="#0284c7" stroke-width="1.8" stroke-dasharray="5 4" fill="rgba(14,165,233,0.08)"/>
      <path d="M142 30 L118 68 H134 L128 98 L156 58 H138 L142 30Z" fill="rgba(2,132,199,0.28)" stroke="#0c4a6e" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
    magnet: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#0f766e" stroke-width="1.6" stroke-dasharray="4 3">
        <ellipse cx="118" cy="62" rx="52" ry="34"/>
        <ellipse cx="118" cy="62" rx="38" ry="22"/>
        <ellipse cx="118" cy="62" rx="24" ry="12"/>
      </g>
      <g transform="translate(118,62) rotate(-18)">
        <path d="M-20 -26 V4 A20 20 0 0 0 20 4 V-26" stroke="#0d9488" stroke-width="11" fill="none"/>
        <path d="M-20 -26 V4 A20 20 0 0 0 0 24" stroke="#0f766e" stroke-width="11" fill="none"/>
        <rect x="-25.5" y="-32" width="11" height="10" rx="2" fill="#134e4a"/>
        <rect x="14.5" y="-32" width="11" height="10" rx="2" fill="#134e4a"/>
      </g>
      <path d="M14 40 C 38 14, 70 14, 92 38" stroke="#0d9488" stroke-width="1.8" stroke-dasharray="3 3"/>
      <path d="M18 86 C 42 110, 72 110, 94 86" stroke="#0d9488" stroke-width="1.8" stroke-dasharray="3 3"/>
    </svg>`,
    optics: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="0" y1="68" x2="72" y2="56" stroke="#065f46" stroke-width="3" stroke-linecap="round"/>
      <polygon points="88,18 52,98 124,98" fill="rgba(16,185,129,0.14)" stroke="#047857" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="106" y1="54" x2="184" y2="26" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
      <line x1="110" y1="62" x2="184" y2="46" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
      <line x1="113" y1="70" x2="184" y2="68" stroke="#10b981" stroke-width="4" stroke-linecap="round"/>
      <line x1="116" y1="78" x2="184" y2="88" stroke="#3b82f6" stroke-width="4" stroke-linecap="round"/>
      <line x1="119" y1="86" x2="184" y2="108" stroke="#8b5cf6" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    modern: `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(124,62)">
        <ellipse cx="0" cy="0" rx="52" ry="19" transform="rotate(0)" stroke="#6d28d9" stroke-width="1.9"/>
        <ellipse cx="0" cy="0" rx="52" ry="19" transform="rotate(58)" stroke="#7c3aed" stroke-width="1.9"/>
        <ellipse cx="0" cy="0" rx="52" ry="19" transform="rotate(118)" stroke="#9333ea" stroke-width="1.9"/>
        <circle cx="0" cy="0" r="11" fill="rgba(124,58,237,0.28)" stroke="#5b21b6" stroke-width="2"/>
        <circle cx="-3.5" cy="-2" r="3" fill="#6d28d9"/>
        <circle cx="3.5" cy="2" r="3" fill="#9333ea"/>
        <circle cx="52" cy="0" r="4.2" fill="#5b21b6"/>
        <circle cx="-27" cy="-42" r="4" fill="#7c3aed"/>
        <circle cx="-26" cy="43" r="4" fill="#9333ea"/>
      </g>
      <path d="M8 92 C22 72, 34 112, 48 92 C62 72, 74 112, 88 92" stroke="#7c3aed" stroke-width="1.6" stroke-dasharray="3 3"/>
    </svg>`
  };

  function renderIntroTopicGrid() {
    const grid = ensureRefTopicGrid();
    const _i18n = window.__PLAB_I18N__;
    if (!grid || !_i18n || !Array.isArray(_i18n.TOPIC_CLUSTERS)) return;
        const counts = {};
    SIMS.forEach(s => {
      const ck = _i18n.simTopicCluster(s);
      counts[ck] = (counts[ck] || 0) + 1;
    });
    grid.innerHTML = '';
    _i18n.TOPIC_CLUSTERS.forEach(c => {
      const cnt = counts[c.key] || 0;
      const title = c.label;
      const unit = T(cnt === 1 ? 'qa.simUnit' : 'qa.simUnitPlural');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ref-qcard ${topicColorClassMap[c.key] || 'q-sky'}` + (ilTopic === c.key ? ' active' : '');
      btn.dataset.ilTopic = c.key;
      btn.title = T('qa.filterTitle', cnt, title);
      const imgSrc = TOPIC_IMGS[c.key];
      const icoHtml = imgSrc ? `<img src="${imgSrc}" alt="${title}" loading="eager" decoding="async">` : (TOPIC_SVGS[c.key] || c.icon);
      const bgArt = TOPIC_BG_ART[c.key] || '';
      btn.innerHTML = `<div class="rq-bg-art" aria-hidden="true">${bgArt}</div><div class="rq-ico" aria-hidden="true">${icoHtml}</div><div class="rq-txt"><strong>${title}</strong><span>${cnt} ${unit}</span></div><span class="rq-arr">→</span>`;
      btn.addEventListener('click', () => {
        const next = (ilTopic === c.key) ? 'all' : c.key;
        setIlTopic(next, next !== 'all');
      });
      grid.appendChild(btn);
    });
  }

  document.addEventListener('plab:i18n-change', () => {
    const _i18n = window.__PLAB_I18N__;
    const gm = _i18n?.getGroupMode() || 'curriculum';
    activeGrade = 'all';
    ilGrade = 'all';
    ilTopic = 'all';
    try {
      localStorage.setItem('vl_thpt_grade', 'all');
      localStorage.setItem('vl_thpt_il_grade', 'all');
      localStorage.setItem('vl_thpt_il_topic', 'all');
    } catch (_) {}
    if (gm === 'topic' && ilSort === 'grade') {
      ilSort = 'topic';
      const sel = $('ilSortSelect'); if (sel) sel.value = 'topic';
    }
    window.__syncIlSortPicker__?.();
    document.querySelectorAll('.ref-qcard[data-il-grade]').forEach(btn => btn.classList.remove('active'));
    renderIntroTopicGrid();
    renderSidebar();
    if (typeof renderIntroLessonGrid === 'function') renderIntroLessonGrid();
    syncPlayUI();
    if (typeof window.__refreshHeroQuote__ === 'function') window.__refreshHeroQuote__();
    if (showingIntro) {
      $('topTitle').textContent = T('ui.overviewTitle');
      $('topSub').textContent = T('ui.overviewTop');
    } else if (SIMS[activeSimIdx]) {
      loadSim(activeSimIdx);
      if (_i18n?.translateContainerText) {
        ['controlPanel', 'statusText', 'hintChip'].forEach(id => {
          const el = $(id);
          if (el) _i18n.translateContainerText(el);
        });
      }
      if (typeof resizeCanvas === 'function') resizeCanvas();
    }
    const lbl = $('ilActiveLabel');
    if (lbl) lbl.textContent = T('catalog.allLabel');
    const clr = $('ilClearFilterBtn');
    if (clr) clr.hidden = true;
  });

  // Sortable & filterable Quick Access lesson grid on Page 0
  let ilGrade = (window.__PLAB_I18N__?.getGroupMode?.() === 'topic') ? 'all' : '12';
  let ilTopic = 'all';
  let ilSort = 'topic';
  try {
    const _sg = localStorage.getItem('vl_thpt_il_grade'); if (_sg) ilGrade = _sg;
    const _st = localStorage.getItem('vl_thpt_il_topic'); if (_st) ilTopic = _st;
    const _ss = localStorage.getItem('vl_thpt_il_sort');
    if (_ss && _ss !== 'order') ilSort = _ss;
    else if (window.__PLAB_I18N__?.getGroupMode?.() === 'curriculum') ilSort = 'grade';
  } catch (_) {}
  renderIntroTopicGrid();
  const gradeLabelMap = { KHTN: 'KHTN', '10': __t('s.b185e24c'), '11': __t('s.b16259cb'), '12': __t('s.2b3fb480'), CD: __t('s.e179c394'), DH: __t('s.5c29c525') };
  const gradeOrderMap = { KHTN: 0, '10': 1, '11': 2, '12': 3, CD: 4, DH: 5 };

  function renderIntroLessonGrid() {
    const grid = $('introLessonGrid');
    if (!grid) return;
    const _i18n = window.__PLAB_I18N__;
    const gm = _i18n?.getGroupMode() || 'curriculum';
    const countEl = $('ilCount');
    const rawQ = (searchInput?.value || '').trim();
    const qLow = rawQ.toLowerCase();
    const qNorm = typeof normSearchText === 'function' ? normSearchText(rawQ) : qLow;
    const matchGridSearch = (s) => {
      if (!qNorm) return true;
      const locTitle = _i18n ? _i18n.simTitle(s) : (s.title || '');
      const locTopic = _i18n ? _i18n.simTopic(s) : (s.topic || '');
      const formulasTxt = Array.isArray(s.formulas) ? s.formulas.join(' ') : '';
      const latexTxt = (typeof SIM_LATEX !== 'undefined' && Array.isArray(SIM_LATEX[s.id])) ? SIM_LATEX[s.id].join(' ') : '';
      const hay = [s.title || '', s.topic || '', locTitle, locTopic, s.hint || '', formulasTxt, latexTxt].join(' ');
      const hayNorm = typeof normSearchText === 'function' ? normSearchText(hay) : hay.toLowerCase();
      return hay.toLowerCase().includes(qLow) || hayNorm.includes(qNorm);
    };
    let list = SIMS.map((s, idx) => ({ s, idx })).filter(({ s }) => {
      if (gm === 'topic') {
        if (ilTopic !== 'all' && (!_i18n || _i18n.simTopicCluster(s) !== ilTopic)) return false;
      } else {
        if (ilGrade !== 'all' && s.grade !== ilGrade) return false;
      }
      if (typeof activeCat !== 'undefined' && activeCat !== 'all' && typeof simCategory === 'function' && simCategory(s) !== activeCat) return false;
      if (typeof activeKind !== 'undefined' && activeKind !== 'all' && typeof simKind === 'function' && simKind(s) !== activeKind) return false;
      return matchGridSearch(s);
    });
    const _clrBtn = $('ilClearFilterBtn');
    if (_clrBtn) {
      const hasAnyFilter = (gm === 'topic' ? ilTopic !== 'all' : ilGrade !== 'all')
        || (typeof activeCat !== 'undefined' && activeCat !== 'all')
        || (typeof activeKind !== 'undefined' && activeKind !== 'all')
        || !!rawQ;
      _clrBtn.hidden = !hasAnyFilter;
    }
    if (ilSort === 'title_asc') {
      list.sort((a, b) => {
        if (!!a.s.experimental !== !!b.s.experimental) return a.s.experimental ? 1 : -1;
        return (_i18n ? _i18n.simTitle(a.s) : a.s.title).localeCompare(_i18n ? _i18n.simTitle(b.s) : b.s.title, _i18n?.getLang().replace('_', '-'));
      });
    } else if (ilSort === 'title_desc') {
      list.sort((a, b) => {
        if (!!a.s.experimental !== !!b.s.experimental) return a.s.experimental ? 1 : -1;
        return (_i18n ? _i18n.simTitle(b.s) : b.s.title).localeCompare(_i18n ? _i18n.simTitle(a.s) : a.s.title, _i18n?.getLang().replace('_', '-'));
      });
    } else if (ilSort === 'topic') {
      list.sort((a, b) => {
        if (!!a.s.experimental !== !!b.s.experimental) return a.s.experimental ? 1 : -1;
        if (a.s.experimental && b.s.experimental) return a.idx - b.idx;
        if (_i18n && Array.isArray(_i18n.TOPIC_CLUSTERS)) {
          const ca = _i18n.TOPIC_CLUSTERS.findIndex(tc => tc.key === _i18n.simTopicCluster(a.s));
          const cb = _i18n.TOPIC_CLUSTERS.findIndex(tc => tc.key === _i18n.simTopicCluster(b.s));
          if (ca !== cb) return ca - cb;
          return a.idx - b.idx;
        }
        return (_i18n ? _i18n.simTopic(a.s) : a.s.topic).localeCompare(_i18n ? _i18n.simTopic(b.s) : b.s.topic, _i18n?.getLang().replace('_', '-')) || a.idx - b.idx;
      });
    } else if (ilSort === 'grade' && gm !== 'topic') {
      list.sort((a, b) => {
        if (!!a.s.experimental !== !!b.s.experimental) return a.s.experimental ? 1 : -1;
        if (a.s.experimental && b.s.experimental) return a.idx - b.idx;
        return (gradeOrderMap[a.s.grade] ?? 9) - (gradeOrderMap[b.s.grade] ?? 9) || a.idx - b.idx;
      });
    } else if (gm === 'topic' && _i18n && Array.isArray(_i18n.TOPIC_CLUSTERS)) {
      list.sort((a, b) => {
        if (!!a.s.experimental !== !!b.s.experimental) return a.s.experimental ? 1 : -1;
        if (a.s.experimental && b.s.experimental) return a.idx - b.idx;
        const ca = _i18n.TOPIC_CLUSTERS.findIndex(tc => tc.key === _i18n.simTopicCluster(a.s));
        const cb = _i18n.TOPIC_CLUSTERS.findIndex(tc => tc.key === _i18n.simTopicCluster(b.s));
        return (ca - cb) || (a.idx - b.idx);
      });
    } else {
      list.sort((a, b) => {
        if (!!a.s.experimental !== !!b.s.experimental) return a.s.experimental ? 1 : -1;
        return a.idx - b.idx;
      });
    }
    if (countEl) countEl.textContent = T('ui.count', list.length);
    grid.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column:1/-1;text-align:center;padding:34px 16px;border-radius:16px;border:1px dashed var(--border);color:var(--muted);font-size:14px;';
      empty.innerHTML = T('ui.noResultGrid');
      grid.appendChild(empty);
      return;
    }
    const useTopic = isTopicView();
    const createCard = (s, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'il-card' + (s.experimental ? ' is-exp' : '');
      const _dm = getSimDisplayMeta(s, idx);
      const gAttr = _dm.gAttr;
      card.dataset.g = gAttr;
      const _t = _i18n ? _i18n.simTitle(s) : s.title;
      let _tp = _i18n ? _i18n.simTopic(s) : s.topic;
      if (useTopic) {
        _tp = String(_tp || '').replace(/^(Đại học|University|Hochschule|ВУЗ)\s*[·•\-–]\s*/i, '');
      }
      const ADV_LABELS = { vi_VN: 'Nâng cao', en_US: 'Advanced', de_DE: 'Vertieft', ru_RU: 'Углубл.' };
      let badgeHtml = '';
      if (s.experimental) {
        badgeHtml = `<span class="il-badge" data-g="${gAttr}">${__t('exp.badge')}</span>`;
      } else if (useTopic) {
        if (s.grade === 'DH') {
          badgeHtml = `<span class="il-badge" data-g="DH">${ADV_LABELS[_i18n?.lang] || ADV_LABELS.vi_VN}</span>`;
        }
      } else {
        badgeHtml = `<span class="il-badge" data-g="${gAttr}">${T('ui.gradeShort.' + s.grade)}</span>`;
      }
      card.innerHTML = `${simThumbHtml(s.id, gAttr, _dm.num)}<div class="il-meta"><div class="il-title">${_t}</div><div class="il-sub">${badgeHtml}<span>${_tp}</span></div></div>`;
      card.addEventListener('click', () => loadSim(idx));
      return card;
    };

    const canGroupByTopic = useTopic && _i18n && Array.isArray(_i18n.TOPIC_CLUSTERS)
      && ilSort !== 'title_asc' && ilSort !== 'title_desc';

    const canGroupByGrade = !useTopic && ilSort === 'grade';
    const appendExpSection = () => {
      const expItems = list.filter(({ s }) => s.experimental);
      if (!expItems.length) return;
      const expIcon = window.IconKit ? window.IconKit.svg('flask', { size: 13 }) : '';
      const hdr = document.createElement('div');
      hdr.className = 'il-group-hdr';
      hdr.dataset.g = 'EXP';
      hdr.innerHTML = `<span class="il-gh-icon">${expIcon}</span><span class="il-gh-title">${__t('exp.groupHeader')}</span><span class="il-gh-count">${expItems.length}</span>`;
      grid.appendChild(hdr);
      expItems.forEach(({ s, idx }) => grid.appendChild(createCard(s, idx)));
    };

    if (canGroupByTopic) {
      _i18n.TOPIC_CLUSTERS.forEach((tc, ci) => {
        const groupItems = list.filter(({ s }) => !s.experimental && _i18n.simTopicCluster(s) === tc.key);
        if (!groupItems.length) return;
        const hdr = document.createElement('div');
        hdr.className = 'il-group-hdr';
        hdr.dataset.g = tc.colorGrade;
        hdr.innerHTML = `<span class="il-gh-icon">${tc.icon || ''}</span><span class="il-gh-title">${ci + 1}. ${tc.label}</span><span class="il-gh-count">${groupItems.length}</span>`;
        grid.appendChild(hdr);
        groupItems.forEach(({ s, idx }) => grid.appendChild(createCard(s, idx)));
      });
      appendExpSection();
    } else if (canGroupByGrade) {
      ['KHTN', '10', '11', '12', 'CD', 'DH'].forEach(gKey => {
        const groupItems = list.filter(({ s }) => !s.experimental && s.grade === gKey);
        if (!groupItems.length) return;
        const hdr = document.createElement('div');
        hdr.className = 'il-group-hdr';
        hdr.dataset.g = gKey;
        hdr.innerHTML = `<span class="il-gh-icon">${GRADE_ICON_SVG[gKey] || ''}</span><span class="il-gh-title">${T('ui.group.' + gKey)}</span><span class="il-gh-count">${groupItems.length}</span>`;
        grid.appendChild(hdr);
        groupItems.forEach(({ s, idx }) => grid.appendChild(createCard(s, idx)));
      });
      appendExpSection();
    } else {
      list.forEach(({ s, idx }) => grid.appendChild(createCard(s, idx)));
    }
  }

  const gradeFullNameMap = {
    all: __t('s.2312c343'),
    KHTN: __t('s.f83a3ea6'),
    '10': __t('s.6e5236cb'),
    '11': __t('s.a22c19fb'),
    '12': __t('s.3f79a113'),
    CD: __t('s.fe42a423'),
    DH: __t('s.c3841fa1')
  };

  function setIlGrade(g, scrollToGrid = false) {
    const _i18n = window.__PLAB_I18N__;
    ilGrade = g;
    ilTopic = 'all';
    try { localStorage.setItem('vl_thpt_il_grade', g); localStorage.setItem('vl_thpt_il_topic', 'all'); } catch (_) {}
    document.querySelectorAll('.ref-qcard[data-il-grade]').forEach(btn => {
      btn.classList.toggle('active', g !== 'all' && btn.dataset.ilGrade === g);
    });
    document.querySelectorAll('.ref-qcard[data-il-topic]').forEach(btn => btn.classList.remove('active'));
        const lbl = $('ilActiveLabel');
    if (lbl) lbl.textContent = g === 'all' ? T('catalog.allLabel') : T('ui.catalog', T('ui.gradeName.' + g));
    const clr = $('ilClearFilterBtn');
    if (clr) clr.hidden = (g === 'all');
    activeGrade = g;
    try { localStorage.setItem('vl_thpt_grade', g); } catch (_) {}
    document.querySelectorAll('#filterPills .pill').forEach(p => {
      p.classList.toggle('active', p.dataset.grade === g);
    });
    if (typeof renderSidebar === 'function') renderSidebar();
    renderIntroLessonGrid();
    if (scrollToGrid) $('lessonCatalogSec')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setIlTopic(t, scrollToGrid = false) {
    const _i18n = window.__PLAB_I18N__;
    ilTopic = t;
    ilGrade = 'all';
    try { localStorage.setItem('vl_thpt_il_topic', t); localStorage.setItem('vl_thpt_il_grade', 'all'); } catch (_) {}
    document.querySelectorAll('.ref-qcard[data-il-topic]').forEach(btn => {
      btn.classList.toggle('active', t !== 'all' && btn.dataset.ilTopic === t);
    });
    document.querySelectorAll('.ref-qcard[data-il-grade]').forEach(btn => btn.classList.remove('active'));
    const lbl = $('ilActiveLabel');
    if (lbl) lbl.textContent = t === 'all' ? T('catalog.allLabel') : T('ui.topic', T('topicCluster.' + t));
    const clr = $('ilClearFilterBtn');
    if (clr) clr.hidden = (t === 'all');
    renderIntroLessonGrid();
    if (scrollToGrid) $('lessonCatalogSec')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const _ilSortSel = $('ilSortSelect');
  const _ALLOWED_SORTS = ['topic', 'grade', 'title_asc', 'title_desc'];
  if (!_ALLOWED_SORTS.includes(ilSort)) ilSort = (window.__PLAB_I18N__?.getGroupMode?.() === 'curriculum') ? 'grade' : 'topic';
  if (_ilSortSel) _ilSortSel.value = ilSort;

  // Custom dropdown picker styled after .lang-picker (no native browser <select> popup)
  let _syncIlSortPicker = () => {};
  if (_ilSortSel) {
    const CHECK_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4l3.1 3.1 6.5-6.5"/></svg>';
    const picker = document.createElement('div');
    picker.id = 'ilSortPicker';
    picker.className = 'lang-picker il-sort-picker';
    picker.innerHTML =
      '<button type="button" class="lang-picker-btn" id="ilSortPickerBtn" aria-haspopup="listbox" aria-expanded="false">' +
        '<span class="lang-picker-label" id="ilSortPickerLabel"></span>' +
        '<svg class="lang-picker-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
          '<path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
      '</button>' +
      '<div class="lang-picker-menu" id="ilSortPickerMenu" role="listbox" aria-label="Sắp xếp bài học"></div>';
    _ilSortSel.insertAdjacentElement('afterend', picker);
    const pBtn = picker.querySelector('#ilSortPickerBtn');
    const pLbl = picker.querySelector('#ilSortPickerLabel');
    const pMenu = picker.querySelector('#ilSortPickerMenu');

    const closePicker = () => {
      picker.classList.remove('open');
      pBtn.setAttribute('aria-expanded', 'false');
    };
    _syncIlSortPicker = () => {
      const gmNow = window.__PLAB_I18N__?.getGroupMode?.() || 'curriculum';
      const curVal = _ilSortSel.value;
      const opts = Array.from(_ilSortSel.options).filter(o => !(gmNow === 'topic' && o.value === 'grade'));
      const activeOpt = opts.find(o => o.value === curVal) || opts[0];
      if (activeOpt) pLbl.textContent = activeOpt.textContent;
      pMenu.innerHTML = '';
      opts.forEach(o => {
        const isActive = o.value === curVal;
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'lang-picker-item' + (isActive ? ' active' : '');
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', isActive ? 'true' : 'false');
        item.innerHTML = `<span class="lang-picker-name">${o.textContent}</span>` + (isActive ? `<span class="lang-picker-check" aria-hidden="true">${CHECK_SVG}</span>` : '');
        item.addEventListener('click', () => {
          _ilSortSel.value = o.value;
          _ilSortSel.dispatchEvent(new Event('change', { bubbles: true }));
          closePicker();
          _syncIlSortPicker();
        });
        pMenu.appendChild(item);
      });
    };
    pBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !picker.classList.contains('open');
      document.querySelectorAll('.lang-picker.open').forEach(p => { if (p !== picker) p.classList.remove('open'); });
      picker.classList.toggle('open', willOpen);
      pBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) _syncIlSortPicker();
    });
    document.addEventListener('click', (e) => { if (!picker.contains(e.target)) closePicker(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && picker.classList.contains('open')) closePicker(); });
    _syncIlSortPicker();
  }
  window.__syncIlSortPicker__ = _syncIlSortPicker;

  _ilSortSel?.addEventListener('change', e => {
    ilSort = e.target.value;
    try { localStorage.setItem('vl_thpt_il_sort', ilSort); } catch (_) {}
    _syncIlSortPicker();
    if (typeof renderSidebar === 'function') renderSidebar();
    renderIntroLessonGrid();
  });
  $('ilResetBtn')?.addEventListener('click', () => {
    const isTopic = window.__PLAB_I18N__?.getGroupMode?.() === 'topic';
    ilSort = isTopic ? 'topic' : 'grade';
    const sel = $('ilSortSelect'); if (sel) sel.value = ilSort;
    _syncIlSortPicker();
    if (isTopic) setIlTopic('all', true);
    else setIlGrade('all', true);
  });
  $('ilClearFilterBtn')?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    const ds = document.getElementById('sbDrawerSearchInput');
    if (ds) ds.value = '';
    const scb = document.getElementById('searchClearBtn');
    if (scb) scb.hidden = true;
    activeCat = 'all';
    activeKind = 'all';
    activeGrade = 'all';
    $('catPills')?.querySelectorAll('.cat-pill').forEach(p => p.classList.toggle('active', p.dataset.cat === 'all'));
    $('kindPills')?.querySelectorAll('.cat-pill').forEach(p => p.classList.toggle('active', p.dataset.kind === 'all'));
    $('filterPills')?.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.grade === 'all'));
    try { localStorage.setItem('vl_thpt_kind', 'all'); localStorage.setItem('vl_thpt_grade', 'all'); } catch (_) {}
    if (window.__PLAB_I18N__?.getGroupMode() === 'topic') setIlTopic('all', false);
    else setIlGrade('all', false);
    if (typeof renderSidebar === 'function') renderSidebar();
  });
  document.querySelectorAll('.ref-qcard[data-il-grade]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.ilGrade;
      if (typeof window.__openStudyMaterials__ === 'function') {
        window.__openStudyMaterials__(target);
        return;
      }
      const next = (ilGrade === target) ? 'all' : target;
      setIlGrade(next, next !== 'all');
    });
  });

  // Rotating physicist quotes square card with illustrated SVG portraits
  (function initHeroQuotes() {
    const card = $('heroQuoteCard');
    if (!card) return;

    const PORTRAITS = {
      einstein: 'assets/portrait_einstein.webp',
      feynman: 'assets/portrait_feynman.webp',
      newton: 'assets/portrait_newton.webp',
      curie: 'assets/portrait_curie.webp',
      galileo: 'assets/portrait_galileo.webp',
      bohr: 'assets/portrait_bohr.webp',
      maxwell: 'assets/portrait_maxwell.webp',
      carnot: 'assets/portrait_carnot.webp',
      hawking: 'assets/portrait_hawking.webp',
      tesla: 'assets/portrait_tesla.webp',
      archimedes: 'assets/portrait_archimedes.webp',
      faraday: 'assets/portrait_faraday.webp',
      kepler: 'assets/portrait_kepler.webp',
      rutherford: 'assets/portrait_rutherford.webp',
      schrodinger: 'assets/portrait_schrodinger.webp',
      pascal: 'assets/portrait_pascal.webp',
      hooke: 'assets/portrait_hooke.webp',
      joule: 'assets/portrait_joule.webp',
      doppler: 'assets/portrait_doppler.webp',
      heisenberg: 'assets/portrait_heisenberg.webp',
      meitner: 'assets/portrait_meitner.webp',
      planck: 'assets/portrait_planck.webp',
      volta: 'assets/portrait_volta.webp',
      ohm: 'assets/portrait_ohm.webp',
      young: 'assets/portrait_young.webp',
      dirac: 'assets/portrait_dirac.webp'
    };

    const QUOTES = [
      { key: 'einstein', text: __t('s.0fb1b33f'), author: 'Albert Einstein', years: '1879 – 1955', tag: __t('s.14f5b746') },
      { key: 'feynman', text: __t('s.1349ebcc'), author: 'Richard Feynman', years: '1918 – 1988', tag: __t('s.4976aa66') },
      { key: 'newton', text: __t('s.6df80699'), author: 'Isaac Newton', years: '1643 – 1727', tag: __t('s.a8310a2a') },
      { key: 'curie', text: __t('s.166195a9'), author: 'Marie Curie', years: '1867 – 1934', tag: __t('s.83b6a421') },
      { key: 'galileo', text: __t('s.ea0dd0fb'), author: 'Galileo Galilei', years: '1564 – 1642', tag: __t('s.d98ba959') },
      { key: 'bohr', text: __t('s.c847d4d6'), author: 'Niels Bohr', years: '1885 – 1962', tag: __t('s.62100b90') },
      { key: 'maxwell', text: __t('s.4a2be9c4'), author: 'James C. Maxwell', years: '1831 – 1879', tag: __t('s.5373c000') },
      { key: 'carnot', text: __t('s.8c074b60'), author: 'Sadi Carnot', years: '1796 – 1832', tag: __t('s.133d513f') },
      { key: 'hawking', text: __t('s.39365225'), author: 'Stephen Hawking', years: '1942 – 2018', tag: __t('s.34bceb7c') },
      { key: 'tesla', text: __t('s.d854a635'), author: 'Nikola Tesla', years: '1856 – 1943', tag: __t('s.ee63b19f') },
      { key: 'archimedes', author: 'Archimedes', years: '287 – 212 TCN' },
      { key: 'faraday', author: 'Michael Faraday', years: '1791 – 1867' },
      { key: 'kepler', author: 'Johannes Kepler', years: '1571 – 1630' },
      { key: 'rutherford', author: 'Ernest Rutherford', years: '1871 – 1937' },
      { key: 'schrodinger', author: 'Erwin Schrödinger', years: '1887 – 1961' },
      { key: 'pascal', author: 'Blaise Pascal', years: '1623 – 1662' },
      { key: 'hooke', author: 'Robert Hooke', years: '1635 – 1703' },
      { key: 'joule', author: 'James Prescott Joule', years: '1818 – 1889' },
      { key: 'doppler', author: 'Christian Doppler', years: '1803 – 1853' },
      { key: 'heisenberg', author: 'Werner Heisenberg', years: '1901 – 1976' },
      { key: 'meitner', author: 'Lise Meitner', years: '1878 – 1968' },
      { key: 'einstein2', portrait: 'einstein', author: 'Albert Einstein', years: '1879 – 1955' },
      { key: 'feynman2', portrait: 'feynman', author: 'Richard Feynman', years: '1918 – 1988' },
      { key: 'newton2', portrait: 'newton', author: 'Isaac Newton', years: '1643 – 1727' },
      { key: 'curie2', portrait: 'curie', author: 'Marie Curie', years: '1867 – 1934' },
      { key: 'galileo2', portrait: 'galileo', author: 'Galileo Galilei', years: '1564 – 1642' },
      { key: 'bohr2', portrait: 'bohr', author: 'Niels Bohr', years: '1885 – 1962' },
      { key: 'maxwell2', portrait: 'maxwell', author: 'James C. Maxwell', years: '1831 – 1879' },
      { key: 'carnot2', portrait: 'carnot', author: 'Sadi Carnot', years: '1796 – 1832' },
      { key: 'hawking2', portrait: 'hawking', author: 'Stephen Hawking', years: '1942 – 2018' },
      { key: 'tesla2', portrait: 'tesla', author: 'Nikola Tesla', years: '1856 – 1943' },
      { key: 'planck', portrait: 'planck', author: 'Max Planck', years: '1858 – 1947' },
      { key: 'volta', portrait: 'volta', author: 'Alessandro Volta', years: '1745 – 1827' },
      { key: 'ohm', portrait: 'ohm', author: 'Georg Simon Ohm', years: '1789 – 1854' },
      { key: 'young', portrait: 'young', author: 'Thomas Young', years: '1773 – 1829' },
      { key: 'dirac', portrait: 'dirac', author: 'Paul Dirac', years: '1902 – 1984' },
    ];

    let qi = 0;
    let timer = null;
    const elText = $('hqText'), elAuthor = $('hqAuthor'), elYears = $('hqYears');
    const elTag = $('hqTag'), elPor = $('hqPortrait'), elIdx = $('hqIdx');

    const portraitCache = Object.create(null);
    function preloadPortrait(key) {
      const src = PORTRAITS[key];
      if (!src) return null;
      if (!portraitCache[key]) {
        const img = new Image();
        img.decoding = 'sync';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
        portraitCache[key] = img;
      }
      return portraitCache[key];
    }

    // Preload portrait đầu tiên ngay lập tức, các ảnh kế tiếp nạp nền để không nhấp nháy
    preloadPortrait(QUOTES[0].portrait || QUOTES[0].key);
    preloadPortrait(QUOTES[1].portrait || QUOTES[1].key);
    const warmAllPortraits = () => {
      Object.keys(PORTRAITS).forEach((k) => preloadPortrait(k));
    };
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(warmAllPortraits, { timeout: 1500 });
    } else {
      setTimeout(warmAllPortraits, 600);
    }

    let porImg = elPor ? elPor.querySelector('img') : null;
    function setPortrait(pKey, author) {
      if (!elPor) return;
      const src = PORTRAITS[pKey];
      if (!src) {
        if (porImg) porImg.style.visibility = 'hidden';
        return;
      }
      preloadPortrait(pKey);
      if (!porImg) {
        porImg = document.createElement('img');
        porImg.decoding = 'sync';
        porImg.loading = 'eager';
        elPor.innerHTML = '';
        elPor.appendChild(porImg);
      }
      porImg.alt = author || '';
      porImg.style.visibility = '';
      if (porImg.getAttribute('src') !== src) {
        porImg.src = src;
      }
    }

    let switchSeq = 0;
    function showQuote(nextIdx, animate = true) {
      qi = (nextIdx + QUOTES.length) % QUOTES.length;
      const q = QUOTES[qi];
      const pKey = q.portrait || q.key;
      const nextQ = QUOTES[(qi + 1) % QUOTES.length];
      preloadPortrait(nextQ.portrait || nextQ.key);
      const token = ++switchSeq;

      const apply = () => {
        if (token !== switchSeq) return;
        const _qe = { text: T(`quote.${q.key}.text`), tag: T(`quote.${q.key}.tag`) };
        if (elText) elText.textContent = _qe.text;
        if (elAuthor) elAuthor.textContent = q.author;
        if (elYears) elYears.textContent = q.years;
        if (elTag) elTag.textContent = _qe.tag;
        setPortrait(pKey, q.author);
        if (elIdx) elIdx.textContent = `${qi + 1}/${QUOTES.length}`;
      };

      if (!animate) { apply(); return; }
      card.classList.add('is-fading');
      const pre = preloadPortrait(pKey);
      const done = () => {
        if (token !== switchSeq) return;
        apply();
        card.classList.remove('is-fading');
      };
      setTimeout(() => {
        if (pre && !pre.complete) {
          pre.addEventListener('load', done, { once: true });
          pre.addEventListener('error', done, { once: true });
        } else {
          done();
        }
      }, 190);
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => {
        if (!document.hidden && introView && introView.classList.contains('open')) {
          showQuote(qi + 1, true);
        }
      }, 9500);
    }
    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    $('hqPrev')?.addEventListener('click', () => { showQuote(qi - 1, true); startAuto(); });
    $('hqNext')?.addEventListener('click', () => { showQuote(qi + 1, true); startAuto(); });
    card.addEventListener('mouseenter', stopAuto);
    card.addEventListener('mouseleave', startAuto);
    window.__PHYSICIST_PORTRAITS__ = PORTRAITS;
    window.__refreshHeroQuote__ = () => showQuote(qi, false);
    showQuote(0, false);
    startAuto();
  })();

  resizeCanvas();
  renderIntroLessonGrid();
  _suppressHashUpdate = true;
  try {
    loadIntro();
  } finally {
    _suppressHashUpdate = false;
  }
  function isOverlayRouteActive() {
    const b = document.body?.classList;
    if (b && (b.contains('mindmap-active') || b.contains('study-active') || b.contains('stories-active'))) return true;
    if (document.getElementById('desmosModal')?.classList.contains('open')) return true;
    if (document.getElementById('chemModal')?.classList.contains('open')) return true;
    if (document.getElementById('physConstBackdrop')?.classList.contains('open')) return true;
    return false;
  }
  let _hashSyncTimer = null;
  window.__onControlParamsChanged__ = () => {
    if (_suppressHashUpdate) return;
    if (_hashSyncTimer) clearTimeout(_hashSyncTimer);
    _hashSyncTimer = setTimeout(() => {
      if (_suppressHashUpdate || isOverlayRouteActive()) return;
      const simId = window.__getActiveSimId__?.();
      if (!simId) return;
      let targetHash = 'sim=' + simToSlug(simId);
      if (typeof api.getControlParams === 'function') {
        const params = api.getControlParams(false);
        const qs = new URLSearchParams(params).toString();
        if (qs) targetHash += '&' + qs;
      }
      setRouteHash(targetHash);
    }, 120);
  };
  let _didRestore = false;
  const _hasExplicitHashRoute = (() => {
    try {
      const { head, getParam } = parseRouteParams();
      const baiT = head.startsWith('bai=') ? head.slice(4) : getParam('bai');
      const simT = head.startsWith('sim=') ? head.slice(4) : getParam('sim');
      const tabT = (!head && getParam('tab')) ? getParam('tab') : head;
      return !!(baiT || simT || (tabT && tabT !== 'home'));
    } catch (_) { return false; }
  })();
  try {
    const rawRestore = sessionStorage.getItem('plab_restore_state_v1');
    if (rawRestore) {
      sessionStorage.removeItem('plab_restore_state_v1');
      // Always let an explicit URL hash (e.g. #math?fn=..., #chem, #sim=...) win over stale sessionStorage restore state
      if (!_hasExplicitHashRoute) {
        _didRestore = true;
        const st = JSON.parse(rawRestore);
        if (st && typeof st === 'object') {
          if (st.view === 'sim' && st.simId && typeof window.__openSimById__ === 'function') {
            window.__openSimById__(st.simId);
          }
          setTimeout(() => {
            if (st.navOrigin && typeof window.__restoreBackNavState__ === 'function') {
              window.__restoreBackNavState__(st.navOrigin);
            }
            if (st.view === 'stories' && typeof window.__openPhysicistStories__ === 'function') {
              window.__openPhysicistStories__(st.storyState?.storyId || st.storyState?.activeId, st.storyState || null);
            } else if (st.view === 'study' && typeof window.__openStudyMaterials__ === 'function') {
              window.__openStudyMaterials__();
            } else if (st.view === 'map' && typeof window.__openMindMap__ === 'function') {
              window.__openMindMap__();
            } else if (st.view === 'home' && typeof st.introScrollTop === 'number') {
              if (introView) introView.scrollTop = st.introScrollTop;
            }
          }, 160);
        }
      }
    }
  } catch (_) {}
  function scheduleHashRouteRestore() {
    if (_didRestore || !location.hash) return;
    const isOpenerReady = () => {
      const { head, getParam } = parseRouteParams();
      const tab = (!head && getParam('tab')) ? getParam('tab') : head;
      if (tab === 'mindmap') return typeof window.__openMindMap__ === 'function';
      if (tab === 'math' || tab === 'math/formulas') return typeof window.__openDesmosCalc__ === 'function';
      if (tab === 'chem' || tab === 'chem/ptable' || tab === 'chem/sims' || tab === 'chem/ref') return typeof window.__openChemHub__ === 'function';
      if (tab === 'study') return typeof window.__openStudyMaterials__ === 'function';
      if (tab === 'stories') return typeof window.__openPhysicistStories__ === 'function';
      if (tab === 'constants') return typeof window.__openPhysicsConstants__ === 'function';
      return true;
    };
    let tries = 0;
    const hideAfterPaint = (delayMs = 0) => {
      const done = () => {
        if (typeof window.__hidePreloader__ === 'function') {
          requestAnimationFrame(() => requestAnimationFrame(() => window.__hidePreloader__()));
        }
      };
      if (delayMs > 0) setTimeout(done, delayMs);
      else done();
    };
    const attempt = () => {
      if (!location.hash) {
        hideAfterPaint(0);
        return;
      }
      if (isOpenerReady() || tries >= 15) {
        applyHashRoute();
        const { head, getParam } = parseRouteParams();
        const tab = (!head && getParam('tab')) ? getParam('tab') : head;
        const needsTabDelay = tab === 'math' || tab === 'math/formulas' || tab === 'chem' || tab === 'chem/ptable' || tab === 'chem/sims' || tab === 'chem/ref';
        hideAfterPaint(needsTabDelay ? 60 : 0);
        return;
      }
      tries++;
      setTimeout(attempt, 80);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => setTimeout(attempt, 0), { once: true });
    } else {
      setTimeout(attempt, 0);
    }
  }
  // Mở lại phiên cũ nếu có; lần đầu giữ trang tổng quan Labs.
  if (!_didRestore && !_hasExplicitHashRoute && location.hash !== '#home') {
    const last = loadLastRoute();
    let opened = false;
    if (last?.view === 'bai' && last.baiId) {
      opened = openLessonById(last.baiId);
    } else if (last?.view === 'sim' && last.simId) {
      const index = findSimIndexBySlugOrId(last.simId);
      if (index >= 0) {
        loadSim(index);
        opened = true;
      }
    }
    if (opened && typeof window.__hidePreloader__ === 'function') {
      requestAnimationFrame(() => requestAnimationFrame(() => window.__hidePreloader__()));
    }
  }
  scheduleHashRouteRestore();
  window.addEventListener('kntt:ready', () => {
    if (typeof renderSidebar === 'function') renderSidebar();
  });

  // Default mode: Vietnamese browser/app defaults to GDPT 2018 (no onboarding modal)
  // Rotating 30 usage tips strip at the bottom of the home page
  (function initHomeTips() {
    const textEl = document.getElementById('psTipsText');
    const countEl = document.getElementById('psTipsCount');
    const prevBtn = document.getElementById('psTipsPrev');
    const nextBtn = document.getElementById('psTipsNext');
    const sec = document.getElementById('psTipsSec');
    if (!textEl || !countEl) return;

    const TIPS = [
      'Nhấn phím Space để chạy hoặc tạm dừng mô phỏng nhanh chóng.',
      'Lăn chuột trên khung mô phỏng để phóng to/thu nhỏ ngay tại vị trí con trỏ.',
      'Giữ chuột phải (hoặc kéo trực tiếp) trên khung mô phỏng để di chuyển góc nhìn.',
      'Nhấn Alt + ← hoặc nút Trang chủ trên thanh trên để quay về màn hình chính.',
      'Nhấn Esc để đóng nhanh cửa sổ cài đặt, máy tính đồ thị, Hóa học hoặc thoát trình chiếu.',
      'Bạn có thể chia sẻ đúng hàm số đang vẽ bằng cách sao chép đường dẫn #math?fn=...',
      'Trên máy tính đồ thị, dùng 2 ngón (pinch-to-zoom) để phóng to và kéo đồ thị trên điện thoại.',
      'Gõ tham số như a*sin(b*x + c) trong máy tính đồ thị để tự động tạo thanh trượt động.',
      'Bấm nút Play cạnh thanh trượt tham số để xem đồ thị biến thiên mượt mà theo thời gian.',
      'Trong máy tính đồ thị, nhập điểm dạng A=(1, 2) rồi kéo thả trực tiếp trên mặt phẳng tọa độ.',
      'Nhập bất phương trình dạng y <= x^2 + 1 để máy tính tự tô miền nghiệm trực quan.',
      'Dùng nút Thu gọn công cụ ở góc phải trên màn hình đồ thị để có không gian vẽ rộng hơn.',
      'Đổi nhanh giữa Sáng và Tối bằng nút Mặt trời / Mặt trăng ở góc trên bên phải.',
      'Ở thanh bên khi đang mở mô phỏng, bấm nút ≡ để quay lại menu điều hướng chính.',
      'Các nhóm bài trên thanh bên có thể bấm vào tiêu đề để thu gọn/mở rộng và tự nhớ trạng thái.',
      'Mở mục Cài đặt để bật/tắt âm thanh tương tác, hiệu ứng chuyển động và hình mờ (watermark).',
      'Tiếng Việt mặc định hiển thị theo chương trình GDPT 2018; bạn có thể đổi sang Theo chủ đề trong Cài đặt.',
      'Gõ từ khóa vào ô tìm kiếm trên trang chủ hoặc trong ngăn danh mục để lọc nhanh bài học.',
      'Dùng nút Sắp xếp ở góc phải danh mục bài để chuyển giữa Theo chủ đề, Khối lớp hoặc A → Z.',
      'Bấm vào một thẻ bài ở phần Đại học khi xem theo chủ đề — chúng được gắn nhãn đỏ "Nâng cao".',
      'Mở Sơ đồ học (Mindmap) để xem mối liên hệ giữa các kiến thức Vật lý từ cơ bản đến nâng cao.',
      'Trong mục Học liệu và Công thức, bạn có thể tra cứu nhanh chứng minh và sơ đồ thành phần.',
      'Mở Bảng Hằng số Vật lý (CODATA / SI 2019) từ thanh bên để tra nhanh các giá trị chuẩn.',
      'Khám phá mục Giai thoại để đọc các câu chuyện thú vị về những nhà Vật lý vĩ đại.',
      'Mở mục Hóa học để tra Bảng tuần hoàn tương tác và chuyển tab bằng URL #chem/ptable.',
      'Trong mô phỏng Thấu kính, dùng 3 nút mốc nhanh d < |f|, d = |f|, d = 2|f| để kiểm chứng ngay.',
      'Trong mô phỏng Khúc xạ, bấm nút i = i_gh để nhảy thẳng tới góc giới hạn phản xạ toàn phần.',
      'Kéo thả thanh trượt có kèm tiếng tích nhẹ giúp điều chỉnh chính xác từng giá trị thông số.',
      'Cuộn xuống dưới bảng điều khiển bên phải để mở mục Gợi ý khám phá và Phạm vi mô hình.',
      'Web hỗ trợ 4 ngôn ngữ (Tiếng Việt, English, Deutsch, Русский) — rất tiện để luyện đọc Vật lý ngoại ngữ.'
    ];

    let idx = 0;
    try {
      const saved = parseInt(localStorage.getItem('plab_home_tip_idx') || '0', 10);
      if (Number.isFinite(saved) && saved >= 0 && saved < TIPS.length) idx = saved;
    } catch (_) {}

    let timer = null;
    const renderTip = (nextIdx, save = false) => {
      idx = (nextIdx + TIPS.length) % TIPS.length;
      textEl.classList.remove('is-in');
      void textEl.offsetWidth;
      textEl.textContent = TIPS[idx];
      countEl.textContent = `${idx + 1} / ${TIPS.length}`;
      textEl.classList.add('is-in');
      if (save) {
        try { localStorage.setItem('plab_home_tip_idx', String(idx)); } catch (_) {}
      }
    };
    const startAuto = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (document.hidden || !showingIntro
          || document.getElementById('desmosModal')?.classList.contains('open')
          || document.getElementById('chemModal')?.classList.contains('open')
          || document.getElementById('physConstBackdrop')?.classList.contains('open')) return;
        renderTip(idx + 1, false);
      }, 6500);
    };

    prevBtn?.addEventListener('click', () => { renderTip(idx - 1, true); startAuto(); });
    nextBtn?.addEventListener('click', () => { renderTip(idx + 1, true); startAuto(); });
    sec?.addEventListener('mouseenter', () => { if (timer) { clearInterval(timer); timer = null; } });
    sec?.addEventListener('mouseleave', startAuto);

    renderTip(idx, false);
    startAuto();
  })();

  updateSimulationFrame();
})();

