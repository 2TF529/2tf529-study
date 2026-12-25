/* =========================================================
   js/physics-formulas.js — Sơ đồ tư duy Công thức Vật Lý
   Bố cục 2 bên đối xứng quanh tâm: mỗi lĩnh vực hiển thị trực tiếp
   tất cả công thức KaTeX. Bấm vào nhánh để mở/thu gọn; bấm vào
   từng công thức để mở thẻ chú thích tương tác từng thành phần.
   ========================================================= */
(function initPhysicsFormulas() {
  const DATA = Array.isArray(window.PHYSICS_FORMULAS) ? window.PHYSICS_FORMULAS : [];
  if (!DATA.length) return;

  const totalCount = DATA.reduce((acc, g) => acc + g.items.length, 0);

  function tr(key, fallback) {
    if (typeof window.__t === 'function') {
      const v = window.__t(key);
      if (v && v !== key) return v;
    }
    return fallback;
  }

  function branchLabel(g) {
    return g ? tr('formulas.branch.' + g.id, g.label) : '';
  }

  function getLang() {
    try {
      if (window.__PLAB_I18N__ && typeof window.__PLAB_I18N__.getLang === 'function') {
        return window.__PLAB_I18N__.getLang() || 'vi_VN';
      }
    } catch (_) {}
    return 'vi_VN';
  }

  function getLocItem(groupId, ii, raw) {
    if (!raw) return raw;
    const lang = getLang();
    if (lang === 'vi_VN') return raw;
    const pack = window.FORMULAS_I18N && window.FORMULAS_I18N[lang];
    const ov = pack && pack[groupId + ':' + ii];
    if (!ov) return raw;
    const [name, descs, note] = ov;
    const vars = Array.isArray(raw.vars)
      ? raw.vars.map((v, vi) => ({ ...v, desc: (Array.isArray(descs) && descs[vi]) || v.desc }))
      : raw.vars;
    return { ...raw, name: name || raw.name, vars, note: note !== undefined ? note : raw.note };
  }

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function renderTex(tex, display) {
    if (!tex) return '';
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(String(tex), {
          displayMode: !!display,
          throwOnError: false,
          strict: false
        });
      } catch (_e) { /* fall through */ }
    }
    if (typeof window.renderOfflineTex === 'function') {
      return window.renderOfflineTex(tex, display);
    }
    return String(tex);
  }

  function renderRichText(text) {
    if (!text) return '';
    return String(text).split(/(\$(?:\\.|[^$\\])+\$)/g).map(part => {
      if (part.length >= 2 && part.startsWith('$') && part.endsWith('$')) {
        return renderTex(part.slice(1, -1), false);
      }
      return escHtml(part);
    }).join('');
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Styles
  const oldStyle = document.getElementById('physicsFormulasStyle');
  if (oldStyle) oldStyle.remove();
  const st = document.createElement('style');
  st.id = 'physicsFormulasStyle';
  st.textContent = `
    .pf-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1200;
      background: rgba(15, 23, 42, 0.56);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 12px;
    }
    .pf-backdrop.open { display: flex; }
    .pf-modal {
      width: min(1360px, 100%);
      height: min(92vh, 900px);
      display: flex;
      flex-direction: column;
      border-radius: 22px;
      background: var(--bg-elev, #ffffff);
      color: var(--text, #0f2540);
      border: 1px solid var(--border, rgba(15, 37, 64, 0.14));
      box-shadow: 0 28px 64px -20px rgba(15, 23, 42, 0.45);
      overflow: hidden;
    }
    body.dark .pf-modal {
      background: #0f172a;
      color: #f1f5f9;
      border-color: rgba(148, 163, 184, 0.24);
    }
    .pf-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 18px;
      border-bottom: 1px solid var(--border, rgba(15, 37, 64, 0.1));
      background: linear-gradient(125deg,
        color-mix(in srgb, #059669 8%, var(--bg-elev, #fff)),
        color-mix(in srgb, #0284c7 6%, var(--bg-elev, #fff)));
      flex: 0 0 auto;
    }
    body.dark .pf-head {
      background: linear-gradient(125deg, rgba(6, 78, 59, 0.35), rgba(30, 58, 138, 0.28));
    }
    .pf-title-wrap h3 { margin: 0; font-size: 17.5px; font-weight: 800; letter-spacing: -0.01em; }
    .pf-title-wrap small { display: block; margin-top: 2px; font-size: 11.6px; color: var(--text-dim, #475569); }
    .pf-head-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .pf-mode-seg {
      display: inline-flex;
      padding: 3px;
      border-radius: 999px;
      background: var(--bg-input, #e2e8f0);
      border: 1px solid var(--border, rgba(15,37,64,0.12));
    }
    body.dark .pf-mode-seg { background: #1e293b; border-color: rgba(148,163,184,0.22); }
    .pf-mode-btn {
      border: none;
      background: transparent;
      color: var(--text-dim, #334155);
      font-size: 11.8px;
      font-weight: 700;
      padding: 5px 11px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .pf-mode-btn.active {
      background: #059669;
      color: #fff;
      box-shadow: 0 2px 8px rgba(5,150,105,0.28);
    }
    body.dark .pf-mode-btn { color: #cbd5e1; }
    body.dark .pf-mode-btn.active { background: #10b981; color: #022c22; }
    .pf-close {
      width: 34px; height: 34px; border-radius: 50%;
      border: 1px solid var(--border, rgba(15, 37, 64, 0.16));
      background: var(--bg-elev, #fff); color: var(--text, #0f2540);
      font-size: 19px; line-height: 1; cursor: pointer; flex: 0 0 auto;
      transition: transform 0.15s ease, background 0.15s ease;
    }
    .pf-close:hover { transform: scale(1.06); background: rgba(239, 68, 68, 0.12); color: #dc2626; }
    body.dark .pf-close { background: #1e293b; color: #f1f5f9; }

    .pf-toolbar {
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
      padding: 9px 18px;
      border-bottom: 1px solid var(--border, rgba(15, 37, 64, 0.08));
      background: var(--bg-elev, #fff);
      flex: 0 0 auto;
    }
    body.dark .pf-toolbar { background: #0f172a; }
    .pf-search {
      flex: 1 1 240px;
      padding: 7px 12px;
      border-radius: 10px;
      border: 1px solid var(--border, rgba(15, 37, 64, 0.16));
      background: var(--bg-input, #f8fafc);
      color: var(--text, #0f2540);
      font-size: 13px;
      outline: none;
    }
    .pf-search:focus { border-color: #059669; box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.14); }
    body.dark .pf-search { background: #1e293b; color: #f1f5f9; border-color: rgba(148, 163, 184, 0.24); }
    .pf-tb-btn {
      padding: 6px 10px;
      border-radius: 9px;
      border: 1px solid var(--border, rgba(15, 37, 64, 0.15));
      background: var(--bg-input, #f8fafc);
      color: var(--text, #0f2540);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .pf-tb-btn:hover { border-color: #059669; color: #059669; }
    body.dark .pf-tb-btn { background: #1e293b; color: #e2e8f0; border-color: rgba(148, 163, 184, 0.24); }
    .pf-zoom-lbl {
      font-size: 11.5px; font-weight: 700; min-width: 44px; text-align: center;
      color: var(--text-muted, #64748b);
      font-variant-numeric: tabular-nums;
    }

    /* Mind Map DOM + SVG Stage */
    .pf-stage {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      overflow: hidden;
      cursor: grab;
      user-select: none;
      touch-action: none;
      background:
        radial-gradient(circle at 1px 1px, rgba(15, 37, 64, 0.075) 1px, transparent 0) 0 0 / 26px 26px,
        linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
    }
    .pf-stage.dragging { cursor: grabbing; }
    body.dark .pf-stage {
      background:
        radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.12) 1px, transparent 0) 0 0 / 26px 26px,
        linear-gradient(180deg, #0b1220 0%, #0f172a 100%);
    }

    .pf-world {
      position: absolute;
      left: 0;
      top: 0;
      width: max-content;
      transform-origin: 0 0;
      padding: 40px 52px;
      display: block;
      will-change: transform;
    }
    .pf-edges-svg {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: visible;
      z-index: 0;
    }

    .pf-map-grid {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 76px;
    }
    .pf-side {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }
    .pf-center-col {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
    }
    .pf-root-orb {
      width: 148px;
      height: 148px;
      border-radius: 50%;
      border: 4px solid #ffffff;
      background: radial-gradient(circle at 30% 28%, #34d399 0%, #059669 52%, #0284c7 100%);
      color: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      cursor: pointer;
      box-shadow: 0 0 0 10px rgba(5, 150, 105, 0.14), 0 18px 42px -12px rgba(5, 150, 105, 0.55);
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .pf-root-orb:hover {
      transform: scale(1.04);
      box-shadow: 0 0 0 14px rgba(5, 150, 105, 0.18), 0 22px 46px -12px rgba(2, 132, 199, 0.58);
    }
    body.dark .pf-root-orb {
      border-color: #e2e8f0;
      box-shadow: 0 0 0 10px rgba(56, 189, 248, 0.14), 0 18px 42px -12px rgba(16, 185, 129, 0.5);
    }
    .pf-root-orb strong {
      font-size: 16px;
      font-weight: 900;
      line-height: 1.15;
      letter-spacing: 0.01em;
    }
    .pf-root-orb span {
      margin-top: 6px;
      font-size: 11px;
      font-weight: 700;
      opacity: 0.92;
      padding: 2px 9px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
    }

    /* Field branch row */
    .pf-branch {
      display: flex;
      align-items: center;
      gap: 44px;
    }
    .pf-branch.side-left {
      flex-direction: row-reverse;
    }
    .pf-branch.side-right {
      flex-direction: row;
    }
    .pf-branch-pill {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      border-radius: 999px;
      border: 2px solid #fff;
      background: var(--pf-c, #059669);
      color: #fff;
      font-size: 13.5px;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 8px 22px -10px var(--pf-c, #059669);
      transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
    }
    .pf-branch-pill:hover {
      transform: scale(1.03);
      box-shadow: 0 12px 26px -10px var(--pf-c, #059669);
    }
    .pf-branch-pill .pf-bp-cnt {
      font-size: 11px;
      font-weight: 800;
      padding: 1px 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.24);
    }
    .pf-branch-pill .pf-bp-tog {
      font-size: 14px;
      font-weight: 900;
      opacity: 0.9;
      margin-left: 2px;
    }
    body.dark .pf-branch-pill { border-color: rgba(255, 255, 255, 0.35); }
    .pf-branch.is-dim .pf-branch-pill { opacity: 0.25; }

    /* Formulas cluster for each branch — wide wrap so map is balanced instead of tall */
    .pf-leaves {
      display: flex;
      flex-wrap: wrap;
      gap: 9px;
      max-width: 960px;
      align-content: center;
    }
    .pf-branch.side-left .pf-leaves {
      justify-content: flex-end;
    }
    .pf-branch.side-right .pf-leaves {
      justify-content: flex-start;
    }
    .pf-branch.collapsed .pf-leaves {
      display: none;
    }

    .pf-leaf {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      padding: 7px 12px 8px;
      border-radius: 13px;
      background: #ffffff;
      color: #0f2540;
      border: 1.5px solid color-mix(in srgb, var(--pf-c, #059669) 48%, rgba(15, 37, 64, 0.14));
      box-shadow: 0 4px 12px -6px rgba(15, 23, 42, 0.18);
      cursor: pointer;
      max-width: 340px;
      text-align: center;
      transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease, background 0.14s ease, opacity 0.15s ease;
    }
    .pf-leaf:hover {
      transform: translateY(-2px);
      border-color: var(--pf-c, #059669);
      box-shadow: 0 8px 20px -8px var(--pf-c, #059669);
    }
    .pf-leaf.selected {
      background: color-mix(in srgb, var(--pf-c, #059669) 13%, #ffffff);
      border-color: var(--pf-c, #059669);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--pf-c, #059669) 28%, transparent);
    }
    .pf-leaf.is-dim {
      opacity: 0.18;
    }
    body.dark .pf-leaf {
      background: #13213a;
      color: #f1f5f9;
      border-color: color-mix(in srgb, var(--pf-c, #059669) 55%, rgba(148, 163, 184, 0.25));
    }
    body.dark .pf-leaf.selected {
      background: color-mix(in srgb, var(--pf-c, #059669) 24%, #13213a);
      border-color: var(--pf-c, #059669);
    }
    .pf-leaf-name {
      font-size: 10.5px;
      font-weight: 700;
      color: color-mix(in srgb, var(--pf-c, #059669) 82%, #334155);
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }
    body.dark .pf-leaf-name {
      color: color-mix(in srgb, var(--pf-c, #059669) 75%, #e2e8f0);
    }
    .pf-leaf-tex {
      font-size: 12.8px;
      line-height: 1.3;
      color: inherit;
      max-width: 100%;
      overflow-x: auto;
    }
    .pf-leaf-tex .katex { font-size: 1.02em; }

    .pf-hint {
      position: absolute; left: 12px; bottom: 12px;
      font-size: 11px; font-weight: 600;
      padding: 5px 10px; border-radius: 999px;
      background: rgba(255,255,255,0.9); color: #334155;
      border: 1px solid rgba(15,37,64,0.12);
      pointer-events: none;
      backdrop-filter: blur(6px);
      z-index: 4;
    }
    body.dark .pf-hint {
      background: rgba(15,23,42,0.9); color: #cbd5e1;
      border-color: rgba(148,163,184,0.22);
    }

    /* Floating Formula Component Inspector Card */
    .pf-detail {
      position: absolute;
      right: 14px;
      top: 14px;
      width: min(430px, calc(100% - 28px));
      max-height: calc(100% - 28px);
      overflow-y: auto;
      padding: 15px 16px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(15, 37, 64, 0.14);
      box-shadow: 0 22px 48px -18px rgba(15, 23, 42, 0.36);
      color: #0f2540;
      z-index: 6;
      user-select: text;
      cursor: default;
    }
    body.dark .pf-detail {
      background: rgba(15, 23, 42, 0.96);
      border-color: rgba(148, 163, 184, 0.26);
      color: #f1f5f9;
    }
    .pf-detail[hidden] { display: none; }
    .pf-d-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
    .pf-d-badge {
      font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;
      padding: 3px 9px; border-radius: 999px; color: #fff;
    }
    .pf-d-actions { display: flex; align-items: center; gap: 6px; }
    .pf-d-close {
      width: 24px; height: 24px; border-radius: 50%;
      border: 1px solid var(--border, rgba(15,37,64,0.16));
      background: var(--bg-input, #f1f5f9); color: inherit; font-size: 15px; line-height: 1; cursor: pointer;
    }
    .pf-d-title { margin: 0 0 8px; font-size: 16px; font-weight: 800; line-height: 1.28; }
    .pf-eq-box {
      padding: 10px 12px;
      border-radius: 12px;
      background: color-mix(in srgb, var(--pf-c, #059669) 8%, var(--bg-input, #f8fafc));
      border: 1px solid color-mix(in srgb, var(--pf-c, #059669) 28%, var(--border, rgba(15,37,64,0.1)));
      text-align: center;
      overflow-x: auto;
      font-size: 14px;
      margin-bottom: 10px;
    }
    .pf-eq-box .katex-display { margin: 2px 0 !important; }
    .pf-d-chips {
      display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px;
    }
    .pf-sym-chip {
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid color-mix(in srgb, var(--pf-c, #059669) 34%, var(--border, rgba(15,37,64,0.14)));
      background: var(--bg-input, #f8fafc);
      color: inherit;
      font-size: 12.5px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .pf-sym-chip:hover { border-color: var(--pf-c, #059669); transform: translateY(-1px); }
    .pf-sym-chip.active {
      background: var(--pf-c, #059669);
      border-color: var(--pf-c, #059669);
      color: #fff;
    }
    .pf-sym-chip.active .katex { color: #fff !important; }
    body.dark .pf-sym-chip { background: #1e293b; }
    .pf-active-var {
      padding: 8px 11px;
      border-radius: 11px;
      margin-bottom: 9px;
      background: color-mix(in srgb, var(--pf-c, #059669) 10%, var(--bg-input, #f8fafc));
      border-left: 3px solid var(--pf-c, #059669);
      font-size: 12.5px;
      line-height: 1.42;
    }
    .pf-vars-title {
      font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;
      color: var(--text-muted, #64748b); margin: 2px 0 4px;
    }
    .pf-var-row {
      display: grid; grid-template-columns: minmax(48px, auto) minmax(0, 1fr) auto;
      align-items: baseline; gap: 8px;
      font-size: 12px; line-height: 1.38;
      padding: 4px 6px; border-radius: 8px; cursor: pointer;
      border-bottom: 1px dashed color-mix(in srgb, var(--border, rgba(15,37,64,0.12)) 60%, transparent);
    }
    .pf-var-row:last-child { border-bottom: none; }
    .pf-var-row:hover { background: color-mix(in srgb, var(--pf-c, #059669) 6%, transparent); }
    .pf-var-row.active { background: color-mix(in srgb, var(--pf-c, #059669) 12%, transparent); font-weight: 600; }
    .pf-var-sym { font-weight: 700; white-space: nowrap; }
    .pf-var-desc { color: var(--text-dim, #334155); }
    body.dark .pf-var-desc { color: #cbd5e1; }
    .pf-var-unit {
      font-size: 10.5px; font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--text-muted, #64748b);
      padding: 1px 6px; border-radius: 6px;
      background: var(--bg-input, #f1f5f9); white-space: nowrap;
    }
    body.dark .pf-var-unit { background: #1e293b; color: #94a3b8; }
    .pf-proof-box {
      margin-top: 10px;
      padding: 9px 11px;
      border-radius: 12px;
      background: color-mix(in srgb, var(--pf-c, #059669) 6%, var(--bg-input, #f8fafc));
      border: 1px solid color-mix(in srgb, var(--pf-c, #059669) 24%, var(--border, rgba(15,37,64,0.1)));
    }
    body.dark .pf-proof-box {
      background: color-mix(in srgb, var(--pf-c, #059669) 10%, #0f172a);
      border-color: color-mix(in srgb, var(--pf-c, #059669) 34%, rgba(148,163,184,0.22));
    }
    .pf-proof-title {
      color: var(--pf-c, #059669) !important;
      margin: 0 0 6px !important;
    }
    .pf-proof-list {
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .pf-proof-step {
      font-size: 12px;
      line-height: 1.44;
      color: var(--text-dim, #1e293b);
    }
    body.dark .pf-proof-step { color: #e2e8f0; }
    .pf-proof-tex {
      margin-top: 3px;
      padding: 5px 8px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.72);
      overflow-x: auto;
      font-size: 12.2px;
    }
    .pf-proof-tex .katex-display { margin: 2px 0 !important; }
    body.dark .pf-proof-tex { background: rgba(15, 23, 42, 0.72); }
    .pf-note {
      margin-top: 8px;
      font-size: 11.5px; line-height: 1.4;
      padding: 6px 9px; border-radius: 9px;
      background: color-mix(in srgb, #f59e0b 9%, var(--bg-input, #fffbeb));
      color: #92400e;
      border: 1px solid color-mix(in srgb, #f59e0b 28%, transparent);
    }
    body.dark .pf-note { background: rgba(120, 53, 15, 0.28); color: #fde68a; }
    .pf-copy-btn {
      padding: 3px 8px; border-radius: 999px;
      border: 1px solid var(--border, rgba(15, 37, 64, 0.14));
      background: var(--bg-input, #f8fafc); color: var(--text-dim, #475569);
      font-size: 10.5px; font-weight: 700; cursor: pointer; white-space: nowrap;
    }
    .pf-copy-btn:hover { border-color: #059669; color: #059669; }
    .pf-copy-btn.copied { background: #059669; border-color: #059669; color: #fff; }
    body.dark .pf-copy-btn { background: #1e293b; color: #cbd5e1; }

    /* List view */
    .pf-list-wrap {
      flex: 1 1 auto; overflow-y: auto; padding: 14px 18px 22px;
    }
    .pf-list-wrap[hidden] { display: none; }
    .pf-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
    .pf-pill {
      padding: 5px 11px; border-radius: 999px;
      border: 1px solid var(--border, rgba(15, 37, 64, 0.14));
      background: var(--bg-input, #f8fafc); color: var(--text-dim, #334155);
      font-size: 12px; font-weight: 700; cursor: pointer;
    }
    .pf-pill.active { background: #059669; border-color: #059669; color: #fff; }
    body.dark .pf-pill { background: #1e293b; color: #cbd5e1; }
    .pf-section { margin-bottom: 20px; }
    .pf-sec-head { display: flex; align-items: center; gap: 8px; margin: 0 0 10px; font-size: 14px; font-weight: 800; }
    .pf-sec-dot { width: 10px; height: 10px; border-radius: 50%; }
    .pf-sec-count { font-size: 11px; font-weight: 700; color: var(--text-muted, #64748b); padding: 2px 7px; border-radius: 999px; background: var(--bg-input, #f1f5f9); }
    body.dark .pf-sec-count { background: #1e293b; }
    .pf-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
    .pf-card {
      display: flex; flex-direction: column; gap: 8px;
      padding: 12px 14px; border-radius: 15px;
      border: 1px solid var(--border, rgba(15, 37, 64, 0.12));
      background: var(--bg-elev, #fff);
    }
    body.dark .pf-card { background: #131f33; border-color: rgba(148,163,184,0.2); }
    .pf-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .pf-card-name { font-size: 13.5px; font-weight: 800; line-height: 1.3; }
    .pf-empty { text-align: center; padding: 34px 16px; color: var(--text-muted, #64748b); }
    @media (max-width: 760px) {
      .pf-grid { grid-template-columns: 1fr; }
      .pf-backdrop { padding: 6px; }
      .pf-modal { height: 95vh; border-radius: 16px; }
      .pf-detail { top: auto; bottom: 10px; right: 10px; left: 10px; width: auto; max-height: 56%; }
      .pf-hint { display: none; }
    }
  `;
  document.head.appendChild(st);

  // Modal DOM
  const existingBackdrop = document.getElementById('formulasModal');
  if (existingBackdrop) existingBackdrop.remove();
  const backdrop = document.createElement('div');
  backdrop.className = 'pf-backdrop';
  backdrop.id = 'formulasModal';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Sơ đồ tư duy Công thức Vật Lý');
  backdrop.innerHTML = `
    <div class="pf-modal">
      <div class="pf-head">
        <div class="pf-title-wrap">
          <h3>Sơ đồ tư duy Công thức Vật Lý</h3>
          <small>${totalCount} công thức cốt lõi · ${DATA.length} lĩnh vực · Hiện trực tiếp công thức theo từng lĩnh vực, bấm để xem chú thích từng thành phần</small>
        </div>
        <div class="pf-head-right">
          <div class="pf-mode-seg" role="tablist">
            <button type="button" class="pf-mode-btn active" data-mode="map">Sơ đồ tư duy</button>
            <button type="button" class="pf-mode-btn" data-mode="list">Danh sách</button>
          </div>
          <button type="button" class="pf-close" id="pfCloseBtn" title="Đóng (Esc)" aria-label="Đóng">×</button>
        </div>
      </div>
      <div class="pf-toolbar">
        <input type="text" class="pf-search" id="pfSearchInput" placeholder="Tìm công thức, lĩnh vực, ký hiệu (vd: Newton, Bernoulli, ω, λ)...">
        <button type="button" class="pf-tb-btn" id="pfExpandAllBtn">Mở hết</button>
        <button type="button" class="pf-tb-btn" id="pfCollapseAllBtn">Thu gọn</button>
        <button type="button" class="pf-tb-btn" id="pfZoomOutBtn" title="Thu nhỏ">−</button>
        <span class="pf-zoom-lbl" id="pfZoomLbl">100%</span>
        <button type="button" class="pf-tb-btn" id="pfZoomInBtn" title="Phóng to">+</button>
        <button type="button" class="pf-tb-btn" id="pfCenterBtn" title="Căn giữa & vừa màn hình">⌖ Căn giữa</button>
      </div>
      <div class="pf-stage" id="pfStage">
        <div class="pf-world" id="pfWorld">
          <svg class="pf-edges-svg" id="pfEdgesSvg" aria-hidden="true"></svg>
          <div class="pf-map-grid" id="pfMapGrid"></div>
        </div>
        <div class="pf-hint">Bấm công thức để xem chú thích từng ký hiệu · Bấm tên lĩnh vực để mở/thu gọn · Kéo để di chuyển · Cuộn để phóng to</div>
        <aside class="pf-detail" id="pfDetailCard" hidden></aside>
      </div>
      <div class="pf-list-wrap" id="pfListWrap" hidden>
        <div class="pf-pills" id="pfPills"></div>
        <div id="pfListBody"></div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const stage = backdrop.querySelector('#pfStage');
  const world = backdrop.querySelector('#pfWorld');
  const edgesSvg = backdrop.querySelector('#pfEdgesSvg');
  const mapGrid = backdrop.querySelector('#pfMapGrid');
  const detailCard = backdrop.querySelector('#pfDetailCard');
  const listWrap = backdrop.querySelector('#pfListWrap');
  const pillsEl = backdrop.querySelector('#pfPills');
  const listBodyEl = backdrop.querySelector('#pfListBody');
  const searchEl = backdrop.querySelector('#pfSearchInput');
  const zoomLbl = backdrop.querySelector('#pfZoomLbl');

  let viewMode = 'map';
  let activeCat = 'all';
  // Expand ALL branches by default so every field shows its actual formulas immediately
  const expanded = new Set(DATA.map(g => g.id));
  let selectedId = null;

  // Camera
  let camX = 0, camY = 0, zoom = 0.65;
  const formulaMap = new Map();

  function itemMatches(group, item, q) {
    if (!q) return true;
    const hay = norm([
      group.label, item.name, item.tex, item.note || '',
      ...(item.vars || []).map(v => `${v.sym} ${v.desc} ${v.unit}`)
    ].join(' '));
    return hay.includes(q);
  }

  function applyTransform() {
    world.style.transform = `translate(${camX}px, ${camY}px) scale(${zoom})`;
    if (zoomLbl) zoomLbl.textContent = `${Math.round(zoom * 100)}%`;
  }

  function renderBranchHtml(group, side, q) {
    const branchMatch = !q || norm(group.label).includes(q) || group.items.some(it => itemMatches(group, it, q));
    const isOpen = expanded.has(group.id) || (!!q && group.items.some(it => itemMatches(group, it, q)));
    const leavesHtml = group.items.map((rawItem, ii) => {
      const item = getLocItem(group.id, ii, rawItem);
      const fid = `f:${group.id}:${ii}`;
      formulaMap.set(fid, { id: fid, group, item });
      const matched = itemMatches(group, item, q);
      const isSel = selectedId === fid;
      return `
        <button type="button" class="pf-leaf${isSel ? ' selected' : ''}${q && !matched ? ' is-dim' : ''}" data-fid="${fid}" style="--pf-c:${group.color}" title="${escHtml(item.name)}">
          <span class="pf-leaf-name">${escHtml(item.name)}</span>
          <span class="pf-leaf-tex">${renderTex(item.tex, false)}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="pf-branch side-${side}${isOpen ? '' : ' collapsed'}${q && !branchMatch ? ' is-dim' : ''}" data-gid="${group.id}" style="--pf-c:${group.color}">
        <button type="button" class="pf-branch-pill" data-toggle="${group.id}" title="${escHtml(branchLabel(group))}">
          <span>${escHtml(branchLabel(group))}</span>
          <span class="pf-bp-cnt">${group.items.length}</span>
          <span class="pf-bp-tog">${isOpen ? '−' : '+'}</span>
        </button>
        <div class="pf-leaves">${leavesHtml}</div>
      </div>
    `;
  }

  function drawEdges() {
    const worldRect = world.getBoundingClientRect();
    if (!worldRect.width || !worldRect.height || zoom <= 0) return;

    const toLocal = (el) => {
      const r = el.getBoundingClientRect();
      return {
        x: (r.left - worldRect.left) / zoom,
        y: (r.top - worldRect.top) / zoom,
        w: r.width / zoom,
        h: r.height / zoom,
        cx: (r.left - worldRect.left + r.width / 2) / zoom,
        cy: (r.top - worldRect.top + r.height / 2) / zoom
      };
    };

    const rootEl = world.querySelector('.pf-root-orb');
    if (!rootEl) return;
    const rb = toLocal(rootEl);

    const wW = Math.ceil(world.offsetWidth);
    const wH = Math.ceil(world.offsetHeight);
    edgesSvg.setAttribute('viewBox', `0 0 ${wW} ${wH}`);
    edgesSvg.setAttribute('width', String(wW));
    edgesSvg.setAttribute('height', String(wH));

    const parts = [];
    world.querySelectorAll('.pf-branch').forEach(brEl => {
      const gid = brEl.dataset.gid;
      const group = DATA.find(g => g.id === gid);
      if (!group) return;
      const isLeft = brEl.classList.contains('side-left');
      const pillEl = brEl.querySelector('.pf-branch-pill');
      if (!pillEl) return;
      const pb = toLocal(pillEl);
      const isDim = brEl.classList.contains('is-dim');

      // Root -> Branch curve
      const x1 = isLeft ? rb.x : rb.x + rb.w;
      const y1 = rb.cy;
      const x2 = isLeft ? pb.x + pb.w : pb.x;
      const y2 = pb.cy;
      const dx = Math.abs(x2 - x1) * 0.52;
      const c1x = isLeft ? x1 - dx : x1 + dx;
      const c2x = isLeft ? x2 + dx : x2 - dx;
      parts.push(`<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${y1.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${group.color}" stroke-width="3" stroke-linecap="round" opacity="${isDim ? 0.16 : 0.72}" />`);

      // Branch -> Formula cards curves
      if (!brEl.classList.contains('collapsed')) {
        const bx = isLeft ? pb.x : pb.x + pb.w;
        const by = pb.cy;
        brEl.querySelectorAll('.pf-leaf').forEach(leafEl => {
          const lb = toLocal(leafEl);
          const lx = isLeft ? lb.x + lb.w : lb.x;
          const ly = lb.cy;
          const ldx = Math.max(24, Math.abs(lx - bx) * 0.45);
          const lc1x = isLeft ? bx - ldx : bx + ldx;
          const lc2x = isLeft ? lx + ldx : lx - ldx;
          const leafDim = leafEl.classList.contains('is-dim');
          parts.push(`<path d="M ${bx.toFixed(1)} ${by.toFixed(1)} C ${lc1x.toFixed(1)} ${by.toFixed(1)}, ${lc2x.toFixed(1)} ${ly.toFixed(1)}, ${lx.toFixed(1)} ${ly.toFixed(1)}" fill="none" stroke="${group.color}" stroke-width="1.5" opacity="${leafDim ? 0.12 : 0.42}" />`);
        });
      }
    });

    edgesSvg.innerHTML = parts.join('');
  }

  function fitToStage(maxZoom = 0.96) {
    const sRect = stage.getBoundingClientRect();
    const wW = world.offsetWidth;
    const wH = world.offsetHeight;
    if (!sRect.width || !sRect.height || !wW || !wH) return;
    const pad = 20;
    const zx = (sRect.width - pad * 2) / wW;
    const zy = (sRect.height - pad * 2) / wH;
    zoom = Math.max(0.28, Math.min(maxZoom, Math.min(zx, zy)));
    camX = (sRect.width - wW * zoom) / 2;
    camY = (sRect.height - wH * zoom) / 2;
    applyTransform();
    drawEdges();
  }

  function renderMap(shouldFit = false) {
    const q = norm(searchEl.value.trim());
    formulaMap.clear();
    const half = Math.ceil(DATA.length / 2);
    const leftGroups = DATA.slice(0, half);
    const rightGroups = DATA.slice(half);

    mapGrid.innerHTML = `
      <div class="pf-side pf-side-left">
        ${leftGroups.map(g => renderBranchHtml(g, 'left', q)).join('')}
      </div>
      <div class="pf-center-col">
        <button type="button" class="pf-root-orb" id="pfRootOrb" title="${escHtml(tr('formulas.expandAll', 'Mở hết'))} / ${escHtml(tr('formulas.collapseAll', 'Thu gọn'))}">
          <strong>${escHtml(tr('formulas.orbTitle', 'CÔNG THỨC\nVẬT LÝ')).replace(/\n/g, '<br>')}</strong>
          <span>${escHtml(tr('formulas.orbSub', '{n} · {g} lĩnh vực').replace('{n}', totalCount).replace('{g}', DATA.length))}</span>
        </button>
      </div>
      <div class="pf-side pf-side-right">
        ${rightGroups.map(g => renderBranchHtml(g, 'right', q)).join('')}
      </div>
    `;

    requestAnimationFrame(() => {
      if (shouldFit) fitToStage();
      else { applyTransform(); drawEdges(); }
    });
  }

  function showFormulaDetail(entry) {
    const { group, item, id } = entry;
    selectedId = id;
    world.querySelectorAll('.pf-leaf.selected').forEach(el => el.classList.remove('selected'));
    world.querySelector(`[data-fid="${CSS.escape ? CSS.escape(id) : id}"]`)?.classList.add('selected');

    let activeIdx = 0;
    const renderCard = () => {
      const vars = item.vars || [];
      const cur = vars[activeIdx] || vars[0];
      const proofKey = id.replace(/^f:/, '');
      const rawProofs = (window.PHYSICS_PROOFS && window.PHYSICS_PROOFS[proofKey]) || [];
      const curLang = getLang();
      const proofPack = curLang !== 'vi_VN' && window.FORMULAS_PROOFS_I18N && window.FORMULAS_PROOFS_I18N[curLang];
      const proofTexts = proofPack && proofPack[proofKey];
      const proofs = rawProofs.map((st, pi) => ({
        ...st,
        text: (Array.isArray(proofTexts) && proofTexts[pi]) || st.text
      }));
      const copyTxt = tr('formulas.copyTex', 'Chép TeX');
      const copiedTxt = tr('formulas.copied', 'Đã chép!');
      const closeTxt = tr('formulas.close', 'Đóng');
      const clickHint = tr('formulas.clickSymHint', 'Bấm vào ký hiệu để xem chú thích');
      const allVarsTxt = tr('formulas.allVars', 'Tất cả thành phần');
      const proofTitleTxt = tr('formulas.proofTitle', 'Cách chứng minh chi tiết');
      detailCard.style.setProperty('--pf-c', group.color);
      detailCard.innerHTML = `
        <div class="pf-d-head">
          <span class="pf-d-badge" style="background:${group.color}">${escHtml(branchLabel(group))}</span>
          <div class="pf-d-actions">
            <button type="button" class="pf-copy-btn" id="pfDetailCopy">${escHtml(copyTxt)}</button>
            <button type="button" class="pf-d-close" id="pfDetailClose" title="${escHtml(closeTxt)}">×</button>
          </div>
        </div>
        <h4 class="pf-d-title">${escHtml(item.name)}</h4>
        <div class="pf-eq-box">${renderTex(item.tex, true)}</div>
        ${vars.length ? `
          <div class="pf-vars-title">${escHtml(clickHint)}</div>
          <div class="pf-d-chips">
            ${vars.map((v, idx) =>
              `<button type="button" class="pf-sym-chip${idx === activeIdx ? ' active' : ''}" data-vi="${idx}">${renderTex(v.sym, false)}</button>`
            ).join('')}
          </div>
          ${cur ? `
            <div class="pf-active-var">
              <b>${renderTex(cur.sym, false)}</b>: ${renderRichText(cur.desc)}
              <span class="pf-var-unit" style="margin-left:6px">${escHtml(cur.unit)}</span>
            </div>
          ` : ''}
          <div class="pf-vars-title">${escHtml(allVarsTxt)}</div>
          ${vars.map((v, idx) => `
            <div class="pf-var-row${idx === activeIdx ? ' active' : ''}" data-vi="${idx}">
              <span class="pf-var-sym">${renderTex(v.sym, false)}</span>
              <span class="pf-var-desc">${renderRichText(v.desc)}</span>
              <span class="pf-var-unit">${escHtml(v.unit)}</span>
            </div>
          `).join('')}
        ` : ''}
        ${proofs.length ? `
          <div class="pf-proof-box">
            <div class="pf-vars-title pf-proof-title">${escHtml(proofTitleTxt)}</div>
            <ol class="pf-proof-list">
              ${proofs.map((st, idx) => `
                <li class="pf-proof-step">
                  <div class="pf-proof-text">${renderRichText(st.text || '')}</div>
                  ${st.tex ? `<div class="pf-proof-tex">${renderTex(st.tex, true)}</div>` : ''}
                </li>
              `).join('')}
            </ol>
          </div>
        ` : ''}
        ${item.note ? `<div class="pf-note">${window.IconKit ? window.IconKit.svg('bulb', { size: 14 }) + ' ' : ''}${renderRichText(item.note)}</div>` : ''}
      `;
      detailCard.hidden = false;

      detailCard.querySelector('#pfDetailClose')?.addEventListener('click', () => {
        detailCard.hidden = true;
        selectedId = null;
        world.querySelectorAll('.pf-leaf.selected').forEach(el => el.classList.remove('selected'));
      });
      detailCard.querySelector('#pfDetailCopy')?.addEventListener('click', e => {
        navigator.clipboard?.writeText(item.tex || '').catch(() => {});
        const b = e.currentTarget; b.textContent = copiedTxt; b.classList.add('copied');
        setTimeout(() => { b.textContent = copyTxt; b.classList.remove('copied'); }, 1400);
      });
      detailCard.querySelectorAll('[data-vi]').forEach(el => {
        el.addEventListener('click', () => {
          activeIdx = parseInt(el.dataset.vi, 10) || 0;
          renderCard();
        });
      });
    };

    renderCard();
  }

  // Pan & Zoom interactions on stage — allows starting a drag even over a formula card
  let dragging = false, moved = false, startX = 0, startY = 0, baseCamX = 0, baseCamY = 0, downTarget = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pf-detail')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    moved = false;
    downTarget = e.target;
    startX = e.clientX; startY = e.clientY;
    baseCamX = camX; baseCamY = camY;
    stage.classList.add('dragging');
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 5) moved = true;
    camX = baseCamX + dx;
    camY = baseCamY + dy;
    applyTransform();
  });
  stage.addEventListener('pointerup', () => {
    if (!dragging) return;
    const wasMoved = moved;
    const tgt = downTarget;
    dragging = false;
    downTarget = null;
    stage.classList.remove('dragging');
    if (!wasMoved && tgt) {
      const leafBtn = tgt.closest('[data-fid]');
      if (leafBtn) {
        const entry = formulaMap.get(leafBtn.dataset.fid);
        if (entry) showFormulaDetail(entry);
        return;
      }
      const togBtn = tgt.closest('[data-toggle]');
      if (togBtn) {
        const gid = togBtn.dataset.toggle;
        if (expanded.has(gid)) expanded.delete(gid);
        else expanded.add(gid);
        renderMap(false);
        return;
      }
      if (tgt.closest('#pfRootOrb')) {
        if (expanded.size === DATA.length) expanded.clear();
        else DATA.forEach(g => expanded.add(g.id));
        renderMap(true);
      }
    }
  });
  stage.addEventListener('pointercancel', () => {
    dragging = false;
    downTarget = null;
    stage.classList.remove('dragging');
  });
  stage.addEventListener('wheel', (e) => {
    if (e.target.closest('.pf-detail')) return;
    e.preventDefault();
    const sRect = stage.getBoundingClientRect();
    const mx = e.clientX - sRect.left;
    const my = e.clientY - sRect.top;
    const oldZoom = zoom;
    const f = e.deltaY < 0 ? 1.12 : 0.89;
    zoom = Math.max(0.28, Math.min(2.2, zoom * f));
    // Zoom toward mouse cursor
    camX = mx - (mx - camX) * (zoom / oldZoom);
    camY = my - (my - camY) * (zoom / oldZoom);
    applyTransform();
  }, { passive: false });

  // List view rendering
  function renderListPills() {
    const allTxt = tr('formulas.allCount', 'Tất cả ({n})').replace('{n}', totalCount);
    const pills = [{ id: 'all', label: allTxt }]
      .concat(DATA.map(g => ({ id: g.id, label: `${branchLabel(g)} (${g.items.length})` })));
    pillsEl.innerHTML = pills.map(p =>
      `<button type="button" class="pf-pill${activeCat === p.id ? ' active' : ''}" data-cat="${p.id}">${escHtml(p.label)}</button>`
    ).join('');
    pillsEl.querySelectorAll('.pf-pill').forEach(btn => {
      btn.addEventListener('click', () => { activeCat = btn.dataset.cat; renderListPills(); renderListBody(); });
    });
  }

  function renderListBody() {
    const q = norm(searchEl.value.trim());
    const copyTxt = tr('formulas.copyTex', 'Chép TeX');
    const copiedTxt = tr('formulas.copied', 'Đã chép!');
    const legendTxt = tr('formulas.varLegend', 'Chú thích ký hiệu');
    const emptyTxt = tr('formulas.empty', 'Không tìm thấy công thức khớp');
    const sections = [];
    DATA.forEach(group => {
      if (activeCat !== 'all' && group.id !== activeCat) return;
      const matched = group.items
        .map((rawIt, ii) => getLocItem(group.id, ii, rawIt))
        .filter(it => itemMatches(group, it, q));
      if (!matched.length) return;
      sections.push(`
        <section class="pf-section">
          <h4 class="pf-sec-head"><span class="pf-sec-dot" style="background:${group.color}"></span><span>${escHtml(branchLabel(group))}</span><span class="pf-sec-count">${matched.length}</span></h4>
          <div class="pf-grid">
            ${matched.map(it => `
              <article class="pf-card" style="--pf-c:${group.color}">
                <div class="pf-card-head">
                  <div class="pf-card-name">${escHtml(it.name)}</div>
                  <button type="button" class="pf-copy-btn" data-tex="${escHtml(it.tex)}">${escHtml(copyTxt)}</button>
                </div>
                <div class="pf-eq-box">${renderTex(it.tex, true)}</div>
                <div class="pf-vars-title">${escHtml(legendTxt)}</div>
                ${(it.vars || []).map(v => `
                  <div class="pf-var-row">
                    <span class="pf-var-sym">${renderTex(v.sym, false)}</span>
                    <span class="pf-var-desc">${renderRichText(v.desc)}</span>
                    <span class="pf-var-unit">${escHtml(v.unit)}</span>
                  </div>
                `).join('')}
                ${it.note ? `<div class="pf-note">${window.IconKit ? window.IconKit.svg('bulb', { size: 14 }) + ' ' : ''}${renderRichText(it.note)}</div>` : ''}
              </article>
            `).join('')}
          </div>
        </section>
      `);
    });
    listBodyEl.innerHTML = sections.length
      ? sections.join('')
      : `<div class="pf-empty">${escHtml(emptyTxt)} "<b>${escHtml(searchEl.value.trim())}</b>".</div>`;
    listBodyEl.querySelectorAll('.pf-copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.tex || '').catch(() => {});
        const prev = btn.textContent; btn.textContent = copiedTxt; btn.classList.add('copied');
        setTimeout(() => { btn.textContent = prev; btn.classList.remove('copied'); }, 1400);
      });
    });
  }

  function setMode(mode) {
    viewMode = mode;
    backdrop.querySelectorAll('.pf-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    stage.hidden = mode !== 'map';
    listWrap.hidden = mode !== 'list';
    ['pfExpandAllBtn', 'pfCollapseAllBtn', 'pfZoomOutBtn', 'pfZoomLbl', 'pfZoomInBtn', 'pfCenterBtn'].forEach(id => {
      const el = backdrop.querySelector('#' + id); if (el) el.style.display = mode === 'map' ? '' : 'none';
    });
    if (mode === 'map') {
      renderMap(true);
    } else {
      renderListPills();
      renderListBody();
    }
  }

  function zoomBy(factor) {
    const sRect = stage.getBoundingClientRect();
    const cx = sRect.width / 2;
    const cy = sRect.height / 2;
    const oldZoom = zoom;
    zoom = Math.max(0.28, Math.min(2.2, zoom * factor));
    camX = cx - (cx - camX) * (zoom / oldZoom);
    camY = cy - (cy - camY) * (zoom / oldZoom);
    applyTransform();
  }

  // Toolbar controls
  backdrop.querySelectorAll('.pf-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });
  backdrop.querySelector('#pfExpandAllBtn')?.addEventListener('click', () => {
    DATA.forEach(g => expanded.add(g.id));
    renderMap(true);
  });
  backdrop.querySelector('#pfCollapseAllBtn')?.addEventListener('click', () => {
    expanded.clear();
    renderMap(true);
  });
  backdrop.querySelector('#pfZoomInBtn')?.addEventListener('click', () => zoomBy(1.18));
  backdrop.querySelector('#pfZoomOutBtn')?.addEventListener('click', () => zoomBy(0.84));
  backdrop.querySelector('#pfCenterBtn')?.addEventListener('click', () => fitToStage());
  searchEl?.addEventListener('input', () => {
    if (viewMode === 'map') renderMap(false);
    else renderListBody();
  });

  function syncLang() {
    const h3 = backdrop.querySelector('.pf-title-wrap h3');
    if (h3) h3.textContent = tr('formulas.title', 'Sơ đồ tư duy Công thức Vật Lý');
    const sm = backdrop.querySelector('.pf-title-wrap small');
    if (sm) sm.textContent = tr('formulas.sub', '{n} công thức cốt lõi · {g} lĩnh vực · Hiện trực tiếp công thức, bấm để xem chú thích & chứng minh').replace('{n}', totalCount).replace('{g}', DATA.length);
    const mapBtn = backdrop.querySelector('.pf-mode-btn[data-mode="map"]');
    if (mapBtn) mapBtn.textContent = tr('formulas.modeMap', 'Sơ đồ tư duy');
    const listBtn = backdrop.querySelector('.pf-mode-btn[data-mode="list"]');
    if (listBtn) listBtn.textContent = tr('formulas.modeList', 'Danh sách');
    if (searchEl) searchEl.placeholder = tr('formulas.searchPlaceholder', 'Tìm công thức, lĩnh vực, ký hiệu (vd: Newton, Bernoulli, ω, λ)...');
    const exp = backdrop.querySelector('#pfExpandAllBtn');
    if (exp) exp.textContent = tr('formulas.expandAll', 'Mở hết');
    const col = backdrop.querySelector('#pfCollapseAllBtn');
    if (col) col.textContent = tr('formulas.collapseAll', 'Thu gọn');
    const ctr = backdrop.querySelector('#pfCenterBtn');
    if (ctr) {
      ctr.textContent = tr('formulas.center', '⌖ Căn giữa');
      ctr.title = tr('formulas.centerTitle', 'Căn giữa & vừa màn hình');
    }
    const zIn = backdrop.querySelector('#pfZoomInBtn');
    if (zIn) zIn.title = tr('formulas.zoomIn', 'Phóng to');
    const zOut = backdrop.querySelector('#pfZoomOutBtn');
    if (zOut) zOut.title = tr('formulas.zoomOut', 'Thu nhỏ');
    const cls = backdrop.querySelector('#pfCloseBtn');
    if (cls) {
      cls.title = tr('formulas.closeTitle', 'Đóng (Esc)');
      cls.setAttribute('aria-label', tr('formulas.close', 'Đóng'));
    }
    const hint = backdrop.querySelector('.pf-hint');
    if (hint) hint.textContent = tr('formulas.hint', 'Bấm công thức để xem chú thích & chứng minh · Bấm lĩnh vực để mở/thu · Kéo để di chuyển · Cuộn để phóng to');
    backdrop.setAttribute('aria-label', tr('formulas.title', 'Sơ đồ tư duy Công thức Vật Lý'));
  }

  function openModal() {
    syncLang();
    backdrop.classList.add('open');
    setMode(viewMode);
    // Re-draw edges & fit once KaTeX fonts/layout settle
    setTimeout(() => { if (backdrop.classList.contains('open') && viewMode === 'map') fitToStage(); }, 90);
    setTimeout(() => { if (backdrop.classList.contains('open') && viewMode === 'map') drawEdges(); }, 300);
  }
  function closeModal() { backdrop.classList.remove('open'); }

  backdrop.querySelector('#pfCloseBtn')?.addEventListener('click', closeModal);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
  });
  document.addEventListener('plab:i18n-change', () => {
    syncLang();
    if (backdrop.classList.contains('open')) {
      if (viewMode === 'map') renderMap(false);
      else { renderListPills(); renderListBody(); }
    }
  });
  window.addEventListener('resize', () => {
    if (backdrop.classList.contains('open') && viewMode === 'map') {
      drawEdges();
    }
  });

  // Bind triggers (sidebar primary + any fallback button)
  document.getElementById('sbNavFormulas')?.addEventListener('click', openModal);
  document.getElementById('formulasBtn')?.addEventListener('click', openModal);
  window.openPhysicsFormulas = openModal;
  syncLang();
})();
