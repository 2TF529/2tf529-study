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
const collapsed = new Set();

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
  const teachers = [...new Set(courses.map(c => c.teacher).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
  const years = [...new Set(courses.map(c => String(c.year || "")).filter(Boolean))].sort().reverse();
  subjectEl.replaceChildren(new Option("Tất cả môn học", ""), ...subjects.map(s => new Option(s, s)));
  teacherEl.replaceChildren(new Option("Tất cả giáo viên", ""), ...teachers.map(t => new Option(t, t)));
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
    activeGroupData = data;
    collapsed.clear();
    populateFilters(data.courses || []);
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

function renderGroup() {
  if (!activeGroupData) return;
  const q = normVi(searchEl.value);
  const fSubj = subjectEl.value;
  const fTeach = teacherEl.value;
  const fYear = yearEl.value;

  const filtered = (activeGroupData.courses || []).filter(c => {
    if (fSubj && c.subject !== fSubj) return false;
    if (fTeach && c.teacher !== fTeach) return false;
    if (fYear && String(c.year || "") !== fYear) return false;
    if (q && !normVi(`${c.title} ${c.teacher} ${c.subject} ${c.year || ""}`).includes(q)) return false;
    return true;
  });

  statusEl.textContent = `${activeGroupData.name}: hiển thị ${filtered.length}/${(activeGroupData.courses || []).length} khóa · v${manifest.version.slice(0, 8)}`;

  if (!filtered.length) {
    const empty = el("div", "kc-subject-block", "Không có khóa học khớp bộ lọc.");
    empty.style.padding = "24px";
    empty.style.textAlign = "center";
    empty.style.color = "var(--ds-muted)";
    contentEl.replaceChildren(empty);
    return;
  }

  const bySubject = new Map();
  for (const c of filtered) {
    const key = c.subject || "Khác";
    if (!bySubject.has(key)) bySubject.set(key, []);
    bySubject.get(key).push(c);
  }

  const frag = document.createDocumentFragment();
  for (const [subj, rows] of bySubject.entries()) {
    const block = el("section", "kc-subject-block");
    const isOpen = !collapsed.has(subj);
    const head = el("button", "kc-subject-head");
    head.type = "button";
    head.setAttribute("aria-expanded", String(isOpen));
    head.append(el("span", "", `${isOpen ? "▾" : "▸"} ${subj}`), el("small", "", `${rows.length} khóa`));
    head.addEventListener("click", () => {
      if (collapsed.has(subj)) collapsed.delete(subj);
      else collapsed.add(subj);
      renderGroup();
    });
    block.append(head);

    if (isOpen) {
      if (viewMode === "table") {
        const scroll = el("div", "kc-table-scroll");
        const tbl = el("table", "kc-table");
        const thead = el("thead");
        const hrow = el("tr");
        for (const h of ["Môn học", "Giáo viên / Khóa học", "Tiến độ cập nhật", "Thao tác"]) hrow.append(el("th", "", h));
        thead.append(hrow);
        tbl.append(thead);

        const tbody = el("tbody");
        for (const c of rows) {
          const tr = el("tr");
          const tdS = el("td", "", c.subject);
          const tdT = el("td");
          tdT.append(
            el("div", "kc-course-title", c.title),
            el("div", "kc-course-sub", [c.teacher, c.year ? `Năm ${c.year}` : ""].filter(Boolean).join(" · "))
          );
          const tdP = el("td");
          tdP.append(renderProgressCell(c.ready_count || 0, c.file_count || 0));
          const tdA = el("td");
          const link = el("a", "btn secondary", "Mở khóa học");
          link.href = `/khoa-hoc/xem.html?g=${encodeURIComponent(activeGroupId)}&c=${encodeURIComponent(c.id)}`;
          tdA.append(link);
          tr.append(tdS, tdT, tdP, tdA);
          tbody.append(tr);
        }
        tbl.append(tbody);
        scroll.append(tbl);
        block.append(scroll);
      } else {
        const grid = el("div", "kc-card-grid");
        for (const c of rows) {
          const card = el("article", "kc-card");
          const link = el("a", "btn secondary", "Mở khóa học →");
          link.href = `/khoa-hoc/xem.html?g=${encodeURIComponent(activeGroupId)}&c=${encodeURIComponent(c.id)}`;
          card.append(
            el("h4", "", c.title),
            el("p", "", [c.subject, c.teacher, c.year ? `Năm ${c.year}` : ""].filter(Boolean).join(" · ")),
            renderProgressCell(c.ready_count || 0, c.file_count || 0),
            link
          );
          grid.append(card);
        }
        block.append(grid);
      }
    }
    frag.append(block);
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
