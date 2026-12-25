(() => {
  'use strict';
  const simCanvas = document.getElementById('simCanvas');
  const canvasBox = document.getElementById('canvasBox');
  const presentBtn = document.getElementById('presentBtn');
  const presentToggleBtn = document.getElementById('presentToggleBtn');
  const presentTitleBadge = document.getElementById('presentTitleBadge');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  if (!simCanvas || !canvasBox) return;

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let isPresenting = false;
  let panning = false;
  let lastX = 0, lastY = 0;

  function applyTransform() {
    if (zoom <= 1.001) {
      panX = 0;
      panY = 0;
    } else {
      const maxPanX = (canvasBox.clientWidth * (zoom - 1)) * 0.55;
      const maxPanY = (canvasBox.clientHeight * (zoom - 1)) * 0.55;
      panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
      panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
    }
    simCanvas.style.transform = (zoom === 1 && panX === 0 && panY === 0)
      ? ''
      : `translate(${panX.toFixed(1)}px, ${panY.toFixed(1)}px) scale(${zoom.toFixed(3)})`;
    if (zoomResetBtn) zoomResetBtn.textContent = `${Math.round(zoom * 100)}%`;
  }

  function setZoom(next, clientX, clientY) {
    const oldZoom = zoom;
    const nextZoom = Math.max(0.5, Math.min(2.8, next));
    if (Math.abs(nextZoom - oldZoom) < 0.0001) return;

    if (typeof clientX === 'number' && typeof clientY === 'number') {
      // Zoom anchored to the exact mouse cursor position
      const rect = canvasBox.getBoundingClientRect();
      const mx = clientX - (rect.left + rect.width / 2);
      const my = clientY - (rect.top + rect.height / 2);
      const contentX = (mx - panX) / oldZoom;
      const contentY = (my - panY) / oldZoom;
      panX = mx - contentX * nextZoom;
      panY = my - contentY * nextZoom;
    } else {
      // Keep current viewport center when using +/- buttons or keyboard
      const ratio = nextZoom / oldZoom;
      panX *= ratio;
      panY *= ratio;
    }
    zoom = nextZoom;
    applyTransform();
  }

  function triggerResize() {
    window.dispatchEvent(new Event('resize'));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 220);
  }

  function setPresentation(on) {
    if (document.body.classList.contains('intro-active') && on) return;
    isPresenting = !!on;
    document.body.classList.toggle('present-mode', isPresenting);
    if (presentTitleBadge) {
      const tt = document.getElementById('topTitle');
      const tb = document.getElementById('topNumBadge');
      presentTitleBadge.textContent = (tb ? '#' + tb.textContent + ' · ' : '') + (tt ? tt.textContent : __t('s.e8c738fb'));
    }
    if (presentToggleBtn) {
      presentToggleBtn.innerHTML = window.IconKit ? window.IconKit.svg(isPresenting ? 'close' : 'fullscreen', { size: 15 }) : (isPresenting ? 'X' : '[ ]');
      presentToggleBtn.title = isPresenting ? __t('s.898d7df9') : __t('s.b06cfeb6');
    }
    if (presentBtn) {
      presentBtn.innerHTML = isPresenting ? __t('s.c5ec1ae4') : __t('s.3b0e7421');
    }
    if (!isPresenting) {
      zoom = 1; panX = 0; panY = 0;
    }
    applyTransform();
    triggerResize();
  }

  zoomOutBtn?.addEventListener('click', (e) => { e.stopPropagation(); setZoom(zoom - 0.15); });
  zoomInBtn?.addEventListener('click', (e) => { e.stopPropagation(); setZoom(zoom + 0.15); });
  zoomResetBtn?.addEventListener('click', (e) => { e.stopPropagation(); zoom = 1; panX = 0; panY = 0; applyTransform(); });
  presentBtn?.addEventListener('click', () => {
    const sb = document.getElementById('settingsBackdrop');
    if (sb && sb.classList.contains('open')) {
      sb.classList.remove('open');
      sb.setAttribute('aria-hidden', 'true');
    }
    setPresentation(!isPresenting);
  });
  presentToggleBtn?.addEventListener('click', (e) => { e.stopPropagation(); setPresentation(!isPresenting); });

  // Scroll wheel zoom (in presentation mode, or Ctrl+wheel anytime)
  canvasBox.addEventListener('wheel', (e) => {
    if (document.body.classList.contains('intro-active')) return;
    if (!isPresenting && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
    setZoom(zoom * factor, e.clientX, e.clientY);
  }, { passive: false });

  // Panning with right-click drag, Shift + drag, or middle mouse button when zoomed in
  let suppressCtx = false;
  canvasBox.addEventListener('contextmenu', (e) => {
    if (document.body.classList.contains('intro-active')) return;
    if (zoom > 1.001 || suppressCtx) {
      e.preventDefault();
      suppressCtx = false;
    }
  });
  canvasBox.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.canvas-tools')) return;
    if (zoom > 1.001 && (e.shiftKey || e.button === 1 || e.button === 2)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.button === 2) suppressCtx = true;
      panning = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasBox.style.cursor = 'grabbing';
    }
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!panning) return;
    panX += e.clientX - lastX;
    panY += e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    applyTransform();
  });
  window.addEventListener('pointerup', () => {
    if (!panning) return;
    panning = false;
    canvasBox.style.cursor = '';
  });

  // Keyboard shortcuts: F to toggle presentation, Esc to exit, +/-/0 to zoom
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'Escape' && isPresenting) {
      e.preventDefault();
      setPresentation(false);
    } else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!document.body.classList.contains('intro-active')) {
        e.preventDefault();
        setPresentation(!isPresenting);
      }
    } else if (isPresenting && (e.key === '+' || e.key === '=')) {
      e.preventDefault();
      setZoom(zoom + 0.15);
    } else if (isPresenting && (e.key === '-' || e.key === '_')) {
      e.preventDefault();
      setZoom(zoom - 0.15);
    } else if (isPresenting && e.key === '0') {
      e.preventDefault();
      zoom = 1; panX = 0; panY = 0; applyTransform();
    }
  });

  // Sync title badge if simulation changes while presenting
  const obs = new MutationObserver(() => {
    if (isPresenting && presentTitleBadge) {
      const tt = document.getElementById('topTitle');
      const tb = document.getElementById('topNumBadge');
      if (tt) presentTitleBadge.textContent = (tb ? '#' + tb.textContent + ' · ' : '') + tt.textContent;
    }
  });
  const ttNode = document.getElementById('topTitle');
  if (ttNode) obs.observe(ttNode, { childList: true, characterData: true, subtree: true });

  // Reset zoom when switching away from a sim onto intro
  const bodyObs = new MutationObserver(() => {
    if (document.body.classList.contains('intro-active') && isPresenting) {
      setPresentation(false);
    }
  });
  bodyObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
