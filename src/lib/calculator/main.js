// src/lib/calculator/main.js — Centered 2TF529 Casio-Style Scientific Calculator Controller
import {
  PHYSICAL_CONSTANTS, UNIT_GROUPS,
  binomialPMF, calcStats, complexOps, compoundInterest, convertUnit,
  derivative, evaluate, findRoot, formatNumber, integrate,
  loanPMT, matDet, matMul, solveLinearSystem, solveQuadratic,
  valueTable, vecOps
} from "./engine.mjs";

const SKINS = [
  { id: "classic", name: "Classic", preview: "linear-gradient(135deg,#262a31,#14171c)" },
  { id: "vietnam", name: "Việt Nam · Trống đồng", preview: "linear-gradient(135deg,#9d1519 55%,#eab308)" },
  { id: "gom-lam", name: "Gốm Lam · Sen & Mây", preview: "linear-gradient(135deg,#f8f5ec 52%,#1e40af)" },
  { id: "anh-dao", name: "Anh Đào · Sắc xuân", preview: "linear-gradient(135deg,#fdf6f0 52%,#be3e5f)" },
  { id: "trong-suot", name: "Trong suốt · Mạch PCB", preview: "linear-gradient(135deg,#e2e8f0 50%,#64748b)" },
  { id: "midnight", name: "Midnight · Xanh lạnh", preview: "linear-gradient(135deg,#0b1220 55%,#06b6d4)" }
];

const SKIN_KEY = "2tf529:calc-skin";
const HIST_KEY = "2tf529:calc-history";

const root = document.getElementById("calc-app");
if (!root) throw new Error("Missing #calc-app");

// Internal non-breaking API bridge for MathSpace
window.TF259Calc = { evaluate, derivative, integrate, findRoot, formatNumber };

let expr = "";
let cursor = 0;
let ans = 0;
let angleMode = "DEG";
let displayMode = "dec";
let shiftOn = false;
let alphaOn = false;
let histIdx = -1;
let memory = { M: 0, A: 0, B: 0, C: 0, X: 0, Y: 0 };
let history = [];
try { history = JSON.parse(localStorage.getItem(HIST_KEY) || "[]"); } catch {}

const device = root.querySelector("#calc-device");
const lcdExpr = root.querySelector("#calc-lcd-expr");
const lcdOut = root.querySelector("#calc-lcd-out");
const lcdShift = root.querySelector("#calc-lcd-shift");
const lcdAlpha = root.querySelector("#calc-lcd-alpha");
const lcdAngle = root.querySelector("#calc-lcd-angle");
const lcdFmt = root.querySelector("#calc-lcd-fmt");
const lcdMem = root.querySelector("#calc-lcd-mem");
const lcdMenu = root.querySelector("#calc-lcd-menu");
const btnShift = root.querySelector("#btn-shift");
const btnAlpha = root.querySelector("#btn-alpha");
const skinGrid = root.querySelector("#calc-skin-grid");
const modeModal = root.querySelector("#mode-modal");
const modeTitle = root.querySelector("#mode-modal-title");
const modeBody = root.querySelector("#mode-modal-body");

function prettyExpr(s) {
  return (s || "0")
    .replaceAll("*", "×")
    .replaceAll("/", "÷")
    .replaceAll("pi", "π")
    .replaceAll("sqrt(", "√(");
}

function updateLCD(outText) {
  lcdExpr.textContent = expr ? prettyExpr(expr) : "0";
  if (outText !== undefined) lcdOut.textContent = outText;
  lcdAngle.textContent = angleMode;
  lcdFmt.textContent = displayMode === "frac" ? "FRAC" : displayMode === "sci" ? "SCI" : "DEC";
  lcdMem.textContent = memory.M ? "M" : "";
  lcdShift.textContent = shiftOn ? "S" : "";
  lcdShift.className = shiftOn ? "is-shift" : "";
  lcdAlpha.textContent = alphaOn ? "A" : "";
  lcdAlpha.className = alphaOn ? "is-alpha" : "";
  btnShift.setAttribute("aria-pressed", String(shiftOn));
  btnAlpha.setAttribute("aria-pressed", String(alphaOn));
}

function clearMods() {
  shiftOn = false;
  alphaOn = false;
}

function insertToken(tok) {
  expr = expr.slice(0, cursor) + tok + expr.slice(cursor);
  cursor += tok.length;
  clearMods();
  updateLCD();
}

function saveHistory() {
  try { localStorage.setItem(HIST_KEY, JSON.stringify(history.slice(0, 40))); } catch {}
}

function runEval() {
  if (!expr.trim()) return;
  try {
    const val = evaluate(expr, { angleMode, ans, memory });
    ans = val;
    const formatted = formatNumber(val, displayMode);
    history.unshift({ expr, val, formatted });
    history = history.slice(0, 40);
    histIdx = -1;
    saveHistory();
    clearMods();
    updateLCD(formatted);
  } catch (e) {
    clearMods();
    updateLCD(e.message);
  }
}

function toggleMenu(force) {
  const next = typeof force === "boolean" ? force : lcdMenu.hidden;
  lcdMenu.hidden = !next;
}

// 24 Small Dark Scientific Keys (4 rows × 6 cols)
const SCI_KEYS = [
  { label: "D/R", s: "RAD", a: "", run: () => { angleMode = angleMode === "DEG" ? "RAD" : "DEG"; clearMods(); updateLCD(); } },
  { label: "√", s: "³√", a: "", ins: "sqrt(", sIns: "cbrt(" },
  { label: "x²", s: "x³", a: "", ins: "^2", sIns: "^3" },
  { label: "xʸ", s: "ⁿ√", a: "", ins: "^", sIns: "^(1/" },
  { label: "log", s: "10ˣ", a: "A", ins: "log(", sIns: "10^", aIns: "A" },
  { label: "ln", s: "eˣ", a: "B", ins: "ln(", sIns: "exp(", aIns: "B" },

  { label: "(−)", s: "Abs", a: "C", ins: "-", sIns: "abs(", aIns: "C" },
  { label: "x⁻¹", s: "x!", a: "x", ins: "^(-1)", sIns: "!", aIns: "x" },
  { label: "sin", s: "sin⁻¹", a: "D", ins: "sin(", sIns: "asin(", aIns: "D" },
  { label: "cos", s: "cos⁻¹", a: "E", ins: "cos(", sIns: "acos(", aIns: "E" },
  { label: "tan", s: "tan⁻¹", a: "F", ins: "tan(", sIns: "atan(", aIns: "F" },
  { label: "π", s: "e", a: "y", ins: "pi", sIns: "e", aIns: "y" },

  { label: "STO", s: "RCL", a: "", run: () => { memory.M = ans; clearMods(); updateLCD("M=" + formatNumber(ans)); } },
  { label: "S↔D", s: "SCI", a: "", run: () => { displayMode = shiftOn ? "sci" : (displayMode === "dec" ? "frac" : "dec"); clearMods(); updateLCD(formatNumber(ans, displayMode)); } },
  { label: "(", s: "gcd", a: "", ins: "(", sIns: "gcd(" },
  { label: ")", s: "lcm", a: ",", ins: ")", sIns: "lcm(", aIns: "," },
  { label: "nCr", s: "nPr", a: "", ins: "nCr(", sIns: "nPr(" },
  { label: "M+", s: "MC", a: "M", run: () => { if (shiftOn) memory.M = 0; else if (alphaOn) { insertToken("M"); return; } else memory.M += ans; clearMods(); updateLCD(); } }
];

const sciGrid = root.querySelector("#calc-sci-grid");
sciGrid.replaceChildren(...SCI_KEYS.map(k => {
  const cell = document.createElement("div");
  cell.className = "calc-key-cell";
  const sub = document.createElement("div");
  sub.className = "calc-key-sub";
  const sSpan = document.createElement("span"); sSpan.className = "s-lbl"; sSpan.textContent = k.s || "";
  const aSpan = document.createElement("span"); aSpan.className = "a-lbl"; aSpan.textContent = k.a || "";
  sub.append(sSpan, aSpan);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "calc-key is-sci";
  btn.textContent = k.label;
  btn.addEventListener("click", () => {
    toggleMenu(false);
    if (k.run) { k.run(); return; }
    if (shiftOn && k.sIns) insertToken(k.sIns);
    else if (alphaOn && k.aIns) insertToken(k.aIns);
    else insertToken(k.ins);
  });
  cell.append(sub, btn);
  return cell;
}));

// 20 Numeric Keys (4 rows × 5 cols: white numbers + blue DEL/AC)
const NUM_KEYS = [
  ["7", "is-num", () => insertToken("7")],
  ["8", "is-num", () => insertToken("8")],
  ["9", "is-num", () => insertToken("9")],
  ["DEL", "is-del", () => { if (cursor > 0) { expr = expr.slice(0, cursor - 1) + expr.slice(cursor); cursor--; } clearMods(); updateLCD(); }],
  ["AC", "is-del", () => { expr = ""; cursor = 0; clearMods(); toggleMenu(false); updateLCD("0"); }],

  ["4", "is-num", () => insertToken("4")],
  ["5", "is-num", () => insertToken("5")],
  ["6", "is-num", () => insertToken("6")],
  ["×", "is-num", () => insertToken("*")],
  ["÷", "is-num", () => insertToken("/")],

  ["1", "is-num", () => insertToken("1")],
  ["2", "is-num", () => insertToken("2")],
  ["3", "is-num", () => insertToken("3")],
  ["+", "is-num", () => insertToken("+")],
  ["−", "is-num", () => insertToken("-")],

  ["0", "is-num", () => insertToken("0")],
  [".", "is-num", () => insertToken(".")],
  ["%", "is-num", () => insertToken("%")],
  ["Ans", "is-num", () => insertToken("Ans")],
  ["=", "is-eq", () => runEval()]
];

const numGrid = root.querySelector("#calc-num-grid");
numGrid.replaceChildren(...NUM_KEYS.map(([lbl, cls, fn]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "calc-key " + cls;
  b.textContent = lbl;
  b.addEventListener("click", () => { toggleMenu(false); fn(); });
  return b;
}));

// Control Buttons & 4-Way D-Pad
btnShift.onclick = () => { shiftOn = !shiftOn; if (shiftOn) alphaOn = false; updateLCD(); };
btnAlpha.onclick = () => { alphaOn = !alphaOn; if (alphaOn) shiftOn = false; updateLCD(); };
root.querySelector("#btn-menu").onclick = () => toggleMenu();
root.querySelector("#open-menu-btn").onclick = () => toggleMenu();
root.querySelector("#btn-on").onclick = () => { expr = ""; cursor = 0; clearMods(); toggleMenu(false); updateLCD("0"); };

root.querySelector("#dp-up").onclick = () => {
  if (!history.length) return;
  histIdx = Math.min(history.length - 1, histIdx + 1);
  expr = history[histIdx].expr; cursor = expr.length;
  updateLCD(history[histIdx].formatted);
};
root.querySelector("#dp-down").onclick = () => {
  if (histIdx <= 0) { histIdx = -1; expr = ""; cursor = 0; updateLCD("0"); return; }
  histIdx--;
  expr = history[histIdx].expr; cursor = expr.length;
  updateLCD(history[histIdx].formatted);
};
root.querySelector("#dp-left").onclick = () => { cursor = Math.max(0, cursor - 1); updateLCD(); };
root.querySelector("#dp-right").onclick = () => { cursor = Math.min(expr.length, cursor + 1); updateLCD(); };

// Keyboard support
window.addEventListener("keydown", e => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  if (e.key === "Enter") { e.preventDefault(); runEval(); }
  else if (e.key === "Backspace") { e.preventDefault(); if (cursor > 0) { expr = expr.slice(0, cursor - 1) + expr.slice(cursor); cursor--; updateLCD(); } }
  else if (e.key === "Escape") { expr = ""; cursor = 0; toggleMenu(false); document.querySelectorAll(".casio-modal").forEach(m => m.hidden = true); updateLCD("0"); }
  else if (e.key === "ArrowUp") { root.querySelector("#dp-up").click(); }
  else if (e.key === "ArrowDown") { root.querySelector("#dp-down").click(); }
  else if (/^[0-9+\-*/().^!%,]$/.test(e.key)) { insertToken(e.key); }
});

// Modals
const openModal = id => { document.getElementById(id).hidden = false; };
root.querySelector("#open-skin-btn").onclick = () => openModal("skin-modal");
root.querySelector("#open-help-btn").onclick = () => openModal("help-modal");
root.querySelectorAll("[data-close-modal]").forEach(btn => {
  btn.onclick = () => { document.getElementById(btn.dataset.closeModal).hidden = true; };
});
root.querySelectorAll(".casio-modal").forEach(m => {
  m.addEventListener("click", e => { if (e.target === m) m.hidden = true; });
});

// 6 Original Patterned Skins (never loses calculation!)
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
  const sw = document.createElement("span");
  sw.className = "calc-skin-preview";
  sw.style.background = s.preview;
  const lb = document.createElement("span");
  lb.textContent = s.name;
  b.append(sw, lb);
  b.onclick = () => applySkin(s.id);
  return b;
}));
applySkin(localStorage.getItem(SKIN_KEY) || "classic");

// LCD MENU handlers
const MENU_VIEWS = {
  calc: () => { toggleMenu(false); },
  quad: () => {
    modeTitle.textContent = "Giải phương trình bậc 2 (ax² + bx + c = 0)";
    modeBody.innerHTML = `<div class="calc-form-row">
      <input id="q-a" type="number" value="1" step="any" style="width:74px" aria-label="a"> x² +
      <input id="q-b" type="number" value="-3" step="any" style="width:74px" aria-label="b"> x +
      <input id="q-c" type="number" value="2" step="any" style="width:74px" aria-label="c"> = 0
      <button type="button" class="btn" id="q-go">Giải</button></div><div class="calc-out-box" id="q-out">Nhập hệ số a, b, c.</div>`;
    modeBody.querySelector("#q-go").onclick = () => {
      const r = solveQuadratic(+modeBody.querySelector("#q-a").value, +modeBody.querySelector("#q-b").value, +modeBody.querySelector("#q-c").value);
      modeBody.querySelector("#q-out").textContent = r.roots.length ? `Nghiệm (${r.kind}): ${r.roots.join(" ; ")}` : "Vô nghiệm / suy biến.";
    };
    openModal("mode-modal");
  },
  sys: () => {
    modeTitle.textContent = "Giải hệ phương trình 2 ẩn";
    modeBody.innerHTML = `<div class="calc-form-row">
      <input id="a1" type="number" value="2" style="width:60px">x + <input id="b1" type="number" value="1" style="width:60px">y = <input id="c1" type="number" value="5" style="width:60px"></div>
      <div class="calc-form-row"><input id="a2" type="number" value="1" style="width:60px">x + <input id="b2" type="number" value="-1" style="width:60px">y = <input id="c2" type="number" value="1" style="width:60px">
      <button type="button" class="btn" id="sys-go">Giải</button></div><div class="calc-out-box" id="sys-out">Nhập hệ số 2 phương trình.</div>`;
    modeBody.querySelector("#sys-go").onclick = () => {
      try {
        const [x, y] = solveLinearSystem([[+modeBody.querySelector("#a1").value, +modeBody.querySelector("#b1").value], [+modeBody.querySelector("#a2").value, +modeBody.querySelector("#b2").value]], [+modeBody.querySelector("#c1").value, +modeBody.querySelector("#c2").value]);
        modeBody.querySelector("#sys-out").textContent = `x = ${formatNumber(x)}, y = ${formatNumber(y)}`;
      } catch (e) { modeBody.querySelector("#sys-out").textContent = e.message; }
    };
    openModal("mode-modal");
  },
  calculus: () => {
    modeTitle.textContent = "Đạo hàm, Tích phân, Tìm nghiệm & Bảng hàm";
    modeBody.innerHTML = `<div class="calc-form-row">f(x)=<input id="f-ex" value="x^2 - 2" style="flex:1"></div>
      <div class="calc-form-row">x₀/a=<input id="f-a" type="number" value="0" step="any" style="width:72px"> b=<input id="f-b" type="number" value="2" step="any" style="width:72px"> step=<input id="f-s" type="number" value="0.5" step="any" style="width:72px"></div>
      <div class="calc-form-row"><button class="btn" id="f-d">f'(x₀)</button><button class="btn secondary" id="f-i">∫[a,b]</button><button class="btn secondary" id="f-r">Nghiệm</button><button class="btn secondary" id="f-t">Bảng</button></div>
      <div class="calc-out-box" id="f-out">Nhập hàm f(x).</div>`;
    const o = modeBody.querySelector("#f-out");
    const g = () => ({ f: modeBody.querySelector("#f-ex").value, a: +modeBody.querySelector("#f-a").value, b: +modeBody.querySelector("#f-b").value, s: +modeBody.querySelector("#f-s").value });
    modeBody.querySelector("#f-d").onclick = () => { try { const v = g(); o.textContent = `f'(${v.a}) ≈ ${formatNumber(derivative(v.f, v.a, angleMode))}`; } catch (e) { o.textContent = e.message; } };
    modeBody.querySelector("#f-i").onclick = () => { try { const v = g(); o.textContent = `∫ ≈ ${formatNumber(integrate(v.f, v.a, v.b, 200, angleMode))}`; } catch (e) { o.textContent = e.message; } };
    modeBody.querySelector("#f-r").onclick = () => { try { const v = g(); o.textContent = `x ≈ ${formatNumber(findRoot(v.f, v.a, angleMode))}`; } catch (e) { o.textContent = e.message; } };
    modeBody.querySelector("#f-t").onclick = () => { try { const v = g(); o.textContent = valueTable(v.f, v.a, v.b, v.s, angleMode).map(r => `x=${r.x} → ${r.error || formatNumber(r.y)}`).join("\n"); } catch (e) { o.textContent = e.message; } };
    openModal("mode-modal");
  },
  matrix: () => {
    modeTitle.textContent = "Ma trận, Vector & Số phức";
    modeBody.innerHTML = `<div class="calc-form-row">A:<input id="ma" value="1,2;3,4" style="width:110px"> B:<input id="mb" value="5,6;7,8" style="width:110px"> <button class="btn" id="md">det(A)</button><button class="btn secondary" id="mm">A×B</button></div>
      <div class="calc-form-row">u:<input id="vu" value="1,2,3" style="width:95px"> v:<input id="vv" value="4,5,6" style="width:95px"> <button class="btn secondary" id="vg">Vector</button></div>
      <div class="calc-form-row">z1:<input id="za" value="2,3" style="width:65px"><select id="zo"><option>+</option><option>-</option><option>*</option><option>/</option></select>z2:<input id="zb" value="1,-4" style="width:65px"> <button class="btn secondary" id="zg">Phức</button></div>
      <div class="calc-out-box" id="mo">Chọn phép toán.</div>`;
    const pm = s => s.split(";").map(r => r.split(",").map(Number)), pv = s => s.split(",").map(Number), o = modeBody.querySelector("#mo");
    modeBody.querySelector("#md").onclick = () => { try { o.textContent = `det(A) = ${formatNumber(matDet(pm(modeBody.querySelector("#ma").value)))}`; } catch (e) { o.textContent = e.message; } };
    modeBody.querySelector("#mm").onclick = () => { try { o.textContent = matMul(pm(modeBody.querySelector("#ma").value), pm(modeBody.querySelector("#mb").value)).map(r => "[ " + r.join("  ") + " ]").join("\n"); } catch (e) { o.textContent = e.message; } };
    modeBody.querySelector("#vg").onclick = () => { try { const r = vecOps(pv(modeBody.querySelector("#vu").value), pv(modeBody.querySelector("#vv").value)); o.textContent = `u·v=${formatNumber(r.dot)}, |u|=${formatNumber(r.magU)}, góc≈${r.angleDeg !== null ? formatNumber(r.angleDeg) + "°" : "—"}${r.cross ? `\nu×v=(${r.cross.join(", ")})` : ""}`; } catch (e) { o.textContent = e.message; } };
    modeBody.querySelector("#zg").onclick = () => { try { const [re, im] = complexOps(pv(modeBody.querySelector("#za").value), pv(modeBody.querySelector("#zb").value), modeBody.querySelector("#zo").value); o.textContent = `${formatNumber(re)} ${im >= 0 ? "+" : "-"} ${formatNumber(Math.abs(im))}i`; } catch (e) { o.textContent = e.message; } };
    openModal("mode-modal");
  },
  stats: () => {
    modeTitle.textContent = "Thống kê & Xác suất nhị thức";
    modeBody.innerHTML = `<div class="calc-form-row"><input id="sd" value="2,4,4,4,5,5,7,9" style="flex:1"><button class="btn" id="sg">Thống kê</button></div>
      <div class="calc-form-row">B(n,k,p): n=<input id="bn" type="number" value="10" style="width:55px"> k=<input id="bk" type="number" value="3" style="width:55px"> p=<input id="bp" type="number" value="0.5" step="0.05" style="width:65px"><button class="btn secondary" id="bg">P(X=k)</button></div>
      <div class="calc-out-box" id="so">Nhập dữ liệu.</div>`;
    const o = modeBody.querySelector("#so");
    modeBody.querySelector("#sg").onclick = () => { try { const s = calcStats(modeBody.querySelector("#sd").value.split(/[\s,;]+/).filter(Boolean).map(Number)); o.textContent = `n=${s.n}, Σ=${formatNumber(s.sum)}, x̄=${formatNumber(s.mean)}, Med=${formatNumber(s.median)}, σ=${formatNumber(s.popStd)}, s=${formatNumber(s.sampleStd)}`; } catch (e) { o.textContent = e.message; } };
    modeBody.querySelector("#bg").onclick = () => { try { o.textContent = `P(X=k) ≈ ${formatNumber(binomialPMF(+modeBody.querySelector("#bn").value, +modeBody.querySelector("#bk").value, +modeBody.querySelector("#bp").value))}`; } catch (e) { o.textContent = e.message; } };
    openModal("mode-modal");
  },
  extra: () => {
    modeTitle.textContent = "Đổi đơn vị, Hằng số vật lý & Tài chính";
    const uOpts = Object.entries(UNIT_GROUPS).map(([k, g]) => `<option value="${k}">${g.label}</option>`).join("") + `<option value="temp">Nhiệt độ</option>`;
    modeBody.innerHTML = `<div class="calc-form-row"><select id="ug">${uOpts}</select><input id="uv" type="number" value="1" style="width:70px"><select id="uf"></select>→<select id="ut"></select><button class="btn" id="ugo">Đổi</button></div>
      <div class="calc-form-row">Gốc=<input id="fp" type="number" value="10000000" style="width:98px"> %=<input id="fr" type="number" value="6" step="0.1" style="width:55px"> năm=<input id="fy" type="number" value="5" style="width:50px"><button class="btn secondary" id="fci">Lãi kép</button><button class="btn secondary" id="fpmt">PMT</button></div>
      <div class="calc-out-box" id="eo">${PHYSICAL_CONSTANTS.map(c => `${c.symbol} (${c.name}): ${c.value} ${c.unit}`).join("\n")}</div>`;
    const g = modeBody.querySelector("#ug"), uf = modeBody.querySelector("#uf"), ut = modeBody.querySelector("#ut"), o = modeBody.querySelector("#eo");
    const sync = () => { const ls = g.value === "temp" ? ["C", "F", "K"] : Object.keys(UNIT_GROUPS[g.value].units); uf.innerHTML = ls.map(u => `<option>${u}</option>`).join(""); ut.innerHTML = ls.map(u => `<option>${u}</option>`).join(""); ut.selectedIndex = Math.min(1, ls.length - 1); };
    g.onchange = sync; sync();
    modeBody.querySelector("#ugo").onclick = () => { o.textContent = `${modeBody.querySelector("#uv").value} ${uf.value} = ${formatNumber(convertUnit(+modeBody.querySelector("#uv").value, g.value, uf.value, ut.value))} ${ut.value}`; };
    modeBody.querySelector("#fci").onclick = () => { const r = compoundInterest(+modeBody.querySelector("#fp").value, +modeBody.querySelector("#fr").value, +modeBody.querySelector("#fy").value); o.textContent = `Tổng: ${Math.round(r.amount).toLocaleString("vi-VN")} · Lãi: ${Math.round(r.interest).toLocaleString("vi-VN")}`; };
    modeBody.querySelector("#fpmt").onclick = () => { o.textContent = `Trả góp/tháng: ${Math.round(loanPMT(+modeBody.querySelector("#fp").value, +modeBody.querySelector("#fr").value, +modeBody.querySelector("#fy").value * 12)).toLocaleString("vi-VN")}`; };
    openModal("mode-modal");
  },
  history: () => {
    modeTitle.textContent = "Lịch sử phép tính";
    modeBody.innerHTML = history.length
      ? history.slice(0, 20).map((h, i) => `<button type="button" class="casio-tool-btn" data-h="${i}" style="width:100%;justify-content:space-between;border-radius:8px;margin-bottom:6px;"><span>${prettyExpr(h.expr)}</span><strong>= ${h.formatted}</strong></button>`).join("")
        + `<button type="button" class="casio-tool-btn" id="h-clr">Xóa lịch sử</button>`
      : `<p style="font-size:13px;margin:0;">Chưa có phép tính nào.</p>`;
    modeBody.querySelectorAll("[data-h]").forEach(btn => {
      btn.onclick = () => { const h = history[+btn.dataset.h]; expr = h.expr; cursor = expr.length; updateLCD(h.formatted); modeModal.hidden = true; };
    });
    const clr = modeBody.querySelector("#h-clr");
    if (clr) clr.onclick = () => { history = []; saveHistory(); modeModal.hidden = true; };
    openModal("mode-modal");
  }
};

lcdMenu.querySelectorAll("button").forEach(btn => {
  btn.onclick = () => { toggleMenu(false); MENU_VIEWS[btn.dataset.menu]?.(); };
});

updateLCD("0");
