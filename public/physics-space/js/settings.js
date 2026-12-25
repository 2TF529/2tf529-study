/* =========================================================
   Interactive Sound Engine (Web Audio), Animations, Watermark & Settings
   ========================================================= */
(function() {
  const STORE_KEY = 'vl_thpt_settings_v2';
  const DEFAULTS = {
    soundOn: true,
    soundVol: 45,
    animOn: true,
    wmOn: false,
    wmText: __t('s.27f04eaf'),
    wmOpacity: 14,
  };
  let cfg = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved && typeof saved === 'object') cfg = { ...DEFAULTS, ...saved };
  } catch (e) {}

  function saveCfg() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  // ---- Web Audio Synthesizer (zero external files, works offline) ----
  let audioCtx = null;
  let lastTick = 0;
  function getCtx() {
    if (!cfg.soundOn || cfg.soundVol <= 0) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, gainMul, endFreq) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const v = Math.max(0.001, (cfg.soundVol / 100) * 0.14 * (gainMul || 1));
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(v, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }
  const SFX = {
    click: () => tone(560, 0.06, 'sine', 0.65, 420),
    select: () => { tone(520, 0.08, 'triangle', 0.6, 680); setTimeout(() => tone(780, 0.11, 'sine', 0.5, 880), 45); },
    toggle: () => tone(640, 0.055, 'sine', 0.55, 760),
    play: () => { tone(440, 0.08, 'sine', 0.6, 554); setTimeout(() => tone(659, 0.12, 'sine', 0.5), 55); },
    reset: () => tone(520, 0.13, 'triangle', 0.5, 290),
    tick: () => {
      const n = performance.now();
      if (n - lastTick < 75) return;
      lastTick = n;
      tone(740, 0.028, 'sine', 0.25, 690);
    },
  };
  window.VL_SFX = SFX;

  // ---- Watermark removed (always hidden) ----
  function applyWatermark() {
    const el = document.getElementById('wmOverlay');
    if (!el) return;
    if (!document.body.classList.contains('wm-hidden')) {
      document.body.classList.add('wm-hidden');
    }
    el.style.display = 'none';
    el.style.backgroundImage = '';
  }

  function applyAnim() {
    document.body.classList.toggle('no-anim', !cfg.animOn);
  }

  // ---- Ripple & Entrance Animations ----
  document.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('.btn, .sim-item, .intro-card, .intro-chip, .intro-cta, .dock-btn, .pill');
    if (!target) return;
    if (cfg.animOn) {
      const r = target.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 0.9;
      const rip = document.createElement('span');
      rip.className = 'fx-ripple';
      rip.style.width = rip.style.height = `${size}px`;
      rip.style.left = `${e.clientX - r.left - size / 2}px`;
      rip.style.top = `${e.clientY - r.top - size / 2}px`;
      target.appendChild(rip);
      setTimeout(() => rip.remove(), 550);
    }
    if (target.matches('.sim-item, .intro-card, .intro-chip')) SFX.select();
    else if (target.matches('#playBtn, #mPlayBtn')) SFX.play();
    else if (target.matches('#resetBtn, #mResetBtn')) SFX.reset();
    else if (target.matches('#themeBtn, #compactBtn')) SFX.toggle();
    else SFX.click();
  }, { passive: true });

  // Soft tick when dragging sliders
  document.addEventListener('input', (e) => {
    if (e.target && e.target.type === 'range') SFX.tick();
  }, { passive: true });

  // Trigger smooth entrance animation when canvas simulation changes
  const topTitleEl = document.getElementById('topTitle');
  if (topTitleEl && window.MutationObserver) {
    new MutationObserver(() => {
      if (!cfg.animOn) return;
      const box = document.querySelector('.canvas-box');
      const panel = document.getElementById('controlPanel');
      if (box) { box.classList.remove('anim-enter'); void box.offsetWidth; box.classList.add('anim-enter'); }
      if (panel) { panel.classList.remove('anim-panel'); void panel.offsetWidth; panel.classList.add('anim-panel'); }
    }).observe(topTitleEl, { childList: true, characterData: true, subtree: true });
  }

  // Watermark permanently disabled — no theme MutationObserver needed

  // ---- Settings Modal Controller ----
  const sb = document.getElementById('settingsBackdrop');
  const sBtn = document.getElementById('settingsBtn');
  const sClose = document.getElementById('settingsCloseBtn');
  const sDone = document.getElementById('setDoneBtn');
  const sReset = document.getElementById('setResetDefaults');
  const elSound = document.getElementById('setSoundOn');
  const elVol = document.getElementById('setSoundVol');
  const elVolVal = document.getElementById('setSoundVolVal');
  const elVolRow = document.getElementById('setVolRow');
  const elTest = document.getElementById('setSoundTest');
  const elAnim = document.getElementById('setAnimOn');
  const elCompact = document.getElementById('setCompactOn');
  const elDark = document.getElementById('setDarkOn');
  const elQuickTheme = document.getElementById('quickThemeBtn');
  const elFullscreen = document.getElementById('setFullscreenOn');

  function isFullscreenActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  async function setFullscreen(enabled) {
    try {
      if (enabled && !isFullscreenActive()) {
        const root = document.documentElement;
        if (root.requestFullscreen) await root.requestFullscreen();
        else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      } else if (!enabled && isFullscreenActive()) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch (_) {}
    if (elFullscreen) elFullscreen.checked = isFullscreenActive();
  }

  function syncQuickThemeBtn() {
    if (!elQuickTheme) return;
    const isDark = document.body.classList.contains('dark');
    elQuickTheme.title = isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    elQuickTheme.setAttribute('aria-label', elQuickTheme.title);
    elQuickTheme.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  }

  function applyTheme(dark) {
    document.body.classList.toggle('dark', dark);
    document.body.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('vl_thpt_theme', dark ? 'dark' : 'light'); } catch (_) {}
    if (elDark) elDark.checked = dark;
    syncQuickThemeBtn();
    window.dispatchEvent(new Event('resize'));
  }

  function syncModalUI() {
    if (elSound) elSound.checked = !!cfg.soundOn;
    if (elVol) elVol.value = cfg.soundVol;
    if (elVolVal) elVolVal.textContent = `${cfg.soundVol}%`;
    if (elVolRow) elVolRow.style.opacity = cfg.soundOn ? '1' : '0.45';
    if (elAnim) elAnim.checked = !!cfg.animOn;
    if (elCompact) elCompact.checked = document.body.classList.contains('compact-ui');
    if (elDark) elDark.checked = document.body.classList.contains('dark');
    syncQuickThemeBtn();
    if (elFullscreen) elFullscreen.checked = isFullscreenActive();
  }

  function openSettings() { syncModalUI(); sb?.classList.add('open'); SFX.click(); }
  function closeSettings() { sb?.classList.remove('open'); }

  sBtn?.addEventListener('click', openSettings);
  sClose?.addEventListener('click', closeSettings);
  sDone?.addEventListener('click', closeSettings);
  sb?.addEventListener('click', (e) => { if (e.target === sb) closeSettings(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sb?.classList.contains('open')) closeSettings(); });

  elSound?.addEventListener('change', () => { cfg.soundOn = elSound.checked; saveCfg(); syncModalUI(); if (cfg.soundOn) SFX.select(); });
  elVol?.addEventListener('input', () => { cfg.soundVol = parseInt(elVol.value, 10) || 0; saveCfg(); if (elVolVal) elVolVal.textContent = `${cfg.soundVol}%`; });
  elTest?.addEventListener('click', () => SFX.select());
  elAnim?.addEventListener('change', () => { cfg.animOn = elAnim.checked; applyAnim(); saveCfg(); SFX.toggle(); });
  elCompact?.addEventListener('change', () => {
    const isNow = document.body.classList.contains('compact-ui');
    if (elCompact.checked !== isNow) {
      document.body.classList.toggle('compact-ui', elCompact.checked);
      try { localStorage.setItem('vl_thpt_compact', elCompact.checked ? '1' : '0'); } catch (_) {}
    }
  });
  elDark?.addEventListener('change', () => {
    const isDark = document.body.classList.contains('dark');
    if (elDark.checked !== isDark) {
      applyTheme(elDark.checked);
    } else {
      syncQuickThemeBtn();
    }
  });
  elQuickTheme?.addEventListener('click', () => {
    applyTheme(!document.body.classList.contains('dark'));
    SFX.toggle();
  });
  elFullscreen?.addEventListener('change', () => {
    setFullscreen(elFullscreen.checked);
    SFX.toggle();
  });
  document.addEventListener('fullscreenchange', () => {
    if (elFullscreen) elFullscreen.checked = isFullscreenActive();
  });
  document.addEventListener('webkitfullscreenchange', () => {
    if (elFullscreen) elFullscreen.checked = isFullscreenActive();
  });
  sReset?.addEventListener('click', () => {
    cfg = { ...DEFAULTS };
    saveCfg(); applyAnim(); applyWatermark(); syncModalUI(); SFX.reset();
  });

  // Apply on load
  applyAnim();
  applyWatermark();
  syncModalUI();
})();

