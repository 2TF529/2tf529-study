// exam.js - logic giao diện làm bài thi
// Cấu trúc đề thi (xem README.md để biết chi tiết cách thêm đề mới):
// { id, title, subject, duration, passages: {passageId: "html nội dung đoạn văn"},
//   questions: [{ id, type: "single"|"true_false"|"short_answer", content, passageId?,
//                 options?, statements?, answer }] }

let taxonomy = null;
let examMeta = null;
let examData = null;
let isPractice = false;
let currentIndex = 0;
let answers = Object.create(null);
let flagged = new Set();
let timeLeft = 0;
let timerInterval = null;
let submitted = false;
let deadline = 0;
let draftKey;
let questionIds;
let attemptId, attemptOwner, startedAt;
const LANGUAGE_EXAM_TYPES = ["ielts", "toeic", "hsk", "topik", "jlpt", "vstep", "aptis"];

// typesetMath — Dùng KaTeX (nhanh hơn MathJax 10x, chỉ ~150KB)
function typesetMath(container) {
  var el = container || document.body;
  if (window.renderMathInElement) {
    // KaTeX auto-render: xử lý tất cả $...$ và \(...\) và \[...\] trong element
    renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$',  right: '$',  display: false },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false,        // Không crash nếu công thức sai cú pháp
      errorColor: '#cc0000',      // Tô màu đỏ nếu lỗi
      strict: false,
      trust: false,
      output: 'html'             // HTML nhanh hơn mathml
    });
  } else if (typeof window.loadKaTeX === 'function') {
    // KaTeX chưa load — gọi lazy loader rồi render
    window.loadKaTeX().then(function() {
      if (window.renderMathInElement) typesetMath(el);
    });
  }
}


function isOfficialAnswer() {
  return getAnswerAvailability() === "official";
}

function isMissingAnswer() {
  return getAnswerAvailability() === "missing";
}

function isPartialAnswer() {
  return getAnswerAvailability() === "partial";
}

// Runtime Answer Obfuscation & Memory Protection
const _K = 0x5a;
function _encode(val) {
  if (val === null || val === undefined) return null;
  return btoa(unescape(encodeURIComponent(JSON.stringify(val)))).split('').map(c => String.fromCharCode(c.charCodeAt(0) ^ _K)).join('');
}
function _decode(val) {
  if (val === null || val === undefined) return null;
  try {
    const raw = val.split('').map(c => String.fromCharCode(c.charCodeAt(0) ^ _K)).join('');
    return JSON.parse(decodeURIComponent(escape(atob(raw))));
  } catch (e) {
    return val;
  }
}

function hasQuestionAnswer(q) {
  const ans = q.answer !== undefined ? q.answer : _decode(q._secAns);
  if (q.type === "true_false") return Array.isArray(ans) && ans.length > 0 &&
    ans.length === q.statements?.length && ans.every(value => value === "D" || value === "S");
  if (q.type === "single") {
    const labels = (q.options || []).map(option => option.trim().charAt(0));
    return labels.includes(ans) && new Set(labels).size === labels.length;
  }
  return ans !== undefined && ans !== null && String(ans).trim() !== "";
}


function renderAnswerNotice() {}

const QUESTION_TAGS = new Set("A ABBR B BLOCKQUOTE BR CAPTION CODE COL COLGROUP DD DEL DIV DL DT EM FIGCAPTION FIGURE H1 H2 H3 H4 H5 H6 HR I IMG INS KBD LI MARK OL P PRE Q S SMALL SPAN STRONG SUB SUP TABLE TBODY TD TFOOT TH THEAD TR U UL".split(" "));
const QUESTION_ATTRIBUTES = new Set("alt title colspan rowspan width height start dir lang".split(" "));

// jsDelivr rejects this repository above 50 MB. Pin the audited assets snapshot.
function examImageSource(src) {
  const cdn = "https://cdn.jsdelivr.net/gh/2TF529/2tf529-assets@main/";
  const r2 = "https://pub-47d6bd29d854f68a5a2e6e53e966f2.r2.dev/";
  const hsa = "l12/tong-hop/hsa/assets/";
  const url = new URL(src, document.baseURI);
  if (url.href.startsWith(cdn + hsa) || url.href.startsWith(r2 + hsa)) {
    return "/assets/hsa/" + url.href.split(hsa)[1];
  }
  if (url.href.startsWith(cdn)) {
    return "https://raw.githubusercontent.com/2TF529/2tf529-assets/8f102808a74e55234fbfa975d868a078bb857b91/" + url.href.slice(cdn.length);
  }
  return src;
}

function questionMarkup(value) {
  const template = document.createElement("template");
  template.innerHTML = String(value ?? "");
  for (const element of template.content.querySelectorAll("*")) {
    if (!QUESTION_TAGS.has(element.tagName)) {
      if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "TEMPLATE", "SVG", "MATH"].includes(element.tagName.toUpperCase())) {
        element.remove();
      } else {
        element.replaceWith(...element.childNodes);
      }
      continue;
    }
    for (const { name, value } of [...element.attributes]) {
      if (QUESTION_ATTRIBUTES.has(name)) continue;
      if (name === "class" && value.split(/\s+/).every(token => ["question-figure", "table-responsive"].includes(token))) continue;
      if ((name === "src" && element.tagName === "IMG") || (name === "href" && element.tagName === "A")) {
        try {
          const url = new URL(value, document.baseURI);
          const secureUrl = url.protocol === "https:" || (url.protocol === "http:" && url.origin === location.origin);
          if (!url.username && !url.password && secureUrl) continue;
        } catch { /* Remove invalid URLs. */ }
      }
      element.removeAttribute(name);
    }
    if (element.tagName === "IMG") {
      const original = element.getAttribute("src");
      const source = original && examImageSource(original);
      if (source && source !== original) element.setAttribute("src", source);
      element.loading = "lazy";
      element.decoding = "async";
      element.addEventListener("error", function onLoadError() {
        if (original && element.getAttribute("src") !== original) {
          element.setAttribute("src", original);
          return;
        }
        element.removeEventListener("error", onLoadError);
        const note = document.createElement("span");
        note.textContent = element.alt ? `Ảnh chưa tải được (${element.alt}).` : "Ảnh chưa tải được.";
        element.replaceWith(note);
      });
    }
  }
  return template.content;
}

function restoreDraft() {
  const examId = examMeta?.id || examData.id;
  attemptOwner = window.supabase?.getUser()?.id || null;
  const legacyKey = `2tf529:exam-draft:${examId}`;
  draftKey = attemptOwner ? `2tf529:owned-draft:${attemptOwner}:${examId}` : legacyKey;
  attemptId = crypto.randomUUID();
  startedAt = Date.now();
  questionIds = JSON.stringify(examData.questions.map(q => q.id));
  const duration = Number(examData.duration ?? examMeta?.duration);
  deadline = examData.source && !examData.durationSeconds && !isPractice
    ? null
    : Date.now() + (Number.isFinite(duration) && duration > 0 ? duration : 60) * 60000;
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey));
    if (draft?.questionIds === questionIds && (Number.isFinite(draft.deadline) || draft.deadline === null)) {
      deadline = draft.deadline;
      if (/^[0-9a-f-]{36}$/i.test(draft.attemptId || '')) attemptId = draft.attemptId;
      if (Number.isFinite(draft.startedAt) && draft.startedAt > 0 && draft.startedAt <= Date.now()) startedAt = draft.startedAt;
      answers = Object.assign(Object.create(null), draft.answers);
      flagged = new Set(draft.flagged);
      currentIndex = Math.max(0, Math.min(examData.questions.length - 1, draft.currentIndex | 0));
    }
  } catch { /* A missing or invalid draft does not prevent a new attempt. */ }
  saveDraft();
}

function saveDraft() {
  if (submitted) return;
  try {
    localStorage.setItem(draftKey, JSON.stringify({
      attemptId, startedAt, questionIds, deadline, answers, flagged: [...flagged], currentIndex,
      item: isPractice ? null : { id: examData.id, file: examData.file, title: examData.title }
    }));
  } catch { /* The attempt remains usable when storage is unavailable. */ }
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  isPractice = params.get("practice") === "1";

  try {
    await window.supabase?.initSupabase();
    taxonomy = await StudyData.taxonomy();

    let gradeLabel, subjectLabel, typeLabel;

    if (isPractice) {
      const raw = sessionStorage.getItem("practiceExam");
      if (!raw) {
        document.getElementById("exam-loading").innerHTML =
          '<p>Không tìm thấy phiên ôn tập. Quay lại <a href="on-tap.html">trang Ôn theo dạng + chương</a> để bắt đầu.</p>';
        return;
      }
      examData = JSON.parse(raw);
      if ((examData.ownerId || null) !== (window.supabase?.getUser()?.id || null)) {
        document.getElementById("exam-loading").textContent = "Phiên ôn tập thuộc một tài khoản khác. Hãy mở phiên mới ở trang Ôn theo dạng.";
        return;
      }
      examMeta = { grade: examData.grade, subjectSlug: examData.subjectSlug, examType: "ontap", id: examData.id };
      gradeLabel = LANGUAGE_EXAM_TYPES.includes(examMeta.examType)
        ? "Mọi lớp"
        : (taxonomy.grades[examMeta.grade] || examMeta.grade);
      subjectLabel = taxonomy.subjects[examMeta.subjectSlug] || examMeta.subjectSlug;
      typeLabel = "Ôn theo dạng + chương";
    } else {
      const examId = params.get("id");
      if (!examId) {
        document.getElementById("exam-loading").innerHTML = "<p>Thiếu mã đề thi (id).</p>";
        return;
      }

      // History stores only the ID. Reading drills are outside the general catalog.
      const drill = /^nnn-(jlpt|topik|hsk)-doc-mau-01$/.exec(examId)?.[1];
      const subject = {jlpt: "tieng-nhat", topik: "tieng-han", hsk: "tieng-trung"}[drill];
      const file = drill ? "data/l12/" + subject + "/" + drill + "/" + examId + ".json" : params.get("file");
      examData = await StudyData.exam(examId, file);
      if (!examData) {
        document.getElementById("exam-loading").innerHTML = "<p>Không tìm thấy đề thi này trong hệ thống.</p>";
        return;
      }
      examMeta = examData;
      gradeLabel = taxonomy.grades[examData.grade] || examData.grade || "Chưa rõ lớp";
      subjectLabel = taxonomy.subjects[examData.subjectSlug || examMeta.subjectSlug] || examData.subjectSlug || examMeta.subjectSlug;
      typeLabel = taxonomy.examTypes[examData.examType || examMeta.examType] || examData.examType || examMeta.examType;
    }

    // Bảo mật & Mã hóa đáp án trong bộ nhớ Client
    (examData.questions || []).forEach(q => {
      q._secAns = _encode(q.answer);
      delete q.answer;
    });

    document.getElementById("exam-title-header").textContent = examData.title || "Đề thi";
    document.getElementById("exam-type-badge").textContent = `${gradeLabel} · ${typeLabel}`;
    document.getElementById("candidate-subject").textContent = subjectLabel;

    if (!Array.isArray(examData.questions) || !examData.questions.length) {
      throw new Error("Đề thi không có câu hỏi");
    }
    restoreDraft();

    document.getElementById("exam-loading").style.display = "none";
    document.getElementById("exam-body").style.display = "grid";

    buildGrid();
    renderQuestion(currentIndex);
    if (!isPractice) setupLibraryActions();

    document.getElementById("prev-btn").addEventListener("click", () => goTo(currentIndex - 1));
    document.getElementById("next-btn").addEventListener("click", () => goTo(currentIndex + 1));
    document.getElementById("flag-btn").addEventListener("click", toggleFlag);
    document.getElementById("submit-btn").addEventListener("click", confirmSubmit);
    startTimer();

  } catch (err) {
    console.error("Lỗi khởi tạo đề thi:", err);
    document.getElementById("exam-loading").innerHTML = `<p>Lỗi khi tải đề thi: ${escapeHtml(err.message || "Kiểm tra lại file dữ liệu")}.</p>`;
  }
}

function setupLibraryActions() {
  const panel = document.getElementById("exam-library-actions");
  if (!panel) return;
  const item = { id: examData.id, file: examData.file, title: examData.title };
  const favorite = document.getElementById("favorite-exam");
  const pin = document.getElementById("pin-exam");
  const status = document.getElementById("exam-library-status");
  function sync() {
    const state = StudyLearning.read();
    const liked = Object.hasOwn(state.favorites || {}, item.id);
    const pinned = Object.hasOwn(state.pinned || {}, item.id);
    favorite.setAttribute("aria-pressed", String(liked));
    favorite.textContent = liked ? "Bỏ yêu thích" : "Yêu thích";
    pin.setAttribute("aria-pressed", String(pinned));
    pin.textContent = pinned ? "Xóa bản ngoại tuyến" : "Lưu ngoại tuyến";
  }
  favorite.onclick = () => {
    try { StudyLearning.toggleFavorite(item); sync(); status.textContent = ""; }
    catch (error) { status.textContent = error.message; }
  };
  pin.onclick = async () => {
    pin.disabled = true;
    const enable = pin.getAttribute("aria-pressed") !== "true";
    try {
      await StudyLearning.setPinned(item, enable);
      sync();
      status.textContent = enable ? "Đã lưu câu hỏi. Ảnh CDN và công thức cần kết nối khi chưa có trong bộ nhớ đệm." : "Đã xóa bản ngoại tuyến.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      pin.disabled = false;
    }
  };
  sync();
  panel.hidden = false;
}

function tickTimer() {
  if (submitted) return;
  timeLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  updateTimerDisplay();
  if (timeLeft === 0) doSubmit(true);
}

function startTimer() {
  if (deadline === null) {
    document.getElementById("timer").textContent = "Không giới hạn";
    return;
  }
  timerInterval = setInterval(tickTimer, 1000);
  document.addEventListener("visibilitychange", tickTimer);
  tickTimer();
}

function updateTimerDisplay() {
  const m = Math.max(0, Math.floor(timeLeft / 60));
  const s = Math.max(0, timeLeft % 60);
  const timerEl = document.getElementById("timer");
  if (timerEl) {
    timerEl.textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
    timerEl.classList.toggle("urgent", timeLeft <= 300);
  }
}

function isAnswered(q) {
  const a = answers[q.id];
  if (a === undefined || a === null) return false;
  if (q.type === "true_false") return Array.isArray(a) && a.some(v => v !== null && v !== undefined);
  if (typeof a === "string") return a.trim() !== "";
  return true;
}

function buildGrid() {
  const grid = document.getElementById("qgrid");
  grid.innerHTML = "";
  examData.questions.forEach((q, idx) => {
    const btn = document.createElement("button");
    btn.textContent = idx + 1;
    btn.addEventListener("click", () => goTo(idx));
    btn.dataset.idx = idx;
    grid.appendChild(btn);
  });
  refreshGrid();
}

function refreshGrid() {
  const grid = document.getElementById("qgrid");
  let answeredTotal = 0;
  [...grid.children].forEach((btn, idx) => {
    const q = examData.questions[idx];
    const answered = isAnswered(q);
    if (answered) answeredTotal++;
    btn.className = "";
    if (idx === currentIndex) btn.classList.add("current");
    else if (answered) btn.classList.add("answered");
    if (flagged.has(q.id)) btn.classList.add("flagged");
  });
  const total = examData.questions.length;
  document.getElementById("answered-count").textContent = `${answeredTotal}/${total}`;
  document.getElementById("progress-fill").style.width = `${(answeredTotal / total) * 100}%`;
}

function goTo(idx) {
  if (idx < 0 || idx >= examData.questions.length) return;
  renderQuestion(idx);
}

function toggleFlag() {
  const q = examData.questions[currentIndex];
  if (flagged.has(q.id)) flagged.delete(q.id);
  else flagged.add(q.id);
  saveDraft();
  refreshGrid();
  updateFlagBtn();
}

function updateFlagBtn() {
  const q = examData.questions[currentIndex];
  document.getElementById("flag-btn").textContent =
    flagged.has(q.id) ? "Bỏ đánh dấu" : "Đánh dấu câu hỏi";
}

function renderQuestion(idx) {
  currentIndex = idx;
  saveDraft();
  const q = examData.questions[idx];

  document.getElementById("question-number").textContent = `Câu ${idx + 1}/${examData.questions.length}`;
  document.getElementById("question-content").replaceChildren(questionMarkup(q.content));

  // Đoạn văn dùng chung (nếu có)
  const passageSlot = document.getElementById("passage-slot");
  if (q.passageId && examData.passages && examData.passages[q.passageId]) {
    const passage = document.createElement("div");
    passage.className = "passage-box";
    passage.append(questionMarkup(examData.passages[q.passageId]));
    passageSlot.replaceChildren(passage);
  } else {
    passageSlot.innerHTML = "";
  }

  const area = document.getElementById("question-answer-area");
  area.innerHTML = "";

  if (q.type === "single") {
    const wrap = document.createElement("div");
    wrap.className = "options";
    q.options.forEach(opt => {
      const letter = opt.trim().charAt(0); // "A. ..." -> "A"
      const label = document.createElement("label");
      const checked = answers[q.id] === letter ? "checked" : "";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `q${q.id}`;
      radio.value = letter;
      radio.checked = Boolean(checked);
      label.append(radio, " ", questionMarkup(opt));
      radio.addEventListener("change", () => {
        answers[q.id] = letter;
        saveDraft();
        refreshGrid();
      });
      wrap.appendChild(label);
    });
    area.appendChild(wrap);

  } else if (q.type === "true_false") {
    if (!answers[q.id]) answers[q.id] = new Array(q.statements.length).fill(null);
    const table = document.createElement("table");
    table.className = "tf-table";
    table.innerHTML = `<tr><th style="text-align:left;">Mệnh đề</th><th>Đúng</th><th>Sai</th></tr>`;
    q.statements.forEach((stmt, sIdx) => {
      const tr = document.createElement("tr");
      const tdStmt = document.createElement("td");
      tdStmt.style.textAlign = "left";
      tdStmt.append(questionMarkup(stmt));
      tr.appendChild(tdStmt);
      ["D", "S"].forEach(val => {
        const td = document.createElement("td");
        const checked = answers[q.id][sIdx] === val ? "checked" : "";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `q${q.id}s${sIdx}`;
        radio.value = val;
        radio.checked = Boolean(checked);
        td.append(radio);
        radio.addEventListener("change", () => {
          answers[q.id][sIdx] = val;
          saveDraft();
          refreshGrid();
        });
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
    const tableWrap = document.createElement("div");
    tableWrap.className = "table-responsive";
    tableWrap.appendChild(table);
    area.appendChild(tableWrap);

  } else if (q.type === "short_answer") {
    const input = document.createElement(q.responseMode === "long" ? "textarea" : "input");
    if (input.tagName === "INPUT") input.type = "text";
    input.className = q.responseMode === "long" ? "long-answer-input" : "short-answer-input";
    input.placeholder = q.responseMode === "long" ? "Nhập câu trả lời của bạn..." : "Nhập đáp án...";
    if (q.responseMode === "long") input.rows = 9;
    input.value = answers[q.id] || "";
    input.addEventListener("input", () => {
      answers[q.id] = input.value;
      saveDraft();
      refreshGrid();
    });
    area.appendChild(input);
  }

  updateFlagBtn();
  refreshGrid();
  typesetMath(document.querySelector(".question-panel"));
  setupImageZoom();

  document.getElementById("prev-btn").disabled = idx === 0;
  document.getElementById("next-btn").textContent =
    idx === examData.questions.length - 1 ? "Câu cuối" : "Câu tiếp →";
}

// Imported exams sometimes declare a full answer key although only part of it
// has been recovered. Never count an unkeyed question as an incorrect answer.
function getAnswerAvailability() {
  const declared = (examData && examData.answerSource) || (examMeta && examMeta.answerSource) || "ai";
  const questions = (examData && Array.isArray(examData.questions)) ? examData.questions : [];
  const keyedCount = questions.filter(hasQuestionAnswer).length;
  if (declared === "missing" || keyedCount === 0) return "missing";
  if (declared === "partial" || keyedCount < questions.length) return "partial";
  return declared;
}

// Bấm vào hình vẽ/đồ thị trong câu hỏi để phóng to xem cho rõ
function setupImageZoom() {
  document.querySelectorAll(".question-figure img, .passage-box img").forEach(img => {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => openLightbox(img.src, img.alt));
  });
}

function openLightbox(src, alt) {
  let box = document.getElementById("img-lightbox");
  if (!box) {
    box = document.createElement("div");
    box.id = "img-lightbox";
    box.className = "img-lightbox";
    box.innerHTML = `<img id="img-lightbox-img"><span class="lightbox-hint">Bấm vào bất kỳ đâu để đóng</span>`;
    box.addEventListener("click", () => box.classList.remove("open"));
    document.body.appendChild(box);
  }
  document.getElementById("img-lightbox-img").src = src;
  document.getElementById("img-lightbox-img").alt = alt || "";
  box.classList.add("open");
}

function confirmSubmit() {
  const total = examData.questions.length;
  const answeredCount = examData.questions.filter(isAnswered).length;
  const msg = answeredCount < total
    ? `Bạn mới trả lời ${answeredCount}/${total} câu. Bạn có chắc chắn muốn nộp bài?`
    : "Bạn có chắc chắn muốn nộp bài?";
  const missingNote = isPartialAnswer()
    ? "\n\nĐề mới có đáp án một phần: hệ thống chỉ chấm những câu đã có đáp án chuẩn."
    : isMissingAnswer()
    ? "\n\nĐề chưa có đáp án: hệ thống sẽ ghi nhận bài đã hoàn thành nhưng không hiển thị điểm hoặc số câu đúng/sai."
    : "";
  if (confirm(msg + missingNote)) doSubmit(false);
}

function normalize(str) {
  return String(str ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function scoreQuestion(q) {
  const a = answers[q.id];
  const qAns = q.answer !== undefined ? q.answer : _decode(q._secAns);
  if (qAns === undefined || qAns === null) return 0;
  if (q.type === "single") {
    return a === qAns ? 1 : 0;
  }
  if (q.type === "short_answer") {
    return isAnswered(q) && normalize(a) === normalize(qAns) ? 1 : 0;
  }
  if (q.type === "true_false") {
    if (!Array.isArray(a) || !Array.isArray(qAns)) return 0;
    let correct = 0;
    qAns.forEach((ans, i) => { if (a[i] === ans) correct++; });
    return correct / qAns.length;
  }
  return 0;
}

function doSubmit(auto) {
  if (submitted) return;
  submitted = true;
  clearInterval(timerInterval);
  document.removeEventListener("visibilitychange", tickTimer);
  timeLeft = deadline === null ? 0 : Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

  const total = examData.questions.length;
  const missingAnswer = isMissingAnswer();
  const partialAnswer = isPartialAnswer();
  const gradableTotal = examData.questions.filter(hasQuestionAnswer).length;
  let sumScore = 0;
  const details = examData.questions.map((q, idx) => {
    if (missingAnswer || (partialAnswer && !hasQuestionAnswer(q))) {
      return { idx, q, answered: isAnswered(q), score: null, correct: null };
    }
    const questionScore = scoreQuestion(q);
    sumScore += questionScore;
    return { idx, q, answered: isAnswered(q), score: questionScore, correct: questionScore === 1 };
  });

  const scoreOn10 = missingAnswer || !gradableTotal ? null : (sumScore / gradableTotal) * 10;
  const answeredCount = examData.questions.filter(isAnswered).length;

  const completedAt = new Date();
  const entry = {
    attemptId, examId: (examMeta && examMeta.id) || examData.id, title: examData.title,
    grade: (examMeta && examMeta.grade) || examData.grade,
    subjectSlug: (examMeta && examMeta.subjectSlug) || examData.subjectSlug,
    isPractice, score: scoreOn10 === null ? null : Math.round(scoreOn10 * 100) / 100,
    correctCount: scoreOn10 === null ? null : details.filter(d => d.correct).length,
    totalQuestions: total, answeredCount, answerSource: getAnswerAvailability(),
    durationSeconds: Math.max(0, Math.min(2678400, Math.floor((completedAt.getTime() - startedAt) / 1000))),
    date: completedAt.toISOString(),
  };
  function persistResult() {
    let state = 'local';
    if (attemptOwner) {
      if (!window.supabase) throw new Error('Không tải được bộ đồng bộ.');
      state = window.supabase.saveExamResult(entry, attemptOwner);
    } else {
      const history = JSON.parse(localStorage.getItem("examHistory") || "[]");
      if (history.some(item => item.attemptId === attemptId)) {
        localStorage.removeItem(draftKey);
        return state;
      }
      let stats;
      try { stats = JSON.parse(localStorage.getItem("examStats") || "null"); } catch { stats = null; }
      if (!stats || stats.version !== 1) {
        const previousScores = history.filter(item => typeof item.score === "number");
        const previousDays = history.map(item => {
          const d = new Date(item.date);
          return Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        }).filter(Boolean);
        stats = {
          version: 1,
          totalCompleted: history.length,
          scoredCount: previousScores.length,
          scoreSum: previousScores.reduce((sum, item) => sum + item.score, 0),
          activityDates: [...new Set(previousDays)]
        };
      }

      stats.totalCompleted = Math.max(Number(stats.totalCompleted) || 0, history.length) + 1;
      if (typeof entry.score === "number") {
        stats.scoredCount = (Number(stats.scoredCount) || 0) + 1;
        stats.scoreSum = (Number(stats.scoreSum) || 0) + entry.score;
      }
      const activityDate = `${completedAt.getFullYear()}-${String(completedAt.getMonth() + 1).padStart(2, "0")}-${String(completedAt.getDate()).padStart(2, "0")}`;
      stats.activityDates = Array.isArray(stats.activityDates) ? stats.activityDates : [];
      if (!stats.activityDates.includes(activityDate)) stats.activityDates.push(activityDate);

      history.unshift(entry);
      if (history.length > 200) history.length = 200;
      localStorage.setItem("examHistory", JSON.stringify(history));
      localStorage.setItem("examStats", JSON.stringify(stats));
    }
    try {
      localStorage.removeItem(draftKey);
      StudyLearning.record(details.map(d => ({
        examId: d.q.originExamId || examData.id, questionId: d.q.originQuestionId ?? d.q.id,
        score: d.score, answered: d.answered
      })), attemptOwner);
    } catch { /* Learning progress is separate from the persisted result. */ }
    return state;
  }

  let syncState;
  function saveResult() {
    try { syncState = persistResult(); } catch { syncState = 'storage-error'; }
  }
  saveResult();

  function showSyncStatus(container) {
    const line = document.createElement('div');
    line.className = 'result-sub';
    const label = document.createElement('span');
    label.setAttribute('role', 'status');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn secondary';
    retry.textContent = 'Thử lưu lại';
    line.append(label, ' ', retry);
    container.querySelector('h2').after(line);
    const render = () => {
      const status = window.supabase?.resultStatus(attemptId);
      if (syncState === 'pending' && status === 'error') syncState = 'error';
      label.textContent = ({
        local: 'Đã lưu trên thiết bị · Kết quả luyện tập',
        pending: 'Đang chờ đồng bộ · Điểm luyện tập chưa xác minh',
        synced: 'Đã đồng bộ · Điểm luyện tập chưa xác minh',
        held: 'Đã lưu trên thiết bị. Đăng nhập lại tài khoản bắt đầu bài để đồng bộ.',
        error: 'Đồng bộ thất bại. Kết quả vẫn được giữ trên thiết bị.',
        'storage-error': 'Chưa lưu được kết quả. Giữ trang mở và thử lưu lại.',
      })[syncState];
      retry.hidden = !['error', 'storage-error'].includes(syncState);
    };
    retry.onclick = () => {
      if (syncState === 'error') { window.supabase.retrySync(attemptId); syncState = 'pending'; }
      else saveResult();
      render();
    };
    window.addEventListener('study-sync-change', event => {
      if (event.detail?.attemptId !== attemptId && event.detail?.attemptId != null) return;
      if (event.detail?.userId !== attemptOwner || !['pending', 'error', 'held'].includes(syncState)) return;
      if (event.detail.outcome === 'synced') syncState = 'synced';
      else syncState = window.supabase.resultStatus(attemptId) || syncState;
      render();
    });
    render();
  }

  document.getElementById("exam-body").style.display = "none";

  const resultSlot = document.getElementById("result-slot");
  if (scoreOn10 === null) {
    resultSlot.innerHTML = `
      <div class="result-card">
        <h2>${auto ? "Hết giờ - Đã tự động nộp bài" : "Nộp bài thành công!"}</h2>
        <div class="result-sub">Bạn đã hoàn thành và trả lời ${answeredCount}/${total} câu.</div>
        <div class="result-list" id="result-list"></div>
        <div style="margin-top:20px;display:flex;gap:10px;justify-content:center;">
          <a class="btn secondary" href="index.html">Về trang chủ</a>
          <a class="btn" href="${isPractice ? 'on-tap.html' : `explore.html?grade=${encodeURIComponent(examMeta.grade)}&subject=${encodeURIComponent(examMeta.subjectSlug)}`}">${isPractice ? 'Ôn tập tiếp' : 'Thi đề khác cùng môn'}</a>
        </div>
      </div>
    `;

    showSyncStatus(resultSlot);
    const listEl = document.getElementById("result-list");
    details.forEach(d => {
      const div = document.createElement("div");
      div.className = "r-item";
      div.innerHTML = `<span>Câu ${d.idx + 1}</span><span>${d.answered ? "Đã trả lời" : "Chưa trả lời"}</span>`;
      listEl.appendChild(div);
    });
    window.scrollTo(0, 0);
    return;
  }

  const pct = Math.max(0, Math.min(100, scoreOn10 * 10));
  resultSlot.innerHTML = `
    <div class="result-card">
      <h2>${auto ? "Hết giờ - Đã tự động nộp bài" : "Nộp bài thành công!"}</h2>
      <div class="score-ring" style="--pct:${pct}">
        <div class="score-num">${scoreOn10.toFixed(2)}<small>/ 10 điểm</small></div>
      </div>
      <div class="result-sub">Số câu đã trả lời: ${answeredCount}/${total} · Đúng hoàn toàn: ${details.filter(d=>d.correct).length}/${gradableTotal} câu</div>
      <div class="result-list" id="result-list"></div>
      <div style="margin-top:20px;display:flex;gap:10px;justify-content:center;">
        <a class="btn secondary" href="index.html">Về trang chủ</a>
        <a class="btn" href="${isPractice ? 'on-tap.html' : `explore.html?grade=${encodeURIComponent(examMeta.grade)}&subject=${encodeURIComponent(examMeta.subjectSlug)}`}">${isPractice ? 'Ôn tập tiếp' : 'Thi đề khác cùng môn'}</a>
      </div>
    </div>
  `;

  showSyncStatus(resultSlot);
  const listEl = document.getElementById("result-list");
  details.forEach(d => {
    const div = document.createElement("div");
    div.className = "r-item";
    const cls = d.score === null ? "" : (d.score === 1 ? "r-correct" : "r-wrong");
    const pct = d.score === null ? "Chưa có đáp án" : (d.score === 1 ? "Đúng" : (d.score === 0 ? "Sai" : `Đúng ${Math.round(d.score*100)}%`));
    div.innerHTML = `<span>Câu ${d.idx + 1}</span><span class="${cls}">${pct}</span>`;
    listEl.appendChild(div);
    if (d.q.explanation) {
      const review = document.createElement("details");
      const title = document.createElement("summary");
      title.textContent = `Lời giải câu ${d.idx + 1}`;
      review.append(title);
      review.addEventListener("toggle", () => {
        if (review.open && review.childNodes.length === 1) {
          review.append(questionMarkup(d.q.explanation));
          typesetMath(review);
        }
      });
      listEl.appendChild(review);
    }
  });

  window.scrollTo(0, 0);
}

init();
