/* =========================================================
   js/back-nav.js — Điều hướng Trở về thông minh toàn trang web
   1. Chuẩn hóa văn bản các nút trở về (loại bỏ ký tự ← trùng lặp vì đã có SVG).
   2. Đồng bộ nhãn & tooltip cho #homeTopBtn theo ngôn ngữ (VI / EN / ...).
   3. Ghi nhớ ngữ cảnh chuyển tab (vd: Học liệu → Mô phỏng, Sơ đồ → Học liệu)
      để bấm "Quay lại" quay về đúng nơi vừa rời đi.
   4. Hỗ trợ phím tắt Alt + ← để trở về nhanh ở mọi trang.
   ========================================================= */
(function initUnifiedBackNav() {
  'use strict';

  const BACK_SELECTOR = '.home-back-btn, .mm-btn.mm-back, .sm-back-btn, .rf-back-btn';
  let navOrigin = null; // 'study' | 'map' | 'stories' | 'home' | null
  let savedStoriesState = null;
  let isApplyingOrigin = false;

  const getLangPrefix = () => {
    try {
      const lang = (window.__PLAB_I18N__?.getLang?.() || document.documentElement.lang || 'vi').toLowerCase();
      if (lang.startsWith('en')) return 'en';
      if (lang.startsWith('de')) return 'de';
      if (lang.startsWith('ru')) return 'ru';
      return 'vi';
    } catch (_) {
      return 'vi';
    }
  };

  function getLabels() {
    const code = getLangPrefix();
    const MAP = {
      en: {
        home: 'Home',
        back: 'Back',
        toStudy: 'Materials',
        toMap: 'Mind Map',
        toStories: 'Stories',
        homeTip: 'Back to Home (Alt + ←)',
        toStudyTip: 'Back to Study Materials (Alt + ←)',
        toMapTip: 'Back to Mind Map (Alt + ←)',
        toStoriesTip: 'Back to Physicist Stories (Alt + ←)'
      },
      de: {
        home: 'Startseite',
        back: 'Zurück',
        toStudy: 'Materialien',
        toMap: 'Mindmap',
        toStories: 'Anekdoten',
        homeTip: 'Zur Startseite (Alt + ←)',
        toStudyTip: 'Zurück zu Lernmaterialien (Alt + ←)',
        toMapTip: 'Zurück zur Mindmap (Alt + ←)',
        toStoriesTip: 'Zurück zu Anekdoten (Alt + ←)'
      },
      ru: {
        home: 'Главная',
        back: 'Назад',
        toStudy: 'Материалы',
        toMap: 'Карта',
        toStories: 'Истории',
        homeTip: 'На главную (Alt + ←)',
        toStudyTip: 'Назад к материалам (Alt + ←)',
        toMapTip: 'Назад к карте (Alt + ←)',
        toStoriesTip: 'Назад к историям (Alt + ←)'
      },
      vi: {
        home: 'Trang chủ',
        back: 'Quay lại',
        toStudy: 'Về Học liệu',
        toMap: 'Về Sơ đồ',
        toStories: 'Về Giai thoại',
        homeTip: 'Quay về Trang chủ (Alt + ←)',
        toStudyTip: 'Quay lại Học liệu (Alt + ←)',
        toMapTip: 'Quay lại Sơ đồ tư duy (Alt + ←)',
        toStoriesTip: 'Quay lại Giai thoại (Alt + ←)'
      }
    };
    return MAP[code] || MAP.vi;
  }

  // Strip raw unicode left arrow so our crisp CSS SVG arrow never doubles up
  function stripLeadingArrow(el) {
    if (!el) return;
    const raw = (el.textContent || '').trim();
    if (!raw) return;
    const cleaned = raw.replace(/^[←‹⟨]+\s*/g, '').trim();
    if (cleaned !== raw) {
      el.textContent = cleaned;
    }
  }

  function updateHomeBackButton() {
    const homeBtn = document.getElementById('homeTopBtn');
    if (!homeBtn) return;
    const L = getLabels();

    if (navOrigin === 'stories') {
      homeBtn.textContent = L.toStories;
      homeBtn.title = L.toStoriesTip;
      homeBtn.setAttribute('aria-label', L.toStoriesTip);
      homeBtn.classList.add('ps-back-has-origin');
    } else if (navOrigin === 'study') {
      homeBtn.textContent = L.toStudy;
      homeBtn.title = L.toStudyTip;
      homeBtn.setAttribute('aria-label', L.toStudyTip);
      homeBtn.classList.add('ps-back-has-origin');
    } else if (navOrigin === 'map') {
      homeBtn.textContent = L.toMap;
      homeBtn.title = L.toMapTip;
      homeBtn.setAttribute('aria-label', L.toMapTip);
      homeBtn.classList.add('ps-back-has-origin');
    } else {
      homeBtn.textContent = L.home;
      homeBtn.title = L.homeTip;
      homeBtn.setAttribute('aria-label', L.homeTip);
      homeBtn.classList.remove('ps-back-has-origin');
    }
  }

  function syncAllBackButtons() {
    document.querySelectorAll(BACK_SELECTOR).forEach(btn => {
      if (btn.id === 'homeTopBtn') return;
      stripLeadingArrow(btn);
      if (!btn.title) {
        btn.title = `${getLabels().back} (Esc / Alt + ←)`;
      }
    });
    updateHomeBackButton();
  }

  let savedStudyState = null;
  let explicitOriginPending = false;

  window.__setBackNavOrigin__ = (origin, state) => {
    navOrigin = origin || null;
    explicitOriginPending = !!navOrigin;
    if (navOrigin === 'stories') {
      savedStoriesState = state && typeof state === 'object' ? { ...state } : null;
      savedStudyState = null;
    } else if (navOrigin === 'study') {
      savedStudyState = state && typeof state === 'object' ? { ...state } : null;
      savedStoriesState = null;
    } else {
      savedStoriesState = null;
      savedStudyState = null;
    }
    updateHomeBackButton();
  };

  window.__setBackNavStoriesOrigin__ = (state) => {
    window.__setBackNavOrigin__('stories', state);
  };
  window.__getBackNavState__ = () => ({
    navOrigin,
    savedStoriesState,
    savedStudyState
  });
  window.__restoreBackNavState__ = (st) => {
    if (!st || typeof st !== 'object') return;
    navOrigin = st.navOrigin || null;
    savedStoriesState = st.savedStoriesState || null;
    savedStudyState = st.savedStudyState || null;
    updateHomeBackButton();
  };

  // Wrap openSimById to record where the user came from (Stories, Study Materials or Mind Map)
  function wrapOriginHooks() {
    if (typeof window.__openSimById__ === 'function' && !window.__openSimById__.__backWrapped) {
      const origOpenSim = window.__openSimById__;
      const wrapped = function (sid) {
        if (explicitOriginPending) {
          explicitOriginPending = false;
        } else if (document.body.classList.contains('stories-active')) {
          navOrigin = 'stories';
          savedStoriesState = typeof window.__getPhysicistStoriesState__ === 'function'
            ? window.__getPhysicistStoriesState__()
            : savedStoriesState;
        } else if (document.body.classList.contains('study-active')) {
          navOrigin = 'study';
          const sc = document.querySelector('#studyMaterialsView .rd-main-scroll');
          savedStudyState = { scrollTop: sc ? sc.scrollTop : 0 };
          savedStoriesState = null;
        } else if (document.body.classList.contains('mindmap-active')) {
          navOrigin = 'map';
          savedStoriesState = null;
          savedStudyState = null;
        } else {
          navOrigin = null;
          savedStoriesState = null;
          savedStudyState = null;
        }
        const res = origOpenSim.apply(this, arguments);
        updateHomeBackButton();
        return res;
      };
      wrapped.__backWrapped = true;
      window.__openSimById__ = wrapped;
    }

    if (typeof window.__openStudyMaterials__ === 'function' && !window.__openStudyMaterials__.__backWrapped) {
      const origOpenStudy = window.__openStudyMaterials__;
      const wrappedStudy = function () {
        if (document.body.classList.contains('mindmap-active')) {
          navOrigin = 'map';
        } else {
          navOrigin = null;
        }
        const res = origOpenStudy.apply(this, arguments);
        updateHomeBackButton();
        return res;
      };
      wrappedStudy.__backWrapped = true;
      window.__openStudyMaterials__ = wrappedStudy;
    }
  }

  // Intercept #homeTopBtn in capture phase when returning to Stories, Study Materials or Mind Map
  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('#homeTopBtn');
    if (!btn || isApplyingOrigin) return;

    if (document.body.classList.contains('stories-active')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.__closePhysicistStories__?.();
      updateHomeBackButton();
      return;
    }
    if (document.body.classList.contains('study-active')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.__closeStudyMaterials__?.();
      updateHomeBackButton();
      return;
    }
    if (document.body.classList.contains('mindmap-active')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.__closeMindMap__?.();
      updateHomeBackButton();
      return;
    }
    if (navOrigin === 'stories' && typeof window.__openPhysicistStories__ === 'function') {
      e.preventDefault();
      e.stopImmediatePropagation();
      const st = savedStoriesState;
      navOrigin = null;
      savedStoriesState = null;
      window.__openPhysicistStories__(st?.storyId || st?.activeId, st);
      updateHomeBackButton();
      return;
    }
    if (navOrigin === 'study' && typeof window.__openStudyMaterials__ === 'function') {
      e.preventDefault();
      e.stopImmediatePropagation();
      const st = savedStudyState;
      navOrigin = null;
      savedStudyState = null;
      window.__openStudyMaterials__(st?.level, st?.lessonId);
      if (st && typeof st.scrollTop === 'number') {
        requestAnimationFrame(() => {
          const sc = document.querySelector('#studyMaterialsView .rd-main-scroll');
          if (sc) sc.scrollTop = st.scrollTop;
        });
      }
      updateHomeBackButton();
      return;
    }
    if (navOrigin === 'map' && typeof window.__openMindMap__ === 'function') {
      e.preventDefault();
      e.stopImmediatePropagation();
      navOrigin = null;
      window.__openMindMap__();
      updateHomeBackButton();
      return;
    }
  }, true);

  // Clear contextual origin if user explicitly goes Home via sidebar
  document.getElementById('sbNavHome')?.addEventListener('click', () => {
    navOrigin = null;
    savedStoriesState = null;
    updateHomeBackButton();
  }, true);

  // Global Alt + LeftArrow shortcut to go back from any view/modal/tab
  document.addEventListener('keydown', (e) => {
    if (!e.altKey || e.key !== 'ArrowLeft') return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    // 1. Close open related-field modal (Math Desmos / Chemistry)
    const openRfModal = document.querySelector('.rf-modal.open .rf-back-btn');
    if (openRfModal) {
      e.preventDefault();
      openRfModal.click();
      return;
    }
    // 2. Close open settings / about modal
    const openAbout = document.getElementById('aboutBackdrop');
    if (openAbout?.classList.contains('open')) {
      e.preventDefault();
      document.getElementById('aboutCloseBtn')?.click();
      return;
    }
    const openSet = document.getElementById('settingsBackdrop');
    if (openSet?.classList.contains('open')) {
      e.preventDefault();
      document.getElementById('settingsCloseBtn')?.click();
      return;
    }
    // 3. Close Study Materials
    if (document.body.classList.contains('study-active')) {
      e.preventDefault();
      document.getElementById('smCloseBtn')?.click();
      return;
    }
    // 4. Close Mind Map
    if (document.body.classList.contains('mindmap-active')) {
      e.preventDefault();
      document.getElementById('mmCloseBtn')?.click();
      return;
    }
    // 5. Return from simulation via #homeTopBtn
    if (!document.body.classList.contains('intro-active')) {
      e.preventDefault();
      document.getElementById('homeTopBtn')?.click();
    }
  });

  // Watch dynamically injected modals (e.g. Desmos & Chemistry created by related-fields.js)
  const mo = new MutationObserver(() => {
    document.querySelectorAll('.rf-back-btn').forEach(stripLeadingArrow);
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // Re-sync after language switch
  document.addEventListener('plab:i18n-change', () => {
    setTimeout(syncAllBackButtons, 20);
  });

  // Initial sync + wrap hooks after scripts finish registering globals
  wrapOriginHooks();
  syncAllBackButtons();
  setTimeout(() => {
    wrapOriginHooks();
    syncAllBackButtons();
  }, 120);
})();
