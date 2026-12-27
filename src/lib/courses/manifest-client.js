// src/lib/courses/manifest-client.js — Version-pinned, XSS-safe public manifest client
// Reads current.json with cache: "no-store" (never stale forever in RAM),
// then fetches shards strictly from versions/<version>/ (zero cross-version mixing).

const BASE = "/courses/data";
const PROGRESS_KEY = "2tf529:courses:progress";
const ID = /^[a-zA-Z0-9_-]+$/;
const shardCache = new Map();

export function normVi(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .trim();
}

export function isSafeMediaUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) return false;
    const host = parsed.hostname.toLowerCase();
    return host === "2tf529.id.vn" || host === "archive.org" || host.endsWith(".archive.org");
  } catch {
    return false;
  }
}

async function fetchJson(path, {signal, cacheKey, digest, validate} = {}) {
  if (cacheKey && shardCache.has(cacheKey)) return shardCache.get(cacheKey);
  const res = await fetch(path, { signal, cache: cacheKey ? "default" : "no-store" });
  if (!res.ok) throw new Error("Không tải được dữ liệu khóa học (HTTP " + res.status + ").");
  const bytes = await res.arrayBuffer();
  if (digest) {
    if (!globalThis.crypto?.subtle) throw new Error("Cần HTTPS hoặc localhost để kiểm tra dữ liệu khóa học.");
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const hex = Array.from(hash, byte => byte.toString(16).padStart(2, "0")).join("");
    if (hex !== digest) throw new Error("Dữ liệu khóa học sai mã SHA-256. Hãy thử tải lại.");
  }
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!validate(data)) throw new Error("Dữ liệu khóa học không khớp phiên bản, định dạng hoặc mã.");
  if (cacheKey) {
    shardCache.set(cacheKey, data);
    if (shardCache.size > 32) shardCache.delete(shardCache.keys().next().value);
  }
  return data;
}

export function loadCurrentPointer(signal) {
  return fetchJson(BASE + "/current.json", {
    signal,
    validate: p => p?.schema_version === 1 && typeof p.version === "string" &&
      ID.test(p.version) && p.manifest_path === "versions/" + p.version + "/manifest.json"
  });
}

export async function loadManifest(signal) {
  const {version, manifest_path} = await loadCurrentPointer(signal);
  return fetchJson(BASE + "/" + manifest_path, {
    signal, cacheKey: version + ":manifest",
    validate: m => m?.schema_version === 2 && m.version === version &&
      m.shards && typeof m.shards === "object" && !Array.isArray(m.shards) &&
      Array.isArray(m.groups) && m.groups.every(g => typeof g?.id === "string" && ID.test(g.id))
  });
}

function loadShard(folder, id, manifest, validate, signal) {
  if (typeof id !== "string" || !ID.test(id)) throw new Error("Mã nhóm hoặc khóa học không hợp lệ.");
  const rel = folder + "/" + id + ".json";
  const digest = manifest.shards[rel];
  if (typeof digest !== "string" || !/^[a-f0-9]{64}$/.test(digest)) {
    throw new Error("Dữ liệu này không có trong danh mục đã công bố.");
  }
  return fetchJson(BASE + "/versions/" + manifest.version + "/" + rel, {
    signal, digest, cacheKey: manifest.version + ":" + rel + ":" + digest,
    validate: data => data?.schema_version === 2 && data.version === manifest.version &&
      data.id === id && validate(data)
  });
}

export function loadGroup(groupId, manifest, signal) {
  return loadShard("groups", groupId, manifest, g => Array.isArray(g.courses), signal);
}

export function loadCourse(courseId, manifest, groupId) {
  return loadShard("items", courseId, manifest, c => Array.isArray(c.tree) &&
    (!groupId || c.group_id === groupId) && manifest.groups.some(g => g.id === c.group_id)
  ).then(course => {
    // Also enforce the requested group on a cache hit.
    if (groupId && groupId !== course.group_id) throw new Error("Khóa học không thuộc nhóm đã chọn.");
    return course;
  });
}

// Local progress storage keyed by immutable node_id / course_id (survives renames!)
export function readProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{"done":{},"time":{},"last":{}}'); }
  catch { return { done: {}, time: {}, last: {} }; }
}
export function saveProgress(p) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch {}
}
export function markDone(nodeId, done) {
  const p = readProgress();
  if (done) p.done[nodeId] = true;
  else delete p.done[nodeId];
  saveProgress(p);
  return p;
}
export function saveVideoTime(nodeId, sec) {
  if (!Number.isFinite(sec) || sec < 0) return;
  const p = readProgress();
  p.time[nodeId] = Math.floor(sec);
  saveProgress(p);
}
export function getVideoTime(nodeId) {
  return Number(readProgress().time?.[nodeId] || 0);
}
export function setLastLesson(courseId, nodeId, title) {
  const p = readProgress();
  p.last[courseId] = { nodeId, title, at: Date.now() };
  saveProgress(p);
}
