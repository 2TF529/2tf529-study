// src/lib/calculator/engine.mjs — Safe non-eval scientific calculator engine for 2TF529
// Supports: expressions, fractions, roots, powers, trig (DEG/RAD), logs, Ans, memory vars,
// equations, linear systems, polynomials, complex, matrices, vectors, calculus, stats, probability,
// value tables, unit conversions, constants, and finance.

const CONSTANTS = {
  pi: Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2
};

export const PHYSICAL_CONSTANTS = [
  { symbol: "c", name: "Tốc độ ánh sáng", value: 299792458, unit: "m/s" },
  { symbol: "g₀", name: "Gia tốc trọng trường chuẩn", value: 9.80665, unit: "m/s²" },
  { symbol: "h", name: "Hằng số Planck", value: 6.62607015e-34, unit: "J·s" },
  { symbol: "G", name: "Hằng số hấp dẫn", value: 6.67430e-11, unit: "m³/(kg·s²)" },
  { symbol: "Nₐ", name: "Số Avogadro", value: 6.02214076e23, unit: "mol⁻¹" },
  { symbol: "kᴮ", name: "Hằng số Boltzmann", value: 1.380649e-23, unit: "J/K" },
  { symbol: "R", name: "Hằng số khí lý tưởng", value: 8.314462618, unit: "J/(mol·K)" },
  { symbol: "e", name: "Điện tích nguyên tố", value: 1.602176634e-19, unit: "C" },
  { symbol: "mₑ", name: "Khối lượng electron", value: 9.1093837015e-31, unit: "kg" },
  { symbol: "mₚ", name: "Khối lượng proton", value: 1.67262192369e-27, unit: "kg" },
  { symbol: "ε₀", name: "Hằng số điện môi chân không", value: 8.8541878128e-12, unit: "F/m" },
  { symbol: "μ₀", name: "Độ từ thẩm chân không", value: 1.25663706212e-6, unit: "N/A²" }
];

export function factorial(n) {
  if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n) throw new Error("Giai thừa chỉ xác định cho số nguyên không âm.");
  if (n > 170) throw new Error("Tràn số (n > 170).");
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function gcd(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

export function lcm(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  if (!a || !b) return 0;
  return (a / gcd(a, b)) * b;
}

export function nPr(n, r) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error("nPr yêu cầu số nguyên 0 ≤ r ≤ n.");
  }
  let res = 1;
  for (let i = 0; i < r; i++) {
    res *= n - i;
    if (!Number.isFinite(res)) throw new Error("Tràn số chỉnh hợp.");
  }
  return res;
}

export function nCr(n, r) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error("nCr yêu cầu số nguyên 0 ≤ r ≤ n.");
  }
  r = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= r; i++) {
    const factor = n - r + i;
    res = res > Number.MAX_VALUE / factor ? (res / i) * factor : res * factor / i;
    if (!Number.isFinite(res)) throw new Error("Tràn số tổ hợp.");
  }
  return Math.round(res);
}

// ===== Safe Tokenizer (no eval / Function) =====
function tokenize(input) {
  const src = String(input || "")
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replaceAll("π", "pi")
    .replaceAll("√", "sqrt")
    .replace(/\s+/g, "");
  if (!src) throw new Error("Biểu thức trống.");
  if (src.length > 400) throw new Error("Biểu thức quá dài.");

  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/[0-9.]/.test(ch)) {
      let num = "";
      let dot = false;
      while (i < src.length && (/[0-9]/.test(src[i]) || (src[i] === "." && !dot))) {
        if (src[i] === ".") dot = true;
        num += src[i++];
      }
      if (src[i] === "E" && (/[0-9+\-]/.test(src[i + 1] || ""))) {
        num += src[i++];
        if (src[i] === "+" || src[i] === "-") num += src[i++];
        while (i < src.length && /[0-9]/.test(src[i])) num += src[i++];
      }
      const val = Number(num);
      if (!Number.isFinite(val)) throw new Error(`Số không hợp lệ: ${num}`);
      tokens.push({ t: "num", v: val });
    } else if (/[a-zA-Z_]/.test(ch)) {
      let id = "";
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) id += src[i++];
      tokens.push({ t: "id", v: id });
    } else if ("+-*/^!%(),".includes(ch)) {
      tokens.push({ t: "op", v: ch });
      i++;
    } else {
      throw new Error(`Ký tự không hợp lệ: '${ch}'`);
    }
  }

  // Insert implicit multiplication (e.g., 2pi, 2(3+4), (2)(3), x(x+1))
  const out = [];
  for (let k = 0; k < tokens.length; k++) {
    const prev = out[out.length - 1];
    const cur = tokens[k];
    if (prev) {
      const prevIsVal = prev.t === "num" || (prev.t === "op" && (prev.v === ")" || prev.v === "!" || prev.v === "%"));
      const curStartsVal = cur.t === "num" || cur.t === "id" || (cur.t === "op" && cur.v === "(");
      if (prevIsVal && curStartsVal) out.push({ t: "op", v: "*" });
    }
    out.push(cur);
  }
  return out;
}

export function evaluate(expr, opts = {}) {
  const angleMode = opts.angleMode === "RAD" ? "RAD" : "DEG";
  const vars = {
    Ans: Number(opts.ans ?? 0),
    ans: Number(opts.ans ?? 0),
    M: Number(opts.memory?.M ?? 0),
    A: Number(opts.memory?.A ?? 0),
    B: Number(opts.memory?.B ?? 0),
    C: Number(opts.memory?.C ?? 0),
    D: Number(opts.memory?.D ?? 0),
    E: Number(opts.memory?.E ?? 0),
    F: Number(opts.memory?.F ?? 0),
    x: Number(opts.vars?.x ?? opts.memory?.X ?? 0),
    X: Number(opts.vars?.x ?? opts.memory?.X ?? 0),
    y: Number(opts.vars?.y ?? opts.memory?.Y ?? 0),
    Y: Number(opts.vars?.y ?? opts.memory?.Y ?? 0),
    ...(opts.vars || {})
  };

  const toRad = v => angleMode === "DEG" ? (v * Math.PI) / 180 : v;
  const fromRad = v => angleMode === "DEG" ? (v * 180) / Math.PI : v;

  const funcs = {
    sin: a => Math.sin(toRad(a[0])),
    cos: a => Math.cos(toRad(a[0])),
    tan: a => {
      const r = toRad(a[0]);
      if (Math.abs(Math.cos(r)) < 1e-14) throw new Error("tan không xác định (chia cho 0).");
      return Math.tan(r);
    },
    asin: a => {
      if (a[0] < -1 || a[0] > 1) throw new Error("Miền xác định asin là [-1, 1].");
      return fromRad(Math.asin(a[0]));
    },
    acos: a => {
      if (a[0] < -1 || a[0] > 1) throw new Error("Miền xác định acos là [-1, 1].");
      return fromRad(Math.acos(a[0]));
    },
    atan: a => fromRad(Math.atan(a[0])),
    sinh: a => Math.sinh(a[0]),
    cosh: a => Math.cosh(a[0]),
    tanh: a => Math.tanh(a[0]),
    sqrt: a => {
      if (a[0] < 0) throw new Error("Căn bậc hai số âm không xác định trên tập thực.");
      return Math.sqrt(a[0]);
    },
    cbrt: a => Math.cbrt(a[0]),
    abs: a => Math.abs(a[0]),
    ln: a => {
      if (a[0] <= 0) throw new Error("ln yêu cầu đối số dương (> 0).");
      return Math.log(a[0]);
    },
    log: a => {
      if (a.length === 2) {
        if (a[0] <= 0 || a[0] === 1 || a[1] <= 0) throw new Error("Cơ số và đối số log không hợp lệ.");
        return Math.log(a[1]) / Math.log(a[0]);
      }
      if (a[0] <= 0) throw new Error("log yêu cầu đối số dương (> 0).");
      return Math.log10(a[0]);
    },
    log10: a => {
      if (a[0] <= 0) throw new Error("log10 yêu cầu đối số dương (> 0).");
      return Math.log10(a[0]);
    },
    exp: a => Math.exp(a[0]),
    floor: a => Math.floor(a[0]),
    ceil: a => Math.ceil(a[0]),
    round: a => Math.round(a[0]),
    nCr: a => nCr(a[0], a[1]),
    nPr: a => nPr(a[0], a[1]),
    gcd: a => gcd(a[0], a[1]),
    lcm: a => lcm(a[0], a[1]),
    min: a => Math.min(...a),
    max: a => Math.max(...a),
    fact: a => factorial(a[0])
  };

  const tokens = tokenize(expr);
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr() {
    let left = parseTerm();
    while (peek()?.t === "op" && (peek().v === "+" || peek().v === "-")) {
      const op = consume().v;
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm() {
    let left = parseUnary();
    while (peek()?.t === "op" && (peek().v === "*" || peek().v === "/")) {
      const op = consume().v;
      const right = parseUnary();
      if (op === "/") {
        if (Math.abs(right) === 0) throw new Error("Lỗi chia cho 0.");
        left /= right;
      } else {
        left *= right;
      }
    }
    return left;
  }

  function parseUnary() {
    if (peek()?.t === "op" && (peek().v === "+" || peek().v === "-")) {
      const op = consume().v;
      const val = parseUnary();
      return op === "-" ? -val : val;
    }
    return parsePower();
  }

  function parsePower() {
    let base = parsePostfix();
    if (peek()?.t === "op" && peek().v === "^") {
      consume();
      const exp = parseUnary();
      const r = Math.pow(base, exp);
      if (!Number.isFinite(r)) throw new Error("Kết quả lũy thừa không hợp lệ hoặc tràn số.");
      return r;
    }
    return base;
  }

  function parsePostfix() {
    let val = parsePrimary();
    while (peek()?.t === "op" && (peek().v === "!" || peek().v === "%")) {
      const op = consume().v;
      val = op === "!" ? factorial(val) : val / 100;
    }
    return val;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error("Biểu thức chưa hoàn chỉnh.");
    if (tok.t === "num") { consume(); return tok.v; }
    if (tok.t === "op" && tok.v === "(") {
      consume();
      const val = parseExpr();
      if (consume()?.v !== ")") throw new Error("Thiếu dấu ngoặc đóng ')'.");
      return val;
    }
    if (tok.t === "id") {
      consume();
      if (peek()?.t === "op" && peek().v === "(") {
        consume();
        const args = [];
        if (!(peek()?.t === "op" && peek().v === ")")) {
          args.push(parseExpr());
          while (peek()?.t === "op" && peek().v === ",") {
            consume();
            args.push(parseExpr());
          }
        }
        if (consume()?.v !== ")") throw new Error(`Thiếu ')' cho hàm ${tok.v}.`);
        const name = Object.hasOwn(funcs, tok.v) ? tok.v : tok.v.toLowerCase();
        if (!Object.hasOwn(funcs, name)) throw new Error(`Hàm không hỗ trợ: ${tok.v}`);
        const binary = ["gcd", "lcm", "nPr", "nCr"].includes(name);
        const variable = name === "min" || name === "max";
        if (!args.length || (!variable && args.length !== (binary ? 2 : 1) && !(name === "log" && args.length === 2))) {
          throw new Error("Sai số lượng đối số cho " + name);
        }
        return funcs[name](args);
      }
      // Check uppercase variable keys FIRST so ALPHA 'E' never collides with Euler's 'e'
      if (Object.hasOwn(vars, tok.v)) return vars[tok.v];
      if (Object.hasOwn(CONSTANTS, tok.v)) return CONSTANTS[tok.v];
      if (Object.hasOwn(CONSTANTS, tok.v.toLowerCase())) return CONSTANTS[tok.v.toLowerCase()];
      throw new Error(`Không rõ biến hoặc hằng số: ${tok.v}`);
    }
    throw new Error(`Cú pháp không hợp lệ gần '${tok.v}'.`);
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error(`Cú pháp dư thừa gần '${tokens[pos].v}'.`);
  if (!Number.isFinite(result)) throw new Error("Kết quả không xác định (NaN/∞).");
  return Math.abs(result) < 1e-15 ? 0 : result;
}

// ===== Fraction Formatter (Continued Fractions) =====
export function toFraction(value, maxDen = 10000, tol = 1e-10) {
  if (!Number.isFinite(value)) return null;
  const sign = value < 0 ? -1 : 1;
  let x = Math.abs(value);
  if (Math.abs(x - Math.round(x)) < tol) return { n: sign * Math.round(x), d: 1, text: String(sign * Math.round(x)) };
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1, b = x;
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(b);
    let aux = h1; h1 = a * h1 + h2; h2 = aux;
    aux = k1; k1 = a * k1 + k2; k2 = aux;
    if (k1 > maxDen) break;
    if (Math.abs(x - h1 / k1) < tol) return { n: sign * h1, d: k1, text: `${sign * h1}/${k1}` };
    const frac = b - a;
    if (frac < 1e-14) break;
    b = 1 / frac;
  }
  return null;
}

export function formatNumber(val, mode = "dec") {
  if (!Number.isFinite(val)) return "Lỗi";
  if (mode === "frac") {
    const f = toFraction(val);
    if (f) return f.text;
  }
  if (mode === "sci") return val.toExponential(6);
  if (Math.abs(val) !== 0 && (Math.abs(val) >= 1e12 || Math.abs(val) < 1e-7)) return val.toExponential(6);
  return String(Number(val.toPrecision(12)));
}

// ===== Calculus =====
export function derivative(expr, x0, angleMode = "RAD") {
  const h = 1e-6 * Math.max(1, Math.abs(x0));
  const f1 = evaluate(expr, { angleMode, vars: { x: x0 + h } });
  const f2 = evaluate(expr, { angleMode, vars: { x: x0 - h } });
  return (f1 - f2) / (2 * h);
}

export function integrate(expr, a, b, n = 200, angleMode = "RAD") {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error("Cận tích phân không hợp lệ.");
  if (a === b) return 0;
  const steps = Math.max(2, n % 2 === 0 ? n : n + 1);
  const h = (b - a) / steps;
  let sum = evaluate(expr, { angleMode, vars: { x: a } }) + evaluate(expr, { angleMode, vars: { x: b } });
  for (let i = 1; i < steps; i++) {
    const x = a + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * evaluate(expr, { angleMode, vars: { x } });
  }
  return (h / 3) * sum;
}

export function findRoot(expr, x0 = 0, angleMode = "RAD", maxIter = 80) {
  let x = x0;
  for (let i = 0; i < maxIter; i++) {
    const fx = evaluate(expr, { angleMode, vars: { x } });
    if (Math.abs(fx) < 1e-10) return x;
    const dfx = derivative(expr, x, angleMode);
    if (Math.abs(dfx) < 1e-12) throw new Error("Đạo hàm bằng 0, Newton–Raphson không hội tụ.");
    const next = x - fx / dfx;
    if (!Number.isFinite(next)) throw new Error("Phép lặp không hội tụ.");
    if (Math.abs(next - x) < 1e-11) return next;
    x = next;
  }
  throw new Error("Không hội tụ sau " + maxIter + " bước lặp.");
}

export function valueTable(expr, start, end, step, angleMode = "DEG") {
  if (step <= 0 || end < start) throw new Error("Khoảng hoặc bước nhảy không hợp lệ.");
  const rows = [];
  for (let x = start; x <= end + 1e-12 && rows.length < 200; x += step) {
    const cleanX = Number(x.toPrecision(10));
    try {
      rows.push({ x: cleanX, y: evaluate(expr, { angleMode, vars: { x: cleanX } }) });
    } catch (e) {
      rows.push({ x: cleanX, error: e.message });
    }
  }
  return rows;
}

// ===== Solvers: Quadratic & Linear Systems =====
export function solveQuadratic(a, b, c) {
  if (Math.abs(a) < 1e-14) {
    if (Math.abs(b) < 1e-14) return { kind: "degenerate", roots: [] };
    return { kind: "linear", roots: [-c / b] };
  }
  const d = b * b - 4 * a * c;
  if (d > 0) {
    const s = Math.sqrt(d);
    return { kind: "real2", delta: d, roots: [(-b - s) / (2 * a), (-b + s) / (2 * a)] };
  }
  if (Math.abs(d) < 1e-12) return { kind: "real1", delta: 0, roots: [-b / (2 * a)] };
  const re = -b / (2 * a), im = Math.sqrt(-d) / Math.abs(2 * a);
  return { kind: "complex2", delta: d, roots: [`${formatNumber(re)} - ${formatNumber(im)}i`, `${formatNumber(re)} + ${formatNumber(im)}i`] };
}

export function solveLinearSystem(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[pivot][i])) pivot = r;
    if (Math.abs(M[pivot][i]) < 1e-12) throw new Error("Hệ phương trình vô nghiệm hoặc vô số nghiệm (det ≈ 0).");
    [M[i], M[pivot]] = [M[pivot], M[i]];
    for (let r = i + 1; r < n; r++) {
      const f = M[r][i] / M[i][i];
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
    }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c];
    x[i] = s / M[i][i];
  }
  return x;
}

// ===== Matrices & Vectors =====
export function matDet(m) {
  const n = m.length;
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  if (n === 3) {
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }
  throw new Error("Chỉ hỗ trợ ma trận 2×2 hoặc 3×3.");
}

export function matMul(A, B) {
  const r = A.length, c = B[0].length, kLen = B.length;
  return Array.from({ length: r }, (_, i) =>
    Array.from({ length: c }, (_, j) =>
      Array.from({ length: kLen }, (_, k) => A[i][k] * B[k][j]).reduce((s, v) => s + v, 0)
    )
  );
}

export function vecOps(u, v) {
  const dot = u.reduce((s, val, i) => s + val * (v[i] || 0), 0);
  const magU = Math.hypot(...u), magV = Math.hypot(...v);
  const angleDeg = (magU && magV) ? Math.acos(Math.max(-1, Math.min(1, dot / (magU * magV)))) * 180 / Math.PI : null;
  const cross = (u.length === 3 && v.length === 3)
    ? [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    : null;
  return { dot, magU, magV, angleDeg, cross };
}

// ===== Statistics =====
export function calcStats(values) {
  if (!values.length) throw new Error("Cần ít nhất 1 giá trị.");
  const sorted = [...values].sort((a, b) => a - b);
  const n = values.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const popVar = values.reduce((s, x) => s + (x - mean) ** 2, 0) / n;
  const sampleVar = n > 1 ? values.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1) : 0;
  return { n, sum, mean, median, min: sorted[0], max: sorted[n - 1], popStd: Math.sqrt(popVar), sampleStd: Math.sqrt(sampleVar) };
}

export function binomialPMF(n, k, p) {
  if (p < 0 || p > 1) throw new Error("Xác suất p phải trong [0, 1].");
  return nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

// ===== Complex Numbers =====
export function complexOps(a, b, op) {
  const [ar, ai] = a, [br, bi] = b;
  if (op === "+") return [ar + br, ai + bi];
  if (op === "-") return [ar - br, ai - bi];
  if (op === "*") return [ar * br - ai * bi, ar * bi + ai * br];
  if (op === "/") {
    const den = br * br + bi * bi;
    if (den === 0) throw new Error("Chia số phức cho 0.");
    return [(ar * br + ai * bi) / den, (ai * br - ar * bi) / den];
  }
  throw new Error("Phép toán số phức không hợp lệ.");
}

// ===== Unit Converter =====
export const UNIT_GROUPS = {
  length: { label: "Chiều dài", units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, in: 0.0254, ft: 0.3048, mi: 1609.344 } },
  mass: { label: "Khối lượng", units: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.45359237, oz: 0.0283495 } },
  speed: { label: "Vận tốc", units: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704 } },
  energy: { label: "Năng lượng", units: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, eV: 1.602176634e-19, kWh: 3.6e6 } },
  data: { label: "Dữ liệu số", units: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 } }
};

export function convertUnit(val, group, from, to) {
  if (group === "temp") {
    let c = from === "C" ? val : from === "F" ? (val - 32) * 5 / 9 : val - 273.15;
    return to === "C" ? c : to === "F" ? c * 9 / 5 + 32 : c + 273.15;
  }
  const g = UNIT_GROUPS[group];
  if (!g) throw new Error("Nhóm đơn vị không hợp lệ.");
  return (val * g.units[from]) / g.units[to];
}

// ===== Finance =====
export function compoundInterest(principal, ratePct, years, freq = 12) {
  const r = ratePct / 100;
  const amount = principal * Math.pow(1 + r / freq, freq * years);
  return { amount, interest: amount - principal };
}

export function loanPMT(principal, annualRatePct, months) {
  const r = (annualRatePct / 100) / 12;
  if (r === 0) return principal / months;
  return principal * (r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

// ===== Base-N (DEC / HEX / BIN / OCT, supports signed integers) =====
export function convertBase(input, fromBase, toBase) {
  const cleaned = String(input ?? "").trim().toUpperCase();
  if (!cleaned) throw new Error("Nhập giá trị cần đổi.");
  const valid = { 2: /^-?[01]+$/, 8: /^-?[0-7]+$/, 10: /^-?\d+$/, 16: /^-?[0-9A-F]+$/ };
  if (!valid[fromBase]?.test(cleaned)) throw new Error(`Giá trị không hợp lệ cho cơ số ${fromBase}.`);
  const n = parseInt(cleaned, fromBase);
  if (!Number.isSafeInteger(n)) throw new Error("Số vượt giới hạn an toàn.");
  return n.toString(toBase).toUpperCase();
}

// ===== Ratio (a : b = c : x) =====
export function solveRatio(a, b, c) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) throw new Error("Hệ số tỉ lệ không hợp lệ.");
  if (a === 0) throw new Error("a phải khác 0.");
  return (b * c) / a;
}

// ===== Quadratic Inequality (ax^2 + bx + c <op> 0) =====
export function solveQuadraticInequality(a, b, c, op = ">") {
  if (Math.abs(a) < 1e-14) throw new Error("a phải khác 0 cho bất phương trình bậc 2.");
  const d = b * b - 4 * a * c;
  const f = (x) => a * x * x + b * x + c;
  const check = (v) => op === ">" ? v > 0 : op === ">=" ? v >= 0 : op === "<" ? v < 0 : v <= 0;
  if (d < 0) return check(f(0)) ? "Tập nghiệm: ℝ (mọi số thực)" : "Vô nghiệm (∅)";
  const s = Math.sqrt(d);
  let r1 = (-b - s) / (2 * a), r2 = (-b + s) / (2 * a);
  if (r1 > r2) [r1, r2] = [r2, r1];
  const brL = op.includes("=") ? "[" : "(", brR = op.includes("=") ? "]" : ")";
  const fmt = (x) => formatNumber(x);
  if (Math.abs(r1 - r2) < 1e-12) {
    if (check(f(r1 + 1))) return op.includes("=") ? "ℝ" : `ℝ \\ {${fmt(r1)}}`;
    return op.includes("=") ? `{${fmt(r1)}}` : "∅";
  }
  if (check(f((r1 + r2) / 2))) return `${brL}${fmt(r1)}, ${fmt(r2)}${brR}`;
  return `(-∞, ${fmt(r1)}${brR} ∪ ${brL}${fmt(r2)}, +∞)`;
}

// ===== Normal Distribution (PDF & CDF) =====
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}
export const normalPDF = (x, mu = 0, sigma = 1) => {
  if (sigma <= 0) throw new Error("σ phải > 0.");
  return Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));
};
export const normalCDF = (x, mu = 0, sigma = 1) => {
  if (sigma <= 0) throw new Error("σ phải > 0.");
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
};

// ===== Linear Regression (y = ax + b) =====
export function linearRegression(xs, ys) {
  if (xs.length < 2 || xs.length !== ys.length) throw new Error("Cần ít nhất 2 cặp (x, y) cùng số lượng.");
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  if (sxx === 0) throw new Error("Tất cả giá trị x giống nhau.");
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  // When Y is constant (syy === 0), Pearson correlation r is undefined (not 1).
  const r = syy === 0 ? null : sxy / Math.sqrt(sxx * syy);
  return { slope, intercept, r };
}

// ===== Safe Mini Spreadsheet Evaluator (3x3: A1..C3) =====
export function evalSheet(rawGrid) {
  const cols = ["A", "B", "C"];
  const cells = {};
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells[`${cols[c]}${r + 1}`] = String(rawGrid[r]?.[c] ?? "").trim();
  const resolveCell = (ref, depth = 0) => {
    if (depth > 8) throw new Error("Tham chiếu vòng.");
    const raw = cells[ref] ?? "0";
    if (!raw) return 0;
    if (!raw.startsWith("=")) {
      const n = Number(raw);
      if (!Number.isFinite(n)) throw new Error(`Ô ${ref} không phải số.`);
      return n;
    }
    let f = raw.slice(1).toUpperCase();
    f = f.replace(/SUM\(([A-C][1-3]):([A-C][1-3])\)/g, (_, a, b) => {
      const c1 = cols.indexOf(a[0]), r1 = +a[1], c2 = cols.indexOf(b[0]), r2 = +b[1];
      let sum = 0;
      for (let rr = Math.min(r1, r2); rr <= Math.max(r1, r2); rr++)
        for (let cc = Math.min(c1, c2); cc <= Math.max(c1, c2); cc++)
          sum += resolveCell(`${cols[cc]}${rr}`, depth + 1);
      return String(sum);
    });
    f = f.replace(/AVG\(([A-C][1-3]):([A-C][1-3])\)/g, (_, a, b) => {
      const c1 = cols.indexOf(a[0]), r1 = +a[1], c2 = cols.indexOf(b[0]), r2 = +b[1];
      let sum = 0, cnt = 0;
      for (let rr = Math.min(r1, r2); rr <= Math.max(r1, r2); rr++)
        for (let cc = Math.min(c1, c2); cc <= Math.max(c1, c2); cc++) {
          sum += resolveCell(`${cols[cc]}${rr}`, depth + 1); cnt++;
        }
      return String(cnt ? sum / cnt : 0);
    });
    f = f.replace(/[A-C][1-3]/g, ref2 => `(${resolveCell(ref2, depth + 1)})`);
    return evaluate(f);
  };
  return Array.from({ length: 3 }, (_, r) =>
    Array.from({ length: 3 }, (_, c) => {
      const ref = `${cols[c]}${r + 1}`;
      try { return formatNumber(resolveCell(ref)); }
      catch (e) { return "ERR"; }
    })
  );
}

// ===== Full 118-Element Offline Periodic Table (reused from public/js/periodic-table.js) =====
export const PERIODIC_ELEMENTS = [[1, "H", "Hiđro", "nonmetal"], [2, "He", "Heli", "noble"], [3, "Li", "Liti", "alkali"], [4, "Be", "Beri", "alkaline"], [5, "B", "Bo", "metalloid"], [6, "C", "Carbon", "nonmetal"], [7, "N", "Nitơ", "nonmetal"], [8, "O", "Oxi", "nonmetal"], [9, "F", "Flo", "halogen"], [10, "Ne", "Neon", "noble"], [11, "Na", "Natri", "alkali"], [12, "Mg", "Magie", "alkaline"], [13, "Al", "Nhôm", "post"], [14, "Si", "Silic", "metalloid"], [15, "P", "Photpho", "nonmetal"], [16, "S", "Lưu huỳnh", "nonmetal"], [17, "Cl", "Clo", "halogen"], [18, "Ar", "Argon", "noble"], [19, "K", "Kali", "alkali"], [20, "Ca", "Canxi", "alkaline"], [21, "Sc", "Scandi", "transition"], [22, "Ti", "Titan", "transition"], [23, "V", "Vanadi", "transition"], [24, "Cr", "Crom", "transition"], [25, "Mn", "Mangan", "transition"], [26, "Fe", "Sắt", "transition"], [27, "Co", "Coban", "transition"], [28, "Ni", "Niken", "transition"], [29, "Cu", "Đồng", "transition"], [30, "Zn", "Kẽm", "transition"], [31, "Ga", "Gali", "post"], [32, "Ge", "Gecmani", "metalloid"], [33, "As", "Asen", "metalloid"], [34, "Se", "Selen", "nonmetal"], [35, "Br", "Brom", "halogen"], [36, "Kr", "Krypton", "noble"], [37, "Rb", "Rubidi", "alkali"], [38, "Sr", "Stronti", "alkaline"], [39, "Y", "Ytri", "transition"], [40, "Zr", "Zirconi", "transition"], [41, "Nb", "Niobi", "transition"], [42, "Mo", "Molypden", "transition"], [43, "Tc", "Tecneti", "transition"], [44, "Ru", "Ruteni", "transition"], [45, "Rh", "Rodi", "transition"], [46, "Pd", "Paladi", "transition"], [47, "Ag", "Bạc", "transition"], [48, "Cd", "Cadimi", "transition"], [49, "In", "Indi", "post"], [50, "Sn", "Thiếc", "post"], [51, "Sb", "Antimon", "metalloid"], [52, "Te", "Telua", "metalloid"], [53, "I", "Iot", "halogen"], [54, "Xe", "Xenon", "noble"], [55, "Cs", "Xesi", "alkali"], [56, "Ba", "Bari", "alkaline"], [57, "La", "Lantan", "lanthanide"], [58, "Ce", "Xeri", "lanthanide"], [59, "Pr", "Praseodymi", "lanthanide"], [60, "Nd", "Neodymi", "lanthanide"], [61, "Pm", "Prometi", "lanthanide"], [62, "Sm", "Samari", "lanthanide"], [63, "Eu", "Europi", "lanthanide"], [64, "Gd", "Gadolini", "lanthanide"], [65, "Tb", "Terbi", "lanthanide"], [66, "Dy", "Dysprosi", "lanthanide"], [67, "Ho", "Holmi", "lanthanide"], [68, "Er", "Erbi", "lanthanide"], [69, "Tm", "Tuli", "lanthanide"], [70, "Yb", "Ytterbi", "lanthanide"], [71, "Lu", "Luteti", "lanthanide"], [72, "Hf", "Hafni", "transition"], [73, "Ta", "Tantan", "transition"], [74, "W", "Vonfram", "transition"], [75, "Re", "Reni", "transition"], [76, "Os", "Osmi", "transition"], [77, "Ir", "Iridi", "transition"], [78, "Pt", "Platin", "transition"], [79, "Au", "Vàng", "transition"], [80, "Hg", "Thủy ngân", "transition"], [81, "Tl", "Tali", "post"], [82, "Pb", "Chì", "post"], [83, "Bi", "Bitmut", "post"], [84, "Po", "Poloni", "post"], [85, "At", "Astatin", "halogen"], [86, "Rn", "Radon", "noble"], [87, "Fr", "Franxi", "alkali"], [88, "Ra", "Radi", "alkaline"], [89, "Ac", "Actini", "actinide"], [90, "Th", "Thori", "actinide"], [91, "Pa", "Protactini", "actinide"], [92, "U", "Urani", "actinide"], [93, "Np", "Neptuni", "actinide"], [94, "Pu", "Plutoni", "actinide"], [95, "Am", "Americi", "actinide"], [96, "Cm", "Curi", "actinide"], [97, "Bk", "Berkeli", "actinide"], [98, "Cf", "Californi", "actinide"], [99, "Es", "Einsteini", "actinide"], [100, "Fm", "Fermi", "actinide"], [101, "Md", "Mendelevi", "actinide"], [102, "No", "Nobeli", "actinide"], [103, "Lr", "Lawrenci", "actinide"], [104, "Rf", "Rutherfordi", "transition"], [105, "Db", "Dubni", "transition"], [106, "Sg", "Seaborgi", "transition"], [107, "Bh", "Bohri", "transition"], [108, "Hs", "Hassi", "transition"], [109, "Mt", "Meitneri", "transition"], [110, "Ds", "Darmstadti", "transition"], [111, "Rg", "Roentgeni", "transition"], [112, "Cn", "Copernixi", "transition"], [113, "Nh", "Nihoni", "post"], [114, "Fl", "Flerovi", "post"], [115, "Mc", "Moscovi", "post"], [116, "Lv", "Livermori", "post"], [117, "Ts", "Tennessine", "halogen"], [118, "Og", "Oganesson", "noble"]];
