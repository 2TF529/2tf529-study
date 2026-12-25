/* =========================================================
   js/ui.js — Bộ sinh điều khiển (thanh trượt, nút bấm, số liệu, công thức)
   ========================================================= */
  // ==================== CONTROL BUILDER API ====================
  
  // Bộ hiển thị LaTeX ngoại tuyến (dùng khi không có kết nối CDN KaTeX)
  function extractBraceGroup(str, idx) {
    if (str[idx] !== '{') return null;
    let depth = 0;
    for (let i = idx; i < str.length; i++) {
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) return { inner: str.slice(idx + 1, i), end: i + 1 };
      }
    }
    return null;
  }

  function renderOfflineTex(tex) {
    let s = tex;
    const parse = (input) => {
      let out = '', i = 0;
      while (i < input.length) {
        if (input[i] === '\\') {
          const rest = input.slice(i);
          let m;
          if ((m = rest.match(/^\\(?:frac|dfrac|tfrac|cfrac)(?![a-zA-Z])/))) {
            let p = i + m[0].length;
            while (input[p] === ' ') p++;
            const g1 = extractBraceGroup(input, p);
            if (g1) {
              let p2 = g1.end;
              while (input[p2] === ' ') p2++;
              const g2 = extractBraceGroup(input, p2);
              if (g2) {
                out += `<span class="m-frac"><span class="m-num">${parse(g1.inner)}</span><span class="m-den">${parse(g2.inner)}</span></span>`;
                i = g2.end; continue;
              }
            }
          }
          if ((m = rest.match(/^\\sqrt(?![a-zA-Z])/))) {
            let p = i + m[0].length;
            while (input[p] === ' ') p++;
            const g = extractBraceGroup(input, p);
            if (g) {
              out += `<span class="m-sqrt"><span class="m-sqrt-sym">√</span><span class="m-sqrt-body">${parse(g.inner)}</span></span>`;
              i = g.end; continue;
            }
          }
          if ((m = rest.match(/^\\vec(?![a-zA-Z])/))) {
            let p = i + m[0].length;
            while (input[p] === ' ') p++;
            const g = extractBraceGroup(input, p);
            if (g) { out += `<span class="m-vec">${parse(g.inner)}</span>`; i = g.end; continue; }
          }
          if ((m = rest.match(/^\\(?:text|textrm|textbf|mathrm|operatorname)(?![a-zA-Z])/))) {
            let p = i + m[0].length;
            while (input[p] === ' ') p++;
            const g = extractBraceGroup(input, p);
            if (g) { out += `<span class="m-text">${g.inner.replace(/--/g, '–')}</span>`; i = g.end; continue; }
          }
          if ((m = rest.match(/^\\mathcal\{([A-Za-z])\}/))) { out += (m[1] === 'E' ? 'ℰ' : m[1]); i += m[0].length; continue; }
          if ((m = rest.match(/^\\mathbb\{([A-Za-z])\}/))) {
            const bb = { R: 'ℝ', Z: 'ℤ', N: 'ℕ', C: 'ℂ', Q: 'ℚ' };
            out += bb[m[1]] || m[1]; i += m[0].length; continue;
          }
          if ((m = rest.match(/^\\(bar|overline|hat|dot|ddot)(?![a-zA-Z])/))) {
            const cmd = m[1];
            let p = i + m[0].length;
            while (input[p] === ' ') p++;
            const g = extractBraceGroup(input, p);
            if (g) {
              const inner = parse(g.inner);
              if (cmd === 'bar' || cmd === 'overline') out += `<span style="text-decoration:overline">${inner}</span>`;
              else if (cmd === 'hat') out += `${inner}\u0302`;
              else if (cmd === 'dot') out += `${inner}\u0307`;
              else out += `${inner}\u0308`;
              i = g.end; continue;
            }
          }
          if ((m = rest.match(/^\\(?:bigl|bigr|Bigl|Bigr|biggl|biggr|Biggl|Biggr|left|right)(?![a-zA-Z])/))) { i += m[0].length; continue; }
          if ((m = rest.match(/^\\int(?![a-zA-Z])/))) {
            let p = i + m[0].length, lo = '', hi = '';
            while (p < input.length && (input[p] === '_' || input[p] === '^')) {
              const isLo = input[p] === '_';
              const g = extractBraceGroup(input, p + 1);
              if (g) { if (isLo) lo = parse(g.inner); else hi = parse(g.inner); p = g.end; }
              else { if (isLo) lo = input[p + 1] || ''; else hi = input[p + 1] || ''; p += 2; }
            }
            if (lo || hi) {
              out += `<span class="m-int"><span class="m-int-sym">∫</span><span class="m-int-lim"><span>${hi}</span><span>${lo}</span></span></span>`;
            } else {
              out += '<span class="m-int"><span class="m-int-sym">∫</span></span>';
            }
            i = p; continue;
          }
          if ((m = rest.match(/^\\sum(?![a-zA-Z])/))) { out += '<span class="m-int"><span class="m-int-sym">∑</span></span>'; i += m[0].length; continue; }
          if ((m = rest.match(/^\\qquad/))) { out += '<span class="m-gap-lg"></span>'; i += m[0].length; continue; }
          if ((m = rest.match(/^\\quad/))) { out += '<span class="m-gap"></span>'; i += m[0].length; continue; }
          if ((m = rest.match(/^\\,|\\;/))) { out += '&thinsp;'; i += m[0].length; continue; }
          const syms = {
            '\\Delta': 'Δ', '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\omega': 'ω', '\\varphi': 'φ', '\\phi': 'ϕ', '\\psi': 'ψ',
            '\\lambda': 'λ', '\\mu': 'μ', '\\theta': 'θ', '\\rho': 'ρ', '\\pi': 'π', '\\eta': 'η', '\\sigma': 'σ', '\\kappa': 'κ',
            '\\varepsilon': 'ε', '\\Phi': 'Φ', '\\Omega': 'Ω', '\\tau': 'τ', '\\hbar': 'ℏ', '\\nabla': '∇', '\\cdot': '·', '\\times': '×',
            '\\approx': '≈', '\\le': '≤', '\\ge': '≥', '\\ne': '≠', '\\neq': '≠', '\\pm': '±', '\\mp': '∓', '\\in': '∈',
            '\\perp': '⊥', '\\parallel': '∥', '\\propto': '∝', '\\infty': '∞', '\\ell': 'ℓ', '\\circ': '°',
            '\\partial': '∂', '\\Rightarrow': '⇒', '\\implies': '⇒', '\\Leftrightarrow': '⇔', '\\Longleftrightarrow': '⇔', '\\iff': '⇔',
            '\\rightarrow': '→', '\\longrightarrow': '⟶', '\\to': '→', '\\prime': '′', '\\ldots': '…', '\\dots': '…',
            '\\sin': 'sin', '\\cos': 'cos', '\\tan': 'tan', '\\cot': 'cot', '\\ln': 'ln', '\\log': 'log', '\\max': 'max', '\\min': 'min', '\\lim': 'lim', '\\tanh': 'tanh', '\\exp': 'exp'
          };
          let matched = false;
          for (const [k, v] of Object.entries(syms)) {
            if (rest.startsWith(k) && !/[a-zA-Z]/.test(rest[k.length] || '')) {
              out += v; i += k.length; matched = true; break;
            }
          }
          if (matched) continue;
        }
        if (input[i] === '_' || input[i] === '^') {
          const tag = input[i] === '_' ? 'sub' : 'sup';
          let p = i + 1;
          const g = extractBraceGroup(input, p);
          if (g) { out += `<${tag}>${parse(g.inner)}</${tag}>`; i = g.end; continue; }
          out += `<${tag}>${input[p] || ''}</${tag}>`; i += 2; continue;
        }
        if (input[i] === '{' || input[i] === '}') { i++; continue; }
        if (input[i] === '-' && input[i + 1] === '-') { out += '–'; i += 2; continue; }
        out += input[i++];
      }
      return out;
    };
    return `<span class="m-tex">${parse(s)}</span>`;
  }

  function renderTexToken(tex, displayMode = false) {
    const _i18n = window.__PLAB_I18N__;
    const dispTex = (_i18n && !_i18n.isSource() && _i18n.translateLatex) ? _i18n.translateLatex(tex) : tex;
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(dispTex, { displayMode, throwOnError: false });
      } catch (_) {}
    }
    return `<span class="katex-pending" data-tex="${String(dispTex).replace(/"/g, '&quot;')}" data-display="${displayMode ? '1' : '0'}">${renderOfflineTex(dispTex)}</span>`;
  }

  function renderRichHtmlWithTex(src) {
    if (!src) return '';
    return String(src)
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => renderTexToken(tex.trim(), true))
      .replace(/\$([^$\n]+?)\$/g, (_, tex) => renderTexToken(tex.trim(), false));
  }

  window.__onKatexReady = () => {
    if (!window.katex) return;
    document.querySelectorAll('.latex-item[data-tex]').forEach(el => {
      if (el.querySelector('.katex')) return;
      try { window.katex.render(el.dataset.tex, el, { displayMode: el.dataset.display !== '0', throwOnError: false }); } catch (_) {}
    });
    document.querySelectorAll('.katex-pending[data-tex]').forEach(el => {
      try {
        el.innerHTML = window.katex.renderToString(el.dataset.tex, { displayMode: el.dataset.display === '1', throwOnError: false });
        el.classList.remove('katex-pending');
      } catch (_) {}
    });
  };

function createPanelAPI(panelEl, statusEl) {
    const readouts = {};
    const controls = [];
    const activeSweeps = new Set();
    let ctrlCard = null;
    let readoutCard = null;
    let readoutGrid = null;

    const ensureCtrl = () => {
      if (!ctrlCard) {
        ctrlCard = document.createElement('div');
        ctrlCard.className = 'card';
        const t = document.createElement('div');
        t.className = 'card-title';
        t.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.controls') : __t('s.01e3cfa0');
        ctrlCard.appendChild(t);
        panelEl.appendChild(ctrlCard);
      }
      return ctrlCard;
    };

    const ensureReadout = () => {
      if (!readoutCard) {
        readoutCard = document.createElement('details');
        readoutCard.className = 'card ps-fold-card ps-fold-readout';
        const sum = document.createElement('summary');
        sum.className = 'ps-fold-sum';
        const t = document.createElement('span');
        t.className = 'card-title';
        t.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.readouts') : __t('s.53b9cdb6');
        sum.appendChild(t);
        const caret = document.createElement('span');
        caret.className = 'ps-fold-caret';
        caret.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
        sum.appendChild(caret);
        readoutCard.appendChild(sum);
        readoutGrid = document.createElement('div');
        readoutGrid.className = 'readout-grid ps-fold-body';
        readoutCard.appendChild(readoutGrid);
        panelEl.appendChild(readoutCard);
      }
      return readoutGrid;
    };

    return {
      clear() {
        activeSweeps.forEach(stopFn => stopFn());
        activeSweeps.clear();
        panelEl.innerHTML = '';
        ctrlCard = null; readoutCard = null; readoutGrid = null;
        controls.length = 0;
        for (const k in readouts) delete readouts[k];
      },
      setStatus(html) { statusEl.innerHTML = html; },
      getControlParams(includeDefaults = false) {
        const out = {};
        controls.forEach((ctrl, i) => {
          const key = ctrl.key || ('c' + i);
          const val = ctrl.get();
          if (includeDefaults || String(val) !== String(ctrl.defaultValue)) {
            out[key] = ctrl.type === 'toggle' ? (val ? '1' : '0') : String(val);
          }
        });
        return out;
      },
      applyControlParams(getParam) {
        if (typeof getParam !== 'function') return 0;
        let applied = 0;
        controls.forEach((ctrl, i) => {
          const raw = (ctrl.key ? getParam(ctrl.key) : null) ?? getParam('c' + i);
          if (raw === null || raw === undefined || raw === '') return;
          if (ctrl.apply(raw)) applied++;
        });
        return applied;
      },
      addSlider({ label, min, max, step, value, unit = '', onChange, decimals = 2, key = '' }) {
        const card = ensureCtrl();
        const row = document.createElement('div');
        row.className = 'ctrl-row';
        const head = document.createElement('div');
        head.className = 'ctrl-head';
        const lab = document.createElement('span');
        lab.className = 'ctrl-label';
        if (/^s\.[0-9a-f]{8}$/.test(label)) {
          const quantity = {
            kg: 'Khối lượng', Hz: 'Tần số', s: 'Thời gian', '°': 'Góc', K: 'Nhiệt độ',
            V: 'Hiệu điện thế', A: 'Cường độ dòng điện', 'Ω': 'Điện trở', Pa: 'Áp suất',
            kPa: 'Áp suất', F: 'Điện dung', H: 'Độ tự cảm', 'm/s': 'Tốc độ', 'm/s²': 'Gia tốc',
            J: 'Năng lượng', W: 'Công suất', N: 'Lực', L: 'Thể tích', m: 'Độ dài', 'm²': 'Diện tích'
          }[unit.trim()];
          lab.textContent = quantity || `Thông số ${controls.length + 1}`;
        } else {
          lab.innerHTML = label;
        }

        const mn = parseFloat(min);
        const mx = parseFloat(max);
        const st = parseFloat(step) || 0.01;
        const clampVal = (n) => (Number.isFinite(mn) && Number.isFinite(mx)) ? Math.min(mx, Math.max(mn, n)) : n;

        const right = document.createElement('div');
        right.className = 'ctrl-right';

        const valEl = document.createElement('span');
        valEl.className = 'ctrl-val ctrl-val-editable';
        valEl.title = 'Nhấn để nhập số trực tiếp';
        const show = (v) => { valEl.textContent = `${fmt(v, decimals)}${unit ? ' ' + unit : ''}`; };
        show(value);

        const numInp = document.createElement('input');
        numInp.type = 'number';
        numInp.className = 'ctrl-num-input';
        numInp.min = min; numInp.max = max; numInp.step = step;
        numInp.value = value;
        numInp.style.display = 'none';

        const PLAY_SVG = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 2.8a.6.6 0 0 1 .9-.52l8.2 5.2a.6.6 0 0 1 0 1.04l-8.2 5.2a.6.6 0 0 1-.9-.52V2.8z"/></svg>';
        const PAUSE_SVG = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.5" y="2.5" width="3.2" height="11" rx="0.8"/><rect x="9.3" y="2.5" width="3.2" height="11" rx="0.8"/></svg>';

        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'ctrl-play-btn';
        playBtn.title = 'Tự động quét giá trị liên tục (Play / Pause)';
        playBtn.setAttribute('aria-label', 'Play slider');
        playBtn.innerHTML = PLAY_SVG;

        const inp = document.createElement('input');
        inp.type = 'range';
        inp.min = min; inp.max = max; inp.step = step; inp.value = value;

        const origStepAttr = String(step);
        const sweepStep = Math.min(st, 0.01);
        const sweepDecimals = Math.max(decimals, (String(sweepStep).split('.')[1] || '').length, 2);

        let sweepRaf = null;
        let sweepVal = parseFloat(value);
        let sweepDir = 1;
        let lastTs = 0;

        const notifyHashSync = () => {
          if (typeof window.__onControlParamsChanged__ === 'function') {
            window.__onControlParamsChanged__();
          }
        };

        const stopSweep = () => {
          if (sweepRaf !== null) {
            cancelAnimationFrame(sweepRaf);
            sweepRaf = null;
          }
          inp.step = origStepAttr;
          playBtn.innerHTML = PLAY_SVG;
          playBtn.classList.remove('is-playing');
          activeSweeps.delete(stopSweep);
          notifyHashSync();
        };

        const tickSweep = (ts) => {
          if (sweepRaf === null) return;
          if (!lastTs) lastTs = ts;
          const dt = Math.min(0.08, (ts - lastTs) / 1000);
          lastTs = ts;
          const span = Math.max(sweepStep, mx - mn);
          const speed = span / 4.5; // 4.5s per one-way sweep
          sweepVal += sweepDir * speed * dt;
          if (sweepVal >= mx) { sweepVal = mx; sweepDir = -1; }
          else if (sweepVal <= mn) { sweepVal = mn; sweepDir = 1; }
          const snapped = Math.round((sweepVal - mn) / sweepStep) * sweepStep + mn;
          const finalVal = clampVal(Number(snapped.toFixed(sweepDecimals)));
          if (parseFloat(inp.value) !== finalVal) {
            inp.value = finalVal;
            show(finalVal);
            onChange(finalVal);
          }
          sweepRaf = requestAnimationFrame(tickSweep);
        };

        playBtn.addEventListener('click', () => {
          if (sweepRaf !== null) {
            stopSweep();
          } else if (Number.isFinite(mn) && Number.isFinite(mx) && mx > mn) {
            sweepVal = parseFloat(inp.value);
            sweepDir = sweepVal >= mx ? -1 : 1;
            lastTs = 0;
            inp.step = String(sweepStep);
            playBtn.innerHTML = PAUSE_SVG;
            playBtn.classList.add('is-playing');
            activeSweeps.add(stopSweep);
            sweepRaf = requestAnimationFrame(tickSweep);
          }
        });

        const commitNum = (cancel = false) => {
          if (numInp.style.display === 'none') return;
          numInp.style.display = 'none';
          valEl.style.display = '';
          if (cancel) return;
          const parsed = parseFloat(numInp.value);
          if (!Number.isFinite(parsed)) return;
          const finalVal = clampVal(parsed);
          inp.step = 'any';
          inp.value = finalVal;
          const appliedVal = parseFloat(inp.value);
          inp.step = origStepAttr;
          sweepVal = appliedVal;
          show(appliedVal);
          onChange(appliedVal);
          notifyHashSync();
        };

        valEl.addEventListener('click', () => {
          stopSweep();
          numInp.value = String(parseFloat(inp.value));
          valEl.style.display = 'none';
          numInp.style.display = '';
          numInp.focus();
          numInp.select();
        });
        numInp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); commitNum(false); }
          else if (e.key === 'Escape') { e.preventDefault(); commitNum(true); }
        });
        numInp.addEventListener('blur', () => commitNum(false));

        inp.addEventListener('input', () => {
          stopSweep();
          const v = parseFloat(inp.value);
          sweepVal = v;
          show(v);
          onChange(v);
          notifyHashSync();
        });

        right.append(valEl, numInp, playBtn);
        head.append(lab, right);
        row.append(head, inp);
        card.appendChild(row);
        const handle = {
          set(v) {
            inp.value = v;
            sweepVal = parseFloat(inp.value);
            show(sweepVal);
          },
          get() { return parseFloat(inp.value); },
          el: inp,
          stopSweep
        };
        controls.push({
          type: 'slider',
          key: key || '',
          defaultValue: parseFloat(value),
          get: handle.get,
          apply(raw) {
            const n = parseFloat(raw);
            if (!Number.isFinite(n)) return false;
            const clamped = clampVal(n);
            inp.value = clamped;
            const finalVal = parseFloat(inp.value);
            sweepVal = finalVal;
            show(finalVal);
            onChange(finalVal);
            return true;
          }
        });
        return handle;
      },
      addSelect({ label, options, value, onChange, key = '' }) {
        const card = ensureCtrl();
        const row = document.createElement('div');
        row.className = 'ctrl-row';
        const lab = document.createElement('div');
        lab.className = 'ctrl-head';
        lab.innerHTML = /^s\.[0-9a-f]{8}$/.test(label) ? 'Chế độ' : label;
        const sel = document.createElement('select');
        sel.className = 'ctrl-select';
        const optVals = new Set();
        options.forEach((o, index) => {
          const opt = document.createElement('option');
          opt.value = o.value;
          opt.textContent = /^s\.[0-9a-f]{8}$/.test(o.label) ? `Lựa chọn ${index + 1}` : o.label;
          optVals.add(String(o.value));
          if (o.value === value) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', () => onChange(sel.value));
        row.append(lab, sel);
        card.appendChild(row);
        const handle = { set(v) { sel.value = v; }, get() { return sel.value; } };
        controls.push({
          type: 'select',
          key: key || '',
          defaultValue: String(value),
          get: handle.get,
          apply(raw) {
            const v = String(raw);
            if (!optVals.has(v)) return false;
            sel.value = v;
            onChange(v);
            return true;
          }
        });
        return handle;
      },
      addToggle({ label, checked, onChange, key = '' }) {
        const card = ensureCtrl();
        const row = document.createElement('label');
        row.className = 'toggle-row';
        const sp = document.createElement('span');
        sp.innerHTML = /^s\.[0-9a-f]{8}$/.test(label) ? `Tùy chọn ${controls.length + 1}` : label;
        const inp = document.createElement('input');
        inp.type = 'checkbox';
        inp.checked = checked;
        inp.addEventListener('change', () => onChange(inp.checked));
        row.append(sp, inp);
        card.appendChild(row);
        const handle = { set(v) { inp.checked = v; }, get() { return inp.checked; } };
        controls.push({
          type: 'toggle',
          key: key || '',
          defaultValue: !!checked,
          get: handle.get,
          apply(raw) {
            const s = String(raw).trim().toLowerCase();
            if (!['1', '0', 'true', 'false', 'on', 'off', 'yes', 'no'].includes(s)) return false;
            const b = ['1', 'true', 'on', 'yes'].includes(s);
            inp.checked = b;
            onChange(b);
            return true;
          }
        });
        return handle;
      },
      addButtons(defs) {
        const card = ensureCtrl();
        const grid = document.createElement('div');
        grid.className = 'btn-grid';
        defs.forEach(d => {
          const b = document.createElement('button');
          b.className = 'btn' + (d.primary ? ' btn-primary' : '');
          b.style.justifyContent = 'center';
          b.innerHTML = d.label;
          b.addEventListener('click', d.onClick);
          grid.appendChild(b);
        });
        card.appendChild(grid);
      },
      addReadout(key, label, initial = '0', accentColor = '') {
        const grid = ensureReadout();
        const box = document.createElement('div');
        box.className = 'readout';
        if (accentColor) box.style.borderTopColor = accentColor;
        const l = document.createElement('div');
        l.className = 'readout-label';
        l.innerHTML = label;
        const v = document.createElement('div');
        v.className = 'readout-val';
        v.textContent = initial;
        box.append(l, v);
        grid.appendChild(box);
        readouts[key] = v;
      },
      setReadout(key, text, color) {
        const el = readouts[key];
        if (!el) return;
        const s = String(text);
        if (s.includes('<') || /_[A-Za-z0-9đĐ]+/.test(s)) {
          el.innerHTML = s.replace(/_([A-Za-z0-9đĐ]+)/g, '<sub>$1</sub>');
        } else {
          el.textContent = s;
        }
        el.style.color = color || '';
      },
      addFormulaCard(formulas, guide, simId, proof) {
        const card = document.createElement('details');
        card.className = 'card ps-fold-card ps-fold-formula';
        const tHead = document.createElement('summary');
        tHead.className = 'ps-fold-sum';
        const t = document.createElement('span');
        t.className = 'card-title';
        t.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.formulas') : __t('s.80918939');
        tHead.appendChild(t);
        const _regDef = (simId && window.SimRegistry && typeof window.SimRegistry.getById === 'function') ? window.SimRegistry.getById(simId) : null;
        const texListCheck = (typeof SIM_LATEX !== 'undefined' && simId && SIM_LATEX[simId]) ? SIM_LATEX[simId] : (_regDef && Array.isArray(_regDef.latex) ? _regDef.latex : null);
        if (texListCheck && texListCheck.length) {
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'btn';
          copyBtn.style.cssText = 'padding:2px 8px;font-size:10.5px;min-height:22px;border-radius:6px;flex-shrink:0;white-space:nowrap;';
          copyBtn.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.copyLatex') : __t('s.e1ed8906');
          copyBtn.title = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.copyLatexTitle') : __t('s.ced96b3a');
          copyBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const payload = texListCheck.map(x => '$$' + x + '$$').join('\n');
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(payload).then(() => {
                copyBtn.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.copiedLatex') : __t('s.fd74478e');
                setTimeout(() => { copyBtn.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.copyLatex') : __t('s.e1ed8906'); }, 1400);
              }).catch(() => {});
            }
          });
          tHead.appendChild(copyBtn);
        }
        const fCaret = document.createElement('span');
        fCaret.className = 'ps-fold-caret';
        fCaret.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
        tHead.appendChild(fCaret);
        card.appendChild(tHead);
        const box = document.createElement('div');
        box.className = 'formula-box notranslate ps-fold-body';
        box.setAttribute('translate', 'no');
        const texList = (typeof SIM_LATEX !== 'undefined' && simId && SIM_LATEX[simId]) ? SIM_LATEX[simId] : (_regDef && Array.isArray(_regDef.latex) ? _regDef.latex : null);
        if (texList && texList.length) {
          texList.forEach(tex => {
            const _i18n = window.__PLAB_I18N__;
            const dispTex = (_i18n && !_i18n.isSource())
              ? (_i18n.translateLatex ? _i18n.translateLatex(tex) : tex)
              : tex;
            const el = document.createElement('div');
            el.className = 'latex-item notranslate';
            el.setAttribute('translate', 'no');
            el.dataset.tex = dispTex;
            el.dataset.display = '1';
            if (window.katex && typeof window.katex.render === 'function') {
              try {
                window.katex.render(dispTex, el, { displayMode: true, throwOnError: false });
              } catch (_) {
                el.textContent = dispTex;
              }
            } else {
              el.innerHTML = renderOfflineTex(dispTex);
            }
            box.appendChild(el);
          });
        } else {
          (formulas || []).forEach(f => {
            const c = document.createElement('code');
            c.style.display = 'block';
            c.innerHTML = renderRichHtmlWithTex(f);
            box.appendChild(c);
          });
        }
        if (guide) {
          const p = document.createElement('p');
          p.style.marginTop = '6px';
          p.innerHTML = renderRichHtmlWithTex(guide);
          box.appendChild(p);
        }
        if (proof) {
          const det = document.createElement('details');
          det.className = 'proof-details';
          det.open = false;
          const sum = document.createElement('summary');
          sum.textContent = window.__PLAB_I18N__ ? window.__PLAB_I18N__.t('panel.proofTitle') : __t('s.e4d3d641');
          const body = document.createElement('div');
          body.className = 'proof-body';
          body.innerHTML = renderRichHtmlWithTex(proof);
          det.append(sum, body);
          card.appendChild(det);
        }
        card.appendChild(box);
        panelEl.appendChild(card);
      }
    };
  }

