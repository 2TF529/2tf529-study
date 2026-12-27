// src/lib/courses/viewer-ui.js — XSS-safe recursive tree viewer + HTTPS-validated media stage
import {
  getVideoTime, isSafeMediaUrl, loadCourse, loadManifest,
  markDone, readProgress, saveVideoTime, setLastLesson
} from "./manifest-client.js";

const root = document.getElementById("kv-app");
if (!root) throw new Error("Missing #kv-app");

const crumbEl = root.querySelector("#kv-crumb");
const titleEl = root.querySelector("#kv-course-title");
const treeEl = root.querySelector("#kv-tree");
const stageBox = root.querySelector("#kv-player-box");
const lessonTitleEl = root.querySelector("#kv-lesson-title");
const lessonMetaEl = root.querySelector("#kv-lesson-meta");
const prevBtn = root.querySelector("#kv-prev");
const nextBtn = root.querySelector("#kv-next");
const doneBtn = root.querySelector("#kv-done");
const speedSel = root.querySelector("#kv-speed");

const params = new URL(location.href).searchParams;
let groupId = params.get("g") || "";
const courseId = params.get("c") || "";
const initNodeId = params.get("n") || "";

let courseData = null;
const flatLeaves = [];
const leafIndexes = new Map();
const mounted = new WeakMap();
const lists = new WeakMap();
const PAGE_SIZE = 100;
let rootList;
let doneMap = {};
let activeLeaf = null;
let activeVideoEl = null;
let saveTimer = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function showPlaceholder(heading, body) {
  const ph = el("div", "kv-placeholder");
  ph.append(el("h4", "", heading), el("p", "", body));
  stageBox.replaceChildren(ph);
}

function releaseActivePlayer() {
  clearInterval(saveTimer);
  speedSel.onchange = null;
  if (activeVideoEl) {
    try {
      if (activeVideoEl.readyState > 0) saveVideoTime(activeLeaf.node_id, activeVideoEl.currentTime);
      activeVideoEl.pause();
      activeVideoEl.removeAttribute("src");
      activeVideoEl.load();
    } catch {}
    activeVideoEl = null;
  }
  stageBox.replaceChildren();
}

function isFolder(node) {
  return node.kind === "folder" || Array.isArray(node.children);
}

function collectLeaves(nodes, parents = []) {
  nodes.forEach((node, index) => {
    const entry = {node, index};
    if (isFolder(node)) {
      collectLeaves(node.children || [], [...parents, entry]);
      return;
    }
    if (typeof node.node_id !== "string" || leafIndexes.has(node.node_id)) {
      throw new Error("Mục lục có mã bài học thiếu hoặc trùng.");
    }
    leafIndexes.set(node.node_id, flatLeaves.length);
    flatLeaves.push({...node, parents, index, node, path: [...parents.map(p => p.node.display_name), node.display_name]});
  });
}

function makeList(nodes, className) {
  const ul = el("ul", className);
  lists.set(ul, {nodes, page: -1});
  return ul;
}

function showPage(ul, page) {
  const list = lists.get(ul);
  if (page === list.page) return;
  list.page = page;
  const rows = document.createDocumentFragment();
  const start = page * PAGE_SIZE;
  for (const node of list.nodes.slice(start, start + PAGE_SIZE)) {
    const li = el("li");
    const folder = isFolder(node);
    const btn = el("button", folder ? "kv-folder-btn" : "kv-leaf-btn");
    btn.type = "button";
    if (folder) {
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "▸ " + node.display_name;
    } else {
      btn.dataset.nodeId = node.node_id;
      btn.textContent = (node.type === "video" ? "▶ " : "📄 ") + node.display_name;
      btn.classList.toggle("is-done", Boolean(doneMap[node.node_id]));
      if (node.node_id === activeLeaf?.node_id) btn.setAttribute("aria-current", "true");
      if (!isSafeMediaUrl(node.playback_url)) btn.append(el("span", "kv-leaf-badge", "Chờ"));
    }
    li.append(btn);
    rows.append(li);
    mounted.set(node, btn);
    lists.set(btn, node);
  }
  const pages = Math.ceil(list.nodes.length / PAGE_SIZE);
  if (pages > 1) {
    const li = el("li", "kc-btn-group");
    for (const [offset, label] of [[-1, "Trang trước"], [1, "Trang sau"]]) {
      const button = el("button", "btn secondary", label);
      button.type = "button";
      button.dataset.treePage = page + offset;
      button.disabled = page + offset < 0 || page + offset >= pages;
      li.append(button);
    }
    li.append(el("small", "", (page + 1) + "/" + pages));
    rows.append(li);
  }
  ul.replaceChildren(rows);
}

function expandFolder(btn, node, page = 0) {
  let childList = btn.nextElementSibling;
  if (!childList) {
    childList = makeList(node.children || []);
    btn.after(childList);
    btn.setAttribute("aria-expanded", "true");
    btn.textContent = "▾ " + node.display_name;
  }
  if (page >= 0) showPage(childList, page);
  return childList;
}

function revealLeaf(leaf) {
  let list = rootList;
  for (const parent of leaf.parents) {
    showPage(list, Math.floor(parent.index / PAGE_SIZE));
    list = expandFolder(mounted.get(parent.node), parent.node, -1);
  }
  showPage(list, Math.floor(leaf.index / PAGE_SIZE));
  return mounted.get(leaf.node);
}

treeEl.addEventListener("click", event => {
  const btn = event.target.closest("button");
  if (!btn || !treeEl.contains(btn)) return;
  if (btn.dataset.treePage !== undefined) {
    const list = btn.closest("ul");
    showPage(list, Number(btn.dataset.treePage));
    list.querySelector("button")?.focus({preventScroll: true});
  } else if (btn.classList.contains("kv-folder-btn")) {
    const node = lists.get(btn);
    if (btn.nextElementSibling) {
      btn.nextElementSibling.remove();
      btn.textContent = "▸ " + node.display_name;
      btn.setAttribute("aria-expanded", "false");
    } else expandFolder(btn, node);
  } else if (btn.dataset.nodeId) openLeaf(btn.dataset.nodeId);
});

function renderBreadcrumb(leaf) {
  const parts = [];
  const aRoot = el("a", "", "Khóa học"); aRoot.href = "/khoa-hoc.html";
  const aGroup = el("a", "", courseData.group_name); aGroup.href = `/khoa-hoc.html?g=${encodeURIComponent(groupId)}`;
  parts.push(aRoot, aGroup, el("span", "", courseData.title));
  if (leaf?.path?.length) parts.push(...leaf.path.slice(-2).map(p => el("span", "", p)));

  const frag = document.createDocumentFragment();
  parts.forEach((node, i) => {
    if (i > 0) {
      const sep = el("span", "", " / ");
      sep.setAttribute("aria-hidden", "true");
      frag.append(sep);
    }
    frag.append(node);
  });
  crumbEl.replaceChildren(frag);
}

function openLeaf(nodeId) {
  const idx = leafIndexes.get(nodeId);
  if (idx === undefined) return;
  releaseActivePlayer();
  if (activeLeaf) mounted.get(activeLeaf.node)?.removeAttribute("aria-current");
  activeLeaf = flatLeaves[idx];
  const progress = readProgress();
  setLastLesson(courseData.id, activeLeaf.node_id, activeLeaf.display_name);

  const activeButton = revealLeaf(activeLeaf);
  activeButton.setAttribute("aria-current", "true");
  const sidebar = treeEl.closest(".kv-sidebar");
  const rowRect = activeButton.getBoundingClientRect();
  const sidebarRect = sidebar.getBoundingClientRect();
  if (rowRect.bottom > sidebarRect.bottom || rowRect.top < sidebarRect.top) {
    sidebar.scrollTop += rowRect.top - sidebarRect.top - 40;
  }

  renderBreadcrumb(activeLeaf);
  lessonTitleEl.textContent = activeLeaf.display_name;
  lessonMetaEl.textContent = [
    activeLeaf.type?.toUpperCase() || "FILE",
    activeLeaf.attribution ? `Nguồn: ${activeLeaf.attribution}` : "",
    activeLeaf.license ? `Giấy phép: ${activeLeaf.license}` : ""
  ].filter(Boolean).join(" · ");

  prevBtn.disabled = idx === 0;
  nextBtn.disabled = idx === flatLeaves.length - 1;
  prevBtn.onclick = () => openLeaf(flatLeaves[idx - 1].node_id);
  nextBtn.onclick = () => openLeaf(flatLeaves[idx + 1].node_id);

  const isDone = Boolean(progress.done?.[activeLeaf.node_id]);
  doneBtn.disabled = false;
  doneBtn.textContent = isDone ? "✓ Đã hoàn thành" : "Đánh dấu hoàn thành";
  doneBtn.setAttribute("aria-pressed", String(isDone));
  doneBtn.onclick = () => {
    const nextDone = !Boolean(readProgress().done?.[activeLeaf.node_id]);
    markDone(activeLeaf.node_id, nextDone);
    doneBtn.textContent = nextDone ? "✓ Đã hoàn thành" : "Đánh dấu hoàn thành";
    doneBtn.setAttribute("aria-pressed", String(nextDone));
    doneMap = readProgress().done || {};
    const btn = mounted.get(activeLeaf.node);
    if (btn) btn.classList.toggle("is-done", nextDone);
  };

  if (!activeLeaf.playback_url || !isSafeMediaUrl(activeLeaf.playback_url)) {
    speedSel.hidden = true;
    showPlaceholder(
      activeLeaf.playback_url ? "URL không hợp lệ" : "Chưa cập nhật",
      activeLeaf.playback_url
        ? "Nguồn media không thuộc origin HTTPS được phép nên bị chặn để đảm bảo an toàn."
        : "Nội dung này đã có trong mục lục khóa học nhưng chưa có file công bố được duyệt (approved + published). ID bất biến được giữ nguyên để tự động đồng bộ sau."
    );
    return;
  }

  if (activeLeaf.type === "video") {
    speedSel.hidden = false;
    const v = el("video");
    v.controls = true;
    v.preload = "metadata";
    const status = el("p", "kv-media-status", "Đang tải video…");
    status.setAttribute("role", "status");
    const retry = el("button", "btn secondary", "Thử tải lại video");
    retry.type = "button";
    retry.hidden = true;
    retry.onclick = () => openLeaf(nodeId);
    v.addEventListener("waiting", () => { status.textContent = "Đang tải video…"; });
    v.addEventListener("playing", () => { status.textContent = ""; });
    v.addEventListener("error", () => {
      if (activeVideoEl !== v) return;
      clearInterval(saveTimer);
      status.textContent = "Không phát được video. Hãy kiểm tra kết nối hoặc quyền xem.";
      retry.hidden = false;
    });
    v.playbackRate = Number(speedSel.value) || 1;
    const resume = getVideoTime(activeLeaf.node_id);
    v.addEventListener("loadedmetadata", () => {
      status.textContent = "";
      if (resume > 2 && resume < (v.duration || Infinity) - 3) v.currentTime = resume;
    }, { once: true });
    speedSel.onchange = () => { v.playbackRate = Number(speedSel.value) || 1; };
    activeVideoEl = v;
    stageBox.append(v, status, retry);
    v.src = activeLeaf.playback_url;
    saveTimer = setInterval(() => { if (v.readyState > 0) saveVideoTime(nodeId, v.currentTime); }, 5000);
  } else if (activeLeaf.type === "pdf") {
    speedSel.hidden = true;
    const frame = el("iframe", "kv-pdf-frame");
    frame.src = activeLeaf.playback_url;
    frame.title = activeLeaf.display_name;
    frame.setAttribute("sandbox", "allow-same-origin allow-scripts allow-popups");
    const link = el("a", "btn secondary", "Mở PDF");
    link.href = activeLeaf.playback_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    stageBox.append(frame, link);
  } else {
    speedSel.hidden = true;
    const ph = el("div", "kv-placeholder");
    const a = el("a", "btn", "Mở / Tải tài liệu");
    a.href = activeLeaf.playback_url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    ph.append(el("h4", "", activeLeaf.display_name), a);
    stageBox.append(ph);
  }
}

window.addEventListener("pagehide", releaseActivePlayer);
window.addEventListener("pageshow", event => {
  if (event.persisted && activeLeaf) openLeaf(activeLeaf.node_id);
});

async function init() {
  if (!courseId) {
    titleEl.textContent = "Thiếu mã khóa học.";
    return;
  }
  try {
    const manifest = await loadManifest();
    courseData = await loadCourse(courseId, manifest, groupId);
    groupId = courseData.group_id;
    titleEl.textContent = courseData.title;
    collectLeaves(courseData.tree);
    const prog = readProgress();
    doneMap = prog.done || {};
    rootList = makeList(courseData.tree, "kv-tree");
    treeEl.replaceChildren(rootList);
    const startId = [initNodeId, prog.last?.[courseData.id]?.nodeId]
      .find(id => leafIndexes.has(id)) || flatLeaves[0]?.node_id;
    if (startId) openLeaf(startId);
    else {
      showPage(rootList, 0);
      renderBreadcrumb(null);
      showPlaceholder("Chưa có bài học", "Khóa này chưa có nội dung để mở.");
    }
  } catch (err) {
    titleEl.textContent = "Không tải được khóa học";
    showPlaceholder("Lỗi tải dữ liệu", err.message);
  }
}

init();
