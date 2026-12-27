// src/lib/courses/catalog-ui.js — XSS-safe Sheet table & card catalog (zero innerHTML with dynamic data)
import { loadGroup, loadManifest, normVi } from "./manifest-client.js";

const root = document.getElementById("kc-app");
if (!root) throw new Error("Missing #kc-app");

const groupsEl = root.querySelector("#kc-groups");
const searchEl = root.querySelector("#kc-search");
const subjectEl = root.querySelector("#kc-subject");
const teacherEl = root.querySelector("#kc-teacher");
const yearEl = root.querySelector("#kc-year");
const viewTableBtn = root.querySelector("#kc-view-table");
const viewCardBtn = root.querySelector("#kc-view-card");
const statusEl = root.querySelector("#kc-status");
const contentEl = root.querySelector("#kc-content");
const badgeEl = root.querySelector("#kc-mode-badge");

let manifest = null;
let activeGroupId = null;
let activeGroupData = null;
let viewMode = "table";
try { if (localStorage.getItem("2tf529:courses:view") === "card") viewMode = "card"; } catch {}
let loadCtrl = null;
const folderState = new Map();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function applyViewButtons() {
  viewTableBtn.setAttribute("aria-pressed", String(viewMode === "table"));
  viewCardBtn.setAttribute("aria-pressed", String(viewMode === "card"));
}
applyViewButtons();

viewTableBtn.addEventListener("click", () => {
  viewMode = "table";
  try { localStorage.setItem("2tf529:courses:view", viewMode); } catch {}
  applyViewButtons();
  renderGroup();
});
viewCardBtn.addEventListener("click", () => {
  viewMode = "card";
  try { localStorage.setItem("2tf529:courses:view", viewMode); } catch {}
  applyViewButtons();
  renderGroup();
});

function populateFilters(courses) {
  const subjects = [...new Set(courses.map(c => c.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
  const teachers = [...new Set(courses.map(teacherLabel))].sort((a, b) => a.localeCompare(b, "vi"));
  const years = [...new Set(courses.map(c => String(c.year || "")).filter(Boolean))].sort().reverse();
  subjectEl.replaceChildren(new Option("Tất cả môn học", ""), ...subjects.map(s => new Option(s, s)));
  teacherEl.replaceChildren(new Option("Tất cả giáo viên / nhóm", ""), ...teachers.map(t => new Option(t, t)));
  yearEl.replaceChildren(new Option("Tất cả năm", ""), ...years.map(y => new Option(y, y)));
}

function renderGroups() {
  groupsEl.replaceChildren(...manifest.groups.map(g => {
    const btn = el("button", "kc-group-card");
    btn.type = "button";
    btn.setAttribute("aria-pressed", String(g.id === activeGroupId));
    btn.append(
      el("span", "kc-group-code", `Nhóm ${g.code}`),
      el("strong", "", g.name),
      el("span", "kc-group-meta", `${Number(g.course_count || 0)} khóa · ${Number(g.file_count || 0).toLocaleString("vi-VN")} file`)
    );
    btn.addEventListener("click", () => selectGroup(g.id));
    return btn;
  }));
}

async function selectGroup(groupId) {
  if (activeGroupId === groupId && activeGroupData) return;
  loadCtrl?.abort();
  const req = loadCtrl = new AbortController();
  activeGroupId = groupId;
  activeGroupData = null;
  const controls = [searchEl, subjectEl, teacherEl, yearEl, viewTableBtn, viewCardBtn];
  controls.forEach(control => { control.disabled = true; });
  renderGroups();
  statusEl.textContent = "Đang tải danh sách khóa học…";
  contentEl.replaceChildren();
  const url = new URL(location.href);
  url.searchParams.set("g", groupId);
  history.replaceState(null, "", url);

  try {
    const data = await loadGroup(groupId, manifest, req.signal);
    if (req !== loadCtrl || req.signal.aborted || groupId !== activeGroupId) return;
    activeGroupData = {
      ...data,
      courses: data.courses.map(course => ({
        ...course,
        subject: course.subject?.trim() || "Chưa rõ môn",
        teacher: course.teacher?.trim() || "",
      })),
    };
    folderState.clear();
    populateFilters(activeGroupData.courses);
    renderGroup();
  } catch (err) {
    if (req !== loadCtrl || req.signal.aborted) return;
    statusEl.textContent = err.message + " ";
    const retry = el("button", "btn secondary", "Thử lại");
    retry.type = "button";
    retry.onclick = () => selectGroup(groupId);
    statusEl.append(retry);
  } finally {
    if (req === loadCtrl) controls.forEach(control => { control.disabled = !activeGroupData; });
  }
}

function renderProgressCell(ready, total) {
  const pct = total ? Math.round((ready / total) * 100) : 0;
  const wrap = el("div", "kc-progress-wrap");
  const track = el("div", "kc-progress-track");
  const fill = el("div", "kc-progress-fill");
  fill.style.width = `${pct}%`;
  track.append(fill);
  wrap.append(track, el("span", "kc-progress-txt", ready ? `${ready}/${total} (${pct}%)` : `0/${total} · Chưa cập nhật`));
  return wrap;
}

function teacherLabel(course) {
  if (course.catalog_path?.length) return course.catalog_path[0].label;
  if (course.teacher) return course.teacher;
  return course.subject === "EBOOK SÁCH KHOÁ HỌC HS12 2027 2K9"
    ? "Sách/Tài liệu chung"
    : "Chưa phân nhóm";
}

function groupBy(rows, keyFor) {
  const groups = new Map();
  for (const row of rows) {
    const key = keyFor(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return groups;
}

function folder(className, label, count, key, openByDefault, mount) {
  const details = el("details", className);
  const summary = el("summary", "kc-subject-head");
  summary.append(el("span", "", label), el("small", "", count + " khóa"));
  details.append(summary);
  details.open = folderState.get(key) ?? openByDefault;
  let mounted = false;
  function mountOnce() {
    if (mounted || !details.open) return;
    details.append(mount());
    mounted = true;
  }
  mountOnce();
  details.addEventListener("toggle", () => {
    if (!details.isConnected) return;
    folderState.set(key, details.open);
    mountOnce();
  });
  return details;
}

function courseLink(course, label) {
  const link = el("a", "btn secondary", label);
  link.href = "/khoa-hoc/xem.html?" + new URLSearchParams({g: activeGroupId, c: course.id});
  return link;
}

function renderCourses(rows) {
  if (viewMode === "card") {
    const grid = el("div", "kc-card-grid");
    for (const course of rows) {
      const card = el("article", "kc-card");
      card.append(el("h4", "", course.title),
        renderProgressCell(course.ready_count || 0, course.file_count || 0),
        courseLink(course, "Mở khóa học →"));
      grid.append(card);
    }
    return grid;
  }

  const scroll = el("div", "kc-table-scroll");
  const table = el("table", "kc-table");
  const head = table.createTHead().insertRow();
  for (const label of ["Khóa học", "Tiến độ cập nhật", "Thao tác"]) {
    head.append(el("th", "", label));
  }
  const body = table.createTBody();
  for (const course of rows) {
    const row = body.insertRow();
    row.insertCell().append(el("div", "kc-course-title", course.title));
    row.insertCell().append(renderProgressCell(course.ready_count || 0, course.file_count || 0));
    row.insertCell().append(courseLink(course, "Mở khóa học"));
  }
  scroll.append(table);
  return scroll;
}

// Keep variable-depth exam/provider/course branches intact. A node can be both
// a folder and an existing course; its own viewer remains available, exactly once.
function renderCatalogTree(rows, subject, searching) {
  const tree = { children: new Map(), course: null, count: 0 };
  const fallback = [];
  for (const course of rows) {
    const path = course.catalog_path;
    if (!Array.isArray(path) || !path.length || path.at(-1).id !== course.id) {
      fallback.push(course);
      continue;
    }
    let node = tree;
    node.count++;
    for (const item of path) {
      if (!node.children.has(item.id)) node.children.set(item.id, {
        id: item.id, label: item.label, order: item.order ?? 0,
        count: 0, children: new Map(), course: null
      });
      node = node.children.get(item.id);
      node.count++;
    }
    node.course = course;
  }

  function mountChildren(node, trail) {
    const wrap = el("div", "kc-teachers");
    if (node.course) wrap.append(renderCourses([node.course]));
    const children = [...node.children.values()].sort((a, b) =>
      a.order - b.order || a.label.localeCompare(b.label, "vi") || a.id.localeCompare(b.id));
    let leaves = [];
    function flush() {
      if (leaves.length) { wrap.append(renderCourses(leaves)); leaves = []; }
    }
    for (const child of children) {
      if (!child.children.size && child.course) {
        leaves.push(child.course);
        continue;
      }
      flush();
      const key = JSON.stringify([searching, subject, ...trail, child.id]);
      // Alternate labels identify category folders with actual catalog entry counts.
      wrap.append(folder("kc-teacher-block", child.label, child.count, key, searching,
        () => mountChildren(child, [...trail, child.id])));
    }
    flush();
    return wrap;
  }
  const result = mountChildren(tree, []);
  if (fallback.length) result.append(renderCourses(fallback));
  return result;
}

function renderGroup() {
  if (!activeGroupData) return;
  const q = normVi(searchEl.value);
  const fSubj = subjectEl.value;
  const fTeach = teacherEl.value;
  const fYear = yearEl.value;
  const courses = activeGroupData.courses;
  const filtered = courses.filter(course => {
    const teacher = teacherLabel(course);
    if (fSubj && course.subject !== fSubj) return false;
    if (fTeach && teacher !== fTeach) return false;
    if (fYear && String(course.year || "") !== fYear) return false;
    return !q || normVi([course.title, teacher, course.subject, course.year, ...(course.catalog_path || []).map(n => n.label)].join(" ")).includes(q);
  });
  statusEl.textContent = activeGroupData.name + " · " + filtered.length + "/" + courses.length + " khóa";

  if (!filtered.length) {
    const empty = el("div", "kc-subject-block", "Không có khóa học khớp bộ lọc.");
    empty.style.padding = "24px";
    empty.style.textAlign = "center";
    empty.style.color = "var(--ds-muted)";
    contentEl.replaceChildren(empty);
    return;
  }

  const searching = Boolean(q || fSubj || fTeach || fYear);
  const frag = document.createDocumentFragment();
  for (const [subject, rows] of groupBy(filtered, course => course.subject)) {
    const key = JSON.stringify([searching, subject]);
    frag.append(folder("kc-subject-block", subject, rows.length, key, searching, () => {
      if (rows.some(course => course.catalog_path?.length)) return renderCatalogTree(rows, subject, searching);
      const branches = el("div", "kc-teachers");
      for (const [teacher, teacherRows] of groupBy(rows, teacherLabel)) {
        const teacherKey = JSON.stringify([searching, subject, teacher]);
        branches.append(folder("kc-teacher-block", teacher, teacherRows.length, teacherKey, searching,
          () => renderCourses(teacherRows)));
      }
      return branches;
    }));
  }
  contentEl.replaceChildren(frag);
}

let timer = 0;
searchEl.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(renderGroup, 100); });
for (const control of [subjectEl, teacherEl, yearEl]) control.addEventListener("change", renderGroup);

async function init() {
  try {
    manifest = await loadManifest();
    if (badgeEl) badgeEl.hidden = !manifest.demo;
    const qGroup = new URL(location.href).searchParams.get("g");
    const first = manifest.groups.find(g => g.id === qGroup) ? qGroup : manifest.groups[0]?.id;
    renderGroups();
    if (first) await selectGroup(first);
  } catch (err) {
    statusEl.textContent = "Chưa tải được manifest khóa học: " + err.message;
  }
}

init();
