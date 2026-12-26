(() => {
  const key = "2tf529:learning";
  const pinCache = "2tf529-pinned-exams-v1";
  const maxPinBytes = 20 * 1024 * 1024;
  const list = value => Object.values(value || {});
  let pinQueue = Promise.resolve();

  function readDevice() {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  }
  const owner = () => window.supabase?.getUser()?.id || null;
  const progressKey = userId => key + ':progress:' + userId;
  function readProgress(userId) {
    try { return JSON.parse(localStorage.getItem(progressKey(userId))) || {}; }
    catch { return {}; }
  }
  function read() {
    const state = readDevice(), userId = owner();
    return userId ? { ...state, progress: readProgress(userId) } : state;
  }

  function update(callback) {
    const state = readDevice();
    callback(state);
    localStorage.setItem(key, JSON.stringify(state));
  }

  function examLink(item) {
    const params = new URLSearchParams({ id: item.id });
    if (item.file) params.set("file", item.file);
    return `/thi.html?${params}`;
  }

  function toggleFavorite(item) {
    update(state => {
      state.favorites ||= {};
      if (Object.hasOwn(state.favorites, item.id)) delete state.favorites[item.id];
      else if (list(state.favorites).length >= 200) throw new Error("Đã đạt giới hạn 200 đề yêu thích.");
      else state.favorites[item.id] = item;
    });
  }

  function setPinned(item, enabled) {
    const change = pinQueue.then(async () => {
      if (!window.caches || !item.file) throw new Error("Không thể lưu ngoại tuyến trên trình duyệt này.");
      const path = new URL(item.file, location.origin);
      if (path.origin !== location.origin || !path.pathname.startsWith("/data/")) throw new Error("Đường dẫn đề không hợp lệ.");
      const cache = await caches.open(pinCache);
      if (!enabled) {
        await cache.delete(path.href);
        update(state => { if (state.pinned) delete state.pinned[item.id]; });
        return;
      }
      const response = await fetch(path.href);
      if (!response.ok || !/\bjson\b/i.test(response.headers.get("Content-Type") || "")) {
        throw new Error("Không tải được dữ liệu đề.");
      }
      const data = await response.clone().json();
      if (data.id !== item.id) throw new Error("Mã đề không khớp.");
      const bytes = (await response.clone().arrayBuffer()).byteLength;
      const total = list(read().pinned).filter(p => p.id !== item.id).reduce((sum, p) => sum + p.bytes, bytes);
      const estimate = await navigator.storage?.estimate();
      if (total > maxPinBytes || estimate && estimate.quota - estimate.usage < bytes) {
        throw new Error("Không đủ dung lượng lưu đề ngoại tuyến.");
      }
      await cache.put(path.href, response);
      try {
        update(state => {
          state.pinned ||= {};
          state.pinned[item.id] = { ...item, bytes };
        });
      } catch (error) {
        await cache.delete(path.href);
        throw error;
      }
    });
    pinQueue = change.catch(() => {});
    return change;
  }

  function drafts() {
    const uid = owner();
    const prefix = uid ? `2tf529:owned-draft:${uid}:` : "2tf529:exam-draft:";
    return Object.keys(localStorage).filter(k => k.startsWith(prefix)).flatMap(k => {
      try {
        const draft = JSON.parse(localStorage.getItem(k));
        return draft.item ? [draft.item] : [];
      } catch { return []; }
    });
  }

  function record(items, userId = owner()) {
    const build = progress => {
      const recent = new Map(Object.entries(progress || {}));
      for (const item of items) {
        if (!item.answered) continue;
        const key = `${item.examId}:${item.questionId}`;
        const previous = recent.get(key);
        recent.delete(key);
        recent.set(key, {
          tries: (previous?.tries || 0) + (item.score === null ? 0 : 1),
          incorrect: (previous?.incorrect || 0) + (item.score !== null && item.score < 1 ? 1 : 0),
          lastIncorrect: item.score === null ? Boolean(previous?.lastIncorrect) : item.score < 1
        });
      }
      return Object.fromEntries([...recent].slice(-2500));
    };
    if (userId) localStorage.setItem(progressKey(userId), JSON.stringify(build(readProgress(userId))));
    else update(state => { state.progress = build(state.progress); });
  }

  function renderLibrary(container) {
    if (!container) return;
    const state = read();
    const fragment = document.createDocumentFragment();
    for (const [label, items, pinned] of [
      ["Bài đang làm", drafts(), false],
      ["Đề yêu thích", list(state.favorites), false],
      ["Đề lưu ngoại tuyến", list(state.pinned), true]
    ]) {
      if (!items.length) continue;
      const section = document.createElement("section");
      const heading = document.createElement("h2");
      heading.textContent = label;
      const entries = document.createElement("ul");
      for (const item of items) {
        const row = document.createElement("li");
        const link = document.createElement("a");
        link.href = examLink(item);
        link.textContent = item.title;
        row.append(link);
        if (pinned) {
          const remove = document.createElement("button");
          remove.className = "btn secondary";
          remove.textContent = "Xóa bản ngoại tuyến";
          remove.onclick = async () => {
            try {
              await setPinned(item, false);
              renderLibrary(container);
            } catch (error) {
              window.alert(error.message);
            }
          };
          row.append(" ", remove);
        }
        entries.append(row);
      }
      section.append(heading, entries);
      fragment.append(section);
    }
    container.replaceChildren(fragment);
  }

  window.StudyLearning = { read, toggleFavorite, setPinned, record, renderLibrary };
})();
