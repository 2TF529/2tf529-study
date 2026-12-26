/* =========================================================
   js/core/drag-hint.js — Hệ thống hoạt ảnh bàn tay hướng dẫn kéo thả (Global)
   Áp dụng tự động cho MỌI mô phỏng có hỗ trợ onPointerDown (kéo thả trực tiếp).
   Hiệu ứng: Bàn tay đồ họa xòe -> khép nắm (kèm vòng sóng nhấn) -> kéo theo trục -> mở tay.
   ========================================================= */
(function (global) {
  'use strict';

  const STYLE_ID = 'ps-drag-hint-style';
  const LAYER_ID = 'ps-drag-hint-layer';
  const CYCLE_MS = 3200;

  let state = {
    active: false,
    dismissed: false,
    simId: null,
    instance: null,
    canvasBox: null,
    canvas: null,
    rafId: 0,
    startTime: 0,
    fadeTimer: 0
  };

  let els = null;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .ps-dh-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 12;
        overflow: hidden;
        opacity: 0;
        transition: opacity 0.35s ease;
      }
      .ps-dh-layer.is-visible {
        opacity: 1;
      }
      .ps-dh-layer.is-fading {
        opacity: 0;
      }
      .ps-dh-anchor {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 0;
        height: 0;
        will-change: transform, opacity;
      }
      .ps-dh-track {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: none;
        overflow: visible;
      }
      .ps-dh-ripple {
        position: absolute;
        left: 0;
        top: 0;
        width: 44px;
        height: 44px;
        margin: -22px 0 0 -22px;
        border-radius: 999px;
        border: 2.5px solid rgba(16, 185, 129, 0.85);
        background: radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(14, 165, 233, 0.0) 72%);
        opacity: 0;
        transform: scale(0.35);
        will-change: transform, opacity;
      }
      .ps-dh-hand-wrap {
        position: absolute;
        left: 0;
        top: 0;
        width: 62px;
        height: 68px;
        margin: -18px 0 0 -24px;
        transform-origin: 24px 18px;
        filter: drop-shadow(0 8px 14px rgba(15, 23, 42, 0.28));
        will-change: transform, opacity;
      }
      body.dark .ps-dh-hand-wrap {
        filter: drop-shadow(0 8px 16px rgba(2, 6, 23, 0.65));
      }
      .ps-dh-pose {
        position: absolute;
        inset: 0;
        width: 62px;
        height: 68px;
        transition: opacity 0.16s ease, transform 0.16s ease;
      }
      .ps-dh-pose-open { opacity: 1; transform: scale(1); }
      .ps-dh-pose-grab { opacity: 0; transform: scale(0.92) rotate(-6deg); }
      .ps-dh-hand-wrap.is-grabbing .ps-dh-pose-open { opacity: 0; transform: scale(0.92) rotate(4deg); }
      .ps-dh-hand-wrap.is-grabbing .ps-dh-pose-grab { opacity: 1; transform: scale(1) rotate(-4deg); }
      @media (prefers-reduced-motion: reduce) {
        .ps-dh-layer { display: none !important; }
      }
    `;
    document.head.appendChild(st);
  }

  function buildHandSVG() {
    // Open palm pose (xòe bàn tay)
    const openSvg = `
      <svg class="ps-dh-pose ps-dh-pose-open" viewBox="0 0 64 70" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="psDhSkinOpen" x1="16" y1="8" x2="48" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fff7ed"/>
            <stop offset="55%" stop-color="#fde6d0"/>
            <stop offset="100%" stop-color="#f5cba7"/>
          </linearGradient>
          <linearGradient id="psDhCuffOpen" x1="20" y1="50" x2="46" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#10b981"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <!-- Fingers spread open -->
        <path d="M21 31V14.5C21 12.2 22.8 10.5 25 10.5C27.2 10.5 29 12.2 29 14.5V27.5
                 M29 26.5V9.5C29 7.2 30.8 5.5 33 5.5C35.2 5.5 37 7.2 37 9.5V27
                 M37 27.5V12.5C37 10.2 38.8 8.5 41 8.5C43.2 8.5 45 10.2 45 12.5V29.5
                 M45 30V18.5C45 16.4 46.6 14.8 48.6 14.8C50.6 14.8 52.2 16.4 52.2 18.5V36
                 C52.2 46.5 45.2 53.5 35.8 53.5H31.2
                 C25 53.5 19.5 49.4 15.8 43.2L10.6 34.8
                 C9.4 32.8 10 30.2 11.9 29C13.8 27.8 16.3 28.4 17.6 30.3L21 35.4Z"
              fill="url(#psDhSkinOpen)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/>
        <!-- Soft palm crease & highlight -->
        <path d="M24 37C27.5 39.2 31.8 40 36.8 39.5" stroke="#d9a07a" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M31.5 10.5V22" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
        <path d="M39.5 13V23" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
        <!-- Emerald-Cyan sleeve cuff -->
        <rect x="21" y="51.5" width="25" height="12.5" rx="6.2" fill="url(#psDhCuffOpen)" stroke="#0f172a" stroke-width="1.9"/>
        <circle cx="27.5" cy="57.8" r="1.8" fill="#ffffff" opacity="0.82"/>
      </svg>`;

    // Closed grabbing fist pose (nắm tay lại kéo)
    const grabSvg = `
      <svg class="ps-dh-pose ps-dh-pose-grab" viewBox="0 0 64 70" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="psDhSkinGrab" x1="16" y1="16" x2="48" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fff7ed"/>
            <stop offset="52%" stop-color="#fbd9ba"/>
            <stop offset="100%" stop-color="#efb88d"/>
          </linearGradient>
          <linearGradient id="psDhCuffGrab" x1="20" y1="50" x2="46" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#059669"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <!-- Curled palm body -->
        <path d="M18.5 34C17.5 29.8 19.6 25.5 23.2 24.4C24.4 20.6 28.4 18.8 32 20.2
                 C33.4 17.5 37.2 16.8 40 18.8C43.2 18 46.8 20.2 47.4 23.8
                 C50.4 24.6 52.4 27.6 52 31.2L50.8 40.5C49.7 48.2 43.2 53.5 35.2 53.5H30.8
                 C24.4 53.5 18.8 49 16.8 42.6L14.5 35.6C13.8 33.4 15 31 17.1 30.3
                 C18.2 29.9 19.5 30.2 20.3 30.9"
              fill="url(#psDhSkinGrab)" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/>
        <!-- Four curled fingers tucked over -->
        <path d="M23.2 24.4C24.8 26.8 26.4 30.5 26 34.5" stroke="#b97b53" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M31.6 20.4C33 23.8 33.6 29 33.2 33.8" stroke="#b97b53" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M39.8 19.2C40.9 23.2 41.2 28.6 40.5 33.8" stroke="#b97b53" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M47 24.2C47.5 27.8 47.4 31.6 46.8 35" stroke="#b97b53" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Thumb wrapping across front -->
        <path d="M18.6 33.6C22.4 31.6 29.2 31.8 34.4 34.8C36 35.8 36 38.2 34.3 39.2
                 C30.4 41.5 23.6 41.2 19.2 38.6"
              fill="#fde6d0" stroke="#1e293b" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Knuckle highlight sheen -->
        <path d="M25.5 25.5C27.5 24 30 23.6 32.5 24.2" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
        <!-- Emerald-Cyan sleeve cuff -->
        <rect x="21" y="51.5" width="25" height="12.5" rx="6.2" fill="url(#psDhCuffGrab)" stroke="#0f172a" stroke-width="1.9"/>
        <circle cx="27.5" cy="57.8" r="1.8" fill="#ffffff" opacity="0.88"/>
      </svg>`;

    return openSvg + grabSvg;
  }

  function ensureLayer(canvasBox) {
    injectStyles();
    let layer = document.getElementById(LAYER_ID);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = LAYER_ID;
      layer.className = 'ps-dh-layer';
      layer.setAttribute('aria-hidden', 'true');
      layer.innerHTML = `
        <svg class="ps-dh-track" width="140" height="140" viewBox="-70 -70 140 140">
          <defs>
            <marker id="psDhArrowHead" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
              <path d="M1 1.5L8 5L1 8.5" fill="none" stroke="rgba(16,185,129,0.78)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </marker>
          </defs>
          <line class="ps-dh-line" x1="-30" y1="0" x2="30" y2="0"
                stroke="rgba(16,185,129,0.68)" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"
                marker-start="url(#psDhArrowHead)" marker-end="url(#psDhArrowHead)"/>
        </svg>
        <div class="ps-dh-anchor">
          <div class="ps-dh-ripple"></div>
          <div class="ps-dh-hand-wrap">${buildHandSVG()}</div>
        </div>
      `;
    }
    if (layer.parentNode !== canvasBox) {
      canvasBox.appendChild(layer);
    }
    els = {
      layer,
      track: layer.querySelector('.ps-dh-track'),
      line: layer.querySelector('.ps-dh-line'),
      anchor: layer.querySelector('.ps-dh-anchor'),
      ripple: layer.querySelector('.ps-dh-ripple'),
      hand: layer.querySelector('.ps-dh-hand-wrap')
    };
    return els;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function getAnchorConfig() {
    const c = state.canvas;
    const w = c ? c.clientWidth || 640 : 640;
    const h = c ? c.clientHeight || 420 : 420;
    if (state.instance && typeof state.instance.getDragHint === 'function') {
      const custom = state.instance.getDragHint(w, h);
      if (custom && Number.isFinite(custom.x) && Number.isFinite(custom.y)) {
        return {
          x: custom.x,
          y: custom.y,
          axis: custom.axis || 'free',
          dx: custom.dx != null ? custom.dx : (custom.axis === 'vertical' ? 0 : 42),
          dy: custom.dy != null ? custom.dy : (custom.axis === 'horizontal' ? 0 : (custom.axis === 'vertical' ? -36 : -24))
        };
      }
    }
    // Generic fallback centered gently on the main stage for any draggable sim
    return {
      x: Math.round(w * 0.44),
      y: Math.round(h * 0.52),
      axis: 'free',
      dx: 38,
      dy: -22
    };
  }

  function tick(now) {
    if (!state.active || state.dismissed || !els) return;
    if (!state.startTime) state.startTime = now;

    const p = ((now - state.startTime) % CYCLE_MS) / CYCLE_MS;
    const cfg = getAnchorConfig();

    // Update dotted trajectory guide line
    const tx = cfg.dx * 0.88;
    const ty = cfg.dy * 0.88;
    els.track.style.left = `${cfg.x}px`;
    els.track.style.top = `${cfg.y}px`;
    els.line.setAttribute('x1', `${(-tx * 0.25).toFixed(1)}`);
    els.line.setAttribute('y1', `${(-ty * 0.25).toFixed(1)}`);
    els.line.setAttribute('x2', `${(tx * 1.05).toFixed(1)}`);
    els.line.setAttribute('y2', `${(ty * 1.05).toFixed(1)}`);

    let offX = 0, offY = 0, alpha = 1, grabbing = false;
    let rippleOp = 0, rippleScale = 0.35;

    if (p < 0.16) {
      // Glide in open palm
      const k = easeInOutCubic(p / 0.16);
      alpha = k;
      offX = (1 - k) * 18;
      offY = (1 - k) * 20;
    } else if (p < 0.28) {
      // Close hand to grab + ripple ring
      const k = (p - 0.16) / 0.12;
      grabbing = k > 0.2;
      rippleOp = (1 - k) * 0.85;
      rippleScale = 0.35 + k * 0.95;
      alpha = 1;
    } else if (p < 0.64) {
      // Drag firmly along target axis
      const k = easeInOutCubic((p - 0.28) / 0.36);
      grabbing = true;
      offX = cfg.dx * k;
      offY = cfg.dy * k;
      alpha = 1;
    } else if (p < 0.78) {
      // Release / open palm at destination
      const k = (p - 0.64) / 0.14;
      grabbing = k < 0.25;
      offX = cfg.dx;
      offY = cfg.dy;
      alpha = 1 - k * 0.18;
    } else if (p < 0.88) {
      // Fade out gently
      const k = (p - 0.78) / 0.10;
      offX = cfg.dx;
      offY = cfg.dy;
      alpha = (1 - k) * 0.82;
    } else {
      alpha = 0;
    }

    els.anchor.style.left = `${cfg.x}px`;
    els.anchor.style.top = `${cfg.y}px`;
    els.anchor.style.transform = `translate3d(${offX.toFixed(1)}px, ${offY.toFixed(1)}px, 0)`;
    els.anchor.style.opacity = alpha.toFixed(3);
    els.track.style.opacity = (alpha * 0.72).toFixed(3);

    els.hand.classList.toggle('is-grabbing', grabbing);
    els.ripple.style.opacity = rippleOp.toFixed(3);
    els.ripple.style.transform = `scale(${rippleScale.toFixed(3)})`;

    state.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    if (state.fadeTimer) {
      clearTimeout(state.fadeTimer);
      state.fadeTimer = 0;
    }
  }

  function attach({ simId, instance, canvasBox, canvas }) {
    stopLoop();
    state.simId = simId || null;
    state.instance = instance || null;
    state.canvasBox = canvasBox || document.getElementById('canvasBox');
    state.canvas = canvas || document.getElementById('simCanvas');
    state.dismissed = false;
    state.startTime = 0;

    const draggable = Boolean(
      instance &&
      typeof instance.onPointerDown === 'function' &&
      instance.dragHint !== false
    );

    state.active = draggable;
    if (!state.canvasBox) return;

    const ui = ensureLayer(state.canvasBox);
    if (!draggable) {
      ui.layer.classList.remove('is-visible');
      ui.layer.classList.add('is-fading');
      return;
    }

    ui.layer.classList.remove('is-fading');
    // Slight delay so sim renders cleanly before the hand glides in
    state.fadeTimer = setTimeout(() => {
      if (!state.active || state.dismissed) return;
      ui.layer.classList.add('is-visible');
      state.startTime = 0;
      state.rafId = requestAnimationFrame(tick);
    }, 320);
  }

  function dismiss() {
    if (!state.active || state.dismissed) return;
    state.dismissed = true;
    stopLoop();
    if (els && els.layer) {
      els.layer.classList.remove('is-visible');
      els.layer.classList.add('is-fading');
    }
  }

  function detach() {
    state.active = false;
    state.dismissed = true;
    stopLoop();
    if (els && els.layer) {
      els.layer.classList.remove('is-visible');
      els.layer.classList.add('is-fading');
    }
  }

  global.DragHint = { attach, dismiss, detach };
})(window);
