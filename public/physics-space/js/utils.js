/* =========================================================
   js/utils.js — Hàm toán học, bảng màu Canvas & công cụ vẽ chung
   ========================================================= */
  // ==================== UTILITIES & THEME ====================
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d = 2) => {
    if (!Number.isFinite(v)) return '0';
    const r = Math.abs(v) < 1e-9 ? 0 : v;
    return r.toFixed(d);
  };
  const deg2rad = (deg) => deg * Math.PI / 180;
  const rad2deg = (rad) => rad * 180 / Math.PI;

  function C() {
    const light = !document.body.classList.contains('dark');
    return {
      light,
      bg: light ? '#fcfdff' : '#0a0e14',
      panel: light ? '#f1f5f9' : '#121823',
      text: light ? '#0f172a' : '#eef2f7',
      dim: light ? '#475569' : '#94a3b8',
      muted: light ? '#94a3b8' : '#4b5563',
      grid: light ? 'rgba(15,23,42,0.09)' : 'rgba(148,163,184,0.13)',
      axis: light ? 'rgba(15,23,42,0.58)' : 'rgba(226,232,240,0.48)',
      accent: light ? '#059669' : '#00e676',
      cyan: light ? '#0284c7' : '#38bdf8',
      amber: light ? '#d97706' : '#fbbf24',
      coral: light ? '#e11d48' : '#fb7185',
      violet: light ? '#7c3aed' : '#c084fc',
      border: light ? '#cbd5e1' : '#263246',
      metal: light ? '#64748b' : '#94a3b8',
    };
  }

  function drawGrid(ctx, x0, y0, w, h, step = 40) {
    const col = C();
    ctx.save();
    ctx.strokeStyle = col.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = x0; x <= x0 + w + 0.5; x += step) {
      ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h);
    }
    for (let y = y0; y <= y0 + h + 0.5; y += step) {
      ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lw = 2.2, head = 9, label = '', isVec = false) {
    if (window.HIDE_SIM_VECTORS) return;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    // Tự động phân tích thành phần (x, y) cho mọi vector xiên khi bật tùy chọn toàn cục
    if (isVec && window.SHOW_VEC_DECOMP && Math.abs(dx) > 12 && Math.abs(dy) > 12 && label) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y2);
      ctx.moveTo(x1, y1); ctx.lineTo(x1, y2); ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.85;
      ctx.font = 'bold 10px -apple-system, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(label.split(' ')[0] + 'ₓ', (x1 + x2) / 2, y1 + (dy > 0 ? -7 : 10));
      ctx.textAlign = dx > 0 ? 'right' : 'left';
      ctx.fillText(label.split(' ')[0] + 'ᵧ', x1 + (dx > 0 ? -5 : 5), (y1 + y2) / 2);
      ctx.restore();
    }
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const h = Math.min(head, len * 0.45);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - h * Math.cos(ang - 0.42), y2 - h * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - h * Math.cos(ang + 0.42), y2 - h * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    if (label && !window.HIDE_SIM_LABELS) {
      const lx = x2 + Math.cos(ang) * 18 + (Math.abs(Math.sin(ang)) < 0.2 ? 0 : -Math.sin(ang) * 8);
      const ly = y2 + Math.sin(ang) * 18;
      drawLabel(ctx, label, lx, ly, color, isVec, 'center');
    }
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, color, isVec = false, align = 'left') {
    if (window.HIDE_SIM_LABELS) return;
    ctx.save();
    const baseFont = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const subFont = 'bold 8.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const str = String(text);
    // Tokenize real typographic subscripts written as X_y (e.g. B_c, i_c, e_c, C_b, Q_b, x_M)
    const parts = [];
    const reSub = /_([A-Za-z0-9đĐ]+)/g;
    let last = 0, m;
    while ((m = reSub.exec(str)) !== null) {
      if (m.index > last) parts.push({ t: str.slice(last, m.index), sub: false });
      parts.push({ t: m[1], sub: true });
      last = m.index + m[0].length;
    }
    if (last < str.length) parts.push({ t: str.slice(last), sub: false });
    if (!parts.length) parts.push({ t: str, sub: false });

    // Measure total rendered width
    let totalW = 0;
    parts.forEach(p => {
      ctx.font = p.sub ? subFont : baseFont;
      p.w = ctx.measureText(p.t).width;
      totalW += p.w;
    });

    const startX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = C().bg;

    let curX = startX;
    parts.forEach(p => {
      ctx.font = p.sub ? subFont : baseFont;
      const py = p.sub ? y + 4.2 : y;
      ctx.strokeText(p.t, curX, py);
      ctx.fillStyle = color;
      ctx.fillText(p.t, curX, py);
      curX += p.w;
    });

    if (isVec && !str.includes('=')) {
      ctx.font = baseFont;
      const firstToken = parts[0].t.trim().split(' ')[0];
      const arrowW = Math.min(Math.max(ctx.measureText(firstToken).width, 8), 14);
      const sx = startX;
      const ex = sx + arrowW;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(sx, y - 9);
      ctx.lineTo(ex, y - 9);
      ctx.lineTo(ex - 3.5, y - 11.5);
      ctx.moveTo(ex, y - 9);
      ctx.lineTo(ex - 3.5, y - 6.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAxes(ctx, ox, oy, w, h, xLabel = '', yLabel = '') {
    const col = C();
    ctx.save();
    ctx.strokeStyle = col.axis;
    ctx.fillStyle = col.dim;
    ctx.lineWidth = 1.5;
    // X axis
    drawArrow(ctx, ox, oy, ox + w, oy, col.axis, 1.4, 7);
    // Y axis
    drawArrow(ctx, ox, oy, ox, oy - h, col.axis, 1.4, 7);
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
    if (xLabel) {
      ctx.textAlign = 'right';
      ctx.fillText(xLabel, ox + w - 2, oy + 14);
    }
    if (yLabel) {
      ctx.textAlign = 'left';
      ctx.fillText(yLabel, ox + 8, oy - h + 8);
    }
    ctx.restore();
  }

  function drawRoundRect(ctx, x, y, w, h, r = 8) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBoxPanel(ctx, x, y, w, h, title = '') {
    const col = C();
    ctx.save();
    drawRoundRect(ctx, x, y, w, h, 9);
    ctx.fillStyle = col.panel;
    ctx.fill();
    ctx.strokeStyle = col.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    if (title) {
      ctx.font = '700 11px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = col.dim;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(title, x + 10, y + 8);
    }
    ctx.restore();
  }

  function wavelengthToRGB(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 380) { r = 0.55; g = 0.0; b = 0.85; }
    else if (nm < 440) { r = -(nm - 440) / 60; g = 0; b = 1; }
    else if (nm < 490) { r = 0; g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { r = 0; g = 1; b = -(nm - 510) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; b = 0; }
    else if (nm < 645) { r = 1; g = -(nm - 645) / 65; b = 0; }
    else if (nm <= 750) { r = 1; g = 0; b = 0; }
    else { r = 0.55; g = 0.08; b = 0.08; }
    let factor = 1;
    if (nm < 380) factor = 0.65;
    else if (nm < 420) factor = 0.4 + 0.6 * (nm - 380) / 40;
    else if (nm > 700 && nm <= 750) factor = 0.4 + 0.6 * (750 - nm) / 50;
    else if (nm > 750) factor = 0.55;
    const to255 = (v) => Math.round(255 * Math.pow(Math.max(0, v * factor), 0.8));
    return `rgb(${to255(r)},${to255(g)},${to255(b)})`;
  }

  // ========== CÔNG CỤ VẼ HÌNH ẢNH THỰC TẾ (LAB APPARATUS) ==========
  function drawRealisticCar(ctx, cx, groundY, bodyColor = '#2563eb') {
    ctx.save();
    // Contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(cx, groundY - 1, 27, 4, 0, 0, Math.PI * 2); ctx.fill();
    // Lower chassis gradient
    const g = ctx.createLinearGradient(cx - 24, groundY - 24, cx - 24, groundY - 6);
    g.addColorStop(0, bodyColor);
    g.addColorStop(1, '#1e3a8a');
    drawRoundRect(ctx, cx - 24, groundY - 20, 48, 13, 5);
    ctx.fillStyle = g; ctx.fill();
    // Cabin / roof
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(cx - 16, groundY - 19);
    ctx.lineTo(cx - 10, groundY - 30);
    ctx.lineTo(cx + 9, groundY - 30);
    ctx.lineTo(cx + 16, groundY - 19);
    ctx.closePath(); ctx.fill();
    // Windows
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(cx - 12, groundY - 20);
    ctx.lineTo(cx - 8, groundY - 28);
    ctx.lineTo(cx + 7, groundY - 28);
    ctx.lineTo(cx + 12, groundY - 20);
    ctx.closePath(); ctx.fill();
    // Headlight & taillight
    ctx.fillStyle = '#fef08a'; ctx.fillRect(cx + 21, groundY - 16, 4, 4);
    ctx.fillStyle = '#f43f5e'; ctx.fillRect(cx - 25, groundY - 16, 3, 4);
    // Wheels with rims
    for (const wx of [cx - 13, cx + 13]) {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(wx, groundY - 6, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(wx, groundY - 6, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawMetallicBlock(ctx, x, y, w, h, label = '', color = '#0284c7') {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, color);
    g.addColorStop(1, '#0f172a');
    drawRoundRect(ctx, x, y, w, h, 5);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
    // Gloss highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 4, y + 3, w - 8, 4);
    if (label) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px -apple-system, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    }
    ctx.restore();
  }

  function drawBeaker(ctx, x, y, w, h, liquidFrac = 0.55, liquidColor = 'rgba(56,189,248,0.45)') {
    ctx.save();
    // Liquid inside
    if (liquidFrac > 0.02) {
      const lh = h * Math.min(1, liquidFrac);
      ctx.fillStyle = liquidColor;
      ctx.fillRect(x + 2, y + h - lh, w - 4, lh - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(x + 2, y + h - lh, w - 4, 3);
    }
    // Glass body
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 4, y); ctx.lineTo(x, y + 6); ctx.lineTo(x, y + h);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + 6); ctx.lineTo(x + w + 4, y);
    ctx.stroke();
    // Measurement ticks
    ctx.strokeStyle = 'rgba(100,116,139,0.5)'; ctx.lineWidth = 1;
    for (let i = 1; i <= 5; i++) {
      const ty = y + h - (i / 6) * h;
      ctx.beginPath(); ctx.moveTo(x + 4, ty); ctx.lineTo(x + (i % 2 === 0 ? 16 : 10), ty); ctx.stroke();
    }
    // Glass reflection strip
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 8, y + 10, 6, h - 18);
    ctx.restore();
  }

  function drawSpringCoil3D(ctx, x, y1, y2, coils = 12, width = 18) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x, y1);
    for (let i = 1; i < coils; i++) {
      const py = y1 + (i / coils) * (y2 - y1);
      ctx.lineTo(x + (i % 2 === 0 ? -width : width), py);
    }
    ctx.lineTo(x, y2); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawAirplane(ctx, x, y, tangentAng, propellerPhase = 0, color = '#2563eb') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tangentAng);
    // Soft shadow
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.beginPath(); ctx.ellipse(-2, 12, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Wings
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.moveTo(4, 0); ctx.lineTo(-4, -22); ctx.lineTo(-10, -22); ctx.lineTo(-4, 0);
    ctx.lineTo(-10, 22); ctx.lineTo(-4, 22); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.8; ctx.stroke();
    // Tail stabilizers
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.lineTo(-20, -10); ctx.lineTo(-23, -10); ctx.lineTo(-19, 0);
    ctx.lineTo(-23, 10); ctx.lineTo(-20, 10); ctx.closePath();
    ctx.fill();
    // Fuselage
    const g = ctx.createLinearGradient(-22, -6, 22, 6);
    g.addColorStop(0, '#f8fafc'); g.addColorStop(0.6, color); g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    // Cockpit canopy
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.ellipse(6, 0, 7, 3.8, 0, 0, Math.PI * 2); ctx.fill();
    // Spinning propeller blur
    const pw = 8 + Math.sin(propellerPhase * 40) * 5;
    ctx.strokeStyle = 'rgba(15,23,42,0.75)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(23, -pw); ctx.lineTo(23, pw); ctx.stroke();
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(23, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCannon(ctx, x, y, angleRad) {
    ctx.save();
    ctx.translate(x, y);
    // Ground shadow
    ctx.fillStyle = 'rgba(15,23,42,0.18)';
    ctx.beginPath(); ctx.ellipse(0, 15, 24, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    // Wooden trail carriage
    ctx.fillStyle = '#78350f';
    drawRoundRect(ctx, -22, 0, 40, 11, 4); ctx.fill();
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.2; ctx.stroke();
    // Tapered metallic cannon barrel
    ctx.save();
    ctx.rotate(-angleRad);
    const g = ctx.createLinearGradient(0, -12, 0, 12);
    g.addColorStop(0, '#94a3b8'); g.addColorStop(0.4, '#334155'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-12, -10); ctx.lineTo(34, -6.5); ctx.lineTo(34, 6.5); ctx.lineTo(-12, 10); ctx.closePath();
    ctx.fill();
    // Breech knob
    ctx.beginPath(); ctx.arc(-14, 0, 5.5, 0, Math.PI * 2); ctx.fill();
    // Brass reinforcement bands
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-3, -9.8, 3.5, 19.6);
    ctx.fillRect(14, -8.2, 3.2, 16.4);
    ctx.fillRect(31, -7.8, 4.5, 15.6);
    ctx.restore();
    // Spoked wooden wheel
    ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(-2, 6, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(-2, 6); ctx.lineTo(-2 + Math.cos(a) * 8.5, 6 + Math.sin(a) * 8.5); ctx.stroke();
    }
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(-2, 6, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCompassNeedle(ctx, x, y, angleRad, len = 13) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad);
    // North (red) half
    ctx.fillStyle = '#e11d48';
    ctx.beginPath(); ctx.moveTo(len, 0); ctx.lineTo(0, -3.5); ctx.lineTo(0, 3.5); ctx.closePath(); ctx.fill();
    // South (slate/blue) half
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, -3.5); ctx.lineTo(0, 3.5); ctx.closePath(); ctx.fill();
    // Pivot pin
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBarMagnet3D(ctx, x, y, w, h) {
    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(15,23,42,0.18)';
    drawRoundRect(ctx, x - w/2 + 3, y - h/2 + 4, w, h, 5); ctx.fill();
    // North (Red)
    const gN = ctx.createLinearGradient(x, y - h/2, x, y + h/2);
    gN.addColorStop(0, '#f43f5e'); gN.addColorStop(1, '#9f1239');
    ctx.fillStyle = gN; ctx.fillRect(x, y - h/2, w/2, h);
    // South (Blue)
    const gS = ctx.createLinearGradient(x, y - h/2, x, y + h/2);
    gS.addColorStop(0, '#3b82f6'); gS.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = gS; ctx.fillRect(x - w/2, y - h/2, w/2, h);
    // Gloss stripe
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(x - w/2 + 3, y - h/2 + 3, w - 6, 5);
    ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(x - w/2, y - h/2, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('N', x + w/4, y + 1);
    ctx.fillText('S', x - w/4, y + 1);
    ctx.restore();
  }

  function drawApple(ctx, x, y, r = 13) {
    ctx.save();
    ctx.translate(x, y);
    // Stem
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -r * 0.72); ctx.quadraticCurveTo(2, -r * 1.25, 4, -r * 1.28); ctx.stroke();
    // Green leaf
    ctx.fillStyle = '#16a34a';
    ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.98, r * 0.46, r * 0.22, -0.45, 0, Math.PI * 2); ctx.fill();
    // Apple body (two plump lobes)
    const g = ctx.createRadialGradient(-r * 0.28, -r * 0.22, r * 0.12, 0, 0, r * 1.15);
    g.addColorStop(0, '#fb7185'); g.addColorStop(0.55, '#dc2626'); g.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.04, r * 0.72, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.04, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, r * 0.12, r * 0.85, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    // Gloss highlight
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.28, r * 0.2, r * 0.36, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawParachute(ctx, x, y, width = 56) {
    ctx.save();
    ctx.translate(x, y);
    const r = width / 2;
    // Cords down to payload
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.2;
    for (const sx of [-r * 0.85, -r * 0.35, r * 0.35, r * 0.85]) {
      ctx.beginPath(); ctx.moveTo(sx, -12); ctx.lineTo(0, 14); ctx.stroke();
    }
    // Striped dome canopy
    ctx.fillStyle = '#e11d48';
    ctx.beginPath(); ctx.arc(0, -12, r, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.ellipse(0, -12, r * 0.42, r, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9f1239'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, -12, r, Math.PI, 0); ctx.stroke();
    // Payload crate
    ctx.fillStyle = '#d97706';
    drawRoundRect(ctx, -8, 12, 16, 14, 3); ctx.fill();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }

  function drawBrassWeight(ctx, x, y, size = 34, label = '') {
    ctx.save();
    // Hook ring at top
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y - 4, 5, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();
    // Trapezoidal brass body
    const g = ctx.createLinearGradient(x - size / 2, y, x + size / 2, y);
    g.addColorStop(0, '#92400e'); g.addColorStop(0.32, '#fcd34d'); g.addColorStop(0.68, '#d97706'); g.addColorStop(1, '#78350f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.36, y);
    ctx.lineTo(x + size * 0.36, y);
    ctx.lineTo(x + size * 0.48, y + size);
    ctx.lineTo(x - size * 0.48, y + size);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.2; ctx.stroke();
    if (label) {
      ctx.fillStyle = '#451a03'; ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + size * 0.56);
    }
    ctx.restore();
  }

  function drawSatelliteIcon(ctx, x, y, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Solar panels
    ctx.fillStyle = '#2563eb'; ctx.fillRect(-20, -4, 13, 8); ctx.fillRect(7, -4, 13, 8);
    ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 0.8;
    ctx.strokeRect(-20, -4, 13, 8); ctx.strokeRect(7, -4, 13, 8);
    // Gold foil body
    ctx.fillStyle = '#f59e0b'; drawRoundRect(ctx, -6, -6, 12, 12, 2); ctx.fill();
    // Dish antenna
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(0, 8, 4, 0, Math.PI, true); ctx.fill();
    ctx.restore();
  }

