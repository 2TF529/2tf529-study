/* =========================================================
   js/physicist-stories.js — Bộ điều khiển trang Giai thoại Vật lý
   - Tái sử dụng bộ ảnh chân dung minh họa từ thẻ danh ngôn (PORTRAITS trong app.js)
   - Hỗ trợ đa ngôn ngữ qua lang/*.lang & window.PHYSICIST_STORIES_I18N
   - Hỗ trợ tìm kiếm tiếng Việt không dấu, lọc theo thời kỳ
   - Lưu trạng thái "Đã đọc" & cỡ chữ trong localStorage
   - Thanh tiến trình đọc mượt theo cuộn trang
   - Liên kết trực tiếp tới các mô phỏng liên quan trong PhysicsSpace
   ========================================================= */
(function initPhysicistStories() {
  'use strict';

  const view = document.getElementById('physicistStoriesView');
  if (!view) return;

  let DATA = Array.isArray(window.PHYSICIST_STORIES_DATA) ? window.PHYSICIST_STORIES_DATA : [];
  let dataPromise = null;
  function ensureData() {
    if (DATA.length) return Promise.resolve(DATA);
    if (dataPromise) return dataPromise;
    dataPromise = fetch('assets/data/physicist-stories.json?v=20261225a')
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((arr) => {
        if (Array.isArray(arr)) {
          DATA = arr;
          window.PHYSICIST_STORIES_DATA = arr;
          if (!activeId && DATA[0]) activeId = DATA[0].id;
        }
        return DATA;
      })
      .catch((err) => {
        dataPromise = null;
        console.warn('[stories] Failed to lazy-load data:', err);
        return DATA;
      });
    return dataPromise;
  }
  const shelf = document.getElementById('psShelf');
  const shelfToggleBtn = document.getElementById('psShelfToggleBtn');
  const searchInput = document.getElementById('psSearchInput');
  const eraPills = document.getElementById('psEraPills');
  const shelfMeta = document.getElementById('psShelfMeta');
  const storyList = document.getElementById('psStoryList');
  const reader = document.getElementById('psReader');
  const article = document.getElementById('psArticle');
  const progressFill = document.getElementById('psProgressFill');
  const closeBtn = document.getElementById('psCloseBtn');
  const fontDecBtn = document.getElementById('psFontDecBtn');
  const fontIncBtn = document.getElementById('psFontIncBtn');
  const viewSidebarBtn = document.getElementById('psViewSidebarBtn');
  const viewGridBtn = document.getElementById('psViewGridBtn');

  const STORAGE_READ_KEY = 'physicsspace_stories_read_v1';
  const STORAGE_FONT_KEY = 'physicsspace_stories_font_v1';
  const STORAGE_LAYOUT_KEY = 'physicsspace_stories_layout_v1';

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

  const getLocalizedStory = (raw) => {
    if (!raw) return raw;
    const lang = getLang();
    if (lang === 'vi_VN') return raw;
    const pack = window.PHYSICIST_STORIES_I18N && window.PHYSICIST_STORIES_I18N[lang];
    const ov = pack && pack[raw.id];
    if (!ov) return raw;
    const mergedSections = (raw.sections || []).map((sec, idx) => {
      const sov = Array.isArray(ov.sections) ? ov.sections[idx] : null;
      if (!sov) return sec;
      return {
        ...sec,
        heading: sov.heading || sec.heading,
        paragraphs: Array.isArray(sov.paragraphs) && sov.paragraphs.length ? sov.paragraphs : sec.paragraphs,
        quote: sov.quote ? { ...(sec.quote || {}), ...sov.quote } : sec.quote,
        note: sov.note ? { ...(sec.note || {}), ...sov.note } : sec.note
      };
    });
    return {
      ...raw,
      title: ov.title || raw.title,
      eraLabel: ov.eraLabel || raw.eraLabel,
      lifespan: ov.lifespan || raw.lifespan,
      readTime: ov.readTime || raw.readTime,
      branch: ov.branch || raw.branch,
      lead: ov.lead || raw.lead,
      takeaway: ov.takeaway || raw.takeaway,
      sections: mergedSections
    };
  };

  const getEraFilters = () => [
    { id: 'all', label: tr('stories.eraAll', 'Tất cả') },
    { id: 'ancient', label: tr('stories.eraAncient', 'Cổ đại & Phục hưng') },
    { id: 'classical', label: tr('stories.eraClassical', 'Cổ điển & Điện từ') },
    { id: 'modern', label: tr('stories.eraModern', 'Tương đối & Hạt nhân') },
    { id: 'quantum', label: tr('stories.eraQuantum', 'Lượng tử') }
  ];

  let activeEra = 'all';
  let searchQuery = '';
  let activeId = DATA[0]?.id || null;
  let readSet = new Set();
  let fontSize = 16.5;
  let layoutMode = 'sidebar';
  let gridReading = false;

  try {
    const savedRead = JSON.parse(localStorage.getItem(STORAGE_READ_KEY) || '[]');
    if (Array.isArray(savedRead)) readSet = new Set(savedRead);
  } catch (_) {}

  try {
    const savedFont = parseFloat(localStorage.getItem(STORAGE_FONT_KEY));
    if (Number.isFinite(savedFont) && savedFont >= 14 && savedFont <= 21) {
      fontSize = savedFont;
    }
  } catch (_) {}

  try {
    const savedLayout = localStorage.getItem(STORAGE_LAYOUT_KEY);
    if (savedLayout === 'grid' || savedLayout === 'sidebar') layoutMode = savedLayout;
  } catch (_) {}

  const applyLayoutMode = (mode, reading) => {
    layoutMode = mode === 'grid' ? 'grid' : 'sidebar';
    if (typeof reading === 'boolean') gridReading = reading;
    else if (layoutMode !== 'grid') gridReading = false;
    view.classList.toggle('is-grid', layoutMode === 'grid');
    view.classList.toggle('is-grid-reading', layoutMode === 'grid' && gridReading);
    viewSidebarBtn?.classList.toggle('active', layoutMode === 'sidebar');
    viewGridBtn?.classList.toggle('active', layoutMode === 'grid');
    try { localStorage.setItem(STORAGE_LAYOUT_KEY, layoutMode); } catch (_) {}
  };

  const applyFontSize = () => {
    article.style.setProperty('--ps-font-size', `${fontSize}px`);
    try { localStorage.setItem(STORAGE_FONT_KEY, String(fontSize)); } catch (_) {}
  };

  const saveReadSet = () => {
    try { localStorage.setItem(STORAGE_READ_KEY, JSON.stringify([...readSet])); } catch (_) {}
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

  const EXTRA_PORTRAITS = {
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
    dirac: 'assets/portrait_dirac.webp',
    eratosthenes: 'assets/portrait_eratosthenes.webp',
    alhaytham: 'assets/portrait_alhaytham.webp',
    snell: 'assets/portrait_snell.webp',
    torricelli: 'assets/portrait_torricelli.webp',
    huygens: 'assets/portrait_huygens.webp',
    roemer: 'assets/portrait_roemer.webp',
    bernoulli: 'assets/portrait_bernoulli.webp',
    coulomb: 'assets/portrait_coulomb.webp',
    oersted: 'assets/portrait_oersted.webp',
    ampere: 'assets/portrait_ampere.webp',
    foucault: 'assets/portrait_foucault.webp',
    hertz: 'assets/portrait_hertz.webp',
    michelson: 'assets/portrait_michelson.webp',
    roentgen: 'assets/portrait_roentgen.webp',
    becquerel: 'assets/portrait_becquerel.webp',
    thomson: 'assets/portrait_thomson.webp',
    millikan: 'assets/portrait_millikan.webp',
    debroglie: 'assets/portrait_debroglie.webp',
    compton: 'assets/portrait_compton.webp',
    pauli: 'assets/portrait_pauli.webp',
    sterngerlach: 'assets/portrait_sterngerlach.webp',
    chadwick: 'assets/portrait_chadwick.webp',
    fermi: 'assets/portrait_fermi.webp',
    noether: 'assets/portrait_noether.webp',
    chandra: 'assets/portrait_chandra.webp',
    hubble: 'assets/portrait_hubble.webp',
    penzias: 'assets/portrait_penzias.webp',
    jocelyn: 'assets/portrait_jocelyn.webp',
    wu: 'assets/portrait_wu.webp',
    rubin: 'assets/portrait_rubin.webp',
    boyle: 'assets/portrait_boyle.webp',
    cavendish: 'assets/portrait_cavendish.webp',
    kirchhoff: 'assets/portrait_kirchhoff.webp',
    boltzmann: 'assets/portrait_boltzmann.webp',
    kelvin: 'assets/portrait_kelvin.webp',
    lenz: 'assets/portrait_lenz.webp',
    clausius: 'assets/portrait_clausius.webp',
    fresnel: 'assets/portrait_fresnel.webp',
    franklin: 'assets/portrait_franklin.webp',
    gbell: 'assets/portrait_gbell.webp',
    bose: 'assets/portrait_bose.webp',
    raman: 'assets/portrait_raman.webp',
    onnes: 'assets/portrait_onnes.webp',
    bardeen: 'assets/portrait_bardeen.webp',
    ligo: 'assets/portrait_ligo.webp',
    higgs: 'assets/portrait_higgs.webp'
  };

  const getPortraitSrc = (key) => {
    if (!key) return '';
    const map = window.__PHYSICIST_PORTRAITS__;
    if (map && typeof map === 'object' && map[key]) return map[key];
    return EXTRA_PORTRAITS[key] || '';
  };

  const renderPortraitThumb = (st, cls, altText) => {
    const src = getPortraitSrc(st.portraitKey);
    if (src) {
      return `<img class="${cls}" src="${src}" alt="${escHtml(altText || st.physicist)}" loading="lazy" decoding="async" draggable="false">`;
    }
    return `<div class="${cls} is-fallback" style="background:${escHtml(st.accent || '')}" aria-hidden="true">${escHtml(st.avatar || st.physicist[0])}</div>`;
  };

  const getSimTitle = (sid) => {
    try {
      if (typeof window.__getSimTitleById__ === 'function') {
        return window.__getSimTitleById__(sid) || sid;
      }
    } catch (_) {}
    return sid;
  };

  const renderRichText = (str) => {
    const raw = String(str == null ? '' : str);
    if (!raw.includes('$')) return escHtml(raw);
    const katex = window.katex;
    const parts = raw.split(/\$([^$]+)\$/g);
    let out = '';
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 1) {
        const tex = parts[i];
        if (katex && typeof katex.renderToString === 'function') {
          try {
            out += katex.renderToString(tex, { throwOnError: false, displayMode: false });
          } catch (_) {
            out += escHtml('$' + tex + '$');
          }
        } else {
          out += escHtml('$' + tex + '$');
        }
      } else {
        out += escHtml(parts[i]);
      }
    }
    return out;
  };

  function syncStoriesLang() {
    const titleEl = view.querySelector('.ps-title-block h2');
    if (titleEl) titleEl.textContent = tr('stories.title', 'Giai thoại Vật lý');
    if (closeBtn) closeBtn.textContent = tr('stories.back', 'Quay lại');
    if (shelfToggleBtn) shelfToggleBtn.textContent = tr('stories.shelfToggle', '☰ Danh sách');
    if (viewSidebarBtn) {
      viewSidebarBtn.textContent = tr('stories.viewSidebar', '☰ Sidebar');
      viewSidebarBtn.title = tr('stories.viewSidebarTitle', 'Chế độ Sidebar');
    }
    if (viewGridBtn) {
      viewGridBtn.textContent = tr('stories.viewGrid', '⊞ Lưới');
      viewGridBtn.title = tr('stories.viewGridTitle', 'Chế độ Lưới');
    }
    if (fontDecBtn) fontDecBtn.title = tr('stories.fontDecTitle', 'Thu nhỏ chữ');
    if (fontIncBtn) fontIncBtn.title = tr('stories.fontIncTitle', 'Phóng to chữ');
    if (searchInput) searchInput.placeholder = tr('stories.searchPlaceholder', 'Tìm nhà vật lý, câu chuyện...');
    view.setAttribute('aria-label', tr('stories.title', 'Giai thoại Vật lý'));
  }

  const getFilteredStories = () => {
    const nq = norm(searchQuery);
    return DATA.map(getLocalizedStory).filter(st => {
      if (activeEra !== 'all' && st.eraGroup !== activeEra) return false;
      if (!nq) return true;
      if (norm(st.title).includes(nq)) return true;
      if (norm(st.physicist).includes(nq)) return true;
      if (norm(st.eraLabel).includes(nq)) return true;
      if (norm(st.branch).includes(nq)) return true;
      if (norm(st.lead).includes(nq)) return true;
      return st.sections.some(sec =>
        norm(sec.heading).includes(nq) ||
        (sec.paragraphs || []).some(p => norm(p).includes(nq))
      );
    });
  };

  function renderPills() {
    if (!eraPills) return;
    eraPills.innerHTML = getEraFilters().map(f =>
      `<button type="button" class="ps-pill${activeEra === f.id ? ' active' : ''}" data-era="${escHtml(f.id)}">${escHtml(f.label)}</button>`
    ).join('');
    eraPills.querySelectorAll('.ps-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        activeEra = btn.dataset.era || 'all';
        renderPills();
        renderShelf();
      });
    });
  }

  function renderShelf() {
    if (!storyList) return;
    const filtered = getFilteredStories();
    const readBadgeTxt = tr('stories.readBadge', '✓ Đã đọc');
    if (shelfMeta) {
      const cntTxt = tr('stories.count', '{n} câu chuyện').replace('{n}', String(filtered.length));
      const progTxt = tr('stories.readProgress', 'Đã đọc {r}/{t}')
        .replace('{r}', String(readSet.size))
        .replace('{t}', String(DATA.length));
      shelfMeta.innerHTML = `<span>${escHtml(cntTxt)}</span><span>${escHtml(progTxt)}</span>`;
    }
    if (!filtered.length) {
      storyList.innerHTML = `<div class="ps-empty-list">${escHtml(tr('stories.empty', 'Không tìm thấy giai thoại phù hợp.'))}</div>`;
      return;
    }
    storyList.innerHTML = filtered.map(st => {
      const isActive = st.id === activeId;
      const isRead = readSet.has(st.id);
      return `
        <button type="button" class="ps-story-card${isActive ? ' active' : ''}" data-story-id="${escHtml(st.id)}">
          <div class="ps-card-row">
            ${renderPortraitThumb(st, 'ps-card-avatar', st.physicist)}
            <div class="ps-card-body">
              <div class="ps-card-top">
                <span class="ps-card-era">${escHtml(st.eraLabel)}</span>
                ${isRead ? `<span class="ps-card-read">${escHtml(readBadgeTxt)}</span>` : ''}
              </div>
              <div class="ps-card-title">${escHtml(st.title)}</div>
              <div class="ps-card-sub">
                <span>${escHtml(st.physicist)}</span>
                <span>${escHtml(st.readTime)}</span>
              </div>
            </div>
          </div>
        </button>
      `;
    }).join('');

    storyList.querySelectorAll('.ps-story-card').forEach(btn => {
      btn.addEventListener('click', () => {
        activeId = btn.dataset.storyId;
        if (layoutMode === 'grid') applyLayoutMode('grid', true);
        renderShelf();
        renderArticle(activeId);
        if (window.innerWidth <= 920) shelf?.classList.remove('open');
      });
    });
  }

  function updateProgress() {
    if (!reader || !progressFill) return;
    const maxScroll = reader.scrollHeight - reader.clientHeight;
    if (maxScroll <= 0) {
      progressFill.style.width = '100%';
      return;
    }
    const pct = Math.max(0, Math.min(100, (reader.scrollTop / maxScroll) * 100));
    progressFill.style.width = `${pct.toFixed(1)}%`;
  }

  function getStoriesState() {
    return {
      storyId: activeId,
      activeId,
      readerScrollTop: reader ? reader.scrollTop : 0,
      shelfScrollTop: storyList ? storyList.scrollTop : 0
    };
  }

  function openSimulation(simId) {
    // Capture & pass state while stories-active is still on body so back-nav records exact origin & scrollTop
    const state = getStoriesState();
    if (typeof window.__openSimById__ === 'function') {
      try {
        window.__openSimById__(simId);
        if (typeof window.__setBackNavStoriesOrigin__ === 'function') {
          window.__setBackNavStoriesOrigin__(state);
        }
        closePhysicistStories();
        return;
      } catch (_) {}
    }
    closePhysicistStories();
    if (typeof window.openSim === 'function') {
      try { window.openSim(simId); return; } catch (_) {}
    }
    if (typeof window.__selectSimById__ === 'function') {
      try { window.__selectSimById__(simId); return; } catch (_) {}
    }
    const item = document.querySelector(`.sim-item[data-id="${simId}"], [data-sim-id="${simId}"]`);
    if (item) item.click();
  }

  function renderArticle(id) {
    if (!article) return;
    const idx = DATA.findIndex(s => s.id === id);
    const rawSt = idx >= 0 ? DATA[idx] : DATA[0];
    if (!rawSt) {
      article.innerHTML = `<p>${escHtml(tr('stories.noData', 'Chưa có dữ liệu giai thoại.'))}</p>`;
      return;
    }
    const st = getLocalizedStory(rawSt);
    activeId = st.id;
    const isRead = readSet.has(st.id);
    const prevStory = idx > 0 ? getLocalizedStory(DATA[idx - 1]) : null;
    const nextStory = idx >= 0 && idx < DATA.length - 1 ? getLocalizedStory(DATA[idx + 1]) : null;
    const primaryPortrait = getPortraitSrc(st.portraitKey);
    const secondaryPortrait = getPortraitSrc(st.secondaryPortraitKey);
    const readBadgeTxt = tr('stories.readBadge', 'Đã đọc').replace(/^[\u2713\u2714]\s*/, '');

    const sectionsHtml = st.sections.map((sec, sIdx) => {
      const paras = (sec.paragraphs || []).map(p => `<p>${renderRichText(p)}</p>`).join('');
      const quoteHtml = sec.quote
        ? `<blockquote class="ps-quote${primaryPortrait ? ' has-portrait' : ''}">
            ${primaryPortrait ? `<img class="ps-quote-portrait" src="${primaryPortrait}" alt="${escHtml(st.physicist)}" loading="lazy" decoding="async" draggable="false">` : ''}
            <div class="ps-quote-body">
              <div class="ps-quote-text">${renderRichText(sec.quote.text).replace(/\n/g, '<br>')}</div>
              <cite>— ${escHtml(sec.quote.cite)}</cite>
            </div>
          </blockquote>`
        : '';
      const noteHtml = sec.note
        ? `<aside class="ps-note-box"><strong>${renderRichText(sec.note.title)}</strong>${renderRichText(sec.note.body)}</aside>`
        : '';
      return `
        <section class="ps-section${sIdx === 0 ? ' ps-opening' : ''}">
          <h3>${escHtml(sec.heading)}</h3>
          ${paras}
          ${quoteHtml}
          ${noteHtml}
        </section>
      `;
    }).join('');

    const simsHtml = Array.isArray(st.simIds) && st.simIds.length
      ? `
        <div class="ps-sim-links">
          ${st.simIds.map(sid => {
            const label = tr('stories.openSim', 'Mở mô phỏng: {title}').replace(/^[\u25B6\u25BA]\s*/, '').replace('{title}', getSimTitle(sid));
            return `<button type="button" class="ps-sim-chip" data-open-sim="${escHtml(sid)}">${window.IconKit ? window.IconKit.svg('play', { size: 11 }) + ' ' : ''}${escHtml(label)}</button>`;
          }).join('')}
        </div>
      `
      : '';

    const heroIllusHtml = primaryPortrait
      ? `<div class="ps-hero-illus${secondaryPortrait ? ' is-dual' : ''}">
          <img class="ps-hero-img" src="${primaryPortrait}" alt="${escHtml(st.physicist)}" loading="eager" decoding="async" draggable="false">
          ${secondaryPortrait ? `<img class="ps-hero-img is-second" src="${secondaryPortrait}" alt="Albert Einstein" loading="eager" decoding="async" draggable="false">` : ''}
        </div>`
      : '';

    const counterTxt = tr('stories.storyCounter', 'Câu chuyện {i} / {t}')
      .replace('{i}', String(idx + 1))
      .replace('{t}', String(DATA.length));

    article.innerHTML = `
      <header class="ps-hero">
        <div class="ps-hero-top${heroIllusHtml ? ' has-illus' : ''}">
          <div class="ps-hero-main">
            <div class="ps-hero-badges">
              <span class="ps-badge ps-badge-era">${escHtml(st.eraLabel)}</span>
              <span class="ps-badge ps-badge-time">${window.IconKit ? window.IconKit.svg('circle', { size: 12 }) + ' ' : ''}${escHtml(st.readTime)}</span>
              ${isRead ? `<span class="ps-badge ps-badge-read">${window.IconKit ? window.IconKit.svg('check', { size: 12 }) + ' ' : ''}${escHtml(readBadgeTxt)}</span>` : ''}
            </div>
            <h1 class="ps-hero-title">${escHtml(st.title)}</h1>
            <p class="ps-hero-lead">${renderRichText(st.lead)}</p>
          </div>
          ${heroIllusHtml}
        </div>
        <div class="ps-profile-strip">
          ${heroIllusHtml ? '' : renderPortraitThumb(st, 'ps-avatar-img', st.physicist)}
          <div class="ps-profile-info">
            <div class="ps-profile-name">${escHtml(st.physicist)} <span style="font-weight:500;opacity:0.72;">(${escHtml(st.lifespan)})</span></div>
            <div class="ps-profile-meta">${escHtml(st.branch)}</div>
          </div>
        </div>
      </header>

      ${sectionsHtml}

      <div class="ps-takeaway-card">
        <h4>${escHtml(tr('stories.takeawayTitle', 'Điều câu chuyện để lại'))}</h4>
        <p>${renderRichText(st.takeaway)}</p>
        ${simsHtml}
      </div>

      <footer class="ps-footer-nav">
        <div class="ps-mark-row">
          <button type="button" class="ps-mark-btn${isRead ? ' is-read' : ''}" id="psMarkReadBtn">
            ${window.IconKit ? window.IconKit.svg(isRead ? 'check' : 'circle', { size: 13 }) + ' ' : ''}${escHtml((isRead ? tr('stories.markDone', 'Đã đánh dấu hoàn thành') : tr('stories.markTodo', 'Đánh dấu đã đọc xong')).replace(/^[\u2713\u2714\u25CB]\s*/, ''))}
          </button>
          <span style="font-size:12px;opacity:0.65;">${escHtml(counterTxt)}</span>
        </div>
        <div class="ps-pager">
          <button type="button" class="ps-pager-btn prev" id="psPrevBtn" ${prevStory ? '' : 'disabled'}>
            <small>${escHtml(tr('stories.prevLabel', '← Câu chuyện trước'))}</small>
            <span>${escHtml(prevStory ? prevStory.title : tr('stories.firstStory', 'Đây là câu chuyện mở đầu'))}</span>
          </button>
          <button type="button" class="ps-pager-btn next" id="psNextBtn" ${nextStory ? '' : 'disabled'}>
            <small>${escHtml(tr('stories.nextLabel', 'Câu chuyện tiếp theo →'))}</small>
            <span>${escHtml(nextStory ? nextStory.title : tr('stories.lastStory', 'Bạn đã đi hết tuyển tập'))}</span>
          </button>
        </div>
      </footer>
    `;

    article.querySelectorAll('[data-open-sim]').forEach(btn => {
      btn.addEventListener('click', () => openSimulation(btn.dataset.openSim));
    });

    document.getElementById('psMarkReadBtn')?.addEventListener('click', () => {
      if (readSet.has(st.id)) readSet.delete(st.id);
      else readSet.add(st.id);
      saveReadSet();
      renderShelf();
      renderArticle(st.id);
    });

    document.getElementById('psPrevBtn')?.addEventListener('click', () => {
      if (prevStory) {
        activeId = prevStory.id;
        renderShelf();
        renderArticle(activeId);
      }
    });

    document.getElementById('psNextBtn')?.addEventListener('click', () => {
      if (nextStory) {
        activeId = nextStory.id;
        renderShelf();
        renderArticle(activeId);
      }
    });

    if (reader) reader.scrollTop = 0;
    requestAnimationFrame(updateProgress);
  }

  function openPhysicistStories(storyId, opts) {
    if (typeof window.__closeMindMap__ === 'function') {
      try { window.__closeMindMap__(); } catch (_) {}
    }
    if (typeof window.__closeStudyMaterials__ === 'function') {
      try { window.__closeStudyMaterials__(); } catch (_) {}
    }
    if (storyId && DATA.some(s => s.id === storyId)) {
      activeId = storyId;
      if (layoutMode === 'grid') gridReading = true;
    }
    syncStoriesLang();
    document.body.classList.add('stories-active');
    view.classList.add('open');
    view.setAttribute('aria-hidden', 'false');
    window.__setRouteHash__?.(activeId ? ('#stories?id=' + encodeURIComponent(activeId)) : '#stories');
    applyLayoutMode(layoutMode, gridReading);
    applyFontSize();
    if (!DATA.length) {
      if (article) article.innerHTML = '<div style="padding:32px;text-align:center;opacity:.7;">Đang tải giai thoại...</div>';
      ensureData().then(() => {
        if (!view.classList.contains('open')) return;
        if (storyId && DATA.some(s => s.id === storyId)) {
          activeId = storyId;
          if (layoutMode === 'grid') gridReading = true;
          window.__setRouteHash__?.('#stories?id=' + encodeURIComponent(activeId));
        }
        applyLayoutMode(layoutMode, gridReading);
        renderPills();
        renderShelf();
        renderArticle(activeId);
        if (opts && typeof opts === 'object') {
          const targetReaderY = typeof opts.readerScrollTop === 'number' ? opts.readerScrollTop : null;
          const targetShelfY = typeof opts.shelfScrollTop === 'number' ? opts.shelfScrollTop : null;
          if (targetShelfY !== null && storyList) storyList.scrollTop = targetShelfY;
          if (targetReaderY !== null && reader) {
            reader.scrollTop = targetReaderY;
            requestAnimationFrame(() => { if (reader) reader.scrollTop = targetReaderY; updateProgress(); });
          }
        }
      });
      return;
    }
    renderPills();
    renderShelf();
    renderArticle(activeId);
    if (opts && typeof opts === 'object') {
      const targetReaderY = typeof opts.readerScrollTop === 'number' ? opts.readerScrollTop : null;
      const targetShelfY = typeof opts.shelfScrollTop === 'number' ? opts.shelfScrollTop : null;
      if (targetShelfY !== null && storyList) storyList.scrollTop = targetShelfY;
      if (targetReaderY !== null && reader) {
        reader.scrollTop = targetReaderY;
        requestAnimationFrame(() => {
          if (reader) reader.scrollTop = targetReaderY;
          updateProgress();
        });
        setTimeout(() => {
          if (reader) reader.scrollTop = targetReaderY;
          updateProgress();
        }, 120);
      }
    }
  }

  function closePhysicistStories() {
    document.body.classList.remove('stories-active');
    view.classList.remove('open');
    view.setAttribute('aria-hidden', 'true');
    shelf?.classList.remove('open');
    if (typeof window.__setRouteHash__ === 'function') {
      const cur = (location.hash || '').replace(/^#/, '').split('?')[0];
      if (cur === 'stories') {
        const actId = window.__getActiveSimId__?.();
        const slug = (actId && typeof window.__simToSlug__ === 'function') ? window.__simToSlug__(actId) : '';
        window.__setRouteHash__(slug ? ('#sim=' + slug) : '#home');
      }
    }
  }

  window.__openPhysicistStories__ = openPhysicistStories;
  window.__closePhysicistStories__ = closePhysicistStories;
  window.__getPhysicistStoriesState__ = getStoriesState;

  closeBtn?.addEventListener('click', closePhysicistStories);
  shelfToggleBtn?.addEventListener('click', () => shelf?.classList.toggle('open'));
  viewSidebarBtn?.addEventListener('click', () => {
    applyLayoutMode('sidebar', false);
    renderShelf();
    renderArticle(activeId);
  });
  viewGridBtn?.addEventListener('click', () => {
    applyLayoutMode('grid', false);
    renderShelf();
  });

  searchInput?.addEventListener('input', (e) => {
    searchQuery = (e.target.value || '').trim();
    renderShelf();
  });

  fontDecBtn?.addEventListener('click', () => {
    fontSize = Math.max(14, Math.round((fontSize - 1) * 10) / 10);
    applyFontSize();
    updateProgress();
  });

  fontIncBtn?.addEventListener('click', () => {
    fontSize = Math.min(21, Math.round((fontSize + 1) * 10) / 10);
    applyFontSize();
    updateProgress();
  });

  reader?.addEventListener('scroll', updateProgress, { passive: true });

  document.addEventListener('plab:i18n-change', () => {
    syncStoriesLang();
    if (view.classList.contains('open')) {
      renderPills();
      renderShelf();
      renderArticle(activeId);
    }
  });
  document.addEventListener('plab:i18n-pack-loaded', (ev) => {
    if (ev?.detail?.kind === 'stories' && view.classList.contains('open')) {
      renderPills();
      renderShelf();
      renderArticle(activeId);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && view.classList.contains('open')) {
      if (shelf?.classList.contains('open') && window.innerWidth <= 920) {
        shelf.classList.remove('open');
      } else {
        closePhysicistStories();
      }
    }
  });

  syncStoriesLang();
})();
