/* =========================================================
   js/study-materials.js — Bộ điều khiển phần Học liệu & Chứng minh
   - Hỗ trợ đa ngôn ngữ qua lang/*.lang (plab:i18n-change)
   - Sắp xếp tự động từ Cơ bản (KHTN) → Phổ thông → Chuyên đề → Nâng cao (Đại học)
   - Hiển thị hình vẽ minh họa SVG sắc nét cạnh công thức LaTeX
   - Tích hợp KaTeX (display + inline), tìm kiếm không dấu, lọc nhánh/cấp
   ========================================================= */
(function initStudyMaterials() {
  'use strict';

  const view = document.getElementById('studyMaterialsView');
  if (!view) return;

  let DATA = Array.isArray(window.STUDY_MATERIALS_DATA) ? window.STUDY_MATERIALS_DATA : [];
  let dataPromise = null;
  function ensureData() {
    if (DATA.length) return Promise.resolve(DATA);
    if (dataPromise) return dataPromise;
    dataPromise = fetch('assets/data/study-materials.json?v=20261225a')
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((arr) => {
        if (Array.isArray(arr)) {
          DATA = arr;
          window.STUDY_MATERIALS_DATA = arr;
          DATA.forEach(br => br.items.forEach(it => {
            if (!openProofState.has(it.id)) openProofState.set(it.id, proofsOpenByDefault);
          }));
        }
        return DATA;
      })
      .catch((err) => {
        dataPromise = null;
        console.warn('[study] Failed to lazy-load data:', err);
        return DATA;
      });
    return dataPromise;
  }
  const pillsRow = document.getElementById('smBranchPills');
  const searchInput = document.getElementById('smSearchInput');
  const levelSelect = document.getElementById('smLevelSelect');
  const scrollArea = document.getElementById('smScroll');
  const container = document.getElementById('smContainer');
  const summaryBar = document.getElementById('smSummaryBar');
  const tocStrip = document.getElementById('smTocStrip');
  const expandAllBtn = document.getElementById('smExpandAllBtn');
  const collapseAllBtn = document.getElementById('smCollapseAllBtn');
  const closeBtn = document.getElementById('smCloseBtn');
  const openMapBtn = document.getElementById('smOpenMapBtn');

  let activeBranch = 'all';
  let activeLevel = 'all';
  let searchQuery = '';
  let proofsOpenByDefault = true;
  const openProofState = new Map();

  DATA.forEach(br => br.items.forEach(it => openProofState.set(it.id, true)));

  const tr = (key, fallback) => {
    try {
      const fn = window.__t || window.T;
      if (typeof fn === 'function') {
        const v = fn(key);
        if (v && v !== key) return v;
      }
    } catch (_) {}
    return fallback;
  };

  const getLang = () => {
    try {
      if (window.__PLAB_I18N__ && typeof window.__PLAB_I18N__.getLang === 'function') {
        return window.__PLAB_I18N__.getLang() || 'vi_VN';
      }
    } catch (_) {}
    return 'vi_VN';
  };

  const getLocBranch = (raw) => {
    if (!raw) return raw;
    const lang = getLang();
    if (lang === 'vi_VN') return raw;
    const pack = window.STUDY_MATERIALS_I18N && window.STUDY_MATERIALS_I18N[lang];
    const ov = pack && pack.branches && pack.branches[raw.id];
    if (!ov) return raw;
    return { ...raw, title: ov[0] || raw.title, desc: ov[1] || raw.desc };
  };

  const getLocItem = (raw) => {
    if (!raw) return raw;
    const lang = getLang();
    if (lang === 'vi_VN') return raw;
    const pack = window.STUDY_MATERIALS_I18N && window.STUDY_MATERIALS_I18N[lang];
    const ov = pack && pack.items && pack.items[raw.id];
    const pPack = window.STUDY_MATERIALS_PROOFS_I18N && window.STUDY_MATERIALS_PROOFS_I18N[lang];
    const pv = pPack && pPack[raw.id];
    if (!ov && !pv) return raw;
    const out = { ...raw };
    if (ov) {
      if (ov[0]) out.level = ov[0];
      if (ov[1]) out.topic = ov[1];
      if (ov[2]) out.title = ov[2];
    }
    if (pv) {
      if (pv.c) out.concept = pv.c;
      if (pv.a) out.assumptions = pv.a;
      if (Array.isArray(pv.p) && Array.isArray(raw.proof)) {
        out.proof = raw.proof.map((st, idx) => (
          pv.p[idx] ? { ...st, text: pv.p[idx] } : st
        ));
      }
      if (pv.q) out.qed = pv.q;
    }
    return out;
  };

  const escHtml = (s) => String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

  function getLevelTier(levelStr) {
    const s = norm(levelStr);
    if (s.includes('khtn') || s.includes('thcs')) return { rank: 1, label: tr('study.tier1', '1 · Cơ bản'), cls: 'sm-tier-1' };
    if (s.includes('10')) return { rank: 2, label: tr('study.tier2', '2 · Nền tảng'), cls: 'sm-tier-2' };
    if (s.includes('11')) return { rank: 3, label: tr('study.tier2', '2 · Nền tảng'), cls: 'sm-tier-2' };
    if (s.includes('12') && !s.includes('chuyen de')) return { rank: 4, label: tr('study.tier2', '2 · Nền tảng'), cls: 'sm-tier-2' };
    if (s.includes('chuyen de')) return { rank: 5, label: tr('study.tier3', '3 · Chuyên đề'), cls: 'sm-tier-3' };
    if (s.includes('dai hoc')) return { rank: 6, label: tr('study.tier4', '4 · Nâng cao'), cls: 'sm-tier-4' };
    return { rank: 7, label: tr('study.tierExtra', 'Mở rộng'), cls: 'sm-tier-3' };
  }

  function syncStudyLang() {
    const h2 = view.querySelector('.sm-title-block h2');
    if (h2) h2.textContent = tr('study.title', 'Học liệu Vật Lý & Chứng minh');
    const sub = view.querySelector('.sm-title-block small');
    if (sub) sub.textContent = tr('study.sub', `Tổng hợp kiến thức, công thức LaTeX & chứng minh chặt chẽ từ Sơ đồ tư duy và ${window.SIM_TOTAL || 91} mô phỏng`);
    if (closeBtn) closeBtn.textContent = tr('study.back', 'Quay lại');
    if (searchInput) searchInput.placeholder = tr('study.searchPlaceholder', 'Tìm khái niệm, công thức, định luật...');
    if (expandAllBtn) expandAllBtn.textContent = tr('study.expandAll', 'Mở hết');
    if (collapseAllBtn) collapseAllBtn.textContent = tr('study.collapseAll', 'Thu gọn');
    if (openMapBtn) openMapBtn.textContent = tr('study.openMap', '↗ Sơ đồ tư duy');
    if (levelSelect && levelSelect.options.length >= 7) {
      levelSelect.options[0].textContent = tr('study.levelAll', 'Tất cả cấp');
      levelSelect.options[1].textContent = tr('study.levelKhtn', 'KHTN (THCS)');
      levelSelect.options[2].textContent = tr('study.level10', 'Lớp 10');
      levelSelect.options[3].textContent = tr('study.level11', 'Lớp 11');
      levelSelect.options[4].textContent = tr('study.level12', 'Lớp 12');
      levelSelect.options[5].textContent = tr('study.levelElective', 'Chuyên đề');
      levelSelect.options[6].textContent = tr('study.levelUni', 'Đại học');
    }
    view.setAttribute('aria-label', tr('study.title', 'Học liệu Vật Lý & Chứng minh'));
  }

  function renderTex(tex, displayMode) {
    if (!tex) return '';
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(tex, {
          displayMode: !!displayMode,
          throwOnError: false,
          strict: 'ignore',
          trust: false
        });
      } catch (_) {}
    }
    return displayMode
      ? `<div class="sm-formula-fallback">${escHtml(tex)}</div>`
      : `<code class="sm-formula-fallback">${escHtml(tex)}</code>`;
  }

  function renderRichText(text) {
    if (!text) return '';
    const src = String(text);
    const parts = src.split(/(\$(?:\\.|[^$\\])+\$)/g);
    return parts.map(part => {
      if (part.length >= 2 && part.startsWith('$') && part.endsWith('$')) {
        return renderTex(part.slice(1, -1), false);
      }
      return escHtml(part);
    }).join('');
  }

  function getSimLabel(sid) {
    try {
      if (typeof window.__getSimTitleById__ === 'function') {
        return window.__getSimTitleById__(sid) || sid;
      }
    } catch (_) {}
    return sid;
  }

  function matchesLevel(item, lvl) {
    if (lvl === 'all') return true;
    return norm(item.level).includes(norm(lvl));
  }

  function matchesSearch(br, item, q) {
    if (!q) return true;
    const nq = norm(q);
    if (norm(br.title).includes(nq)) return true;
    if (norm(item.title).includes(nq)) return true;
    if (norm(item.topic).includes(nq)) return true;
    if (norm(item.level).includes(nq)) return true;
    if (norm(item.concept).includes(nq)) return true;
    if (norm(item.formula).includes(nq)) return true;
    if (norm(item.assumptions).includes(nq)) return true;
    if (norm(item.qed).includes(nq)) return true;
    if (Array.isArray(item.proof)) {
      for (const st of item.proof) {
        if (norm(st.text).includes(nq) || norm(st.eq).includes(nq)) return true;
      }
    }
    if (Array.isArray(item.sims)) {
      for (const sid of item.sims) {
        if (norm(sid).includes(nq) || norm(getSimLabel(sid)).includes(nq)) return true;
      }
    }
    return false;
  }

  function buildBranchPills() {
    if (!pillsRow) return;
    const totalCount = DATA.reduce((acc, b) => acc + b.items.length, 0);
    const allLabel = `${tr('study.allBranches', 'Tất cả nhánh')} (${totalCount})`;
    let html = `<button type="button" class="sm-pill ${activeBranch === 'all' ? 'active' : ''}" data-br="all" style="--pill-color:#0ea5e9">
      <span class="sm-pill-dot"></span><span>${escHtml(allLabel)}</span>
    </button>`;
    DATA.forEach(rawBr => {
      const br = getLocBranch(rawBr);
      html += `<button type="button" class="sm-pill ${activeBranch === br.id ? 'active' : ''}" data-br="${escHtml(br.id)}" style="--pill-color:${escHtml(br.color)}">
        <span class="sm-pill-dot"></span><span>${escHtml(br.title)} (${br.items.length})</span>
      </button>`;
    });
    pillsRow.innerHTML = html;
    pillsRow.querySelectorAll('.sm-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        activeBranch = btn.dataset.br || 'all';
        buildBranchPills();
        render();
        if (scrollArea) scrollArea.scrollTop = 0;
      });
    });
  }

  function render() {
    if (!container) return;
    const filteredBranches = [];
    let totalItems = 0;
    let totalSteps = 0;

    DATA.forEach(rawBr => {
      const br = getLocBranch(rawBr);
      if (activeBranch !== 'all' && br.id !== activeBranch) return;
      const items = br.items
        .filter(it => matchesLevel(it, activeLevel) && matchesSearch(br, getLocItem(it), searchQuery))
        .map(getLocItem)
        .sort((a, b) => getLevelTier(a.level).rank - getLevelTier(b.level).rank);
      if (items.length) {
        filteredBranches.push({ ...br, items });
        totalItems += items.length;
        items.forEach(it => { totalSteps += (it.proof ? it.proof.length : 0); });
      }
    });

    if (summaryBar) {
      const katexOk = window.katex && typeof window.katex.renderToString === 'function';
      const katexHtml = katexOk
        ? `KaTeX ${window.IconKit ? window.IconKit.svg('check', { size: 12 }) : 'OK'}`
        : 'KaTeX fallback';
      const sumTxt = tr('study.summary', 'Hiển thị {n} chủ đề · {s} bước chứng minh · {b} nhánh')
        .replace('{n}', String(totalItems))
        .replace('{s}', String(totalSteps))
        .replace('{b}', String(filteredBranches.length));
      summaryBar.innerHTML = `<span>${escHtml(sumTxt)}</span><span>${katexHtml}</span>`;
    }

    if (tocStrip) {
      if (totalItems > 1 && totalItems <= 24) {
        tocStrip.innerHTML = filteredBranches.flatMap(br =>
          br.items.map(it => `<button type="button" class="sm-toc-chip" data-jump-card="${escHtml(it.id)}" style="--chip-color:${escHtml(br.color)}">${escHtml(it.title)}</button>`)
        ).join('');
        tocStrip.querySelectorAll('.sm-toc-chip').forEach(btn => {
          btn.addEventListener('click', () => {
            const target = document.getElementById(`sm-card-${btn.dataset.jumpCard}`);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
      } else {
        tocStrip.innerHTML = '';
      }
    }

    if (!filteredBranches.length) {
      container.innerHTML = `<div class="sm-empty">
        <h4>${escHtml(tr('study.empty', 'Không tìm thấy học liệu phù hợp.'))}</h4>
      </div>`;
      return;
    }

    const proofTitle = tr('study.proofTitle', 'Chứng minh chi tiết');
    const openMapTxt = tr('study.openMap', '↗ Sơ đồ tư duy');
    const openSimTxt = tr('study.openSim', 'Mở mô phỏng');

    container.innerHTML = filteredBranches.map(br => {
      const cardsHtml = br.items.map(it => {
        const isOpen = openProofState.has(it.id) ? openProofState.get(it.id) : proofsOpenByDefault;
        const tier = getLevelTier(it.level);
        const diag = window.STUDY_DIAGRAMS?.get?.(it.id, br.id);
        const curLang = getLang();
        const diagPack = curLang !== 'vi_VN' && window.STUDY_DIAGRAMS_I18N && window.STUDY_DIAGRAMS_I18N[curLang];
        const diagCaption = (diagPack && diagPack[it.id]) || (diag ? diag.caption : '');
        const diagHtml = diag
          ? `<figure class="sm-diagram">${diag.svg}<figcaption>${escHtml(diagCaption)}</figcaption></figure>`
          : '';

        const stepsHtml = (it.proof || []).map(st => `
          <li>
            <div>${renderRichText(st.text)}</div>
            ${st.eq ? `<div class="sm-proof-eq">${renderTex(st.eq, true)}</div>` : ''}
          </li>
        `).join('');

        const simsHtml = (it.sims || []).map(sid =>
          `<button type="button" class="sm-sim-btn" data-sim-id="${escHtml(sid)}" title="${escHtml(openSimTxt)}">${window.IconKit ? window.IconKit.svg('play', { size: 11 }) + ' ' : ''}${escHtml(getSimLabel(sid))}</button>`
        ).join('');

        return `<article class="sm-card" id="sm-card-${escHtml(it.id)}" style="--br-color:${escHtml(br.color)}">
          <div class="sm-card-top">
            <div class="sm-card-title-wrap">
              <h4>${escHtml(it.title)}</h4>
              <div class="sm-badges">
                <span class="sm-badge ${tier.cls}">${escHtml(tier.label)}</span>
                <span class="sm-badge sm-badge-level">${escHtml(it.level)}</span>
                <span class="sm-badge sm-badge-topic">${escHtml(it.topic)}</span>
              </div>
            </div>
          </div>

          <div class="sm-hero-split ${diagHtml ? '' : 'no-diag'}">
            <div>
              <p class="sm-concept-text">${renderRichText(it.concept)}</p>
              <div class="sm-formula-box">${renderTex(it.formula, true)}</div>
            </div>
            ${diagHtml}
          </div>

          ${it.assumptions ? `<div class="sm-assumptions"><strong>${escHtml(tr('formulas.varLegend', 'Chú thích'))}:</strong> ${renderRichText(it.assumptions)}</div>` : ''}

          <div class="sm-proof ${isOpen ? 'open' : ''}" data-proof-id="${escHtml(it.id)}">
            <button type="button" class="sm-proof-toggle" aria-expanded="${isOpen ? 'true' : 'false'}">
              <span>${window.IconKit ? window.IconKit.svg('ruler', { size: 14 }) + ' ' : ''}${escHtml(proofTitle)} (${(it.proof || []).length})</span>
              <span class="sm-proof-chevron">${window.IconKit ? window.IconKit.svg('chevronDown', { size: 13 }) : 'v'}</span>
            </button>
            <div class="sm-proof-body">
              <ol class="sm-proof-steps">${stepsHtml}</ol>
              ${it.qed ? `<div class="sm-qed"><span>${renderRichText(it.qed)}</span><span class="sm-qed-mark">∎ QED</span></div>` : ''}
            </div>
          </div>

          <div class="sm-card-foot">
            <div class="sm-sim-links">
              ${simsHtml}
            </div>
            <button type="button" class="sm-mindmap-btn" data-open-map="1">${escHtml(openMapTxt)}</button>
          </div>
        </article>`;
      }).join('');

      return `<section class="sm-branch-sec" style="--br-color:${escHtml(br.color)}">
        <div class="sm-branch-head">
          <span class="sm-branch-badge"></span>
          <h3>${escHtml(br.title)}</h3>
          <span class="sm-branch-meta">${br.items.length}</span>
        </div>
        <p class="sm-branch-desc">${escHtml(br.desc)}</p>
        <div class="sm-card-list">${cardsHtml}</div>
      </section>`;
    }).join('');

    container.querySelectorAll('.sm-proof-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const box = btn.closest('.sm-proof');
        if (!box) return;
        const id = box.dataset.proofId;
        const nextOpen = !box.classList.contains('open');
        box.classList.toggle('open', nextOpen);
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        if (id) openProofState.set(id, nextOpen);
      });
    });

    container.querySelectorAll('.sm-sim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.simId;
        if (!sid) return;
        closeStudyMaterials();
        if (typeof window.__openSimById__ === 'function') {
          window.__openSimById__(sid);
        }
      });
    });

    container.querySelectorAll('[data-open-map]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeStudyMaterials();
        if (typeof window.__openMindMap__ === 'function') {
          window.__openMindMap__();
        }
      });
    });
  }

  let katexRetryCount = 0;
  function ensureKatexThenRender() {
    render();
    if ((!window.katex || typeof window.katex.renderToString !== 'function') && katexRetryCount < 12) {
      katexRetryCount++;
      setTimeout(ensureKatexThenRender, 250);
    }
  }

  function openStudyMaterials(branchId) {
    if (typeof window.__closeMindMap__ === 'function') {
      try { window.__closeMindMap__(); } catch (_) {}
    }
    if (branchId && DATA.some(b => b.id === branchId)) {
      activeBranch = branchId;
    }
    syncStudyLang();
    document.body.classList.add('study-active');
    view.classList.add('open');
    window.__setRouteHash__?.('#study');
    if (!DATA.length) {
      if (container) container.innerHTML = '<div style="padding:32px;text-align:center;opacity:.7;">Đang tải học liệu...</div>';
      ensureData().then(() => {
        if (!view.classList.contains('open')) return;
        if (branchId && DATA.some(b => b.id === branchId)) activeBranch = branchId;
        buildBranchPills();
        ensureKatexThenRender();
        if (scrollArea) scrollArea.scrollTop = 0;
      });
      return;
    }
    buildBranchPills();
    ensureKatexThenRender();
    if (scrollArea) scrollArea.scrollTop = 0;
  }

  function closeStudyMaterials() {
    document.body.classList.remove('study-active');
    view.classList.remove('open');
    if (typeof window.__setRouteHash__ === 'function') {
      const cur = (location.hash || '').replace(/^#/, '').split('?')[0];
      if (cur === 'study') {
        const actId = window.__getActiveSimId__?.();
        const slug = (actId && typeof window.__simToSlug__ === 'function') ? window.__simToSlug__(actId) : '';
        window.__setRouteHash__(slug ? ('#sim=' + slug) : '#home');
      }
    }
  }

  window.__openStudyMaterials__ = openStudyMaterials;
  window.__closeStudyMaterials__ = closeStudyMaterials;

  searchInput?.addEventListener('input', (e) => {
    searchQuery = (e.target.value || '').trim();
    render();
  });

  levelSelect?.addEventListener('change', (e) => {
    activeLevel = e.target.value || 'all';
    render();
  });

  expandAllBtn?.addEventListener('click', () => {
    proofsOpenByDefault = true;
    DATA.forEach(br => br.items.forEach(it => openProofState.set(it.id, true)));
    render();
  });

  collapseAllBtn?.addEventListener('click', () => {
    proofsOpenByDefault = false;
    DATA.forEach(br => br.items.forEach(it => openProofState.set(it.id, false)));
    render();
  });

  closeBtn?.addEventListener('click', closeStudyMaterials);

  openMapBtn?.addEventListener('click', () => {
    closeStudyMaterials();
    if (typeof window.__openMindMap__ === 'function') window.__openMindMap__();
  });

  document.getElementById('heroOpenStudy')?.addEventListener('click', () => openStudyMaterials());
  document.getElementById('sbNavStudy')?.addEventListener('click', () => openStudyMaterials());

  document.addEventListener('plab:i18n-change', () => {
    syncStudyLang();
    if (view.classList.contains('open')) {
      buildBranchPills();
      render();
    }
  });
  document.addEventListener('plab:i18n-pack-loaded', (ev) => {
    if (ev?.detail?.kind === 'proofs' && view.classList.contains('open')) {
      buildBranchPills();
      render();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && view.classList.contains('open')) {
      closeStudyMaterials();
    }
  });

  syncStudyLang();
})();
