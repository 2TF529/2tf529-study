(() => {
  const examFile = /^\/?data\/(?:l9|l10|l11|l12|imported|hts)\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?[^/\\%?#]+\.json$/i;
  const catalogVersion = new URL(document.currentScript.src).search;

  async function json(path, signal) {
    const response = await fetch(path, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async function exam(id, path) {
    if (!path) {
      if (id.startsWith("hts-")) {
        const lookup = await json(`/data/hts/id-map.json${catalogVersion}`);
        if (Object.hasOwn(lookup, id)) path = lookup[id];
      } else if (id.startsWith("nguon-")) {
        const rows = await json(`/data/chunks/explore-unclassified.json${catalogVersion}`);
        path = rows.find(row => row[0] === id)?.[10];
      } else {
        const lookup = await json(`/data/id-map.json${catalogVersion}`);
        if (Object.hasOwn(lookup, id)) path = lookup[id];
      }
    }
    if (!path) return null;
    if (!examFile.test(path)) throw new Error("Đường dẫn đề thi không hợp lệ");
    const data = await json(`/${path.replace(/^\//, "")}`);
    if (data.id !== id) throw new Error("Mã đề không khớp");
    return { ...data, file: path };
  }

  async function partition(name, signal) {
    const [original, imported] = await Promise.all([
      json(`/data/chunks/${name}.json${catalogVersion}`, signal),
      fetch(`/data/hts/chunks/${name}.json${catalogVersion}`, { signal }).then(response => {
        if (response.status === 404 || response.status === 503) return [];
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
    ]);
    return original.concat(imported);
  }

  window.StudyData = {
    exam, json,
    catalog: (scope, signal) => partition(`explore-${scope}`, signal),
    taxonomy: () => json(`/data/taxonomy.json${catalogVersion}`),
    topics: (grade, subject, signal) => partition(`topic-${grade}-${subject}`, signal)
  };
})();
