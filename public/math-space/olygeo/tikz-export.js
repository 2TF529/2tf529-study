/* TikZ export: turns the figure on screen into clean, hand-written-looking
   LaTeX TikZ code. Points become named coordinates, shapes are drawn through
   them, circular arcs stay arcs, endless lines are trimmed near the figure and
   labels sit on the side they sit on screen.
   collect() reads the drawn canvas (browser only); build() and the helpers are
   plain functions so they can be tested without a browser. */
(function (root) {
  // Looked up when used: the page loads math-text.js after this file.
  const mathText = () => (typeof module !== 'undefined' && module.exports ? require('./math-text.js') : root.MathText);
  const NAMED = { '#000000': 'black', '#222222': 'black', '#ffffff': 'white', white: 'white', black: 'black' };
  const BASE_STROKE = 1.7; // the editor's usual line width in pixels
  const BASE_WIDTH = 0.7; // ... drawn this thick in TikZ (pt)

  // ---------- numbers and text ----------
  const num = v => {
    const r = Math.round(v * 100) / 100;
    return Object.is(r, -0) || r === 0 ? '0' : String(r);
  };
  const deg = v => {
    const r = Math.round(v * 10) / 10;
    return Object.is(r, -0) || r === 0 ? '0' : String(r);
  };

  function escapeText(s) {
    return String(s).replace(/[\\{}$&#%_^~]/g, c => ({ '\\': '\\textbackslash{}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}' })[c] || '\\' + c);
  }
  // A point name such as A, A', H_a or \omega becomes math: $A$, $A'$, $H_a$.
  // A caption with words in it stays text: "Trung điểm", "Điểm $M$".
  function mathLabel(s) {
    const t = String(s).trim().normalize('NFC').replaceAll('′', "'");
    const parts = segments(t);
    if (parts.some(p => p.kind === 'math')) return mixedText(parts);
    if (!t.includes('\\') && (hasAccents(t) || /\p{L}{2,}\s+\p{L}{2,}/u.test(t))) return escapeText(t);
    return inlineMath(t);
  }
  // Text boxes, read as the editor reads them: formulas stay TeX, the words around them are escaped.
  function textLabel(s, latex) {
    const t = String(s).trim().normalize('NFC');
    const parts = segments(t);
    if (latex) {
      const math = parts.filter(p => p.kind === 'math');
      if (!math.length) return inlineMath(t);
      if (math.length === 1 && parts.every(p => p.kind === 'math' || !p.text.trim())) return inlineMath(math[0].text);
    }
    return mixedText(parts);
  }
  /** The words and the formulas ($..$, $$..$$, \(..\), \[..\]) of a text. */
  function segments(t) {
    try { return mathText().segments(t); } catch { return [{ kind: 'text', text: t }]; }
  }
  // On one line: TikZ takes no empty lines in a formula, and a comment would swallow the rest.
  const inlineMath = t => '$' + t.replace(/(^|[^\\])%.*$/gm, '$1').replace(/\s*\n\s*/g, ' ').trim() + '$';
  const mixedText = parts => parts
    .map(p => (p.kind === 'math' ? inlineMath((p.display ? '\\displaystyle ' : '') + p.text) : escapeText(p.text).replace(/\n/g, '\\\\ ')))
    .join('');
  /** Letters such as ế or Đ, which LaTeX's usual font encoding does not have. */
  const hasAccents = t => (t.match(/\p{Script=Latin}/gu) || []).some(c => c > '\x7f');
  // A safe TikZ coordinate name for a point name: H_a → Ha, A' → A1, \omega → omega.
  function coordinateName(name) {
    let t = String(name).trim().replaceAll('′', "'");
    const primes = (t.match(/'/g) || []).length;
    t = t.replace(/\\([a-zA-Z]+)/g, '$1').replace(/'/g, '').replace(/[^A-Za-z0-9]/g, '');
    if (!t) t = 'P';
    return t + (primes ? String(primes) : '');
  }

  // ---------- SVG path data ----------
  // Parses SVG path data into absolute commands: M, L, C, Z and A (circular arcs,
  // with their centre and angles; elliptical arcs and quadratics become cubics).
  function parsePath(d) {
    const tokens = String(d).match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
    const out = [];
    let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, lastC = null;
    const next = () => parseFloat(tokens[i++]);
    const isNum = () => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);
    while (i < tokens.length) {
      if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
      else if (!cmd) break;
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
      const ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === 'Z') { out.push({ c: 'Z' }); x = sx; y = sy; lastC = null; cmd = ''; continue; }
      if (!isNum()) { cmd = ''; i++; continue; }
      if (C === 'M') {
        x = ox + next(); y = oy + next(); sx = x; sy = y;
        out.push({ c: 'M', p: [{ x, y }] });
        cmd = rel ? 'l' : 'L'; lastC = null;
      } else if (C === 'L') {
        x = ox + next(); y = oy + next(); out.push({ c: 'L', p: [{ x, y }] }); lastC = null;
      } else if (C === 'H') {
        x = ox + next(); out.push({ c: 'L', p: [{ x, y }] }); lastC = null;
      } else if (C === 'V') {
        y = oy + next(); out.push({ c: 'L', p: [{ x, y }] }); lastC = null;
      } else if (C === 'C' || C === 'S') {
        let c1;
        if (C === 'C') c1 = { x: ox + next(), y: oy + next() };
        else c1 = lastC ? { x: 2 * x - lastC.x, y: 2 * y - lastC.y } : { x, y };
        const c2 = { x: ox + next(), y: oy + next() }, e = { x: ox + next(), y: oy + next() };
        out.push({ c: 'C', p: [c1, c2, e] }); lastC = c2; x = e.x; y = e.y;
      } else if (C === 'Q' || C === 'T') {
        const q = C === 'Q' ? { x: ox + next(), y: oy + next() } : lastC ? { x: 2 * x - lastC.x, y: 2 * y - lastC.y } : { x, y };
        const e = { x: ox + next(), y: oy + next() };
        out.push({ c: 'C', p: [{ x: x + 2 / 3 * (q.x - x), y: y + 2 / 3 * (q.y - y) }, { x: e.x + 2 / 3 * (q.x - e.x), y: e.y + 2 / 3 * (q.y - e.y) }, e] });
        lastC = q; x = e.x; y = e.y;
      } else if (C === 'A') {
        const rx = next(), ry = next(), rot = next(), large = next(), sweep = next();
        const e = { x: ox + next(), y: oy + next() };
        const arc = arcGeometry({ x, y }, e, rx, ry, rot, large, sweep);
        if (!arc) out.push({ c: 'L', p: [e] });
        else if (Math.abs(arc.rx - arc.ry) < 1e-6 * Math.max(arc.rx, 1)) out.push({ c: 'A', p: [e], center: { x: arc.cx, y: arc.cy }, r: arc.rx, t1: arc.t1, dt: arc.dt, cubics: arcCubics(arc, e) });
        else for (const seg of arcCubics(arc, e)) out.push(seg);
        x = e.x; y = e.y; lastC = null;
      } else { i++; }
    }
    return out;
  }

  // Centre and angles of an SVG arc (SVG spec, appendix F.6). Angles are in the
  // screen's own sense (y down).
  function arcGeometry(p0, p1, rx, ry, rotDeg, large, sweep) {
    if (!rx || !ry || (p0.x === p1.x && p0.y === p1.y)) return null;
    rx = Math.abs(rx); ry = Math.abs(ry);
    const phi = rotDeg * Math.PI / 180, cos = Math.cos(phi), sin = Math.sin(phi);
    const dx = (p0.x - p1.x) / 2, dy = (p0.y - p1.y) / 2;
    const x1 = cos * dx + sin * dy, y1 = -sin * dx + cos * dy;
    const lambda = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry);
    if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
    const sign = (large ? 1 : 0) === (sweep ? 1 : 0) ? -1 : 1;
    const top = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
    const coef = sign * Math.sqrt(Math.max(0, top / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
    const cx1 = coef * rx * y1 / ry, cy1 = -coef * ry * x1 / rx;
    const cx = cos * cx1 - sin * cy1 + (p0.x + p1.x) / 2, cy = sin * cx1 + cos * cy1 + (p0.y + p1.y) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
    let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI;
    if (sweep && dt < 0) dt += 2 * Math.PI;
    return { cx, cy, rx, ry, cos, sin, t1, dt };
  }

  function arcCubics({ cx, cy, rx, ry, cos, sin, t1, dt }, p1) {
    const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), step = dt / n;
    const k = 4 / 3 * Math.tan(step / 4);
    const at = t => ({ x: cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, y: cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos });
    const d = t => ({ x: -rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, y: -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos });
    const segs = [];
    for (let j = 0; j < n; j++) {
      const a = t1 + j * step, b = a + step, pa = at(a), pb = j === n - 1 ? p1 : at(b), da = d(a), db = d(b);
      segs.push({ c: 'C', p: [{ x: pa.x + k * da.x, y: pa.y + k * da.y }, { x: pb.x - k * db.x, y: pb.y - k * db.y }, pb] });
    }
    return segs;
  }

  const apply = (m, p) => (m ? { x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f } : { x: p.x, y: p.y });
  // Only a plain move/zoom keeps an arc an arc; anything else turns it into curves.
  const plainZoom = m => !m || (Math.abs(m.b) < 1e-9 && Math.abs(m.c) < 1e-9 && m.a > 0 && Math.abs(m.a - m.d) < 1e-9);
  function transformPath(segs, m) {
    const out = [];
    for (const s of segs) {
      if (s.c === 'A' && !plainZoom(m)) out.push(...s.cubics.map(c => ({ c: 'C', p: c.p.map(p => apply(m, p)) })));
      else if (s.c === 'A') out.push({ ...s, p: [apply(m, s.p[0])], center: apply(m, s.center), r: s.r * (m ? m.a : 1), cubics: s.cubics.map(c => ({ c: 'C', p: c.p.map(p => apply(m, p)) })) });
      else out.push(s.p ? { c: s.c, p: s.p.map(p => apply(m, p)) } : s);
    }
    return out;
  }

  // A circle or ellipse as four cubic arcs (used when a transform skews it).
  function ellipsePath(cx, cy, rx, ry) {
    const k = 0.5522847498;
    return [
      { c: 'M', p: [{ x: cx + rx, y: cy }] },
      { c: 'C', p: [{ x: cx + rx, y: cy + k * ry }, { x: cx + k * rx, y: cy + ry }, { x: cx, y: cy + ry }] },
      { c: 'C', p: [{ x: cx - k * rx, y: cy + ry }, { x: cx - rx, y: cy + k * ry }, { x: cx - rx, y: cy }] },
      { c: 'C', p: [{ x: cx - rx, y: cy - k * ry }, { x: cx - k * rx, y: cy - ry }, { x: cx, y: cy - ry }] },
      { c: 'C', p: [{ x: cx + k * rx, y: cy - ry }, { x: cx + rx, y: cy - k * ry }, { x: cx + rx, y: cy }] },
      { c: 'Z' },
    ];
  }

  // ---------- reading the canvas (browser) ----------
  function styleOf(el) {
    const cs = el.ownerDocument.defaultView.getComputedStyle(el);
    const n = v => (v === '' || v == null ? 1 : parseFloat(v));
    let opacity = 1;
    for (let p = el; p && p.tagName && p.tagName.toLowerCase() !== 'svg'; p = p.parentNode) {
      const o = p.getAttribute && p.getAttribute('opacity');
      if (o != null) opacity *= parseFloat(o);
    }
    // rgba(…, 0) and "transparent" are invisible: treat them as no paint.
    const paint = v => {
      if (!v || v === 'none' || v === 'transparent' || v.startsWith('url(')) return [null, 0];
      const a = v.match(/^rgba\([^)]*,\s*([\d.]+)\s*\)$/);
      const alpha = a ? parseFloat(a[1]) : 1;
      return alpha > 0 ? [v, alpha] : [null, 0];
    };
    const [stroke, sa] = paint(cs.stroke), [fill, fa] = paint(cs.fill);
    return {
      stroke,
      fill,
      width: parseFloat(cs.strokeWidth) || 1,
      dash: cs.strokeDasharray && cs.strokeDasharray !== 'none' ? (Math.max(...cs.strokeDasharray.split(/[ ,]+/).map(parseFloat)) <= 3 ? 'dotted' : 'dashed') : false,
      strokeOpacity: n(cs.strokeOpacity) * opacity * sa,
      fillOpacity: n(cs.fillOpacity) * opacity * fa,
    };
  }

  function relativeMatrix(svg, el) {
    const a = svg.getScreenCTM(), b = el.getScreenCTM();
    if (!a || !b) return null;
    const m = a.inverse().multiply(b);
    return { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e, f: m.f };
  }

  function collect(svg, { objects = [] } = {}) {
    const scene = svg.querySelector('#scene') || svg;
    const items = [];
    const byId = new Map(objects.map(o => [o.id, o]));
    const skip = el => el.closest('[data-hidden],.selection-halo,[data-media-resize],[data-media-outline],#preview,#feedback,#selection-overlay,#triangle-preview');
    const fval = (el, k) => parseFloat(el.getAttribute(k)) || 0;
    const walk = node => {
      for (const el of node.children) {
        const tag = el.tagName.toLowerCase();
        if (skip(el)) continue;
        if (tag === 'g' || tag === 'a') { walk(el); continue; }
        if (tag === 'rect' && el.parentNode.closest('[data-point-label]')) continue; // label click area
        if (tag === 'image' || tag === 'foreignobject') { items.push({ type: 'skipped', what: 'picture' }); continue; }
        const cs = el.ownerDocument.defaultView.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(el.getAttribute('opacity') ?? '1') === 0) continue;
        const m = relativeMatrix(svg, el);
        const pointGroup = el.closest('.geo-point');
        const labelGroup = el.closest('[data-point-label]');
        const labelOwner = labelGroup ? labelGroup.getAttribute('data-point-label') : null;
        const labelObject = labelOwner ? byId.get(labelOwner) : null;
        const auto = !!labelObject && !labelObject.pointLabelOffsetX && !labelObject.pointLabelOffsetY; // never dragged
        const size = parseFloat(labelGroup ? labelGroup.ownerDocument.defaultView.getComputedStyle(labelGroup).fontSize : cs.fontSize) || 16;
        if (tag === 'svg') {
          // Rendered TeX: a point label or a text box.
          const labelOf = el.getAttribute('data-math-label');
          const owner = byId.get(el.closest('[data-id]')?.getAttribute('data-id'));
          const x = fval(el, 'x'), y = fval(el, 'y'), w = fval(el, 'width'), h = fval(el, 'height');
          const at = apply(m, { x, y: y + h * 0.8 });
          const box = { x: at.x, y: at.y - h * 0.8, w, h };
          const color = el.ownerDocument.defaultView.getComputedStyle(el).color;
          if (labelOf != null) items.push({ type: 'label', at, box, text: labelOf, math: true, color, pointId: labelOwner, size, auto });
          else if (owner && owner.type === 'text') items.push({ type: 'label', at, box, text: owner.content, math: false, latex: !!owner.latex, color, size: owner.fontSize });
          else if (el.getAttribute('aria-label')) items.push({ type: 'label', at, box, text: el.getAttribute('aria-label'), math: false, color });
          continue;
        }
        if (tag === 'text') {
          const at = apply(m, { x: fval(el, 'x'), y: fval(el, 'y') });
          const owner = byId.get(el.closest('[data-id]')?.getAttribute('data-id'));
          const text = owner && owner.type === 'text' ? owner.content : el.textContent;
          if (!String(text).trim()) continue;
          let box = null;
          try { const b = el.getBBox(); const p = apply(m, { x: b.x, y: b.y }); box = { x: p.x, y: p.y, w: b.width, h: b.height }; } catch { /* not laid out */ }
          items.push({ type: 'label', at, box, text, math: !!labelGroup, latex: !!(owner && owner.type === 'text' && owner.latex), color: cs.fill, size: parseFloat(cs.fontSize) || 16, anchor: el.getAttribute('text-anchor') || cs.textAnchor, pointId: labelOwner, auto });
          continue;
        }
        const style = styleOf(el);
        // The editor tints every polygon and sector faintly by default; on paper a
        // normal figure stays white. A fill the user chose is kept.
        const shapeOwner = byId.get(el.closest('[data-id]')?.getAttribute('data-id'));
        if (shapeOwner && shapeOwner.fillOpacity === undefined && !shapeOwner.fillImage && !pointGroup) { style.fill = null; style.fillOpacity = 0; }
        if (!style.stroke && !style.fill) continue;
        if (tag === 'rect' && !style.stroke && (!style.fill || style.fillOpacity === 0)) continue;
        if (tag === 'circle' && pointGroup && fval(el, 'r') <= 8) {
          const id = pointGroup.getAttribute('data-id'), o = byId.get(id);
          items.push({ type: 'point', id, name: o ? o.name : null, at: apply(m, { x: fval(el, 'cx'), y: fval(el, 'cy') }), r: fval(el, 'r'), style });
          continue;
        }
        let segs = null;
        if (tag === 'circle' || tag === 'ellipse') {
          const cx = fval(el, 'cx'), cy = fval(el, 'cy');
          const rx = tag === 'circle' ? fval(el, 'r') : fval(el, 'rx'), ry = tag === 'circle' ? rx : fval(el, 'ry');
          const sim = !m || (Math.abs(m.a - m.d) < 1e-9 && Math.abs(m.b + m.c) < 1e-9);
          if (rx === ry && sim) {
            const scale = m ? Math.hypot(m.a, m.b) : 1;
            items.push({ type: 'circle', center: apply(m, { x: cx, y: cy }), r: rx * scale, style });
            continue;
          }
          segs = ellipsePath(cx, cy, rx, ry);
        } else if (tag === 'line') {
          segs = [{ c: 'M', p: [{ x: fval(el, 'x1'), y: fval(el, 'y1') }] }, { c: 'L', p: [{ x: fval(el, 'x2'), y: fval(el, 'y2') }] }];
        } else if (tag === 'polyline' || tag === 'polygon') {
          const nums = (el.getAttribute('points') || '').match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
          segs = [];
          for (let j = 0; j + 1 < nums.length; j += 2) segs.push({ c: j ? 'L' : 'M', p: [{ x: +nums[j], y: +nums[j + 1] }] });
          if (tag === 'polygon' && segs.length) segs.push({ c: 'Z' });
        } else if (tag === 'rect') {
          const x = fval(el, 'x'), y = fval(el, 'y'), w = fval(el, 'width'), h = fval(el, 'height');
          segs = [{ c: 'M', p: [{ x, y }] }, { c: 'L', p: [{ x: x + w, y }] }, { c: 'L', p: [{ x: x + w, y: y + h }] }, { c: 'L', p: [{ x, y: y + h }] }, { c: 'Z' }];
        } else if (tag === 'path') {
          segs = parsePath(el.getAttribute('d'));
        }
        if (segs && segs.length) items.push({ type: 'path', segs: transformPath(segs, m), style });
      }
    };
    walk(scene);
    return items;
  }

  // ---------- colours ----------
  function hexOf(c) {
    if (!c) return null;
    const s = String(c).trim().toLowerCase();
    let m = s.match(/^#([0-9a-f]{6})$/);
    if (m) return '#' + m[1];
    m = s.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/);
    if (m) return '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3];
    m = s.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/);
    if (m) return '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('');
    return NAMED[s] ? s : null;
  }
  // A readable name from the colour's hue: olyred, olyblue, olygray, …
  function hueName(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (s < 0.18 || d < 0.08) return 'gray';
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    if (h < 15 || h >= 345) return 'red';
    if (h < 45) return l < 0.4 ? 'brown' : 'orange';
    if (h < 70) return 'yellow';
    if (h < 165) return 'green';
    if (h < 200) return 'teal';
    if (h < 255) return 'blue';
    if (h < 290) return 'purple';
    return 'pink';
  }

  // ---------- geometry helpers ----------
  // Cuts the segment p→q to the box (Liang–Barsky); null when it misses the box.
  function clipSegment(p, q, box) {
    let t0 = 0, t1 = 1;
    const dx = q.x - p.x, dy = q.y - p.y;
    for (const [pp, qq] of [[-dx, p.x - box.x0], [dx, box.x1 - p.x], [-dy, p.y - box.y0], [dy, box.y1 - p.y]]) {
      if (pp === 0) { if (qq < 0) return null; continue; }
      const t = qq / pp;
      if (pp < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
    return [{ x: p.x + t0 * dx, y: p.y + t0 * dy }, { x: p.x + t1 * dx, y: p.y + t1 * dy }];
  }

  // Which side of its point a label sits on, in TikZ words.
  const SIDES = ['right', 'above right', 'above', 'above left', 'left', 'below left', 'below', 'below right'];
  function labelSide(point, label) {
    let cx, cy;
    if (label.box) { cx = label.box.x + label.box.w / 2; cy = label.box.y + label.box.h / 2; }
    else {
      const visible = String(label.text).replace(/\\[a-zA-Z]+/g, 'x').replace(/[_^{}'′$]/g, '').length || 1;
      const s = label.size || 16;
      cx = label.at.x + visible * s * 0.3; cy = label.at.y - s * 0.35;
    }
    const dx = cx - point.x, dy = point.y - cy; // y up
    if (Math.hypot(dx, dy) < 2) return 'above right';
    const a = (Math.atan2(dy, dx) * 180 / Math.PI + 360 + 22.5) % 360;
    return SIDES[Math.floor(a / 45)];
  }

  /* The side with the most room for a label nobody placed by hand: the widest
     gap between the lines through the point, outside any circle it sits on,
     and, when nothing else decides, away from the middle of the figure. */
  function freeSide(p, items, box) {
    const dirs = []; // directions (radians, y up) that are already taken
    const add = (q, weight = 1) => { const dx = q.x - p.x, dy = p.y - q.y; if (Math.hypot(dx, dy) > 0.5) dirs.push({ a: Math.atan2(dy, dx), w: weight }); };
    const near = 0.8;
    for (const it of items) {
      if (it.type === 'path') {
        let start = null, prev = null;
        for (const s of it.segs) {
          const pieces = [];
          if (s.c === 'M') { start = prev = s.p[0]; continue; }
          if (s.c === 'L') { pieces.push([prev, s.p[0]]); prev = s.p[0]; }
          else if (s.c === 'Z' && start && prev) { pieces.push([prev, start]); prev = start; }
          else if (s.p) prev = s.p[s.p.length - 1];
          for (const [a, b] of pieces) {
            if (!a || !b) continue;
            const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
            if (!len2) continue;
            const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
            const d = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
            if (d > near || t < -0.01 || t > 1.01) continue;
            if (t > 0.01) add(a);
            if (t < 0.99) add(b);
          }
        }
      } else if (it.type === 'circle') {
        const dx = p.x - it.center.x, dy = p.y - it.center.y, d = Math.hypot(dx, dy);
        if (d > 0.5 && Math.abs(d - it.r) <= near) {
          add({ x: p.x - dy, y: p.y + dx }); add({ x: p.x + dy, y: p.y - dx }); // along the circle
          add(it.center, 1.5); // and keep out of it
        }
      }
    }
    const mid = Number.isFinite(box.x0) ? { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 } : p;
    const away = Math.hypot(p.x - mid.x, p.y - mid.y) > 1 ? Math.atan2(mid.y - p.y, p.x - mid.x) : Math.PI / 4;
    const gap = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
    let best = 0, bestScore = -Infinity;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      const room = dirs.length ? Math.min(...dirs.map(d => gap(a, d.a) / d.w)) : Math.PI;
      // Diagonal spots look tidier next to a dot; facing outwards breaks ties.
      const score = room + 0.35 * Math.cos(gap(a, away)) + (k % 2 ? 0.08 : 0);
      if (score > bestScore + 1e-9) { bestScore = score; best = k; }
    }
    return SIDES[best];
  }

  /* items: from collect(); options.toWorld maps a canvas pixel to the figure's
     own coordinates (1 unit = 1 cm); options.scale is pixels per unit;
     options.view = {width, height} is the visible area. */
  function build(items, { toWorld = p => ({ x: p.x / 50, y: -p.y / 50 }), scale = 50, view = null, standalone = false, whitePoints = false, ink = false } = {}) {
    const W = p => toWorld(p);
    const raw = p => { const w = W(p); return `(${num(w.x)},${num(w.y)})`; };

    // Colours get names from their hue; repeats get a number.
    const colors = new Map(), usedNames = new Map();
    const colorName = c => {
      const k = hexOf(c);
      if (!k) return 'black';
      if (NAMED[k]) return NAMED[k];
      if (ink) return 'black'; // one dark ink for printing
      if (!colors.has(k)) {
        const base = 'oly' + hueName(k), n = (usedNames.get(base) || 0) + 1;
        usedNames.set(base, n);
        colors.set(k, n === 1 ? base : base + n);
      }
      return colors.get(k);
    };

    // Named points: every coordinate that lands on one is written as (A).
    const named = [], taken = new Set();
    for (const it of items) {
      if (it.type !== 'point' || !it.name) continue;
      let n = coordinateName(it.name), k = 2;
      while (taken.has(n)) n = coordinateName(it.name) + '_' + k++;
      taken.add(n);
      named.push({ ...it, tikz: n });
    }
    const ref = p => {
      for (const q of named) if (Math.abs(q.at.x - p.x) < 0.6 && Math.abs(q.at.y - p.y) < 0.6) return `(${q.tikz})`;
      return raw(p);
    };

    // The figure's own box: points, labels, circles and closed shapes.
    const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    const grow = (p, r = 0) => { box.x0 = Math.min(box.x0, p.x - r); box.x1 = Math.max(box.x1, p.x + r); box.y0 = Math.min(box.y0, p.y - r); box.y1 = Math.max(box.y1, p.y + r); };
    for (const it of items) {
      if (it.type === 'point') grow(it.at);
      else if (it.type === 'label') grow(it.at, 12);
      else if (it.type === 'circle') grow(it.center, it.r);
      else if (it.type === 'path' && it.segs.some(s => s.c === 'Z' || s.c === 'C' || s.c === 'A')) for (const s of it.segs) for (const p of s.p || []) grow(p);
    }
    let frame = null;
    if (Number.isFinite(box.x0)) {
      const pad = Math.max(16, scale * 0.5);
      frame = { x0: box.x0 - pad, x1: box.x1 + pad, y0: box.y0 - pad, y1: box.y1 + pad };
      if (view) frame = { x0: Math.max(0, frame.x0), x1: Math.min(view.width, frame.x1), y0: Math.max(0, frame.y0), y1: Math.min(view.height, frame.y1) };
    } else if (view) frame = { x0: 0, y0: 0, x1: view.width, y1: view.height };
    const inside = p => !frame || (p.x >= frame.x0 - 1 && p.x <= frame.x1 + 1 && p.y >= frame.y0 - 1 && p.y <= frame.y1 + 1);
    let needClip = false;

    const widthOpt = st => {
      const w = st.width / BASE_STROKE * BASE_WIDTH;
      return Math.abs(w - BASE_WIDTH) < 0.05 ? null : `line width=${num(w)}pt`;
    };
    // [olyblue], [olyblue, fill opacity=.1], [draw=olyred, fill=olyblue], …
    const paintOpts = (st, closed) => {
      const hasStroke = !!(st.stroke && st.strokeOpacity > 0), hasFill = !!(closed && st.fill && st.fillOpacity > 0);
      const o = [];
      const sc = hasStroke ? colorName(st.stroke) : null, fc = hasFill ? colorName(st.fill) : null;
      if (hasStroke && hasFill && sc === fc) { if (sc !== 'black') o.push(sc); }
      else {
        if (hasStroke && sc !== 'black') o.push(hasFill ? `draw=${sc}` : sc);
        if (hasFill) o.push(hasStroke ? `fill=${fc}` : fc);
      }
      if (hasStroke) {
        const w = widthOpt(st);
        if (w) o.push(w);
        if (st.dash) o.push(st.dash === true ? 'dashed' : st.dash);
        if (st.strokeOpacity < 0.999) o.push(`draw opacity=${num(st.strokeOpacity)}`);
      }
      if (hasFill && st.fillOpacity < 0.999) o.push(`fill opacity=${num(st.fillOpacity)}`);
      return { o, cmd: hasStroke ? (hasFill ? '\\filldraw' : '\\draw') : hasFill ? '\\fill' : null };
    };
    const opts = list => (list.length ? `[${list.join(', ')}]` : '');

    const shapes = [];
    for (const it of items) {
      if (it.type === 'circle') {
        const { o, cmd } = paintOpts(it.style, true);
        if (!cmd) continue;
        if (!inside({ x: it.center.x - it.r, y: it.center.y - it.r }) || !inside({ x: it.center.x + it.r, y: it.center.y + it.r })) needClip = true;
        shapes.push(`${cmd}${opts(o)} ${ref(it.center)} circle (${num(it.r / scale)});`);
      } else if (it.type === 'path') {
        let segs = it.segs;
        const closed = segs.some(s => s.c === 'Z');
        const { o, cmd } = paintOpts(it.style, closed);
        if (!cmd) continue;
        // An endless line drawn to the edge of the screen: trim it near the figure.
        if (frame && segs.length === 2 && segs[0].c === 'M' && segs[1].c === 'L' && (!inside(segs[0].p[0]) || !inside(segs[1].p[0]))) {
          const cut = clipSegment(segs[0].p[0], segs[1].p[0], frame);
          if (!cut) continue;
          segs = [{ c: 'M', p: [cut[0]] }, { c: 'L', p: [cut[1]] }];
        }
        let body = '';
        for (const s of segs) {
          for (const p of s.p || []) if (!inside(p)) needClip = true;
          if (s.c === 'M') body += (body ? ' ' : '') + ref(s.p[0]);
          else if (s.c === 'L') body += ' -- ' + ref(s.p[0]);
          else if (s.c === 'C') body += ` .. controls ${raw(s.p[0])} and ${raw(s.p[1])} .. ${ref(s.p[2])}`;
          else if (s.c === 'A') {
            // Screen angles run clockwise (y down); TikZ angles run counter-clockwise.
            const start = -s.t1 * 180 / Math.PI, end = -(s.t1 + s.dt) * 180 / Math.PI;
            body += ` arc[start angle=${deg(start)}, end angle=${deg(end)}, radius=${num(s.r / scale)}]`;
          } else if (s.c === 'Z') body += ' -- cycle';
        }
        shapes.push(`${cmd}${opts(o)} ${body};`);
      }
    }

    // Points with their labels; labels of other things on their own.
    const labelText = it => (it.math ? mathLabel(it.text) : textLabel(it.text, it.latex));
    const labelFont = it => (it.size && it.size < 13 ? 'font=\\small' : it.size && it.size > 22 ? 'font=\\large' : null);
    const pointLabels = new Map();
    const looseLabels = [];
    for (const it of items) {
      if (it.type !== 'label') continue;
      if (it.pointId && items.some(p => p.type === 'point' && p.id === it.pointId) && !pointLabels.has(it.pointId)) pointLabels.set(it.pointId, it);
      else looseLabels.push(it);
    }
    const dots = [];
    for (const it of items) {
      if (it.type !== 'point') continue;
      const st = it.style, fill = colorName(st.fill || 'black'), draw = colorName(st.stroke || st.fill || 'black');
      const size = `circle (${num(Math.max(0.8, it.r * 0.46))}pt)`;
      const hollow = whitePoints || fill === 'white';
      let line = hollow ? `\\filldraw[fill=white${draw !== 'black' && draw !== 'white' ? ', draw=' + draw : ''}] ${ref(it.at)} ${size}` : `\\fill${fill !== 'black' ? `[${fill}]` : ''} ${ref(it.at)} ${size}`;
      const label = pointLabels.get(it.id);
      if (label) {
        const o = [label.auto ? freeSide(it.at, items, box) : labelSide(it.at, label)];
        const lc = colorName(label.color);
        if (lc !== (hollow ? draw : fill)) o.push(`text=${lc}`);
        const f = labelFont(label);
        if (f) o.push(f);
        line += ` node[${o.join(', ')}] {${labelText(label)}}`;
      }
      dots.push(line + ';');
    }
    const notes = [];
    for (const it of looseLabels) {
      const o = [it.anchor === 'middle' ? 'anchor=base' : it.anchor === 'end' ? 'anchor=base east' : 'anchor=base west', 'inner sep=0pt'];
      const c = colorName(it.color);
      if (c !== 'black') o.push(`text=${c}`);
      const f = labelFont(it);
      if (f) o.push(f);
      notes.push(`\\node[${o.join(', ')}] at ${raw(it.at)} {${labelText(it)}};`);
    }
    const skipped = items.filter(it => it.type === 'skipped').length;

    const out = [];
    for (const [hex, name] of colors) out.push(`\\definecolor{${name}}{HTML}{${hex.slice(1).toUpperCase()}}`);
    out.push(`\\begin{tikzpicture}[line width=${BASE_WIDTH}pt, line cap=round, line join=round]`);
    if (skipped) out.push(`  % ${skipped} picture(s) left out: add them with \\includegraphics if you need them.`);
    if (needClip && frame) {
      const a = W({ x: frame.x0, y: frame.y1 }), b = W({ x: frame.x1, y: frame.y0 });
      out.push(`  \\clip (${num(Math.min(a.x, b.x))},${num(Math.min(a.y, b.y))}) rectangle (${num(Math.max(a.x, b.x))},${num(Math.max(a.y, b.y))});`);
    }
    if (named.length) {
      out.push('  % Points');
      for (const p of named) out.push(`  \\coordinate (${p.tikz}) at ${raw(p.at)};`);
    }
    if (shapes.length) {
      out.push('  % Lines, circles and shapes');
      for (const l of shapes) out.push('  ' + l);
    }
    if (notes.length) {
      out.push('  % Text');
      for (const l of notes) out.push('  ' + l);
    }
    if (dots.length) {
      out.push('  % Dots and labels');
      for (const l of dots) out.push('  ' + l);
    }
    out.push('\\end{tikzpicture}');
    const picture = out.join('\n');
    const accents = hasAccents(picture);
    if (!standalone) return (accents ? '% For the Vietnamese letters, add \\usepackage[T5]{fontenc} to your preamble (pdfLaTeX).\n' : '') + picture;
    return ['% Made with olyGeo (olygeo.app)', '\\documentclass[border=6pt]{standalone}', '\\usepackage{tikz}', '\\usepackage{amsmath,amssymb}', ...(accents ? ['\\usepackage{iftex}', '\\ifPDFTeX\\usepackage[T5]{fontenc}\\fi % Vietnamese letters'] : []), '\\begin{document}', picture, '\\end{document}', ''].join('\n');
  }

  const api = { collect, build, parsePath, mathLabel, textLabel, escapeText, coordinateName, labelSide, clipSegment };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TikzExport = api;
})(typeof window !== 'undefined' ? window : globalThis);
