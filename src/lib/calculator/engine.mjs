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
  for (let i = 0; i < r; i++) res *= (n - i);
  return res;
}

export function nCr(n, r) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error("nCr yêu cầu số nguyên 0 ≤ r ≤ n.");
  }
  r = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= r; i++) res = res * (n - r + i) / i;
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
        const fn = funcs[tok.v] || funcs[tok.v.toLowerCase()];
        if (!fn) throw new Error(`Hàm không hỗ trợ: ${tok.v}`);
        return fn(args);
      }
      if (Object.hasOwn(CONSTANTS, tok.v)) return CONSTANTS[tok.v];
      if (Object.hasOwn(CONSTANTS, tok.v.toLowerCase())) return CONSTANTS[tok.v.toLowerCase()];
      if (Object.hasOwn(vars, tok.v)) return vars[tok.v];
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
