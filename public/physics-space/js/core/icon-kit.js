/* =====================================================================
   PhysicsSpace — Core Hand-Drawn SVG Icon Kit
   (frontend/js/core/icon-kit.js)

   Provides crisp, hand-crafted inline SVG icons for HTML UI controls and
   topic badges so the app NEVER relies on Unicode symbols or emojis.
   For Canvas 2D drawings, use window.DrawKit.icon(...) / stepBadge(...).
   Classic script safe — attaches window.IconKit.
   ===================================================================== */
(function (global) {
  'use strict';

  const PATHS = {
    play: '<polygon points="6,4 20,12 6,20" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="4" width="4.5" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="13.5" y="4" width="4.5" height="16" rx="1" fill="currentColor" stroke="none"/>',
    reset: '<path d="M4 12a8 8 0 1 1 2.34 5.66"/><polyline points="4,7 4,12 9,12"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    close: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
    check: '<polyline points="5,12.5 10,17.5 19,6.5"/>',
    circle: '<circle cx="12" cy="12" r="7.5"/>',
    dot: '<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><line x1="16" y1="16" x2="21" y2="21"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="5.2" y1="5.2" x2="7" y2="7"/><line x1="17" y1="17" x2="18.8" y2="18.8"/><line x1="18.8" y1="5.2" x2="17" y2="7"/><line x1="7" y1="17" x2="5.2" y2="18.8"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z"/>',
    fullscreen: '<polyline points="4,9 4,4 9,4"/><polyline points="20,9 20,4 15,4"/><polyline points="4,15 4,20 9,20"/><polyline points="20,15 20,20 15,20"/>',
    bolt: '<polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="currentColor" stroke="none"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.5 1.3 2.4h5c.1-.9.6-1.8 1.3-2.4A6 6 0 0 0 12 3z"/>',
    ruler: '<path d="M3 21L21 3v18H3z"/><line x1="15" y1="15" x2="15" y2="17"/><line x1="11" y1="19" x2="11" y2="21"/><path d="M14 17l3-3v3h-3z"/>',
    chevronDown: '<polyline points="6,9 12,15 18,9"/>',
    // Generalized physics topic icons (hand-crafted SVG)
    mechanics: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    fluids: '<path d="M12 3s-6 6.8-6 11a6 6 0 0 0 12 0c0-4.2-6-11-6-11z"/>',
    waves: '<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-2"/>',
    thermo: '<path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0z"/><line x1="12" y1="12" x2="12" y2="16"/>',
    electro: '<polygon points="13,2 4,14 11,14 10,22 20,10 13,10"/>',
    magnet: '<path d="M6 4v7a6 6 0 0 0 12 0V4"/><line x1="4" y1="7" x2="8" y2="7"/><line x1="16" y1="7" x2="20" y2="7"/>',
    optics: '<circle cx="11" cy="11" r="6"/><line x1="15.5" y1="15.5" x2="21" y2="21"/><path d="M8.5 11a2.5 2.5 0 0 1 2.5-2.5"/>',
    modern: '<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-60 12 12)"/>'
  };

  function svg(name, opts) {
    const body = PATHS[name] || PATHS.circle;
    const size = (opts && opts.size) || 16;
    const cls = (opts && opts.className) ? ` class="${opts.className}"` : '';
    const stroke = (opts && opts.strokeWidth) || 2;
    return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.16em;flex-shrink:0;">${body}</svg>`;
  }

  function has(name) {
    return Object.prototype.hasOwnProperty.call(PATHS, name);
  }

  global.IconKit = { svg, has, PATHS };
})(window);
