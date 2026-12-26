/* =====================================================================
   PhysicsSpace — Core Curriculum & Topic Architecture
   (frontend/js/core/curriculum-config.js)

   Single source of truth mapping simulations between:
   - Generalized physics topics (used globally & by default for non-vi_VN)
   - Regional curriculum profiles (vi_VN -> GDPT 2018 grade/stage bands)

   IMPORTANT FOR CONTRIBUTORS & AI AGENTS:
   Do NOT hardcode `v10_`, `v11_`, `v12_`, `khtn_`, `dh_`, `grade*`, or
   `university*` in new module names or public APIs. Always group by topic
   key (`mechanics`, `fluids`, `waves`, `thermo`, `electro`, `magnet`,
   `optics`, `modern`). Legacy IDs are kept solely as compatibility aliases
   so existing translations (.lang), bookmarks, and backend catalog entries
   never break.
   ===================================================================== */
(function (global) {
  'use strict';

  const TOPICS = [
    { key: 'mechanics', colorToken: 'sky' },
    { key: 'fluids',    colorToken: 'cyan' },
    { key: 'waves',     colorToken: 'indigo' },
    { key: 'thermo',    colorToken: 'amber' },
    { key: 'electro',   colorToken: 'violet' },
    { key: 'magnet',    colorToken: 'rose' },
    { key: 'optics',    colorToken: 'emerald' },
    { key: 'modern',    colorToken: 'slate' }
  ];

  // Generalized grouping profile per language:
  // - vi_VN organizes by Vietnam's GDPT 2018 curriculum (grade/stage).
  // - All other languages organize purely by physics topic.
  const LANG_GROUP_MODE = {
    vi_VN: 'grade'
  };

  // Compatibility mapping: legacy simulation ID -> generalized topic key.
  const TOPIC_OF_SIM = {
    lens: 'optics',
    refraction: 'optics',
    pull_angle: 'mechanics',
    archimedes: 'fluids',
    reflection: 'optics',
    prism: 'optics',
    ohm: 'electro',
    renewables: 'thermo',
    magnifier: 'optics',
    fiber: 'optics',
    ac_effects: 'magnet',
    focal_lab: 'optics',
    energy_cycle: 'thermo',
    hydraulic_car: 'fluids',
    archimedes_crown: 'fluids',
    ship_buoyancy: 'fluids',
    graphs: 'mechanics',
    projectile: 'mechanics',
    incline: 'mechanics',
    atwood: 'mechanics',
    drag: 'mechanics',
    lever: 'mechanics',
    energy: 'mechanics',
    collision: 'mechanics',
    circular: 'mechanics',
    hooke: 'mechanics',
    force_comp: 'mechanics',
    impulse: 'mechanics',
    collision_2d: 'mechanics',
    pressure: 'fluids',
    freefall_tube: 'mechanics',
    newton1: 'mechanics',
    banked_turn: 'mechanics',
    distance_disp: 'mechanics',
    power_winch: 'mechanics',
    elastic_stress: 'mechanics',
    two_body_incline: 'mechanics',
    shm: 'waves',
    shm_energy: 'waves',
    resonance: 'waves',
    wave_type: 'waves',
    interference: 'waves',
    standing: 'waves',
    efield: 'electro',
    capacitor: 'electro',
    dc_circuit: 'electro',
    phase_diff: 'waves',
    em_wave: 'magnet',
    coulomb: 'electro',
    vi_curve: 'electro',
    pendulum_grav: 'waves',
    wave_phase: 'waves',
    charge_in_e: 'electro',
    emf_internal: 'electro',
    electrolysis: 'electro',
    bar_rollers: 'waves',
    disk_monkey: 'waves',
    heating: 'thermo',
    first_law: 'thermo',
    specific_heat: 'thermo',
    latent_fusion: 'thermo',
    latent_vapor: 'thermo',
    gas: 'thermo',
    bfield: 'magnet',
    faraday: 'magnet',
    ac_gen: 'magnet',
    rutherford: 'modern',
    decay: 'modern',
    fission: 'modern',
    thermo_scales: 'thermo',
    lorentz_wire: 'magnet',
    transformer: 'magnet',
    binding_energy: 'modern',
    flux: 'magnet',
    isotopes: 'modern',
    thermal_motion: 'thermo',
    maxwell_speed: 'thermo',
    hot_air_balloon: 'thermo',
    earth_moon: 'mechanics',
    satellite: 'mechanics',
    rlc: 'electro',
    photoelectric: 'modern',
    bohr: 'modern',
    carnot: 'thermo',
    adiabatic: 'thermo',
    doppler: 'waves',
    bernoulli: 'fluids',
    kepler: 'mechanics',
    diffraction: 'optics',
    polarization: 'optics',
    bragg: 'modern',
    pn_junction: 'electro',
    lc_oscillation: 'electro',
    phase_group_vel: 'waves',
    roly_poly: 'waves',
    physical_pendulum: 'waves'
  };

  // Strip regional/curriculum prefixes to obtain a clean, topic-first slug.
  function stripLegacyPrefix(legacyId) {
    return String(legacyId || '').replace(/^(khtn|v10|v11|v12|sc10|sc11|sc12|dh)_/, '');
  }

  function resolveTopic(simOrId) {
    if (!simOrId) return 'mechanics';
    const id = typeof simOrId === 'string' ? simOrId : (simOrId.id || '');
    if (typeof simOrId === 'object' && simOrId.topicKey) return simOrId.topicKey;
    return TOPIC_OF_SIM[id] || 'mechanics';
  }

  function toCanonicalSlug(simOrId) {
    const id = typeof simOrId === 'string' ? simOrId : (simOrId && simOrId.id ? simOrId.id : '');
    const topic = resolveTopic(simOrId);
    return `${topic}/${stripLegacyPrefix(id)}`;
  }

  function getDefaultGroupMode(langCode) {
    return LANG_GROUP_MODE[langCode] || 'topic';
  }

  function isCurriculumLanguage(langCode) {
    return getDefaultGroupMode(langCode) === 'grade';
  }

  global.CurriculumConfig = {
    TOPICS,
    TOPIC_OF_SIM,
    LANG_GROUP_MODE,
    stripLegacyPrefix,
    resolveTopic,
    toCanonicalSlug,
    getDefaultGroupMode,
    isCurriculumLanguage
  };
})(window);
