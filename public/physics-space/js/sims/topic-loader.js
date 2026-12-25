/* =====================================================================
   PhysicsSpace — Topic-First Simulation Index
   (frontend/js/sims/topic-loader.js)

   Aggregates all loaded simulations into generalized physics topic buckets
   inside window.SimRegistry so new code never needs to reference legacy
   curriculum-specific file names (grade*, khtn, university).
   ===================================================================== */
(function (global) {
  'use strict';

  const registry = global.SimRegistry;
  const curriculum = global.CurriculumConfig;
  if (!registry || !curriculum) return;

  const legacyBuckets = [
    global.SIMS_FOUNDATIONS,
    global.SIMS_MECHANICS,
    global.SIMS_WAVES_ELECTRO,
    global.SIMS_THERMO_MODERN,
    global.SIMS_SPECIAL_TOPICS,
    global.SIMS_ADVANCED,
    typeof SIMS_EXPERIMENTAL !== 'undefined' ? SIMS_EXPERIMENTAL : global.SIMS_EXPERIMENTAL
  ];

  const byTopic = Object.create(null);
  curriculum.TOPICS.forEach(t => { byTopic[t.key] = []; });

  for (const list of legacyBuckets) {
    if (!Array.isArray(list)) continue;
    for (const def of list) {
      if (!def || !def.id) continue;
      const topicKey = curriculum.resolveTopic(def);
      const canonicalSlug = curriculum.toCanonicalSlug(def);
      // Attach generalized metadata without breaking legacy `id` or `grade`
      def.topicKey = topicKey;
      def.canonicalSlug = canonicalSlug;
      if (!byTopic[topicKey]) byTopic[topicKey] = [];
      byTopic[topicKey].push(def);
    }
  }

  for (const [topicKey, defs] of Object.entries(byTopic)) {
    registry.register(topicKey, defs);
  }

  global.SIMS_BY_TOPIC = byTopic;
})(window);
