(() => {
  'use strict';
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('backdrop');
  const drawer = document.getElementById('sbCatalogDrawer');
  const introView = document.getElementById('introView');

  const isOnIntro = () => !!(introView && (introView.classList.contains('open') || getComputedStyle(introView).display !== 'none'));
  const setActiveNav = (key) => {
    document.querySelectorAll('.sb-nav-item').forEach(b => b.classList.toggle('active', b.dataset.sbNav === key));
  };
  const closeMobileSidebar = () => {
    sidebar?.classList.remove('open');
    if (!drawer?.classList.contains('open')) {
      backdrop?.classList.remove('open');
    }
  };
  const toggleDrawer = (force) => {
    if (!drawer) return;
    const open = typeof force === 'boolean' ? force : !drawer.classList.contains('open');
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('sb-drawer-open', open);
    if (!open && !sidebar?.classList.contains('open')) {
      backdrop?.classList.remove('open');
    }
  };

  // Sync active page indicator when switching between intro page & simulation canvas
  const closeStudyIfOpen = () => {
    if (typeof window.__closeStudyMaterials__ === 'function') window.__closeStudyMaterials__();
  };
  const closeStoriesIfOpen = () => {
    if (typeof window.__closePhysicistStories__ === 'function') window.__closePhysicistStories__();
  };
  const CATALOG_MODE_KEY = 'plab_sb_catalog_mode';
  const setCatalogMode = (on) => {
    const active = !!on && !isOnIntro();
    document.body.classList.toggle('sb-catalog-mode', active);
    if (drawer) {
      drawer.classList.toggle('open', active);
      drawer.setAttribute('aria-hidden', active ? 'false' : 'true');
    }
    try { localStorage.setItem(CATALOG_MODE_KEY, on ? '1' : '0'); } catch (_) {}
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  };
  let lastView = null;
  const getCurrentView = () => {
    if (document.body.classList.contains('stories-active')) return 'stories';
    if (document.body.classList.contains('study-active')) return 'study';
    if (document.body.classList.contains('mindmap-active')) return 'map';
    if (isOnIntro()) return 'home';
    return 'sims';
  };
  const syncActiveByView = () => {
    const view = getCurrentView();
    const prevView = lastView;
    lastView = view;

    if (view === 'sims' && prevView !== 'sims') {
      // Automatically switch desktop sidebar to simulation catalog list when opening a simulation
      if (window.innerWidth > 860) {
        setCatalogMode(true);
        syncDrawerPills();
      }
    } else if (view !== 'sims' && document.body.classList.contains('sb-catalog-mode')) {
      document.body.classList.remove('sb-catalog-mode');
      toggleDrawer(false);
    }

    if (view === 'stories') {
      setActiveNav('stories');
    } else if (view === 'study') {
      setActiveNav('study');
    } else if (view === 'map') {
      setActiveNav('map');
    } else if (drawer?.classList.contains('open')) {
      setActiveNav('sims');
    } else if (view === 'home') {
      setActiveNav('home');
    } else {
      setActiveNav('sims');
    }
  };

  document.getElementById('sbNavHome')?.addEventListener('click', () => {
    closeStudyIfOpen();
    closeStoriesIfOpen();
    document.body.classList.remove('sb-catalog-mode');
    toggleDrawer(false);
    closeMobileSidebar();
    setActiveNav('home');
    if (!isOnIntro()) {
      document.getElementById('homeTopBtn')?.click();
    }
    if (introView) {
      setTimeout(() => introView.scrollTo({ top: 0, behavior: 'smooth' }), 40);
    }
  });
  const syncDrawerPills = () => {
    const host = document.getElementById('sbDrawerPills');
    if (!host) return;
    const i18n = window.__PLAB_I18N__;
    const isVi = !i18n || i18n.isSource();
    const mode = isVi ? (i18n?.getGroupMode ? i18n.getGroupMode() : 'curriculum') : 'topic';

    // Keep drawer search placeholder localized
    const sbSearch = document.getElementById('sbDrawerSearchInput');
    if (sbSearch && i18n) {
      const ph = i18n.t('s.ps_drawer_search_ph') || i18n.translateText('Tìm nhanh mô phỏng, công thức...');
      if (ph && !ph.startsWith('s.ps_')) sbSearch.setAttribute('placeholder', ph);
    }

    // Ensure 2-tab group switcher (Chương trình / Chủ đề) exists right above pills;
    // hide curriculum tab for non-Vietnamese languages so GDPT 2018 never leaks.
    let tabs = document.getElementById('sbDrawerGroupTabs');
    if (!tabs) {
      tabs = document.createElement('div');
      tabs.id = 'sbDrawerGroupTabs';
      tabs.className = 'sb-drawer-group-tabs';
      tabs.innerHTML =
        '<button type="button" class="sb-drawer-gtab" data-gm="curriculum"></button>' +
        '<button type="button" class="sb-drawer-gtab" data-gm="topic"></button>';
      host.insertAdjacentElement('beforebegin', tabs);
      tabs.querySelectorAll('.sb-drawer-gtab').forEach(tb => {
        tb.addEventListener('click', () => {
          const nextMode = tb.dataset.gm;
          const gmSel = document.getElementById('setGroupModeSelect');
          if (gmSel) {
            gmSel.value = nextMode;
            gmSel.dispatchEvent(new Event('change', { bubbles: true }));
          } else if (i18n?.setGroupMode) {
            i18n.setGroupMode(nextMode);
          }
          if (nextMode === 'curriculum') {
            window.__setTopicClusterFilter__?.('all');
          }
          setTimeout(syncDrawerPills, 20);
        });
      });
    }
    const currTab = tabs.querySelector('[data-gm="curriculum"]');
    const topicTab = tabs.querySelector('[data-gm="topic"]');
    if (currTab) currTab.textContent = (i18n && i18n.t('s.ps_tab_curriculum')) || 'Lớp / ĐH';
    if (topicTab) topicTab.textContent = (i18n && i18n.t('s.ps_tab_topic')) || 'Chủ đề';
    tabs.style.display = isVi ? '' : 'none';
    tabs.querySelectorAll('.sb-drawer-gtab').forEach(tb => {
      tb.classList.toggle('active', tb.dataset.gm === mode);
    });

    host.innerHTML = '';
    if (mode === 'topic') {
      // Topic lookup pills filter directly by simulation topic cluster key (not search text)
      const topics = (i18n?.TOPIC_CLUSTERS) || [];
      const curTopic = window.__getTopicClusterFilter__?.() || 'all';
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'sb-drawer-pill' + (curTopic === 'all' ? ' active' : '');
      allBtn.textContent = (i18n && i18n.t('s.ps_pill_all')) || 'Tất cả';
      allBtn.addEventListener('click', () => {
        window.__setTopicClusterFilter__?.('all');
        syncDrawerPills();
      });
      host.appendChild(allBtn);

      const topicList = topics.length ? topics : [
        { key: 'mechanics', label: 'Cơ học' },
        { key: 'fluids', label: 'Chất lưu' },
        { key: 'waves', label: 'Sóng' },
        { key: 'thermo', label: 'Nhiệt học' },
        { key: 'electro', label: 'Điện học' },
        { key: 'magnet', label: 'Từ trường' },
        { key: 'optics', label: 'Quang học' },
        { key: 'modern', label: 'Hiện đại' }
      ];
      topicList.forEach(tc => {
        const lbl = tc.label || tc.key;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sb-drawer-pill' + (curTopic === tc.key ? ' active' : '');
        btn.textContent = lbl;
        btn.addEventListener('click', () => {
          window.__setTopicClusterFilter__?.(tc.key);
          syncDrawerPills();
        });
        host.appendChild(btn);
      });
    } else {
      const src = document.getElementById('filterPills');
      if (!src) return;
      src.querySelectorAll('.pill, button').forEach(p => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sb-drawer-pill' + (p.classList.contains('active') ? ' active' : '');
        btn.textContent = p.textContent.trim();
        btn.addEventListener('click', () => {
          p.click();
          syncDrawerPills();
        });
        host.appendChild(btn);
      });
    }
  };
  document.getElementById('sbDrawerModeBtn')?.addEventListener('click', () => {
    setCatalogMode(false);
    toggleDrawer(false);
    syncActiveByView();
  });

  document.getElementById('sbNavSims')?.addEventListener('click', () => {
    closeStudyIfOpen();
    closeStoriesIfOpen();
    closeMobileSidebar();
    if (isOnIntro()) {
      toggleDrawer(false);
      setActiveNav('sims');
      const target = document.getElementById('p0SearchHub') || document.getElementById('lessonCatalogSec');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => document.getElementById('searchInput')?.focus({ preventScroll: true }), 320);
    } else if (window.innerWidth > 860) {
      // Desktop while viewing a sim: dock sidebar into full catalog lookup mode
      const next = !document.body.classList.contains('sb-catalog-mode');
      setCatalogMode(next);
      syncDrawerPills();
      setActiveNav('sims');
      if (next) setTimeout(() => document.getElementById('sbDrawerSearchInput')?.focus({ preventScroll: true }), 120);
    } else {
      const willOpen = !drawer?.classList.contains('open');
      toggleDrawer(willOpen);
      syncDrawerPills();
      setActiveNav('sims');
    }
  });

  document.getElementById('sbNavMap')?.addEventListener('click', () => {
    closeStudyIfOpen();
    closeStoriesIfOpen();
    toggleDrawer(false);
    closeMobileSidebar();
    setActiveNav('map');
    document.getElementById('heroOpenMindmap')?.click();
  });

  document.getElementById('sbNavStudy')?.addEventListener('click', () => {
    closeStoriesIfOpen();
    toggleDrawer(false);
    closeMobileSidebar();
    setActiveNav('study');
    if (typeof window.__openStudyMaterials__ === 'function') window.__openStudyMaterials__();
  });

  document.getElementById('sbNavStories')?.addEventListener('click', () => {
    closeStudyIfOpen();
    toggleDrawer(false);
    closeMobileSidebar();
    setActiveNav('stories');
    if (typeof window.__openPhysicistStories__ === 'function') window.__openPhysicistStories__();
  });

  document.getElementById('sbNavRes')?.addEventListener('click', () => {
    closeStudyIfOpen();
    closeStoriesIfOpen();
    toggleDrawer(false);
    closeMobileSidebar();
    setActiveNav('res');
    const goRes = () => {
      const sec = document.getElementById('relatedFieldsSec');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
      else document.getElementById('rfOpenChem')?.click();
    };
    if (!isOnIntro()) {
      document.getElementById('homeTopBtn')?.click();
      setTimeout(goRes, 180);
    } else {
      goRes();
    }
  });

  document.getElementById('sbNavSet')?.addEventListener('click', () => {
    toggleDrawer(false);
    closeMobileSidebar();
    document.getElementById('settingsBtn')?.click();
  });

  document.getElementById('sbDrawerClose')?.addEventListener('click', () => {
    toggleDrawer(false);
    syncActiveByView();
  });

  // Clicking backdrop closes both mobile sidebar and catalog drawer cleanly
  backdrop?.addEventListener('click', () => {
    toggleDrawer(false);
    closeMobileSidebar();
    syncActiveByView();
  });

  // Clicking any simulation item closes drawer on mobile, keeps lookup sidebar docked on desktop catalog mode
  document.getElementById('simList')?.addEventListener('click', (e) => {
    if (e.target.closest('.sim-item')) {
      if (!document.body.classList.contains('sb-catalog-mode') || window.innerWidth <= 860) {
        toggleDrawer(false);
        closeMobileSidebar();
      }
      setActiveNav('sims');
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      toggleDrawer(true);
      setActiveNav('sims');
    } else if (e.key === 'Escape') {
      if (drawer?.classList.contains('open')) {
        toggleDrawer(false);
        syncActiveByView();
      } else if (sidebar?.classList.contains('open')) {
        closeMobileSidebar();
      }
    }
  });

  const sbDrawerSearch = document.getElementById('sbDrawerSearchInput');
  if (sbDrawerSearch) {
    const mainSearch = document.getElementById('searchInput');
    sbDrawerSearch.addEventListener('input', () => {
      if (mainSearch && mainSearch.value !== sbDrawerSearch.value) {
        mainSearch.value = sbDrawerSearch.value;
        mainSearch.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  }
  if (introView) {
    new MutationObserver(syncActiveByView).observe(introView, { attributes: true, attributeFilter: ['class'] });
  }
  new MutationObserver(syncActiveByView).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  syncActiveByView();

  const aboutBackdrop = document.getElementById('aboutBackdrop');
  const openAbout = () => {
    toggleDrawer(false);
    closeMobileSidebar();
    aboutBackdrop?.classList.add('open');
    aboutBackdrop?.setAttribute('aria-hidden', 'false');
    setActiveNav('about');
  };
  const closeAbout = () => {
    aboutBackdrop?.classList.remove('open');
    aboutBackdrop?.setAttribute('aria-hidden', 'true');
    syncActiveByView();
  };
  document.getElementById('sbNavAbout')?.addEventListener('click', openAbout);
  document.getElementById('aboutCloseBtn')?.addEventListener('click', closeAbout);
  document.getElementById('aboutDoneBtn')?.addEventListener('click', closeAbout);
  aboutBackdrop?.addEventListener('click', (e) => {
    if (e.target === aboutBackdrop) closeAbout();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aboutBackdrop?.classList.contains('open')) {
      e.stopPropagation();
      closeAbout();
    }
  });

  function syncSidebarLang() {
    const t = document.getElementById('sbMockTitle');
    if (t) t.innerHTML = T('sidebar.brandHtml');
    const map = {
      home: T('sidebar.nav.home'),
      sims: T('sidebar.nav.sims'),
      map: T('sidebar.nav.map'),
      study: T('sidebar.nav.study') === 'sidebar.nav.study' ? 'Học liệu' : T('sidebar.nav.study'),
      formulas: T('sidebar.nav.formulas') === 'sidebar.nav.formulas' ? 'Công thức' : T('sidebar.nav.formulas'),
      constants: T('sidebar.nav.constants') === 'sidebar.nav.constants' ? 'Hằng số' : T('sidebar.nav.constants'),
      stories: T('sidebar.nav.stories') === 'sidebar.nav.stories' ? 'Giai thoại' : T('sidebar.nav.stories'),
      res: T('sidebar.nav.res'),
      set: T('sidebar.nav.set'),
      about: T('sidebar.nav.about') === 'sidebar.nav.about' ? 'Về tôi' : T('sidebar.nav.about')
    };
    document.querySelectorAll('[data-sb-lbl]').forEach(el => {
      const k = el.dataset.sbLbl;
      if (map[k]) el.textContent = map[k];
    });
    const tr = (k, fb) => { const v = T(k); return v === k ? fb : v; };
    const aboutIds = [
      ['aboutTitle', 'about.title', 'Về tôi'],
      ['aboutSub', 'about.sub', 'Tác giả & thông tin dự án PhysicsSpace'],
      ['aboutName', 'about.name', 'Thanh Ngà was here'],
      ['aboutBio', 'about.bio', 'Yo, mình là Thanh Ngà, sinh viên ngành Sư phạm Vật lý. Mình rất lười chép tay nên mình sẽ điện tử hóa mọi thứ, và PhysicsSpace ra đời. Nhằm hiện thực hóa mong muốn tổng hợp và hệ thống hóa kiến thức Vật lý một cách trực quan, sinh động và dễ nhớ — vừa đồng hành cùng việc học của bản thân, vừa là không gian chia sẻ hữu ích cho mọi người.'],
      ['aboutQaTitle', 'about.qaTitle', 'Q & A'],
      ['aboutQa1Q', 'about.qa1q', 'Web sẽ tiếp tục phát triển không?'],
      ['aboutQa1A', 'about.qa1a', 'Có, và nó sẽ tỉ lệ thuận với lượng kiến thức của mình^^'],
      ['aboutQa2Q', 'about.qa2q', 'Web có mục đích thương mại không?'],
      ['aboutQa2A', 'about.qa2a', 'Hiện tại thì không. Nhưng sẽ không open source:D'],
      ['aboutQa3Q', 'about.qa3q', 'Web được tạo ra như thế nào?'],
      ['aboutQa3A', 'about.qa3a', 'Chủ yếu là ra lệnh cho AI, xem xét lại lỗi và sửa (một mẹo là chia module để AI không phí token, không quên context) sau đó đơn giản là deploy (host bởi Cloudflare). Mình cũng không có ý định mua domain nên địa chỉ khá xấu:v'],
      ['aboutQa4Q', 'about.qa4q', 'Kiến thức trên Web có được kiểm chứng không?'],
      ['aboutQa4A', 'about.qa4a', 'Được rà soát dựa trên kiến thức và tài liệu tham khảo, tuy nhiên sẽ có những sai sót nhất định. Đặc biệt là phần giai thoại và các câu chuyện xung quanh nó, do được tổng hợp từ nhiều nguồn nên không thể đảm bảo đúng 100% được.'],
      ['aboutQa5Q', 'about.qa5q', 'Tại sao là web này?'],
      ['aboutQa5A', 'about.qa5a', 'Giữa vô số app có cùng ý tưởng ngoài kia, bạn sẽ có nhiều chọn lựa mà không nhất thiết dừng chân tại đây. Nhưng web sẽ có những điều đặc biệt như sau:'],
      ['aboutQa5B1', 'about.qa5b1', 'Thứ nhất, web chủ yếu sử dụng mô phỏng 2D và 2.5D nên đã rất nhẹ để render, trải nghiệm được đặt lên hàng đầu.'],
      ['aboutQa5B2', 'about.qa5b2', 'Thứ hai, web này không chỉ tập trung vào ôn thi hay luyện đề mà còn sẽ mở rộng kiến thức rất nhiều xoay quanh chủ đề Vật Lý và các lĩnh vực có liên quan.'],
      ['aboutQa5B3', 'about.qa5b3', 'Thứ ba, web hỗ trợ cả tiếng Anh và nhiều ngôn ngữ khác. Rất thích hợp để học Vật Lý bằng tiếng Anh.'],
      ['aboutQa5End', 'about.qa5end', 'Ở đây, chúng ta học Vật Lý vì lựa chọn, không phải nhiệm vụ. Vậy nên nếu có cùng tần số với mình thì đây là một lựa chọn không tồi;)'],
      ['aboutQa6Q', 'about.qa6q', 'Vì sao là màu xanh lá cây?'],
      ['aboutQa6A', 'about.qa6a', ':>'],
      ['aboutQa7Q', 'about.qa7q', 'Các mô phỏng đã hoàn thiện hết chưa?'],
      ['aboutQa7A', 'about.qa7a', 'Chưa, hiện vẫn còn một số mô phỏng gặp lỗi hoặc chưa thật sự sát với thực tế. Mình sẽ tiếp tục sửa và bổ sung dần khi có thêm thời gian. Nếu bạn phát hiện lỗi hoặc có đề xuất hãy gửi feedback cho mình qua email nha._.'],
      ['aboutContactText', 'about.contactValue', 'td.thanhnga@gmail.com']
    ];
    aboutIds.forEach(([id, key, fb]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = tr(key, fb);
    });
    const tag = document.getElementById('sbTagLines');
    if (tag) tag.innerHTML = T('sidebar.taglineHtml');
    const dt = document.getElementById('sbDrawerTitle');
    if (dt) dt.textContent = T('sidebar.drawerTitle');
  }
  syncSidebarLang();
  document.addEventListener('plab:i18n-change', syncSidebarLang);
})();

/* ---- Smooth Fade-In On Scroll Reveal Engine ---- */
(() => {
  'use strict';
  const introView = document.getElementById('introView');
  if (!introView) return;

  const prefersReduced = () =>
    document.body.classList.contains('no-anim') ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const revealEl = (el) => {
    el.classList.add('reveal-visible');
  };

  let observer = null;
  const createObserver = () => {
    if (!('IntersectionObserver' in window)) return null;
    return new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealEl(entry.target);
          observer?.unobserve(entry.target);
        }
      });
    }, {
      root: introView,
      threshold: 0.05,
      rootMargin: '0px 0px -16px 0px'
    });
  };
  observer = createObserver();

  const collectTargets = () => {
    const sections = introView.querySelectorAll(
      '.ref-hero, #quickAccessSec, #heroQuoteCard, #relatedFieldsSec, #p0SearchHub, .il-toolbar'
    );
    sections.forEach((el, i) => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
        el.style.setProperty('--rv-delay', `${Math.min(i * 55, 220)}ms`);
      }
    });

    introView.querySelectorAll('.ref-quick-3x2 .ref-qcard').forEach((el, i) => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
        el.style.setProperty('--rv-delay', `${(i % 6) * 55}ms`);
      }
    });

    introView.querySelectorAll('.rf-grid .rf-card').forEach((el, i) => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
        el.style.setProperty('--rv-delay', `${i * 75}ms`);
      }
    });

    introView.querySelectorAll('#introLessonGrid .il-card').forEach((el, i) => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
        el.style.setProperty('--rv-delay', `${(i % 6) * 50}ms`);
      }
    });
  };

  const revealVisibleNow = () => {
    const items = introView.querySelectorAll('.reveal-on-scroll:not(.reveal-visible)');
    if (prefersReduced()) {
      items.forEach(revealEl);
      return;
    }
    const rootRect = introView.getBoundingClientRect();
    const visibleTop = Math.max(0, rootRect.top);
    const visibleBottom = Math.min(window.innerHeight || 800, rootRect.bottom || window.innerHeight || 800);
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.top < visibleBottom + 24 && r.bottom > visibleTop - 24) {
        revealEl(el);
        observer?.unobserve(el);
      } else if (observer) {
        observer.observe(el);
      }
    });
  };

  const scanAndObserve = () => {
    collectTargets();
    if (prefersReduced()) {
      introView.querySelectorAll('.reveal-on-scroll').forEach(revealEl);
      return;
    }
    requestAnimationFrame(revealVisibleNow);
  };

  // Throttled scroll fallback to guarantee nothing gets stuck invisible
  let ticking = false;
  introView.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      revealVisibleNow();
      ticking = false;
    });
  }, { passive: true });

  // Re-run whenever lesson grid re-renders (filter / search / grade change)
  const grid = document.getElementById('introLessonGrid');
  if (grid) {
    new MutationObserver(() => {
      grid.querySelectorAll('.il-card').forEach((el) => {
        el.classList.add('reveal-on-scroll', 'reveal-visible');
      });
      requestAnimationFrame(scanAndObserve);
    }).observe(grid, { childList: true });
  }

  // Re-run when introView opens
  new MutationObserver(() => {
    if (introView.classList.contains('open')) {
      setTimeout(scanAndObserve, 40);
    }
  }).observe(introView, { attributes: true, attributeFilter: ['class'] });

  // Also reveal immediately if user toggles no-anim setting
  new MutationObserver(() => {
    if (prefersReduced()) {
      introView.querySelectorAll('.reveal-on-scroll').forEach(revealEl);
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('resize', () => requestAnimationFrame(revealVisibleNow), { passive: true });
  setTimeout(scanAndObserve, 60);
})();

/* Flexible 2-column intro balancer:
   When the left column (grade/topic cards) gets taller than the right quote card,
   move #relatedFieldsSec into .intro-split-right under #heroQuoteCard. */
(() => {
  const split = document.querySelector('.intro-top-split');
  const leftCol = split?.querySelector('.intro-split-left');
  const rightCol = split?.querySelector('.intro-split-right');
  const rfSec = document.getElementById('relatedFieldsSec');
  if (!split || !leftCol || !rightCol || !rfSec) return;

  const isSingleColumn = () => window.matchMedia('(max-width: 1020px)').matches;
  let rafId = 0;

  const measureLeftBaseHeight = () => {
    const cs = getComputedStyle(leftCol);
    const gap = parseFloat(cs.rowGap || cs.gap) || 0;
    let total = 0;
    let count = 0;
    for (const child of leftCol.children) {
      if (child === rfSec) continue;
      const rect = child.getBoundingClientRect();
      if (rect.height <= 0) continue;
      total += rect.height;
      count++;
    }
    if (count > 1) total += gap * (count - 1);
    return total;
  };

  const applyBalance = () => {
    rafId = 0;
    if (isSingleColumn()) {
      if (rfSec.parentElement !== leftCol) leftCol.appendChild(rfSec);
      rightCol.classList.remove('has-rf');
      return;
    }

    const leftBaseH = measureLeftBaseHeight();
    if (leftBaseH <= 0) return;

    const rightW = rightCol.getBoundingClientRect().width;
    const rightNaturalH = Math.max(320, Math.min(400, rightW || 360));
    const inRight = rfSec.parentElement === rightCol;

    // Hysteresis prevents flickering near the threshold
    const shouldGoRight = inRight
      ? leftBaseH > rightNaturalH - 20
      : leftBaseH > rightNaturalH + 10;

    if (shouldGoRight) {
      if (!inRight) rightCol.appendChild(rfSec);
      rightCol.classList.add('has-rf');
    } else {
      if (inRight) leftCol.appendChild(rfSec);
      rightCol.classList.remove('has-rf');
    }
  };

  const scheduleBalance = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(applyBalance);
  };

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(scheduleBalance);
    const quickGrid = leftCol.querySelector('.ref-quick-grid');
    if (quickGrid) ro.observe(quickGrid);
    ro.observe(rightCol);
  }

  const quickGrid = leftCol.querySelector('.ref-quick-grid');
  if (quickGrid) {
    new MutationObserver(scheduleBalance).observe(quickGrid, { childList: true, subtree: false });
  }

  const introView = document.getElementById('introView');
  if (introView) {
    new MutationObserver(() => {
      if (introView.classList.contains('open')) scheduleBalance();
    }).observe(introView, { attributes: true, attributeFilter: ['class'] });
  }

  window.addEventListener('resize', scheduleBalance, { passive: true });
  setTimeout(scheduleBalance, 80);
  setTimeout(scheduleBalance, 350);
  window.__rebalanceIntroSplit__ = scheduleBalance;
})();
