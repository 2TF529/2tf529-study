/* =====================================================================
   PhysicsSpace — 2.5D / 3D Renderer Bridge (frontend/js/core/renderer-bridge.js)
   Manages optional lazy-loaded Three.js 3D upgrades for selected spatial
   simulations (bfield, lorentz_wire, flux, ac_gen, em_wave) with clean
   automatic fallback to 2.5D on devices without WebGL.
   Classic <script> safe — attaches window.RendererBridge.
   ===================================================================== */
(function (global) {
  'use strict';

  const PLANNED_3D_SIMS = new Set([
    'bfield',
    'lorentz_wire',
    'flux',
    'faraday',
    'ac_gen',
    'em_wave'
  ]);

  const STORAGE_PREFIX = 'ps_render_mode_';
  const loaders = Object.create(null);
  let _webglCached = null;

  function supportsWebGL() {
    if (_webglCached !== null) return _webglCached;
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
      _webglCached = !!gl;
    } catch (_) {
      _webglCached = false;
    }
    return _webglCached;
  }

  function has3DSupport(simId) {
    return PLANNED_3D_SIMS.has(String(simId || ''));
  }

  function has3DImplementation(simId) {
    return typeof loaders[String(simId || '')] === 'function';
  }

  function register3D(simId, loaderFn) {
    if (!simId || typeof loaderFn !== 'function') return;
    loaders[String(simId)] = loaderFn;
  }

  function getMode(simId) {
    const id = String(simId || '');
    if (!has3DSupport(id) || !supportsWebGL() || !has3DImplementation(id)) {
      return '2.5d';
    }
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + id);
      if (saved === '3d') return '3d';
    } catch (_) {}
    return '2.5d';
  }

  function setMode(simId, mode) {
    const id = String(simId || '');
    const next = (mode === '3d' && supportsWebGL() && has3DImplementation(id)) ? '3d' : '2.5d';
    try { localStorage.setItem(STORAGE_PREFIX + id, next); } catch (_) {}
    return next;
  }

  function mount3D(simId, container, context) {
    const id = String(simId || '');
    if (!supportsWebGL()) {
      return Promise.resolve({ ok: false, reason: 'no-webgl', fallback: '2.5d' });
    }
    const loader = loaders[id];
    if (typeof loader !== 'function') {
      return Promise.resolve({ ok: false, reason: 'not-implemented', fallback: '2.5d' });
    }
    return Promise.resolve()
      .then(() => loader(container, context))
      .then((instance) => ({ ok: true, instance }))
      .catch((err) => ({ ok: false, reason: err?.message || 'load-error', fallback: '2.5d' }));
  }

  global.RendererBridge = {
    PLANNED_3D_SIMS,
    supportsWebGL,
    has3DSupport,
    has3DImplementation,
    register3D,
    getMode,
    setMode,
    mount3D
  };
})(window);
