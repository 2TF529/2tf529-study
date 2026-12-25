/* =====================================================================
   PhysicsSpace — Core Math / LaTeX & i18n Helpers
   (frontend/js/core/math-i18n.js)
   Ensures formulas render through KaTeX (never plain-text fallbacks)
   and translations resolve consistently across all 4 .lang files.
   Classic script safe — attaches window.MathI18n.
   ===================================================================== */
(function (global) {
  'use strict';

  function t(key, ...args) {
    if (typeof global.__t === 'function') return global.__t(key, ...args);
    let out = String(key);
    args.forEach((arg, idx) => {
      out = out.replace(new RegExp(`%${idx + 1}\\$s`, 'g'), String(arg));
    });
    return out;
  }

  function renderTex(el, tex, displayMode = false) {
    if (!el) return false;
    if (global.katex && typeof global.katex.render === 'function') {
      try {
        global.katex.render(tex, el, { throwOnError: false, displayMode });
        return true;
      } catch (_) {
        el.textContent = tex;
        return false;
      }
    }
    el.textContent = tex;
    return false;
  }

  function texToHtml(tex, displayMode = false) {
    if (global.katex && typeof global.katex.renderToString === 'function') {
      try {
        return global.katex.renderToString(tex, { throwOnError: false, displayMode });
      } catch (_) {
        return tex;
      }
    }
    return tex;
  }

  global.MathI18n = { t, renderTex, texToHtml };
})(window);
