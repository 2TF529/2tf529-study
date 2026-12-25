/* =========================================================
   js/i18n-lazy.js — Nạp lười (lazy-load) gói ngôn ngữ JSON
   Cho phép giảm ~1 MB JS tải ngay từ đầu khi người dùng dùng tiếng Việt.
   ========================================================= */
(function () {
  'use strict';

  const SUPPORTED = new Set(['en_US', 'de_DE', 'ru_RU']);
  const inflight = new Map();
  const loaded = new Set();

  function getLang() {
    try {
      if (window.__PLAB_I18N__ && typeof window.__PLAB_I18N__.getLang === 'function') {
        return window.__PLAB_I18N__.getLang() || 'vi_VN';
      }
    } catch (_) {}
    return 'vi_VN';
  }

  function loadPack(kind, lang) {
    if (!SUPPORTED.has(lang)) return Promise.resolve(false);
    const key = kind + ':' + lang;
    if (loaded.has(key)) return Promise.resolve(true);
    if (inflight.has(key)) return inflight.get(key);

    const url = kind === 'stories'
      ? `assets/i18n/physicist-stories-${lang}.json?v=20261225a`
      : `assets/i18n/study-materials-proofs-${lang}.json?v=20261225a`;

    const p = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url);
        return res.json();
      })
      .then((data) => {
        if (kind === 'stories') {
          window.PHYSICIST_STORIES_I18N = window.PHYSICIST_STORIES_I18N || {};
          window.PHYSICIST_STORIES_I18N[lang] = Object.assign(
            {},
            window.PHYSICIST_STORIES_I18N[lang] || {},
            data
          );
        } else {
          window.STUDY_MATERIALS_PROOFS_I18N = window.STUDY_MATERIALS_PROOFS_I18N || {};
          window.STUDY_MATERIALS_PROOFS_I18N[lang] = Object.assign(
            {},
            window.STUDY_MATERIALS_PROOFS_I18N[lang] || {},
            data
          );
        }
        loaded.add(key);
        inflight.delete(key);
        document.dispatchEvent(new CustomEvent('plab:i18n-pack-loaded', { detail: { kind, lang } }));
        return true;
      })
      .catch((err) => {
        inflight.delete(key);
        console.warn('[i18n-lazy] Failed to load', url, err);
        return false;
      });

    inflight.set(key, p);
    return p;
  }

  function ensureAllForLang(lang) {
    if (!SUPPORTED.has(lang)) return Promise.resolve([]);
    return Promise.all([
      loadPack('stories', lang),
      loadPack('proofs', lang)
    ]);
  }

  window.__PLAB_I18N_LAZY__ = {
    ensureStories: (lang) => loadPack('stories', lang || getLang()),
    ensureProofs: (lang) => loadPack('proofs', lang || getLang()),
    ensureAll: (lang) => ensureAllForLang(lang || getLang())
  };

  document.addEventListener('plab:i18n-change', (ev) => {
    const lang = (ev && ev.detail && ev.detail.lang) || getLang();
    if (SUPPORTED.has(lang)) ensureAllForLang(lang);
  });

  // Nếu người dùng đã lưu ngôn ngữ khác tiếng Việt từ lần trước, nạp ngay nhưng không chặn render.
  const initialLang = getLang();
  if (SUPPORTED.has(initialLang)) {
    ensureAllForLang(initialLang);
  }
})();
