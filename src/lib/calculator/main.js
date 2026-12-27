// src/lib/calculator/main.js — Authentic 2TF529 Scientific Handheld Controller
// Exact stacked fraction output by default (S↔D toggles FRAC → DEC → SCI),
// split D-pad control row (OPTN/CALC · ∫/x), 3×2 icon LCD MENU (12 real modes),
// Chụp LCD PNG snapshot, keyboard shortcuts (s/c/t/r/l/d/m), 6 full-body skin previews.
import {
  PERIODIC_ELEMENTS, PHYSICAL_CONSTANTS, UNIT_GROUPS,
  binomialPMF, calcStats, complexOps, compoundInterest, convertBase, convertUnit,
  derivative, evalSheet, evaluate, findRoot, formatNumber, integrate,
  linearRegression, loanPMT, matDet, matMul, normalCDF, normalPDF,
  solveLinearSystem, solveQuadratic, solveQuadraticInequality, solveRatio,
  toFraction, valueTable, vecOps
} from "./engine.mjs";

const SKINS = [
  { id: "classic", name: "Classic", body: "linear-gradient(165deg,#21252c,#12151a)", lcd: "#cdd9c8" },
  { id: "vietnam", name: "Việt Nam", body: "linear-gradient(165deg,#a3161b,#58090b)", lcd: "#dbe6d1" },
  { id: "gom-lam", name: "Gốm Lam", body: "linear-gradient(165deg,#f8f5ec,#e6dfd0)", lcd: "#dae6e3" },
  { id: "anh-dao", name: "Anh Đào", body: "linear-gradient(165deg,#fdf6f0,#f2e1d6)", lcd: "#e1eae6" },
  { id: "trong-suot", name: "Trong suốt", body: "linear-gradient(165deg,#e2e8f0,#cbd5e1)", lcd: "#c6d8cc" },
  { id: "midnight", name: "Midnight", body: "linear-gradient(165deg,#0b1220,#020617)", lcd: "#13283b" }
];

const SKIN_KEY = "2tf529:calc-skin";
const HIST_KEY = "2tf529:calc-history";
const stage = document.getElementById("calc-app");
if (!stage) throw new Error("Missing #calc-app");

window.TF259Calc = { evaluate, toFraction, derivative, integrate, findRoot, formatNumber };

let expr = "";
let cursor = 0;
let ans = 0;
let angleMode = "DEG";
let displayMode = "frac"; // Default exact textbook fraction (S↔D toggles frac → dec → sci)
let shiftOn = false;
let alphaOn = false;
let menuOpen = false;
let menuPage = 0;
let menuSel = 0;
let histIdx = -1;
let lastError = null;
let memory = { M: 0, A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, X: 0, Y: 0 };
let history = [];
try { history = JSON.parse(localStorage.getItem(HIST_KEY) || "[]").filter(h => typeof h?.expr === "string" && typeof h.formatted === "string").slice(0, 40); } catch {}

const device = stage.querySelector("#calc-device");
const lcdExpr = stage.querySelector("#calc-lcd-expr");
const lcdOut = stage.querySelector("#calc-lcd-out");
const lcdShift = stage.querySelector("#calc-lcd-shift");
const lcdAlpha = stage.querySelector("#calc-lcd-alpha");
const lcdAngle = stage.querySelector("#calc-lcd-angle");
const lcdFmt = stage.querySelector("#calc-lcd-fmt");
const lcdMem = stage.querySelector("#calc-lcd-mem");
const lcdHist = stage.querySelector("#calc-lcd-hist");
const lcdMenu = stage.querySelector("#calc-lcd-menu");
const lcdMenuGrid = stage.querySelector("#lcd-menu-grid");
const lcdMenuPage = stage.querySelector("#lcd-menu-page");
const btnShift = stage.querySelector("#btn-shift");
const btnAlpha = stage.querySelector("#btn-alpha");
const skinGrid = stage.querySelector("#calc-skin-grid");
const modeModal = stage.querySelector("#mode-modal");
const modeTitle = stage.querySelector("#mode-modal-title");
const modeBody = stage.querySelector("#mode-modal-body");

const escapeHtml = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function formatMathFragment(raw) {
  let s = escapeHtml(raw).replaceAll("*", "×").replaceAll("pi", "π");
  s = s.replace(/(\d+|[a-zA-Zπ]+)\/(\d+|[a-zA-Zπ]+)/g, '<span class="math-frac"><span>$1</span><span>$2</span></span>');
  s = s.replace(/sqrt\(([^()]*)\)/g, '<span class="math-sqrt">√<span class="math-sqrt-body">$1</span></span>');
  s = s.replace(/\^(-?\d+|[a-zA-Z])/g, '<span class="math-sup">$1</span>');
  return s;
}

function renderOutputValue(val) {
  if (lastError) { lcdOut.textContent = lastError; return; }
  if (displayMode === "frac") {
    const f = toFraction(val);
    if (f && f.d > 1 && f.d <= 10000) {
      lcdOut.innerHTML = `<span class="math-frac"><span>${f.n}</span><span>${f.d}</span></span>`;
      return;
    }
  }
  lcdOut.textContent = formatNumber(val, displayMode);
}

function updateLCD(explicitText) {
  const before = expr.slice(0, cursor), after = expr.slice(cursor);
  lcdExpr.innerHTML = (before ? formatMathFragment(before) : "") + '<span class="calc-caret"></span>' + (after ? formatMathFragment(after) : "");
  if (explicitText !== undefined) lcdOut.textContent = explicitText;
  else renderOutputValue(ans);
  lcdAngle.textContent = angleMode === "DEG" ? "D" : "R";
  lcdFmt.textContent = displayMode === "sci" ? "SCI" : "";
  lcdMem.textContent = memory.M ? "M" : "";
  lcdHist.textContent = history.length ? "▲" : "";
  lcdShift.textContent = shiftOn ? "S" : "";
  lcdShift.className = shiftOn ? "is-shift" : "";
  lcdAlpha.textContent = alphaOn ? "A" : "";
  lcdAlpha.className = alphaOn ? "is-alpha" : "";
  btnShift.setAttribute("aria-pressed", String(shiftOn));
  btnAlpha.setAttribute("aria-pressed", String(alphaOn));
}

const clearMods = () => { shiftOn = false; alphaOn = false; };
function insertToken(tok) {
  if (menuOpen) setMenuOpen(false);
  lastError = null;
  expr = expr.slice(0, cursor) + tok + expr.slice(cursor);
  cursor += tok.length;
  clearMods();
  updateLCD();
}
function saveHistory() { try { localStorage.setItem(HIST_KEY, JSON.stringify(history.slice(0, 40))); } catch {} }

function runEval() {
  if (!expr.trim()) return;
  try {
    const val = evaluate(expr, { angleMode, ans, memory });
    ans = val; lastError = null;
    const formatted = formatNumber(val, displayMode);
    history.unshift({ expr, val, formatted });
    history = history.slice(0, 40);
    histIdx = -1;
    saveHistory(); clearMods(); updateLCD();
  } catch (e) {
    lastError = e.message; clearMods(); updateLCD(e.message);
  }
}

function toggleSD() {
  displayMode = displayMode === "frac" ? "dec" : displayMode === "dec" ? "sci" : "frac";
  clearMods(); updateLCD();
}

// ===== 12 Real Modes inside LCD 3×2 Icon MENU =====
const MENU_ITEMS = [
  { id: "calc", label: "1:Tính toán", icon: "M4 6h16M4 12h16M4 18h10" },
  { id: "complex", label: "2:Số phức", icon: "M4 18h16M6 18 16 6" },
  { id: "basen", label: "3:Cơ số N", icon: "M6 7h4v10H6zM14 7h4v10h-4z" },
  { id: "matrix", label: "4:Ma trận", icon: "M6 4H4v16h2M18 4h2v16h-2M8 9h8M8 15h8" },
  { id: "vector", label: "5:Vector", icon: "M4 18 18 6M12 6h6v6" },
  { id: "stats", label: "6:Thống kê", icon: "M5 20v-6M10 20V8M15 20v-9M20 20V4" },
  { id: "dist", label: "1:Phân phối", icon: "M3 19c4 0 5-14 9-14s5 14 9 14" },
  { id: "table", label: "2:Bảng hàm", icon: "M4 5h16v14H4zM4 10h16M11 5v14" },
  { id: "eq", label: "3:PT / BPT", icon: "M4 17l5-10 6 10 5-7" },
  { id: "ratio", label: "4:Tỉ lệ", icon: "M5 8h4M15 16h4M6 16L18 8" },
  { id: "sheet", label: "5:Bảng tính", icon: "M3 5h18v14H3zM9 5v14M15 5v14M3 10h18M3 15h18" },
  { id: "periodic", label: "6:Tuần hoàn", icon: "M4 6h5v5H4zM15 6h5v5h-5zM4 13h5v5H4zM9.5 13h5v5h-5zM15 13h5v5h-5z" }
];

function renderLcdMenu() {
  const slice = MENU_ITEMS.slice(menuPage * 6, menuPage * 6 + 6);
  lcdMenuGrid.replaceChildren(...slice.map((item, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lcd-menu-item" + (i === menuSel ? " is-sel" : "");
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${item.icon}"/></svg><span>${item.label}</span>`;
    b.onclick = () => openMode(item.id);
    return b;
  }));
  lcdMenuPage.textContent = `Trang ${menuPage + 1}/2`;
}
function setMenuOpen(open) { menuOpen = open; lcdMenu.hidden = !open; if (open) { menuSel = 0; renderLcdMenu(); } }
const openModal = id => { document.getElementById(id).hidden = false; };

function openMode(id) {
  setMenuOpen(false);
  if (id === "calc") return;
  const views = {
    complex() {
      modeTitle.textContent = "Số phức (a+bi op c+di)";
      modeBody.innerHTML = `<div class="calc-form-row">z₁=<input id="za" value="2,3" style="width:70px"><select id="zo"><option>+</option><option>-</option><option>*</option><option>/</option></select>z₂=<input id="zb" value="1,-4" style="width:70px"><button class="btn" id="zgo">Tính</button></div><div class="calc-out-box" id="zout">Nhập dạng thực,ảo.</div>`;
      modeBody.querySelector("#zgo").onclick = () => { try { const [re, im] = complexOps(modeBody.querySelector("#za").value.split(",").map(Number), modeBody.querySelector("#zb").value.split(",").map(Number), modeBody.querySelector("#zo").value); modeBody.querySelector("#zout").textContent = `${formatNumber(re)} ${im >= 0 ? "+" : "-"} ${formatNumber(Math.abs(im))}i\n|z| = ${formatNumber(Math.hypot(re, im))}`; } catch (e) { modeBody.querySelector("#zout").textContent = e.message; } };
    },
    basen() {
      modeTitle.textContent = "Hệ cơ số N (DEC / HEX / BIN / OCT)";
      modeBody.innerHTML = `<div class="calc-form-row"><input id="bn-val" value="255" style="width:120px"><select id="bn-from"><option value="10">DEC</option><option value="16">HEX</option><option value="2">BIN</option><option value="8">OCT</option></select><button class="btn" id="bn-go">Chuyển</button></div><div class="calc-out-box" id="bn-out">Bấm Chuyển để xem 4 cơ số.</div>`;
      modeBody.querySelector("#bn-go").onclick = () => { try { const v = modeBody.querySelector("#bn-val").value, f = +modeBody.querySelector("#bn-from").value; modeBody.querySelector("#bn-out").textContent = `DEC: ${convertBase(v, f, 10)}\nHEX: ${convertBase(v, f, 16)}\nBIN: ${convertBase(v, f, 2)}\nOCT: ${convertBase(v, f, 8)}`; } catch (e) { modeBody.querySelector("#bn-out").textContent = e.message; } };
    },
    matrix() {
      modeTitle.textContent = "Ma trận (2×2 hoặc 3×3)";
      modeBody.innerHTML = `<div class="calc-form-row">A:<input id="ma" value="1,2;3,4" style="width:120px"> B:<input id="mb" value="5,6;7,8" style="width:120px"></div><div class="calc-form-row"><button class="btn" id="md">det(A)</button><button class="btn secondary" id="mm">A × B</button></div><div class="calc-out-box" id="mo">Dùng ',' ngăn cột, ';' ngăn hàng.</div>`;
      const pm = s => s.split(";").map(r => r.split(",").map(Number)), o = modeBody.querySelector("#mo");
      modeBody.querySelector("#md").onclick = () => { try { o.textContent = `det(A) = ${formatNumber(matDet(pm(modeBody.querySelector("#ma").value)))}`; } catch (e) { o.textContent = e.message; } };
      modeBody.querySelector("#mm").onclick = () => { try { o.textContent = matMul(pm(modeBody.querySelector("#ma").value), pm(modeBody.querySelector("#mb").value)).map(r => "[ " + r.join("  ") + " ]").join("\n"); } catch (e) { o.textContent = e.message; } };
    },
    vector() {
      modeTitle.textContent = "Vector (2D / 3D)";
      modeBody.innerHTML = `<div class="calc-form-row">u:<input id="vu" value="1,2,3" style="width:110px"> v:<input id="vv" value="4,5,6" style="width:110px"><button class="btn" id="vg">Tính</button></div><div class="calc-out-box" id="vo">Tích vô hướng, độ dài, góc & tích có hướng.</div>`;
      modeBody.querySelector("#vg").onclick = () => { try { const r = vecOps(modeBody.querySelector("#vu").value.split(",").map(Number), modeBody.querySelector("#vv").value.split(",").map(Number)); modeBody.querySelector("#vo").textContent = `u·v=${formatNumber(r.dot)}\n|u|=${formatNumber(r.magU)}, |v|=${formatNumber(r.magV)}\nGóc≈${r.angleDeg !== null ? formatNumber(r.angleDeg) + "°" : "—"}${r.cross ? `\nu×v=(${r.cross.map(x => formatNumber(x)).join(", ")})` : ""}`; } catch (e) { modeBody.querySelector("#vo").textContent = e.message; } };
    },
    stats() {
      modeTitle.textContent = "Thống kê & Hồi quy tuyến tính";
      modeBody.innerHTML = `<div class="calc-form-row">X:<input id="sx" value="2,4,4,4,5,5,7,9" style="flex:1"><button class="btn" id="sg">Thống kê</button></div><div class="calc-form-row">Y:<input id="sy" value="3,5,6,5,7,6,8,10" style="flex:1"><button class="btn secondary" id="sr">Hồi quy</button></div><div class="calc-out-box" id="so">Nhập dữ liệu ngăn bằng dấu phẩy.</div>`;
      const o = modeBody.querySelector("#so"), parse = s => s.split(/[\s,;]+/).filter(Boolean).map(Number);
      modeBody.querySelector("#sg").onclick = () => { try { const s = calcStats(parse(modeBody.querySelector("#sx").value)); o.textContent = `n=${s.n}, Σ=${formatNumber(s.sum)}, x̄=${formatNumber(s.mean)}, Med=${formatNumber(s.median)}\nσ=${formatNumber(s.popStd)}, s=${formatNumber(s.sampleStd)}`; } catch (e) { o.textContent = e.message; } };
      modeBody.querySelector("#sr").onclick = () => { try { const r = linearRegression(parse(modeBody.querySelector("#sx").value), parse(modeBody.querySelector("#sy").value)); o.textContent = `y = ${formatNumber(r.slope)}x + ${formatNumber(r.intercept)}\nr = ${r.r === null ? "Không xác định (Y không đổi)" : formatNumber(r.r)}`; } catch (e) { o.textContent = e.message; } };
    },
    dist() {
      modeTitle.textContent = "Phân phối (Nhị thức & Chuẩn)";
      modeBody.innerHTML = `<div class="calc-form-row">B(n,k,p): n=<input id="bn" type="number" value="10" style="width:52px"> k=<input id="bk" type="number" value="3" style="width:52px"> p=<input id="bp" type="number" value="0.5" step="0.05" style="width:62px"><button class="btn" id="bgo">P(X=k)</button></div><div class="calc-form-row">N(μ,σ²): x=<input id="nx" type="number" value="1.96" step="0.1" style="width:62px"> μ=<input id="nmu" type="number" value="0" style="width:52px"> σ=<input id="nsig" type="number" value="1" step="0.1" style="width:52px"><button class="btn secondary" id="ngo">PDF/CDF</button></div><div class="calc-out-box" id="do">Chọn phân phối.</div>`;
      const o = modeBody.querySelector("#do");
      modeBody.querySelector("#bgo").onclick = () => { try { o.textContent = `P(X=k) = ${formatNumber(binomialPMF(+modeBody.querySelector("#bn").value, +modeBody.querySelector("#bk").value, +modeBody.querySelector("#bp").value))}`; } catch (e) { o.textContent = e.message; } };
      modeBody.querySelector("#ngo").onclick = () => { try { const x = +modeBody.querySelector("#nx").value, mu = +modeBody.querySelector("#nmu").value, sig = +modeBody.querySelector("#nsig").value; o.textContent = `PDF(x)=${formatNumber(normalPDF(x, mu, sig))}\nCDF(x)=${formatNumber(normalCDF(x, mu, sig))}`; } catch (e) { o.textContent = e.message; } };
    },
    table() {
      modeTitle.textContent = "Bảng hàm f(x), Đạo hàm, Tích phân & Nghiệm";
      modeBody.innerHTML = `<div class="calc-form-row">f(x)=<input id="tf" value="x^2 - 2" style="flex:1"></div><div class="calc-form-row">a/x₀=<input id="ta" type="number" value="0" step="any" style="width:68px"> b=<input id="tb" type="number" value="2" step="any" style="width:68px"> step=<input id="ts" type="number" value="0.5" step="any" style="width:62px"></div><div class="calc-form-row"><button class="btn" id="tt">Bảng</button><button class="btn secondary" id="td">f'(x₀)</button><button class="btn secondary" id="ti">∫[a,b]</button><button class="btn secondary" id="tr">Nghiệm</button></div><div class="calc-out-box" id="to">Nhập hàm theo x.</div>`;
      const o = modeBody.querySelector("#to"), g = () => ({ f: modeBody.querySelector("#tf").value, a: +modeBody.querySelector("#ta").value, b: +modeBody.querySelector("#tb").value, s: +modeBody.querySelector("#ts").value });
      modeBody.querySelector("#tt").onclick = () => { try { const v = g(); o.textContent = valueTable(v.f, v.a, v.b, v.s, angleMode).map(r => `x=${r.x} → ${r.error || formatNumber(r.y)}`).join("\n"); } catch (e) { o.textContent = e.message; } };
      modeBody.querySelector("#td").onclick = () => { try { const v = g(); o.textContent = `f'(${v.a}) ≈ ${formatNumber(derivative(v.f, v.a, angleMode))}`; } catch (e) { o.textContent = e.message; } };
      modeBody.querySelector("#ti").onclick = () => { try { const v = g(); o.textContent = `∫[${v.a},${v.b}] ≈ ${formatNumber(integrate(v.f, v.a, v.b, 200, angleMode))}`; } catch (e) { o.textContent = e.message; } };
      modeBody.querySelector("#tr").onclick = () => { try { const v = g(); o.textContent = `x ≈ ${formatNumber(findRoot(v.f, v.a, angleMode))}`; } catch (e) { o.textContent = e.message; } };
    },
    eq() {
      modeTitle.textContent = "PT bậc 2, Hệ 2 ẩn & Bất phương trình";
      modeBody.innerHTML = `<div class="calc-form-row"><input id="ea" type="number" value="1" style="width:52px"><input id="eb" type="number" value="-3" style="width:52px"><input id="ec" type="number" value="2" style="width:52px"><select id="eop"><option value="=">= 0</option><option value=">">&gt; 0</option><option value=">=">≥ 0</option><option value="<">&lt; 0</option><option value="<=">≤ 0</option></select><button class="btn" id="ego">Giải</button></div><div class="calc-form-row">Hệ: <input id="s1" value="2,1,5" style="width:80px"> &amp; <input id="s2" value="1,-1,1" style="width:80px"><button class="btn secondary" id="sgo">Giải hệ</button></div><div class="calc-out-box" id="eo">Hỗ trợ nghiệm phức & BPT bậc 2.</div>`;
      const o = modeBody.querySelector("#eo");
      modeBody.querySelector("#ego").onclick = () => { try { const a = +modeBody.querySelector("#ea").value, b = +modeBody.querySelector("#eb").value, c = +modeBody.querySelector("#ec").value, op = modeBody.querySelector("#eop").value; o.textContent = op === "=" ? `Nghiệm: ${solveQuadratic(a, b, c).roots.join(" ; ") || "Vô nghiệm"}` : `Tập nghiệm: ${solveQuadraticInequality(a, b, c, op)}`; } catch (e) { o.textContent = e.message; } };
      modeBody.querySelector("#sgo").onclick = () => { try { const [a1, b1, c1] = modeBody.querySelector("#s1").value.split(",").map(Number), [a2, b2, c2] = modeBody.querySelector("#s2").value.split(",").map(Number); const [x, y] = solveLinearSystem([[a1, b1], [a2, b2]], [c1, c2]); o.textContent = `x = ${formatNumber(x)}, y = ${formatNumber(y)}`; } catch (e) { o.textContent = e.message; } };
    },
    ratio() {
      modeTitle.textContent = "Tỉ lệ (a : b = c : x)";
      modeBody.innerHTML = `<div class="calc-form-row"><input id="ra" type="number" value="2" style="width:62px">:<input id="rb" type="number" value="5" style="width:62px">=<input id="rc" type="number" value="8" style="width:62px">:x <button class="btn" id="rgo">Tìm x</button></div><div class="calc-out-box" id="ro">x = b × c / a</div>`;
      modeBody.querySelector("#rgo").onclick = () => { try { modeBody.querySelector("#ro").textContent = `x = ${formatNumber(solveRatio(+modeBody.querySelector("#ra").value, +modeBody.querySelector("#rb").value, +modeBody.querySelector("#rc").value))}`; } catch (e) { modeBody.querySelector("#ro").textContent = e.message; } };
    },
    sheet() {
      modeTitle.textContent = "Bảng tính 3×3 (=A1+B1, SUM, AVG)";
      const d = [["10", "20", "=A1+B1"], ["5", "15", "=SUM(A2:B2)"], ["=SUM(A1:A2)", "=AVG(B1:B2)", "=C1+C2"]];
      modeBody.innerHTML = `<div class="sheet-grid" id="sh-in">${d.flat().map(v => `<input value="${v}">`).join("")}</div><div class="calc-form-row"><button class="btn" id="sh-go">Tính lại</button></div><div class="calc-out-box" id="sh-out">Nhấn Tính lại.</div>`;
      modeBody.querySelector("#sh-go").onclick = () => { const ins = [...modeBody.querySelectorAll("#sh-in input")].map(i => i.value); modeBody.querySelector("#sh-out").textContent = evalSheet([ins.slice(0, 3), ins.slice(3, 6), ins.slice(6, 9)]).map((r, i) => `R${i + 1}:  ${r.join("  |  ")}`).join("\n"); };
    },
    periodic() {
      modeTitle.textContent = "Bảng tuần hoàn (Offline)";
      modeBody.innerHTML = `<div class="calc-form-row"><input id="pq" placeholder="Z, ký hiệu hoặc tên (vd: 79, Au, Vàng)" style="flex:1"></div><div class="calc-out-box" id="po">Z=79 · Au (Vàng) · 196.967</div>`;
      const run = () => { const q = modeBody.querySelector("#pq").value.trim().toLowerCase(); const h = PERIODIC_ELEMENTS.filter(([z, s, n]) => !q || String(z) === q || s.toLowerCase() === q || n.toLowerCase().includes(q)); modeBody.querySelector("#po").textContent = h.length ? h.slice(0, 12).map(([z, s, n, m]) => `Z=${z} · ${s} (${n}) · ${m}`).join("\n") : "Không tìm thấy."; };
      modeBody.querySelector("#pq").oninput = run;
    }
  };
  views[id]?.();
  openModal("mode-modal");
}

function showHistory() {
  modeTitle.textContent = "Lịch sử phép tính";
  modeBody.innerHTML = history.length
    ? history.slice(0, 20).map((h, i) => `<button type="button" class="casio-chip-btn" data-h="${i}" style="width:100%;justify-content:space-between;border-radius:8px;margin-bottom:5px;background:var(--ds-bg);color:var(--ds-text);border-color:var(--ds-border);"><span>${escapeHtml(h.expr)}</span><strong>= ${escapeHtml(h.formatted)}</strong></button>`).join("")
      + `<button type="button" class="btn secondary" id="h-clr">Xóa lịch sử</button>`
    : `<p style="font-size:13px;margin:0;">Chưa có phép tính nào.</p>`;
  modeBody.querySelectorAll("[data-h]").forEach(btn => { btn.onclick = () => { const h = history[+btn.dataset.h]; expr = h.expr; cursor = expr.length; lastError = null; updateLCD(h.formatted); modeModal.hidden = true; }; });
  const clr = modeBody.querySelector("#h-clr"); if (clr) clr.onclick = () => { history = []; saveHistory(); modeModal.hidden = true; };
  openModal("mode-modal");
}

function makeKeyCell(k) {
  const cell = document.createElement("div"); cell.className = "calc-key-cell";
  const sub = document.createElement("div"); sub.className = "calc-key-sub";
  if (k.s) { const sp = document.createElement("span"); sp.className = "s-lbl"; sp.textContent = k.s; sub.append(sp); }
  if (k.a) { const ap = document.createElement("span"); ap.className = "a-lbl"; ap.textContent = k.a; sub.append(ap); }
  if (k.h) { const hp = document.createElement("span"); hp.className = "h-lbl"; hp.textContent = k.h; sub.append(hp); }
  const b = document.createElement("button"); b.type = "button"; b.className = "calc-key is-sci"; b.textContent = k.label;
  b.onclick = () => {
    if (shiftOn && k.runS) { k.runS(); return; }
    if (k.run) { k.run(); return; }
    if (shiftOn && k.sIns) insertToken(k.sIns);
    else if (alphaOn && k.aIns) insertToken(k.aIns);
    else insertToken(k.ins);
  };
  cell.append(sub, b); return cell;
}

// Split row flanking bottom of D-Pad (OPTN, CALC | ∫, x)
stage.querySelector("#calc-split-left").replaceChildren(
  makeKeyCell({ label: "OPTN", s: "CONST", run: () => { if (shiftOn) { modeTitle.textContent = "Hằng số vật lý"; modeBody.innerHTML = `<div class="calc-out-box">${PHYSICAL_CONSTANTS.map(c => `${c.symbol} (${c.name}): ${c.value} ${c.unit}`).join("\n")}</div>`; openModal("mode-modal"); } else showHistory(); } }),
  makeKeyCell({ label: "CALC", s: "SOLVE", a: "=", run: () => { if (shiftOn) openMode("eq"); else { const v = prompt("Nhập giá trị x:", String(memory.X)); if (v !== null) { memory.X = Number(v) || 0; runEval(); } } } })
);
stage.querySelector("#calc-split-right").replaceChildren(
  makeKeyCell({ label: "∫□", s: "d/dx", run: () => openMode("table") }),
  makeKeyCell({ label: "x", s: "π", a: "e", ins: "x", sIns: "pi", aIns: "e" })
);

// 6×3 Scientific Zone
const SCI_KEYS = [
  { label: "a/b", s: "S↔D", ins: "/", runS: toggleSD },
  { label: "√", s: "³√", ins: "sqrt(", sIns: "cbrt(" },
  { label: "x²", s: "x³", h: "DEC", ins: "^2", sIns: "^3" },
  { label: "xʸ", s: "ⁿ√", h: "HEX", ins: "^", sIns: "^(1/" },
  { label: "log", s: "10ˣ", h: "BIN", ins: "log(", sIns: "10^" },
  { label: "ln", s: "eˣ", h: "OCT", ins: "ln(", sIns: "exp(" },

  { label: "(−)", s: "Abs", a: "A", ins: "-", sIns: "abs(", aIns: "A" },
  { label: "nCr", s: "nPr", a: "B", ins: "nCr(", sIns: "nPr(", aIns: "B" },
  { label: "x⁻¹", s: "x!", a: "C", ins: "^(-1)", sIns: "!", aIns: "C" },
  { label: "sin", s: "sin⁻¹", a: "D", ins: "sin(", sIns: "asin(", aIns: "D" },
  { label: "cos", s: "cos⁻¹", a: "E", ins: "cos(", sIns: "acos(", aIns: "E" },
  { label: "tan", s: "tan⁻¹", a: "F", ins: "tan(", sIns: "atan(", aIns: "F" },

  { label: "STO", s: "RCL", run: () => { if (shiftOn) insertToken("M"); else { memory.M = ans; clearMods(); updateLCD("M=" + formatNumber(ans)); } } },
  { label: "D/R", s: "SCI", run: () => { if (shiftOn) displayMode = displayMode === "sci" ? "dec" : "sci"; else angleMode = angleMode === "DEG" ? "RAD" : "DEG"; clearMods(); updateLCD(); } },
  { label: "(", s: "gcd", ins: "(", sIns: "gcd(" },
  { label: ")", s: "lcm", a: ",", ins: ")", sIns: "lcm(", aIns: "," },
  { label: "S↔D", s: "FRAC", run: toggleSD },
  { label: "M+", s: "MC", a: "M", run: () => { if (shiftOn) memory.M = 0; else if (alphaOn) { insertToken("M"); return; } else memory.M += ans; clearMods(); updateLCD(); } }
];
stage.querySelector("#calc-sci-grid").replaceChildren(...SCI_KEYS.map(makeKeyCell));

// 5×4 Bright White Numeric Keypad + Royal-Blue DEL/AC
const selectMenuKey = idx => { const item = MENU_ITEMS[menuPage * 6 + idx]; if (item) openMode(item.id); };
const NUM_KEYS = [
  ["7", "is-num", () => insertToken("7")],
  ["8", "is-num", () => insertToken("8")],
  ["9", "is-num", () => insertToken("9")],
  ["DEL", "is-del", () => { if (cursor > 0) { expr = expr.slice(0, cursor - 1) + expr.slice(cursor); cursor--; } lastError = null; clearMods(); updateLCD(); }],
  ["AC", "is-del", () => { expr = ""; cursor = 0; lastError = null; clearMods(); setMenuOpen(false); updateLCD("0"); }],
  ["4", "is-num", () => menuOpen ? selectMenuKey(3) : insertToken("4")],
  ["5", "is-num", () => menuOpen ? selectMenuKey(4) : insertToken("5")],
  ["6", "is-num", () => menuOpen ? selectMenuKey(5) : insertToken("6")],
  ["×", "is-num", () => insertToken("*")],
  ["÷", "is-num", () => insertToken("/")],
  ["1", "is-num", () => menuOpen ? selectMenuKey(0) : insertToken("1")],
  ["2", "is-num", () => menuOpen ? selectMenuKey(1) : insertToken("2")],
  ["3", "is-num", () => menuOpen ? selectMenuKey(2) : insertToken("3")],
  ["+", "is-num", () => insertToken("+")],
  ["−", "is-num", () => insertToken("-")],
  ["0", "is-num", () => insertToken("0")],
  [".", "is-num", () => insertToken(".")],
  ["×10ˣ", "is-num", () => insertToken("*10^")],
  ["Ans", "is-num", () => insertToken("Ans")],
  ["=", "is-eq", () => menuOpen ? selectMenuKey(menuSel) : runEval()]
];
stage.querySelector("#calc-num-grid").replaceChildren(...NUM_KEYS.map(([lbl, cls, fn]) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "calc-key " + cls; b.textContent = lbl; b.onclick = fn; return b;
}));

// Control Buttons & 4-Way D-Pad
btnShift.onclick = () => { shiftOn = !shiftOn; if (shiftOn) alphaOn = false; updateLCD(); };
btnAlpha.onclick = () => { alphaOn = !alphaOn; if (alphaOn) shiftOn = false; updateLCD(); };
stage.querySelector("#btn-menu").onclick = () => setMenuOpen(!menuOpen);
stage.querySelector("#btn-on").onclick = () => { expr = ""; cursor = 0; lastError = null; clearMods(); setMenuOpen(false); updateLCD("0"); };

stage.querySelector("#dp-up").onclick = () => { if (menuOpen) { menuPage = (menuPage + 1) % 2; renderLcdMenu(); return; } if (!history.length) return; histIdx = Math.min(history.length - 1, histIdx + 1); expr = history[histIdx].expr; cursor = expr.length; lastError = null; updateLCD(history[histIdx].formatted); };
stage.querySelector("#dp-down").onclick = () => { if (menuOpen) { menuPage = (menuPage + 1) % 2; renderLcdMenu(); return; } if (histIdx <= 0) { histIdx = -1; expr = ""; cursor = 0; updateLCD("0"); return; } histIdx--; expr = history[histIdx].expr; cursor = expr.length; updateLCD(history[histIdx].formatted); };
stage.querySelector("#dp-left").onclick = () => { if (menuOpen) { menuSel = (menuSel + 5) % 6; renderLcdMenu(); return; } cursor = Math.max(0, cursor - 1); updateLCD(); };
stage.querySelector("#dp-right").onclick = () => { if (menuOpen) { menuSel = (menuSel + 1) % 6; renderLcdMenu(); return; } cursor = Math.min(expr.length, cursor + 1); updateLCD(); };

// Chụp LCD PNG Snapshot (original client-side utility)
stage.querySelector("#snap-lcd-btn").onclick = () => {
  const cs = getComputedStyle(device);
  const c = document.createElement("canvas"); c.width = 600; c.height = 250;
  const ctx = c.getContext("2d");
  ctx.fillStyle = cs.getPropertyValue("--c-lcd-bg").trim() || "#cdd9c8"; ctx.fillRect(0, 0, 600, 250);
  ctx.strokeStyle = cs.getPropertyValue("--c-lcd-bezel").trim() || "#111"; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 590, 240);
  ctx.fillStyle = cs.getPropertyValue("--c-lcd-ink").trim() || "#122017";
  ctx.font = "bold 20px Consolas, monospace"; ctx.fillText(`√□  [${angleMode === "DEG" ? "D" : "R"}]  2TF529`, 28, 42);
  ctx.font = "34px Consolas, monospace"; ctx.fillText(expr.replaceAll("*", "×").replaceAll("/", "÷") || "0", 28, 118);
  ctx.font = "bold 54px Consolas, monospace"; ctx.textAlign = "right"; ctx.fillText(lcdOut.textContent || "0", 570, 206);
  const a = document.createElement("a"); a.download = "2tf529-lcd.png"; a.href = c.toDataURL("image/png"); a.click();
};

// Modals & Fullscreen
stage.querySelector("#open-skin-btn").onclick = () => openModal("skin-modal");
stage.querySelector("#open-help-btn").onclick = () => openModal("help-modal");
stage.querySelector("#open-full-btn").onclick = async () => { if (document.fullscreenElement === stage) { await document.exitFullscreen(); return; } try { await stage.requestFullscreen(); } catch { stage.classList.toggle("is-fullscreen"); } };
stage.querySelectorAll("[data-close-modal]").forEach(btn => { btn.onclick = () => { document.getElementById(btn.dataset.closeModal).hidden = true; }; });
stage.querySelectorAll(".casio-modal").forEach(m => { m.addEventListener("click", e => { if (e.target === m) m.hidden = true; }); });

// Keyboard shortcuts (s/c/t/r/l/d/m + arrows + Enter/Backspace/Esc)
window.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  if (e.key === "Enter") { e.preventDefault(); if (menuOpen) selectMenuKey(menuSel); else runEval(); }
  else if (e.key === "Backspace") { e.preventDefault(); if (cursor > 0) { expr = expr.slice(0, cursor - 1) + expr.slice(cursor); cursor--; updateLCD(); } }
  else if (e.key === "Escape") { setMenuOpen(false); stage.querySelectorAll(".casio-modal").forEach(m => m.hidden = true); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); stage.querySelector("#dp-left").click(); }
  else if (e.key === "ArrowRight") { e.preventDefault(); stage.querySelector("#dp-right").click(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); stage.querySelector("#dp-up").click(); }
  else if (e.key === "ArrowDown") { e.preventDefault(); stage.querySelector("#dp-down").click(); }
  else if (menuOpen && /^[1-6]$/.test(e.key)) { selectMenuKey(Number(e.key) - 1); }
  else if (e.key.toLowerCase() === "d") { e.preventDefault(); toggleSD(); }
  else if (e.key.toLowerCase() === "m") { e.preventDefault(); setMenuOpen(!menuOpen); }
  else if (e.key.toLowerCase() === "s") { e.preventDefault(); insertToken("sin("); }
  else if (e.key.toLowerCase() === "c") { e.preventDefault(); insertToken("cos("); }
  else if (e.key.toLowerCase() === "t") { e.preventDefault(); insertToken("tan("); }
  else if (e.key.toLowerCase() === "r") { e.preventDefault(); insertToken("sqrt("); }
  else if (e.key.toLowerCase() === "l") { e.preventDefault(); insertToken("ln("); }
  else if (/^[0-9+\-*/().^!%,]$/.test(e.key)) { insertToken(e.key); }
});

// 6 Full-Body Miniature Skin Previews (never loses calculation!)
function applySkin(id) {
  const valid = SKINS.some(s => s.id === id) ? id : "classic";
  device.dataset.skin = valid;
  try { localStorage.setItem(SKIN_KEY, valid); } catch {}
  skinGrid.querySelectorAll(".calc-skin-chip").forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.skin === valid)));
}
skinGrid.replaceChildren(...SKINS.map(s => {
  const b = document.createElement("button"); b.type = "button"; b.className = "calc-skin-chip"; b.dataset.skin = s.id;
  b.innerHTML = `<div class="skin-mini-body" style="background:${s.body}"><div class="skin-mini-lcd" style="background:${s.lcd}"></div><div class="skin-mini-dpad"></div><div class="skin-mini-keys">${Array.from({ length: 16 }, (_, i) => `<i class="${i < 8 ? 'dk' : ''}"></i>`).join("")}</div></div><span>${s.name}</span>`;
  b.onclick = () => applySkin(s.id);
  return b;
}));
applySkin(localStorage.getItem(SKIN_KEY) || "classic");
updateLCD("0");
