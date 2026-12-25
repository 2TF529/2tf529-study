/* =====================================================================
   PhysicsSpace — Core Performance Utilities (frontend/js/core/perf-utils.js)
   Lightweight helpers to keep Canvas animations and UI filtering smooth
   across 4K/HiDPI screens and low-power laptops.
   Classic script safe — attaches window.PerfUtils.
   ===================================================================== */
(function (global) {
  'use strict';

  function clampDpr(dpr, maxDpr = 2) {
    const val = Number(dpr || global.devicePixelRatio || 1);
    return Math.max(1, Math.min(maxDpr, Number.isFinite(val) ? val : 1));
  }

  function debounce(fn, waitMs = 120) {
    let timer = null;
    return function (...args) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        fn.apply(this, args);
      }, waitMs);
    };
  }

  function rafThrottle(fn) {
    let scheduled = false;
    let lastArgs = null;
    return function (...args) {
      lastArgs = args;
      if (scheduled) return;
      scheduled = true;
      global.requestAnimationFrame(() => {
        scheduled = false;
        const a = lastArgs;
        lastArgs = null;
        fn.apply(this, a);
      });
    };
  }

  function createGradientCache(maxEntries = 64) {
    const cache = new Map();
    return {
      getLinear(ctx, key, x0, y0, x1, y1, stops) {
        if (cache.has(key)) return cache.get(key);
        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        for (const [offset, color] of stops) grad.addColorStop(offset, color);
        if (cache.size >= maxEntries) {
          const oldest = cache.keys().next().value;
          cache.delete(oldest);
        }
        cache.set(key, grad);
        return grad;
      },
      clear() {
        cache.clear();
      }
    };
  }

  function observeResize(el, onResize) {
    if (!el || typeof ResizeObserver !== 'function') return () => {};
    const throttled = rafThrottle(() => onResize(el.getBoundingClientRect()));
    const ro = new ResizeObserver(throttled);
    ro.observe(el);
    return () => ro.disconnect();
  }

  global.PerfUtils = {
    clampDpr,
    debounce,
    rafThrottle,
    createGradientCache,
    observeResize
  };
})(window);
