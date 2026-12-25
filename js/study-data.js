(() => {
  const examFile = /^\/?data\/(?:l9|l10|l11|l12|imported)\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?[^/\\%?#]+\.json$/i;
  const catalogVersion = new URL(document.currentScript.src).search;

  async function json(path, signal) {
    const response = await fetch(path, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async function exam(id, path) {
    if (!path) {
      if (id.startsWith("nguon-")) {
        const rows = await catalog("unclassified");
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

  function catalog(partition, signal) {
    return json(`/data/chunks/explore-${partition}.json${catalogVersion}`, signal);
  }

  window.StudyData = {
    exam, catalog, json,
    taxonomy: () => json(`/data/taxonomy.json${catalogVersion}`),
    topics: (grade, subject, signal) => json(`/data/chunks/topic-${grade}-${subject}.json${catalogVersion}`, signal)
  };
})();
