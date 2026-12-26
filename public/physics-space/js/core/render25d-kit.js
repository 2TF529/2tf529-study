/* =====================================================================
   PhysicsSpace — Render25DKit (frontend/js/core/render25d-kit.js)
   High-craft 2.5D laboratory rendering helpers complementing DrawKit:
     - Soft contact shadows & lab bench surface
     - Metallic (steel, copper, brass, aluminum, darkIron) & glass shaders
     - 3D extruded blocks, wrapped copper coils, recessed digital meters
     - 3-layer vector arrows with crisp overhead arrow notation
     - Laboratory data tables with measurement uncertainty (± Δ)
   Classic <script> safe — attaches window.Render25DKit.
   ===================================================================== */
(function (global) {
  'use strict';

  const FONT_FAMILY = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';
  const MONO_FAMILY = '"JetBrains Mono", "Consolas", ui-monospace, monospace';

  function isDark() {
    const b = document.body;
    const h = document.documentElement;
    return !!(
      (b && (b.classList.contains('dark') || b.dataset.theme === 'dark')) ||
      (h && (h.classList.contains('dark') || h.dataset.theme === 'dark'))
    );
  }

  function palette() {
    const dark = isDark();
    return dark ? {
      dark: true,
      bg: '#0f172a',
      benchTop: '#1e293b',
      benchEdge: '#0b1220',
      border: '#334155',
      text: '#f1f5f9',
      muted: '#94a3b8',
      panelBg: 'rgba(15, 23, 42, 0.88)',
      tableHeader: '#1e293b',
      tableAlt: 'rgba(148, 163, 184, 0.06)',
      shadow: 'rgba(2, 6, 23, 0.55)',
      glassTint: 'rgba(148, 163, 184, 0.14)',
      glassStroke: 'rgba(203, 213, 225, 0.45)',
      lcdBg: '#0c1f1a',
      lcdText: '#6ee7b7'
    } : {
      dark: false,
      bg: '#f8fafc',
      benchTop: '#e2e8f0',
      benchEdge: '#cbd5e1',
      border: '#cbd5e1',
      text: '#0f172a',
      muted: '#475569',
      panelBg: 'rgba(255, 255, 255, 0.92)',
      tableHeader: '#e0f2fe',
      tableAlt: 'rgba(15, 23, 42, 0.03)',
      shadow: 'rgba(15, 23, 42, 0.16)',
      glassTint: 'rgba(224, 242, 254, 0.34)',
      glassStroke: 'rgba(56, 189, 248, 0.55)',
      lcdBg: '#0f2922',
      lcdText: '#5eead4'
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    if (global.DrawKit && typeof global.DrawKit.roundRect === 'function') {
      global.DrawKit.roundRect(ctx, x, y, w, h, r);
      return;
    }
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawSoftShadow(ctx, cx, cy, rx, ry, alpha) {
    const p = palette();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, Math.max(0.08, ry / Math.max(1, rx)));
    const grad = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    const a = (alpha !== undefined) ? alpha : (p.dark ? 0.5 : 0.18);
    grad.addColorStop(0, `rgba(15, 23, 42, ${a})`);
    grad.addColorStop(0.65, `rgba(15, 23, 42, ${a * 0.4})`);
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFloorBench(ctx, x, y, w, h) {
    const p = palette();
    const lip = Math.min(14, Math.max(6, h * 0.22));
    ctx.save();
    const topGrad = ctx.createLinearGradient(x, y, x, y + h - lip);
    if (p.dark) {
      topGrad.addColorStop(0, '#1e293b');
      topGrad.addColorStop(1, '#162032');
    } else {
      topGrad.addColorStop(0, '#f1f5f9');
      topGrad.addColorStop(1, '#e2e8f0');
    }
    ctx.fillStyle = topGrad;
    ctx.fillRect(x, y, w, Math.max(0, h - lip));

    ctx.fillStyle = p.benchEdge;
    ctx.fillRect(x, y + h - lip, w, lip);

    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + 0.5);
    ctx.lineTo(x + w, y + 0.5);
    ctx.moveTo(x, y + h - lip + 0.5);
    ctx.lineTo(x + w, y + h - lip + 0.5);
    ctx.stroke();
    ctx.restore();
  }

  const METAL_STOPS = {
    steel:    ['#64748b', '#cbd5e1', '#f8fafc', '#94a3b8', '#475569'],
    aluminum: ['#94a3b8', '#e2e8f0', '#ffffff', '#cbd5e1', '#64748b'],
    copper:   ['#7c2d12', '#c2410c', '#fdba74', '#b45309', '#5c230e'],
    brass:    ['#713f12', '#ca8a04', '#fef08a', '#a16207', '#5a310e'],
    darkIron: ['#0f172a', '#334155', '#64748b', '#1e293b', '#020617']
  };

  function metalGradient(ctx, x1, y1, x2, y2, tone = 'steel') {
    const stops = METAL_STOPS[tone] || METAL_STOPS.steel;
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0.00, stops[0]);
    grad.addColorStop(0.28, stops[1]);
    grad.addColorStop(0.46, stops[2]);
    grad.addColorStop(0.72, stops[3]);
    grad.addColorStop(1.00, stops[4]);
    return grad;
  }

  function drawGlassCylinder(ctx, x, y, w, h, opts = {}) {
    const p = palette();
    const r = opts.radius ?? Math.min(12, w * 0.14);
    const fillRatio = Math.max(0, Math.min(1, opts.liquidRatio ?? 0));
    const liquidColor = opts.liquidColor || 'rgba(56, 189, 248, 0.42)';

    ctx.save();
    // Optional interior liquid
    if (fillRatio > 0.005) {
      const lh = Math.max(4, (h - 10) * fillRatio);
      const ly = y + h - 4 - lh;
      ctx.save();
      roundRectPath(ctx, x + 3, y + 3, w - 6, h - 6, Math.max(2, r - 2));
      ctx.clip();
      ctx.fillStyle = liquidColor;
      ctx.fillRect(x + 3, ly, w - 6, lh + 6);
      // Meniscus surface ellipse
      ctx.fillStyle = opts.liquidTopColor || 'rgba(186, 230, 253, 0.55)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, ly, (w - 8) / 2, Math.min(6, h * 0.045), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Outer glass body
    roundRectPath(ctx, x, y, w, h, r);
    const gGrad = ctx.createLinearGradient(x, y, x + w, y);
    gGrad.addColorStop(0.00, p.dark ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.28)');
    gGrad.addColorStop(0.16, 'rgba(255,255,255,0.42)');
    gGrad.addColorStop(0.30, p.glassTint);
    gGrad.addColorStop(0.78, p.glassTint);
    gGrad.addColorStop(0.90, 'rgba(255,255,255,0.28)');
    gGrad.addColorStop(1.00, p.dark ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.25)');
    ctx.fillStyle = gGrad;
    ctx.fill();

    // Left crisp specular reflection streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fillRect(x + w * 0.11, y + r * 0.7, Math.max(2, w * 0.055), Math.max(4, h - r * 1.4));

    // Bottom thick glass base
    ctx.fillStyle = p.dark ? 'rgba(203,213,225,0.16)' : 'rgba(148,163,184,0.22)';
    ctx.fillRect(x + 4, y + h - 8, w - 8, 5);

    roundRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = p.glassStroke;
    ctx.lineWidth = opts.lineWidth ?? 1.6;
    ctx.stroke();

    // Optional graduation ticks
    if (opts.ticks) {
      const n = Math.max(2, opts.ticks | 0);
      ctx.strokeStyle = p.dark ? 'rgba(226,232,240,0.42)' : 'rgba(51,65,85,0.42)';
      ctx.lineWidth = 1;
      for (let i = 1; i < n; i++) {
        const ty = y + h - 10 - ((h - 20) * i) / n;
        const tw = i % 2 === 0 ? Math.min(12, w * 0.16) : Math.min(7, w * 0.1);
        ctx.beginPath();
        ctx.moveTo(x + w - 4 - tw, ty);
        ctx.lineTo(x + w - 4, ty);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCopperCoil(ctx, x, y, w, h, turns = 8, opts = {}) {
    const step = h / Math.max(1, turns);
    const lw = Math.max(2, opts.wireWidth ?? Math.min(5.5, step * 0.48));
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < turns; i++) {
      const cy = y + step * (i + 0.5);
      // Back loop (darker copper)
      ctx.strokeStyle = opts.backColor || '#7c2d12';
      ctx.lineWidth = lw * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, cy - step * 0.22);
      ctx.lineTo(x + w, cy + step * 0.22);
      ctx.stroke();

      // Front loop (metallic gradient)
      ctx.strokeStyle = metalGradient(ctx, x, cy - lw, x, cy + lw, opts.hot ? 'brass' : 'copper');
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x + w, cy + step * 0.22);
      ctx.lineTo(x, cy + step * 0.48);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBlock3D(ctx, x, y, w, h, depth = 10, opts = {}) {
    const d = Math.max(2, depth);
    const frontColor = opts.front || '#3b82f6';
    const topColor = opts.top || '#93c5fd';
    const sideColor = opts.side || '#1d4ed8';
    const stroke = opts.stroke || 'rgba(15, 23, 42, 0.28)';

    ctx.save();
    // Top face
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + d, y - d * 0.65);
    ctx.lineTo(x + w + d, y - d * 0.65);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Right side face
    ctx.fillStyle = sideColor;
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w + d, y - d * 0.65);
    ctx.lineTo(x + w + d, y + h - d * 0.65);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front face
    ctx.fillStyle = frontColor;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  function drawDigitalMeter(ctx, x, y, w, h, label, valueText, unit = '', opts = {}) {
    const p = palette();
    ctx.save();
    // Casing
    roundRectPath(ctx, x, y, w, h, 9);
    ctx.fillStyle = metalGradient(ctx, x, y, x, y + h, opts.tone || 'aluminum');
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Label top
    ctx.fillStyle = p.dark ? '#0f172a' : '#1e293b';
    ctx.font = `700 ${Math.max(9, Math.min(11, h * 0.19))}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(label || '', x + w / 2, y + 6);

    // Recessed LCD screen
    const sx = x + 7;
    const sy = y + Math.max(20, h * 0.34);
    const sw = w - 14;
    const sh = Math.max(20, h - (sy - y) - 7);
    roundRectPath(ctx, sx, sy, sw, sh, 5);
    ctx.fillStyle = opts.lcdBg || p.lcdBg;
    ctx.fill();

    ctx.fillStyle = opts.lcdText || p.lcdText;
    ctx.font = `700 ${Math.max(11, Math.min(18, sh * 0.56))}px ${MONO_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const text = unit ? `${valueText} ${unit}` : String(valueText);
    ctx.fillText(text, sx + sw - 6, sy + sh / 2 + 0.5);
    ctx.restore();
  }

  function drawVector3Layer(ctx, x1, y1, x2, y2, label, opts = {}) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;

    const ang = Math.atan2(dy, dx);
    const color = opts.color || '#0284c7';
    const lw = opts.lineWidth ?? 3.2;
    const head = opts.headSize ?? Math.max(8, lw * 2.8);
    const p = palette();

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const ex = x2 - head * 0.55 * Math.cos(ang);
    const ey = y2 - head * 0.55 * Math.sin(ang);

    // Layer 1: outer halo for contrast on any apparatus
    ctx.strokeStyle = p.dark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = lw + 3.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Layer 2: main saturated stroke
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Layer 3: subtle inner highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(0.8, lw * 0.32);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Arrowhead
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.44), y2 - head * Math.sin(ang - 0.44));
    ctx.lineTo(x2 - head * 0.6 * Math.cos(ang), y2 - head * 0.6 * Math.sin(ang));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.44), y2 - head * Math.sin(ang + 0.44));
    ctx.closePath();
    ctx.fill();

    // Label with hand-drawn overhead vector arrow
    if (label) {
      const mx = x2 + Math.cos(ang) * 12;
      const my = y2 + Math.sin(ang) * 12;
      const fontSize = opts.fontSize ?? 12.5;
      ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
      const tw = ctx.measureText(label).width;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Soft pill backing
      roundRectPath(ctx, mx - tw / 2 - 4, my - fontSize * 0.72, tw + 8, fontSize * 1.38, 4);
      ctx.fillStyle = p.dark ? 'rgba(15, 23, 42, 0.82)' : 'rgba(255, 255, 255, 0.88)';
      ctx.fill();

      ctx.fillStyle = color;
      ctx.fillText(label, mx, my + 1);

      if (opts.vectorArrow !== false) {
        const ay = my - fontSize * 0.56;
        const ax1 = mx - Math.min(7, tw * 0.45);
        const ax2 = mx + Math.min(7, tw * 0.45);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(ax1, ay);
        ctx.lineTo(ax2, ay);
        ctx.lineTo(ax2 - 2.6, ay - 2.1);
        ctx.moveTo(ax2, ay);
        ctx.lineTo(ax2 - 2.6, ay + 2.1);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawDataTable(ctx, x, y, w, headers, rows, opts = {}) {
    const p = palette();
    const cols = headers.length;
    if (!cols) return 0;
    const rowH = opts.rowHeight ?? 24;
    const hdrH = opts.headerHeight ?? 28;
    const totalH = hdrH + rows.length * rowH;
    const colW = w / cols;

    ctx.save();
    roundRectPath(ctx, x, y, w, totalH, 8);
    ctx.fillStyle = p.panelBg;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Header band
    ctx.save();
    roundRectPath(ctx, x, y, w, totalH, 8);
    ctx.clip();
    ctx.fillStyle = p.tableHeader;
    ctx.fillRect(x, y, w, hdrH);

    // Alternating rows
    for (let r = 0; r < rows.length; r++) {
      if (r % 2 === 1) {
        ctx.fillStyle = p.tableAlt;
        ctx.fillRect(x, y + hdrH + r * rowH, w, rowH);
      }
    }
    ctx.restore();

    // Grid lines
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 0.8;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(x + c * colW, y);
      ctx.lineTo(x + c * colW, y + totalH);
      ctx.stroke();
    }
    for (let r = 0; r <= rows.length; r++) {
      const ly = y + hdrH + r * rowH;
      if (r === rows.length) continue;
      ctx.beginPath();
      ctx.moveTo(x, ly);
      ctx.lineTo(x + w, ly);
      ctx.stroke();
    }

    // Header text
    ctx.fillStyle = p.text;
    ctx.font = `700 ${opts.headerFontSize ?? 11}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let c = 0; c < cols; c++) {
      ctx.fillText(String(headers[c]), x + (c + 0.5) * colW, y + hdrH / 2 + 0.5);
    }

    // Row values
    ctx.font = `500 ${opts.fontSize ?? 11}px ${MONO_FAMILY}`;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const isLastSummary = opts.highlightLast && r === rows.length - 1;
      ctx.fillStyle = isLastSummary ? (p.dark ? '#7dd3fc' : '#0369a1') : p.text;
      if (isLastSummary) ctx.font = `700 ${opts.fontSize ?? 11}px ${MONO_FAMILY}`;
      for (let c = 0; c < cols; c++) {
        const val = row && row[c] !== undefined ? String(row[c]) : '';
        ctx.fillText(val, x + (c + 0.5) * colW, y + hdrH + (r + 0.5) * rowH + 0.5);
      }
      if (isLastSummary) ctx.font = `500 ${opts.fontSize ?? 11}px ${MONO_FAMILY}`;
    }

    ctx.restore();
    return totalH;
  }

  global.Render25DKit = {
    isDark,
    palette,
    drawSoftShadow,
    drawFloorBench,
    metalGradient,
    drawGlassCylinder,
    drawCopperCoil,
    drawBlock3D,
    drawDigitalMeter,
    drawVector3Layer,
    drawDataTable
  };
})(window);
