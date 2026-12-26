(() => {
  const translate = value => {
    if (typeof value === "string") return value.replace(/\uE000([^\uE001]+)\uE001/g, (_, key) => window.__t(key));
    if (Array.isArray(value)) return value.map(translate);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translate(item)]));
    return value;
  };
  const groups = translate(window.PhysicsSimulationMetadata);
  delete window.PhysicsSimulationMetadata;
  const definitions = {
    foundations: () => SIMS_FOUNDATIONS,
    mechanics: () => SIMS_MECHANICS,
    waves_electro: () => SIMS_WAVES_ELECTRO,
    thermo_modern: () => SIMS_THERMO_MODERN,
    special_topics: () => SIMS_SPECIAL_TOPICS,
    advanced: () => SIMS_ADVANCED,
    experimental: () => SIMS_EXPERIMENTAL
  };
  const scripts = new Map();

  function script(path) {
    if (!scripts.has(path)) {
      const task = new Promise((resolve, reject) => {
        const el = document.createElement("script");
        el.src = `js/sims/${path}?v=20261225-4`;
        el.onload = resolve;
        el.onerror = () => {
          el.remove();
          scripts.delete(path);
          reject(new Error(`Không tải được ${path}`));
        };
        document.head.append(el);
      });
      scripts.set(path, task);
    }
    return scripts.get(path);
  }

  async function load(definition) {
    if (definition.modulePath) {
      await import(new URL(definition.modulePath, document.baseURI).href);
    } else {
      if (definition.id === "flux" || definition.id === "ac_gen") {
        for (const file of ["math", "coil", "sliprings", "scene", "renderer"]) {
          await script(`ac_gen_renderer/ac_gen_${file}.js`);
        }
      } else if (definition.id === "ac_gen_3d_orbit") {
        await script("ac_gen_3d_orbit.js");
      }
      const group = definition.bundle;
      await script(`${group}.js`);
      const actual = definitions[group]().find(item => item.id === definition.id);
      if (actual) Object.assign(definition, actual);
    }
    if (typeof definition.create !== "function") throw new Error("Mô phỏng chưa được đăng ký");
  }

  window.PhysicsSimCatalog = { groups, load };
})();
