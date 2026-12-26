// src/lib/calculator/main.js — 2TF529 Scientific Calculator UI + 6-Skin Gallery
import {
  PHYSICAL_CONSTANTS, UNIT_GROUPS,
  binomialPMF, calcStats, complexOps, compoundInterest, convertUnit,
  derivative, evaluate, findRoot, formatNumber, integrate,
  loanPMT, matDet, matMul, solveLinearSystem, solveQuadratic,
  valueTable, vecOps
} from "./engine.mjs";

const SKINS = [
  { id: "classic", name: "Classic", preview: "linear-gradient(135deg,#252930,#16191e)" },
  { id: "vietnam", name: "Việt Nam", preview: "linear-gradient(135deg,#a4161a 55%,#eab308)" },
  { id: "gom-lam", name: "Gốm Lam", preview: "linear-gradient(135deg,#f8f5ec 55%,#1e40af)" },
  { id: "anh-dao", name: "Anh Đào", preview: "linear-gradient(135deg,#fdf6f0 55%,#d96b88)" },
  { id: "trong-suot", name: "Trong suốt", preview: "linear-gradient(135deg,#e2e8f0 50%,#94a3b8)" },
  { id: "midnight", name: "Midnight", preview: "linear-gradient(135deg,#0f172a 55%,#06b6d4)" }
];

const SKIN_KEY = "2tf529:calc-skin";
const HIST_KEY = "2tf529:calc-history";

const root = document.getElementById("calc-app");
if (!root) throw new Error("Missing #calc-app");

// Non-breaking internal bridge for MathSpace or other Labs tools
window.TF259Calc = { evaluate, derivative, integrate, findRoot, formatNumber };

let expr = "";
let ans = 0;
let angleMode = "DEG";
let displayMode = "dec"; // dec | frac | sci
let memory = { M: 0, A: 0, B: 0, C: 0, X: 0, Y: 0 };
let history = [];
try { history = JSON.parse(localStorage.getItem(HIST_KEY) || "[]"); } catch {}

const device = root.querySelector("#calc-device");
const lcdExpr = root.querySelector("#calc-lcd-expr");
const lcdOut = root.querySelector("#calc-lcd-out");
const lcdAngle = root.querySelector("#calc-lcd-angle");
const lcdFmt = root.querySelector("#calc-lcd-fmt");
const lcdMem = root.querySelector("#calc-lcd-mem");
const histList = root.querySelector("#calc-history");
const skinGrid = root.querySelector("#calc-skin-grid");
const modeBody = root.querySelector("#calc-mode-body");

function updateLCD(outText) {
  lcdExpr.textContent = expr || "0";
  if (outText !== undefined) lcdOut.textContent = outText;
  lcdAngle.textContent = angleMode;
  lcdFmt.textContent = displayMode === "frac" ? "FRAC" : displayMode === "sci" ? "SCI" : "DEC";
  lcdMem.textContent = memory.M ? "M" : "";
}

function saveHistory() {
  try { localStorage.setItem(HIST_KEY, JSON.stringify(history.slice(0, 40))); } catch {}
}

function renderHistory() {
  if (!history.length) {
    histList.textContent = "Chưa có phép tính nào.";
    return;
  }
  histList.replaceChildren(...history.slice(0, 20).map(h => {
    const b = document.createElement("button");
    b.type = "button";
    const s1 = document.createElement("span"); s1.textContent = h.expr;
    const s2 = document.createElement("strong"); s2.textContent = "= " + h.formatted;
    b.append(s1, s2);
    b.addEventListener("click", () => { expr = h.expr; updateLCD(h.formatted); });
    return b;
  }));
}

function runEval() {
  if (!expr.trim()) return;
  try {
    const val = evaluate(expr, { angleMode, ans, memory });
    ans = val;
    const formatted = formatNumber(val, displayMode);
    updateLCD(formatted);
    history.unshift({ expr, val, formatted });
    history = history.slice(0, 40);
    saveHistory();
    renderHistory();
  } catch (err) {
    updateLCD(err.message);
  }
}

function insertToken(tok) {
  expr += tok;
  updateLCD();
}

function pressKey(action, val) {
  if (action === "ins") insertToken(val);
  else if (action === "ac") { expr = ""; updateLCD("0"); }
  else if (action === "del") { expr = expr.slice(0, -1); updateLCD(); }
  else if (action === "eq") runEval();
  else if (action === "angle") { angleMode = angleMode === "DEG" ? "RAD" : "DEG"; updateLCD(); }
  else if (action === "sd") {
    displayMode = displayMode === "dec" ? "frac" : displayMode === "frac" ? "sci" : "dec";
    updateLCD(formatNumber(ans, displayMode));
  }
  else if (action === "mplus") { memory.M += ans; updateLCD(); }
  else if (action === "mr") { insertToken("M"); }
  else if (action === "mc") { memory.M = 0; updateLCD(); }
}

// Build Keypad (25 + 15 = 40 keys in consistent 5-column grid)
const KEYS = [
  ["angle", "D/R", "DEG/RAD"], ["sd", "S↔D", "Phân số/Thập phân"], ["ins", "pi", "π"], ["ins", "e", "e"], ["ac", "AC", "Xóa hết", "is-ac"],
  ["ins", "sin(", "sin"], ["ins", "cos(", "cos"], ["ins", "tan(", "tan"], ["ins", "ln(", "ln"], ["ins", "log(", "log"],
  ["ins", "sqrt(", "√"], ["ins", "^2", "x²"], ["ins", "^", "x^y"], ["ins", "!", "n!"], ["ins", "Ans", "Ans"],
  ["ins", "(", "("], ["ins", ")", ")"], ["ins", "nCr(", "nCr"], ["ins", "nPr(", "nPr"], ["del", "DEL", "Xóa", "is-ac"],
  ["ins", "7", "7", "is-num"], ["ins", "8", "8", "is-num"], ["ins", "9", "9", "is-num"], ["ins", "÷", "÷"], ["ins", "×", "×"],
  ["ins", "4", "4", "is-num"], ["ins", "5", "5", "is-num"], ["ins", "6", "6", "is-num"], ["ins", "+", "+"], ["ins", "-", "−"],
  ["ins", "1", "1", "is-num"], ["ins", "2", "2", "is-num"], ["ins", "3", "3", "is-num"], ["mplus", "M+", "M+"], ["mr", "MR", "MR"],
  ["ins", "0", "0", "is-num"], ["ins", ".", ".", "is-num"], ["ins", "%", "%"], ["ins", "x", "x"], ["eq", "=", "=", "is-eq"]
];

const keypad = root.querySelector("#calc-keys");
keypad.replaceChildren(...KEYS.map(([act, val, label, cls]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "calc-key" + (cls ? " " + cls : "");
  b.textContent = label;
  b.addEventListener("click", () => pressKey(act, val));
  return b;
}));

// Keyboard support (when focus isn't inside another input/textarea)
window.addEventListener("keydown", e => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  if (e.key === "Enter") { e.preventDefault(); runEval(); }
  else if (e.key === "Backspace") { e.preventDefault(); pressKey("del"); }
  else if (e.key === "Escape") { pressKey("ac"); }
  else if (/^[0-9+\-*/().^!%,]$/.test(e.key)) { insertToken(e.key); }
});

// ===== 6 Original Hardware Skins Gallery =====
function applySkin(id) {
  const valid = SKINS.some(s => s.id === id) ? id : "classic";
  device.dataset.skin = valid;
  try { localStorage.setItem(SKIN_KEY, valid); } catch {}
  skinGrid.querySelectorAll(".calc-skin-chip").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.skin === valid));
  });
}

skinGrid.replaceChildren(...SKINS.map(s => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "calc-skin-chip";
  b.dataset.skin = s.id;
  const swatch = document.createElement("span");
  swatch.className = "calc-skin-preview";
  swatch.style.background = s.preview;
  const lbl = document.createElement("span");
  lbl.textContent = s.name;
  b.append(swatch, lbl);
  b.addEventListener("click", () => applySkin(s.id));
  return b;
}));
applySkin(localStorage.getItem(SKIN_KEY) || "classic");

// ===== Advanced Modes Panel =====
const MODES = {
  solve() {
    modeBody.innerHTML = `
      <div class="calc-form-row"><strong>PT bậc 2 (ax²+bx+c=0):</strong>
        <input id="q-a" type="number" value="1" step="any" style="width:70px" aria-label="a">
        <input id="q-b" type="number" value="-3" step="any" style="width:70px" aria-label="b">
        <input id="q-c" type="number" value="2" step="any" style="width:70px" aria-label="c">
        <button type="button" class="btn" id="q-run">Giải</button>
      </div>
      <div class="calc-form-row"><strong>Hệ 2 ẩn:</strong>
        <input id="s-a1" type="number" value="2" style="width:55px">x +
        <input id="s-b1" type="number" value="1" style="width:55px">y =
        <input id="s-c1" type="number" value="5" style="width:55px"> ;
        <input id="s-a2" type="number" value="1" style="width:55px">x +
        <input id="s-b2" type="number" value="-1" style="width:55px">y =
        <input id="s-c2" type="number" value="1" style="width:55px">
        <button type="button" class="btn secondary" id="s-run">Giải hệ</button>
      </div>
      <div class="calc-out-box" id="solve-out">Chọn phép giải để xem kết quả.</div>`;
    modeBody.querySelector("#q-run").onclick = () => {
      const a = +modeBody.querySelector("#q-a").value, b = +modeBody.querySelector("#q-b").value, c = +modeBody.querySelector("#q-c").value;
      const res = solveQuadratic(a, b, c);
      modeBody.querySelector("#solve-out").textContent = res.roots.length ? `Nghiệm (${res.kind}): ${res.roots.join(" ; ")}` : "Vô nghiệm / suy biến.";
    };
    modeBody.querySelector("#s-run").onclick = () => {
      try {
        const A = [[+modeBody.querySelector("#s-a1").value, +modeBody.querySelector("#s-b1").value], [+modeBody.querySelector("#s-a2").value, +modeBody.querySelector("#s-b2").value]];
        const B = [+modeBody.querySelector("#s-c1").value, +modeBody.querySelector("#s-c2").value];
        const [x, y] = solveLinearSystem(A, B);
        modeBody.querySelector("#solve-out").textContent = `x = ${formatNumber(x)} , y = ${formatNumber(y)}`;
      } catch (e) { modeBody.querySelector("#solve-out").textContent = e.message; }
    };
  },
  calculus() {
    modeBody.innerHTML = `
      <div class="calc-form-row">f(x) = <input id="c-expr" value="x^2 - 2" style="flex:1;min-width:140px"></div>
      <div class="calc-form-row">
        x₀/a: <input id="c-a" type="number" value="0" step="any" style="width:70px">
        b: <input id="c-b" type="number" value="2" step="any" style="width:70px">
        step: <input id="c-s" type="number" value="0.5" step="any" style="width:70px">
      </div>
      <div class="calc-form-row">
        <button type="button" class="btn" id="c-der">Đạo hàm f'(x₀)</button>
        <button type="button" class="btn secondary" id="c-int">Tích phân [a,b]</button>
        <button type="button" class="btn secondary" id="c-root">Tìm nghiệm gần x₀</button>
        <button type="button" class="btn secondary" id="c-tbl">Bảng giá trị</button>
      </div>
      <div class="calc-out-box" id="c-out">Nhập f(x) và chọn phép toán.</div>`;
    const out = modeBody.querySelector("#c-out");
    const get = () => ({ f: modeBody.querySelector("#c-expr").value, a: +modeBody.querySelector("#c-a").value, b: +modeBody.querySelector("#c-b").value, s: +modeBody.querySelector("#c-s").value });
    modeBody.querySelector("#c-der").onclick = () => { try { const g = get(); out.textContent = `f'(${g.a}) ≈ ${formatNumber(derivative(g.f, g.a, angleMode))}`; } catch (e) { out.textContent = e.message; } };
    modeBody.querySelector("#c-int").onclick = () => { try { const g = get(); out.textContent = `∫[${g.a},${g.b}] f(x)dx ≈ ${formatNumber(integrate(g.f, g.a, g.b, 200, angleMode))}`; } catch (e) { out.textContent = e.message; } };
    modeBody.querySelector("#c-root").onclick = () => { try { const g = get(); out.textContent = `Nghiệm ≈ ${formatNumber(findRoot(g.f, g.a, angleMode))}`; } catch (e) { out.textContent = e.message; } };
    modeBody.querySelector("#c-tbl").onclick = () => {
      try {
        const g = get();
        out.textContent = valueTable(g.f, g.a, g.b, g.s, angleMode).map(r => `x=${r.x} → ${r.error ? r.error : formatNumber(r.y)}`).join("\n");
      } catch (e) { out.textContent = e.message; }
    };
  },
  matrix() {
    modeBody.innerHTML = `
      <div class="calc-form-row">Ma trận A (2×2): <input id="m-a" value="1,2;3,4" style="width:130px"> B: <input id="m-b" value="5,6;7,8" style="width:130px">
        <button type="button" class="btn" id="m-det">det(A)</button>
        <button type="button" class="btn secondary" id="m-mul">A × B</button>
      </div>
      <div class="calc-form-row">Vector u: <input id="v-u" value="1,2,3" style="width:100px"> v: <input id="v-v" value="4,5,6" style="width:100px">
        <button type="button" class="btn secondary" id="v-run">Tính Vector</button>
      </div>
      <div class="calc-form-row">Số phức (a+bi op c+di):
        <input id="z-a" value="2,3" style="width:72px">
        <select id="z-op"><option>+</option><option>-</option><option>*</option><option>/</option></select>
        <input id="z-b" value="1,-4" style="width:72px">
        <button type="button" class="btn secondary" id="z-run">Tính</button>
      </div>
      <div class="calc-out-box" id="m-out">Hỗ trợ Ma trận 2×2, Vector 2D/3D và Số phức.</div>`;
    const parseMat = s => s.split(";").map(r => r.split(",").map(Number));
    const parseVec = s => s.split(",").map(Number);
    const out = modeBody.querySelector("#m-out");
    modeBody.querySelector("#m-det").onclick = () => { try { out.textContent = `det(A) = ${formatNumber(matDet(parseMat(modeBody.querySelector("#m-a").value)))}`; } catch (e) { out.textContent = e.message; } };
    modeBody.querySelector("#m-mul").onclick = () => { try { const r = matMul(parseMat(modeBody.querySelector("#m-a").value), parseMat(modeBody.querySelector("#m-b").value)); out.textContent = r.map(row => "[ " + row.map(v => formatNumber(v)).join("  ") + " ]").join("\n"); } catch (e) { out.textContent = e.message; } };
    modeBody.querySelector("#v-run").onclick = () => { try { const r = vecOps(parseVec(modeBody.querySelector("#v-u").value), parseVec(modeBody.querySelector("#v-v").value)); out.textContent = `u·v = ${formatNumber(r.dot)}\n|u| = ${formatNumber(r.magU)}, |v| = ${formatNumber(r.magV)}\ngóc ≈ ${r.angleDeg !== null ? formatNumber(r.angleDeg) + "°" : "—"}${r.cross ? `\nu×v = (${r.cross.map(x => formatNumber(x)).join(", ")})` : ""}`; } catch (e) { out.textContent = e.message; } };
    modeBody.querySelector("#z-run").onclick = () => { try { const [re, im] = complexOps(parseVec(modeBody.querySelector("#z-a").value), parseVec(modeBody.querySelector("#z-b").value), modeBody.querySelector("#z-op").value); out.textContent = `${formatNumber(re)} ${im >= 0 ? "+" : "-"} ${formatNumber(Math.abs(im))}i`; } catch (e) { out.textContent = e.message; } };
  },
  stats() {
    modeBody.innerHTML = `
      <div class="calc-form-row">Dữ liệu: <input id="st-data" value="2,4,4,4,5,5,7,9" style="flex:1;min-width:160px">
        <button type="button" class="btn" id="st-run">Thống kê</button>
      </div>
      <div class="calc-form-row">Nhị thức B(n,k,p):
        n=<input id="bi-n" type="number" value="10" style="width:58px">
        k=<input id="bi-k" type="number" value="3" style="width:58px">
        p=<input id="bi-p" type="number" value="0.5" step="0.05" style="width:65px">
        <button type="button" class="btn secondary" id="bi-run">P(X=k)</button>
      </div>
      <div class="calc-out-box" id="st-out">Nhập dãy số cách nhau bằng dấu phẩy.</div>`;
    const out = modeBody.querySelector("#st-out");
    modeBody.querySelector("#st-run").onclick = () => {
      try {
        const vals = modeBody.querySelector("#st-data").value.split(/[\s,;]+/).filter(Boolean).map(Number);
        const s = calcStats(vals);
        out.textContent = `n=${s.n}, Σ=${formatNumber(s.sum)}, x̄=${formatNumber(s.mean)}, Med=${formatNumber(s.median)}\nMin=${s.min}, Max=${s.max}, σ=${formatNumber(s.popStd)}, s=${formatNumber(s.sampleStd)}`;
      } catch (e) { out.textContent = e.message; }
    };
    modeBody.querySelector("#bi-run").onclick = () => {
      try {
        const res = binomialPMF(+modeBody.querySelector("#bi-n").value, +modeBody.querySelector("#bi-k").value, +modeBody.querySelector("#bi-p").value);
        out.textContent = `P(X = k) ≈ ${formatNumber(res)}`;
      } catch (e) { out.textContent = e.message; }
    };
  },
  extra() {
    const unitOpts = Object.entries(UNIT_GROUPS).map(([k, g]) => `<option value="${k}">${g.label}</option>`).join("") + `<option value="temp">Nhiệt độ</option>`;
    const constRows = PHYSICAL_CONSTANTS.map(c => `${c.symbol} (${c.name}): ${c.value} ${c.unit}`).join("\n");
    modeBody.innerHTML = `
      <div class="calc-form-row"><strong>Đổi đơn vị:</strong>
        <select id="u-grp">${unitOpts}</select>
        <input id="u-val" type="number" value="1" step="any" style="width:80px">
        <select id="u-from"></select> → <select id="u-to"></select>
        <button type="button" class="btn" id="u-run">Đổi</button>
      </div>
      <div class="calc-form-row"><strong>Tài chính:</strong>
        Gốc=<input id="f-p" type="number" value="10000000" style="width:105px">
        %/năm=<input id="f-r" type="number" value="6" step="0.1" style="width:65px">
        Năm=<input id="f-y" type="number" value="5" style="width:55px">
        <button type="button" class="btn secondary" id="f-ci">Lãi kép</button>
        <button type="button" class="btn secondary" id="f-pmt">Trả góp/tháng</button>
      </div>
      <div class="calc-out-box" id="e-out">${constRows}</div>`;
    const grp = modeBody.querySelector("#u-grp"), uFrom = modeBody.querySelector("#u-from"), uTo = modeBody.querySelector("#u-to"), out = modeBody.querySelector("#e-out");
    const syncUnits = () => {
      const list = grp.value === "temp" ? ["C", "F", "K"] : Object.keys(UNIT_GROUPS[grp.value].units);
      uFrom.innerHTML = list.map(u => `<option>${u}</option>`).join("");
      uTo.innerHTML = list.map(u => `<option>${u}</option>`).join("");
      uTo.selectedIndex = Math.min(1, list.length - 1);
    };
    grp.onchange = syncUnits; syncUnits();
    modeBody.querySelector("#u-run").onclick = () => {
      const res = convertUnit(+modeBody.querySelector("#u-val").value, grp.value, uFrom.value, uTo.value);
      out.textContent = `${modeBody.querySelector("#u-val").value} ${uFrom.value} = ${formatNumber(res)} ${uTo.value}`;
    };
    modeBody.querySelector("#f-ci").onclick = () => {
      const r = compoundInterest(+modeBody.querySelector("#f-p").value, +modeBody.querySelector("#f-r").value, +modeBody.querySelector("#f-y").value);
      out.textContent = `Tổng nhận: ${Math.round(r.amount).toLocaleString("vi-VN")} · Tiền lãi: ${Math.round(r.interest).toLocaleString("vi-VN")}`;
    };
    modeBody.querySelector("#f-pmt").onclick = () => {
      const pmt = loanPMT(+modeBody.querySelector("#f-p").value, +modeBody.querySelector("#f-r").value, +modeBody.querySelector("#f-y").value * 12);
      out.textContent = `Trả góp mỗi tháng: ${Math.round(pmt).toLocaleString("vi-VN")}`;
    };
  }
};

const tabs = root.querySelectorAll("#calc-tabs button");
tabs.forEach(btn => {
  btn.addEventListener("click", () => {
    tabs.forEach(t => t.setAttribute("aria-selected", String(t === btn)));
    MODES[btn.dataset.mode]?.();
  });
});

root.querySelector("#calc-clear-hist")?.addEventListener("click", () => {
  history = [];
  saveHistory();
  renderHistory();
});

MODES.solve();
renderHistory();
updateLCD("0");
