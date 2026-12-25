(() => {
  'use strict';

  const COLORS = ['#2d70b3', '#c74440', '#388c46', '#6042a6', '#fa7e19', '#00a3a3', '#b83280', '#475569'];
  const FN_NAMES = [
    'sin', 'cos', 'tan', 'cot', 'sec', 'csc',
    'asin', 'acos', 'atan', 'acot', 'asec', 'acsc',
    'arcsin', 'arccos', 'arctan', 'arccot', 'arcsec', 'arccsc',
    'sinh', 'cosh', 'tanh', 'coth', 'sech', 'csch',
    'asinh', 'acosh', 'atanh', 'arcsinh', 'arccosh', 'arctanh',
    'abs', 'sqrt', 'cbrt',
    'ln', 'log', 'log2', 'exp',
    'floor', 'ceil', 'round', 'sign',
    'min', 'max', 'mod'
  ];
  const PRESETS = {
    harmonic: {
      label: __t('s.beef2c10'),
      exprs: ['a*sin(b*x + c)', 'a*b*cos(b*x + c)'],
      params: { a: 2, b: 1, c: 0 },
      view: { cx: 0, cy: 0, scale: 52 }
    },
    damped: {
      label: __t('s.cb2e05dd'),
      exprs: ['a*exp(-b*x)*cos(c*x)', 'a*exp(-b*x)', '-a*exp(-b*x)'],
      params: { a: 3, b: 0.25, c: 2.5 },
      view: { cx: 4, cy: 0, scale: 48 }
    },
    beats: {
      label: __t('s.14959aa7'),
      exprs: ['sin(x) + sin(k*x)'],
      params: { k: 1.2 },
      view: { cx: 0, cy: 0, scale: 26 }
    },
    parabola: {
      label: __t('s.7e9359b6'),
      exprs: ['a*x^2 + b*x + c', 'x + 1'],
      params: { a: 0.5, b: -1, c: -1 },
      view: { cx: 0, cy: 0, scale: 48 }
    },
    cubic: {
      label: __t('s.d7bb3115'),
      exprs: ['x^3 - 3*x', '3*x^2 - 3'],
      params: {},
      view: { cx: 0, cy: 0, scale: 52 }
    },
    decay: {
      label: __t('s.f1351dc5'),
      exprs: ['a*exp(-k*x)', 'a/2'],
      params: { a: 5, k: 0.35 },
      view: { cx: 4, cy: 2.5, scale: 50 }
    },
    trig: {
      label: __t('s.c723e562'),
      exprs: ['tan(x)', '1/x'],
      params: {},
      view: { cx: 0, cy: 0, scale: 52 }
    }
  };
  if (window.MathPresetsExtra && typeof window.MathPresetsExtra === 'object') {
    Object.assign(PRESETS, window.MathPresetsExtra);
  }

  const CHEM_SIMS = [
    { id: 'electrolysis', title: __t('s.c8e3e7c8'), sub: __t('s.038f2117') },
    { id: 'gas', title: __t('s.ce894e23'), sub: __t('s.2d5de891') },
    { id: 'maxwell_speed', title: __t('s.2c5dc964'), sub: __t('s.214f7816') },
    { id: 'heating', title: __t('s.9b24ef33'), sub: __t('s.97c3502c') },
    { id: 'thermal_motion', title: __t('s.0ecd4097'), sub: __t('s.98ebf4c5') },
    { id: 'isotopes', title: __t('s.19361aa9'), sub: __t('s.fb99ef44') },
    { id: 'rutherford', title: __t('s.d1eb9eac'), sub: __t('s.e41c99b8') },
    { id: 'decay', title: __t('s.e4adcf30'), sub: __t('s.89c1c6bb') },
    { id: 'bohr', title: __t('s.4cd6f465'), sub: __t('s.86bef71f') },
    { id: 'bragg', title: __t('s.4fe331f9'), sub: __t('s.a03507d3') }
  ];

  function convertAbsPipes(s) {
    // Convert paired |expr| into abs(expr) cleanly (innermost first)
    let out = s;
    for (let guard = 0; guard < 12; guard++) {
      const next = out.replace(/\|([^|]+)\|/g, 'abs($1)');
      if (next === out) break;
      out = next;
    }
    return out;
  }

  // Safe tokenizer + compiler for graphing math expressions
  function normalizeExpr(raw) {
    let s = String(raw || '').trim();
    if (!s) return { empty: true };
    // Strip leading y = or f(x) =
    s = s.replace(/^\s*(?:y|[a-zA-Z]\s*\(\s*x\s*\))\s*=\s*/, '');
    s = s.replace(/π/g, 'pi').replace(/τ/g, 'tau').replace(/θ/g, 'theta').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3');
    if (s.includes('|')) {
      const pipeCount = (s.match(/\|/g) || []).length;
      if (pipeCount % 2 !== 0) {
        return { error: 'Thiếu dấu | đóng giá trị tuyệt đối' };
      }
      s = convertAbsPipes(s);
    }
    // Check balanced parentheses with approximate position
    let depth = 0, firstOpen = -1;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') { if (depth === 0) firstOpen = i; depth++; }
      else if (s[i] === ')') {
        depth--;
        if (depth < 0) return { error: `Dư dấu ngoặc đóng ")" tại vị trí ${i + 1}` };
      }
    }
    if (depth > 0) return { error: `Thiếu ${depth} dấu ngoặc đóng ")" (mở tại vị trí ${firstOpen + 1})` };
    // Reject unsafe characters with exact position
    const bad = s.match(/[^0-9a-zA-Z_+\-*/^().,\s]/);
    if (bad) {
      return { error: `${__t('s.f1adcb33')} ("${bad[0]}" tại vị trí ${bad.index + 1})` };
    }
    return { expr: s };
  }

  function tokenize(expr) {
    const tokens = [];
    let i = 0;
    while (i < expr.length) {
      const ch = expr[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        const startPos = i;
        let num = '';
        while (i < expr.length && /[0-9.]/.test(expr[i])) num += expr[i++];
        if (!/^(?:\d+\.?\d*|\.\d+)$/.test(num)) return { error: `${__t('s.bed7e89b')} ("${num}" tại vị trí ${startPos + 1})` };
        tokens.push({ type: 'num', val: num, pos: startPos });
      } else if (/[a-zA-Z_]/.test(ch)) {
        const startPos = i;
        let id = '';
        while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) id += expr[i++];
        tokens.push({ type: 'id', val: id, pos: startPos });
      } else if ('+-*/^(),'.includes(ch)) {
        tokens.push({ type: 'op', val: ch, pos: i });
        i++;
      } else {
        return { error: `${__t('s.4152512f')}${ch} (vị trí ${i + 1})` };
      }
    }
    // Split unknown multi-letter identifiers like "ax" or "bx" into single letters unless it's a known fn/const
    const expanded = [];
    for (const t of tokens) {
      if (t.type === 'id') {
        const low = t.val.toLowerCase();
        if (FN_NAMES.includes(low) || low === 'pi' || low === 'tau' || low === 'theta' || low === 'e' || t.val.length === 1 || /^[a-zA-Z]_[a-zA-Z0-9]+$/.test(t.val)) {
          expanded.push({ type: 'id', val: (low === 'pi' || low === 'tau' || low === 'theta') ? low : (FN_NAMES.includes(low) ? low : t.val), pos: t.pos });
        } else {
          // Support trailing subscript variable inside implicit product, e.g. "ac_1" -> "a", "c_1"
          const subTail = t.val.match(/^([a-zA-Z]+)([a-zA-Z]_[a-zA-Z0-9]+)$/);
          if (subTail) {
            for (const ch of subTail[1]) expanded.push({ type: 'id', val: ch });
            expanded.push({ type: 'id', val: subTail[2] });
          } else {
            for (const ch of t.val) expanded.push({ type: 'id', val: ch });
          }
        }
      } else {
        expanded.push(t);
      }
    }
    // Insert implicit multiplication (*)
    const out = [];
    for (let k = 0; k < expanded.length; k++) {
      const cur = expanded[k];
      if (out.length) {
        const prev = out[out.length - 1];
        const prevEndsVal = prev.type === 'num' || prev.val === ')' || (prev.type === 'id' && !FN_NAMES.includes(prev.val));
        const curStartsVal = cur.type === 'num' || cur.val === '(' || cur.type === 'id';
        if (prevEndsVal && curStartsVal) {
          out.push({ type: 'op', val: '*' });
        }
      }
      out.push(cur);
    }
    return { tokens: out };
  }

  /* __DESMOS_CASIO_UPGRADE__ */
  function splitTopLevelCommas(str) {
    const parts = [];
    let depth = 0, cur = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      if (ch === ',' && depth === 0) {
        parts.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
  }

  let __dsAngleUnit = 'rad';
  const __dsToRad = (v) => (__dsAngleUnit === 'deg' ? v * Math.PI / 180 : v);
  const __dsFromRad = (v) => (__dsAngleUnit === 'deg' ? v * 180 / Math.PI : v);
  function __dsTrig(name) {
    switch (name) {
      case 'sin': return (v) => Math.sin(__dsToRad(v));
      case 'cos': return (v) => Math.cos(__dsToRad(v));
      case 'tan': return (v) => Math.tan(__dsToRad(v));
      case 'cot': return (v) => 1 / Math.tan(__dsToRad(v));
      case 'sec': return (v) => 1 / Math.cos(__dsToRad(v));
      case 'csc': return (v) => 1 / Math.sin(__dsToRad(v));
      case 'asin': case 'arcsin': return (v) => __dsFromRad(Math.asin(v));
      case 'acos': case 'arccos': return (v) => __dsFromRad(Math.acos(v));
      case 'atan': case 'arctan': return (v) => __dsFromRad(Math.atan(v));
      case 'acot': return (v) => __dsFromRad(Math.PI / 2 - Math.atan(v));
      case 'asec': return (v) => __dsFromRad(Math.acos(1 / v));
      case 'acsc': return (v) => __dsFromRad(Math.asin(1 / v));
      default: return null;
    }
  }

  function compileScalarExpr(exprStr) {
    const norm = normalizeExpr(exprStr);
    if (norm.empty) return { empty: true, params: [] };
    if (norm.error) return { error: norm.error, params: [] };
    const tok = tokenize(norm.expr);
    if (tok.error) return { error: tok.error, params: [] };
    const paramsSet = new Set();
    let js = '';
    const mapFn = {
      sin: 'trig("sin")', cos: 'trig("cos")', tan: 'trig("tan")',
      cot: 'trig("cot")', sec: 'trig("sec")', csc: 'trig("csc")',
      asin: 'trig("asin")', arcsin: 'trig("asin")', acos: 'trig("acos")', arccos: 'trig("acos")',
      atan: 'trig("atan")', arctan: 'trig("atan")', acot: 'trig("acot")', arccot: 'trig("acot")',
      asec: 'trig("asec")', arcsec: 'trig("asec")', acsc: 'trig("acsc")', arccsc: 'trig("acsc")',
      sinh: 'Math.sinh', cosh: 'Math.cosh', tanh: 'Math.tanh',
      coth: '((v)=>Math.cosh(v)/Math.sinh(v))', sech: '((v)=>1/Math.cosh(v))', csch: '((v)=>1/Math.sinh(v))',
      asinh: 'Math.asinh', arcsinh: 'Math.asinh', acosh: 'Math.acosh', arccosh: 'Math.acosh',
      atanh: 'Math.atanh', arctanh: 'Math.atanh',
      abs: 'Math.abs', sqrt: 'Math.sqrt', cbrt: 'Math.cbrt',
      ln: 'Math.log', log: 'Math.log10', log2: 'Math.log2', exp: 'Math.exp',
      floor: 'Math.floor', ceil: 'Math.ceil', round: 'Math.round', sign: 'Math.sign',
      min: 'Math.min', max: 'Math.max', mod: '((a,b)=>((a%b)+b)%b)'
    };
    for (const t of tok.tokens) {
      if (t.type === 'num') js += t.val;
      else if (t.type === 'op') js += (t.val === '^' ? '**' : t.val);
      else if (t.type === 'id') {
        if (t.val === 'x') return { error: 'Tọa độ điểm không được chứa x', params: [] };
        else if (t.val === 'pi') js += 'Math.PI';
        else if (t.val === 'tau') js += '(Math.PI*2)';
        else if (t.val === 'e') js += 'Math.E';
        else if (mapFn[t.val]) js += mapFn[t.val];
        else if (/^[a-zA-Z](?:_[a-zA-Z0-9]+)?$/.test(t.val)) {
          paramsSet.add(t.val);
          js += `p.${t.val}`;
        } else return { error: 'Không nhận diện: ' + t.val, params: [] };
      }
    }
    js = js.replace(/(^|[+\-*/(,])-\s*([a-zA-Z0-9_.]+)\*\*([a-zA-Z0-9_.]+)/g, '$1-($2**$3)');
    try {
      const rawFn = new Function('p', 'trig', `"use strict"; return (${js});`);
      const fn = (p) => rawFn(p, __dsTrig);
      const tp = {}; paramsSet.forEach(k => { tp[k] = 1; });
      if (typeof fn(tp) !== 'number') return { error: 'Biểu thức không hợp lệ', params: [] };
      return { fn, params: Array.from(paramsSet).sort() };
    } catch {
      return { error: 'Lỗi cú pháp tọa độ điểm', params: [] };
    }
  }

  function tryCompilePoints(rawTrim) {
    const isNumLit = (s) => /^[-+]?\d*\.?\d+$/.test(s);
    const isParamIdent = (s) => /^[a-zA-Z](?:_[a-zA-Z0-9]+)?$/.test(s)
      && s !== 'x' && s !== 'e'
      && !['pi', 'tau', 'theta'].includes(s.toLowerCase())
      && !FN_NAMES.includes(s.toLowerCase());
    const makePtMeta = (label, xRaw, yRaw, cx, cy) => {
      const xParam = isParamIdent(xRaw) ? xRaw : null;
      const yParam = isParamIdent(yRaw) ? yRaw : null;
      const draggable = (isNumLit(xRaw) && isNumLit(yRaw)) || !!(xParam || yParam);
      return { label, xFn: cx.fn, yFn: cy.fn, xRaw, yRaw, xParam, yParam, draggable };
    };
    // Match single named point: A = (x, y) or A(x, y)
    const namedMatch = rawTrim.match(/^([A-Za-z][A-Za-z0-9_]{0,4})\s*=?\s*\((.+)\)$/);
    if (namedMatch && !FN_NAMES.includes(namedMatch[1].toLowerCase())) {
      const inner = splitTopLevelCommas(namedMatch[2]);
      if (inner.length === 2) {
        const cx = compileScalarExpr(inner[0]);
        const cy = compileScalarExpr(inner[1]);
        if (!cx.error && !cy.error && cx.fn && cy.fn) {
          const allP = Array.from(new Set([...(cx.params || []), ...(cy.params || [])])).sort();
          return {
            isPoints: true,
            points: [makePtMeta(namedMatch[1], inner[0], inner[1], cx, cy)],
            params: allP
          };
        }
      }
    }
    // Match one or more unnamed points: (x1, y1) or (x1, y1), (x2, y2)
    if (rawTrim.startsWith('(') && rawTrim.endsWith(')')) {
      const chunks = splitTopLevelCommas(rawTrim);
      const pts = [];
      const allP = new Set();
      for (const ch of chunks) {
        if (!ch.startsWith('(') || !ch.endsWith(')')) return null;
        const inner = splitTopLevelCommas(ch.slice(1, -1));
        if (inner.length !== 2) return null;
        const cx = compileScalarExpr(inner[0]);
        const cy = compileScalarExpr(inner[1]);
        if (cx.error || cy.error || !cx.fn || !cy.fn) return { error: cx.error || cy.error || 'Tọa độ không hợp lệ', params: [] };
        (cx.params || []).forEach(k => allP.add(k));
        (cy.params || []).forEach(k => allP.add(k));
        pts.push(makePtMeta('', inner[0], inner[1], cx, cy));
      }
      if (pts.length) return { isPoints: true, points: pts, params: Array.from(allP).sort() };
    }
    return null;
  }

  function compilePiecewiseExpr(rawTrim) {
    // Support Desmos-style piecewise: {x < 0: -x, x >= 0: x^2} or {x > 0: sin(x), cos(x)}
    let s = rawTrim.replace(/^\s*(?:y|[a-zA-Z]\s*\(\s*x\s*\))\s*=\s*/, '').trim();
    if (!s.startsWith('{') || !s.endsWith('}')) return null;
    const inner = s.slice(1, -1).trim();
    if (!inner) return { error: 'Biểu thức từng đoạn rỗng {}', params: [] };
    const parts = splitTopLevelCommas(inner);
    const branches = [];
    let fallbackFn = null;
    const allParams = new Set();
    for (const part of parts) {
      const colonIdx = part.indexOf(':');
      if (colonIdx === -1) {
        if (fallbackFn) return { error: 'Chỉ hỗ trợ một biểu thức mặc định ở cuối {}', params: [] };
        const sub = compileExpr(part);
        if (sub.error) return sub;
        if (!sub.fn) return { error: 'Nhánh mặc định không hợp lệ trong {}', params: [] };
        fallbackFn = sub.fn;
        (sub.params || []).forEach(k => allParams.add(k));
        continue;
      }
      const condRaw = part.slice(0, colonIdx).trim();
      const valRaw = part.slice(colonIdx + 1).trim();
      if (!condRaw || !valRaw) return { error: 'Thiếu điều kiện hoặc biểu thức trong "{điều kiện: giá trị}"', params: [] };
      const valSub = compileExpr(valRaw);
      if (valSub.error) return valSub;
      if (!valSub.fn) return { error: 'Giá trị nhánh không hợp lệ: ' + valRaw, params: [] };
      (valSub.params || []).forEach(k => allParams.add(k));
      // Parse simple chained condition like -1 < x < 2 or single condition like x >= 0
      const condNorm = condRaw.replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=');
      const cmpTokens = condNorm.split(/(<=|>=|!=|==|=|<|>)/).map(t => t.trim()).filter(Boolean);
      if (cmpTokens.length !== 3 && cmpTokens.length !== 5) {
        return { error: 'Điều kiện chưa hợp lệ trong {}: ' + condRaw, params: [] };
      }
      const compileSide = (exprTxt) => {
        const res = compileExpr(exprTxt);
        if (res.error || !res.fn) return null;
        (res.params || []).forEach(k => allParams.add(k));
        return res.fn;
      };
      const evalCmp = (a, op, b) => {
        if (op === '<') return a < b;
        if (op === '<=') return a <= b;
        if (op === '>') return a > b;
        if (op === '>=') return a >= b;
        if (op === '=' || op === '==') return Math.abs(a - b) < 1e-9;
        if (op === '!=') return Math.abs(a - b) >= 1e-9;
        return false;
      };
      const lhsFn = compileSide(cmpTokens[0]);
      const op1 = cmpTokens[1];
      const midFn = compileSide(cmpTokens[2]);
      if (!lhsFn || !midFn) return { error: 'Biểu thức điều kiện không hợp lệ: ' + condRaw, params: [] };
      if (cmpTokens.length === 5) {
        const op2 = cmpTokens[3];
        const rhsFn = compileSide(cmpTokens[4]);
        if (!rhsFn) return { error: 'Biểu thức điều kiện không hợp lệ: ' + condRaw, params: [] };
        branches.push({
          test: (x, p) => evalCmp(lhsFn(x, p), op1, midFn(x, p)) && evalCmp(midFn(x, p), op2, rhsFn(x, p)),
          fn: valSub.fn
        });
      } else {
        branches.push({
          test: (x, p) => evalCmp(lhsFn(x, p), op1, midFn(x, p)),
          fn: valSub.fn
        });
      }
    }
    const fn = (x, p) => {
      for (let i = 0; i < branches.length; i++) {
        if (branches[i].test(x, p)) return branches[i].fn(x, p);
      }
      return fallbackFn ? fallbackFn(x, p) : NaN;
    };
    return { fn, isPiecewise: true, params: Array.from(allParams).sort() };
  }

  const __DS_MAP_FN = {
    sin: 'trig("sin")', cos: 'trig("cos")', tan: 'trig("tan")',
    cot: 'trig("cot")', sec: 'trig("sec")', csc: 'trig("csc")',
    asin: 'trig("asin")', arcsin: 'trig("asin")',
    acos: 'trig("acos")', arccos: 'trig("acos")',
    atan: 'trig("atan")', arctan: 'trig("atan")',
    acot: 'trig("acot")', arccot: 'trig("acot")',
    asec: 'trig("asec")', arcsec: 'trig("asec")',
    acsc: 'trig("acsc")', arccsc: 'trig("acsc")',
    sinh: 'Math.sinh', cosh: 'Math.cosh', tanh: 'Math.tanh',
    coth: '((v)=>Math.cosh(v)/Math.sinh(v))', sech: '((v)=>1/Math.cosh(v))', csch: '((v)=>1/Math.sinh(v))',
    asinh: 'Math.asinh', arcsinh: 'Math.asinh',
    acosh: 'Math.acosh', arccosh: 'Math.acosh',
    atanh: 'Math.atanh', arctanh: 'Math.atanh',
    abs: 'Math.abs', sqrt: 'Math.sqrt', cbrt: 'Math.cbrt',
    ln: 'Math.log', log: 'Math.log10', log2: 'Math.log2', exp: 'Math.exp',
    floor: 'Math.floor', ceil: 'Math.ceil', round: 'Math.round', sign: 'Math.sign',
    min: 'Math.min', max: 'Math.max', mod: '((a,b)=>((a%b)+b)%b)'
  };

  function compileMultiVarExpr(exprStr, vars) {
    const varSet = new Set(vars);
    const norm = normalizeExpr(exprStr);
    if (norm.empty) return { empty: true, params: [] };
    if (norm.error) return { error: norm.error, params: [] };
    const tok = tokenize(norm.expr);
    if (tok.error) return { error: tok.error, params: [] };
    const paramsSet = new Set();
    let js = '';
    for (const t of tok.tokens) {
      if (t.type === 'num') js += t.val;
      else if (t.type === 'op') js += (t.val === '^' ? '**' : t.val);
      else if (t.type === 'id') {
        if (varSet.has(t.val)) js += t.val;
        else if (t.val === 'pi') js += 'Math.PI';
        else if (t.val === 'tau') js += '(Math.PI*2)';
        else if (t.val === 'e') js += 'Math.E';
        else if (__DS_MAP_FN[t.val]) js += __DS_MAP_FN[t.val];
        else if (/^[a-zA-Z](?:_[a-zA-Z0-9]+)?$/.test(t.val)) {
          paramsSet.add(t.val);
          js += `p.${t.val}`;
        } else {
          return { error: __t('s.d1738e5a') + t.val + (t.pos != null ? ` (vị trí ${t.pos + 1})` : ''), params: [] };
        }
      }
    }
    js = js.replace(/(^|[+\-*/(,])-\s*([a-zA-Z0-9_.]+)\*\*([a-zA-Z0-9_.]+)/g, '$1-($2**$3)');
    try {
      const argNames = [...vars, 'p', 'trig'];
      const rawFn = new Function(...argNames, `"use strict"; return (${js});`);
      const testP = {};
      paramsSet.forEach(k => { testP[k] = 1; });
      const testArgs = [...vars.map(() => 1), testP, __dsTrig];
      if (typeof rawFn(...testArgs) !== 'number') return { error: __t('s.4cd8460f'), params: [] };
      return { rawFn, params: Array.from(paramsSet).sort() };
    } catch {
      return { error: __t('s.128d83ba'), params: [] };
    }
  }

  function tryCompilePolar(rawTrim) {
    const m = rawTrim.match(/^\s*r\s*(?:\(\s*(?:theta|θ)\s*\))?\s*=\s*(.+)$/i);
    if (!m) return null;
    const rhs = m[1].trim();
    if (!rhs) return { empty: true, params: [] };
    const sub = compileMultiVarExpr(rhs, ['theta']);
    if (sub.error) return sub;
    if (sub.empty) return { empty: true, params: [] };
    return {
      isPolar: true,
      rFn: (theta, p) => sub.rawFn(theta, p, __dsTrig),
      params: sub.params,
      defaultDomain: [0, Math.PI * 2]
    };
  }

  function tryCompileParametric(rawTrim) {
    // Form A: x = f(t), y = g(t)
    const namedPair = rawTrim.match(/^\s*x\s*=\s*(.+?)\s*,\s*y\s*=\s*(.+)$/i);
    if (namedPair) {
      const cx = compileMultiVarExpr(namedPair[1], ['t']);
      const cy = compileMultiVarExpr(namedPair[2], ['t']);
      if (cx.error || cy.error) return { error: cx.error || cy.error, params: [] };
      const allP = Array.from(new Set([...(cx.params || []), ...(cy.params || [])])).sort();
      return {
        isParametric: true,
        xFn: (t, p) => cx.rawFn(t, p, __dsTrig),
        yFn: (t, p) => cy.rawFn(t, p, __dsTrig),
        params: allP,
        defaultDomain: [0, Math.PI * 2]
      };
    }
    // Form B: (f(t), g(t)) when at least one coordinate contains standalone variable t
    if (rawTrim.startsWith('(') && rawTrim.endsWith(')')) {
      const inner = splitTopLevelCommas(rawTrim.slice(1, -1));
      if (inner.length === 2) {
        const hasT = (s) => /(^|[^a-zA-Z_])t($|[^a-zA-Z0-9_])/.test(s);
        if (hasT(inner[0]) || hasT(inner[1])) {
          const cx = compileMultiVarExpr(inner[0], ['t']);
          const cy = compileMultiVarExpr(inner[1], ['t']);
          if (cx.error || cy.error) return { error: cx.error || cy.error, params: [] };
          const allP = Array.from(new Set([...(cx.params || []), ...(cy.params || [])])).sort();
          return {
            isParametric: true,
            xFn: (t, p) => cx.rawFn(t, p, __dsTrig),
            yFn: (t, p) => cy.rawFn(t, p, __dsTrig),
            params: allP,
            defaultDomain: [0, Math.PI * 2]
          };
        }
      }
    }
    return null;
  }

  function tryCompileImplicitOrIneq2D(rawTrim) {
    const opMatch = rawTrim.match(/^(.*?)\s*(<=|>=|≤|≥|<|>|=)\s*(.*)$/);
    if (!opMatch) return null;
    const lhs = opMatch[1].trim();
    const rawOp = opMatch[2].replace('≤', '<=').replace('≥', '>=');
    const rhs = opMatch[3].trim();
    if (!lhs || !rhs) return null;
    const hasVarY = (s) => /(^|[^a-zA-Z_])y($|[^a-zA-Z0-9_])/.test(s);
    const hasVarX = (s) => /(^|[^a-zA-Z_])x($|[^a-zA-Z0-9_])/.test(s);
    if (rawOp === '=' && (/^[a-zA-Z]\s*\(\s*x\s*\)$/i.test(lhs) || (lhs.toLowerCase() === 'y' && !hasVarY(rhs)) || (lhs.toLowerCase() === 'x' && !hasVarX(rhs) && !hasVarY(rhs)))) {
      return null;
    }
    if (rawOp === '=' && rhs.startsWith('(') && rhs.endsWith(')') && !hasVarX(lhs) && !hasVarY(lhs)) {
      return null;
    }
    if (rawOp !== '=' && ((lhs.toLowerCase() === 'y' && !hasVarY(rhs)) || (lhs.toLowerCase() === 'x' && !hasVarX(rhs) && !hasVarY(rhs)))) {
      return null;
    }
    if (!hasVarY(lhs) && !hasVarY(rhs) && !hasVarX(lhs) && !hasVarX(rhs)) return null;
    const diffExpr = `(${lhs}) - (${rhs})`;
    const sub = compileMultiVarExpr(diffExpr, ['x', 'y']);
    if (sub.error) return sub;
    if (sub.empty) return { empty: true, params: [] };
    const fFn = (x, y, p) => sub.rawFn(x, y, p, __dsTrig);
    if (rawOp === '=') {
      return { isImplicit: true, fFn, params: sub.params };
    }
    return { isIneq2D: true, isImplicit: true, fFn, op: rawOp, params: sub.params };
  }

  function parsePointTuple(ptStr) {
    const t = String(ptStr || '').trim();
    if (!t.startsWith('(') || !t.endsWith(')')) return null;
    const inner = splitTopLevelCommas(t.slice(1, -1));
    if (inner.length !== 2) return null;
    const cx = compileScalarExpr(inner[0]);
    const cy = compileScalarExpr(inner[1]);
    if (cx.error || cy.error || !cx.fn || !cy.fn) return { error: cx.error || cy.error || 'Tọa độ điểm không hợp lệ' };
    return { xFn: cx.fn, yFn: cy.fn, params: [...(cx.params || []), ...(cy.params || [])] };
  }

  function tryCompileGeometryOrField(rawTrim) {
    const m = rawTrim.match(/^(segment|line|vector|circle|polygon|field)\s*\((.+)\)$/i);
    if (!m) return null;
    const kind = m[1].toLowerCase();
    const args = splitTopLevelCommas(m[2]);

    if (kind === 'field') {
      if (args.length !== 2) return { error: 'field cần 2 thành phần: field(P(x,y), Q(x,y))', params: [] };
      const cp = compileMultiVarExpr(args[0], ['x', 'y']);
      const cq = compileMultiVarExpr(args[1], ['x', 'y']);
      if (cp.error || cq.error) return { error: cp.error || cq.error, params: [] };
      const allP = Array.from(new Set([...(cp.params || []), ...(cq.params || [])])).sort();
      return {
        isVectorField: true,
        pFn: (x, y, p) => cp.rawFn(x, y, p, __dsTrig),
        qFn: (x, y, p) => cq.rawFn(x, y, p, __dsTrig),
        params: allP
      };
    }

    if (kind === 'circle') {
      if (args.length !== 2) return { error: 'circle cần 2 tham số: circle((h, k), r)', params: [] };
      const ctr = parsePointTuple(args[0]);
      if (!ctr || ctr.error) return { error: ctr?.error || 'Tâm đường tròn phải dạng (h, k)', params: [] };
      const cr = compileScalarExpr(args[1]);
      if (cr.error || !cr.fn) return { error: cr.error || 'Bán kính r không hợp lệ', params: [] };
      const allP = Array.from(new Set([...ctr.params, ...(cr.params || [])])).sort();
      return { isGeo: true, geoKind: 'circle', center: ctr, rFn: cr.fn, params: allP };
    }

    if (kind === 'vector') {
      if (args.length === 2 && !args[0].trim().startsWith('(')) {
        // Shorthand: vector(x2, y2) from origin (0, 0)
        const cx = compileScalarExpr(args[0]);
        const cy = compileScalarExpr(args[1]);
        if (cx.error || cy.error || !cx.fn || !cy.fn) return { error: cx.error || cy.error || 'Tọa độ vectơ không hợp lệ', params: [] };
        const allP = Array.from(new Set([...(cx.params || []), ...(cy.params || [])])).sort();
        return { isGeo: true, geoKind: 'vector', p1: { xFn: () => 0, yFn: () => 0 }, p2: { xFn: cx.fn, yFn: cy.fn }, params: allP };
      }
      if (args.length !== 2) return { error: 'vector cần dạng vector(x, y) hoặc vector((x1, y1), (x2, y2))', params: [] };
      const p1 = parsePointTuple(args[0]);
      const p2 = parsePointTuple(args[1]);
      if (!p1 || p1.error || !p2 || p2.error) return { error: p1?.error || p2?.error || 'Đầu mút vectơ phải dạng (x, y)', params: [] };
      const allP = Array.from(new Set([...p1.params, ...p2.params])).sort();
      return { isGeo: true, geoKind: 'vector', p1, p2, params: allP };
    }

    if (kind === 'segment' || kind === 'line') {
      if (args.length !== 2) return { error: `${kind} cần 2 điểm: ${kind}((x1, y1), (x2, y2))`, params: [] };
      const p1 = parsePointTuple(args[0]);
      const p2 = parsePointTuple(args[1]);
      if (!p1 || p1.error || !p2 || p2.error) return { error: p1?.error || p2?.error || 'Hai điểm phải dạng (x, y)', params: [] };
      const allP = Array.from(new Set([...p1.params, ...p2.params])).sort();
      return { isGeo: true, geoKind: kind, p1, p2, params: allP };
    }

    if (kind === 'polygon') {
      if (args.length < 3) return { error: 'polygon cần ít nhất 3 đỉnh: polygon((x1,y1), (x2,y2), (x3,y3))', params: [] };
      const pts = [];
      const allP = new Set();
      for (const a of args) {
        const pt = parsePointTuple(a);
        if (!pt || pt.error) return { error: pt?.error || 'Đỉnh đa giác phải dạng (x, y)', params: [] };
        pts.push(pt);
        pt.params.forEach(k => allP.add(k));
      }
      return { isGeo: true, geoKind: 'polygon', pts, params: Array.from(allP).sort() };
    }
    return null;
  }

  function parseDomainCondition(condRaw) {
    const condNorm = String(condRaw || '').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=').trim();
    if (!condNorm) return { error: 'Điều kiện miền xác định rỗng' };
    const cmpTokens = condNorm.split(/(<=|>=|!=|==|=|<|>)/).map(t => t.trim()).filter(Boolean);
    if (cmpTokens.length !== 3 && cmpTokens.length !== 5) {
      return { error: 'Điều kiện miền chưa hợp lệ: ' + condRaw };
    }
    const allParams = new Set();
    const compileSide = (exprTxt) => {
      const res = compileExpr(exprTxt);
      if (res.error || !res.fn) return null;
      (res.params || []).forEach(k => allParams.add(k));
      return res.fn;
    };
    const evalCmp = (a, op, b) => {
      if (op === '<') return a < b;
      if (op === '<=') return a <= b;
      if (op === '>') return a > b;
      if (op === '>=') return a >= b;
      if (op === '=' || op === '==') return Math.abs(a - b) < 1e-9;
      if (op === '!=') return Math.abs(a - b) >= 1e-9;
      return false;
    };
    const lhsFn = compileSide(cmpTokens[0]);
    const op1 = cmpTokens[1];
    const midFn = compileSide(cmpTokens[2]);
    if (!lhsFn || !midFn) return { error: 'Biểu thức miền không hợp lệ: ' + condRaw };
    if (cmpTokens.length === 5) {
      const op2 = cmpTokens[3];
      const rhsFn = compileSide(cmpTokens[4]);
      if (!rhsFn) return { error: 'Biểu thức miền không hợp lệ: ' + condRaw };
      return {
        test: (x, p) => evalCmp(lhsFn(x, p), op1, midFn(x, p)) && evalCmp(midFn(x, p), op2, rhsFn(x, p)),
        params: Array.from(allParams)
      };
    }
    return {
      test: (x, p) => evalCmp(lhsFn(x, p), op1, midFn(x, p)),
      params: Array.from(allParams)
    };
  }

  function isSafeColorToken(v) {
    const s = String(v || '').trim();
    if (!s) return false;
    if (/^#[0-9a-f]{3,8}$/i.test(s)) return true;
    if (/^(?:rgb|rgba|hsl|hsla)\(\s*[\d.,\s%\/+-]+\)$/i.test(s)) return true;
    if (/^[a-z]{3,24}$/i.test(s)) return true;
    return false;
  }

  function parseExprStyle(raw) {
    const s = String(raw || '').trim();
    if (!s) return { expr: s, style: null };
    const m = s.match(/^(.*?)\s*\[([^\[\]]+)\]\s*$/);
    if (!m || !m[1].trim()) return { expr: s, style: null };
    const body = m[2].trim();
    const parts = splitTopLevelCommas(body.replace(/;/g, ','));
    const style = {};
    let recognized = false;
    for (const rawPart of parts) {
      const part = rawPart.trim();
      if (!part) continue;
      const low = part.toLowerCase();
      if (low === 'nodots' || low === 'nopoints') {
        style.noPoints = true; recognized = true; continue;
      }
      if (low === 'dash' || low === 'dashed') {
        style.dashed = true; recognized = true; continue;
      }
      if (low === 'nostroke') {
        style.noStroke = true; recognized = true; continue;
      }
      if (low === 'nofill') {
        style.fillOpacity = 0; recognized = true; continue;
      }
      const kv = part.match(/^([a-zA-Z_-]+)\s*[:=]\s*(.+)$/);
      if (kv) {
        const key = kv[1].toLowerCase();
        const val = kv[2].trim();
        const valLow = val.toLowerCase();
        if (key === 'color' || key === 'c' || key === 'stroke' || key === 'border') {
          if (valLow === 'none' || valLow === '0' || valLow === 'false' || valLow === 'transparent') {
            style.noStroke = true; recognized = true;
          } else if (isSafeColorToken(val)) {
            style.color = val; recognized = true;
          }
        } else if (key === 'fill' || key === 'bg' || key === 'fillcolor') {
          if (valLow === 'none' || valLow === '0' || valLow === 'false' || valLow === 'transparent') {
            style.fillOpacity = 0; recognized = true;
          } else if (/^\d*(?:\.\d+)?$/.test(val)) {
            style.fillOpacity = Math.max(0, Math.min(1, parseFloat(val))); recognized = true;
          } else if (isSafeColorToken(val)) {
            style.fillColor = val; recognized = true;
          }
        } else if (key === 'opacity' || key === 'alpha' || key === 'fillopacity' || key === 'fo' || key === 'a') {
          const num = parseFloat(val);
          if (Number.isFinite(num)) {
            style.fillOpacity = Math.max(0, Math.min(1, num));
            style.alpha = style.fillOpacity;
            recognized = true;
          }
        } else if (key === 'width' || key === 'w' || key === 'strokewidth' || key === 'sw' || key === 'lw') {
          const num = parseFloat(val);
          if (Number.isFinite(num)) {
            style.strokeWidth = Math.max(0.5, Math.min(12, num));
            recognized = true;
          }
        } else if (key === 'dots' || key === 'points' || key === 'dot' || key === 'pt') {
          style.noPoints = (valLow === '0' || valLow === 'false' || valLow === 'off' || valLow === 'none');
          recognized = true;
        } else if (key === 'dashed' || key === 'dash') {
          style.dashed = !(valLow === '0' || valLow === 'false' || valLow === 'off' || valLow === 'none');
          recognized = true;
        }
      } else if (isSafeColorToken(part)) {
        style.color = part; recognized = true;
      }
    }
    if (!recognized) return { expr: s, style: null };
    return { expr: m[1].trim(), style };
  }

  function compileExpr(raw) {
    const rawFull = String(raw || '').trim();
    if (!rawFull) return { empty: true, params: [] };
    const stParsed = parseExprStyle(rawFull);
    const rawTrim = stParsed.expr;
    if (!rawTrim) return { empty: true, params: [] };
    if (stParsed.style) {
      const inner = compileExpr(rawTrim);
      if (inner && typeof inner === 'object') {
        inner.style = stParsed.style;
      }
      return inner;
    }
    // 0. Piecewise / conditional expressions: {x < 0: -x, x >= 0: x^2}
    const pwCheck = rawTrim.replace(/^\s*(?:y|[a-zA-Z]\s*\(\s*x\s*\))\s*=\s*/, '').trim();
    if (pwCheck.startsWith('{')) {
      return compilePiecewiseExpr(rawTrim);
    }
    // 0.1. Trailing Desmos-style domain restriction: e.g. sin(x) {0 <= x <= 2*pi} or y = x^2 {-2 < x < 3}
    const domMatch = rawTrim.match(/^(.*?)\s*\{([^{}:]+)\}\s*$/);
    if (domMatch && domMatch[1].trim()) {
      const baseRes = compileExpr(domMatch[1].trim());
      if (baseRes.error || baseRes.empty) return baseRes;
      if (baseRes.fn) {
        const domRes = parseDomainCondition(domMatch[2]);
        if (domRes.error) return { error: domRes.error, params: [] };
        const baseFn = baseRes.fn;
        const testFn = domRes.test;
        const mergedParams = Array.from(new Set([...(baseRes.params || []), ...(domRes.params || [])])).sort();
        return Object.assign({}, baseRes, {
          hasDomain: true,
          params: mergedParams,
          fn: (x, p) => {
            let ok = false;
            try { ok = !!testFn(x, p); } catch { ok = false; }
            return ok ? baseFn(x, p) : NaN;
          }
        });
      }
    }
    // 0.25. Coordinate geometry & vector fields: segment(), line(), vector(), circle(), polygon(), field()
    const geoRes = tryCompileGeometryOrField(rawTrim);
    if (geoRes) return geoRes;
    // 0.5. Polar curves: r = f(theta) or r = f(θ)
    const polRes = tryCompilePolar(rawTrim);
    if (polRes) return polRes;
    // 0.6. Parametric curves: (f(t), g(t)) or x = f(t), y = g(t)
    const parRes = tryCompileParametric(rawTrim);
    if (parRes) return parRes;
    // 1. Points: (x, y), A=(x, y), A(x, y), (x1,y1),(x2,y2)
    const ptRes = tryCompilePoints(rawTrim);
    if (ptRes) return ptRes;
    // 1.5. Implicit 2-variable equations & inequalities: x^2 + y^2 = 9, x^2/9 + y^2/4 <= 1, y^2 = 4x, ...
    const impRes = tryCompileImplicitOrIneq2D(rawTrim);
    if (impRes) return impRes;
    // 2. Inequalities: y < f(x), y <= f(x), y > f(x), y >= f(x), x < c, x <= c, x > c, x >= c
    const ineqMatch = rawTrim.match(/^\s*(y|x)\s*(<=|>=|≤|≥|<|>)\s*(.+)$/i);
    if (ineqMatch) {
      const axis = ineqMatch[1].toLowerCase();
      let op = ineqMatch[2].replace('≤', '<=').replace('≥', '>=');
      const rhs = ineqMatch[3].trim();
      const sub = compileExpr(axis === 'x' ? 'x = ' + rhs : rhs);
      if (sub.error) return sub;
      if (sub.empty) return { empty: true, params: [] };
      return Object.assign({}, sub, { ineq: { axis, op } });
    }
    // Support vertical line notation: x = 1, x = -2.5, x = a, x = pi/2 ...
    const vm = rawTrim.match(/^x\s*=\s*(.+)$/i);
    if (vm) {
      const sub = compileExpr(vm[1]);
      if (sub.error) return sub;
      if (sub.empty) return { empty: true, params: [] };
      if (sub.params.includes('x')) return { error: __t('s.c3ca492e'), params: [] };
      return { isVertical: true, xFn: (p) => sub.fn(0, p), fn: null, params: sub.params };
    }
    const norm = normalizeExpr(raw);
    if (norm.empty) return { empty: true, params: [] };
    if (norm.error) return { error: norm.error, params: [] };

    const tok = tokenize(norm.expr);
    if (tok.error) return { error: tok.error, params: [] };

    const paramsSet = new Set();
    let js = '';
    const mapFn = __DS_MAP_FN;

    for (const t of tok.tokens) {
      if (t.type === 'num') js += t.val;
      else if (t.type === 'op') js += (t.val === '^' ? '**' : t.val);
      else if (t.type === 'id') {
        if (t.val === 'x') js += 'x';
        else if (t.val === 'pi') js += 'Math.PI';
        else if (t.val === 'tau') js += '(Math.PI*2)';
        else if (t.val === 'e') js += 'Math.E';
        else if (mapFn[t.val]) js += mapFn[t.val];
        else if (/^[a-zA-Z](?:_[a-zA-Z0-9]+)?$/.test(t.val)) {
          paramsSet.add(t.val);
          js += `p.${t.val}`;
        } else {
          return { error: __t('s.d1738e5a') + t.val + (t.pos != null ? ` (vị trí ${t.pos + 1})` : ''), params: [] };
        }
      }
    }

    // Handle unary minus before ** carefully: -x^2 -> -(x**2) using simple regex for common case
    js = js.replace(/(^|[+\-*/(,])-\s*([a-zA-Z0-9_.]+)\*\*([a-zA-Z0-9_.]+)/g, '$1-($2**$3)');

    try {
      const rawFn = new Function('x', 'p', 'trig', `"use strict"; return (${js});`);
      const fn = (x, p) => rawFn(x, p, __dsTrig);
      // Quick sanity test
      const testP = {};
      paramsSet.forEach(k => { testP[k] = 1; });
      const tv = fn(1, testP);
      if (typeof tv !== 'number') return { error: __t('s.4cd8460f'), params: [] };
      return { fn, params: Array.from(paramsSet).sort() };
    } catch (e) {
      return { error: __t('s.128d83ba'), params: [] };
    }
  }

  function niceStep(rawStep) {
    const pow = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const f = rawStep / pow;
    if (f < 1.5) return 1 * pow;
    if (f < 3.5) return 2 * pow;
    if (f < 7.5) return 5 * pow;
    return 10 * pow;
  }

  function fmtNum(v) {
    if (!Number.isFinite(v)) return '';
    if (Math.abs(v) < 1e-10) return '0';
    if (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && Math.abs(v) > 0)) return v.toExponential(2);
    return Number(v.toPrecision(6)).toString();
  }
  function exprToLatex(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    const stClean = parseExprStyle(s);
    if (stClean.style) s = stClean.expr;
    // Trailing Desmos-style domain restriction: e.g. sin(x) {0 <= x <= 2*pi}
    const domTail = s.match(/^(.*?)\s*\{([^{}:]+)\}\s*$/);
    if (domTail && domTail[1].trim()) {
      return `${exprToLatex(domTail[1].trim())}\\;\\left\\{${exprToLatex(domTail[2].trim())}\\right\\}`;
    }
    // Inequalities & named points
    s = s.replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ');
    const ptNamed = s.match(/^([A-Za-z][A-Za-z0-9_]{0,4})\s*(=)?\s*\((.+)\)$/);
    if (ptNamed && !FN_NAMES.includes(ptNamed[1].toLowerCase())) {
      const inner = splitTopLevelCommas(ptNamed[3]);
      if (inner.length === 2) {
        return ptNamed[1] + (ptNamed[2] ? ' = ' : '') + '\\left(' + exprToLatex(inner[0]) + ',\\;' + exprToLatex(inner[1]) + '\\right)';
      }
    }
    // Piecewise / conditional expressions: {cond: expr, ...}
    const pwPrefix = s.match(/^\s*(y|[a-zA-Z]\s*\(\s*x\s*\))\s*=\s*(.*)$/);
    const pwBody = pwPrefix ? pwPrefix[2].trim() : s;
    if (pwBody.startsWith('{') && pwBody.endsWith('}')) {
      const inner = pwBody.slice(1, -1).trim();
      const parts = splitTopLevelCommas(inner);
      const rows = parts.map(pt => {
        const ci = pt.indexOf(':');
        if (ci === -1) return `${exprToLatex(pt)} & \\text{khác}`;
        const cond = exprToLatex(pt.slice(0, ci).trim());
        const val = exprToLatex(pt.slice(ci + 1).trim());
        return `${val} & \\text{nếu } ${cond}`;
      }).join(' \\\\ ');
      return (pwPrefix ? pwPrefix[1].replace(/\s+/g, '') + ' = ' : '') + `\\begin{cases} ${rows} \\end{cases}`;
    }
    // Keep prefix like y = or f(x) =
    let prefix = '';
    const pm = s.match(/^\s*(y|[a-zA-Z]\s*\(\s*x\s*\))\s*=\s*(.*)$/);
    if (pm) {
      prefix = pm[1].replace(/\s+/g, '') + ' = ';
      s = pm[2].trim();
    }
    if (!s) return prefix;

    // Normalize symbols
    s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3');
    // Convert |expr| pairs to abs(expr) for clean LaTeX rendering
    if (s.includes('|') && ((s.match(/\|/g) || []).length % 2 === 0)) {
      s = convertAbsPipes(s);
    }

    // Protect known functions & pi/tau
    const fnMap = {
      arcsinh: '\\operatorname{arsinh}', arccosh: '\\operatorname{arcosh}', arctanh: '\\operatorname{artanh}',
      asinh: '\\operatorname{arsinh}', acosh: '\\operatorname{arcosh}', atanh: '\\operatorname{artanh}',
      arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan',
      asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan',
      arccot: '\\operatorname{arccot}', arcsec: '\\operatorname{arcsec}', arccsc: '\\operatorname{arccsc}',
      acot: '\\operatorname{arccot}', asec: '\\operatorname{arcsec}', acsc: '\\operatorname{arccsc}',
      sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh',
      coth: '\\coth', sech: '\\operatorname{sech}', csch: '\\operatorname{csch}',
      sin: '\\sin', cos: '\\cos', tan: '\\tan', cot: '\\cot',
      sec: '\\sec', csc: '\\csc', ln: '\\ln', log: '\\log', log2: '\\log_2'
    };

    // Helper: find matching ')' for '(' at idx
    function findClose(str, openIdx) {
      let depth = 0;
      for (let i = openIdx; i < str.length; i++) {
        if (str[i] === '(') depth++;
        else if (str[i] === ')') {
          depth--;
          if (depth === 0) return i;
        }
      }
      return -1;
    }

    function conv(t) {
      let out = t.trim();
      // Convert sqrt(...), cbrt(...), abs(...), exp(...) recursively
      let changed = true;
      let guard = 0;
      while (changed && guard++ < 20) {
        changed = false;
        const m = out.match(/(?<!\\)(sqrt|cbrt|abs|exp)\s*\(/i);
        if (m) {
          const fn = m[1].toLowerCase();
          const start = m.index;
          const open = start + m[0].length - 1;
          const close = findClose(out, open);
          if (close !== -1) {
            const inner = conv(out.slice(open + 1, close));
            let rep = inner;
            if (fn === 'sqrt') rep = `\\sqrt{${inner}}`;
            else if (fn === 'cbrt') rep = `\\sqrt[3]{${inner}}`;
            else if (fn === 'abs') rep = `\\left|${inner}\\right|`;
            else if (fn === 'exp') rep = `e^{${inner}}`;
            out = out.slice(0, start) + rep + out.slice(close + 1);
            changed = true;
          }
        }
      }

      // Convert parenthesized powers: (expr)^(pow) or token^token (also handle caret marker § between ^ and () so navigating x^(77) never drops (77) to baseline)
      out = out.replace(/\^\s*(§)?\s*\(([^()]*)\)/g, (_, caret, p1) => `^{${caret ? '§' : ''}${conv(p1)}}`);
      out = out.replace(/\^\s*(-?[0-9a-zA-Z.§]+)/g, (_, p1) => `^{${p1}}`);

      // Simple fractions: a/b where a, b are simple tokens (avoid breaking LaTeX \frac)
      out = out.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, (_, a, b) => `\\frac{${conv(a)}}{${conv(b)}}`);
      out = out.replace(/([0-9a-zA-Zπ.§]+|\^{[^}]+})\s*\/\s*\(([^()]+)\)/g, (_, a, b) => `\\frac{${a}}{${conv(b)}}`);
      out = out.replace(/\(([^()]+)\)\s*\/\s*([0-9a-zA-Zπ.§]+)/g, (_, a, b) => `\\frac{${conv(a)}}{${b}}`);
      out = out.replace(/(?<![\\a-zA-Z])([0-9a-zA-Zπ.§]+)\s*\/\s*([0-9a-zA-Zπ.§]+)(?![a-zA-Z])/g, (_, a, b) => `\\frac{${a}}{${b}}`);

      // Functions
      out = out.replace(/\b(arcsinh|arccosh|arctanh|asinh|acosh|atanh|arcsin|arccos|arctan|arccot|arcsec|arccsc|asin|acos|atan|acot|asec|acsc|sinh|cosh|tanh|coth|sech|csch|sin|cos|tan|cot|sec|csc|ln|log2|log)\b/gi, m => fnMap[m.toLowerCase()] || m);
      // Pi, Tau & Theta
      out = out.replace(/\bpi\b|π/gi, '\\pi ');
      out = out.replace(/\btau\b|τ/gi, '\\tau ');
      out = out.replace(/\btheta\b|θ/gi, '\\theta ');
      // Multiplication: clean dot between numbers, omit before letters/functions
      out = out.replace(/(\d)\s*\*\s*(\d)/g, '$1 \\cdot $2');
      out = out.replace(/\s*\*\s*/g, ' ');
      return out;
    }

    return prefix + conv(s);
  }

  function prettyFallbackHtml(raw) {
    let h = String(raw || '').trim()
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    h = h.replace(/\bpi\b/gi, 'π')
         .replace(/\btau\b/gi, 'τ')
         .replace(/sqrt\(([^()]+)\)/gi, '√($1)')
         .replace(/exp\(([^()]+)\)/gi, 'e<sup>$1</sup>')
         .replace(/\^\(([^()]+)\)/g, '<sup>$1</sup>')
         .replace(/\^(-?[0-9a-zA-Z.]+)/g, '<sup>$1</sup>')
         .replace(/(\d)\s*\*\s*(\d)/g, '$1·$2')
         .replace(/\s*\*\s*/g, '');
    return `<span class="ds-expr-math-fallback">${h}</span>`;
  }

  function replaceCaretMarker(root) {
    // Strip marker from hidden MathML tree so screen readers ignore it
    const mml = root.querySelector('.katex-mathml');
    if (mml) {
      const mw = document.createTreeWalker(mml, NodeFilter.SHOW_TEXT, null);
      let mn;
      while ((mn = mw.nextNode())) {
        if (mn.nodeValue.indexOf('§') !== -1) mn.nodeValue = mn.nodeValue.replace(/§/g, '');
      }
    }
    // Replace marker inside the visible .katex-html tree with the blinking fake caret
    const targetRoot = root.querySelector('.katex-html') || root;
    const walker = document.createTreeWalker(targetRoot, NodeFilter.SHOW_TEXT, null);
    const matches = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.indexOf('§') !== -1) matches.push(node);
    }
    let replaced = false;
    matches.forEach(n => {
      const parts = n.nodeValue.split('§');
      const frag = document.createDocumentFragment();
      parts.forEach((p, idx) => {
        if (p) frag.appendChild(document.createTextNode(p));
        if (idx < parts.length - 1 && !replaced) {
          const caret = document.createElement('span');
          caret.className = 'ds-live-caret';
          frag.appendChild(caret);
          replaced = true;
        }
      });
      n.parentNode.replaceChild(frag, n);
    });
    return replaced;
  }

  // Atomic math function tokens: sin(, cos(, exp(, sqrt(, ln(, log(, pi, tau, ...
  const _ATOMIC_FN_LIST = 'arcsinh|arccosh|arctanh|arcsin|arccos|arctan|arccot|arcsec|arccsc|asinh|acosh|atanh|asin|acos|atan|acot|asec|acsc|sinh|cosh|tanh|coth|sech|csch|sqrt|cbrt|floor|ceil|round|sign|log2|min|max|mod|sin|cos|tan|cot|sec|csc|abs|log|exp|ln';
  function getAtomicTokens(str) {
    const tokens = [];
    const s = String(str || '');
    const re = new RegExp(`(${_ATOMIC_FN_LIST})\\s*\\(|(?<![a-zA-Z])(${_ATOMIC_FN_LIST})(?![a-zA-Z])|(?<![a-zA-Z])(?:pi|tau)(?![a-zA-Z])`, 'gi');
    let m;
    while ((m = re.exec(s)) !== null) {
      tokens.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    }
    return tokens;
  }
  function snapPosOutsideToken(str, pos, dir = 0) {
    const tokens = getAtomicTokens(str);
    for (const tk of tokens) {
      if (pos > tk.start && pos < tk.end) {
        if (dir < 0) return tk.start;
        if (dir > 0) return tk.end;
        return (pos - tk.start <= tk.end - pos) ? tk.start : tk.end;
      }
    }
    // Never trap the caret between '^' and '(' (e.g. x^|(77))
    const powBefore = str.slice(0, pos).match(/\^\s*$/);
    if (powBefore && str[pos] === '(') {
      return dir < 0 ? pos - powBefore[0].length : pos + 1;
    }
    return pos;
  }
  function findTokenEndingAt(str, pos) {
    return getAtomicTokens(str).find(tk => pos === tk.end || (pos > tk.start && pos < tk.end)) || null;
  }
  function findTokenStartingAt(str, pos) {
    return getAtomicTokens(str).find(tk => pos === tk.start || (pos > tk.start && pos < tk.end)) || null;
  }

  function renderMathEl(el, raw, isEditing = false, cursorPos = null) {
    const full = String(raw || '');
    const txt = full.trim();
    if (!txt) {
      el.innerHTML = isEditing
        ? '<span class="ds-live-caret"></span><span class="ds-expr-placeholder" style="margin-left:4px">Nhập biểu thức, điểm (2, 3) hoặc bất phương trình…</span>'
        : __t('s.f2bd764e');
      return;
    }
    const rawPos = (typeof cursorPos === 'number' && isFinite(cursorPos))
      ? Math.max(0, Math.min(full.length, cursorPos))
      : full.length;
    const cPos = isEditing ? snapPosOutsideToken(full, rawPos, 0) : rawPos;
    const withMark = isEditing ? (full.slice(0, cPos) + '§' + full.slice(cPos)) : full;
    // Handle empty ^() gracefully so KaTeX renders an exponent box cleanly
    const cleanMark = withMark.replace(/\^\s*\(\s*\)/g, '^{}');
    const io = window.MathTextIO;
    const safeForKatex = io ? io.isSafeForKatex(txt) : true;
    const latex = safeForKatex ? String(exprToLatex(cleanMark) || '').replace(/§/g, ' \\text{§} ') : '';
    if (safeForKatex && latex && window.katex && typeof window.katex.render === 'function') {
      try {
        window.katex.render(latex, el, { throwOnError: false, displayMode: false });
        const failed = io ? io.hasKatexRenderError(el, txt) : !!el.querySelector('.katex-error');
        if (!failed) {
          if (isEditing && !replaceCaretMarker(el)) {
            const caret = document.createElement('span');
            caret.className = 'ds-live-caret';
            (el.querySelector('.katex-html') || el).appendChild(caret);
          }
          return;
        }
      } catch (e) {}
    }
    if (isEditing) {
      el.innerHTML = prettyFallbackHtml(full.slice(0, cPos)) + '<span class="ds-live-caret"></span>' + prettyFallbackHtml(full.slice(cPos));
    } else {
      el.innerHTML = prettyFallbackHtml(txt);
    }
  }


  function injectModals() {
    if (document.getElementById('desmosModal')) return;

    const presetOpts = Object.entries(PRESETS)
      .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
      .join('');

    const chemCards = CHEM_SIMS.map(s => __t('s.db8ef8a3', s.id, s.title, s.sub)).join('');

    const wrap = document.createElement('div');
    wrap.innerHTML = __t('s.2fd3728c', presetOpts, CHEM_SIMS.length, chemCards);
    wrap.querySelectorAll('.rf-head').forEach(head => {
      const back = head.querySelector('.rf-back-btn');
      const actions = head.querySelector('.rf-head-actions');
      if (back && actions) {
        actions.appendChild(back);
      }
    });
    const dsSidebar = wrap.querySelector('.ds-sidebar');
    if (dsSidebar && !dsSidebar.querySelector('.ds-watermark')) {
      const wm = document.createElement('div');
      wm.className = 'ds-watermark';
      wm.setAttribute('aria-hidden', 'true');
      wm.innerHTML = `<svg class="ds-wm-logo" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="32" rx="24" ry="9.5" stroke="currentColor" stroke-width="2.6" transform="rotate(0 32 32)"/><ellipse cx="32" cy="32" rx="24" ry="9.5" stroke="currentColor" stroke-width="2.6" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="24" ry="9.5" stroke="currentColor" stroke-width="2.6" transform="rotate(-60 32 32)"/><circle cx="32" cy="32" r="4.5" fill="currentColor"/><circle cx="55" cy="32" r="2.4" fill="currentColor"/><circle cx="20.5" cy="12.5" r="2.2" fill="currentColor"/></svg><span class="ds-wm-text">Physics Space</span>`;
      dsSidebar.appendChild(wm);
    }
    document.body.appendChild(wrap);
  }

  function initDesmos() {
    const modal = document.getElementById('desmosModal');
    const exprListEl = document.getElementById('dsExprList');
    const slidersEl = document.getElementById('dsSliders');
    const canvas = document.getElementById('dsCanvas');
    const stage = document.getElementById('dsStage');
    const statusEl = document.getElementById('dsStatus');
    const presetSel = document.getElementById('dsPresetSelect');
    if (!modal || !canvas || !stage) return;
    if (presetSel.options.length === 1) {
      for (const [key, preset] of Object.entries(PRESETS)) {
        const label = /^s\.[0-9a-f]{8}$/.test(preset.label) ? preset.exprs[0] : preset.label;
        presetSel.add(new Option(label, key));
      }
    }
    const ctx = canvas.getContext('2d');

    let nextId = 1;
    let exprs = [
      { id: nextId++, text: 'a*sin(b*x + c)', color: COLORS[0], visible: true },
      { id: nextId++, text: 'a*b*cos(b*x + c)', color: COLORS[1], visible: true }
    ];
    let params = { a: 2, b: 1, c: 0 };
    let playingParams = {};
    let paramCfg = {};
    let view = { cx: 0, cy: 0, scale: 52, scaleX: 52, scaleY: 52 }; // px per unit
    let lockAxisRatio = true;
    const getSX = () => (Number.isFinite(view.scaleX) && view.scaleX > 0 ? view.scaleX : view.scale);
    const getSY = () => (Number.isFinite(view.scaleY) && view.scaleY > 0 ? view.scaleY : view.scale);
    const clampScale = (s) => Math.min(Math.max(s, 4), 2000);
    function syncScaleInputs() {
      const sxIn = document.getElementById('dsSetScaleX');
      const syIn = document.getElementById('dsSetScaleY');
      const lkChk = document.getElementById('dsSetLockRatio');
      if (sxIn && document.activeElement !== sxIn) sxIn.value = Number(getSX().toFixed(1));
      if (syIn && document.activeElement !== syIn) syIn.value = Number(getSY().toFixed(1));
      if (lkChk) lkChk.checked = lockAxisRatio;
    }
    function setViewScales(sx, sy) {
      const nextX = clampScale(sx);
      const nextY = clampScale(sy);
      view.scaleX = nextX;
      view.scaleY = nextY;
      view.scale = nextX;
      syncScaleInputs();
    }
    let showMajorGrid = true;
    let showMinorGrid = true;
    let showAxisNumbers = true;
    let showXAxis = true;
    let showYAxis = true;
    let showArrows = false;
    let xLabel = 'x';
    let yLabel = 'y';
    let showIntersections = true;
    let showKeyPoints = true;
    let pointDropMode = false;
    let snapToInteger = true;
    let lastIntersections = [];
    let lastKeyPoints = [];
    let lastPlottedPoints = [];
    let draggingPoint = null;
    let lockedInter = null;
    let focusCycleIdx = 0;
    let focusedId = exprs[0].id;
    let hoverPx = null;
    let drag = null;
    let animRaf = null;
    let lastTs = 0;

    function isDark() { return document.body.classList.contains('dark'); }

    let _lastStageW = 0, _lastStageH = 0, _drawRaf = null;
    function drawCached() {
      if (_lastStageW > 10 && _lastStageH > 10) {
        draw(_lastStageW, _lastStageH);
      } else {
        resize();
      }
    }
    function scheduleDraw(w, h) {
      if (w > 10 && h > 10) { _lastStageW = w; _lastStageH = h; }
      if (_drawRaf) return;
      _drawRaf = requestAnimationFrame(() => {
        _drawRaf = null;
        drawCached();
      });
    }

    function resize() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(10, Math.round(rect.width));
      const h = Math.max(10, Math.round(rect.height));
      _lastStageW = w;
      _lastStageH = h;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(w, h);
    }

    function toX(x, w) { return w / 2 + (x - view.cx) * getSX(); }
    function toY(y, h) { return h / 2 - (y - view.cy) * getSY(); }
    function fromX(px, w) { return view.cx + (px - w / 2) / getSX(); }
    function fromY(py, h) { return view.cy - (py - h / 2) / getSY(); }

    function compileAll() {
      const allParams = new Set();
      exprs.forEach(item => {
        const c = compileExpr(item.text);
        item.compiled = c;
        const stCol = c?.style?.color || c?.style?.fillColor;
        if (stCol && item.color !== stCol) item.color = stCol;
        if (c.params) c.params.forEach(k => allParams.add(k));
      });
      // Sync params map
      allParams.forEach(k => {
        if (typeof params[k] !== 'number') params[k] = 1;
      });
      Object.keys(params).forEach(k => {
        if (!allParams.has(k)) { delete params[k]; delete playingParams[k]; }
      });
      renderSliders(Array.from(allParams).sort());
      if (modal.classList.contains('open') && !modal.classList.contains('is-formulas-tab')) {
        syncDesmosHash(false);
      }
    }

    let _desmosHashTimer = null;
    function buildDesmosHash() {
      if (modal.classList.contains('is-formulas-tab')) return '#math/formulas';
      const activeExprs = exprs.map(it => String(it.text || '').trim()).filter(Boolean);
      if (!activeExprs.length) return '#math';
      if (activeExprs.length > 60) return '#math';
      const qp = new URLSearchParams();
      activeExprs.forEach(fn => qp.append('fn', fn));
      const str = '#math?' + qp.toString();
      return str.length > 12000 ? '#math' : str;
    }
    function syncDesmosHash(immediate = false) {
      if (typeof window.__setRouteHash__ !== 'function') return;
      if (_desmosHashTimer) { clearTimeout(_desmosHashTimer); _desmosHashTimer = null; }
      const apply = () => {
        if (!modal.classList.contains('open')) return;
        window.__setRouteHash__(buildDesmosHash());
        try { autoSaveWorkspace(); } catch (_) {}
      };
      if (immediate) apply();
      else _desmosHashTimer = setTimeout(apply, 150);
    }
    function loadExprsFromHash() {
      const parsed = window.__parseRouteParams__?.();
      if (!parsed) return false;
      const fns = [];
      const addAll = (paramsObj) => {
        if (!paramsObj) return;
        for (const k of ['fn', 'expr', 'f']) {
          paramsObj.getAll(k).forEach(v => {
            const t = String(v || '').trim();
            if (t) fns.push(t);
          });
        }
      };
      addAll(parsed.hashParams);
      if (!fns.length) addAll(parsed.searchParams);
      if (!fns.length) return false;
      exprs = fns.map((text, idx) => ({
        id: nextId++,
        text,
        color: COLORS[idx % COLORS.length],
        visible: true
      }));
      focusedId = exprs[0]?.id || null;
      return true;
    }
    function restoreUnderlyingHash() {
      if (typeof window.__setRouteHash__ !== 'function') return;
      const actId = window.__getActiveSimId__?.();
      const slug = (actId && typeof window.__simToSlug__ === 'function') ? window.__simToSlug__(actId) : '';
      window.__setRouteHash__(slug ? ('#sim=' + slug) : '#home');
    }
    window.__syncDesmosHash__ = syncDesmosHash;

    function renderSliders(keys) {
      if (!Array.isArray(keys)) {
        const s = new Set();
        exprs.forEach(it => (it.compiled?.params || []).forEach(k => s.add(k)));
        keys = [...s];
      }
      slidersEl.innerHTML = '';
      const SVG_BOUNCE = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 8 3 12 7 16"/><polyline points="17 8 21 12 17 16"/><line x1="3" y1="12" x2="21" y2="12"/></svg>';
      const SVG_LOOP = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
      const SVG_ONCE = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="12" x2="17" y2="12"/><polyline points="13 8 17 12 13 16"/><line x1="20" y1="6" x2="20" y2="18"/></svg>';
      const SVG_REV = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
      const SVG_FWD = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
      const SVG_CHEV = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
      const modeMeta = {
        bounce: { icon: SVG_BOUNCE, title: 'Chế độ: Qua lại (min ↔ max)' },
        loop:   { icon: SVG_LOOP, title: 'Chế độ: Một chiều lặp lại (min → max)' },
        once:   { icon: SVG_ONCE, title: 'Chế độ: Chạy một lần (dừng ở max)' }
      };
      const modeOrder = ['bounce', 'loop', 'once'];
      if (keys.length >= 2) {
        const allPlaying = keys.every(k => !!playingParams[k]);
        const syncBar = document.createElement('div');
        syncBar.className = 'ds-slider-sync-bar';
        syncBar.innerHTML = `
          <span class="ds-slider-sync-label">${keys.length} tham số</span>
          <button type="button" class="ds-slider-sync-btn${allPlaying ? ' active' : ''}" id="dsPlayAllParamsBtn" title="${allPlaying ? 'Dừng tất cả tham số' : 'Chạy đồng bộ tất cả tham số'}">
            ${allPlaying ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>' : '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>'}
            <span>${allPlaying ? 'Dừng tất cả' : 'Chạy tất cả'}</span>
          </button>
        `;
        syncBar.querySelector('#dsPlayAllParamsBtn')?.addEventListener('click', () => {
          if (keys.every(k => !!playingParams[k])) {
            keys.forEach(k => { delete playingParams[k]; });
          } else {
            keys.forEach(k => {
              const c = paramCfg[k] || { min: -10, max: 10, step: 0.05, speed: 1, mode: 'bounce' };
              if (c.mode === 'once' && (params[k] ?? c.min) >= c.max) params[k] = c.min;
              playingParams[k] = c.dir === -1 ? -1 : 1;
            });
          }
          renderSliders(keys);
          ensureAnim();
        });
        slidersEl.appendChild(syncBar);
      }
      keys.forEach(k => {
        if (!paramCfg[k]) paramCfg[k] = { min: -10, max: 10, step: 0.05, speed: 1, mode: 'bounce', dir: 1 };
        if (!paramCfg[k].mode) paramCfg[k].mode = 'bounce';
        if (paramCfg[k].dir !== -1) paramCfg[k].dir = 1;
        const cfg = paramCfg[k];
        const m = modeMeta[cfg.mode] || modeMeta.bounce;
        const val = params[k] ?? 1;
        const item = document.createElement('div');
        item.className = 'ds-slider-item';
        const isPlay = !!playingParams[k];
        const curDir = playingParams[k] || cfg.dir || 1;
        const fmtSpd = (sp) => (Number.isFinite(sp) ? Number(sp.toPrecision(4)).toString() : '1');
        const spdValues = [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 4, 10];
        const spdMenuHtml = spdValues.map(sp =>
          `<button type="button" class="ds-spd-opt${Math.abs(cfg.speed - sp) < 1e-9 ? ' is-selected' : ''}" data-spd-val="${sp}">${sp}×</button>`
        ).join('') + `
          <div class="ds-spd-custom">
            <input type="number" class="ds-spd-inp" data-spd-custom="${k}" min="0.0001" max="100" step="any" value="${fmtSpd(cfg.speed)}" placeholder="${T('ui.dsCustomSpeed')}" title="${T('ui.dsCustomSpeedTitle')}" aria-label="${T('ui.dsCustomSpeedAria')} ${k}">
            <span>×</span>
          </div>`;
        item.innerHTML = `
          <div class="ds-slider-head">
            <span><code>${k}</code> = <span data-pv="${k}">${val.toFixed(2)}</span></span>
            <div class="ds-slider-head-ctrls">
              <button type="button" class="ds-slider-dir${curDir < 0 ? ' is-rev' : ''}" data-pdir="${k}" title="${curDir < 0 ? 'Đang chạy ngược — bấm để đảo chiều' : 'Đang chạy xuôi — bấm để đảo chiều'}" aria-label="Đảo chiều ${k}">${curDir < 0 ? SVG_REV : SVG_FWD}</button>
              <button type="button" class="ds-slider-mode ${cfg.mode !== 'bounce' ? 'is-oneway' : ''}" data-pmode="${k}" title="${m.title}">${m.icon}</button>
              <div class="ds-spd-picker" data-spd-wrap="${k}">
                <button type="button" class="ds-spd-btn" title="${T('ui.sliderSpeed')}" aria-haspopup="listbox" aria-expanded="false"><span>${fmtSpd(cfg.speed)}×</span>${SVG_CHEV}</button>
                <div class="ds-spd-menu" role="listbox" hidden>${spdMenuHtml}</div>
              </div>
            </div>
          </div>
          <div class="ds-slider-ctrl">
            <button type="button" class="ds-slider-play ${isPlay ? 'playing' : ''}" data-pp="${k}" title="${T('ui.playPause')} ${k}" aria-label="${T('ui.playPause')} ${k}"></button>
            <input type="range" class="ds-slider-range" min="${cfg.min}" max="${cfg.max}" step="${cfg.step}" value="${val}" data-pr="${k}">
          </div>
          <div class="ds-slider-bounds">
            <label>${T('ui.min')} <input type="number" step="any" data-pmin="${k}" value="${cfg.min}"></label>
            <label>${T('ui.max')} <input type="number" step="any" data-pmax="${k}" value="${cfg.max}"></label>
            <label>${T('ui.step')} <input type="number" step="any" min="0.0001" data-pstep="${k}" value="${cfg.step}"></label>
          </div>
        `;
        const rng = item.querySelector('[data-pr]');
        rng.addEventListener('input', (e) => {
          params[k] = parseFloat(e.target.value);
          const lbl = item.querySelector(`[data-pv="${k}"]`);
          if (lbl) lbl.textContent = params[k].toFixed(2);
          resize();
        });
        item.querySelector('[data-pdir]').addEventListener('click', (e) => {
          cfg.dir = (cfg.dir === -1) ? 1 : -1;
          if (playingParams[k]) playingParams[k] = cfg.dir;
          const btn = e.currentTarget;
          btn.classList.toggle('is-rev', cfg.dir < 0);
          btn.innerHTML = cfg.dir < 0 ? SVG_REV : SVG_FWD;
          btn.title = cfg.dir < 0 ? 'Đang chạy ngược — bấm để đảo chiều' : 'Đang chạy xuôi — bấm để đảo chiều';
        });
        item.querySelector('[data-pmode]').addEventListener('click', (e) => {
          const idx = modeOrder.indexOf(cfg.mode || 'bounce');
          cfg.mode = modeOrder[(idx + 1) % modeOrder.length];
          const next = modeMeta[cfg.mode];
          e.currentTarget.innerHTML = next.icon;
          e.currentTarget.title = next.title;
          e.currentTarget.classList.toggle('is-oneway', cfg.mode !== 'bounce');
        });
        const spdWrap = item.querySelector('.ds-spd-picker');
        const spdBtn = item.querySelector('.ds-spd-btn');
        const spdMenu = item.querySelector('.ds-spd-menu');
        spdBtn?.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = spdMenu.hidden;
          slidersEl.querySelectorAll('.ds-spd-menu').forEach(mm => { mm.hidden = true; });
          slidersEl.querySelectorAll('.ds-spd-btn').forEach(bb => bb.setAttribute('aria-expanded', 'false'));
          spdMenu.hidden = !willOpen;
          spdBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        });
        const spdCustomInp = spdMenu?.querySelector('.ds-spd-inp');
        const applySpeedVal = (raw, closeMenu = true) => {
          let sp = parseFloat(raw);
          if (!Number.isFinite(sp) || sp <= 0) return false;
          sp = Math.min(100, Math.max(0.0001, sp));
          cfg.speed = sp;
          const label = fmtSpd(sp);
          spdBtn.querySelector('span').textContent = label + '×';
          if (spdCustomInp) spdCustomInp.value = label;
          spdMenu.querySelectorAll('.ds-spd-opt').forEach(o => {
            o.classList.toggle('is-selected', Math.abs(parseFloat(o.dataset.spdVal) - sp) < 1e-9);
          });
          if (closeMenu) {
            spdMenu.hidden = true;
            spdBtn.setAttribute('aria-expanded', 'false');
          }
          return true;
        };
        spdMenu?.querySelectorAll('.ds-spd-opt').forEach(opt => {
          opt.addEventListener('click', (e) => {
            e.stopPropagation();
            applySpeedVal(opt.dataset.spdVal, true);
          });
        });
        spdCustomInp?.addEventListener('click', (e) => e.stopPropagation());
        spdCustomInp?.addEventListener('pointerdown', (e) => e.stopPropagation());
        spdCustomInp?.addEventListener('input', (e) => {
          applySpeedVal(e.target.value, false);
        });
        spdCustomInp?.addEventListener('change', (e) => {
          if (!applySpeedVal(e.target.value, false)) {
            e.target.value = fmtSpd(cfg.speed);
          }
        });
        spdCustomInp?.addEventListener('keydown', (e) => {
          e.stopPropagation();
          if (e.key === 'Enter') {
            e.preventDefault();
            applySpeedVal(e.target.value, true);
          } else if (e.key === 'Escape') {
            spdMenu.hidden = true;
            spdBtn.setAttribute('aria-expanded', 'false');
          }
        });
        item.querySelector('[data-pmin]').addEventListener('change', (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v) && v < cfg.max) {
            cfg.min = v; rng.min = v;
            if (params[k] < v) { params[k] = v; rng.value = v; item.querySelector(`[data-pv="${k}"]`).textContent = v.toFixed(2); }
            resize();
          }
        });
        item.querySelector('[data-pmax]').addEventListener('change', (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v) && v > cfg.min) {
            cfg.max = v; rng.max = v;
            if (params[k] > v) { params[k] = v; rng.value = v; item.querySelector(`[data-pv="${k}"]`).textContent = v.toFixed(2); }
            resize();
          }
        });
        item.querySelector('[data-pstep]').addEventListener('change', (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v) && v > 0) { cfg.step = v; rng.step = v; }
        });
        item.querySelector('[data-pp]').addEventListener('click', (e) => {
          if (playingParams[k]) {
            delete playingParams[k];
          } else {
            if (cfg.mode === 'once' && (params[k] ?? cfg.min) >= cfg.max) {
              params[k] = cfg.min;
              rng.value = cfg.min;
              const lbl = item.querySelector(`[data-pv="${k}"]`);
              if (lbl) lbl.textContent = cfg.min.toFixed(2);
              resize();
            }
            playingParams[k] = cfg.dir === -1 ? -1 : 1;
          }
          e.currentTarget.classList.toggle('playing', !!playingParams[k]);
          ensureAnim();
        });
        slidersEl.appendChild(item);
      });
    }

    let editingId = null;
    const undoStack = [];
    const redoStack = [];
    function snapshotExprs() {
      return exprs.map(e => ({
        id: e.id,
        text: e.text,
        color: e.color,
        visible: !!e.visible,
        locked: !!e.locked,
        note: e.note || '',
        showNote: !!e.showNote,
        showTable: !!e.showTable,
        tableXs: Array.isArray(e.tableXs) ? e.tableXs.slice() : undefined
      }));
    }
    function pushUndo() {
      undoStack.push(JSON.stringify(snapshotExprs()));
      if (undoStack.length > 40) undoStack.shift();
      redoStack.length = 0;
    }
    function restoreSnapshot(rawJson) {
      try {
        const arr = JSON.parse(rawJson);
        if (!Array.isArray(arr) || !arr.length) return;
        exprs = arr;
        nextId = Math.max(nextId, ...exprs.map(e => (e.id || 0) + 1));
        editingId = null;
        compileAll();
        renderExprList();
        resize();
      } catch (_) {}
    }
    function undoExprs() {
      if (!undoStack.length) return;
      redoStack.push(JSON.stringify(snapshotExprs()));
      restoreSnapshot(undoStack.pop());
    }
    function redoExprs() {
      if (!redoStack.length) return;
      undoStack.push(JSON.stringify(snapshotExprs()));
      restoreSnapshot(redoStack.pop());
    }

    // Inline SVG icons (no Unicode icons)
    const ICON_UNDO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>';
    const ICON_REDO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>';
    const ICON_EYE = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
    const ICON_EYE_OFF = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94"/><path d="M1 1l22 22"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 7 11 7a21.82 21.82 0 0 1-2.16 3.19"/></svg>';
    const ICON_LOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    const ICON_UNLOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>';
    const ICON_DUP = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    const ICON_UP = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
    const ICON_DOWN = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
    const ICON_NOTE = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    const ICON_TABLE = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="12" y1="9" x2="12" y2="21"/></svg>';
    const ICON_DEL = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

    function ensurePhase1Bar() {
      let bar = document.getElementById('dsPhase1Bar');
      if (!bar && exprListEl && exprListEl.parentNode) {
        bar = document.createElement('div');
        bar.id = 'dsPhase1Bar';
        bar.className = 'ds-p1-bar';
        exprListEl.parentNode.insertBefore(bar, exprListEl);
      }
      if (!bar) return;
      const allVis = exprs.length > 0 && exprs.every(e => e.visible);
      bar.innerHTML = `
        <div class="ds-p1-group">
          <button type="button" class="ds-p1-btn" id="dsUndoBtn" title="Hoàn tác (Alt+Z)" ${undoStack.length ? '' : 'disabled'}>${ICON_UNDO}</button>
          <button type="button" class="ds-p1-btn" id="dsRedoBtn" title="Làm lại (Alt+Y)" ${redoStack.length ? '' : 'disabled'}>${ICON_REDO}</button>
        </div>
        <div class="ds-p1-group">
          <button type="button" class="ds-p1-btn" id="dsToggleAllVisBtn" title="${allVis ? 'Ẩn tất cả đồ thị' : 'Hiện tất cả đồ thị'}">${allVis ? ICON_EYE : ICON_EYE_OFF}</button>
        </div>
      `;
      bar.querySelector('#dsUndoBtn')?.addEventListener('click', undoExprs);
      bar.querySelector('#dsRedoBtn')?.addEventListener('click', redoExprs);
      bar.querySelector('#dsToggleAllVisBtn')?.addEventListener('click', () => {
        pushUndo();
        const nextVis = !exprs.every(e => e.visible);
        exprs.forEach(e => { e.visible = nextVis; });
        renderExprList();
        resize();
      });
    }

    // Close custom speed dropdowns when clicking outside
    if (!window.__dsSpdDocBound__) {
      window.__dsSpdDocBound__ = true;
      document.addEventListener('click', () => {
        document.querySelectorAll('.ds-spd-menu').forEach(mm => { mm.hidden = true; });
        document.querySelectorAll('.ds-spd-btn').forEach(bb => bb.setAttribute('aria-expanded', 'false'));
        if (wsState.menuOpen) { wsState.menuOpen = false; ensureWorkspacePanel(); }
      });
      document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('open')) return;
        const k = e.key.toLowerCase();
        if (e.altKey && k === 'z' && !e.shiftKey) { e.preventDefault(); undoExprs(); }
        else if (e.altKey && (k === 'y' || (e.shiftKey && k === 'z'))) { e.preventDefault(); redoExprs(); }
        else if (e.altKey && k === 's') {
          e.preventDefault();
          const listNow = loadWorkspaces();
          const snap = serializeWorkspaceState('Lưu nhanh ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
          listNow.unshift(snap);
          saveWorkspaces(listNow.slice(0, 20));
          wsState.selectedId = snap.id;
          wsState.notice = 'Đã lưu nhanh: ' + snap.name;
          ensureWorkspacePanel();
        } else if (e.altKey && k === 'n') {
          e.preventDefault();
          addExpr('');
        } else if (e.altKey && k === 'r') {
          e.preventDefault();
          view = { cx: 0, cy: 0, scale: 52 };
          resize();
        }
      });
    }

    const AC_LIST = ['sin(', 'cos(', 'tan(', 'cot(', 'sec(', 'csc(', 'arcsin(', 'arccos(', 'arctan(', 'sinh(', 'cosh(', 'tanh(', 'asinh(', 'acosh(', 'atanh(', 'coth(', 'sech(', 'csch(', 'sqrt(', 'cbrt(', 'abs(', 'ln(', 'log(', 'log2(', 'exp(', 'floor(', 'ceil(', 'round(', 'sign(', 'min(', 'max(', 'mod(', 'pi', 'tau'];
    function renderAutocomplete(container, inp, item, mathEl) {
      if (!container) return;
      const pos = inp.selectionStart ?? inp.value.length;
      const left = inp.value.slice(0, pos);
      const m = left.match(/([a-zA-Z]{2,})$/);
      if (!m) { container.hidden = true; container.innerHTML = ''; return; }
      const q = m[1].toLowerCase();
      const matches = AC_LIST.filter(fn => fn.startsWith(q) && fn !== q && fn !== q + '(').slice(0, 6);
      if (!matches.length) { container.hidden = true; container.innerHTML = ''; return; }
      container.hidden = false;
      container.innerHTML = matches.map(fn => `<button type="button" class="ds-ac-chip" data-ac="${fn}">${fn}</button>`).join('');
      container.querySelectorAll('.ds-ac-chip').forEach(btn => {
        btn.addEventListener('mousedown', (ev) => {
          ev.preventDefault();
          const insert = btn.dataset.ac;
          const start = pos - q.length;
          const tail = insert.endsWith('(') ? ')' : '';
          const nextVal = inp.value.slice(0, start) + insert + tail + inp.value.slice(pos);
          const nextCaret = start + insert.length;
          inp.value = nextVal;
          item.text = nextVal;
          inp.setSelectionRange(nextCaret, nextCaret);
          container.hidden = true;
          container.innerHTML = '';
          renderMathEl(mathEl, item.text, true, nextCaret);
          compileAll();
          resize();
        });
      });
    }

    function renderExprList() {
      ensurePhase1Bar();
      ensureAnalysisPanel();
      ensureDataStatsPanel();
      ensureWorkspacePanel();
      exprListEl.innerHTML = '';
      exprs.forEach((item, idx) => {
        const isEditing = (editingId === item.id) && !item.locked;
        const isPt = !!(item.compiled && item.compiled.isPoints);
        const isIneq = !!(item.compiled && item.compiled.ineq);
        const isPw = !!(item.compiled && item.compiled.isPiecewise);
        const isParam = !!(item.compiled && item.compiled.isParametric);
        const isPolar = !!(item.compiled && item.compiled.isPolar);
        const isIneq2D = !!(item.compiled && item.compiled.isIneq2D);
        const isImp = !!(item.compiled && item.compiled.isImplicit && !isIneq2D);
        const isGeo = !!(item.compiled && item.compiled.isGeo);
        const isVF = !!(item.compiled && item.compiled.isVectorField);
        const hasDom = isParam || isPolar;
        if (hasDom) {
          if (!Number.isFinite(item.domMin)) item.domMin = 0;
          if (!Number.isFinite(item.domMax)) item.domMax = Number((Math.PI * 2).toFixed(4));
        }
        const canTable = !!(item.compiled && item.compiled.fn && !isPt);
        const row = document.createElement('div');
        row.className = 'ds-expr-row'
          + (item.visible ? '' : ' is-hidden')
          + (isEditing ? ' is-editing' : '')
          + (item.locked ? ' is-locked' : '');
        const badgeHtml = isPt
          ? '<span class="ds-expr-kind-badge">ĐIỂM</span>'
          : (isVF ? '<span class="ds-expr-kind-badge is-field">TRƯỜNG V</span>'
          : (isGeo ? '<span class="ds-expr-kind-badge is-geo">HÌNH HỌC</span>'
          : (isIneq2D ? '<span class="ds-expr-kind-badge is-ineq">BPT 2B</span>'
          : (isImp ? '<span class="ds-expr-kind-badge is-imp">ẨN</span>'
          : (isParam ? '<span class="ds-expr-kind-badge is-param">THAM SỐ</span>'
          : (isPolar ? '<span class="ds-expr-kind-badge is-polar">CỰC</span>'
          : (isIneq ? '<span class="ds-expr-kind-badge is-ineq">BPT</span>'
          : (isPw ? '<span class="ds-expr-kind-badge is-pw">TỪNG ĐOẠN</span>' : ''))))))));
        const domSym = isPolar ? 'θ' : 't';
        const domBarHtml = hasDom
          ? `<div class="ds-domain-bar"><label><input type="number" step="any" class="ds-dom-in" data-dom="min" value="${item.domMin}"></label><span>≤ <em>${domSym}</em> ≤</span><label><input type="number" step="any" class="ds-dom-in" data-dom="max" value="${item.domMax}"></label></div>`
          : '';
        const tblBtnHtml = canTable
          ? `<button type="button" class="ds-expr-tbl-btn${item.showTable ? ' active' : ''}" title="Bảng giá trị x | f(x)">${ICON_TABLE}</button>`
          : '';
        row.innerHTML = `
          <div class="ds-expr-gutter" title="Bấm để ẩn/hiện · Bấm chấm màu để đổi màu">
            <span class="ds-expr-idx">${idx + 1}</span>
            <span class="ds-color-wrap" title="Đổi màu">
              <span class="ds-swatch" style="background:${item.color};border-color:${item.color}"></span>
              <input type="color" class="ds-color-input" value="${item.color}" aria-label="Đổi màu ${idx + 1}">
            </span>
          </div>
          <div class="ds-expr-main">
            <div class="ds-expr-input-wrap">
              <div class="ds-expr-math-bar">
                ${badgeHtml}
                <div class="ds-expr-math" title="${item.locked ? 'Biểu thức đang khóa — mở khóa để chỉnh sửa' : 'Nhấn để chỉnh sửa (hiển thị LaTeX trực tiếp)'}"></div>
              </div>
              <div class="ds-expr-input-line">
                <input type="text" class="ds-expr-input" data-id="${item.id}" value="${item.text.replace(/"/g, '&quot;')}" ${item.locked ? 'readonly' : ''} placeholder="Ví dụ: x^2+y^2=9, r=2+cos(3*theta), (cos(t), sin(t))">
                ${tblBtnHtml}
                <button type="button" class="ds-expr-del" title="Xóa" ${item.locked ? 'disabled' : ''}>${ICON_DEL}</button>
              </div>
              <div class="ds-ac-bar" hidden></div>
            </div>
            ${domBarHtml}
            <div class="ds-expr-actions-bar">
              <button type="button" class="ds-expr-act" data-act="up" title="Di chuyển lên" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
              <button type="button" class="ds-expr-act" data-act="down" title="Di chuyển xuống" ${idx === exprs.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
              <button type="button" class="ds-expr-act" data-act="dup" title="Nhân bản biểu thức">${ICON_DUP}</button>
              <button type="button" class="ds-expr-act${item.showNote || item.note ? ' active' : ''}" data-act="note" title="Ghi chú">${ICON_NOTE}</button>
              <button type="button" class="ds-expr-act${item.locked ? ' active is-lock' : ''}" data-act="lock" title="${item.locked ? 'Mở khóa biểu thức' : 'Khóa biểu thức'}">${item.locked ? ICON_LOCK : ICON_UNLOCK}</button>
            </div>
            ${item.showNote ? `<input type="text" class="ds-expr-note" value="${String(item.note || '').replace(/"/g, '&quot;')}" placeholder="Ghi chú cho biểu thức này...">` : ''}
            ${item.compiled && item.compiled.error ? `<div class="ds-expr-err">${item.compiled.error}</div>` : ''}
            ${canTable && item.showTable ? '<div class="ds-table-box"></div>' : ''}
          </div>
        `;
        const mathEl = row.querySelector('.ds-expr-math');
        const inp = row.querySelector('.ds-expr-input');
        const acBar = row.querySelector('.ds-ac-bar');
        renderMathEl(mathEl, item.text, isEditing, isEditing ? inp.selectionStart : null);

        row.querySelectorAll('.ds-dom-in').forEach(dinp => {
          dinp.addEventListener('change', () => {
            const v = parseFloat(dinp.value);
            if (!Number.isFinite(v)) return;
            if (dinp.dataset.dom === 'min') item.domMin = v;
            else item.domMax = v;
            resize();
          });
        });

        const noteInp = row.querySelector('.ds-expr-note');
        noteInp?.addEventListener('input', (e) => {
          item.note = e.target.value;
        });

        row.querySelector('[data-act="up"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          if (idx <= 0) return;
          pushUndo();
          [exprs[idx - 1], exprs[idx]] = [exprs[idx], exprs[idx - 1]];
          renderExprList();
          resize();
        });
        row.querySelector('[data-act="down"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          if (idx >= exprs.length - 1) return;
          pushUndo();
          [exprs[idx + 1], exprs[idx]] = [exprs[idx], exprs[idx + 1]];
          renderExprList();
          resize();
        });
        row.querySelector('[data-act="dup"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          pushUndo();
          const clone = {
            id: nextId++,
            text: item.text,
            color: COLORS[(exprs.length) % COLORS.length],
            visible: true,
            locked: false,
            note: item.note || ''
          };
          exprs.splice(idx + 1, 0, clone);
          focusedId = clone.id;
          compileAll();
          renderExprList();
          resize();
        });
        row.querySelector('[data-act="note"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          item.showNote = !item.showNote;
          renderExprList();
        });
        row.querySelector('[data-act="lock"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          item.locked = !item.locked;
          if (item.locked && editingId === item.id) editingId = null;
          renderExprList();
        });

        const colorWrap = row.querySelector('.ds-color-wrap');
        const colorInp = row.querySelector('.ds-color-input');
        const swatchEl = row.querySelector('.ds-swatch');
        if (colorWrap) colorWrap.addEventListener('click', (e) => e.stopPropagation());
        if (colorInp) {
          colorInp.addEventListener('input', (e) => {
            item.color = e.target.value;
            if (swatchEl) {
              swatchEl.style.background = item.color;
              swatchEl.style.borderColor = item.color;
            }
            resize();
          });
        }
        row.querySelector('.ds-expr-gutter').addEventListener('click', () => {
          pushUndo();
          item.visible = !item.visible;
          row.classList.toggle('is-hidden', !item.visible);
          ensurePhase1Bar();
          resize();
        });
        const tblBtn = row.querySelector('.ds-expr-tbl-btn');
        if (tblBtn) {
          tblBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            item.showTable = !item.showTable;
            if (item.showTable && !Array.isArray(item.tableXs)) {
              item.tableXs = [-2, -1, 0, 1, 2];
            }
            renderExprList();
            resize();
          });
        }
        const tblBox = row.querySelector('.ds-table-box');
        if (tblBox && canTable && item.showTable) {
          const buildTable = () => {
            const xs = item.tableXs || [-2, -1, 0, 1, 2];
            const rowsHtml = xs.map((xv, ti) => {
              let yv = NaN;
              try { yv = item.compiled.fn(xv, params); } catch {}
              const yTxt = Number.isFinite(yv) ? fmtNum(yv) : '—';
              return `<tr><td><input type="number" step="any" data-ti="${ti}" value="${xv}"></td><td>${yTxt}</td></tr>`;
            }).join('');
            tblBox.innerHTML = `
              <table class="ds-table">
                <thead><tr><th>x</th><th>f(x)</th></tr></thead>
                <tbody>${rowsHtml}</tbody>
              </table>
              <div style="display:flex;gap:6px;margin-top:4px">
                <button type="button" class="ds-table-add" style="flex:1;margin-top:0">+ Thêm hàng x</button>
                <button type="button" class="ds-table-add ds-table-push" style="flex:1;margin-top:0;color:#059669;border-color:rgba(5,150,105,0.4)" title="${T('ui.dsPushStatsTitle')}">${T('ui.dsPushStats')}</button>
              </div>
            `;
            tblBox.querySelectorAll('input[data-ti]').forEach(tinp => {
              tinp.addEventListener('input', () => {
                const ti = parseInt(tinp.dataset.ti, 10);
                const nv = parseFloat(tinp.value);
                if (Number.isFinite(nv)) {
                  item.tableXs[ti] = nv;
                  buildTable();
                  resize();
                }
              });
            });
            tblBox.querySelector('.ds-table-add:not(.ds-table-push)')?.addEventListener('click', () => {
              const lastX = item.tableXs.length ? item.tableXs[item.tableXs.length - 1] : 0;
              item.tableXs.push(Number((lastX + 1).toFixed(2)));
              buildTable();
              resize();
            });
            tblBox.querySelector('.ds-table-push')?.addEventListener('click', () => {
              const pushed = [];
              (item.tableXs || []).forEach(xv => {
                let yv = NaN;
                try { yv = item.compiled.fn(xv, params); } catch {}
                if (Number.isFinite(xv) && Number.isFinite(yv)) {
                  pushed.push({ x: Number(xv.toPrecision(6)), y: Number(yv.toPrecision(6)) });
                }
              });
              if (!pushed.length) return;
              dataStatsCfg.rows = pushed;
              dataStatsCfg.open = true;
              dataStatsCfg.showScatter = true;
              ensureDataStatsPanel();
              resize();
            });
          };
          buildTable();
        }
        const syncCaret = () => {
          if (editingId === item.id) {
            if (inp.selectionStart === inp.selectionEnd) {
              const snapped = snapPosOutsideToken(inp.value, inp.selectionStart, 0);
              if (snapped !== inp.selectionStart) {
                inp.setSelectionRange(snapped, snapped);
              }
            }
            renderMathEl(mathEl, item.text, true, inp.selectionStart);
          }
        };
        mathEl.addEventListener('click', (ev) => {
          if (item.locked) return;
          const findPosAtClick = (targetEl, rawText, cx, cy) => {
            const full = String(rawText || '');
            if (!full.trim()) return 0;
            const cands = [];
            const seen = new Set();
            for (let i = 0; i <= full.length; i++) {
              const p = snapPosOutsideToken(full, i, 0);
              if (!seen.has(p)) { seen.add(p); cands.push(p); }
            }
            if (cands.length <= 1) return cands[0] || 0;
            // Create a hidden probe mirroring targetEl geometry so KaTeX caret rects match 1:1
            const rect = targetEl.getBoundingClientRect();
            const cs = window.getComputedStyle(targetEl);
            const probe = document.createElement('div');
            probe.className = targetEl.className;
            probe.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;font-size:${cs.fontSize};font-family:${cs.fontFamily};line-height:${cs.lineHeight};padding:${cs.padding};margin:0;border:0;visibility:hidden;pointer-events:none;z-index:-1;`;
            document.body.appendChild(probe);
            const measureDist = (pos) => {
              renderMathEl(probe, full, true, pos);
              const caret = probe.querySelector('.ds-live-caret');
              if (!caret) return Infinity;
              const cr = caret.getBoundingClientRect();
              const mx = cr.left + cr.width / 2;
              const my = cr.top + cr.height / 2;
              const dx = mx - cx;
              const dy = (my - cy) * 1.6;
              return dx * dx + dy * dy;
            };
            let bestPos = full.length;
            let bestDist = Infinity;
            // For very long expressions, sample evenly first then refine locally
            if (cands.length > 55) {
              const step = Math.ceil(cands.length / 40);
              let bestIdx = cands.length - 1;
              for (let k = 0; k < cands.length; k += step) {
                const d = measureDist(cands[k]);
                if (d < bestDist) { bestDist = d; bestIdx = k; bestPos = cands[k]; }
              }
              const lo = Math.max(0, bestIdx - step);
              const hi = Math.min(cands.length - 1, bestIdx + step);
              for (let k = lo; k <= hi; k++) {
                const d = measureDist(cands[k]);
                if (d < bestDist) { bestDist = d; bestPos = cands[k]; }
              }
            } else {
              for (const p of cands) {
                const d = measureDist(p);
                if (d < bestDist) { bestDist = d; bestPos = p; }
              }
            }
            probe.remove();
            return bestPos;
          };
          const targetPos = findPosAtClick(mathEl, item.text, ev.clientX, ev.clientY);
          if (editingId === item.id) {
            focusedId = item.id;
            inp.focus();
            inp.setSelectionRange(targetPos, targetPos);
            renderMathEl(mathEl, item.text, true, targetPos);
            return;
          }
          editingId = item.id;
          focusedId = item.id;
          renderExprList();
          const newInp = exprListEl.querySelector(`.ds-expr-input[data-id="${item.id}"]`);
          if (newInp) {
            newInp.focus();
            newInp.setSelectionRange(targetPos, targetPos);
            const nm = newInp.closest('.ds-expr-row')?.querySelector('.ds-expr-math');
            if (nm) renderMathEl(nm, item.text, true, targetPos);
          }
        });
        inp.addEventListener('focus', () => {
          if (item.locked) { inp.blur(); return; }
          editingId = item.id;
          focusedId = item.id;
          row.classList.add('is-editing');
          renderMathEl(mathEl, item.text, true, inp.selectionStart);
        });
        inp.addEventListener('input', () => {
          if (item.locked) return;
          item.text = inp.value;
          // Live Desmos-style direct LaTeX + fake cursor update on EVERY keystroke!
          renderMathEl(mathEl, item.text, true, inp.selectionStart);
          renderAutocomplete(acBar, inp, item, mathEl);
          compileAll();
          let errEl = row.querySelector('.ds-expr-err');
          if (item.compiled && item.compiled.error) {
            if (!errEl) {
              errEl = document.createElement('div');
              errEl.className = 'ds-expr-err';
              row.querySelector('.ds-expr-main').appendChild(errEl);
            }
            errEl.textContent = item.compiled.error;
          } else if (errEl) {
            errEl.remove();
          }
          resize();
        });
        inp.addEventListener('keyup', syncCaret);
        inp.addEventListener('mouseup', syncCaret);
        inp.addEventListener('select', syncCaret);
        inp.addEventListener('blur', () => {
          // Slight delay so keypad clicks don't collapse editing state prematurely
          setTimeout(() => {
            if (acBar) { acBar.hidden = true; acBar.innerHTML = ''; }
            const ae = document.activeElement;
            if (ae && ae.closest && (ae.closest('#dsKeypad') || ae.closest('#dsDesmosDock') || ae.closest('#dsFnPop') || ae === inp)) return;
            if (editingId === item.id) {
              editingId = null;
              renderMathEl(mathEl, item.text, false);
              row.classList.remove('is-editing');
            }
          }, 90);
        });
        inp.addEventListener('keydown', (e) => {
          if (item.locked) return;
          const sStart = inp.selectionStart;
          const sEnd = inp.selectionEnd;
          const hasSel = sStart !== sEnd;
          // Auto-closing brackets: "(" -> "()", ")" skips over existing ")"
          if (!e.ctrlKey && !e.metaKey && !e.altKey) {
            if (e.key === '(') {
              e.preventDefault();
              const sel = inp.value.slice(sStart, sEnd);
              inp.value = inp.value.slice(0, sStart) + '(' + sel + ')' + inp.value.slice(sEnd);
              inp.setSelectionRange(sStart + 1, sStart + 1 + sel.length);
              inp.dispatchEvent(new Event('input', { bubbles: true }));
              return;
            }
            if (e.key === ')' && !hasSel && inp.value[sStart] === ')') {
              e.preventDefault();
              inp.setSelectionRange(sStart + 1, sStart + 1);
              renderMathEl(mathEl, item.text, true, sStart + 1);
              return;
            }
            if (e.key === 'Tab' && acBar && !acBar.hidden) {
              const firstChip = acBar.querySelector('.ds-ac-chip');
              if (firstChip) {
                e.preventDefault();
                firstChip.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
                return;
              }
            }
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            editingId = null;
            if (acBar) { acBar.hidden = true; acBar.innerHTML = ''; }
            renderMathEl(mathEl, item.text, false);
            row.classList.remove('is-editing');
            inp.blur();
            return;
          }
          if (!hasSel && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
            if (e.key === 'ArrowLeft') {
              const powL = inp.value.slice(0, sStart).match(/\^\s*\($/);
              if (powL) {
                const np = sStart - powL[0].length;
                e.preventDefault();
                inp.setSelectionRange(np, np);
                renderMathEl(mathEl, item.text, true, np);
                return;
              }
              const tk = findTokenEndingAt(inp.value, sStart);
              if (tk) {
                e.preventDefault();
                inp.setSelectionRange(tk.start, tk.start);
                renderMathEl(mathEl, item.text, true, tk.start);
                return;
              }
            } else if (e.key === 'ArrowRight') {
              const powR = inp.value.slice(sStart).match(/^\^\s*\(/);
              if (powR) {
                const np = sStart + powR[0].length;
                e.preventDefault();
                inp.setSelectionRange(np, np);
                renderMathEl(mathEl, item.text, true, np);
                return;
              }
              const tk = findTokenStartingAt(inp.value, sStart);
              if (tk) {
                e.preventDefault();
                inp.setSelectionRange(tk.end, tk.end);
                renderMathEl(mathEl, item.text, true, tk.end);
                return;
              }
            } else if (e.key === 'Backspace') {
              const powEmpty = inp.value.slice(0, sStart).match(/\^\s*\($/);
              if (powEmpty && inp.value[sStart] === ')') {
                const np = sStart - powEmpty[0].length;
                e.preventDefault();
                inp.value = inp.value.slice(0, np) + inp.value.slice(sStart + 1);
                inp.setSelectionRange(np, np);
                inp.dispatchEvent(new Event('input', { bubbles: true }));
                return;
              }
              const tk = findTokenEndingAt(inp.value, sStart);
              if (tk) {
                e.preventDefault();
                inp.value = inp.value.slice(0, tk.start) + inp.value.slice(tk.end);
                inp.setSelectionRange(tk.start, tk.start);
                inp.dispatchEvent(new Event('input', { bubbles: true }));
                return;
              }
            } else if (e.key === 'Delete') {
              const tk = findTokenStartingAt(inp.value, sStart);
              if (tk) {
                e.preventDefault();
                inp.value = inp.value.slice(0, tk.start) + inp.value.slice(tk.end);
                inp.setSelectionRange(tk.start, tk.start);
                inp.dispatchEvent(new Event('input', { bubbles: true }));
                return;
              }
            }
          }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
            setTimeout(syncCaret, 0);
          }
        });
        row.querySelector('.ds-expr-del').addEventListener('click', () => {
          if (item.locked) return;
          pushUndo();
          if (exprs.length === 1) {
            item.text = '';
          } else {
            exprs = exprs.filter(x => x.id !== item.id);
          }
          if (editingId === item.id) editingId = null;
          compileAll();
          renderExprList();
          resize();
        });
        exprListEl.appendChild(row);
      });
    }

    // ===== Phase 3/5: Graph Analysis & Interactive Calculus =====
    const analysisCfg = {
      open: false,
      showDeriv1: false,
      showDeriv2: false,
      showTangent: false,
      showNormal: false,
      showIntegral: false,
      showBetween: false,
      x0: 1,
      a: -2,
      b: 2
    };
    function getAnalysisTarget() {
      const f = exprs.find(e => e.id === focusedId && e.visible && e.compiled?.fn && !e.compiled.isPoints && !e.compiled.ineq);
      if (f) return f;
      return exprs.find(e => e.visible && e.compiled?.fn && !e.compiled.isPoints && !e.compiled.ineq) || null;
    }
    function getSecondAnalysisTarget(first) {
      if (!first) return null;
      return exprs.find(e => e.id !== first.id && e.visible && e.compiled?.fn && !e.compiled.isPoints && !e.compiled.ineq) || null;
    }
    function numDeriv1(fn, x) {
      const h = 1e-4;
      let y1, y2;
      try { y1 = fn(x + h, params); y2 = fn(x - h, params); } catch { return NaN; }
      if (!Number.isFinite(y1) || !Number.isFinite(y2)) return NaN;
      return (y1 - y2) / (2 * h);
    }
    function numDeriv2(fn, x) {
      const h = 1e-3;
      let yp, y0, ym;
      try { yp = fn(x + h, params); y0 = fn(x, params); ym = fn(x - h, params); } catch { return NaN; }
      if (!Number.isFinite(yp) || !Number.isFinite(y0) || !Number.isFinite(ym)) return NaN;
      return (yp - 2 * y0 + ym) / (h * h);
    }
    function simpsonIntegral(fn, a, b, n = 120) {
      if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
      if (a === b) return 0;
      const sign = b < a ? -1 : 1;
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const N = n % 2 === 0 ? n : n + 1;
      const h = (hi - lo) / N;
      let sum = 0;
      for (let i = 0; i <= N; i++) {
        let y; try { y = fn(lo + i * h, params); } catch { return NaN; }
        if (!Number.isFinite(y)) return NaN;
        const coef = (i === 0 || i === N) ? 1 : (i % 2 === 1 ? 4 : 2);
        sum += coef * y;
      }
      return sign * (h / 3) * sum;
    }
    function findInflectionPoints(fn, xMin, xMax) {
      const pts = [];
      const steps = 160;
      const dx = (xMax - xMin) / steps;
      let px = xMin, pd2 = numDeriv2(fn, px);
      for (let i = 1; i <= steps; i++) {
        const cx = xMin + i * dx;
        const cd2 = numDeriv2(fn, cx);
        if (Number.isFinite(pd2) && Number.isFinite(cd2) && pd2 * cd2 < 0 && Math.abs(cd2 - pd2) < 1e4) {
          let lo = px, hi = cx, vLo = pd2;
          for (let it = 0; it < 14; it++) {
            const m = 0.5 * (lo + hi);
            const vm = numDeriv2(fn, m);
            if (!Number.isFinite(vm)) break;
            if (vLo * vm > 0) { lo = m; vLo = vm; } else hi = m;
          }
          const ix = 0.5 * (lo + hi);
          let iy; try { iy = fn(ix, params); } catch { iy = NaN; }
          if (Number.isFinite(iy) && (!pts.length || Math.abs(ix - pts[pts.length - 1].x) > dx * 1.5)) {
            pts.push({ x: ix, y: iy });
          }
        }
        px = cx; pd2 = cd2;
      }
      return pts.slice(0, 8);
    }
    function findAsymptotes(fn, xMin, xMax) {
      const vertical = [];
      const horizontal = [];
      const steps = 260;
      const dx = (xMax - xMin) / steps;
      let py = NaN;
      for (let i = 0; i <= steps; i++) {
        const cx = xMin + i * dx;
        let cy; try { cy = fn(cx, params); } catch { cy = NaN; }
        if (Number.isFinite(py) && Number.isFinite(cy) && py * cy < 0 && Math.abs(cy - py) > 40 && Math.abs(cy) > 10 && Math.abs(py) > 10) {
          const vx = cx - dx * 0.5;
          if (!vertical.length || Math.abs(vx - vertical[vertical.length - 1]) > dx * 3) {
            vertical.push(vx);
          }
        }
        py = cy;
      }
      try {
        const rp1 = fn(1e4, params), rp2 = fn(5e4, params);
        if (Number.isFinite(rp1) && Number.isFinite(rp2) && Math.abs(rp2 - rp1) < 1e-2 && Math.abs(rp2) < 1e4) {
          horizontal.push(Number(rp2.toFixed(4)));
        }
        const rn1 = fn(-1e4, params), rn2 = fn(-5e4, params);
        if (Number.isFinite(rn1) && Number.isFinite(rn2) && Math.abs(rn2 - rn1) < 1e-2 && Math.abs(rn2) < 1e4) {
          const v = Number(rn2.toFixed(4));
          if (!horizontal.some(h => Math.abs(h - v) < 0.01)) horizontal.push(v);
        }
      } catch (_) {}
      return { vertical: vertical.slice(0, 6), horizontal: horizontal.slice(0, 4) };
    }
    let toolsDrawerOpen = false;
    let toolsExpanded = false;
    function syncToolsUi() {
      const area = document.getElementById('dsToolsArea');
      const backdrop = document.getElementById('dsToolsBackdrop');
      const expBtn = document.getElementById('dsToolsExpandBtn');
      const trigBtn = document.getElementById('dsToolsRightBtn');
      if (area) {
        area.hidden = !toolsDrawerOpen;
        area.classList.toggle('is-open', toolsDrawerOpen);
        area.classList.toggle('is-expanded', toolsDrawerOpen && toolsExpanded);
      }
      if (backdrop) {
        backdrop.hidden = !(toolsDrawerOpen && toolsExpanded);
      }
      if (modal) {
        modal.classList.toggle('is-tools-expanded', toolsDrawerOpen && toolsExpanded);
        modal.classList.toggle('is-tools-drawer-open', toolsDrawerOpen);
      }
      if (trigBtn) {
        trigBtn.classList.toggle('active', toolsDrawerOpen);
        trigBtn.setAttribute('aria-expanded', toolsDrawerOpen ? 'true' : 'false');
      }
      if (expBtn) {
        const ICON_EXP = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
        const ICON_COL = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
        expBtn.innerHTML = toolsExpanded ? `${ICON_COL}<span>Thu gọn</span>` : `${ICON_EXP}<span>Mở rộng</span>`;
        expBtn.title = toolsExpanded ? 'Thu gọn về thanh bên phải (Esc)' : 'Mở rộng toàn khung đồ thị';
        expBtn.setAttribute('aria-expanded', toolsExpanded ? 'true' : 'false');
      }
    }
    function setToolsDrawerOpen(open) {
      toolsDrawerOpen = !!open;
      if (!toolsDrawerOpen) {
        toolsExpanded = false;
      } else if (!analysisCfg.open && !dataStatsCfg.open && !wsState.open) {
        analysisCfg.open = true;
        dataStatsCfg.open = true;
        wsState.open = true;
        ensureAnalysisPanel();
        ensureDataStatsPanel();
        ensureWorkspacePanel();
      }
      syncToolsUi();
      resize();
    }
    function setToolsExpanded(expanded) {
      toolsExpanded = !!expanded;
      if (toolsExpanded) {
        toolsDrawerOpen = true;
        if (!analysisCfg.open && !dataStatsCfg.open && !wsState.open) {
          analysisCfg.open = true;
          dataStatsCfg.open = true;
          wsState.open = true;
          ensureAnalysisPanel();
          ensureDataStatsPanel();
          ensureWorkspacePanel();
        }
      }
      syncToolsUi();
      resize();
    }
    window.__collapseDesmosTools__ = () => {
      if (toolsExpanded) {
        setToolsExpanded(false);
        return true;
      }
      if (toolsDrawerOpen) {
        setToolsDrawerOpen(false);
        return true;
      }
      return false;
    };
    function ensureToolsContainer() {
      const bodyEl = modal?.querySelector('.ds-body') || slidersEl?.closest('.ds-body');
      if (!bodyEl) return null;
      let trigBtn = document.getElementById('dsToolsRightBtn');
      const toolsBar = modal?.querySelector('.ds-tools');
      if (!trigBtn && toolsBar) {
        trigBtn = document.createElement('button');
        trigBtn.type = 'button';
        trigBtn.id = 'dsToolsRightBtn';
        trigBtn.className = 'ds-tool-btn ds-tools-adv-btn';
        trigBtn.title = 'Công cụ nâng cao (Phân tích, Dữ liệu, Workspace)';
        trigBtn.setAttribute('aria-expanded', 'false');
        trigBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
        trigBtn.addEventListener('click', () => setToolsDrawerOpen(!toolsDrawerOpen));
        toolsBar.appendChild(trigBtn);
      }
      let area = document.getElementById('dsToolsArea');
      if (!area) {
        area = document.createElement('div');
        area.id = 'dsToolsArea';
        area.className = 'ds-tools-area';
        area.hidden = true;
        const ICON_TOOLS = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
        const ICON_EXP = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
        area.innerHTML = `
          <div class="ds-tools-bar">
            <span class="ds-tools-bar-title">${ICON_TOOLS}<span>Công cụ nâng cao</span></span>
            <div class="ds-tools-bar-actions">
              <button type="button" class="ds-tools-expand-btn" id="dsToolsExpandBtn" title="Mở rộng toàn khung đồ thị" aria-expanded="false">${ICON_EXP}<span>Mở rộng</span></button>
              <button type="button" class="ds-tools-close-btn" id="dsToolsCloseBtn" title="Đóng bảng công cụ (Esc)" aria-label="Đóng">×</button>
            </div>
          </div>
          <div class="ds-tools-scroll" id="dsToolsScroll"></div>
        `;
        bodyEl.appendChild(area);
        area.querySelector('#dsToolsExpandBtn')?.addEventListener('click', () => {
          setToolsExpanded(!toolsExpanded);
        });
        area.querySelector('#dsToolsCloseBtn')?.addEventListener('click', () => {
          setToolsDrawerOpen(false);
        });
      } else if (area.parentNode !== bodyEl) {
        bodyEl.appendChild(area);
      }
      let backdrop = document.getElementById('dsToolsBackdrop');
      if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.id = 'dsToolsBackdrop';
        backdrop.className = 'ds-tools-backdrop';
        backdrop.hidden = true;
        backdrop.addEventListener('click', () => setToolsExpanded(false));
        bodyEl.appendChild(backdrop);
      }
      syncToolsUi();
      return area.querySelector('#dsToolsScroll');
    }
    function ensureAnalysisPanel() {
      const container = ensureToolsContainer();
      let box = document.getElementById('dsAnalysisBox');
      if (!box && container) {
        box = document.createElement('div');
        box.id = 'dsAnalysisBox';
        box.className = 'ds-analysis-box';
        container.appendChild(box);
      } else if (box && container && box.parentNode !== container) {
        container.insertBefore(box, container.firstChild);
      }
      if (!box) return;
      const ICON_CALC = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c3-7 6-7 9 0s6 7 9 0"/><line x1="4" y1="20" x2="20" y2="20"/></svg>';
      const target = getAnalysisTarget();
      const targetIdx = target ? (exprs.indexOf(target) + 1) : 0;
      box.innerHTML = `
        <button type="button" class="ds-analysis-toggle${analysisCfg.open ? ' open' : ''}" id="dsAnalysisToggle">
          <span class="ds-analysis-title">${ICON_CALC}<span>Phân tích giải tích</span>${targetIdx ? `<em class="ds-analysis-tag">#${targetIdx}</em>` : ''}</span>
          <span class="ds-analysis-chev">${ICON_DOWN}</span>
        </button>
        <div class="ds-analysis-body" ${analysisCfg.open ? '' : 'hidden'}>
          <div class="ds-analysis-checks">
            <label><input type="checkbox" data-acfg="showDeriv1" ${analysisCfg.showDeriv1 ? 'checked' : ''}><span class="ds-a-dot" style="background:#7c3aed"></span>f'(x)</label>
            <label><input type="checkbox" data-acfg="showDeriv2" ${analysisCfg.showDeriv2 ? 'checked' : ''}><span class="ds-a-dot" style="background:#d97706"></span>f''(x)</label>
            <label><input type="checkbox" data-acfg="showTangent" ${analysisCfg.showTangent ? 'checked' : ''}><span class="ds-a-dot" style="background:#0d9488"></span>Tiếp tuyến</label>
            <label><input type="checkbox" data-acfg="showNormal" ${analysisCfg.showNormal ? 'checked' : ''}><span class="ds-a-dot" style="background:#e11d48"></span>Pháp tuyến</label>
            <label><input type="checkbox" data-acfg="showIntegral" ${analysisCfg.showIntegral ? 'checked' : ''}><span class="ds-a-dot" style="background:#059669"></span>Tích phân</label>
            <label><input type="checkbox" data-acfg="showBetween" ${analysisCfg.showBetween ? 'checked' : ''}><span class="ds-a-dot" style="background:#0284c7"></span>${T('ui.dsAreaBetween')}</label>
          </div>
          <div class="ds-analysis-inputs">
            <label>x₀ <input type="number" step="any" data-anum="x0" value="${analysisCfg.x0}"></label>
            <label>a <input type="number" step="any" data-anum="a" value="${analysisCfg.a}"></label>
            <label>b <input type="number" step="any" data-anum="b" value="${analysisCfg.b}"></label>
          </div>
          <div class="ds-analysis-readout" id="dsAnalysisReadout">Chọn một hàm y = f(x) để phân tích.</div>
        </div>
      `;
      box.querySelector('#dsAnalysisToggle')?.addEventListener('click', () => {
        analysisCfg.open = !analysisCfg.open;
        ensureAnalysisPanel();
        resize();
      });
      box.querySelectorAll('[data-acfg]').forEach(cb => {
        cb.addEventListener('change', () => {
          analysisCfg[cb.dataset.acfg] = cb.checked;
          resize();
        });
      });
      box.querySelectorAll('[data-anum]').forEach(ni => {
        ni.addEventListener('change', () => {
          const v = parseFloat(ni.value);
          if (Number.isFinite(v)) {
            analysisCfg[ni.dataset.anum] = v;
            resize();
          }
        });
      });
    }
    function updateAnalysisReadout(target, fn, xMin, xMax, infl, asym) {
      if (!analysisCfg.open) return;
      const el = document.getElementById('dsAnalysisReadout');
      if (!el || !target) return;
      const d1 = numDeriv1(fn, analysisCfg.x0);
      const area = simpsonIntegral(fn, analysisCfg.a, analysisCfg.b);
      const lines = [];
      if (Number.isFinite(d1)) lines.push(`<div><b>f'(${fmtNum(analysisCfg.x0)})</b> = ${fmtNum(d1)}</div>`);
      if (Number.isFinite(area)) lines.push(`<div><b>∫[${fmtNum(analysisCfg.a)}, ${fmtNum(analysisCfg.b)}]</b> = ${fmtNum(area)}</div>`);
      if (analysisCfg.showBetween) {
        const bTarget = getSecondAnalysisTarget(target);
        if (bTarget) {
          const diffArea = simpsonIntegral((x, p) => Math.abs(fn(x, p) - bTarget.compiled.fn(x, p)), analysisCfg.a, analysisCfg.b);
          if (Number.isFinite(diffArea)) lines.push(`<div><b>∫|f−g|[${fmtNum(analysisCfg.a)}, ${fmtNum(analysisCfg.b)}]</b> = ${fmtNum(diffArea)}</div>`);
        }
      }
      if (infl.length) lines.push(`<div><b>Điểm uốn:</b> ${infl.slice(0, 3).map(p => `(${fmtNum(p.x)}, ${fmtNum(p.y)})`).join(', ')}</div>`);
      if (asym.vertical.length) lines.push(`<div><b>TCĐ:</b> ${asym.vertical.map(v => `x=${fmtNum(v)}`).join(', ')}</div>`);
      if (asym.horizontal.length) lines.push(`<div><b>TCN:</b> ${asym.horizontal.map(h => `y=${fmtNum(h)}`).join(', ')}</div>`);
      const nextHtml = lines.length ? lines.join('') : 'Chưa phát hiện điểm đặc biệt trong khung nhìn.';
      if (el.innerHTML !== nextHtml) el.innerHTML = nextHtml;
    }

    // ===== Phase 4/5: Data Table, Statistics & Regressions =====
    const dataStatsCfg = {
      open: false,
      showScatter: false,
      showLinear: false,
      showQuad: false,
      showExp: false,
      showLog: false,
      rows: [
        { x: 0, y: 1.1 },
        { x: 1, y: 2.3 },
        { x: 2, y: 3.0 },
        { x: 3, y: 4.4 },
        { x: 4, y: 5.1 }
      ]
    };
    function computeLinearReg(pts) {
      const n = pts.length;
      if (n < 2) return null;
      let sx = 0, sy = 0, sxx = 0, sxy = 0;
      pts.forEach(p => { sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y; });
      const denom = n * sxx - sx * sx;
      if (Math.abs(denom) < 1e-12) return null;
      const a = (n * sxy - sx * sy) / denom;
      const b = (sy - a * sx) / n;
      const yMean = sy / n;
      let ssTot = 0, ssRes = 0;
      pts.forEach(p => {
        ssTot += (p.y - yMean) ** 2;
        ssRes += (p.y - (a * p.x + b)) ** 2;
      });
      const r2 = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;
      return { a, b, r2 };
    }
    function computeQuadReg(pts) {
      const n = pts.length;
      if (n < 3) return null;
      let s0 = n, s1 = 0, s2 = 0, s3 = 0, s4 = 0, sy = 0, sxy = 0, sx2y = 0;
      pts.forEach(p => {
        const x2 = p.x * p.x;
        s1 += p.x; s2 += x2; s3 += x2 * p.x; s4 += x2 * x2;
        sy += p.y; sxy += p.x * p.y; sx2y += x2 * p.y;
      });
      // Gaussian elimination for 3x3 normal equations
      const M = [
        [s4, s3, s2, sx2y],
        [s3, s2, s1, sxy],
        [s2, s1, s0, sy]
      ];
      for (let i = 0; i < 3; i++) {
        let piv = i;
        for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
        [M[i], M[piv]] = [M[piv], M[i]];
        if (Math.abs(M[i][i]) < 1e-12) return null;
        for (let r = 0; r < 3; r++) {
          if (r === i) continue;
          const f = M[r][i] / M[i][i];
          for (let c = i; c < 4; c++) M[r][c] -= f * M[i][c];
        }
      }
      const a = M[0][3] / M[0][0], b = M[1][3] / M[1][1], c = M[2][3] / M[2][2];
      const yMean = sy / n;
      let ssTot = 0, ssRes = 0;
      pts.forEach(p => {
        ssTot += (p.y - yMean) ** 2;
        ssRes += (p.y - (a * p.x * p.x + b * p.x + c)) ** 2;
      });
      const r2 = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;
      return { a, b, c, r2 };
    }
    function computeExpReg(pts) {
      const pos = pts.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y) && p.y > 0);
      if (pos.length < 2) return null;
      const tPts = pos.map(p => ({ x: p.x, y: Math.log(p.y) }));
      const lr = computeLinearReg(tPts);
      if (!lr) return null;
      const a = Math.exp(lr.b), b = lr.a;
      const yMean = pos.reduce((s, p) => s + p.y, 0) / pos.length;
      let ssTot = 0, ssRes = 0;
      pos.forEach(p => {
        ssTot += (p.y - yMean) ** 2;
        ssRes += (p.y - a * Math.exp(b * p.x)) ** 2;
      });
      const r2 = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;
      return { a, b, r2 };
    }
    function computeLogReg(pts) {
      const pos = pts.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x > 0);
      if (pos.length < 2) return null;
      const tPts = pos.map(p => ({ x: Math.log(p.x), y: p.y }));
      const lr = computeLinearReg(tPts);
      if (!lr) return null;
      return { a: lr.b, b: lr.a, r2: lr.r2 };
    }
    function ensureDataStatsPanel() {
      const container = ensureToolsContainer();
      let box = document.getElementById('dsDataStatsBox');
      if (!box && container) {
        box = document.createElement('div');
        box.id = 'dsDataStatsBox';
        box.className = 'ds-analysis-box';
        const analysisEl = document.getElementById('dsAnalysisBox');
        if (analysisEl && analysisEl.parentNode === container) {
          container.insertBefore(box, analysisEl.nextSibling);
        } else {
          container.appendChild(box);
        }
      } else if (box && container && box.parentNode !== container) {
        container.appendChild(box);
      }
      if (!box) return;
      const ICON_DATA = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>';
      const validPts = dataStatsCfg.rows.filter(r => Number.isFinite(r.x) && Number.isFinite(r.y));
      const n = validPts.length;
      const mx = n ? validPts.reduce((s, p) => s + p.x, 0) / n : NaN;
      const my = n ? validPts.reduce((s, p) => s + p.y, 0) / n : NaN;
      const variance = n > 1 ? validPts.reduce((s, p) => s + (p.y - my) ** 2, 0) / (n - 1) : NaN;
      const sd = Number.isFinite(variance) ? Math.sqrt(variance) : NaN;
      const lr = computeLinearReg(validPts);
      const qr = computeQuadReg(validPts);
      const er = computeExpReg(validPts);
      const lgr = computeLogReg(validPts);
      const statLines = [];
      if (n) statLines.push(`<div><b>n</b> = ${n} · <b>x̄</b> = ${fmtNum(mx)} · <b>ȳ</b> = ${fmtNum(my)}</div>`);
      if (Number.isFinite(sd)) statLines.push(`<div><b>s²</b> = ${fmtNum(variance)} · <b>s</b> = ${fmtNum(sd)}</div>`);
      if (dataStatsCfg.showLinear && lr) statLines.push(`<div><b>TT:</b> y = ${fmtNum(lr.a)}x ${lr.b >= 0 ? '+' : '-'} ${fmtNum(Math.abs(lr.b))} (R²=${lr.r2.toFixed(3)})</div>`);
      if (dataStatsCfg.showQuad && qr) statLines.push(`<div><b>B2:</b> y = ${fmtNum(qr.a)}x² ${qr.b >= 0 ? '+' : '-'} ${fmtNum(Math.abs(qr.b))}x ${qr.c >= 0 ? '+' : '-'} ${fmtNum(Math.abs(qr.c))} (R²=${qr.r2.toFixed(3)})</div>`);
      if (dataStatsCfg.showExp && er) statLines.push(`<div><b>Mũ:</b> y = ${fmtNum(er.a)}·e<sup>${fmtNum(er.b)}x</sup> (R²=${er.r2.toFixed(3)})</div>`);
      if (dataStatsCfg.showLog && lgr) statLines.push(`<div><b>Log:</b> y = ${fmtNum(lgr.a)} ${lgr.b >= 0 ? '+' : '-'} ${fmtNum(Math.abs(lgr.b))}·ln(x) (R²=${lgr.r2.toFixed(3)})</div>`);
      const rowsHtml = dataStatsCfg.rows.map((r, ri) =>
        `<tr><td><input type="number" step="any" data-drow="${ri}" data-dcol="x" value="${r.x}"></td><td><input type="number" step="any" data-drow="${ri}" data-dcol="y" value="${r.y}"></td><td><button type="button" class="ds-data-del" data-ddel="${ri}" title="Xóa hàng">×</button></td></tr>`
      ).join('');
      box.innerHTML = `
        <button type="button" class="ds-analysis-toggle${dataStatsCfg.open ? ' open' : ''}" id="dsDataToggle">
          <span class="ds-analysis-title">${ICON_DATA}<span>Dữ liệu &amp; Thống kê</span><em class="ds-analysis-tag">${n}</em></span>
          <span class="ds-analysis-chev">${ICON_DOWN}</span>
        </button>
        <div class="ds-analysis-body" ${dataStatsCfg.open ? '' : 'hidden'}>
          <div class="ds-analysis-checks">
            <label><input type="checkbox" data-dcfg="showScatter" ${dataStatsCfg.showScatter ? 'checked' : ''}><span class="ds-a-dot" style="background:#059669"></span>Phân tán</label>
            <label><input type="checkbox" data-dcfg="showLinear" ${dataStatsCfg.showLinear ? 'checked' : ''}><span class="ds-a-dot" style="background:#0ea5e9"></span>Tuyến tính</label>
            <label><input type="checkbox" data-dcfg="showQuad" ${dataStatsCfg.showQuad ? 'checked' : ''}><span class="ds-a-dot" style="background:#8b5cf6"></span>Bậc hai</label>
            <label><input type="checkbox" data-dcfg="showExp" ${dataStatsCfg.showExp ? 'checked' : ''}><span class="ds-a-dot" style="background:#f97316"></span>${T('ui.dsRegExp')}</label>
            <label><input type="checkbox" data-dcfg="showLog" ${dataStatsCfg.showLog ? 'checked' : ''}><span class="ds-a-dot" style="background:#ec4899"></span>${T('ui.dsRegLog')}</label>
          </div>
          <div class="ds-data-table-wrap">
            <table class="ds-data-table">
              <thead><tr><th>x</th><th>y</th><th></th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
          <button type="button" class="ds-data-add" id="dsDataAddBtn">+ Thêm điểm dữ liệu</button>
          <div class="ds-analysis-readout">${statLines.length ? statLines.join('') : 'Thêm dữ liệu (x, y) để thống kê.'}</div>
        </div>
      `;
      box.querySelector('#dsDataToggle')?.addEventListener('click', () => {
        dataStatsCfg.open = !dataStatsCfg.open;
        ensureDataStatsPanel();
        resize();
      });
      box.querySelectorAll('[data-dcfg]').forEach(cb => {
        cb.addEventListener('change', () => {
          dataStatsCfg[cb.dataset.dcfg] = cb.checked;
          ensureDataStatsPanel();
          resize();
        });
      });
      box.querySelectorAll('[data-drow]').forEach(inp => {
        inp.addEventListener('change', () => {
          const ri = parseInt(inp.dataset.drow, 10);
          const col = inp.dataset.dcol;
          const v = parseFloat(inp.value);
          if (Number.isFinite(v) && dataStatsCfg.rows[ri]) {
            dataStatsCfg.rows[ri][col] = v;
            ensureDataStatsPanel();
            resize();
          }
        });
      });
      box.querySelectorAll('[data-ddel]').forEach(btn => {
        btn.addEventListener('click', () => {
          const ri = parseInt(btn.dataset.ddel, 10);
          dataStatsCfg.rows.splice(ri, 1);
          ensureDataStatsPanel();
          resize();
        });
      });
      box.querySelector('#dsDataAddBtn')?.addEventListener('click', () => {
        const last = dataStatsCfg.rows[dataStatsCfg.rows.length - 1];
        dataStatsCfg.rows.push({ x: last ? Number((last.x + 1).toFixed(2)) : 0, y: last ? Number((last.y + 1).toFixed(2)) : 0 });
        ensureDataStatsPanel();
        resize();
      });
    }

    // ---- Phase 5/5: Physics Models Library, Multi-Workspace & SVG/PDF Export ----
    const WS_STORE_KEY = 'ps_desmos_workspaces_v1';
    const WS_AUTO_KEY = 'ps_desmos_autosave_v1';
    const wsState = { open: false, selectedId: '', autosave: true, nameDraft: '', menuOpen: false, notice: '' };
    let autoSaveTimer = null;

    const PHYSICS_MODELS = [
      {
        id: 'shm',
        label: 'Dao động điều hòa',
        exprs: [
          'A*cos(w*x + p)',
          '-A*w*sin(w*x + p)',
          'M = (t_0, A*cos(w*t_0 + p))'
        ],
        params: { A: 2.5, w: 2, p: 0, t_0: 0 },
        paramCfg: { t_0: { min: -6.28, max: 6.28, step: 0.05, mode: 'loop', speed: 1 } },
        view: { cx: 0, cy: 0, scale: 52 }
      },
      {
        id: 'wave',
        label: 'Sóng cơ truyền đi',
        exprs: [
          'A*sin(k*x - w*t_0)',
          'A',
          '-A'
        ],
        params: { A: 2, k: 1.5, w: 2, t_0: 0 },
        paramCfg: { t_0: { min: 0, max: 12.56, step: 0.05, mode: 'loop', speed: 1 } },
        view: { cx: 0, cy: 0, scale: 48 }
      },
      {
        id: 'projectile',
        label: 'Chuyển động ném xiên',
        exprs: [
          '(v_0*cos(a_0)*t, v_0*sin(a_0)*t - 0.5*g*t^2)',
          'P = (v_0*cos(a_0)*t_0, max(0, v_0*sin(a_0)*t_0 - 0.5*g*t_0^2))'
        ],
        params: { v_0: 10, a_0: 0.85, g: 9.8, t_0: 0.6 },
        paramCfg: {
          a_0: { min: 0.1, max: 1.45, step: 0.05 },
          t_0: { min: 0, max: 2.2, step: 0.02, mode: 'loop', speed: 0.8 }
        },
        view: { cx: 5, cy: 2.5, scale: 42 }
      },
      {
        id: 'circular',
        label: 'Chuyển động tròn đều',
        exprs: [
          'x^2 + y^2 = R^2',
          'vector((0,0), (R*cos(w*t_0), R*sin(w*t_0)))',
          'P = (R*cos(w*t_0), R*sin(w*t_0))'
        ],
        params: { R: 3, w: 1.5, t_0: 0.8 },
        paramCfg: { t_0: { min: 0, max: 6.28, step: 0.03, mode: 'loop', speed: 1 } },
        view: { cx: 0, cy: 0, scale: 58 }
      },
      {
        id: 'rlc',
        label: 'Cộng hưởng RLC',
        exprs: [
          '{x > 0: U / sqrt(R^2 + (x*L - 1/(x*C))^2)}',
          'x = 1/sqrt(L*C)'
        ],
        params: { U: 12, R: 2, L: 1, C: 0.25 },
        paramCfg: { R: { min: 0.5, max: 8, step: 0.1 }, L: { min: 0.2, max: 3, step: 0.1 }, C: { min: 0.05, max: 1, step: 0.05 } },
        view: { cx: 3.5, cy: 3, scale: 46 }
      },
      {
        id: 'lc',
        label: 'Dao động điện từ LC',
        exprs: [
          'q_0*cos(w*x)',
          '-q_0*w*sin(w*x)',
          'q_0*w'
        ],
        params: { q_0: 2, w: 1.5 },
        paramCfg: { q_0: { min: 0.5, max: 5, step: 0.1 }, w: { min: 0.5, max: 4, step: 0.1 } },
        view: { cx: 0, cy: 0, scale: 48 }
      }
    ];

    function loadWorkspaces() {
      try {
        const raw = localStorage.getItem(WS_STORE_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        const list = Array.isArray(arr) ? arr : [];
        const seedKey = WS_STORE_KEY + '_seeded_doraemon_v2';
        if (window.MathPresetsExtra && window.MathPresetsExtra.doraemon && !localStorage.getItem(seedKey)) {
          const d = window.MathPresetsExtra.doraemon;
          if (!list.some(w => w && w.id === 'ws_builtin_doraemon_v2')) {
            list.push({
              id: 'ws_builtin_doraemon_v2',
              name: d.label || 'Doraemon toàn thân v2',
              updatedAt: Date.now(),
              exprs: (d.exprs || []).map((t, i) => ({
                text: String(t || ''),
                color: COLORS[i % COLORS.length],
                visible: true,
                locked: false,
                note: ''
              })),
              params: d.params ? { ...d.params } : {},
              paramCfg: {},
              view: d.view ? { cx: d.view.cx, cy: d.view.cy, scale: d.view.scale, scaleX: d.view.scale, scaleY: d.view.scale } : { cx: 0.5, cy: -4.2, scale: 26, scaleX: 26, scaleY: 26 },
              dataRows: []
            });
            try { localStorage.setItem(WS_STORE_KEY, JSON.stringify(list)); } catch (_) {}
          }
          try { localStorage.setItem(seedKey, '1'); } catch (_) {}
        }
        return list;
      } catch (_) { return []; }
    }

    function saveWorkspaces(list) {
      try { localStorage.setItem(WS_STORE_KEY, JSON.stringify(list)); } catch (_) {}
    }

    function serializeWorkspaceState(name) {
      return {
        id: 'ws_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name: name || 'Workspace ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        updatedAt: Date.now(),
        exprs: exprs.map(e => ({
          text: e.text,
          color: e.color,
          visible: !!e.visible,
          locked: !!e.locked,
          note: e.note || '',
          domMin: Number.isFinite(e.domMin) ? e.domMin : undefined,
          domMax: Number.isFinite(e.domMax) ? e.domMax : undefined
        })),
        params: { ...params },
        paramCfg: JSON.parse(JSON.stringify(paramCfg || {})),
        view: { cx: view.cx, cy: view.cy, scale: getSX(), scaleX: getSX(), scaleY: getSY() },
        dataRows: (dataStatsCfg.rows || []).map(r => ({ x: r.x, y: r.y }))
      };
    }

    function applyWorkspaceState(ws) {
      if (!ws || !Array.isArray(ws.exprs)) return;
      pushUndo();
      exprs = ws.exprs.map((e, i) => ({
        id: nextId++,
        text: String(e.text || ''),
        color: e.color || COLORS[i % COLORS.length],
        visible: e.visible !== false,
        locked: !!e.locked,
        note: e.note || '',
        domMin: Number.isFinite(e.domMin) ? e.domMin : undefined,
        domMax: Number.isFinite(e.domMax) ? e.domMax : undefined
      }));
      if (ws.params && typeof ws.params === 'object') params = { ...ws.params };
      if (ws.paramCfg && typeof ws.paramCfg === 'object') paramCfg = JSON.parse(JSON.stringify(ws.paramCfg));
      if (ws.view && (Number.isFinite(ws.view.scaleX) || Number.isFinite(ws.view.scale))) {
        const sx = Number.isFinite(ws.view.scaleX) ? ws.view.scaleX : ws.view.scale;
        const sy = Number.isFinite(ws.view.scaleY) ? ws.view.scaleY : sx;
        view.cx = ws.view.cx || 0;
        view.cy = ws.view.cy || 0;
        setViewScales(sx, sy);
        lockAxisRatio = Math.abs(sx - sy) < 1e-6;
      }
      if (Array.isArray(ws.dataRows)) dataStatsCfg.rows = ws.dataRows.map(r => ({ x: Number(r.x) || 0, y: Number(r.y) || 0 }));
      focusedId = exprs[0] ? exprs[0].id : null;
      editingId = null;
      compileAll();
      renderExprList();
      syncDesmosHash(true);
      resize();
    }

    function autoSaveWorkspace() {
      if (!wsState.autosave) return;
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(() => {
        try {
          const snap = serializeWorkspaceState('Tự động lưu');
          localStorage.setItem(WS_AUTO_KEY, JSON.stringify(snap));
        } catch (_) {}
      }, 450);
    }

    function loadPhysicsModel(modelId) {
      const m = PHYSICS_MODELS.find(x => x.id === modelId);
      if (!m) return;
      applyWorkspaceState({
        name: m.label,
        exprs: m.exprs.map((t, i) => ({ text: t, color: COLORS[i % COLORS.length], visible: true })),
        params: m.params,
        paramCfg: m.paramCfg || {},
        view: m.view || { cx: 0, cy: 0, scale: 52 }
      });
      wsState.notice = 'Đã nạp: ' + m.label;
      ensureWorkspacePanel();
      setTimeout(() => { wsState.notice = ''; const n = document.getElementById('dsWsNotice'); if (n) n.textContent = ''; }, 1800);
    }

    function exportGraphSVG() {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 800));
      const h = Math.max(240, Math.round(rect.height || 500));
      const pngData = canvas.toDataURL('image/png');
      const bg = isDark() ? '#0f172a' : '#ffffff';
      const fg = isDark() ? '#e2e8f0' : '#0f172a';
      const lines = exprs.filter(e => e.text.trim() && e.visible).map((e, i) => {
        const esc = e.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return `<text x="16" y="${h + 26 + i * 18}" fill="${e.color}" font-family="ui-monospace, monospace" font-size="12">${i + 1}. ${esc}</text>`;
      }).join('\n  ');
      const totalH = h + 20 + exprs.filter(e => e.text.trim() && e.visible).length * 18 + 12;
      const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${totalH}" viewBox="0 0 ${w} ${totalH}">\n  <rect width="${w}" height="${totalH}" fill="${bg}"/>\n  <image href="${pngData}" x="0" y="0" width="${w}" height="${h}"/>\n  <line x1="0" y1="${h}" x2="${w}" y2="${h}" stroke="#94a3b8" stroke-opacity="0.35"/>\n  <text x="${w - 14}" y="${h + 18}" text-anchor="end" fill="${fg}" opacity="0.6" font-family="sans-serif" font-size="11">PhysicsSpace Graphing Calculator</text>\n  ${lines}\n</svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'physicsspace-graph.svg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function exportGraphPDF() {
      const pngData = canvas.toDataURL('image/png');
      const win = window.open('', '_blank', 'width=900,height=700');
      if (!win) { window.print(); return; }
      const rows = exprs.filter(e => e.text.trim()).map((e, i) =>
        `<tr><td style="color:${e.color};font-weight:700">${i + 1}</td><td style="font-family:monospace">${e.text.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</td><td>${e.visible ? 'Hiện' : 'Ẩn'}</td></tr>`
      ).join('');
      win.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>PhysicsSpace Graph PDF</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#0f172a}h1{font-size:18px;margin:0 0 8px}img{max-width:100%;border:1px solid #cbd5e1;border-radius:8px}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:13px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}</style></head><body><h1>PhysicsSpace — Đồ thị hàm số</h1><p style="font-size:12px;color:#64748b;margin:0 0 12px">Xuất lúc: ${new Date().toLocaleString('vi-VN')}</p><img src="${pngData}" alt="Graph"><table><thead><tr><th>#</th><th>Biểu thức</th><th>Trạng thái</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></body></html>`);
      win.document.close();
    }

    function ensureWorkspacePanel() {
      const container = ensureToolsContainer();
      if (!container) return;
      let box = document.getElementById('dsWorkspaceBox');
      if (!box) {
        box = document.createElement('div');
        box.id = 'dsWorkspaceBox';
        box.className = 'ds-analysis-box';
        container.appendChild(box);
      } else if (box.parentNode !== container) {
        container.appendChild(box);
      }
      const list = loadWorkspaces();
      const selected = list.find(w => w.id === wsState.selectedId) || list[0] || null;
      if (selected && !wsState.selectedId) wsState.selectedId = selected.id;
      const ICON_WS = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
      const ICON_DOWN = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
      const menuItems = list.length
        ? list.map(w => `<button type="button" class="ds-ws-opt${selected && selected.id === w.id ? ' active' : ''}" data-ws-pick="${w.id}">${w.name.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</button>`).join('')
        : '<div class="ds-ws-empty">Chưa có workspace nào</div>';
      const physBtns = PHYSICS_MODELS.map(m =>
        `<button type="button" class="ds-phys-btn" data-phys="${m.id}">${m.label}</button>`
      ).join('');
      const hasAuto = !!localStorage.getItem(WS_AUTO_KEY);
      box.innerHTML = `
        <button type="button" class="ds-analysis-toggle${wsState.open ? ' open' : ''}" id="dsWsToggle">
          <span class="ds-analysis-title">${ICON_WS}<span>Workspace &amp; Vật lý</span><em class="ds-analysis-tag">${list.length}</em></span>
          <span class="ds-analysis-chev">${ICON_DOWN}</span>
        </button>
        <div class="ds-analysis-body" ${wsState.open ? '' : 'hidden'}>
          <div class="ds-ws-sub">Mô hình Vật lý nhanh</div>
          <div class="ds-phys-grid">${physBtns}</div>
          <div class="ds-ws-sub">Quản lý nhiều Workspace</div>
          <div class="ds-ws-picker">
            <button type="button" class="ds-ws-trigger" id="dsWsDropBtn" aria-expanded="${wsState.menuOpen ? 'true' : 'false'}">
              <span>${selected ? selected.name.replace(/&/g,'&amp;').replace(/</g,'&lt;') : 'Chọn workspace...'}</span>
              ${ICON_DOWN}
            </button>
            <div class="ds-ws-menu" id="dsWsMenu" ${wsState.menuOpen ? '' : 'hidden'}>${menuItems}</div>
          </div>
          <div class="ds-ws-save-row">
            <input type="text" id="dsWsNameInp" class="ds-ws-name" value="${wsState.nameDraft.replace(/"/g,'&quot;')}" placeholder="Tên workspace mới...">
            <button type="button" id="dsWsSaveBtn" class="ds-ws-btn is-primary">Lưu</button>
          </div>
          <div class="ds-ws-actions">
            <button type="button" id="dsWsLoadBtn" class="ds-ws-btn"${selected ? '' : ' disabled'}>Tải</button>
            <button type="button" id="dsWsDelBtn" class="ds-ws-btn is-danger"${selected ? '' : ' disabled'}>Xóa</button>
            <button type="button" id="dsWsRestoreAuto" class="ds-ws-btn"${hasAuto ? '' : ' disabled'}>Khôi phục</button>
          </div>
          <div class="ds-ws-actions">
            <button type="button" id="dsWsSvgBtn" class="ds-ws-btn">Xuất SVG</button>
            <button type="button" id="dsWsPdfBtn" class="ds-ws-btn">Xuất PDF</button>
          </div>
          <div class="ds-ws-actions">
            <button type="button" id="dsWsImportTxtBtn" class="ds-ws-btn is-primary">Nhập Text</button>
            <button type="button" id="dsWsExportTxtBtn" class="ds-ws-btn">Xuất Text</button>
          </div>
          <div class="ds-ws-actions">
            <a href="WORKSPACE_GUIDE.md" download="WORKSPACE_GUIDE.md" id="dsWsDownloadGuideBtn" class="ds-ws-btn" style="text-align:center;text-decoration:none" title="Tải tệp WORKSPACE_GUIDE.md">Tải hướng dẫn</a>
            <button type="button" id="dsWsCopyGuideBtn" class="ds-ws-btn" title="Sao chép toàn bộ nội dung WORKSPACE_GUIDE.md">Copy hướng dẫn</button>
          </div>
          <div id="dsWsNotice" class="ds-ws-notice">${wsState.notice}</div>
        </div>
      `;
      box.querySelector('#dsWsToggle')?.addEventListener('click', () => {
        wsState.open = !wsState.open;
        wsState.menuOpen = false;
        ensureWorkspacePanel();
      });
      box.querySelectorAll('[data-phys]').forEach(btn => {
        btn.addEventListener('click', () => loadPhysicsModel(btn.dataset.phys));
      });
      box.querySelector('#dsWsDropBtn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        wsState.menuOpen = !wsState.menuOpen;
        ensureWorkspacePanel();
      });
      box.querySelectorAll('[data-ws-pick]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          wsState.selectedId = btn.dataset.wsPick;
          wsState.menuOpen = false;
          ensureWorkspacePanel();
        });
      });
      box.querySelector('#dsWsNameInp')?.addEventListener('input', (e) => {
        wsState.nameDraft = e.target.value;
      });
      box.querySelector('#dsWsSaveBtn')?.addEventListener('click', () => {
        const listNow = loadWorkspaces();
        const nm = (wsState.nameDraft || '').trim();
        const snap = serializeWorkspaceState(nm || ('Workspace ' + (listNow.length + 1)));
        listNow.unshift(snap);
        saveWorkspaces(listNow.slice(0, 20));
        wsState.selectedId = snap.id;
        wsState.nameDraft = '';
        wsState.notice = 'Đã lưu: ' + snap.name;
        ensureWorkspacePanel();
      });
      box.querySelector('#dsWsLoadBtn')?.addEventListener('click', () => {
        const item = loadWorkspaces().find(w => w.id === wsState.selectedId);
        if (!item) return;
        applyWorkspaceState(item);
        wsState.notice = 'Đã tải: ' + item.name;
        ensureWorkspacePanel();
      });
      box.querySelector('#dsWsDelBtn')?.addEventListener('click', () => {
        const listNow = loadWorkspaces().filter(w => w.id !== wsState.selectedId);
        saveWorkspaces(listNow);
        wsState.selectedId = listNow[0] ? listNow[0].id : '';
        wsState.notice = 'Đã xóa workspace';
        ensureWorkspacePanel();
      });
      box.querySelector('#dsWsRestoreAuto')?.addEventListener('click', () => {
        try {
          const snap = JSON.parse(localStorage.getItem(WS_AUTO_KEY) || 'null');
          if (snap) {
            applyWorkspaceState(snap);
            wsState.notice = 'Đã khôi phục bản tự lưu';
            ensureWorkspacePanel();
          }
        } catch (_) {}
      });
      box.querySelector('#dsWsSvgBtn')?.addEventListener('click', exportGraphSVG);
      box.querySelector('#dsWsPdfBtn')?.addEventListener('click', exportGraphPDF);
      box.querySelector('#dsWsImportTxtBtn')?.addEventListener('click', () => openTextIOModal('import'));
      box.querySelector('#dsWsExportTxtBtn')?.addEventListener('click', () => openTextIOModal('export'));
      box.querySelector('#dsWsCopyGuideBtn')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const prev = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Đang copy...';
        try {
          const res = await fetch('WORKSPACE_GUIDE.md', { cache: 'no-cache' });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const text = await res.text();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          wsState.notice = 'Đã copy nội dung WORKSPACE_GUIDE.md';
          btn.textContent = 'Đã copy!';
          const noticeEl = box.querySelector('#dsWsNotice');
          if (noticeEl) noticeEl.textContent = wsState.notice;
          setTimeout(() => { btn.textContent = prev; btn.disabled = false; }, 1600);
        } catch (err) {
          wsState.notice = 'Không thể tải WORKSPACE_GUIDE.md';
          btn.textContent = 'Lỗi';
          const noticeEl = box.querySelector('#dsWsNotice');
          if (noticeEl) noticeEl.textContent = wsState.notice;
          setTimeout(() => { btn.textContent = prev; btn.disabled = false; }, 1600);
        }
      });
    }

    function analyzeBulkExprText(rawText) {
      if (window.MathTextIO && typeof window.MathTextIO.analyzeBulkExprText === 'function') {
        return window.MathTextIO.analyzeBulkExprText(rawText);
      }
      const lines = String(rawText || '').split(/\r?\n/);
      const out = [];
      let skipped = 0;
      for (const ln of lines) {
        const t = ln.trim();
        if (!t) continue;
        if (t.startsWith('//') || t.startsWith('#')) { skipped++; continue; }
        out.push(t);
      }
      return { lines: out, skipped };
    }

    function parseBulkExprText(rawText) {
      return analyzeBulkExprText(rawText).lines;
    }

    function importExprLines(lines, replaceAll) {
      const clean = (Array.isArray(lines) ? lines : []).map(s => String(s || '').trim()).filter(Boolean);
      if (!clean.length) return 0;
      pushUndo();
      if (replaceAll) {
        exprs = clean.map((text, idx) => ({
          id: nextId++,
          text,
          color: COLORS[idx % COLORS.length],
          visible: true,
          locked: false,
          note: ''
        }));
      } else {
        const base = exprs.length;
        clean.forEach((text, idx) => {
          exprs.push({
            id: nextId++,
            text,
            color: COLORS[(base + idx) % COLORS.length],
            visible: true,
            locked: false,
            note: ''
          });
        });
      }
      focusedId = exprs[0]?.id || null;
      editingId = null;
      compileAll();
      renderExprList();
      resize();
      try { autoSaveWorkspace(); } catch (_) {}
      return clean.length;
    }

    function openTextIOModal(mode) {
      const old = document.getElementById('dsTextIOModal');
      if (old) old.remove();
      const isDark = document.body.classList.contains('dark') || document.documentElement.classList.contains('ps-boot-dark');
      const isImport = mode === 'import';
      const currentText = exprs.map(it => String(it.text || '').trim()).filter(Boolean).join('\n');

      const wrap = document.createElement('div');
      wrap.id = 'dsTextIOModal';
      wrap.style.cssText = 'position:fixed;inset:0;z-index:9800;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,23,42,0.52);backdrop-filter:blur(4px);';
      wrap.innerHTML = `
        <div id="dsTioCard" style="width:100%;max-width:680px;max-height:88vh;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;border:1px solid ${isDark ? 'rgba(148,163,184,0.22)' : '#e2e8f0'};background:${isDark ? '#0f1a2e' : '#ffffff'};color:${isDark ? '#f1f5f9' : '#0f172a'};box-shadow:0 24px 60px rgba(0,0,0,0.32);font-family:inherit;transition:all 0.16s ease;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;border-bottom:1px solid ${isDark ? 'rgba(148,163,184,0.18)' : '#e2e8f0'};">
            <div>
              <div style="font-size:15px;font-weight:800;">${isImport ? 'Nhập danh sách biểu thức / tranh vẽ (Text)' : 'Xuất toàn bộ biểu thức (Text)'}</div>
              <div style="font-size:12px;color:${isDark ? '#94a3b8' : '#64748b'};margin-top:2px;">
                ${isImport ? 'Dán hàng trăm dòng hoặc tải file .txt — hỗ trợ màu [fill:#..., stroke:#..., nodots] và ghi chú # / //' : `Đang có ${exprs.filter(e => String(e.text || '').trim()).length} dòng biểu thức (giữ nguyên toàn bộ thẻ màu [...])`}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
              <button type="button" id="dsTioFull" title="Toàn màn hình" aria-label="Toàn màn hình" style="width:30px;height:30px;border:none;border-radius:8px;background:transparent;color:inherit;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg></button>
              <button type="button" id="dsTioClose" title="Đóng" aria-label="Đóng" style="width:30px;height:30px;border:none;border-radius:8px;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;">&times;</button>
            </div>
          </div>
          <div style="padding:14px 18px;display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;">
            <textarea id="dsTioText" spellcheck="false" placeholder="${isImport ? '# Ví dụ: vẽ mặt & mắt có màu\npolygon((-3,1),(0,5),(3,1)) [fill:#e2e8f0, stroke:#1e293b, opacity:0.95, nodots]\ncircle((-1,0), 0.35) [fill:#38bdf8, stroke:#0284c7, opacity:1, nodots]' : ''}" style="width:100%;flex:1;min-height:280px;max-height:52vh;padding:12px;border-radius:12px;border:1px solid ${isDark ? 'rgba(148,163,184,0.22)' : '#cbd5e1'};background:${isDark ? '#091224' : '#f8fafc'};color:${isDark ? '#e2e8f0' : '#0f172a'};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.5;resize:vertical;outline:none;">${isImport ? '' : currentText.replace(/</g, '&lt;')}</textarea>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;">
              <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                ${isImport ? `
                  <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-weight:600;">
                    <input type="checkbox" id="dsTioReplace" checked> Thay thế toàn bộ danh sách hiện tại
                  </label>
                  <button type="button" id="dsTioPickFile" class="ds-ws-btn" style="padding:5px 10px;">Chọn file .txt</button>
                  <input type="file" id="dsTioFileInp" accept=".txt,.md,.graph,.csv" style="display:none;">
                ` : ''}
                <span id="dsTioCount" style="color:${isDark ? '#94a3b8' : '#64748b'};font-weight:600;"></span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                ${isImport
                  ? `<button type="button" id="dsTioApply" class="ds-ws-btn is-primary" style="padding:6px 14px;">Vẽ ngay</button>`
                  : `<button type="button" id="dsTioCopy" class="ds-ws-btn is-primary" style="padding:6px 14px;">Sao chép</button>
                     <button type="button" id="dsTioDownload" class="ds-ws-btn" style="padding:6px 12px;">Tải .txt</button>`
                }
              </div>
            </div>
          </div>
        </div>
      `;
      (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(wrap);

      const card = wrap.querySelector('#dsTioCard');
      const fullBtn = wrap.querySelector('#dsTioFull');
      const ta = wrap.querySelector('#dsTioText');
      const countEl = wrap.querySelector('#dsTioCount');
      let isCardFull = false;
      const EXP_ICO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
      const COL_ICO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
      fullBtn.addEventListener('click', () => {
        isCardFull = !isCardFull;
        if (isCardFull) {
          wrap.style.padding = '0';
          card.style.maxWidth = '100vw';
          card.style.maxHeight = '100dvh';
          card.style.height = '100dvh';
          card.style.borderRadius = '0';
          card.style.border = 'none';
          ta.style.maxHeight = 'none';
          fullBtn.innerHTML = COL_ICO;
          fullBtn.title = 'Thu nhỏ';
        } else {
          wrap.style.padding = '18px';
          card.style.maxWidth = '680px';
          card.style.maxHeight = '88vh';
          card.style.height = '';
          card.style.borderRadius = '18px';
          card.style.border = `1px solid ${isDark ? 'rgba(148,163,184,0.22)' : '#e2e8f0'}`;
          ta.style.maxHeight = '52vh';
          fullBtn.innerHTML = EXP_ICO;
          fullBtn.title = 'Toàn màn hình';
        }
      });
      const updateCount = () => {
        const info = analyzeBulkExprText(ta.value);
        countEl.textContent = info.skipped > 0
          ? `${info.lines.length} biểu thức hợp lệ (bỏ qua ${info.skipped} dòng văn bản/ghi chú)`
          : `${info.lines.length} biểu thức hợp lệ`;
      };
      updateCount();
      ta.addEventListener('input', updateCount);
      wrap.querySelector('#dsTioClose').addEventListener('click', () => wrap.remove());
      wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });

      if (isImport) {
        const fileInp = wrap.querySelector('#dsTioFileInp');
        wrap.querySelector('#dsTioPickFile').addEventListener('click', () => fileInp.click());
        fileInp.addEventListener('change', (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            ta.value = String(reader.result || '');
            updateCount();
          };
          reader.readAsText(f, 'utf-8');
        });
        wrap.querySelector('#dsTioApply').addEventListener('click', () => {
          const info = analyzeBulkExprText(ta.value);
          if (!info.lines.length) {
            countEl.textContent = info.skipped > 0
              ? `Không có biểu thức hợp lệ (đã bỏ qua ${info.skipped} dòng văn bản/Markdown)!`
              : 'Chưa có dòng hợp lệ nào!';
            return;
          }
          const replaceAll = !!wrap.querySelector('#dsTioReplace')?.checked;
          const added = importExprLines(info.lines, replaceAll);
          wsState.notice = info.skipped > 0
            ? `Đã nhập ${added} biểu thức (bỏ qua ${info.skipped} dòng văn bản/ghi chú)`
            : `Đã nhập ${added} biểu thức từ Text`;
          ensureWorkspacePanel();
          wrap.remove();
        });
      } else {
        wrap.querySelector('#dsTioCopy').addEventListener('click', () => {
          const val = ta.value;
          const done = () => {
            countEl.textContent = 'Đã sao chép vào clipboard!';
            setTimeout(updateCount, 1800);
          };
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(val).then(done, () => { ta.select(); document.execCommand('copy'); done(); });
          } else {
            ta.select(); document.execCommand('copy'); done();
          }
        });
        wrap.querySelector('#dsTioDownload').addEventListener('click', () => {
          const blob = new Blob([ta.value], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `physicsspace-math-${new Date().toISOString().slice(0, 10)}.txt`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          wsState.notice = 'Đã tải file .txt';
          ensureWorkspacePanel();
        });
      }
      setTimeout(() => ta.focus(), 50);
    }

    function addExpr(text) {
      pushUndo();
      const color = COLORS[exprs.length % COLORS.length];
      const item = { id: nextId++, text: text || '', color, visible: true, locked: false, note: '' };
      exprs.push(item);
      focusedId = item.id;
      editingId = item.id;
      compileAll();
      renderExprList();
      const inputs = exprListEl.querySelectorAll('.ds-expr-input');
      if (inputs.length) inputs[inputs.length - 1].focus();
      resize();
    }

    function draw(w, h) {
      const dark = isDark();
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = dark ? '#0f172a' : '#ffffff';
      ctx.fillRect(0, 0, w, h);

      const xMin = fromX(0, w), xMax = fromX(w, w);
      const yMin = fromY(h, h), yMax = fromY(0, h);
      const stepX = niceStep(80 / getSX());
      const minorX = stepX / 5;
      const stepY = niceStep(80 / getSY());
      const minorY = stepY / 5;

      // Minor grid
      if (showMajorGrid && showMinorGrid) {
        ctx.strokeStyle = dark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = Math.floor(xMin / minorX) * minorX; x <= xMax; x += minorX) {
          const px = Math.round(toX(x, w)) + 0.5;
          ctx.moveTo(px, 0); ctx.lineTo(px, h);
        }
        for (let y = Math.floor(yMin / minorY) * minorY; y <= yMax; y += minorY) {
          const py = Math.round(toY(y, h)) + 0.5;
          ctx.moveTo(0, py); ctx.lineTo(w, py);
        }
        ctx.stroke();
      }

      // Major grid
      if (showMajorGrid) {
        ctx.strokeStyle = dark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = Math.floor(xMin / stepX) * stepX; x <= xMax; x += stepX) {
          const px = Math.round(toX(x, w)) + 0.5;
          ctx.moveTo(px, 0); ctx.lineTo(px, h);
        }
        for (let y = Math.floor(yMin / stepY) * stepY; y <= yMax; y += stepY) {
          const py = Math.round(toY(y, h)) + 0.5;
          ctx.moveTo(0, py); ctx.lineTo(w, py);
        }
        ctx.stroke();
      }

      // Main axes
      const axX = toX(0, w), axY = toY(0, h);
      ctx.strokeStyle = dark ? '#e2e8f0' : '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (showXAxis && axY >= -2 && axY <= h + 2) { ctx.moveTo(0, axY); ctx.lineTo(w, axY); }
      if (showYAxis && axX >= -2 && axX <= w + 2) { ctx.moveTo(axX, 0); ctx.lineTo(axX, h); }
      ctx.stroke();

      // Axis arrows (optional, Desmos Graph Settings)
      if (showArrows) {
        ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
        if (showXAxis && axY >= -2 && axY <= h + 2) {
          ctx.beginPath();
          ctx.moveTo(w - 2, axY); ctx.lineTo(w - 11, axY - 4.5); ctx.lineTo(w - 11, axY + 4.5); ctx.closePath();
          ctx.fill();
        }
        if (showYAxis && axX >= -2 && axX <= w + 2) {
          ctx.beginPath();
          ctx.moveTo(axX, 2); ctx.lineTo(axX - 4.5, 11); ctx.lineTo(axX + 4.5, 11); ctx.closePath();
          ctx.fill();
        }
      }

      // Axis labels
      ctx.font = 'italic 700 13px Georgia, serif';
      ctx.fillStyle = dark ? '#cbd5e1' : '#0f172a';
      if (showXAxis && xLabel && axY >= -2 && axY <= h + 2) {
        ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
        ctx.fillText(xLabel, w - (showArrows ? 14 : 8), axY - 6);
      }
      if (showYAxis && yLabel && axX >= -2 && axX <= w + 2) {
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(yLabel, axX + 8, showArrows ? 10 : 6);
      }

      // Tick labels
      if (showAxisNumbers) {
        ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
        ctx.fillStyle = dark ? '#94a3b8' : '#475569';
        const labelY = Math.min(Math.max(axY + 14, 14), h - 6);
        const labelX = Math.min(Math.max(axX - 6, 30), w - 6);
        if (showXAxis) {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          for (let x = Math.floor(xMin / stepX) * stepX; x <= xMax; x += stepX) {
            if (Math.abs(x) < stepX * 0.01) continue;
            const px = toX(x, w);
            if (px < 16 || px > w - 16) continue;
            ctx.fillText(fmtNum(x), px, labelY - 11);
          }
        }
        if (showYAxis) {
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          for (let y = Math.floor(yMin / stepY) * stepY; y <= yMax; y += stepY) {
            if (Math.abs(y) < stepY * 0.01) continue;
            const py = toY(y, h);
            if (py < 12 || py > h - 12) continue;
            ctx.fillText(fmtNum(y), labelX, py);
          }
        }
      }

      // Plot inequalities shading first (under curves)
      exprs.forEach(item => {
        if (!item.visible || !item.compiled || !item.compiled.ineq) return;
        const { axis, op } = item.compiled.ineq;
        ctx.save();
        ctx.fillStyle = item.color;
        ctx.globalAlpha = dark ? 0.19 : 0.14;
        if (axis === 'x' && item.compiled.xFn) {
          let xv; try { xv = item.compiled.xFn(params); } catch { xv = NaN; }
          if (Number.isFinite(xv)) {
            const px = toX(xv, w);
            if (op === '<' || op === '<=') ctx.fillRect(0, 0, Math.max(0, Math.min(px, w)), h);
            else ctx.fillRect(Math.max(0, Math.min(px, w)), 0, w - Math.max(0, Math.min(px, w)), h);
          }
        } else if (axis === 'y' && item.compiled.fn) {
          const sN = Math.min(Math.max(w, 300), 900);
          ctx.beginPath();
          let started = false;
          const baseY = (op === '<' || op === '<=') ? h : 0;
          let firstX = 0, lastX = 0;
          for (let i = 0; i <= sN; i++) {
            const px = (i / sN) * w;
            const x = fromX(px, w);
            let y; try { y = item.compiled.fn(x, params); } catch { y = NaN; }
            if (!Number.isFinite(y)) continue;
            const py = Math.max(-h * 2, Math.min(h * 3, toY(y, h)));
            if (!started) { ctx.moveTo(px, baseY); ctx.lineTo(px, py); firstX = px; started = true; }
            else ctx.lineTo(px, py);
            lastX = px;
          }
          if (started) { ctx.lineTo(lastX, baseY); ctx.closePath(); ctx.fill(); }
        }
        ctx.restore();
      });

      // Plot expressions (Phase 2/5: 2D inequalities, implicit curves via Marching Squares, parametric, polar, adaptive explicit)
      const samples = Math.min(Math.max(w * 2, 600), 2200);
      exprs.forEach(item => {
        if (!item.visible || !item.compiled) return;
        const comp = item.compiled;

        // 2D inequality shading: F(x, y) op 0
        if (comp.isIneq2D && typeof comp.fFn === 'function') {
          const cell = 5;
          const op = comp.op;
          const test = (v) => {
            if (!Number.isFinite(v)) return false;
            if (op === '<') return v < 0;
            if (op === '<=') return v <= 0;
            if (op === '>') return v > 0;
            return v >= 0;
          };
          ctx.save();
          ctx.fillStyle = item.color;
          ctx.globalAlpha = dark ? 0.2 : 0.14;
          for (let py = 0; py < h; py += cell) {
            const y = fromY(py + cell * 0.5, h);
            let runStart = -1;
            for (let px = 0; px <= w; px += cell) {
              let ok = false;
              if (px < w) {
                const x = fromX(px + cell * 0.5, w);
                let val; try { val = comp.fFn(x, y, params); } catch { val = NaN; }
                ok = test(val);
              }
              if (ok && runStart < 0) runStart = px;
              else if (!ok && runStart >= 0) {
                ctx.fillRect(runStart, py, px - runStart, cell);
                runStart = -1;
              }
            }
          }
          ctx.restore();
        }

        // Implicit 2-variable curve via Marching Squares: F(x, y) = 0
        if (comp.isImplicit && typeof comp.fFn === 'function') {
          const nx = Math.max(70, Math.min(130, Math.round(w / 7)));
          const ny = Math.max(55, Math.min(100, Math.round(h / 7)));
          const dx = w / nx, dy = h / ny;
          const grid = new Float64Array((nx + 1) * (ny + 1));
          for (let j = 0; j <= ny; j++) {
            const wy = fromY(j * dy, h);
            const rowOff = j * (nx + 1);
            for (let i = 0; i <= nx; i++) {
              const wx = fromX(i * dx, w);
              let v; try { v = comp.fFn(wx, wy, params); } catch { v = NaN; }
              grid[rowOff + i] = Number.isFinite(v) ? v : NaN;
            }
          }
          const lerpEdge = (p1, p2, v1, v2) => {
            const denom = v2 - v1;
            if (Math.abs(denom) < 1e-12) return (p1 + p2) * 0.5;
            const t = Math.max(0, Math.min(1, -v1 / denom));
            return p1 + t * (p2 - p1);
          };
          ctx.save();
          ctx.strokeStyle = item.color;
          ctx.lineWidth = comp.isIneq2D ? 2.2 : 2.5;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          if (comp.isIneq2D && (comp.op === '<' || comp.op === '>')) {
            ctx.setLineDash([7, 5]);
          }
          ctx.beginPath();
          for (let j = 0; j < ny; j++) {
            const y0 = j * dy, y1 = y0 + dy;
            const r0 = j * (nx + 1), r1 = r0 + (nx + 1);
            for (let i = 0; i < nx; i++) {
              const vTL = grid[r0 + i], vTR = grid[r0 + i + 1];
              const vBR = grid[r1 + i + 1], vBL = grid[r1 + i];
              if (!Number.isFinite(vTL) || !Number.isFinite(vTR) || !Number.isFinite(vBR) || !Number.isFinite(vBL)) continue;
              const code = (vTL > 0 ? 8 : 0) | (vTR > 0 ? 4 : 0) | (vBR > 0 ? 2 : 0) | (vBL > 0 ? 1 : 0);
              if (code === 0 || code === 15) continue;
              const x0 = i * dx, x1 = x0 + dx;
              const topX = lerpEdge(x0, x1, vTL, vTR), topY = y0;
              const rightX = x1, rightY = lerpEdge(y0, y1, vTR, vBR);
              const botX = lerpEdge(x0, x1, vBL, vBR), botY = y1;
              const leftX = x0, leftY = lerpEdge(y0, y1, vTL, vBL);
              const seg = (ax, ay, bx, by) => { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); };
              switch (code) {
                case 1: case 14: seg(leftX, leftY, botX, botY); break;
                case 2: case 13: seg(botX, botY, rightX, rightY); break;
                case 3: case 12: seg(leftX, leftY, rightX, rightY); break;
                case 4: case 11: seg(topX, topY, rightX, rightY); break;
                case 5: seg(leftX, leftY, topX, topY); seg(botX, botY, rightX, rightY); break;
                case 6: case 9: seg(topX, topY, botX, botY); break;
                case 7: case 8: seg(leftX, leftY, topX, topY); break;
                case 10: seg(leftX, leftY, botX, botY); seg(topX, topY, rightX, rightY); break;
              }
            }
          }
          ctx.stroke();
          ctx.restore();
          return;
        }

        // Parametric curve: x = xFn(t), y = yFn(t)
        if (comp.isParametric && typeof comp.xFn === 'function' && typeof comp.yFn === 'function') {
          const domMin = Number.isFinite(item.domMin) ? item.domMin : 0;
          const domMax = Number.isFinite(item.domMax) ? item.domMax : Math.PI * 2;
          const steps = 600;
          const dt = (domMax - domMin) / steps;
          ctx.save();
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2.6;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.beginPath();
          let drawing = false;
          for (let i = 0; i <= steps; i++) {
            const t = domMin + i * dt;
            let wx, wy;
            try { wx = comp.xFn(t, params); wy = comp.yFn(t, params); } catch { drawing = false; continue; }
            if (!Number.isFinite(wx) || !Number.isFinite(wy)) { drawing = false; continue; }
            const px = toX(wx, w), py = toY(wy, h);
            if (!drawing) { ctx.moveTo(px, py); drawing = true; }
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
          return;
        }

        // Polar curve: r = rFn(theta)
        if (comp.isPolar && typeof comp.rFn === 'function') {
          const domMin = Number.isFinite(item.domMin) ? item.domMin : 0;
          const domMax = Number.isFinite(item.domMax) ? item.domMax : Math.PI * 2;
          const steps = 720;
          const dth = (domMax - domMin) / steps;
          ctx.save();
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2.6;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.beginPath();
          let drawing = false;
          for (let i = 0; i <= steps; i++) {
            const th = domMin + i * dth;
            let r;
            try { r = comp.rFn(th, params); } catch { drawing = false; continue; }
            if (!Number.isFinite(r) || Math.abs(r) > 1e5) { drawing = false; continue; }
            const wx = r * Math.cos(th), wy = r * Math.sin(th);
            const px = toX(wx, w), py = toY(wy, h);
            if (!drawing) { ctx.moveTo(px, py); drawing = true; }
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
          return;
        }

        if (comp.isVertical && typeof comp.xFn === 'function') {
          let xv;
          try { xv = comp.xFn(params); } catch { xv = NaN; }
          if (!Number.isFinite(xv)) return;
          const px = toX(xv, w);
          if (px < -10 || px > w + 10) return;
          ctx.save();
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(px, 0); ctx.lineTo(px, h);
          ctx.stroke();
          ctx.font = '700 11px ui-monospace, monospace';
          ctx.fillStyle = item.color;
          ctx.textAlign = px > w - 70 ? 'right' : 'left';
          ctx.textBaseline = 'top';
          ctx.fillText(`x = ${fmtNum(xv)}`, px + (px > w - 70 ? -6 : 6), 8);
          ctx.restore();
          return;
        }
        if (!comp.fn) return;
        const fn = comp.fn;
        ctx.save();
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 2.6;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (comp.ineq && (comp.ineq.op === '<' || comp.ineq.op === '>')) {
          ctx.setLineDash([7, 5]);
        }
        ctx.beginPath();
        let drawing = false;
        let prevPx = 0, prevPy = 0, prevX = 0;
        const plotSegAdaptive = (x0, py0, x1, py1, depth) => {
          if (depth >= 2 || Math.abs(py1 - py0) < 28) {
            ctx.lineTo(toX(x1, w), py1);
            return;
          }
          const xm = 0.5 * (x0 + x1);
          let ym; try { ym = fn(xm, params); } catch { ym = NaN; }
          if (!Number.isFinite(ym)) return;
          const pym = toY(ym, h);
          if (Math.abs(pym) > h * 12) return;
          plotSegAdaptive(x0, py0, xm, pym, depth + 1);
          plotSegAdaptive(xm, pym, x1, py1, depth + 1);
        };
        for (let i = 0; i <= samples; i++) {
          const px = (i / samples) * w;
          const x = fromX(px, w);
          let y;
          try { y = fn(x, params); } catch { y = NaN; }
          if (!Number.isFinite(y)) { drawing = false; continue; }
          const py = toY(y, h);
          if (Math.abs(py) > h * 12) { drawing = false; continue; }
          if (!drawing || Math.abs(py - prevPy) > h * 0.9) {
            ctx.moveTo(px, py);
            drawing = true;
          } else if (Math.abs(py - prevPy) > 28) {
            plotSegAdaptive(prevX, prevPy, x, py, 0);
          } else {
            ctx.lineTo(px, py);
          }
          prevPx = px; prevPy = py; prevX = x;
        }
        ctx.stroke();
        ctx.restore();
      });

      // ---- Draw explicit plotted points & table points ----
      lastPlottedPoints = [];
      exprs.forEach(item => {
        if (!item.visible || !item.compiled) return;
        // Table points for functions
        if (item.compiled.fn && item.showTable && Array.isArray(item.tableXs)) {
          item.tableXs.forEach(xv => {
            let yv; try { yv = item.compiled.fn(xv, params); } catch { yv = NaN; }
            if (!Number.isFinite(yv)) return;
            const px = toX(xv, w), py = toY(yv, h);
            if (px < -10 || px > w + 10 || py < -10 || py > h + 10) return;
            ctx.fillStyle = item.color;
            ctx.strokeStyle = dark ? '#0f172a' : '#fff';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
        }
        // Explicit points: (x, y), A=(x, y)
        if (!item.compiled.isPoints) return;
        item.compiled.points.forEach((pt, pi) => {
          let xv, yv;
          try { xv = pt.xFn(params); yv = pt.yFn(params); } catch { return; }
          if (!Number.isFinite(xv) || !Number.isFinite(yv)) return;
          const px = toX(xv, w), py = toY(yv, h);
          lastPlottedPoints.push({ item, ptIndex: pi, label: pt.label, x: xv, y: yv, px, py, color: item.color, draggable: pt.draggable, xParam: pt.xParam || null, yParam: pt.yParam || null });
          if (px < -20 || px > w + 20 || py < -20 || py > h + 20) return;
          ctx.save();
          ctx.fillStyle = item.color;
          ctx.globalAlpha = 0.2;
          ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = item.color;
          ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          const lbl = pt.label ? `${pt.label}(${fmtNum(xv)}, ${fmtNum(yv)})` : `(${fmtNum(xv)}, ${fmtNum(yv)})`;
          ctx.font = '700 11.5px ui-monospace, SFMono-Regular, monospace';
          const tw = ctx.measureText(lbl).width + 10;
          let bx = px + 10, by = py - 24;
          if (bx + tw > w - 6) bx = px - tw - 10;
          if (by < 6) by = py + 10;
          ctx.fillStyle = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)';
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect(bx, by, tw, 20, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(lbl, bx + 5, by + 10);
          ctx.restore();
        });
      });

      // ---- Phase 4/5: Geometry Primitives, Vector Fields, Scatter Plot & Regressions ----
      exprs.forEach(item => {
        if (!item.visible || !item.compiled) return;
        const comp = item.compiled;
        // Vector Field: field(P(x,y), Q(x,y))
        if (comp.isVectorField && typeof comp.pFn === 'function' && typeof comp.qFn === 'function') {
          const cols = Math.max(8, Math.min(18, Math.round(w / 56)));
          const rows = Math.max(6, Math.min(14, Math.round(h / 56)));
          const dxPx = w / cols, dyPx = h / rows;
          const maxLen = Math.min(dxPx, dyPx) * 0.42;
          ctx.save();
          ctx.strokeStyle = item.color;
          ctx.fillStyle = item.color;
          ctx.globalAlpha = dark ? 0.78 : 0.72;
          ctx.lineWidth = 1.4;
          for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
              const px = (i + 0.5) * dxPx;
              const py = (j + 0.5) * dyPx;
              const wx = fromX(px, w), wy = fromY(py, h);
              let vx, vy;
              try { vx = comp.pFn(wx, wy, params); vy = comp.qFn(wx, wy, params); } catch { continue; }
              if (!Number.isFinite(vx) || !Number.isFinite(vy)) continue;
              const mag = Math.hypot(vx, vy);
              if (mag < 1e-6) continue;
              const len = Math.min(maxLen, Math.max(7, maxLen * Math.tanh(mag * 0.45)));
              const ux = vx / mag, uy = -vy / mag; // canvas y inverted
              const x2 = px + ux * len, y2 = py + uy * len;
              ctx.beginPath(); ctx.moveTo(px - ux * len * 0.35, py - uy * len * 0.35); ctx.lineTo(x2, y2); ctx.stroke();
              const ah = 4.5, ang = Math.atan2(uy, ux);
              ctx.beginPath();
              ctx.moveTo(x2, y2);
              ctx.lineTo(x2 - ah * Math.cos(ang - 0.55), y2 - ah * Math.sin(ang - 0.55));
              ctx.lineTo(x2 - ah * Math.cos(ang + 0.55), y2 - ah * Math.sin(ang + 0.55));
              ctx.closePath(); ctx.fill();
            }
          }
          ctx.restore();
          return;
        }
        if (!comp.isGeo) return;
        const st = comp.style || {};
        const strokeCol = st.color || st.fillColor || item.color;
        const fillCol = st.fillColor || st.color || item.color;
        const lineW = Number.isFinite(st.strokeWidth) ? st.strokeWidth : 2.4;
        const noStroke = !!st.noStroke;
        const noPoints = !!st.noPoints;
        ctx.save();
        ctx.strokeStyle = strokeCol;
        ctx.fillStyle = fillCol;
        ctx.lineWidth = lineW;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (st.dashed) ctx.setLineDash([7, 5]);
        if (comp.geoKind === 'circle') {
          let cx, cy, r;
          try { cx = comp.center.xFn(params); cy = comp.center.yFn(params); r = comp.rFn(params); } catch { ctx.restore(); return; }
          if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(r) || r < 0) { ctx.restore(); return; }
          const px = toX(cx, w), py = toY(cy, h), rx = r * getSX(), ry = r * getSY();
          const fillOp = Number.isFinite(st.fillOpacity) ? st.fillOpacity : (st.fillColor ? 0.85 : 0.08);
          if (fillOp > 0) { ctx.globalAlpha = fillOp; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
          if (!noStroke) { ctx.globalAlpha = 1; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); }
          if (!noPoints) { ctx.globalAlpha = 1; ctx.fillStyle = strokeCol; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill(); }
        } else if (comp.geoKind === 'segment' || comp.geoKind === 'vector' || comp.geoKind === 'line') {
          let x1, y1, x2, y2;
          try { x1 = comp.p1.xFn(params); y1 = comp.p1.yFn(params); x2 = comp.p2.xFn(params); y2 = comp.p2.yFn(params); } catch { ctx.restore(); return; }
          if (![x1, y1, x2, y2].every(Number.isFinite)) { ctx.restore(); return; }
          const px1 = toX(x1, w), py1 = toY(y1, h), px2 = toX(x2, w), py2 = toY(y2, h);
          if (Number.isFinite(st.alpha)) ctx.globalAlpha = st.alpha;
          if (comp.geoKind === 'line') {
            const dx = px2 - px1, dy = py2 - py1;
            const len = Math.hypot(dx, dy);
            if (len > 1e-6 && !noStroke) {
              const s = Math.max(w, h) * 2 / len;
              ctx.beginPath(); ctx.moveTo(px1 - dx * s, py1 - dy * s); ctx.lineTo(px1 + dx * s, py1 + dy * s); ctx.stroke();
            }
          } else {
            if (!noStroke) { ctx.beginPath(); ctx.moveTo(px1, py1); ctx.lineTo(px2, py2); ctx.stroke(); }
            if (comp.geoKind === 'vector') {
              ctx.setLineDash([]);
              ctx.fillStyle = strokeCol;
              const ang = Math.atan2(py2 - py1, px2 - px1);
              const ah = Math.max(8, lineW * 3.8);
              ctx.beginPath();
              ctx.moveTo(px2, py2);
              ctx.lineTo(px2 - ah * Math.cos(ang - 0.42), py2 - ah * Math.sin(ang - 0.42));
              ctx.lineTo(px2 - ah * Math.cos(ang + 0.42), py2 - ah * Math.sin(ang + 0.42));
              ctx.closePath(); ctx.fill();
            }
          }
          if (!noPoints) {
            ctx.fillStyle = strokeCol;
            ctx.beginPath(); ctx.arc(px1, py1, 3.8, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(px2, py2, 3.8, 0, Math.PI * 2); ctx.fill();
          }
        } else if (comp.geoKind === 'polygon') {
          const pts = [];
          for (const pt of comp.pts) {
            let x, y; try { x = pt.xFn(params); y = pt.yFn(params); } catch { ctx.restore(); return; }
            if (!Number.isFinite(x) || !Number.isFinite(y)) { ctx.restore(); return; }
            pts.push([toX(x, w), toY(y, h)]);
          }
          if (pts.length >= 3) {
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
            ctx.closePath();
            const fillOp = Number.isFinite(st.fillOpacity) ? st.fillOpacity : (st.fillColor ? 0.9 : (dark ? 0.2 : 0.14));
            if (fillOp > 0) { ctx.globalAlpha = fillOp; ctx.fill(); }
            if (!noStroke) { ctx.globalAlpha = 1; ctx.stroke(); }
            if (!noPoints) {
              ctx.globalAlpha = 1;
              ctx.fillStyle = strokeCol;
              pts.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill(); });
            }
          }
        }
        ctx.restore();
      });

      // Data Scatter Plot & Regressions (Phase 4/5 + Round 3 Exp/Log)
      if (dataStatsCfg.showScatter || dataStatsCfg.showLinear || dataStatsCfg.showQuad || dataStatsCfg.showExp || dataStatsCfg.showLog) {
        const dPts = dataStatsCfg.rows.filter(r => Number.isFinite(r.x) && Number.isFinite(r.y));
        if (dataStatsCfg.showLinear && dPts.length >= 2) {
          const lr = computeLinearReg(dPts);
          if (lr) {
            ctx.save();
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 2.1;
            ctx.setLineDash([7, 4]);
            ctx.beginPath();
            ctx.moveTo(0, toY(lr.a * xMin + lr.b, h));
            ctx.lineTo(w, toY(lr.a * xMax + lr.b, h));
            ctx.stroke();
            ctx.restore();
          }
        }
        if (dataStatsCfg.showQuad && dPts.length >= 3) {
          const qr = computeQuadReg(dPts);
          if (qr) {
            ctx.save();
            ctx.strokeStyle = '#8b5cf6';
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            for (let i = 0; i <= 240; i++) {
              const px = (i / 240) * w;
              const x = fromX(px, w);
              const py = toY(qr.a * x * x + qr.b * x + qr.c, h);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        if (dataStatsCfg.showExp && dPts.length >= 2) {
          const er = computeExpReg(dPts);
          if (er) {
            ctx.save();
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 2.1;
            ctx.setLineDash([5, 3]);
            ctx.beginPath();
            let started = false;
            for (let i = 0; i <= 240; i++) {
              const px = (i / 240) * w;
              const x = fromX(px, w);
              const y = er.a * Math.exp(er.b * x);
              if (!Number.isFinite(y) || Math.abs(y) > 1e6) { started = false; continue; }
              const py = toY(y, h);
              if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        if (dataStatsCfg.showLog && dPts.length >= 2) {
          const lgr = computeLogReg(dPts);
          if (lgr) {
            ctx.save();
            ctx.strokeStyle = '#ec4899';
            ctx.lineWidth = 2.1;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            let started = false;
            for (let i = 0; i <= 240; i++) {
              const px = (i / 240) * w;
              const x = fromX(px, w);
              if (x <= 0) { started = false; continue; }
              const y = lgr.a + lgr.b * Math.log(x);
              if (!Number.isFinite(y) || Math.abs(y) > 1e6) { started = false; continue; }
              const py = toY(y, h);
              if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        if (dataStatsCfg.showScatter) {
          ctx.save();
          dPts.forEach(r => {
            const px = toX(r.x, w), py = toY(r.y, h);
            if (px < -12 || px > w + 12 || py < -12 || py > h + 12) return;
            ctx.fillStyle = '#059669';
            ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(px, py, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          ctx.restore();
        }
      }

      // ---- Phase 3/5: Graph Analysis & Interactive Calculus Overlays ----
      const _aTarget = getAnalysisTarget();
      if (_aTarget && (analysisCfg.open || analysisCfg.showDeriv1 || analysisCfg.showDeriv2 || analysisCfg.showTangent || analysisCfg.showNormal || analysisCfg.showIntegral || analysisCfg.showBetween)) {
        const aFn = _aTarget.compiled.fn;
        // 1b. Region between two curves f(x) and g(x) over [a, b]
        if (analysisCfg.showBetween && Number.isFinite(analysisCfg.a) && Number.isFinite(analysisCfg.b) && analysisCfg.a !== analysisCfg.b) {
          const bTarget = getSecondAnalysisTarget(_aTarget);
          if (bTarget) {
            const bFn = bTarget.compiled.fn;
            const lo = Math.min(analysisCfg.a, analysisCfg.b);
            const hi = Math.max(analysisCfg.a, analysisCfg.b);
            const iSteps = 120;
            const dxS = (hi - lo) / iSteps;
            const topPts = [];
            const botPts = [];
            for (let i = 0; i <= iSteps; i++) {
              const x = lo + i * dxS;
              let ya, yb;
              try { ya = aFn(x, params); yb = bFn(x, params); } catch { ya = yb = NaN; }
              if (!Number.isFinite(ya) || !Number.isFinite(yb)) continue;
              const px = toX(x, w);
              topPts.push([px, Math.max(-h, Math.min(h * 2, toY(ya, h)))]);
              botPts.push([px, Math.max(-h, Math.min(h * 2, toY(yb, h)))]);
            }
            if (topPts.length >= 2) {
              ctx.save();
              ctx.fillStyle = '#0284c7';
              ctx.globalAlpha = dark ? 0.24 : 0.16;
              ctx.beginPath();
              ctx.moveTo(topPts[0][0], topPts[0][1]);
              for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
              for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
              ctx.closePath();
              ctx.fill();
              ctx.globalAlpha = 0.72;
              ctx.strokeStyle = '#0284c7';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(topPts[0][0], topPts[0][1]); ctx.lineTo(botPts[0][0], botPts[0][1]);
              const lastI = topPts.length - 1;
              ctx.moveTo(topPts[lastI][0], topPts[lastI][1]); ctx.lineTo(botPts[lastI][0], botPts[lastI][1]);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
        // 1. Integral shaded region ∫_a^b f(x) dx
        if (analysisCfg.showIntegral && Number.isFinite(analysisCfg.a) && Number.isFinite(analysisCfg.b) && analysisCfg.a !== analysisCfg.b) {
          const lo = Math.min(analysisCfg.a, analysisCfg.b);
          const hi = Math.max(analysisCfg.a, analysisCfg.b);
          const iSteps = 120;
          const idxStep = (hi - lo) / iSteps;
          const zeroY = Math.max(0, Math.min(h, toY(0, h)));
          ctx.save();
          ctx.fillStyle = _aTarget.color;
          ctx.globalAlpha = dark ? 0.24 : 0.16;
          ctx.beginPath();
          let started = false;
          for (let i = 0; i <= iSteps; i++) {
            const x = lo + i * idxStep;
            let y; try { y = aFn(x, params); } catch { y = NaN; }
            if (!Number.isFinite(y)) continue;
            const px = toX(x, w);
            const py = Math.max(-h, Math.min(h * 2, toY(y, h)));
            if (!started) { ctx.moveTo(px, zeroY); ctx.lineTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          }
          if (started) {
            ctx.lineTo(toX(hi, w), zeroY);
            ctx.closePath();
            ctx.fill();
          }
          ctx.globalAlpha = 0.7;
          ctx.strokeStyle = _aTarget.color;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 3]);
          [lo, hi].forEach(bx => {
            const px = toX(bx, w);
            let by; try { by = aFn(bx, params); } catch { by = NaN; }
            if (!Number.isFinite(by)) return;
            ctx.beginPath();
            ctx.moveTo(px, zeroY);
            ctx.lineTo(px, toY(by, h));
            ctx.stroke();
          });
          ctx.restore();
        }
        // 2. First derivative f'(x)
        if (analysisCfg.showDeriv1) {
          ctx.save();
          ctx.strokeStyle = '#7c3aed';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          let dr = false, prevPy = 0;
          for (let i = 0; i <= 520; i++) {
            const px = (i / 520) * w;
            const x = fromX(px, w);
            const dy = numDeriv1(aFn, x);
            if (!Number.isFinite(dy)) { dr = false; continue; }
            const py = toY(dy, h);
            if (Math.abs(py) > h * 10 || (dr && Math.abs(py - prevPy) > h * 0.85)) { ctx.moveTo(px, py); dr = true; }
            else if (!dr) { ctx.moveTo(px, py); dr = true; }
            else ctx.lineTo(px, py);
            prevPy = py;
          }
          ctx.stroke();
          ctx.restore();
        }
        // 3. Second derivative f''(x)
        if (analysisCfg.showDeriv2) {
          ctx.save();
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([2, 4]);
          ctx.beginPath();
          let dr = false, prevPy = 0;
          for (let i = 0; i <= 420; i++) {
            const px = (i / 420) * w;
            const x = fromX(px, w);
            const d2 = numDeriv2(aFn, x);
            if (!Number.isFinite(d2)) { dr = false; continue; }
            const py = toY(d2, h);
            if (Math.abs(py) > h * 10 || (dr && Math.abs(py - prevPy) > h * 0.85)) { ctx.moveTo(px, py); dr = true; }
            else if (!dr) { ctx.moveTo(px, py); dr = true; }
            else ctx.lineTo(px, py);
            prevPy = py;
          }
          ctx.stroke();
          ctx.restore();
        }
        // 4. Tangent & Normal lines at x0
        if ((analysisCfg.showTangent || analysisCfg.showNormal) && Number.isFinite(analysisCfg.x0)) {
          const x0 = analysisCfg.x0;
          let y0; try { y0 = aFn(x0, params); } catch { y0 = NaN; }
          const m = numDeriv1(aFn, x0);
          if (Number.isFinite(y0) && Number.isFinite(m)) {
            const p0x = toX(x0, w), p0y = toY(y0, h);
            if (analysisCfg.showTangent) {
              ctx.save();
              ctx.strokeStyle = '#0d9488';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(0, toY(y0 + m * (xMin - x0), h));
              ctx.lineTo(w, toY(y0 + m * (xMax - x0), h));
              ctx.stroke();
              ctx.restore();
            }
            if (analysisCfg.showNormal) {
              ctx.save();
              ctx.strokeStyle = '#e11d48';
              ctx.lineWidth = 1.9;
              ctx.setLineDash([5, 4]);
              ctx.beginPath();
              if (Math.abs(m) < 1e-6) {
                ctx.moveTo(p0x, 0); ctx.lineTo(p0x, h);
              } else {
                const mn = -1 / m;
                ctx.moveTo(0, toY(y0 + mn * (xMin - x0), h));
                ctx.lineTo(w, toY(y0 + mn * (xMax - x0), h));
              }
              ctx.stroke();
              ctx.restore();
            }
            // Anchor point at (x0, f(x0))
            ctx.save();
            ctx.fillStyle = '#0d9488';
            ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(p0x, p0y, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        }
        // 5. Inflection points & asymptotes when analysis panel is open
        if (analysisCfg.open) {
          const asym = findAsymptotes(aFn, xMin, xMax);
          ctx.save();
          ctx.strokeStyle = dark ? 'rgba(248,113,113,0.45)' : 'rgba(220,38,38,0.38)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          asym.vertical.forEach(vx => {
            const px = toX(vx, w);
            if (px >= 0 && px <= w) { ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke(); }
          });
          asym.horizontal.forEach(hy => {
            const py = toY(hy, h);
            if (py >= 0 && py <= h) { ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke(); }
          });
          ctx.restore();

          const infl = findInflectionPoints(aFn, xMin, xMax);
          ctx.save();
          ctx.fillStyle = '#d97706';
          ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
          ctx.lineWidth = 1.5;
          infl.forEach(pt => {
            const px = toX(pt.x, w), py = toY(pt.y, h);
            if (px < -10 || px > w + 10 || py < -10 || py > h + 10) return;
            ctx.beginPath();
            ctx.moveTo(px, py - 6); ctx.lineTo(px + 6, py);
            ctx.lineTo(px, py + 6); ctx.lineTo(px - 6, py);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          });
          ctx.restore();
          updateAnalysisReadout(_aTarget, aFn, xMin, xMax, infl, asym);
        }
      }

      // ---- Auto-detect Desmos Key Points (roots, y-intercept, local extrema) ----
      lastKeyPoints = [];
      if (showKeyPoints) {
        const kScan = Math.min(Math.max(w, 360), 720);
        const kdx = (xMax - xMin) / kScan;
        const eps = Math.max(kdx * 0.25, 1e-4);
        exprs.forEach(item => {
          if (!item.visible || !item.compiled || !item.compiled.fn || item.compiled.isPoints || item.compiled.ineq) return;
          const fn = item.compiled.fn;
          // y-intercept
          if (xMin <= 0 && xMax >= 0) {
            let y0; try { y0 = fn(0, params); } catch { y0 = NaN; }
            if (Number.isFinite(y0)) {
              const p0x = toX(0, w), p0y = toY(y0, h);
              if (p0y >= 0 && p0y <= h) lastKeyPoints.push({ kind: 'y-int', x: 0, y: y0, px: p0x, py: p0y, color: item.color });
            }
          }
          let prevX = xMin, prevY;
          try { prevY = fn(prevX, params); } catch { prevY = NaN; }
          let prevSlope = NaN;
          for (let i = 1; i <= kScan; i++) {
            const cx = xMin + i * kdx;
            let cy; try { cy = fn(cx, params); } catch { cy = NaN; }
            if (Number.isFinite(prevY) && Number.isFinite(cy) && Math.abs(cy - prevY) < (yMax - yMin) * 0.8) {
              // Root (x-intercept)
              if ((prevY < 0 && cy > 0) || (prevY > 0 && cy < 0)) {
                let lo = prevX, hi = cx, yLo = prevY;
                for (let it = 0; it < 20; it++) {
                  const mid = 0.5 * (lo + hi);
                  let ym; try { ym = fn(mid, params); } catch { ym = NaN; }
                  if (!Number.isFinite(ym)) break;
                  if ((yLo < 0 && ym < 0) || (yLo > 0 && ym > 0)) { lo = mid; yLo = ym; } else hi = mid;
                }
                const rx = 0.5 * (lo + hi);
                const rpx = toX(rx, w), rpy = toY(0, h);
                if (rpy >= 0 && rpy <= h && Math.abs(rx) > eps) {
                  lastKeyPoints.push({ kind: 'root', x: rx, y: 0, px: rpx, py: rpy, color: item.color });
                }
              }
              // Extrema via slope sign change
              const slope = (cy - prevY) / kdx;
              if (Number.isFinite(prevSlope) && ((prevSlope > 0 && slope < 0) || (prevSlope < 0 && slope > 0))) {
                const ex = prevX, ey = prevY;
                const epx = toX(ex, w), epy = toY(ey, h);
                if (epy >= 0 && epy <= h && Math.abs(ex) > eps) {
                  const dup = lastKeyPoints.some(kp => Math.abs(kp.px - epx) < 10 && Math.abs(kp.py - epy) < 10);
                  if (!dup) lastKeyPoints.push({ kind: prevSlope > 0 ? 'max' : 'min', x: ex, y: ey, px: epx, py: epy, color: item.color });
                }
              }
              prevSlope = slope;
            } else {
              prevSlope = NaN;
            }
            prevX = cx; prevY = cy;
          }
        });
        // Draw gray Desmos-style dots for key points (cap to avoid clutter)
        lastKeyPoints.slice(0, 60).forEach(kp => {
          const isNear = hoverPx && Math.hypot(kp.px - hoverPx.x, kp.py - hoverPx.y) < 13;
          ctx.fillStyle = isNear ? kp.color : (dark ? '#94a3b8' : '#64748b');
          ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(kp.px, kp.py, isNear ? 5.2 : 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      }

      // ---- Compute & draw intersection points (bisection-refined to ~1e-9) ----
      const interBadge = document.getElementById('dsInterBadge');
      const interText = document.getElementById('dsInterText');
      lastIntersections = [];
      if (showIntersections) {
        const active = exprs.filter(it => it.visible && it.compiled && (it.compiled.fn || it.compiled.isVertical));
        if (active.length >= 2) {
          const scanN = Math.min(Math.max(w * 2, 700), 1600);
          const dx = (xMax - xMin) / scanN;
          const jumpLimit = Math.max(h / view.scale * 1.4, 20);
          for (let i = 0; i < active.length; i++) {
            for (let j = i + 1; j < active.length; j++) {
              const A = active[i], B = active[j];
              // Handle vertical line x = c intersecting y = f(x) directly!
              if (A.compiled.isVertical !== B.compiled.isVertical) {
                const vItem = A.compiled.isVertical ? A : B;
                const fItem = A.compiled.isVertical ? B : A;
                let rx, ry;
                try { rx = vItem.compiled.xFn(params); ry = fItem.compiled.fn(rx, params); } catch { rx = ry = NaN; }
                if (Number.isFinite(rx) && Number.isFinite(ry)) {
                  const pX = toX(rx, w), pY = toY(ry, h);
                  if (pX >= -4 && pX <= w + 4 && pY >= -4 && pY <= h + 4) {
                    const dup = lastIntersections.some(pt => Math.abs(pt.x - rx) < 1e-3 && Math.abs(pt.y - ry) < 1e-3);
                    if (!dup) lastIntersections.push({ x: rx, y: ry, px: pX, py: pY, c1: A.color, c2: B.color });
                  }
                }
                continue;
              }
              if (A.compiled.isVertical && B.compiled.isVertical) continue;
              const fa = A.compiled.fn;
              const fb = B.compiled.fn;
              const diff = (xv) => {
                try {
                  const ya = fa(xv, params), yb = fb(xv, params);
                  return (Number.isFinite(ya) && Number.isFinite(yb)) ? (ya - yb) : NaN;
                } catch { return NaN; }
              };
              let prevX = xMin, prevD = diff(xMin), prevAbs = Math.abs(prevD);
              let prevPrevAbs = Infinity;
              for (let s = 1; s <= scanN; s++) {
                const curX = xMin + s * dx;
                const curD = diff(curX);
                const curAbs = Math.abs(curD);
                if (Number.isFinite(prevD) && Number.isFinite(curD)) {
                  let rx = null;
                  if (Math.abs(curD - prevD) < jumpLimit) {
                    if (prevD === 0) rx = prevX;
                    else if (curD === 0) rx = curX;
                    else if ((prevD < 0 && curD > 0) || (prevD > 0 && curD < 0)) {
                      // Bisection refinement (36 iterations => ~1e-11 relative precision)
                      let lo = prevX, hi = curX, dLo = prevD;
                      for (let it = 0; it < 36; it++) {
                        const mid = 0.5 * (lo + hi);
                        const dMid = diff(mid);
                        if (!Number.isFinite(dMid)) break;
                        if (Math.abs(dMid) < 1e-11) { lo = hi = mid; break; }
                        if ((dLo < 0 && dMid < 0) || (dLo > 0 && dMid > 0)) { lo = mid; dLo = dMid; }
                        else hi = mid;
                      }
                      rx = 0.5 * (lo + hi);
                    } else if (prevAbs < curAbs && prevAbs <= prevPrevAbs && prevAbs < (h / view.scale) * 0.015) {
                      // Local minimum near zero (tangent touching point)
                      rx = prevX;
                    }
                  }
                  if (rx !== null) {
                    let ry;
                    try { ry = fa(rx, params); } catch { ry = NaN; }
                    if (Number.isFinite(ry) && Math.abs(diff(rx)) < Math.max(0.05, Math.abs(ry) * 0.01 + 1e-3)) {
                      const pX = toX(rx, w), pY = toY(ry, h);
                      if (pX >= -4 && pX <= w + 4 && pY >= -4 && pY <= h + 4) {
                        const dup = lastIntersections.some(pt => Math.abs(pt.x - rx) < Math.max(dx * 0.6, 1e-3) && Math.abs(pt.y - ry) < Math.max((yMax - yMin) * 0.01, 1e-3));
                        if (!dup) lastIntersections.push({ x: rx, y: ry, px: pX, py: pY, c1: active[i].color, c2: active[j].color });
                      }
                    }
                  }
                }
                prevPrevAbs = prevAbs;
                prevX = curX; prevD = curD; prevAbs = curAbs;
              }
            }
          }
        }
      }

      // Draw all detected intersection dots
      let snappedInter = null;
      if (hoverPx && lastIntersections.length) {
        let bestD = 18;
        for (const pt of lastIntersections) {
          const d = Math.hypot(pt.px - hoverPx.x, pt.py - hoverPx.y);
          if (d < bestD) { bestD = d; snappedInter = pt; }
        }
      }
      const focusPt = snappedInter || (lockedInter ? lastIntersections.find(pt => Math.abs(pt.x - lockedInter.x) < 1e-3 && Math.abs(pt.y - lockedInter.y) < 1e-3) : null);

      const drawTooltip = (px, py, txt, accent) => {
        ctx.font = '700 11.5px ui-monospace, SFMono-Regular, monospace';
        const tw = ctx.measureText(txt).width + 14;
        let bx = px + 12, by = py - 30;
        if (bx + tw > w - 6) bx = px - tw - 12;
        if (by < 6) by = py + 14;
        ctx.fillStyle = dark ? 'rgba(15,23,42,0.94)' : 'rgba(255,255,255,0.96)';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 24, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, bx + 7, by + 12);
      };

      lastIntersections.forEach(pt => {
        const isFocus = focusPt === pt;
        if (isFocus) {
          // Crosshair guides to axes for exact reading
          ctx.save();
          ctx.strokeStyle = 'rgba(239,68,68,0.55)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(pt.px, pt.py); ctx.lineTo(pt.px, axY);
          ctx.moveTo(pt.px, pt.py); ctx.lineTo(axX, pt.py);
          ctx.stroke();
          ctx.restore();
          // Outer glow ring
          ctx.fillStyle = 'rgba(239,68,68,0.22)';
          ctx.beginPath(); ctx.arc(pt.px, pt.py, 11, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = isFocus ? '#ef4444' : (dark ? '#f8fafc' : '#0f172a');
        ctx.strokeStyle = isFocus ? '#ffffff' : (dark ? '#0f172a' : '#ffffff');
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, isFocus ? 6 : 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      if (interBadge && interText) {
        if (showIntersections && lastIntersections.length) {
          interBadge.style.display = 'inline-flex';
          interText.textContent = T('ui.intersections', lastIntersections.length);
        } else {
          interBadge.style.display = 'none';
        }
      }

      let nearKeyPt = null;
      if (!focusPt && hoverPx && lastKeyPoints.length) {
        let bestKD = 14;
        for (const kp of lastKeyPoints) {
          const d = Math.hypot(kp.px - hoverPx.x, kp.py - hoverPx.y);
          if (d < bestKD) { bestKD = d; nearKeyPt = kp; }
        }
      }
      if (focusPt) {
        const fx = Number(focusPt.x.toFixed(4)), fy = Number(focusPt.y.toFixed(4));
        drawTooltip(focusPt.px, focusPt.py, `∩ (${fx}, ${fy})`, '#ef4444');
        statusEl.textContent = `∩ x = ${fx}, y = ${fy}`;
      } else if (nearKeyPt) {
        const tag = nearKeyPt.kind === 'root' ? 'Nghiệm' : (nearKeyPt.kind === 'y-int' ? 'Cắt Oy' : (nearKeyPt.kind === 'max' ? 'Cực đại' : 'Cực tiểu'));
        const kx = Number(nearKeyPt.x.toFixed(3)), ky = Number(nearKeyPt.y.toFixed(3));
        drawTooltip(nearKeyPt.px, nearKeyPt.py, `${tag} (${kx}, ${ky})`, nearKeyPt.color);
        statusEl.textContent = `${tag}: x = ${kx}, y = ${ky}`;
      } else if (hoverPx) {
        // Hover trace dot snapping to nearest curve
        const hx = fromX(hoverPx.x, w);
        let best = null;
        exprs.forEach(item => {
          if (!item.visible || !item.compiled || !item.compiled.fn) return;
          let y;
          try { y = item.compiled.fn(hx, params); } catch { y = NaN; }
          if (!Number.isFinite(y)) return;
          const py = toY(y, h);
          const dist = Math.abs(py - hoverPx.y);
          if (dist < 28 && (!best || dist < best.dist)) {
            best = { px: hoverPx.x, py, x: hx, y, color: item.color, dist };
          }
        });
        if (best) {
          ctx.fillStyle = best.color;
          ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(best.px, best.py, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawTooltip(best.px, best.py, `(${fmtNum(best.x)}, ${fmtNum(best.y)})`, best.color);
          statusEl.textContent = `x = ${fmtNum(best.x)}, y = ${fmtNum(best.y)}`;
        } else {
          const hy = fromY(hoverPx.y, h);
          statusEl.textContent = `x = ${fmtNum(hx)}, y = ${fmtNum(hy)}`;
        }
      }
    }

    function ensureAnim() {
      if (animRaf) return;
      lastTs = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - lastTs) / 1000, 0.05);
        lastTs = now;
        const keys = Object.keys(playingParams);
        if (!keys.length || !modal.classList.contains('open')) {
          animRaf = null;
          return;
        }
        keys.forEach(k => {
          const cfg = paramCfg[k] || { min: -10, max: 10, step: 0.05, speed: 1, mode: 'bounce' };
          const mode = cfg.mode || 'bounce';
          const span = Math.max(cfg.max - cfg.min, 0.1);
          const dir = mode === 'bounce' ? playingParams[k] : 1;
          let v = (params[k] ?? cfg.min) + dir * dt * (span * 0.18) * (cfg.speed || 1);
          if (mode === 'loop') {
            if (v >= cfg.max) v = cfg.min;
            else if (v < cfg.min) v = cfg.min;
            playingParams[k] = 1;
          } else if (mode === 'once') {
            if (v >= cfg.max) {
              v = cfg.max;
              delete playingParams[k];
              const pbtn = slidersEl.querySelector(`[data-pp="${k}"]`);
              if (pbtn) { pbtn.classList.remove('playing'); }
            } else if (v < cfg.min) {
              v = cfg.min;
            }
          } else {
            if (v >= cfg.max) { v = cfg.max; playingParams[k] = -1; }
            if (v <= cfg.min) { v = cfg.min; playingParams[k] = 1; }
          }
          params[k] = v;
          const lbl = slidersEl.querySelector(`[data-pv="${k}"]`);
          const rng = slidersEl.querySelector(`[data-pr="${k}"]`);
          if (lbl) lbl.textContent = v.toFixed(2);
          if (rng) rng.value = v;
        });
        drawCached();
        animRaf = requestAnimationFrame(tick);
      };
      animRaf = requestAnimationFrame(tick);
    }

    // Interactions
    canvas.addEventListener('pointerdown', (e) => {
      const rect = stage.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      // Drop point mode or Shift+Click adds a new labeled point directly on the graph
      if (pointDropMode || e.shiftKey) {
        const wx = Number(fromX(mx, rect.width).toFixed(2));
        const wy = Number(fromY(my, rect.height).toFixed(2));
        const letterIdx = exprs.filter(x => x.compiled && x.compiled.isPoints).length;
        const lbl = String.fromCharCode(65 + (letterIdx % 26));
        addExpr(`${lbl} = (${wx}, ${wy})`);
        editingId = null;
        renderExprList();
        resize();
        return;
      }
      // Check if grabbing a draggable plotted point
      let hitPt = null, bestD = 14;
      for (const pt of lastPlottedPoints) {
        if (!pt.draggable) continue;
        const d = Math.hypot(pt.px - mx, pt.py - my);
        if (d < bestD) { bestD = d; hitPt = pt; }
      }
      if (hitPt) {
        draggingPoint = hitPt;
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      drag = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      const rect = stage.getBoundingClientRect();
      hoverPx = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (draggingPoint) {
        let rawX = fromX(hoverPx.x, rect.width);
        let rawY = fromY(hoverPx.y, rect.height);
        if (snapToInteger) {
          const snapPx = 15;
          const rx = Math.round(rawX);
          const ry = Math.round(rawY);
          if (Math.abs(rawX - rx) * getSX() <= snapPx) rawX = rx;
          if (Math.abs(rawY - ry) * getSY() <= snapPx) rawY = ry;
        }
        const wx = Number(rawX.toFixed(2));
        const wy = Number(rawY.toFixed(2));
        if (draggingPoint.xParam || draggingPoint.yParam) {
          const syncParamSlider = (pk, val) => {
            if (!pk) return;
            const cfg = paramCfg[pk];
            const finalV = cfg ? Math.min(cfg.max, Math.max(cfg.min, val)) : val;
            params[pk] = Number(finalV.toFixed(2));
            const rng = slidersEl.querySelector(`[data-pr="${pk}"]`);
            const lbl = slidersEl.querySelector(`[data-pv="${pk}"]`);
            if (rng) rng.value = params[pk];
            if (lbl) lbl.textContent = params[pk].toFixed(2);
          };
          syncParamSlider(draggingPoint.xParam, wx);
          syncParamSlider(draggingPoint.yParam, wy);
          scheduleDraw(Math.round(rect.width), Math.round(rect.height));
          return;
        }
        const it = draggingPoint.item;
        const lbl = draggingPoint.label ? draggingPoint.label + ' = ' : '';
        it.text = `${lbl}(${wx}, ${wy})`;
        compileAll();
        const rowEl = exprListEl.querySelector(`.ds-expr-input[data-id="${it.id}"]`)?.closest('.ds-expr-row');
        if (rowEl) {
          const inpEl = rowEl.querySelector('.ds-expr-input');
          const mEl = rowEl.querySelector('.ds-expr-math');
          if (inpEl) inpEl.value = it.text;
          if (mEl) renderMathEl(mEl, it.text, editingId === it.id);
        }
        scheduleDraw(Math.round(rect.width), Math.round(rect.height));
        return;
      }
      if (drag) {
        view.cx = drag.cx - (e.clientX - drag.x) / getSX();
        view.cy = drag.cy + (e.clientY - drag.y) / getSY();
      }
      scheduleDraw(Math.round(rect.width), Math.round(rect.height));
    });
    canvas.addEventListener('pointerup', (e) => {
      if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5 && lastIntersections.length) {
        const rect = stage.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        let hit = null, bestD = 18;
        for (const pt of lastIntersections) {
          const d = Math.hypot(pt.px - mx, pt.py - my);
          if (d < bestD) { bestD = d; hit = pt; }
        }
        lockedInter = hit ? { x: hit.x, y: hit.y } : null;
        scheduleDraw(Math.round(rect.width), Math.round(rect.height));
      }
      drag = null;
      draggingPoint = null;
    });
    canvas.addEventListener('pointerleave', () => { hoverPx = null; drag = null; draggingPoint = null; scheduleDraw(); });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const w = rect.width, h = rect.height;
      const wx = fromX(mx, w);
      const wy = fromY(my, h);
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      const curX = getSX(), curY = getSY();
      if (e.shiftKey && !e.ctrlKey && !e.altKey) {
        lockAxisRatio = false;
        setViewScales(curX * factor, curY);
      } else if (e.ctrlKey || e.altKey) {
        lockAxisRatio = false;
        setViewScales(curX, curY * factor);
      } else {
        setViewScales(curX * factor, curY * factor);
      }
      view.cx = wx - (mx - w / 2) / getSX();
      view.cy = wy + (my - h / 2) / getSY();
      scheduleDraw(Math.round(w), Math.round(h));
    }, { passive: false });

    // Two-finger pinch-to-zoom & pan for mobile touch screens
    let pinchState = null;
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        drag = null;
        draggingPoint = null;
        const rect = stage.getBoundingClientRect();
        const t0 = e.touches[0], t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        const mx = (t0.clientX + t1.clientX) / 2 - rect.left;
        const my = (t0.clientY + t1.clientY) / 2 - rect.top;
        pinchState = {
          dist,
          scaleX: getSX(),
          scaleY: getSY(),
          wx: fromX(mx, rect.width),
          wy: fromY(my, rect.height)
        };
      }
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinchState) {
        e.preventDefault();
        const rect = stage.getBoundingClientRect();
        const t0 = e.touches[0], t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        const mx = (t0.clientX + t1.clientX) / 2 - rect.left;
        const my = (t0.clientY + t1.clientY) / 2 - rect.top;
        const w = rect.width, h = rect.height;
        const ratio = dist / pinchState.dist;
        setViewScales(pinchState.scaleX * ratio, pinchState.scaleY * ratio);
        view.cx = pinchState.wx - (mx - w / 2) / getSX();
        view.cy = pinchState.wy + (my - h / 2) / getSY();
        draw(Math.round(w), Math.round(h));
      }
    }, { passive: false });
    const endPinch = (e) => {
      if (!e.touches || e.touches.length < 2) pinchState = null;
    };
    canvas.addEventListener('touchend', endPinch);
    canvas.addEventListener('touchcancel', endPinch);

    document.getElementById('dsZoomIn').addEventListener('click', () => { setViewScales(getSX() * 1.25, getSY() * 1.25); resize(); });
    document.getElementById('dsZoomOut').addEventListener('click', () => { setViewScales(getSX() / 1.25, getSY() / 1.25); resize(); });
    document.getElementById('dsHome').addEventListener('click', () => { view.cx = 0; view.cy = 0; lockAxisRatio = true; setViewScales(52, 52); resize(); });
    document.getElementById('dsToggleGrid').addEventListener('click', () => { showMinorGrid = !showMinorGrid; resize(); });
    const FS_ENTER_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
    const FS_EXIT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h4v4"/><path d="M20 10h-4V6"/><path d="M14 4v4h4"/><path d="M10 20v-4H6"/></svg>';
    const getNativeFsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    const DS_FS_STORE_KEY = 'ps_ds_fullscreen_v1';
    const isMobileViewport = () => window.innerWidth <= 780;
    const readDsFsPref = () => {
      try {
        const v = localStorage.getItem(DS_FS_STORE_KEY);
        if (v === '1') return true;
        if (v === '0') return false;
      } catch (_) {}
      return isMobileViewport();
    };
    const saveDsFsPref = (on) => {
      try { localStorage.setItem(DS_FS_STORE_KEY, on ? '1' : '0'); } catch (_) {}
    };
    const syncDsFsButtons = () => {
      const nativeFs = Boolean(getNativeFsEl());
      const cssFs = modal.classList.contains('is-fullscreen');
      const active = nativeFs || cssFs;
      const hb = document.getElementById('dsExpandBtn');
      const tb = document.getElementById('dsExpandTool');
      const mb = document.getElementById('dsMobileFullscreenBtn');
      const chk = document.getElementById('dsSetFullscreen');
      if (hb) { hb.classList.toggle('active', active); hb.textContent = active ? '🗗' : '⛶'; }
      if (tb) { tb.classList.toggle('active', active); tb.textContent = active ? '🗗' : '⛶'; }
      if (chk) { chk.checked = active; }
      if (mb) {
        mb.classList.toggle('active', nativeFs);
        mb.innerHTML = nativeFs ? FS_EXIT_SVG : FS_ENTER_SVG;
        mb.title = nativeFs ? 'Thoát toàn màn hình' : 'Toàn màn hình';
        mb.setAttribute('aria-label', mb.title);
      }
    };
    const toggleDsNativeFullscreen = async () => {
      const cur = getNativeFsEl();
      if (cur) {
        try {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
        } catch { /* ignore */ }
      } else {
        modal.classList.add('is-fullscreen');
        const target = modal || document.documentElement;
        try {
          if (target.requestFullscreen) await target.requestFullscreen();
          else if (target.webkitRequestFullscreen) await target.webkitRequestFullscreen();
        } catch { /* ignore */ }
      }
      syncDsFsButtons();
      setTimeout(resize, 60);
    };
    document.addEventListener('fullscreenchange', () => {
      syncDsFsButtons();
      if (modal.classList.contains('open')) setTimeout(resize, 60);
    });
    document.addEventListener('webkitfullscreenchange', () => {
      syncDsFsButtons();
      if (modal.classList.contains('open')) setTimeout(resize, 60);
    });
    const toggleDsFullscreen = () => {
      const fs = modal.classList.toggle('is-fullscreen');
      if (!fs && getNativeFsEl()) {
        try {
          if (document.exitFullscreen) document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } catch { /* ignore */ }
      }
      syncDsFsButtons();
      setTimeout(resize, 30);
    };
    document.getElementById('dsExpandBtn')?.addEventListener('click', toggleDsFullscreen);
    document.getElementById('dsExpandTool')?.addEventListener('click', toggleDsNativeFullscreen);
    document.getElementById('dsToggleSidebarBtn')?.addEventListener('click', (e) => {
      const hid = modal.classList.toggle('is-sidebar-hidden');
      e.currentTarget.classList.toggle('active', hid);
      setTimeout(resize, 30);
    });
    document.getElementById('dsToggleInter')?.addEventListener('click', (e) => {
      showIntersections = !showIntersections;
      e.currentTarget.classList.toggle('active', showIntersections);
      if (!showIntersections) lockedInter = null;
      resize();
    });
    document.getElementById('dsFocusInter')?.addEventListener('click', () => {
      showIntersections = true;
      document.getElementById('dsToggleInter')?.classList.add('active');
      const rect = stage.getBoundingClientRect();
      const w = Math.max(rect.width, 300), h = Math.max(rect.height, 260);
      // If none visible, scan a wider range [-25, 25] to auto-find intersections
      let pts = lastIntersections;
      if (!pts.length) {
        const active = exprs.filter(it => it.visible && it.compiled && it.compiled.fn);
        const wide = [];
        for (let i = 0; i < active.length; i++) {
          for (let j = i + 1; j < active.length; j++) {
            const fa = active[i].compiled.fn, fb = active[j].compiled.fn;
            const dFn = (xv) => { try { const a = fa(xv, params), b = fb(xv, params); return (Number.isFinite(a) && Number.isFinite(b)) ? a - b : NaN; } catch { return NaN; } };
            let px0 = -25, pd = dFn(px0);
            for (let s = 1; s <= 1000; s++) {
              const cx0 = -25 + (s / 1000) * 50, cd = dFn(cx0);
              if (Number.isFinite(pd) && Number.isFinite(cd) && ((pd < 0 && cd > 0) || (pd > 0 && cd < 0))) {
                let lo = px0, hi = cx0, dLo = pd;
                for (let it = 0; it < 30; it++) {
                  const mid = 0.5 * (lo + hi), dm = dFn(mid);
                  if (!Number.isFinite(dm)) break;
                  if ((dLo < 0 && dm < 0) || (dLo > 0 && dm > 0)) { lo = mid; dLo = dm; } else hi = mid;
                }
                const rx = 0.5 * (lo + hi), ry = fa(rx, params);
                if (Number.isFinite(ry)) wide.push({ x: rx, y: ry });
              }
              px0 = cx0; pd = cd;
            }
          }
        }
        pts = wide;
      }
      if (!pts.length) {
        statusEl.textContent = T('ui.noIntersection');
        return;
      }
      if (pts.length === 1) {
        view.cx = pts[0].x; view.cy = pts[0].y;
        const s = Math.min(Math.max(getSX(), 110), 260);
        setViewScales(s, s);
        lockedInter = { x: pts[0].x, y: pts[0].y };
      } else if (lockedInter && pts.length > 1) {
        focusCycleIdx = (focusCycleIdx + 1) % pts.length;
        const p = pts[focusCycleIdx];
        view.cx = p.x; view.cy = p.y;
        const s = Math.min(Math.max(getSX(), 110), 260);
        setViewScales(s, s);
        lockedInter = { x: p.x, y: p.y };
      } else {
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        const minY = Math.min(...ys), maxY = Math.max(...ys);
        view.cx = 0.5 * (minX + maxX);
        view.cy = 0.5 * (minY + maxY);
        const spanX = Math.max(maxX - minX, 1.5);
        const spanY = Math.max(maxY - minY, 1.5);
        const s = Math.min(Math.max(Math.min((w * 0.62) / spanX, (h * 0.62) / spanY), 16), 300);
        setViewScales(s, s);
        lockedInter = { x: pts[0].x, y: pts[0].y };
        focusCycleIdx = 0;
      }
      resize();
    });

    // Desmos-style bottom-docked math keypad (123 + ABC + "chức năng" popover) + Graph Settings (⚙)
    const oldKpEl = document.getElementById('dsKeypad');
    if (oldKpEl) oldKpEl.style.display = 'none';
    const kpToggle = document.getElementById('dsKeypadToggle');
    const dialogEl = modal.querySelector('.rf-dialog') || modal;

    function insertIntoFocused(ins, caretOffset = 0, act = '') {
      let target = exprs.find(x => x.id === focusedId) || exprs[exprs.length - 1];
      if (!target) { addExpr(''); target = exprs[exprs.length - 1]; }
      if (act === 'enter') { addExpr(''); return; }
      editingId = target.id;
      focusedId = target.id;
      let input = modal.querySelector(`.ds-expr-input[data-id="${target.id}"]`);
      if (!input) {
        renderExprList();
        input = modal.querySelector(`.ds-expr-input[data-id="${target.id}"]`);
      }
      if (!input) return;
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      if (act === 'clear') {
        target.text = '';
        input.value = '';
        input.setSelectionRange(0, 0);
      } else if (act === 'back') {
        if (start !== end) {
          input.value = input.value.slice(0, start) + input.value.slice(end);
          input.setSelectionRange(start, start);
        } else if (start > 0) {
          const tk = findTokenEndingAt(input.value, start);
          if (tk) {
            input.value = input.value.slice(0, tk.start) + input.value.slice(tk.end);
            input.setSelectionRange(tk.start, tk.start);
          } else {
            input.value = input.value.slice(0, start - 1) + input.value.slice(start);
            input.setSelectionRange(start - 1, start - 1);
          }
        }
        target.text = input.value;
      } else if (act === 'left') {
        if (start !== end) {
          input.setSelectionRange(start, start);
        } else {
          const tk = findTokenEndingAt(input.value, start);
          const p = tk ? tk.start : Math.max(0, start - 1);
          input.setSelectionRange(p, p);
        }
      } else if (act === 'right') {
        if (start !== end) {
          input.setSelectionRange(end, end);
        } else {
          const tk = findTokenStartingAt(input.value, end);
          const p = tk ? tk.end : Math.min(input.value.length, end + 1);
          input.setSelectionRange(p, p);
        }
      } else if (act === 'abs_wrap') {
        const wrapTxt = 'abs()';
        input.value = input.value.slice(0, start) + wrapTxt + input.value.slice(end);
        const cur = start + 4;
        input.setSelectionRange(cur, cur);
        target.text = input.value;
      } else {
        input.value = input.value.slice(0, start) + ins + input.value.slice(end);
        const cur = Math.max(0, Math.min(input.value.length, start + ins.length + caretOffset));
        input.setSelectionRange(cur, cur);
        target.text = input.value;
      }
      input.focus();
      const row = input.closest('.ds-expr-row');
      if (row) row.classList.add('is-editing');
      const curMath = row?.querySelector('.ds-expr-math');
      if (curMath) renderMathEl(curMath, target.text, true, input.selectionStart);
      if (act === 'left' || act === 'right') return;
      compileAll();
      renderSliders();
      resize();
    }

    if (!document.getElementById('dsDesmosDock')) {
      const dock = document.createElement('div');
      dock.id = 'dsDesmosDock';
      dock.className = 'ds-dock';
      dock.innerHTML = `
        <div class="ds-dock-bar">
          <button type="button" class="ds-dock-hide-btn" id="dsDockHideBtn" title="Ẩn bàn phím" aria-label="Ẩn bàn phím">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            <span>Ẩn bàn phím</span>
          </button>
        </div>
        <div class="ds-fn-pop" id="dsFnPop" hidden>
          <div class="ds-fn-sec">
            <div class="ds-fn-title">HÀM LƯỢNG GIÁC</div>
            <div class="ds-fn-grid">
              <button type="button" data-ins="sin()" data-off="-1">sin</button>
              <button type="button" data-ins="cos()" data-off="-1">cos</button>
              <button type="button" data-ins="tan()" data-off="-1">tan</button>
              <button type="button" data-ins="csc()" data-off="-1">csc</button>
              <button type="button" data-ins="sec()" data-off="-1">sec</button>
              <button type="button" data-ins="cot()" data-off="-1">cot</button>
            </div>
          </div>
          <div class="ds-fn-sec">
            <div class="ds-fn-title">HÀM LƯỢNG GIÁC NGHỊCH ĐẢO</div>
            <div class="ds-fn-grid">
              <button type="button" data-ins="asin()" data-off="-1">sin<sup>−1</sup></button>
              <button type="button" data-ins="acos()" data-off="-1">cos<sup>−1</sup></button>
              <button type="button" data-ins="atan()" data-off="-1">tan<sup>−1</sup></button>
              <button type="button" data-ins="acsc()" data-off="-1">csc<sup>−1</sup></button>
              <button type="button" data-ins="asec()" data-off="-1">sec<sup>−1</sup></button>
              <button type="button" data-ins="acot()" data-off="-1">cot<sup>−1</sup></button>
            </div>
          </div>
          <div class="ds-fn-sec">
            <div class="ds-fn-title">MŨ, LOGARIT &amp; GIẢI TÍCH</div>
            <div class="ds-fn-grid">
              <button type="button" data-ins="ln()" data-off="-1">ln</button>
              <button type="button" data-ins="log()" data-off="-1">log</button>
              <button type="button" data-ins="exp()" data-off="-1">e<sup>x</sup></button>
              <button type="button" data-ins="sqrt()" data-off="-1">√</button>
              <button type="button" data-ins="cbrt()" data-off="-1">∛</button>
              <button type="button" data-ins="abs()" data-off="-1">|x|</button>
              <button type="button" data-ins="floor()" data-off="-1">floor</button>
              <button type="button" data-ins="ceil()" data-off="-1">ceil</button>
              <button type="button" data-ins="round()" data-off="-1">round</button>
            </div>
          </div>
        </div>
        <div class="ds-dock-pane is-num" id="dsDockNum">
          <div class="ds-dk-group ds-dk-vars">
            <button type="button" class="ds-dk-btn is-math" data-ins="x"><i>x</i></button>
            <button type="button" class="ds-dk-btn is-math" data-ins="y"><i>y</i></button>
            <button type="button" class="ds-dk-btn is-math" data-ins="^2"><i>a</i><sup>2</sup></button>
            <button type="button" class="ds-dk-btn is-math" data-ins="^()" data-off="-1"><i>a</i><sup><i>b</i></sup></button>
            <button type="button" class="ds-dk-btn" data-ins="(">(</button>
            <button type="button" class="ds-dk-btn" data-ins=")">)</button>
            <button type="button" class="ds-dk-btn" data-ins="<">&lt;</button>
            <button type="button" class="ds-dk-btn" data-ins=">">&gt;</button>
            <button type="button" class="ds-dk-btn is-math" data-act="abs_wrap">|<i>a</i>|</button>
            <button type="button" class="ds-dk-btn" data-ins=",">,</button>
            <button type="button" class="ds-dk-btn" data-ins="≤">≤</button>
            <button type="button" class="ds-dk-btn" data-ins="≥">≥</button>
            <button type="button" class="ds-dk-btn is-grey" data-tab="abc">A B C</button>
            <button type="button" class="ds-dk-btn is-math" data-ins="e"><i>e</i></button>
            <button type="button" class="ds-dk-btn" data-ins="sqrt()" data-off="-1">√</button>
            <button type="button" class="ds-dk-btn is-math" data-ins="π"><b>π</b></button>
          </div>
          <div class="ds-dk-group ds-dk-nums">
            <button type="button" class="ds-dk-btn is-num" data-ins="7">7</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="8">8</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="9">9</button>
            <button type="button" class="ds-dk-btn" data-ins="/">÷</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="4">4</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="5">5</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="6">6</button>
            <button type="button" class="ds-dk-btn" data-ins="*">×</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="1">1</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="2">2</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="3">3</button>
            <button type="button" class="ds-dk-btn" data-ins="-">−</button>
            <button type="button" class="ds-dk-btn is-num" data-ins="0">0</button>
            <button type="button" class="ds-dk-btn is-num" data-ins=".">.</button>
            <button type="button" class="ds-dk-btn" data-ins="=">=</button>
            <button type="button" class="ds-dk-btn" data-ins="+">+</button>
          </div>
          <div class="ds-dk-group ds-dk-ctrl">
            <button type="button" class="ds-dk-btn is-grey ds-dk-span2" id="dsFnToggleBtn">Fn</button>
            <button type="button" class="ds-dk-btn is-grey" data-act="left" title="Sang trái">←</button>
            <button type="button" class="ds-dk-btn is-grey" data-act="right" title="Sang phải">→</button>
            <button type="button" class="ds-dk-btn is-grey ds-dk-span2" data-act="back" title="Xóa ký tự">⌫</button>
            <button type="button" class="ds-dk-btn is-enter ds-dk-span2" data-act="enter" title="Dòng mới">↵</button>
          </div>
        </div>
        <div class="ds-dock-pane is-abc" id="dsDockAbc" hidden>
          <div class="ds-abc-row">
            ${'qwertyuiop'.split('').map(ch => `<button type="button" class="ds-dk-btn is-math" data-char="${ch}"><i>${ch}</i></button>`).join('')}
          </div>
          <div class="ds-abc-row">
            ${'asdfghjkl'.split('').map(ch => `<button type="button" class="ds-dk-btn is-math" data-char="${ch}"><i>${ch}</i></button>`).join('')}
            <button type="button" class="ds-dk-btn is-math" data-ins="c"><i>c</i></button>
          </div>
          <div class="ds-abc-row">
            <button type="button" class="ds-dk-btn is-grey ds-dk-wide" id="dsShiftBtn" title="Chữ hoa/thường">⬆</button>
            ${'zxcvbnm'.split('').map(ch => `<button type="button" class="ds-dk-btn is-math" data-char="${ch}"><i>${ch}</i></button>`).join('')}
            <button type="button" class="ds-dk-btn is-grey ds-dk-wide" data-act="back" title="Xóa ký tự">⌫</button>
          </div>
          <div class="ds-abc-row">
            <button type="button" class="ds-dk-btn is-grey ds-dk-wide" data-tab="num">1 2 3</button>
            <button type="button" class="ds-dk-btn" data-ins="=">=</button>
            <button type="button" class="ds-dk-btn" data-ins="(">(</button>
            <button type="button" class="ds-dk-btn" data-ins=")">)</button>
            <button type="button" class="ds-dk-btn" data-ins=",">,</button>
            <button type="button" class="ds-dk-btn" data-ins="^">^</button>
            <button type="button" class="ds-dk-btn is-grey" data-act="left">←</button>
            <button type="button" class="ds-dk-btn is-grey" data-act="right">→</button>
            <button type="button" class="ds-dk-btn is-enter ds-dk-wide" data-act="enter">↵</button>
          </div>
        </div>
      `;
      const dsBody = modal.querySelector('.ds-body');
      let dockHost = dialogEl;
      if (dsBody && stage && stage.parentElement === dsBody) {
        const rightCol = document.createElement('div');
        rightCol.className = 'ds-right-col';
        dsBody.insertBefore(rightCol, stage);
        rightCol.appendChild(stage);
        dockHost = rightCol;
      }
      dockHost.appendChild(dock);

      const fnPop = dock.querySelector('#dsFnPop');
      const fnBtn = dock.querySelector('#dsFnToggleBtn');
      const numPane = dock.querySelector('#dsDockNum');
      const abcPane = dock.querySelector('#dsDockAbc');
      let shiftOn = false;

      // Prevent stealing focus from the expression input when clicking any dock button
      dock.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) e.preventDefault();
      });

      fnBtn?.addEventListener('click', () => {
        const open = fnPop.hidden;
        fnPop.hidden = !open;
        fnBtn.classList.toggle('is-open', open);
      });

      dock.querySelector('#dsShiftBtn')?.addEventListener('click', (e) => {
        shiftOn = !shiftOn;
        e.currentTarget.classList.toggle('is-open', shiftOn);
        dock.querySelectorAll('[data-char]').forEach(b => {
          const ch = b.dataset.char;
          b.innerHTML = `<i>${shiftOn ? ch.toUpperCase() : ch}</i>`;
        });
      });

      dock.querySelectorAll('[data-tab]').forEach(b => {
        b.addEventListener('click', () => {
          const toAbc = b.dataset.tab === 'abc';
          numPane.hidden = toAbc;
          abcPane.hidden = !toAbc;
          if (toAbc) { fnPop.hidden = true; fnBtn?.classList.remove('is-open'); }
          setTimeout(resize, 20);
        });
      });

      dock.querySelectorAll('button[data-ins], button[data-act], button[data-char]').forEach(btn => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.act || '';
          const off = parseInt(btn.dataset.off || '0', 10) || 0;
          let ins = btn.dataset.ins || '';
          if (btn.dataset.char) ins = shiftOn ? btn.dataset.char.toUpperCase() : btn.dataset.char;
          insertIntoFocused(ins, off, act);
          if (fnPop.contains(btn)) {
            fnPop.hidden = true;
            fnBtn?.classList.remove('is-open');
          }
        });
      });

      dock.querySelector('#dsDockHideBtn')?.addEventListener('click', () => {
        dock.classList.add('is-collapsed');
        if (kpToggle) kpToggle.classList.remove('active');
        fnPop.hidden = true;
        fnBtn?.classList.remove('is-open');
        setTimeout(resize, 30);
      });

      if (kpToggle) {
        kpToggle.classList.add('active');
        kpToggle.addEventListener('click', () => {
          const hid = dock.classList.toggle('is-collapsed');
          kpToggle.classList.toggle('active', !hid);
          fnPop.hidden = true;
          fnBtn?.classList.remove('is-open');
          setTimeout(resize, 30);
        });
      }
    }

    document.getElementById('dsAddExprBtn').addEventListener('click', () => addExpr(''));
    // Inject "+ Điểm" button next to "+ Thêm biểu thức"
    const addRowEl = document.getElementById('dsAddExprBtn')?.parentElement;
    if (addRowEl && !document.getElementById('dsAddPointBtn')) {
      const ptBtn = document.createElement('button');
      ptBtn.type = 'button';
      ptBtn.id = 'dsAddPointBtn';
      ptBtn.className = 'ds-add-point-btn';
      ptBtn.title = 'Thêm điểm (x, y) — có thể kéo trực tiếp trên đồ thị';
      ptBtn.textContent = '+ Điểm';
      ptBtn.addEventListener('click', () => {
        const count = exprs.filter(x => x.compiled && x.compiled.isPoints).length;
        const lbl = String.fromCharCode(65 + (count % 26));
        addExpr(`${lbl} = (${Number(view.cx.toFixed(1))}, ${Number(view.cy.toFixed(1))})`);
      });
      addRowEl.insertBefore(ptBtn, addRowEl.querySelector('#dsKeypadToggle') || null);
    }

    // Draggable sidebar resizer (press & hold divider bar between sidebar and graph stage)
    const dsBodyEl = modal.querySelector('.ds-body');
    const dsSidebarEl = modal.querySelector('.ds-sidebar');
    if (dsBodyEl && dsSidebarEl && stage && !document.getElementById('dsSidebarResizer')) {
      try {
        const savedW = parseInt(localStorage.getItem('ps_desmos_sidebar_w') || '', 10);
        if (Number.isFinite(savedW) && savedW >= 260 && savedW <= 900) {
          dsSidebarEl.style.width = savedW + 'px';
        }
      } catch (_) {}
      const resizer = document.createElement('div');
      resizer.id = 'dsSidebarResizer';
      resizer.className = 'ds-resizer';
      resizer.title = 'Kéo để mở rộng / thu gọn thanh bên (nhấp đúp để đặt lại)';
      dsBodyEl.insertBefore(resizer, dsSidebarEl.nextSibling);

      let rsDrag = null;
      resizer.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        rsDrag = { x: e.clientX, w: dsSidebarEl.getBoundingClientRect().width };
        resizer.classList.add('is-dragging');
        document.body.style.userSelect = 'none';
        resizer.setPointerCapture(e.pointerId);
      });
      resizer.addEventListener('pointermove', (e) => {
        if (!rsDrag) return;
        const maxW = Math.max(320, Math.round(dsBodyEl.getBoundingClientRect().width * 0.62));
        const nextW = Math.max(260, Math.min(maxW, Math.round(rsDrag.w + (e.clientX - rsDrag.x))));
        dsSidebarEl.style.width = nextW + 'px';
        scheduleDraw();
      });
      const endRs = (e) => {
        if (!rsDrag) return;
        rsDrag = null;
        resizer.classList.remove('is-dragging');
        document.body.style.userSelect = '';
        try {
          if (e && e.pointerId != null) resizer.releasePointerCapture(e.pointerId);
          localStorage.setItem('ps_desmos_sidebar_w', String(Math.round(dsSidebarEl.getBoundingClientRect().width)));
        } catch (_) {}
        resize();
      };
      resizer.addEventListener('pointerup', endRs);
      resizer.addEventListener('pointercancel', endRs);
      resizer.addEventListener('dblclick', () => {
        dsSidebarEl.style.width = '340px';
        try { localStorage.setItem('ps_desmos_sidebar_w', '340'); } catch (_) {}
        resize();
      });
    }

    // Inject Graph Settings (⚙) button + popover (Desmos-style, Radian/Độ, axis labels, grid/arrows)
    if (stage && !document.getElementById('dsSettingsPop')) {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.id = 'dsSettingsBtn';
      sBtn.className = 'ds-settings-btn';
      sBtn.title = 'Cài đặt đồ thị (lưới, trục, Radian/Độ)';
      sBtn.innerHTML = window.IconKit ? window.IconKit.svg('settings', { size: 16 }) : 'S';
      stage.appendChild(sBtn);

      const sPop = document.createElement('div');
      sPop.id = 'dsSettingsPop';
      sPop.className = 'ds-settings-pop';
      sPop.hidden = true;
      sPop.innerHTML = `
        <div class="ds-set-grid">
          <label class="ds-set-chk"><input type="checkbox" id="dsSetGrid" checked> Đường kẻ lưới</label>
          <label class="ds-set-chk"><input type="checkbox" id="dsSetNums" checked> Số trên trục</label>
          <label class="ds-set-chk"><input type="checkbox" id="dsSetMinor" checked> Lưới phụ</label>
          <label class="ds-set-chk"><input type="checkbox" id="dsSetArrows"> Mũi tên trục</label>
          <label class="ds-set-chk"><input type="checkbox" id="dsSetInter" checked> Điểm giao nhau</label>
          <label class="ds-set-chk"><input type="checkbox" id="dsSetSnapInt" checked> Dính số nguyên</label>
          <label class="ds-set-chk" style="grid-column:1/-1"><input type="checkbox" id="dsSetFullscreen"> Toàn màn hình</label>
        </div>
        <div class="ds-set-axis">
          <label class="ds-set-chk"><input type="checkbox" id="dsSetXAxis" checked> <b>Trục X</b></label>
          <input type="text" id="dsSetXLabel" class="ds-set-inp" value="x" placeholder="Nhãn X">
        </div>
        <div class="ds-set-axis">
          <label class="ds-set-chk"><input type="checkbox" id="dsSetYAxis" checked> <b>Trục Y</b></label>
          <input type="text" id="dsSetYLabel" class="ds-set-inp" value="y" placeholder="Nhãn Y">
        </div>
        <div class="ds-set-axis" style="gap:6px">
          <label class="ds-set-chk" title="${T('ui.dsLockRatioTitle')}"><input type="checkbox" id="dsSetLockRatio" checked> <b>${T('ui.dsLockRatio')}</b></label>
          <input type="number" id="dsSetScaleX" class="ds-set-inp" style="width:58px" min="4" max="2000" step="any" value="52" title="${T('ui.dsScaleXTitle')}" placeholder="X">
          <input type="number" id="dsSetScaleY" class="ds-set-inp" style="width:58px" min="4" max="2000" step="any" value="52" title="${T('ui.dsScaleYTitle')}" placeholder="Y">
        </div>
        <div class="ds-set-angle">
          <button type="button" data-ang="rad" class="active">Radian</button>
          <button type="button" data-ang="deg">Độ</button>
        </div>
        <button type="button" id="dsSetFocusInter" class="ds-set-action-btn" title="Tự động focus điểm giao nhau">⌖ Focus giao điểm</button>
        <button type="button" id="dsSetCopyLink" class="ds-set-action-btn" title="Sao chép liên kết đồ thị hiện tại">Sao chép liên kết</button>
        <div class="ds-ws-actions" style="margin-top:4px">
          <button type="button" id="dsSetExportSvg" class="ds-set-action-btn" style="flex:1;margin-top:0" title="Xuất file SVG">Xuất SVG</button>
          <button type="button" id="dsSetExportPdf" class="ds-set-action-btn" style="flex:1;margin-top:0" title="Xuất / In PDF">Xuất PDF</button>
        </div>
        <div class="ds-ws-actions" style="margin-top:4px">
          <a href="GRAPH_AI_GUIDE.md" download="GRAPH_AI_GUIDE.md" id="dsSetDownloadAiGuide" class="ds-set-action-btn" style="flex:1;margin-top:0;display:block;text-align:center;text-decoration:none" title="${T('ui.dsDownloadAiGuideTitle')}">${T('ui.dsDownloadAiGuide')}</a>
          <button type="button" id="dsSetCopyAiGuide" class="ds-set-action-btn" style="flex:1;margin-top:0" title="${T('ui.dsCopyAiGuideTitle')}">${T('ui.dsCopyAiGuide')}</button>
        </div>
      `;
      stage.appendChild(sPop);

      sBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sPop.hidden = !sPop.hidden;
        sBtn.classList.toggle('active', !sPop.hidden);
        if (!sPop.hidden) {
          const iChk = sPop.querySelector('#dsSetInter');
          if (iChk) iChk.checked = showIntersections;
          const snChk = sPop.querySelector('#dsSetSnapInt');
          if (snChk) snChk.checked = snapToInteger;
          const fsChk = sPop.querySelector('#dsSetFullscreen');
          if (fsChk) fsChk.checked = Boolean(getNativeFsEl()) || modal.classList.contains('is-fullscreen');
          syncScaleInputs();
        }
      });
      sPop.addEventListener('pointerdown', (e) => e.stopPropagation());
      document.addEventListener('pointerdown', (e) => {
        if (!sPop.hidden && !sPop.contains(e.target) && e.target !== sBtn) {
          sPop.hidden = true;
          sBtn.classList.remove('active');
        }
      });

      sPop.querySelector('#dsSetGrid').addEventListener('change', (e) => { showMajorGrid = e.target.checked; resize(); });
      sPop.querySelector('#dsSetNums').addEventListener('change', (e) => { showAxisNumbers = e.target.checked; resize(); });
      sPop.querySelector('#dsSetMinor').addEventListener('change', (e) => { showMinorGrid = e.target.checked; resize(); });
      sPop.querySelector('#dsSetArrows').addEventListener('change', (e) => { showArrows = e.target.checked; resize(); });
      sPop.querySelector('#dsSetInter').addEventListener('change', (e) => {
        showIntersections = e.target.checked;
        document.getElementById('dsToggleInter')?.classList.toggle('active', showIntersections);
        if (!showIntersections) lockedInter = null;
        resize();
      });
      sPop.querySelector('#dsSetSnapInt').addEventListener('change', (e) => {
        snapToInteger = e.target.checked;
      });
      sPop.querySelector('#dsSetFullscreen')?.addEventListener('change', async (e) => {
        const want = Boolean(e.target.checked);
        saveDsFsPref(want);
        modal.classList.toggle('is-fullscreen', want);
        if (want && !getNativeFsEl()) {
          const target = modal || document.documentElement;
          try {
            if (target.requestFullscreen) await target.requestFullscreen();
            else if (target.webkitRequestFullscreen) await target.webkitRequestFullscreen();
          } catch (_) {}
        } else if (!want && getNativeFsEl()) {
          try {
            if (document.exitFullscreen) await document.exitFullscreen();
            else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
          } catch (_) {}
        }
        syncDsFsButtons();
        setTimeout(resize, 60);
      });
      sPop.querySelector('#dsSetFocusInter').addEventListener('click', () => {
        document.getElementById('dsFocusInter')?.click();
        const iChk = sPop.querySelector('#dsSetInter');
        if (iChk) iChk.checked = true;
      });
      sPop.querySelector('#dsSetCopyLink').addEventListener('click', (e) => {
        const btn = e.currentTarget;
        try { if (typeof syncDesmosHash === 'function') syncDesmosHash(true); } catch (_) {}
        const url = location.href;
        const done = () => {
          const prev = btn.textContent;
          btn.textContent = 'Đã sao chép!';
          btn.disabled = true;
          setTimeout(() => { btn.textContent = prev; btn.disabled = false; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (_) {}
            ta.remove();
            done();
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = url;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (_) {}
          ta.remove();
          done();
        }
      });
      sPop.querySelector('#dsSetExportSvg')?.addEventListener('click', () => {
        if (typeof exportGraphSVG === 'function') exportGraphSVG();
      });
      sPop.querySelector('#dsSetExportPdf')?.addEventListener('click', () => {
        if (typeof exportGraphPDF === 'function') exportGraphPDF();
      });
      sPop.querySelector('#dsSetCopyAiGuide')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const prev = btn.textContent;
        btn.disabled = true;
        btn.textContent = T('ui.dsCopying');
        try {
          const res = await fetch('GRAPH_AI_GUIDE.md', { cache: 'no-cache' });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const text = await res.text();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          btn.textContent = T('ui.dsCopied');
        } catch (_) {
          btn.textContent = T('ui.dsCopyErr');
        }
        setTimeout(() => { btn.textContent = prev; btn.disabled = false; }, 1600);
      });
      sPop.querySelector('#dsSetXAxis').addEventListener('change', (e) => { showXAxis = e.target.checked; resize(); });
      sPop.querySelector('#dsSetYAxis').addEventListener('change', (e) => { showYAxis = e.target.checked; resize(); });
      sPop.querySelector('#dsSetXLabel').addEventListener('input', (e) => { xLabel = e.target.value; resize(); });
      sPop.querySelector('#dsSetYLabel').addEventListener('input', (e) => { yLabel = e.target.value; resize(); });
      sPop.querySelector('#dsSetLockRatio')?.addEventListener('change', (e) => {
        lockAxisRatio = e.target.checked;
        if (lockAxisRatio) {
          const s = getSX();
          setViewScales(s, s);
          resize();
        }
      });
      sPop.querySelector('#dsSetScaleX')?.addEventListener('change', (e) => {
        const v = parseFloat(e.target.value);
        if (!Number.isFinite(v) || v <= 0) { syncScaleInputs(); return; }
        setViewScales(v, lockAxisRatio ? v : getSY());
        resize();
      });
      sPop.querySelector('#dsSetScaleY')?.addEventListener('change', (e) => {
        const v = parseFloat(e.target.value);
        if (!Number.isFinite(v) || v <= 0) { syncScaleInputs(); return; }
        setViewScales(lockAxisRatio ? v : getSX(), v);
        resize();
      });
      sPop.querySelectorAll('[data-ang]').forEach(b => {
        b.addEventListener('click', () => {
          __dsAngleUnit = b.dataset.ang;
          sPop.querySelectorAll('[data-ang]').forEach(x => x.classList.toggle('active', x === b));
          resize();
        });
      });
    }

    // Inject floating Desmos-style tool pills (Drop Point mode, Key Points, Export PNG)
    if (stage && !document.getElementById('dsExtraTools')) {
      const tools = document.createElement('div');
      tools.id = 'dsExtraTools';
      tools.className = 'ds-extra-tools';
      tools.innerHTML = `
        <button type="button" class="ds-tool-pill is-point-mode" id="dsPointDropBtn" title="Bật rồi bấm lên đồ thị để thả điểm mới (hoặc Shift+Click)">${window.IconKit ? window.IconKit.svg('dot', { size: 11 }) + ' ' : ''}Đặt điểm</button>
        <button type="button" class="ds-tool-pill active" id="dsKeyPtsBtn" title="Hiện/ẩn nghiệm, giao trục Oy & cực trị"><svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" style="vertical-align:-1px;margin-right:3px"><polygon points="6,1 11,6 6,11 1,6"/></svg>Điểm đặc biệt</button>
        <button type="button" class="ds-tool-pill" id="dsExportPngBtn" title="Xuất ảnh PNG"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1.5px;margin-right:3px"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>PNG</button>
      `;
      stage.appendChild(tools);
      document.getElementById('dsPointDropBtn').addEventListener('click', (e) => {
        pointDropMode = !pointDropMode;
        e.currentTarget.classList.toggle('active', pointDropMode);
        stage.classList.toggle('is-point-mode', pointDropMode);
      });
      document.getElementById('dsKeyPtsBtn').addEventListener('click', (e) => {
        showKeyPoints = !showKeyPoints;
        e.currentTarget.classList.toggle('active', showKeyPoints);
        resize();
      });
      document.getElementById('dsExportPngBtn').addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'physics-space-graph.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    }

    // Inject mobile-only floating Back (←) and Expand/Zoom Graph (⛶) buttons (GeoGebra-style)
    const EXPAND_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
    const SHRINK_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
    if (stage && !document.getElementById('dsMobileBackBtn')) {
      const mBack = document.createElement('button');
      mBack.type = 'button';
      mBack.id = 'dsMobileBackBtn';
      mBack.className = 'ds-mobile-float-btn ds-mobile-back-btn';
      mBack.title = 'Trở về';
      mBack.setAttribute('aria-label', 'Trở về');
      mBack.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>';
      mBack.addEventListener('click', (e) => {
        e.stopPropagation();
        closeDesmos();
      });
      stage.appendChild(mBack);
    }
    if (stage && !document.getElementById('dsMobileExpandBtn')) {
      const mExp = document.createElement('button');
      mExp.type = 'button';
      mExp.id = 'dsMobileExpandBtn';
      mExp.className = 'ds-mobile-float-btn ds-mobile-expand-btn';
      mExp.title = 'Phóng to đồ thị';
      mExp.setAttribute('aria-label', 'Phóng to đồ thị');
      mExp.innerHTML = EXPAND_SVG;
      mExp.addEventListener('click', (e) => {
        e.stopPropagation();
        const zoomed = modal.classList.toggle('is-graph-zoomed');
        mExp.classList.toggle('active', zoomed);
        mExp.innerHTML = zoomed ? SHRINK_SVG : EXPAND_SVG;
        mExp.title = zoomed ? 'Thu nhỏ đồ thị' : 'Phóng to đồ thị';
        mExp.setAttribute('aria-label', zoomed ? 'Thu nhỏ đồ thị' : 'Phóng to đồ thị');
        setTimeout(resize, 30);
      });
      stage.appendChild(mExp);
    }
    if (stage && !document.getElementById('dsMobileFullscreenBtn')) {
      const mFs = document.createElement('button');
      mFs.type = 'button';
      mFs.id = 'dsMobileFullscreenBtn';
      mFs.className = 'ds-mobile-float-btn ds-mobile-fullscreen-btn';
      mFs.title = 'Toàn màn hình';
      mFs.setAttribute('aria-label', 'Toàn màn hình');
      mFs.innerHTML = FS_ENTER_SVG;
      mFs.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDsNativeFullscreen();
      });
      stage.appendChild(mFs);
    }
    const TOOLS_UP_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
    const TOOLS_DOWN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
    if (stage && !document.getElementById('dsMobileToolsToggle')) {
      const mTog = document.createElement('button');
      mTog.type = 'button';
      mTog.id = 'dsMobileToolsToggle';
      mTog.className = 'ds-mobile-float-btn ds-mobile-tools-toggle';
      mTog.title = 'Thu gọn công cụ';
      mTog.setAttribute('aria-label', 'Thu gọn công cụ');
      mTog.innerHTML = TOOLS_UP_SVG;
      mTog.addEventListener('click', (e) => {
        e.stopPropagation();
        const collapsed = modal.classList.toggle('is-tools-collapsed');
        if (collapsed) {
          const sPopEl = document.getElementById('dsSettingsPop');
          const sBtnEl = document.getElementById('dsSettingsBtn');
          if (sPopEl) sPopEl.hidden = true;
          if (sBtnEl) sBtnEl.classList.remove('active');
        }
        mTog.classList.toggle('active', collapsed);
        mTog.innerHTML = collapsed ? TOOLS_DOWN_SVG : TOOLS_UP_SVG;
        mTog.title = collapsed ? 'Mở rộng công cụ' : 'Thu gọn công cụ';
        mTog.setAttribute('aria-label', collapsed ? 'Mở rộng công cụ' : 'Thu gọn công cụ');
      });
      stage.appendChild(mTog);
    }

    presetSel.addEventListener('change', () => {
      const p = PRESETS[presetSel.value];
      if (!p) return;
      playingParams = {};
      params = Object.assign({}, p.params);
      exprs = p.exprs.map((t, i) => ({ id: nextId++, text: t, color: COLORS[i % COLORS.length], visible: true }));
      view = Object.assign({}, p.view);
      compileAll();
      renderExprList();
      resize();
      presetSel.value = '';
    });

    modal.querySelectorAll('.ds-fn-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const snippet = btn.dataset.fn;
        const target = exprs.find(x => x.id === focusedId) || exprs[exprs.length - 1];
        if (!target) { addExpr(snippet); return; }
        target.text = target.text ? `${target.text} + ${snippet}` : snippet;
        compileAll();
        renderExprList();
        resize();
      });
    });

    function openDesmos() {
      editingId = null;
      modal.classList.add('open');
      modal.classList.toggle('is-fullscreen', readDsFsPref());
      modal.classList.remove('is-graph-zoomed');
      modal.classList.remove('is-tools-collapsed');
      const mExp = document.getElementById('dsMobileExpandBtn');
      if (mExp) {
        mExp.classList.remove('active');
        mExp.innerHTML = EXPAND_SVG;
        mExp.title = 'Phóng to đồ thị';
        mExp.setAttribute('aria-label', 'Phóng to đồ thị');
      }
      const mTog = document.getElementById('dsMobileToolsToggle');
      if (mTog) {
        mTog.classList.remove('active');
        mTog.innerHTML = TOOLS_UP_SVG;
        mTog.title = 'Thu gọn công cụ';
        mTog.setAttribute('aria-label', 'Thu gọn công cụ');
      }
      const hb = document.getElementById('dsExpandBtn');
      const tb = document.getElementById('dsExpandTool');
      if (hb) { hb.classList.add('active'); hb.textContent = '🗗'; }
      if (tb) { tb.classList.add('active'); tb.textContent = '🗗'; }
      loadExprsFromHash();
      compileAll();
      renderExprList();
      syncDesmosHash(true);
      requestAnimationFrame(resize);
    }
    function closeDesmos() {
      playingParams = {};
      if (_desmosHashTimer) { clearTimeout(_desmosHashTimer); _desmosHashTimer = null; }
      modal.classList.remove('open');
      modal.classList.remove('is-graph-zoomed');
      restoreUnderlyingHash();
    }

    document.getElementById('dsCloseBtn').addEventListener('click', closeDesmos);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeDesmos(); });
    window.addEventListener('resize', () => { if (modal.classList.contains('open')) resize(); });

    window.__openDesmosCalc__ = openDesmos;
    window.__closeDesmosCalc__ = closeDesmos;
  }

  function initChem() {
    const modal = document.getElementById('chemModal');
    if (!modal) return;
    const getActiveChemTab = () => {
      const active = modal.querySelector('[data-ch-tab].active');
      return active?.dataset?.chTab || 'ptable';
    };
    const syncChemHash = (tabKey) => {
      if (typeof window.__setRouteHash__ !== 'function') return;
      const key = tabKey || getActiveChemTab();
      window.__setRouteHash__(key ? ('#chem/' + key) : '#chem/ptable');
    };
    const openChem = () => {
      modal.classList.add('open');
      if (typeof window.__initPeriodicTable__ === 'function') {
        window.__initPeriodicTable__(document.getElementById('ptRoot'));
      }
      const sc = modal.querySelector('.pt-grid-scroll');
      if (sc) sc.scrollLeft = 0;
      syncChemHash(getActiveChemTab());
    };
    const closeChem = () => {
      modal.classList.remove('open');
      if (typeof window.__setRouteHash__ !== 'function') return;
      const actId = window.__getActiveSimId__?.();
      const slug = (actId && typeof window.__simToSlug__ === 'function') ? window.__simToSlug__(actId) : '';
      window.__setRouteHash__(slug ? ('#sim=' + slug) : '#home');
    };

    const chCloseBtn = document.getElementById('chCloseBtn');
    chCloseBtn?.addEventListener('click', closeChem);
    if (chCloseBtn && !document.getElementById('chExpandBtn')) {
      const chFsBtn = document.createElement('button');
      chFsBtn.type = 'button';
      chFsBtn.id = 'chExpandBtn';
      chFsBtn.className = 'ds-head-btn';
      chFsBtn.title = 'Toàn màn hình';
      chFsBtn.setAttribute('aria-label', 'Toàn màn hình');
      chFsBtn.textContent = '⛶';
      chFsBtn.addEventListener('click', () => {
        const fs = modal.classList.toggle('is-fullscreen');
        chFsBtn.classList.toggle('active', fs);
        chFsBtn.textContent = fs ? '🗗' : '⛶';
        chFsBtn.title = fs ? 'Thu nhỏ' : 'Toàn màn hình';
        chFsBtn.setAttribute('aria-label', chFsBtn.title);
      });
      chCloseBtn.parentElement?.insertBefore(chFsBtn, chCloseBtn);
    }
    modal.addEventListener('click', (e) => { if (e.target === modal) closeChem(); });

    modal.querySelectorAll('[data-ch-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.chTab;
        modal.querySelectorAll('[data-ch-tab]').forEach(b => b.classList.toggle('active', b === btn));
        modal.querySelectorAll('[data-ch-pane]').forEach(p => p.classList.toggle('active', p.dataset.chPane === key));
        if (modal.classList.contains('open')) syncChemHash(key);
      });
    });

    modal.querySelectorAll('[data-open-sim]').forEach(btn => {
      const id = btn.dataset.openSim;
      if (btn.classList.contains('ch-sim-card') && !btn.querySelector('.ch-sim-thumb') && typeof window.__getSimIconSvg__ === 'function') {
        const grade = typeof window.__getSimGrade__ === 'function' ? window.__getSimGrade__(id) : '12';
        btn.insertAdjacentHTML('afterbegin', `<div class="sim-thumb ch-sim-thumb" data-g="${grade}">${window.__getSimIconSvg__(id)}</div>`);
      }
      btn.addEventListener('click', () => {
        closeChem();
        if (typeof window.__openSimById__ === 'function') window.__openSimById__(id);
      });
    });

    window.__openChemHub__ = openChem;
    window.__closeChemHub__ = closeChem;
  }

  function openFeaturePicker(title, subtitle, options) {
    let ov = document.getElementById('rfFeaturePicker');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'rfFeaturePicker';
      ov.className = 'rf-picker-backdrop';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.innerHTML = `
        <div class="rf-picker-card">
          <div class="rf-picker-head">
            <div>
              <h3 class="rf-picker-title"></h3>
              <p class="rf-picker-sub"></p>
            </div>
            <button type="button" class="rf-picker-close" aria-label="Đóng">×</button>
          </div>
          <div class="rf-picker-grid"></div>
        </div>
      `;
      document.body.appendChild(ov);
      const closePicker = () => ov.classList.remove('open');
      ov.addEventListener('click', (e) => { if (e.target === ov) closePicker(); });
      ov.querySelector('.rf-picker-close')?.addEventListener('click', closePicker);
    }
    ov.querySelector('.rf-picker-title').textContent = title;
    ov.querySelector('.rf-picker-sub').textContent = subtitle;
    const grid = ov.querySelector('.rf-picker-grid');
    grid.innerHTML = '';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rf-picker-opt';
      btn.innerHTML = `
        <div class="rf-picker-opt-ico" style="--opt-color:${opt.color || '#2563eb'}">${opt.icon || ''}</div>
        <div class="rf-picker-opt-txt">
          <strong>${opt.label}</strong>
          ${opt.desc ? `<span>${opt.desc}</span>` : ''}
        </div>
        <span class="rf-picker-opt-arr" aria-hidden="true">→</span>
      `;
      btn.addEventListener('click', () => {
        ov.classList.remove('open');
        opt.onSelect?.();
      });
      grid.appendChild(btn);
    });
    ov.classList.add('open');
  }

  function wirePageZero() {
    document.getElementById('rfOpenMath')?.addEventListener('click', () => {
      openFeaturePicker(
        'Toán học',
        'Bạn muốn mở tính năng nào?',
        [
          {
            label: 'Máy tính đồ thị',
            desc: 'Vẽ hàm y = f(x), thanh trượt tham số, dò tọa độ & giao điểm',
            color: '#2563eb',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M12 3v18"/><path d="M3 16c3-7 6-7 9 0s6 7 9 0"/></svg>',
            onSelect: () => {
              window.__openDesmosCalc__?.();
              window.__setDesmosTab__?.('graph');
            }
          },
          {
            label: 'Công thức Toán',
            desc: 'Đạo hàm · Nguyên hàm · Tích phân · Lượng giác',
            color: '#059669',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><path d="M8 5c0 4 4 4 4 10s4 4 4-6"/><path d="M15 5h4"/></svg>',
            onSelect: () => {
              window.__openDesmosCalc__?.();
              window.__setDesmosTab__?.('formulas');
            }
          }
        ]
      );
    });

    document.getElementById('rfOpenChem')?.addEventListener('click', () => {
      const chemModal = document.getElementById('chemModal');
      const tabs = chemModal ? Array.from(chemModal.querySelectorAll('[data-ch-tab]')) : [];
      if (tabs.length <= 1) {
        window.__openChemHub__?.();
        return;
      }
      const colors = ['#0d9488', '#2563eb', '#7c3aed', '#d97706', '#e11d48'];
      const options = tabs.map((tBtn, idx) => ({
        label: (tBtn.textContent || '').trim(),
        desc: 'Mở trực tiếp mục này trong Hóa học',
        color: colors[idx % colors.length],
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6m-5 0v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>',
        onSelect: () => {
          window.__openChemHub__?.();
          tBtn.click();
        }
      }));
      openFeaturePicker('Hóa học', 'Bạn muốn mở tính năng nào?', options);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const picker = document.getElementById('rfFeaturePicker');
        if (picker?.classList.contains('open')) {
          e.stopPropagation();
          picker.classList.remove('open');
          return;
        }
        if (document.getElementById('desmosModal')?.classList.contains('open')) {
          if (window.__collapseDesmosTools__?.()) {
            e.stopPropagation();
            return;
          }
          e.stopPropagation();
          window.__closeDesmosCalc__?.();
        } else if (document.getElementById('chemModal')?.classList.contains('open')) {
          e.stopPropagation();
          window.__closeChemHub__?.();
        }
      }
    });
  }


  function refreshRelatedLang() {
    const ps = document.getElementById('dsPresetSelect');
    if (ps) {
      Array.from(ps.options).forEach(opt => {
        if (!opt.value) opt.textContent = T('ui.presets');
        else if (PRESETS[opt.value]) {
          const k = 'desmosPreset.' + opt.value;
          const tr = T(k);
          opt.textContent = (tr && tr !== k) ? tr : PRESETS[opt.value].label;
        }
      });
    }
    const zIn = document.getElementById('dsZoomIn'); if (zIn) zIn.title = T('ui.zoomIn');
    const zOut = document.getElementById('dsZoomOut'); if (zOut) zOut.title = T('ui.zoomOut');
    const hBtn = document.getElementById('dsHome'); if (hBtn) hBtn.title = T('ui.resetView');
    const gBtn = document.getElementById('dsToggleGrid'); if (gBtn) gBtn.title = T('ui.toggleGrid');
    const iBtn = document.getElementById('dsToggleInter'); if (iBtn) iBtn.title = T('ui.toggleInter');
    const fBtn = document.getElementById('dsFocusInter'); if (fBtn) fBtn.title = T('ui.focusInter');
    const kBtn = document.getElementById('dsKeypadToggle'); if (kBtn) { kBtn.textContent = T('ui.keypad'); kBtn.title = T('ui.keypadTitle'); }
    const eBtn = document.getElementById('dsExpandBtn'); if (eBtn) eBtn.title = T('ui.fullscreen');
    const eTool = document.getElementById('dsExpandTool'); if (eTool) eTool.title = T('ui.fullscreen');
    const sbBtn = document.getElementById('dsToggleSidebarBtn'); if (sbBtn) sbBtn.title = T('ui.exprPanel');
    const lkChk = document.getElementById('dsSetLockRatio');
    if (lkChk) {
      const lkLbl = lkChk.closest('label');
      if (lkLbl) { lkLbl.title = T('ui.dsLockRatioTitle'); const b = lkLbl.querySelector('b'); if (b) b.textContent = T('ui.dsLockRatio'); }
    }
    const sxIn = document.getElementById('dsSetScaleX'); if (sxIn) sxIn.title = T('ui.dsScaleXTitle');
    const syIn = document.getElementById('dsSetScaleY'); if (syIn) syIn.title = T('ui.dsScaleYTitle');
    const dlAi = document.getElementById('dsSetDownloadAiGuide'); if (dlAi) { dlAi.textContent = T('ui.dsDownloadAiGuide'); dlAi.title = T('ui.dsDownloadAiGuideTitle'); }
    const cpAi = document.getElementById('dsSetCopyAiGuide'); if (cpAi) { cpAi.textContent = T('ui.dsCopyAiGuide'); cpAi.title = T('ui.dsCopyAiGuideTitle'); }

    document.querySelectorAll('#chemModal .ch-sim-card').forEach(btn => {
      const id = btn.dataset.openSim;
            const t = btn.querySelector('strong');
      const sp = btn.querySelector('span');
      const go = btn.querySelector('.ch-sim-go');
      if (t) t.textContent = T(`chemSim.${id}.0`);
      if (sp) sp.textContent = T(`chemSim.${id}.1`);
      if (go) go.textContent = T('ui.open');
    });

    const refBoxes = document.querySelectorAll('#chemModal .ch-ref-box h4');
    if (refBoxes.length >= 3) {
      refBoxes[0].textContent = T('ui.constants');
      refBoxes[1].textContent = T('ui.molar');
      refBoxes[2].innerHTML = T('ui.electroSeries');
    }
    const chSub = document.querySelector('#chemModal .rf-head-sub');
    if (chSub) chSub.textContent = T('chem.sub');
  }

  injectModals();
  initDesmos();
  initChem();
  wirePageZero();
  refreshRelatedLang();
  document.addEventListener('plab:i18n-change', refreshRelatedLang);
})();
