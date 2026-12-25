/* =====================================================================
   PhysicsSpace — Simulation Registry (frontend/js/core/sim-registry.js)
   Decentralized module registration helper so giant sim files can be
   split cleanly into per-topic / per-sim modules without editing app.js.
   Classic script safe — attaches window.SimRegistry.
   ===================================================================== */
(function (global) {
  'use strict';

  const groups = new Map();
  const byId = new Map();

  function register(groupName, defs) {
    const list = Array.isArray(defs) ? defs : [defs];
    if (!groups.has(groupName)) groups.set(groupName, []);
    const bucket = groups.get(groupName);
    for (const def of list) {
      if (!def || !def.id) continue;
      bucket.push(def);
      byId.set(def.id, def);
    }
    return bucket;
  }

  function getGroup(groupName) {
    return groups.get(groupName) || [];
  }

  function getById(id) {
    return byId.get(id) || null;
  }

  function getAll() {
    const out = [];
    for (const list of groups.values()) {
      for (const def of list) out.push(def);
    }
    return out;
  }

  function stats() {
    const summary = {};
    for (const [name, list] of groups.entries()) summary[name] = list.length;
    return { total: byId.size, groups: summary };
  }

  global.SimRegistry = { register, getGroup, getById, getAll, stats };
})(window);
