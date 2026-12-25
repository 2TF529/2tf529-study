// explore.js - lọc & tìm kiếm đề thi trên bộ index.json (metadata nhẹ, không chứa câu hỏi)

let taxonomy = null;
let allExams = [];
let activeGroup = "";
let page = 0;
const PAGE_SIZE = 40;
let keywordTimer = null;
let catalogRequest;
let loadedScope = null;
let topicRequest;
let catalogTopics = new Map();

const LANGUAGE_EXAM_TYPES = ["ielts", "toeic", "hsk", "topik", "jlpt", "vstep", "aptis"];

function qs(id) { return document.getElementById(id); }

function searchText(value) {
  return String(value).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

function resetTopics() {
  const select = qs("f-topic");
  if (!select) return;
  topicRequest?.abort();
  topicRequest = null;
  catalogTopics = new Map();
  select.replaceChildren(new Option("Chủ đề", ""));
  select.disabled = !qs("f-grade").value || !qs("f-subject").value;
  if (select.disabled) select.options[0].textContent = "Chủ đề (chọn lớp và môn)";
}

async function loadTopics() {
  const select = qs("f-topic");
  if (topicRequest || select.disabled || catalogTopics.size) return;
  const request = new AbortController();
  topicRequest = request;
  try {
    const rows = await StudyData.topics(qs("f-grade").value, qs("f-subject").value, request.signal);
    if (request.signal.aborted) return;
    for (const row of rows) {
      if (!catalogTopics.has(row.chuong)) catalogTopics.set(row.chuong, new Set());
      catalogTopics.get(row.chuong).add(row.examId);
    }
    select.options[0].textContent = catalogTopics.size ? "Tất cả chủ đề" : "Chưa có đề gắn chủ đề";
    for (const label of [...catalogTopics.keys()].sort((a, b) => a.localeCompare(b, "vi"))) {
      select.add(new Option(label, label));
    }
  } catch {
    if (!request.signal.aborted) select.options[0].textContent = "Chưa tải được chủ đề";
  } finally {
    if (topicRequest === request) topicRequest = null;
  }
}

async function loadCatalog() {
  const grade = qs("f-grade").value;
  const type = qs("f-type").value;
  const activeGrade = activeGroup === "ngoai-ngu" || LANGUAGE_EXAM_TYPES.includes(type) ? "" : grade;
  const subject = qs("f-subject").value;
  const scope = `${activeGrade}:${subject}`;
  catalogRequest?.abort();
  catalogRequest = null;
  if (scope === loadedScope) {
    render();
    return;
  }
  const request = new AbortController();
  catalogRequest = request;
  qs("exam-list").innerHTML = '<div class="skeleton-card"></div><div class="skeleton-card"></div>';
  qs("result-count").textContent = "";
  try {
    const rows = [];
    const grades = activeGrade ? [activeGrade] : Object.keys(taxonomy.grades);
    const keys = subject ? grades.map(key => `${key}-${subject}`) : grades;
    for (let i = 0; i < keys.length; i += 2) {
      const batch = await Promise.all(keys.slice(i, i + 2).map(key => StudyData.catalog(key, request.signal)));
      batch.forEach(chunk => rows.push(...chunk));
    }
    if (request.signal.aborted) return;
    allExams = rows.map(e => ({
      id: e[0], grade: e[1], subjectSlug: e[2], examType: e[3], year: e[4],
      code: e[5], title: e[6], duration: e[7], questionCount: e[8], answerSource: e[9], file: e[10]
    }));
    loadedScope = scope;
    catalogRequest = null;
    render();
  } catch {
    if (request.signal.aborted) return;
    catalogRequest = null;
    loadedScope = null;
    qs("exam-list").innerHTML = '<div class="empty-state">Không tải được danh mục. <button type="button" class="btn secondary" id="retry-catalog">Thử lại</button></div>';
    qs("retry-catalog").addEventListener("click", loadCatalog);
  }
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  activeGroup = params.get("group") || "";
  taxonomy = await StudyData.taxonomy();

  fillSelect("f-grade", taxonomy.grades);
  const examTypeOptions = activeGroup === "ngoai-ngu"
    ? Object.fromEntries(LANGUAGE_EXAM_TYPES.map(slug => [slug, taxonomy.examTypes[slug]]))
    : taxonomy.examTypes;

  fillSelect("f-subject", taxonomy.subjects);
  fillSelect("f-type", examTypeOptions);

  // Đọc filter từ URL (?grade=l12&type=totnghiep&subject=toan&q=...)
  if (params.get("grade")) qs("f-grade").value = params.get("grade");
  if (params.get("subject")) qs("f-subject").value = params.get("subject");
  if (params.get("type")) qs("f-type").value = params.get("type");
  if (params.get("answer")) qs("f-answer").value = params.get("answer");
  if (params.get("q")) qs("f-keyword").value = params.get("q");
  if (params.get("year") && qs("f-year")) qs("f-year").value = params.get("year");

  ["f-grade", "f-subject", "f-type"].forEach(id => qs(id).addEventListener("change", () => {
    page = 0;
    if (id !== "f-type") resetTopics();
    loadCatalog();
  }));
  resetTopics();
  qs("f-topic")?.addEventListener("focus", loadTopics);
  ["f-year", "f-answer", "f-sort", "f-topic"].forEach(id => {
    const el = qs(id);
    if (el) el.addEventListener("change", () => { page = 0; render(); });
  });
  qs("f-keyword").addEventListener("input", () => {
    clearTimeout(keywordTimer);
    keywordTimer = setTimeout(() => { page = 0; render(); }, 160);
  });

  await loadCatalog();
}

function fillSelect(id, dict) {
  const sel = qs(id);
  Object.entries(dict).forEach(([slug, label]) => {
    const opt = document.createElement("option");
    opt.value = slug;
    opt.textContent = label;
    sel.appendChild(opt);
  });
}

// Sinh màu ổn định cho từng môn học từ chuỗi slug (không cần khai báo tay khi thêm môn mới)
function subjectColor(slug) {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) hash = slug.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;
  return { color: `hsl(${hue}, 58%, 36%)`, tint: `hsl(${hue}, 70%, 95%)` };
}

function render() {
  if (catalogRequest || loadedScope === null) return;
  const grade = qs("f-grade").value;
  const subject = qs("f-subject").value;
  const type = qs("f-type").value;
  const answer = qs("f-answer") ? qs("f-answer").value : "";
  const keyword = searchText(qs("f-keyword").value.trim());
  const year = qs("f-year")?.value;
  const topicMatches = catalogTopics.get(qs("f-topic")?.value);
  const sort = qs("f-sort").value;
  const ignoreGrade = activeGroup === "ngoai-ngu" || LANGUAGE_EXAM_TYPES.includes(type);

  const ANSWER_PRIORITY = { official: 0, source: 1, ai: 2, partial: 3, missing: 4 };
  const getRank = src => ANSWER_PRIORITY[src] !== undefined ? ANSWER_PRIORITY[src] : 9;

  let filtered = allExams.filter(e => {
    if (activeGroup === "ngoai-ngu" && !LANGUAGE_EXAM_TYPES.includes(e.examType)) return false;
    if (grade && !ignoreGrade && (e.grade || "unclassified") !== grade) return false;
    if (subject && e.subjectSlug !== subject) return false;
    if (type && e.examType !== type) return false;
    if (year && String(e.year) !== year) return false;
    if (topicMatches && !topicMatches.has(e.id)) return false;
    if (answer) {
      if (answer === "official" && e.answerSource !== "official") return false;
      if (answer === "ai" && e.answerSource !== "ai") return false;
      if (answer === "source" && e.answerSource !== "source") return false;
      if (answer === "has_answer" && !["official", "source", "ai"].includes(e.answerSource)) return false;
      if (answer === "missing" && !["missing", "partial"].includes(e.answerSource)) return false;
    }
    if (keyword && !searchText(`${e.title} ${e.code || ""}`).includes(keyword)) return false;
    return true;
  });

  if (sort === "name") {
    filtered = [...filtered].sort((a, b) => getRank(a.answerSource) - getRank(b.answerSource) || a.title.localeCompare(b.title, "vi"));
  } else if (sort === "oldest") {
    filtered = [...filtered].sort((a, b) => getRank(a.answerSource) - getRank(b.answerSource) || a.year - b.year);
  } else if (sort === "newest") {
    filtered = [...filtered].sort((a, b) => b.year - a.year);
  } else {
    // priority: official -> ai -> partial -> missing, then newest year
    filtered = [...filtered].sort((a, b) => getRank(a.answerSource) - getRank(b.answerSource) || b.year - a.year);
  }

  qs("result-count").textContent = `Tìm thấy ${filtered.length} đề thi`;

  const listEl = qs("exam-list");
  listEl.innerHTML = "";

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Không có đề thi nào khớp bộ lọc.<br>Thử bỏ bớt điều kiện lọc ở trên.<br><button class="btn secondary" id="reset-filters" style="margin-top:12px;">Xóa bộ lọc</button></div>`;
    qs("reset-filters").addEventListener("click", () => {
      ["f-grade", "f-subject", "f-type", "f-answer", "f-year"].forEach(id => {
        if (qs(id)) qs(id).value = "";
      });
      qs("f-keyword").value = "";
      resetTopics();
      page = 0;
      loadCatalog();
    });
    return;
  }

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  page = Math.min(page, totalPages - 1);
  const visible = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const fragment = document.createDocumentFragment();
  visible.forEach(e => {
    const gradeLabel = LANGUAGE_EXAM_TYPES.includes(e.examType)
      ? "Mọi lớp"
      : (taxonomy.grades[e.grade] || e.grade || "Chưa rõ lớp");
    const subjectLabel = taxonomy.subjects[e.subjectSlug] || e.subjectSlug;
    const typeLabel = taxonomy.examTypes[e.examType] || e.examType;
    const { color, tint } = subjectColor(e.subjectSlug);

    const item = document.createElement("div");
    item.className = "exam-item";
    item.style.setProperty("--subject-color", color);
    item.style.setProperty("--subject-color-tint", tint);
    const answerBadge = e.answerSource === "official"
      ? `<span class="answer-badge official">✓ Đáp án chuẩn</span>`
      : e.answerSource === "source"
        ? '<span class="answer-badge">Có đáp án từ nguồn</span>'
      : e.answerSource === "partial"
        ? `<span class="answer-badge partial">Đáp án chuẩn một phần</span>`
      : e.answerSource === "missing"
        ? `<span class="answer-badge missing">Chưa có đáp án</span>`
        : `<span class="answer-badge ai">⚠ Đáp án AI - chưa kiểm chứng</span>`;
    item.innerHTML = `
      <div>
        <div class="exam-title"></div>
        <div class="meta">
          <span class="subject-tag">${subjectLabel}</span>
          <span class="sep">·</span>${gradeLabel}
          <span class="sep">·</span>${typeLabel}
          <span class="sep">·</span>${e.year ? "Năm " + e.year : "Chưa rõ năm"}
          <span class="sep">·</span><span class="mono">${e.questionCount} câu${e.duration ? " · " + Number(e.duration.toFixed(2)) + " phút" : ""}</span>
          <span class="sep">·</span>${answerBadge}
        </div>
      </div>
      <a class="btn" href="thi.html?id=${encodeURIComponent(e.id)}${e.file ? "&amp;file=" + encodeURIComponent(e.file) : ""}">Bắt đầu thi</a>
    `;
    item.querySelector(".exam-title").textContent = e.title;
    if (e.code) item.querySelector(".exam-title").append(` · ${e.code}`);
    fragment.appendChild(item);
  });
  listEl.appendChild(fragment);

  if (totalPages > 1) {
    const navigation = document.createElement("div");
    navigation.className = "load-more";
    for (const [offset, label] of [[-1, "Trang trước"], [1, "Trang sau"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn secondary";
      button.textContent = label;
      button.disabled = page + offset < 0 || page + offset >= totalPages;
      button.addEventListener("click", () => {
        page += offset;
        render();
        qs("result-count").scrollIntoView({ block: "start" });
      });
      navigation.append(button);
    }
    listEl.appendChild(navigation);
    qs("result-count").textContent += ` · Trang ${page + 1}/${totalPages}`;
  }
}

init().catch(() => {
  qs("exam-list").textContent = "Không tải được danh mục. Vui lòng tải lại trang.";
});
