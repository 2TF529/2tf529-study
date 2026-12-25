/* PhysicsSpace — Crisp DPR-scaled HTML5 Canvas illustrations for all 12 Classic Problem showcase cards
 * Adapts automatically to Light / Dark theme from Settings (body.dark / data-theme).
 */
(() => {
  'use strict';

  const W = 290;
  const H = 163;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function arrow(ctx, x1, y1, x2, y2, color, lw = 2, head = 6) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
    ctx.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSubLabel(ctx, main, sub, x, y, color, size = 11, align = 'left') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 ${size}px "Be Vietnam Pro", system-ui, sans-serif`;
    const mw = ctx.measureText(main).width;
    ctx.font = `700 ${Math.round(size * 0.72)}px "Be Vietnam Pro", system-ui, sans-serif`;
    const sw = sub ? ctx.measureText(sub).width : 0;
    const total = mw + sw;
    let sx = x;
    if (align === 'center') sx = x - total / 2;
    else if (align === 'right') sx = x - total;
    ctx.font = `700 ${size}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.fillText(main, sx, y);
    if (sub) {
      ctx.font = `700 ${Math.round(size * 0.72)}px "Be Vietnam Pro", system-ui, sans-serif`;
      ctx.fillText(sub, sx + mw + 0.5, y + 3);
    }
    ctx.restore();
  }

  function bgGrid(ctx, dark, step = 22) {
    ctx.save();
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.055)' : 'rgba(15,23,42,0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = step; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = step; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    ctx.restore();
  }

  function bgRadial(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function paintBg(ctx, c0, c1, c2) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c0);
    g.addColorStop(0.55, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function fricSub() {
    const l = (document.documentElement.lang || 'vi').toLowerCase();
    return l.startsWith('vi') ? 'ms' : 'f';
  }
  function centSub() {
    const l = (document.documentElement.lang || 'vi').toLowerCase();
    return l.startsWith('vi') ? 'ht' : 'c';
  }

  const drawFns = {
    // 1. Thuyền thép nổi trên nước (Archimedes)
    ship_buoyancy(ctx, dark) {
      if (dark) paintBg(ctx, '#0b2545', '#134e7e', '#082032');
      else paintBg(ctx, '#e0f2fe', '#bae6fd', '#f0f9ff');
      bgRadial(ctx, 215, 28, 120, dark ? 'rgba(56,189,248,0.28)' : 'rgba(14,165,233,0.18)');
      bgGrid(ctx, dark, 24);

      const sun = ctx.createRadialGradient(225, 36, 2, 225, 36, 38);
      sun.addColorStop(0, dark ? 'rgba(253,224,71,0.55)' : 'rgba(245,158,11,0.45)');
      sun.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = sun;
      ctx.beginPath(); ctx.arc(225, 36, 38, 0, Math.PI * 2); ctx.fill();

      const waterY = 74;
      const wg = ctx.createLinearGradient(0, waterY, 0, H);
      if (dark) {
        wg.addColorStop(0, 'rgba(14,165,233,0.58)');
        wg.addColorStop(0.45, 'rgba(3,105,161,0.82)');
        wg.addColorStop(1, 'rgba(7,35,64,0.96)');
      } else {
        wg.addColorStop(0, 'rgba(56,189,248,0.55)');
        wg.addColorStop(0.5, 'rgba(14,165,233,0.72)');
        wg.addColorStop(1, 'rgba(2,132,199,0.84)');
      }
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= W; x += 12) ctx.lineTo(x, waterY + Math.sin(x * 0.06) * 2.5);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      ctx.save();
      ctx.translate(148, 66);
      [
        [-48, -26, 26, 13, '#f97316'],
        [-20, -26, 28, 13, '#10b981'],
        [10, -26, 25, 13, '#ef4444'],
        [-36, -39, 25, 12, '#3b82f6'],
        [-9, -39, 24, 12, '#eab308'],
      ].forEach(([cx, cy, cw, ch, col]) => {
        ctx.fillStyle = col;
        roundRect(ctx, cx, cy, cw, ch, 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.8; ctx.stroke();
      });
      ctx.fillStyle = dark ? '#e2e8f0' : '#f8fafc';
      roundRect(ctx, 40, -34, 22, 22, 2); ctx.fill();
      ctx.strokeStyle = dark ? 'transparent' : '#94a3b8'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(45, -29, 13, 5);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(46, -46, 10, 12);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(46, -46, 10, 4);
      ctx.beginPath();
      ctx.moveTo(-78, -12); ctx.lineTo(74, -12); ctx.lineTo(62, 16); ctx.lineTo(-64, 16); ctx.closePath();
      const hg = ctx.createLinearGradient(0, -12, 0, 16);
      hg.addColorStop(0, '#334155'); hg.addColorStop(0.5, '#1e293b'); hg.addColorStop(1, '#991b1b');
      ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = 'rgba(226,232,240,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = 'rgba(186,230,253,0.55)'; ctx.setLineDash([3, 2]);
      ctx.strokeRect(-42, -5, 62, 14); ctx.setLineDash([]);
      ctx.restore();

      ctx.strokeStyle = dark ? 'rgba(186,230,253,0.75)' : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 10) {
        const y = waterY + Math.sin(x * 0.06) * 2.5;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      arrow(ctx, 118, 99, 118, 57, dark ? '#34d399' : '#059669', 2.4, 7);
      drawSubLabel(ctx, 'F', 'A', 102, 95, dark ? '#6ee7b7' : '#ecfdf5', 11, 'right');
      arrow(ctx, 178, 32, 178, 76, dark ? '#fb7185' : '#e11d48', 2.4, 7);
      drawSubLabel(ctx, 'P', '', 186, 46, dark ? '#fda4af' : '#be123c', 11, 'left');

      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      [[84, 92, 2.2], [202, 95, 2.8], [148, 98, 1.9], [234, 88, 2.1]].forEach(([bx, by, br]) => {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      });
    },

    // 2. Thí nghiệm vương miện vàng (Archimedes)
    archimedes_crown(ctx, dark) {
      if (dark) paintBg(ctx, '#132a35', '#0f3d4c', '#1e293b');
      else paintBg(ctx, '#ecfeff', '#fef9c3', '#f0fdfa');
      bgRadial(ctx, 145, 50, 115, dark ? 'rgba(251,191,36,0.20)' : 'rgba(245,158,11,0.16)');
      bgGrid(ctx, dark, 22);

      const frameCol = dark ? '#475569' : '#64748b';
      const beamCol = dark ? '#cbd5e1' : '#334155';
      const glassStroke = dark ? 'rgba(226,232,240,0.65)' : 'rgba(15,23,42,0.45)';
      const lineCol = dark ? 'rgba(226,232,240,0.72)' : 'rgba(30,41,59,0.62)';

      ctx.fillStyle = frameCol;
      roundRect(ctx, 141, 18, 8, 90, 3); ctx.fill();
      roundRect(ctx, 115, 102, 60, 7, 3); ctx.fill();

      ctx.save();
      ctx.translate(145, 26); ctx.rotate(-0.08);
      ctx.strokeStyle = beamCol; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(78, 0); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const lx = 68, rx = 222;
      [[lx, 56], [rx, 50]].forEach(([bx, topY]) => {
        ctx.fillStyle = dark ? 'rgba(56,189,248,0.38)' : 'rgba(14,165,233,0.28)';
        ctx.fillRect(bx - 24, topY, 48, 98 - topY);
        ctx.strokeStyle = glassStroke; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - 24, 48); ctx.lineTo(bx - 24, 98); ctx.lineTo(bx + 24, 98); ctx.lineTo(bx + 24, 48);
        ctx.stroke();
      });

      ctx.strokeStyle = lineCol; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(lx, 32); ctx.lineTo(lx, 66); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, 20); ctx.lineTo(rx, 66); ctx.stroke();

      ctx.save();
      ctx.translate(lx, 78);
      ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-13, 6); ctx.lineTo(-15, -7); ctx.lineTo(-6, -1); ctx.lineTo(0, -11);
      ctx.lineTo(6, -1); ctx.lineTo(15, -7); ctx.lineTo(13, 6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, 1, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.2;
      roundRect(ctx, rx - 11, 66, 22, 18, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(rx - 8, 69, 6, 10);

      const faCol = dark ? '#34d399' : '#059669';
      const faTxt = dark ? '#6ee7b7' : '#047857';
      arrow(ctx, lx - 31, 86, lx - 31, 56, faCol, 2, 6);
      drawSubLabel(ctx, 'F', 'A1', lx - 35, 62, faTxt, 10, 'right');
      arrow(ctx, rx + 31, 86, rx + 31, 62, faCol, 2, 6);
      drawSubLabel(ctx, 'F', 'A2', rx + 36, 67, faTxt, 10, 'left');
    },

    // 3. Khinh khí cầu cất cánh (Khí lý tưởng)
    hot_air_balloon(ctx, dark) {
      if (dark) paintBg(ctx, '#1e3a5f', '#9a3412', '#431407');
      else paintBg(ctx, '#bae6fd', '#fed7aa', '#ffedd5');
      bgRadial(ctx, 145, 58, 120, dark ? 'rgba(253,186,116,0.30)' : 'rgba(251,146,60,0.22)');

      ctx.fillStyle = dark ? 'rgba(255,247,237,0.16)' : 'rgba(255,255,255,0.72)';
      [[42, 48, 22], [60, 44, 16], [238, 72, 20], [255, 68, 14]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });

      ctx.save();
      ctx.translate(148, 52);
      const env = ctx.createRadialGradient(-10, -10, 4, 0, 0, 40);
      env.addColorStop(0, '#fde047'); env.addColorStop(0.45, '#f97316'); env.addColorStop(1, '#b91c1c');
      ctx.fillStyle = env;
      ctx.beginPath();
      ctx.moveTo(0, -39);
      ctx.bezierCurveTo(36, -39, 40, -2, 12, 25);
      ctx.lineTo(-12, 25);
      ctx.bezierCurveTo(-40, -2, -36, -39, 0, -39);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,251,235,0.58)'; ctx.lineWidth = 2.2;
      [-14, 14].forEach(dx => {
        ctx.beginPath();
        ctx.moveTo(0, -39); ctx.quadraticCurveTo(dx * 1.9, -4, dx * 0.45, 25); ctx.stroke();
      });
      const fl = ctx.createRadialGradient(0, 29, 1, 0, 29, 12);
      fl.addColorStop(0, '#fef08a'); fl.addColorStop(0.6, '#fb923c'); fl.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(0, 29, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(254,243,199,0.78)' : '#78350f'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-9, 25); ctx.lineTo(-6, 40); ctx.moveTo(9, 25); ctx.lineTo(6, 40); ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1;
      roundRect(ctx, -9, 40, 18, 12, 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      arrow(ctx, 212, 82, 212, 34, dark ? '#34d399' : '#059669', 2.4, 7);
      drawSubLabel(ctx, 'F', 'A', 220, 48, dark ? '#a7f3d0' : '#047857', 11, 'left');
      drawSubLabel(ctx, 'T↑ → ρ↓', '', 56, 76, dark ? '#fef08a' : '#9a3412', 11, 'center');
    },

    // 4. Máy nén thủy lực nâng xe (Pascal)
    hydraulic_car(ctx, dark) {
      if (dark) paintBg(ctx, '#062c30', '#05595b', '#0f172a');
      else paintBg(ctx, '#ecfdf5', '#cffafe', '#f0f9ff');
      bgGrid(ctx, dark, 20);

      const fg = ctx.createLinearGradient(0, 62, 0, 114);
      fg.addColorStop(0, dark ? '#22d3ee' : '#38bdf8');
      fg.addColorStop(1, dark ? '#0284c7' : '#0369a1');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(64, 56); ctx.lineTo(86, 56); ctx.lineTo(86, 92); ctx.lineTo(160, 92);
      ctx.lineTo(160, 62); ctx.lineTo(234, 62); ctx.lineTo(234, 110); ctx.lineTo(64, 110);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.75)' : 'rgba(15,23,42,0.52)'; ctx.lineWidth = 2; ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      [[76, 84, 2], [112, 100, 2.2], [142, 102, 1.8], [186, 94, 2.3], [218, 98, 2]].forEach(([bx, by, br]) => {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      });

      ctx.fillStyle = dark ? '#94a3b8' : '#475569';
      roundRect(ctx, 62, 48, 26, 9, 2); ctx.fill();
      ctx.fillRect(73, 28, 4, 20);
      arrow(ctx, 75, 16, 75, 42, dark ? '#fbbf24' : '#d97706', 2.2, 6);
      drawSubLabel(ctx, 'F', '1', 57, 28, dark ? '#fde68a' : '#b45309', 11, 'right');
      drawSubLabel(ctx, 'S', '1', 75, 121, dark ? '#bae6fd' : '#0369a1', 10, 'center');

      ctx.fillStyle = dark ? '#cbd5e1' : '#64748b';
      roundRect(ctx, 158, 54, 78, 9, 2); ctx.fill();
      ctx.save();
      ctx.translate(197, 45);
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(-28, 4); ctx.lineTo(-26, -6); ctx.lineTo(-14, -14); ctx.lineTo(14, -14);
      ctx.lineTo(24, -5); ctx.lineTo(29, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(-12, -12); ctx.lineTo(11, -12); ctx.lineTo(18, -5); ctx.lineTo(-19, -5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(-16, 5, 5.5, 0, Math.PI * 2); ctx.arc(16, 5, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(-16, 5, 2.2, 0, Math.PI * 2); ctx.arc(16, 5, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      arrow(ctx, 250, 62, 250, 26, dark ? '#34d399' : '#059669', 2.4, 7);
      drawSubLabel(ctx, 'F', '2', 256, 40, dark ? '#6ee7b7' : '#047857', 11, 'left');
      drawSubLabel(ctx, 'S', '2', 197, 121, dark ? '#bae6fd' : '#0369a1', 10, 'center');
    },

    // 5. Máy Atwood (Hệ hai vật qua ròng rọc)
    atwood(ctx, dark) {
      if (dark) paintBg(ctx, '#1e1b4b', '#312e81', '#0f172a');
      else paintBg(ctx, '#eef2ff', '#e0e7ff', '#f8fafc');
      bgRadial(ctx, 145, 38, 120, dark ? 'rgba(129,140,248,0.28)' : 'rgba(99,102,241,0.16)');
      bgGrid(ctx, dark, 22);

      const rope = dark ? '#e2e8f0' : '#334155';
      ctx.fillStyle = dark ? '#64748b' : '#475569';
      ctx.fillRect(102, 8, 86, 6);
      ctx.strokeStyle = dark ? '#94a3b8' : '#64748b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(145, 14); ctx.lineTo(145, 30); ctx.stroke();

      ctx.fillStyle = dark ? '#334155' : '#cbd5e1';
      ctx.strokeStyle = dark ? '#cbd5e1' : '#334155'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(145, 32, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(145, 32, 4, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = rope; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(127, 32); ctx.lineTo(127, 74);
      ctx.moveTo(163, 32); ctx.lineTo(163, 54);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, 114, 74, 26, 22, 4); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.45)' : '#0284c7'; ctx.lineWidth = 1.2; ctx.stroke();
      drawSubLabel(ctx, 'm', '1', 127, 89, '#0f172a', 11, 'center');
      arrow(ctx, 98, 92, 98, 66, dark ? '#34d399' : '#059669', 2, 6);
      drawSubLabel(ctx, 'a', '', 88, 80, dark ? '#6ee7b7' : '#047857', 11, 'right');

      ctx.fillStyle = '#f97316';
      roundRect(ctx, 147, 54, 32, 28, 4); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.45)' : '#c2410c'; ctx.lineWidth = 1.2; ctx.stroke();
      drawSubLabel(ctx, 'm', '2', 163, 72, '#0f172a', 12, 'center');
      arrow(ctx, 194, 54, 194, 86, dark ? '#fb7185' : '#e11d48', 2, 6);
      drawSubLabel(ctx, 'P', '2', 202, 76, dark ? '#fda4af' : '#be123c', 11, 'left');

      arrow(ctx, 163, 54, 163, 38, dark ? '#fde047' : '#d97706', 1.8, 5);
      drawSubLabel(ctx, 'T', '', 176, 42, dark ? '#fde047' : '#b45309', 10, 'left');
    },

    // 6. Hai vật nối dây trên mặt phẳng nghiêng
    two_body_incline(ctx, dark) {
      if (dark) paintBg(ctx, '#1e293b', '#0f4c5c', '#0f172a');
      else paintBg(ctx, '#f0fdfa', '#e0f2fe', '#f8fafc');
      bgGrid(ctx, dark, 22);

      ctx.fillStyle = dark ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.32)';
      ctx.strokeStyle = dark ? '#94a3b8' : '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(46, 106); ctx.lineTo(192, 106); ctx.lineTo(192, 34); ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = dark ? '#334155' : '#cbd5e1';
      ctx.strokeStyle = dark ? '#e2e8f0' : '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(194, 30, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = dark ? '#fbbf24' : '#d97706'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(46, 106, 26, -0.46, 0); ctx.stroke();
      ctx.fillStyle = dark ? '#fde68a' : '#b45309';
      ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText('α', 76, 100);

      ctx.save();
      ctx.translate(120, 62); ctx.rotate(-Math.atan2(72, 146));
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, -16, -16, 32, 22, 3); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.4)' : '#0284c7'; ctx.lineWidth = 1; ctx.stroke();
      drawSubLabel(ctx, 'm', '1', 0, -1, '#0f172a', 11, 'center');
      ctx.restore();

      ctx.strokeStyle = dark ? '#f8fafc' : '#334155'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(132, 54); ctx.lineTo(189, 24); ctx.moveTo(204, 30); ctx.lineTo(204, 62); ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      roundRect(ctx, 191, 62, 26, 24, 3); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.4)' : '#b45309'; ctx.lineWidth = 1; ctx.stroke();
      drawSubLabel(ctx, 'm', '2', 204, 78, '#0f172a', 11, 'center');

      arrow(ctx, 142, 49, 166, 37, dark ? '#fde047' : '#d97706', 1.8, 5);
      drawSubLabel(ctx, 'T', '', 154, 35, dark ? '#fde047' : '#b45309', 10, 'center');
      arrow(ctx, 204, 86, 204, 108, dark ? '#fb7185' : '#e11d48', 2, 5);
      drawSubLabel(ctx, 'P', '2', 213, 102, dark ? '#fda4af' : '#be123c', 10, 'left');
    },

    // 7. Xe qua khúc cua nghiêng (Chuyển động tròn)
    banked_turn(ctx, dark) {
      if (dark) paintBg(ctx, '#0f172a', '#1e3a8a', '#0c4a6e');
      else paintBg(ctx, '#eff6ff', '#dbeafe', '#f0f9ff');
      bgRadial(ctx, 180, 32, 130, dark ? 'rgba(56,189,248,0.22)' : 'rgba(59,130,246,0.14)');

      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.45)' : 'rgba(71,85,105,0.45)';
      ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(32, 98); ctx.lineTo(252, 98); ctx.stroke(); ctx.setLineDash([]);

      ctx.fillStyle = dark ? '#334155' : '#cbd5e1';
      ctx.beginPath(); ctx.moveTo(42, 98); ctx.lineTo(242, 98); ctx.lineTo(242, 34); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = dark ? '#94a3b8' : '#475569'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(42, 98); ctx.lineTo(242, 34); ctx.stroke();

      ctx.strokeStyle = dark ? '#fbbf24' : '#d97706'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(42, 98, 28, -0.31, 0); ctx.stroke();
      ctx.fillStyle = dark ? '#fde68a' : '#b45309';
      ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText('β', 75, 93);

      ctx.save();
      ctx.translate(150, 58); ctx.rotate(-Math.atan2(64, 200));
      ctx.fillStyle = '#10b981'; roundRect(ctx, -22, -16, 44, 18, 5); ctx.fill();
      ctx.fillStyle = '#d1fae5'; roundRect(ctx, -14, -24, 28, 12, 4); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(-13, 3, 5, 0, Math.PI * 2); ctx.arc(13, 3, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      arrow(ctx, 148, 52, 134, 14, dark ? '#38bdf8' : '#0284c7', 2.2, 6);
      drawSubLabel(ctx, 'N', '', 124, 24, dark ? '#7dd3fc' : '#0369a1', 11, 'right');
      arrow(ctx, 148, 52, 148, 94, dark ? '#fb7185' : '#e11d48', 2.2, 6);
      drawSubLabel(ctx, 'P', '', 156, 90, dark ? '#fda4af' : '#be123c', 11, 'left');
      arrow(ctx, 148, 52, 90, 52, dark ? '#fbbf24' : '#d97706', 2.2, 6);
      drawSubLabel(ctx, 'F', centSub(), 85, 48, dark ? '#fde68a' : '#b45309', 10.5, 'right');
    },

    // 8. Con lắc đơn ở các hành tinh
    pendulum_grav(ctx, dark) {
      if (dark) paintBg(ctx, '#090d24', '#1e1b4b', '#311b4f');
      else paintBg(ctx, '#ede9fe', '#e0e7ff', '#f5f3ff');

      ctx.fillStyle = dark ? 'rgba(255,255,255,0.75)' : 'rgba(99,102,241,0.45)';
      [[24, 20, 1.2], [58, 34, 1], [102, 16, 1.4], [218, 22, 1.1], [260, 44, 1.5], [242, 86, 1], [44, 78, 1.2]].forEach(([sx, sy, sr]) => {
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      });

      const mars = ctx.createRadialGradient(228, 42, 4, 232, 48, 22);
      mars.addColorStop(0, '#fdba74'); mars.addColorStop(0.6, '#ea580c'); mars.addColorStop(1, '#7c2d12');
      ctx.fillStyle = mars; ctx.beginPath(); ctx.arc(232, 48, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(253,230,138,0.45)' : 'rgba(217,119,6,0.45)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(232, 48, 30, 6, -0.25, 0.1, Math.PI - 0.1); ctx.stroke();

      ctx.fillStyle = dark ? '#94a3b8' : '#475569';
      ctx.fillRect(92, 10, 76, 5);

      ctx.strokeStyle = dark ? 'rgba(125,211,252,0.45)' : 'rgba(37,99,235,0.38)';
      ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(130, 15, 76, 1.12, 2.02); ctx.stroke(); ctx.setLineDash([]);

      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.32)' : 'rgba(51,65,85,0.28)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(130, 15); ctx.lineTo(100, 84); ctx.stroke();
      ctx.fillStyle = dark ? 'rgba(56,189,248,0.35)' : 'rgba(14,165,233,0.30)';
      ctx.beginPath(); ctx.arc(100, 84, 9, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = dark ? '#e2e8f0' : '#334155'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(130, 15); ctx.lineTo(164, 82); ctx.stroke();
      const bob = ctx.createRadialGradient(161, 79, 2, 164, 82, 11);
      bob.addColorStop(0, '#fef08a'); bob.addColorStop(0.55, '#38bdf8'); bob.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = bob; ctx.beginPath(); ctx.arc(164, 82, 10.5, 0, Math.PI * 2); ctx.fill();

      drawSubLabel(ctx, 'L', '', 154, 52, dark ? '#e2e8f0' : '#1e293b', 10.5, 'left');
      drawSubLabel(ctx, 'g', '', 164, 104, dark ? '#fde047' : '#b45309', 10.5, 'center');
      drawSubLabel(ctx, 'T = 2π√(L/g)', '', 58, 54, dark ? '#bae6fd' : '#1e3a8a', 10, 'center');
    },

    // 9. Chu trình Carnot (4 giai đoạn)
    carnot(ctx, dark) {
      if (dark) paintBg(ctx, '#3b0764', '#7f1d1d', '#0f172a');
      else paintBg(ctx, '#fff1f2', '#fef2f2', '#eff6ff');
      bgGrid(ctx, dark, 22);

      const axCol = dark ? '#e2e8f0' : '#334155';
      arrow(ctx, 56, 100, 56, 16, axCol, 1.6, 5);
      arrow(ctx, 56, 100, 240, 100, axCol, 1.6, 5);
      drawSubLabel(ctx, 'p', '', 46, 24, axCol, 11, 'right');
      drawSubLabel(ctx, 'V', '', 244, 103, axCol, 11, 'left');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(86, 26);
      ctx.quadraticCurveTo(126, 46, 164, 48);
      ctx.quadraticCurveTo(186, 68, 212, 82);
      ctx.quadraticCurveTo(156, 84, 114, 72);
      ctx.quadraticCurveTo(96, 52, 86, 26);
      ctx.closePath();
      const cg = ctx.createLinearGradient(86, 26, 212, 82);
      cg.addColorStop(0, dark ? 'rgba(251,113,133,0.48)' : 'rgba(244,63,94,0.28)');
      cg.addColorStop(1, dark ? 'rgba(56,189,248,0.34)' : 'rgba(14,165,233,0.22)');
      ctx.fillStyle = cg; ctx.fill();

      ctx.lineWidth = 2.6;
      ctx.strokeStyle = dark ? '#fb7185' : '#e11d48';
      ctx.beginPath(); ctx.moveTo(86, 26); ctx.quadraticCurveTo(126, 46, 164, 48); ctx.stroke();
      ctx.strokeStyle = dark ? '#fbbf24' : '#d97706';
      ctx.beginPath(); ctx.moveTo(164, 48); ctx.quadraticCurveTo(186, 68, 212, 82); ctx.stroke();
      ctx.strokeStyle = dark ? '#38bdf8' : '#0284c7';
      ctx.beginPath(); ctx.moveTo(212, 82); ctx.quadraticCurveTo(156, 84, 114, 72); ctx.stroke();
      ctx.strokeStyle = dark ? '#a78bfa' : '#7c3aed';
      ctx.beginPath(); ctx.moveTo(114, 72); ctx.quadraticCurveTo(96, 52, 86, 26); ctx.stroke();

      [[86, 26, '1'], [164, 48, '2'], [212, 82, '3'], [114, 72, '4']].forEach(([px, py, lbl]) => {
        ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
        ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.fillText(lbl, px + (lbl === '1' || lbl === '4' ? -11 : 6), py + (lbl === '3' || lbl === '4' ? 11 : -5));
      });
      ctx.restore();

      drawSubLabel(ctx, 'T', '1', 128, 30, dark ? '#fda4af' : '#be123c', 11, 'center');
      drawSubLabel(ctx, 'T', '2', 160, 93, dark ? '#7dd3fc' : '#0369a1', 11, 'center');
      drawSubLabel(ctx, 'A', '', 144, 66, dark ? '#fef08a' : '#9a3412', 12, 'center');
    },

    // 10. Thanh trên hai con lăn quay ngược chiều
    bar_rollers(ctx, dark) {
      if (dark) paintBg(ctx, '#1e293b', '#3f3f46', '#18181b');
      else paintBg(ctx, '#fefce8', '#f1f5f9', '#fffbeb');
      bgRadial(ctx, 145, 58, 120, dark ? 'rgba(251,191,36,0.18)' : 'rgba(245,158,11,0.14)');
      bgGrid(ctx, dark, 22);

      [[94, 74, 1], [196, 74, -1]].forEach(([rx, ry, dir]) => {
        const rg = ctx.createRadialGradient(rx - 5, ry - 5, 2, rx, ry, 20);
        rg.addColorStop(0, dark ? '#94a3b8' : '#e2e8f0');
        rg.addColorStop(1, dark ? '#1e293b' : '#64748b');
        ctx.fillStyle = rg;
        ctx.strokeStyle = dark ? '#fbbf24' : '#d97706'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(rx, ry, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(rx, ry, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = dark ? '#fde68a' : '#fef3c7'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (dir > 0) ctx.arc(rx, ry, 12, -Math.PI * 0.8, Math.PI * 0.1);
        else ctx.arc(rx, ry, 12, Math.PI * 0.9, Math.PI * 1.8);
        ctx.stroke();
      });

      const bgBar = ctx.createLinearGradient(0, 44, 0, 56);
      bgBar.addColorStop(0, '#fbbf24'); bgBar.addColorStop(1, '#b45309');
      ctx.fillStyle = bgBar; roundRect(ctx, 48, 43, 194, 11, 4); ctx.fill();
      ctx.strokeStyle = dark ? '#fef3c7' : '#92400e'; ctx.lineWidth = 1; ctx.stroke();

      ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(164, 48.5, 3.5, 0, Math.PI * 2); ctx.fill();

      arrow(ctx, 164, 30, 126, 30, dark ? '#34d399' : '#059669', 2.2, 6);
      drawSubLabel(ctx, 'F', fricSub(), 145, 24, dark ? '#6ee7b7' : '#047857', 10.5, 'center');
      drawSubLabel(ctx, 'ω', '', 94, 106, dark ? '#fde68a' : '#b45309', 11, 'center');
      drawSubLabel(ctx, '−ω', '', 196, 106, dark ? '#fde68a' : '#b45309', 11, 'center');
    },

    // 11. Hệ đĩa quay – Vật m1 & Chú khỉ m2
    disk_monkey(ctx, dark) {
      if (dark) paintBg(ctx, '#0f172a', '#1e3a5f', '#064e3b');
      else paintBg(ctx, '#ecfdf5', '#e0f2fe', '#f0fdf4');
      bgRadial(ctx, 126, 56, 115, dark ? 'rgba(52,211,153,0.22)' : 'rgba(16,185,129,0.16)');
      bgGrid(ctx, dark, 22);

      const cx = 124, cy = 48, R = 32;
      const dg = ctx.createRadialGradient(cx - 7, cy - 7, 4, cx, cy, R);
      dg.addColorStop(0, dark ? '#475569' : '#e2e8f0');
      dg.addColorStop(1, dark ? '#1e293b' : '#94a3b8');
      ctx.fillStyle = dg;
      ctx.strokeStyle = dark ? '#6ee7b7' : '#059669'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.25)' : 'rgba(15,23,42,0.18)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) {
        const ang = i * Math.PI / 2 + 0.35;
        ctx.beginPath();
        ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.stroke();
      }
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();

      // Rotation arc + arrowhead + ω label positioned cleanly beside disk
      ctx.strokeStyle = dark ? '#6ee7b7' : '#047857';
      ctx.lineWidth = 1.5;
      const aR = R + 7;
      ctx.beginPath(); ctx.arc(cx, cy, aR, -0.45, 0.55); ctx.stroke();
      const ax = cx + Math.cos(0.55) * aR;
      const ay = cy + Math.sin(0.55) * aR;
      ctx.fillStyle = dark ? '#6ee7b7' : '#047857';
      ctx.beginPath();
      ctx.moveTo(ax, ay + 3.5);
      ctx.lineTo(ax - 3.8, ay - 2.2);
      ctx.lineTo(ax + 2.8, ay - 1.2);
      ctx.closePath();
      ctx.fill();
      drawSubLabel(ctx, 'ω', '', cx + R + 12, cy + 4, dark ? '#6ee7b7' : '#047857', 11, 'left');

      // Mass m1 on rotating disk
      ctx.strokeStyle = dark ? '#e2e8f0' : '#334155'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 23, cy + 16); ctx.stroke();
      ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(cx - 23, cy + 16, 6.8, 0, Math.PI * 2); ctx.fill();
      drawSubLabel(ctx, 'm', '1', cx - 35, cy + 19, dark ? '#7dd3fc' : '#0369a1', 10.5, 'right');

      // Small fixed guide pulley + tangent rope to monkey
      const ropeY = cy - R;
      const pR = 6.5;
      const px = 202 - pR;
      const py = ropeY + pR;
      ctx.strokeStyle = dark ? '#fde68a' : '#b45309'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, ropeY);
      ctx.lineTo(px, ropeY);
      ctx.arc(px, py, pR, -Math.PI / 2, 0);
      ctx.lineTo(202, 54);
      ctx.stroke();

      // Pulley wheel & axle
      ctx.fillStyle = dark ? '#334155' : '#cbd5e1';
      ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(px, py, pR - 1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark ? '#fde68a' : '#b45309';
      ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();

      // Monkey hanging cleanly from the rope
      const mx = 202, my = 66;
      ctx.save();
      ctx.translate(mx, my);
      // Small hand gripping rope above head
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(0, -14); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(0, -14, 2.4, 0, Math.PI * 2); ctx.fill();

      // Outer ears (separate paths)
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.arc(-9.5, -3, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9.5, -3, 3.8, 0, Math.PI * 2); ctx.fill();
      // Inner ears
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(-9.5, -3, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9.5, -3, 2, 0, Math.PI * 2); ctx.fill();

      // Head
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.arc(0, 0, 9.2, 0, Math.PI * 2); ctx.fill();

      // Face mask (heart-ish brow + rounded muzzle)
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(-3, -1.8, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(3, -1.8, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 3, 6.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();

      // Eyes (separate paths)
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-2.6, -1.6, 1.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(2.6, -1.6, 1.25, 0, Math.PI * 2); ctx.fill();

      // Smile
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 2.2, 2.6, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.restore();

      drawSubLabel(ctx, 'm', '2', mx + 16, my + 4, dark ? '#fde68a' : '#92400e', 10.5, 'left');
      drawSubLabel(ctx, 'T', '2', mx - 9, 41, dark ? '#fde047' : '#b45309', 10, 'right');
    },

    // 12. Dao động con lật đật (Roly-Poly)
    roly_poly(ctx, dark) {
      if (dark) paintBg(ctx, '#1e1b4b', '#4c1d95', '#1e293b');
      else paintBg(ctx, '#fdf2f8', '#f3e8ff', '#fff1f2');
      bgRadial(ctx, 145, 70, 110, dark ? 'rgba(244,114,182,0.22)' : 'rgba(236,72,153,0.14)');

      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.6)' : 'rgba(51,65,85,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(42, 96); ctx.lineTo(248, 96); ctx.stroke();

      ctx.save();
      ctx.translate(145, 96); ctx.rotate(0.28); ctx.translate(0, -28);

      const lg = ctx.createRadialGradient(-8, -6, 3, 0, 0, 30);
      lg.addColorStop(0, '#fb7185'); lg.addColorStop(1, '#9f1239');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();

      ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.arc(0, -34, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(-4.5, -36, 1.8, 0, Math.PI * 2); ctx.arc(4.5, -36, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#be123c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, -32, 4, 0.2, Math.PI - 0.2); ctx.stroke();

      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, 12, 4, 0, Math.PI * 2); ctx.fill();
      drawSubLabel(ctx, 'O', '', -10, -2, '#bae6fd', 9.5, 'right');
      drawSubLabel(ctx, 'G', '', -10, 15, '#fde047', 10, 'right');
      ctx.restore();

      ctx.strokeStyle = dark ? 'rgba(253,230,138,0.6)' : 'rgba(180,83,9,0.5)';
      ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(145, 96); ctx.lineTo(145, 22); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = dark ? '#f472b6' : '#db2777'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(145, 96, 52, -Math.PI / 2, -Math.PI / 2 + 0.28); ctx.stroke();
      ctx.fillStyle = dark ? '#fbcfe8' : '#9d174d';
      ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText('θ', 152, 38);
      drawSubLabel(ctx, 'mg', '', 194, 78, dark ? '#fda4af' : '#be123c', 10.5, 'left');
      arrow(ctx, 185, 62, 185, 88, dark ? '#fb7185' : '#e11d48', 1.8, 5);
    },

    // 13. Con lắc vật lý — Miếng bìa hình vuông (treo tại đỉnh A)
    physical_pendulum(ctx, dark) {
      if (dark) paintBg(ctx, '#064e3b', '#0f172a', '#0c4a6e');
      else paintBg(ctx, '#ecfdf5', '#f0f9ff', '#e0f2fe');
      bgRadial(ctx, 155, 58, 120, dark ? 'rgba(16,185,129,0.22)' : 'rgba(16,185,129,0.16)');

      const px = 152, py = 20, diag = 68, hDiag = diag / 2;
      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.65)' : 'rgba(51,65,85,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(86, py); ctx.lineTo(222, py); ctx.stroke();

      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.32)' : 'rgba(51,65,85,0.28)';
      ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, 114); ctx.stroke();
      ctx.setLineDash([]);

      const alpha = 0.28;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-alpha);
      ctx.fillStyle = dark ? 'rgba(16,185,129,0.28)' : 'rgba(16,185,129,0.22)';
      ctx.strokeStyle = dark ? '#34d399' : '#059669';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(hDiag, hDiag); ctx.lineTo(0, diag); ctx.lineTo(-hDiag, hDiag); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark ? 'rgba(110,231,183,0.5)' : 'rgba(5,150,105,0.45)';
      ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, diag); ctx.moveTo(-hDiag, hDiag); ctx.lineTo(hDiag, hDiag); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, hDiag, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const ox = px + hDiag * Math.sin(alpha);
      const oy = py + hDiag * Math.cos(alpha);
      arrow(ctx, ox, oy, ox, oy + 32, '#ef4444', 1.8, 5);
      drawSubLabel(ctx, 'P', '', ox + 8, oy + 30, dark ? '#fca5a5' : '#b91c1c', 10, 'left');
      ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
      drawSubLabel(ctx, 'A', '', px, py - 6, dark ? '#f8fafc' : '#0f172a', 9.5, 'center');
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, 24, Math.PI / 2 - alpha, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = dark ? '#fde68a' : '#b45309';
      ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText('α', px + 8, py + 32);
    }
  };

  function drawCard(card, dark) {
    const id = card?.dataset.simId;
    const fn = drawFns[id];
    if (!fn) return;
    let canvas = card.querySelector('canvas.classic-card-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'classic-card-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      card.insertBefore(canvas, card.firstChild);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const tw = Math.round(W * dpr);
    const th = Math.round(H * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    fn(ctx, dark);
  }

  function renderAll() {
    const dark = document.body.classList.contains('dark');
    document.querySelectorAll('.classic-card[data-sim-id]').forEach(card => drawCard(card, dark));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderAll, { once: true });
  } else {
    renderAll();
  }

  // Re-render crisply when switching light/dark theme in Settings
  new MutationObserver(() => renderAll()).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  // Re-render labels when switching language (e.g. Fms <-> Ff, Fht <-> Fc)
  new MutationObserver(() => renderAll()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // Ensure cloned marquee cards also get drawn right away
  const track = document.getElementById('classicTrack');
  if (track) {
    new MutationObserver(() => renderAll()).observe(track, { childList: true });
  }

  window.addEventListener('resize', renderAll, { passive: true });
})();
