import {button,bar,node,section,select} from "./ui.js";

const PARTS = [
  ["all","Tất cả (Parts 1–7)"],
  ["1","Part 1 · Mô tả tranh"],
  ["2","Part 2 · Hỏi & Đáp"],
  ["3","Part 3 · Hội thoại ngắn"],
  ["4","Part 4 · Bài nói ngắn"],
  ["5","Part 5 · Hoàn thành câu"],
  ["6","Part 6 · Hoàn thành đoạn văn"],
  ["7","Part 7 · Đọc hiểu"]
];

const STATS_KEY = "2tf529:toeic:part-stats";
const loadStats = () => { try { return JSON.parse(localStorage.getItem(STATS_KEY) || "{}"); } catch { return {}; } };
const saveStats = s => { try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch {} };

export async function mountToeicPractice(ctx){
  const {panel,load,signal,say}=ctx;
  let data;
  try {
    data = await load.get("en-exams", signal);
  } catch (e) {
    panel.replaceChildren(node("p","Chưa tải được bộ câu hỏi TOEIC tự biên soạn: "+e.message));
    return;
  }
  if (signal.aborted) return;

  const disclaimer = node("p", data.disclaimer || "Bài tự luyện do 2TF529 biên soạn, không phải đề thi chính thức ETS và không quy đổi điểm TOEIC.", {class:"nx-muted"});
  const partSel = select(PARTS, "all", "Chọn Part TOEIC");
  const modeSel = select([["practice","Luyện tập (xem giải thích ngay)"],["mock","Thi thử (có đồng hồ)"]], "practice", "Chế độ làm bài");
  const startBtn = button("Bắt đầu phiên", () => startSession(), signal, {class:"nx-primary"});
  const body = section();
  const statsBox = section();

  function renderStats(){
    const stats = loadStats();
    const rows = PARTS.slice(1).map(([p, label]) => {
      const s = stats[p] || {ok:0, total:0};
      const pct = s.total ? Math.round(s.ok / s.total * 100) : 0;
      const row = node("div", null, {class:"nx-toeic-stat"});
      row.append(
        node("span", label),
        node("strong", s.total ? `${s.ok}/${s.total} (${pct}%)` : "Chưa làm")
      );
      return row;
    });
    statsBox.replaceChildren(
      node("h3","Thống kê điểm mạnh / yếu theo Part"),
      node("div", null, {class:"nx-toeic-stats-grid"}),
      bar(button("Xóa thống kê Part", () => { saveStats({}); renderStats(); }, signal))
    );
    statsBox.children[1].append(...rows);
  }

  let timerId = 0;
  signal.addEventListener("abort", () => clearInterval(timerId), {once:true});

  function startSession(){
    clearInterval(timerId);
    const chosen = partSel.value;
    const isMock = modeSel.value === "mock";
    const items = (data.questions || []).filter(q => chosen === "all" || String(q.part) === chosen);
    if (!items.length){
      body.replaceChildren(node("p","Chưa có câu hỏi cho Part này."));
      return;
    }

    const answers = new Map();
    const timerOut = node("output", isMock ? formatTime(items.length * 45) : "Không giới hạn", {class:"nx-toeic-timer"});
    let left = items.length * 45;
    let submitted = false;

    const headerBar = bar(
      node("strong", `Phiên luyện ${items.length} câu · ${chosen==="all"?"Parts 1–7":"Part "+chosen}`),
      node("span","Thời gian: "), timerOut
    );

    const cards = items.map((q, idx) => {
      const card = node("article", null, {class:"nx-toeic-q"});
      card.append(node("span", `Câu ${idx+1} · Part ${q.part} · ${q.skill || ""}`, {class:"nx-eyebrow"}));
      if (q.context) card.append(node("div", q.context, {class:"nx-toeic-context", lang:"en"}));
      if (q.audioText) card.append(bar(button("Nghe đoạn thoại (TTS cục bộ)", () => say(q.audioText), signal)));
      card.append(node("p", q.prompt, {class:"nx-toeic-prompt"}));

      const opts = node("div", null, {class:"nx-toeic-opts"});
      const exp = node("p", "", {class:"nx-toeic-exp", hidden:true, role:"status"});

      q.choices.forEach((choice, ci) => {
        const label = node("label", null, {class:"nx-toeic-opt"});
        const radio = node("input", null, {type:"radio", name:`tq-${idx}`, value:String(ci)});
        radio.addEventListener("change", () => {
          if (submitted) return;
          answers.set(idx, ci);
          if (!isMock) {
            const ok = ci === q.answer;
            exp.hidden = false;
            exp.textContent = (ok ? "✓ Chính xác! " : `✗ Đáp án đúng: ${q.choices[q.answer]}. `) + (q.explanation || "");
            exp.dataset.tone = ok ? "ok" : "warn";
            recordPart(q.part, ok);
            renderStats();
          }
        }, {signal});
        label.append(radio, ` ${String.fromCharCode(65 + ci)}. ${choice}`);
        opts.append(label);
      });

      card.append(opts, exp);
      return {card, exp, q, idx};
    });

    const summary = node("div", null, {class:"nx-box", hidden:true});
    const submit = () => {
      if (submitted) return;
      submitted = true;
      clearInterval(timerId);
      let okCount = 0;
      for (const {exp, q, idx} of cards) {
        const chosenIdx = answers.get(idx);
        const ok = chosenIdx === q.answer;
        if (ok) okCount++;
        if (isMock) recordPart(q.part, ok);
        exp.hidden = false;
        exp.dataset.tone = ok ? "ok" : "warn";
        exp.textContent = (ok ? "✓ Chính xác! " : `✗ Đáp án đúng: ${q.choices[q.answer]}. `) + (q.explanation || "");
      }
      summary.hidden = false;
      summary.replaceChildren(
        node("h3", `Kết quả: đúng ${okCount}/${items.length} câu (${Math.round(okCount / items.length * 100)}%)`),
        node("p", "Không quy đổi sang điểm TOEIC 990 do đây là bộ câu tự biên soạn ngắn.")
      );
      renderStats();
    };

    if (isMock) {
      timerId = setInterval(() => {
        if (signal.aborted || submitted) { clearInterval(timerId); return; }
        left--;
        timerOut.textContent = formatTime(Math.max(0, left));
        if (left <= 0) submit();
      }, 1000);
    }

    body.replaceChildren(
      headerBar,
      ...cards.map(c => c.card),
      bar(button("Nộp bài & xem giải thích", submit, signal, {class:"nx-primary"})),
      summary
    );
  }

  function recordPart(part, ok){
    const stats = loadStats();
    const key = String(part);
    const cur = stats[key] || {ok:0, total:0};
    cur.total++;
    if (ok) cur.ok++;
    stats[key] = cur;
    saveStats(stats);
  }

  function formatTime(sec){
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  }

  panel.replaceChildren(
    node("h3","Luyện TOEIC Listening & Reading (Parts 1–7)"),
    disclaimer,
    section(bar(partSel, modeSel, startBtn)),
    body,
    statsBox
  );
  renderStats();
}
