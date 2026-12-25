/* =====================================================================
   AC Generator 3D Renderer — Magnet Poles, Field Lines, Bulb & Graphs
   Module: frontend/js/sims/ac_gen_renderer/ac_gen_scene.js
   Classic-script safe. Attaches window.ACGenScene.
   ===================================================================== */
(function (global) {
  'use strict';

  const M = () => global.ACGenMath;

  function drawMagnetFieldAndPoles(ctx, cx, cy, leftW, depth, col, light) {
    const { drawVectorArrow } = M();
    const poleOff = Math.min(114, leftW * 0.30);
    const poleW = 34;
    const poleH = depth * 2 + 54;
    const d3x = 22;
    const d3y = -18;
    const halfDx = d3x * 0.5;
    const halfDy = d3y * 0.5;
    const nx0 = cx - poleOff - poleW - halfDx;
    const ny0 = cy - poleH / 2 - halfDy;
    const sx0 = cx + poleOff - halfDx;
    const sy0 = cy - poleH / 2 - halfDy;
    const xInN = nx0 + poleW;
    const xInS = sx0;

    // Translucent cyan uniform B-field back face
    ctx.save();
    ctx.fillStyle = light ? 'rgba(14,165,233,0.045)' : 'rgba(56,189,248,0.055)';
    ctx.beginPath();
    ctx.moveTo(xInN + d3x, ny0 + d3y);
    ctx.lineTo(xInS + d3x, sy0 + d3y);
    ctx.lineTo(xInS + d3x, sy0 + poleH + d3y);
    ctx.lineTo(xInN + d3x, ny0 + poleH + d3y);
    ctx.closePath();
    ctx.fill();

    // Dashed field volume bounds
    ctx.strokeStyle = light ? 'rgba(2,132,199,0.22)' : 'rgba(56,189,248,0.24)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(xInN + d3x, ny0 + d3y);
    ctx.lineTo(xInS + d3x, sy0 + d3y);
    ctx.moveTo(xInN, ny0);
    ctx.lineTo(xInS, sy0);
    ctx.moveTo(xInN, ny0 + poleH);
    ctx.lineTo(xInS, sy0 + poleH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Depth-layered uniform B field lines
    const bLayers = [
      { t: 0.85, alpha: light ? 0.22 : 0.24, lw: 1.1 },
      { t: 0.50, alpha: light ? 0.36 : 0.38, lw: 1.35 },
      { t: 0.15, alpha: light ? 0.28 : 0.30, lw: 1.2 }
    ];
    for (const lay of bLayers) {
      ctx.strokeStyle = light ? `rgba(2,132,199,${lay.alpha})` : `rgba(56,189,248,${lay.alpha})`;
      ctx.fillStyle = light ? `rgba(2,132,199,${lay.alpha + 0.10})` : `rgba(56,189,248,${lay.alpha + 0.10})`;
      ctx.lineWidth = lay.lw;
      const ox = d3x * lay.t;
      const oyD = d3y * lay.t;
      const yTop = ny0 + oyD;
      const yBot = ny0 + poleH + oyD;
      for (const frac of [0.18, 0.39, 0.61, 0.82]) {
        const fy = yTop + (yBot - yTop) * frac;
        const x1 = xInN + ox;
        const x2 = xInS + ox;
        ctx.beginPath();
        ctx.moveTo(x1, fy);
        ctx.lineTo(x2, fy);
        ctx.stroke();
        const ax = x1 + (x2 - x1) * (lay.t === 0.50 ? 0.72 : 0.32 + lay.t * 0.18);
        ctx.beginPath();
        ctx.moveTo(ax + 4.5, fy);
        ctx.lineTo(ax - 3, fy - 2.9);
        ctx.lineTo(ax - 3, fy + 2.9);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    drawVectorArrow(ctx, cx + 38, ny0 + d3y - 10, cx + 86, ny0 + d3y - 10, col.cyan, 2.2, 6.5, 'B', true);

    // 3D N pole (left, crimson)
    ctx.save();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.moveTo(nx0, ny0);
    ctx.lineTo(nx0 + d3x, ny0 + d3y);
    ctx.lineTo(nx0 + poleW + d3x, ny0 + d3y);
    ctx.lineTo(nx0 + poleW, ny0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9f1239';
    ctx.lineWidth = 1;
    ctx.stroke();

    const gNIn = ctx.createLinearGradient(xInN, ny0, xInN + d3x, ny0 + poleH + d3y);
    gNIn.addColorStop(0, '#be123c');
    gNIn.addColorStop(1, '#881337');
    ctx.fillStyle = gNIn;
    ctx.beginPath();
    ctx.moveTo(xInN, ny0);
    ctx.lineTo(xInN + d3x, ny0 + d3y);
    ctx.lineTo(xInN + d3x, ny0 + poleH + d3y);
    ctx.lineTo(xInN, ny0 + poleH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#881337';
    ctx.stroke();

    const gN = ctx.createLinearGradient(nx0, ny0, nx0 + poleW, ny0 + poleH);
    gN.addColorStop(0, '#fb7185');
    gN.addColorStop(0.55, '#e11d48');
    gN.addColorStop(1, '#9f1239');
    ctx.fillStyle = gN;
    ctx.fillRect(nx0, ny0, poleW, poleH);
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(nx0, ny0, poleW, poleH);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nx0 + poleW / 2, ny0 + poleH / 2);

    // 3D S pole (right, royal blue)
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(sx0 + d3x, sy0 + d3y);
    ctx.lineTo(sx0 + poleW + d3x, sy0 + d3y);
    ctx.lineTo(sx0 + poleW, sy0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1;
    ctx.stroke();

    const gSOut = ctx.createLinearGradient(sx0 + poleW, sy0, sx0 + poleW + d3x, sy0 + poleH + d3y);
    gSOut.addColorStop(0, '#1d4ed8');
    gSOut.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = gSOut;
    ctx.beginPath();
    ctx.moveTo(sx0 + poleW, sy0);
    ctx.lineTo(sx0 + poleW + d3x, sy0 + d3y);
    ctx.lineTo(sx0 + poleW + d3x, sy0 + poleH + d3y);
    ctx.lineTo(sx0 + poleW, sy0 + poleH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.stroke();

    const gS = ctx.createLinearGradient(sx0, sy0, sx0 + poleW, sy0 + poleH);
    gS.addColorStop(0, '#60a5fa');
    gS.addColorStop(0.55, '#2563eb');
    gS.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = gS;
    ctx.fillRect(sx0, sy0, poleW, poleH);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(sx0, sy0, poleW, poleH);
    ctx.fillStyle = '#fff';
    ctx.fillText('S', sx0 + poleW / 2, sy0 + poleH / 2);
    ctx.restore();

    return { poleH };
  }

  function drawRotationAxisAndOmega(ctx, cx, cy, poleH, ring2Y, col, light) {
    const axisTop = cy - poleH / 2 - 34;
    ctx.save();
    ctx.strokeStyle = col.dim;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, axisTop);
    ctx.lineTo(cx, ring2Y + 20);
    ctx.stroke();
    ctx.setLineDash([]);

    const wy = axisTop + 10;
    const wrx = 15;
    const wry = 5;
    const wStart = Math.PI * 0.15;
    const wEnd = Math.PI * 1.45;
    const ink = light ? '#334155' : '#cbd5e1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, wy, wrx, wry, 0, wStart, wEnd);
    ctx.stroke();

    const axTip = cx + wrx * Math.cos(wStart);
    const ayTip = wy + wry * Math.sin(wStart);
    const txRaw = wrx * Math.sin(wStart);
    const tyRaw = -wry * Math.cos(wStart);
    const tLen = Math.hypot(txRaw, tyRaw) || 1;
    const tx = txRaw / tLen;
    const ty = tyRaw / tLen;
    const nxA = -ty;
    const nyA = tx;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(axTip + tx * 2.2, ayTip + ty * 2.2);
    ctx.lineTo(axTip - tx * 6.5 + nxA * 3.2, ayTip - ty * 6.5 + nyA * 3.2);
    ctx.lineTo(axTip - tx * 6.5 - nxA * 3.2, ayTip - ty * 6.5 - nyA * 3.2);
    ctx.closePath();
    ctx.fill();

    ctx.font = 'italic 700 11px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ω', cx + 19, wy - 1);
    ctx.restore();
  }

  function drawExternalLoopAndBulb(ctx, loopPts, wireLX, wireRX, loopY, brushLX, brushRX, cx, rRing, ring1Y, ring2Y, mag, curDir, flowOpts, col, light) {
    const { clamp, drawRoundRect, drawFlowDotsOnPolyline, drawVectorArrow } = M();

    ctx.save();
    ctx.strokeStyle = col.axis;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 1; i < loopPts.length - 1; i++) {
      const pt = loopPts[i];
      if (i === 1) ctx.moveTo(pt[0], pt[1]);
      else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.stroke();

    const midX = (wireLX + wireRX) / 2;
    const inBrushZone = (px, py) =>
      (Math.abs(py - ring1Y) < 2 && px >= brushLX - 1 && px <= cx - rRing + 1) ||
      (Math.abs(py - ring2Y) < 2 && px >= cx + rRing - 1 && px <= brushRX + 1);

    if (flowOpts && flowOpts.show) {
      drawFlowDotsOnPolyline(ctx, loopPts, flowOpts.flowPos, 3.15, flowOpts.spacing, flowOpts.fill, flowOpts.rim, 0, inBrushZone);
    }

    // Incandescent bulb (brightness proportional to instantaneous power P ∝ sin²θ)
    const bulbY = loopY - 17;
    const bulbR = 13.5;
    const glow = clamp(mag * mag, 0, 1);

    if (glow > 0.04) {
      const halo = ctx.createRadialGradient(midX, bulbY, 2, midX, bulbY, bulbR * 4.2);
      halo.addColorStop(0, `rgba(255,251,200,${0.90 * glow})`);
      halo.addColorStop(0.28, `rgba(253,224,71,${0.62 * glow})`);
      halo.addColorStop(0.58, `rgba(251,191,36,${0.26 * glow})`);
      halo.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(midX, bulbY, bulbR * 4.2, 0, Math.PI * 2);
      ctx.fill();

      if (glow > 0.12) {
        const rayCount = 10;
        const rayIn = bulbR + 3.5;
        const rayOutBase = bulbR + 8 + 16 * glow;
        ctx.strokeStyle = `rgba(245,158,11,${0.82 * glow})`;
        ctx.lineWidth = 1.6 + 1.0 * glow;
        ctx.lineCap = 'round';
        for (let i = 0; i < rayCount; i++) {
          const ang = -Math.PI * 0.92 + (i / (rayCount - 1)) * Math.PI * 0.84;
          const factor = i % 2 === 0 ? 1.0 : 0.72;
          const rOut = rayIn + (rayOutBase - rayIn) * factor;
          ctx.beginPath();
          ctx.moveTo(midX + Math.cos(ang) * rayIn, bulbY + Math.sin(ang) * rayIn);
          ctx.lineTo(midX + Math.cos(ang) * rOut, bulbY + Math.sin(ang) * rOut);
          ctx.stroke();
        }
      }
    }

    // Screw socket base
    ctx.fillStyle = light ? '#64748b' : '#475569';
    drawRoundRect(ctx, midX - 7.5, loopY - 5, 15, 9.5, 2);
    ctx.fill();
    ctx.strokeStyle = light ? '#1e293b' : '#cbd5e1';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.strokeStyle = light ? '#cbd5e1' : '#94a3b8';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(midX - 6.5, loopY - 1.5);
    ctx.lineTo(midX + 6.5, loopY - 1.5);
    ctx.moveTo(midX - 6.5, loopY + 1.8);
    ctx.lineTo(midX + 6.5, loopY + 1.8);
    ctx.stroke();

    // Glass envelope
    const glassGrad = ctx.createRadialGradient(midX, bulbY, 1.5, midX, bulbY, bulbR);
    glassGrad.addColorStop(0, glow > 0.04 ? `rgba(255,255,245,${0.75 + 0.25 * glow})` : (light ? 'rgba(255,255,255,0.85)' : 'rgba(226,232,240,0.22)'));
    glassGrad.addColorStop(0.55, glow > 0.04 ? `rgba(254,240,138,${0.48 + 0.48 * glow})` : (light ? 'rgba(226,232,240,0.45)' : 'rgba(148,163,184,0.12)'));
    glassGrad.addColorStop(1, glow > 0.04 ? `rgba(245,158,11,${0.32 + 0.46 * glow})` : (light ? 'rgba(203,213,225,0.35)' : 'rgba(100,116,139,0.12)'));
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.arc(midX, bulbY, bulbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = glow > 0.12 ? '#f59e0b' : (light ? '#64748b' : '#94a3b8');
    ctx.lineWidth = glow > 0.12 ? 1.5 : 1.25;
    ctx.stroke();

    // Filament zigzag
    ctx.save();
    if (glow > 0.08) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10 * glow;
    }
    ctx.strokeStyle = glow > 0.08 ? `rgba(255,255,255,${0.8 + 0.2 * glow})` : (light ? '#475569' : '#94a3b8');
    ctx.lineWidth = glow > 0.08 ? 2.2 : 1.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(midX - 3.5, loopY - 5);
    ctx.lineTo(midX - 4.5, bulbY + 2);
    ctx.lineTo(midX - 2.2, bulbY - 2.5);
    ctx.lineTo(midX, bulbY + 2);
    ctx.lineTo(midX + 2.2, bulbY - 2.5);
    ctx.lineTo(midX + 4.5, bulbY + 2);
    ctx.lineTo(midX + 3.5, loopY - 5);
    ctx.stroke();
    ctx.restore();

    // Glass specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.ellipse(midX - 4.8, bulbY - 5.2, 2.2, 4.0, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Direction arrow below bottom wire
    if (flowOpts && flowOpts.show && mag > 0.04) {
      drawVectorArrow(ctx, midX - curDir * 22, loopY + 14, midX + curDir * 22, loopY + 14, flowOpts.fill, 2.5, 7.2, null, false);
    }

    ctx.restore();
  }

  function drawSyncGraphs(ctx, gx, gw, h, state, col, light, fmt) {
    const { drawVectorArrow } = M();
    const { omega, t, th, phi0, E0, phiNow, eNow } = state;

    drawBoxPanel(ctx, gx, 18, gw, h - 36, 'ĐỒ THỊ Φ(t) (xanh) & e(t) (vàng) — e trễ pha π/2 so với Φ');
    const ox = gx + 62;
    const oy = h * 0.53;
    const pw = gw - 84;
    const ph = Math.min(h * 0.30, (h - 144) * 0.44);

    // Horizontal grid
    ctx.save();
    ctx.strokeStyle = col.grid;
    ctx.lineWidth = 1;
    for (const f of [-1, -0.5, 0.5, 1]) {
      ctx.beginPath();
      ctx.moveTo(ox, oy - f * ph);
      ctx.lineTo(ox + pw, oy - f * ph);
      ctx.stroke();
    }
    ctx.restore();

    // Axes
    drawVectorArrow(ctx, ox, oy, ox + pw + 10, oy, col.axis, 1.5, 6, null, false);
    drawVectorArrow(ctx, ox, oy + ph + 18, ox, oy - ph - 22, col.axis, 1.5, 6, null, false);
    drawLabel(ctx, 't (s)', ox + pw + 10, oy + 18, col.dim, false, 'right');

    // Scale labels
    ctx.save();
    ctx.font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = col.cyan;
    ctx.fillText(`+${fmt(phi0, 2)} Wb`, ox - 6, oy - ph - 7);
    ctx.fillText(`−${fmt(phi0, 2)} Wb`, ox - 6, oy + ph - 7);
    ctx.fillStyle = col.amber;
    ctx.fillText(`+${fmt(E0, 2)} V`, ox - 6, oy - ph + 7);
    ctx.fillText(`−${fmt(E0, 2)} V`, ox - 6, oy + ph + 7);
    ctx.fillStyle = col.dim;
    ctx.fillText('0', ox - 6, oy);
    ctx.restore();

    const tSpan = 6;
    ctx.save();
    // Φ(t) curve
    ctx.strokeStyle = col.cyan;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 150; i++) {
      const tau = t - tSpan + (i * tSpan) / 150;
      const px = ox + (i / 150) * pw;
      const py = oy - Math.cos(omega * tau) * ph;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // e(t) curve
    ctx.strokeStyle = col.amber;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 150; i++) {
      const tau = t - tSpan + (i * tSpan) / 150;
      const px = ox + (i / 150) * pw;
      const py = oy - Math.sin(omega * tau) * ph;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Live time cursor
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = light ? 'rgba(15,23,42,0.22)' : 'rgba(203,213,225,0.25)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(ox + pw, oy - ph - 10);
    ctx.lineTo(ox + pw, oy + ph + 10);
    ctx.stroke();
    ctx.restore();

    // Live markers
    ctx.fillStyle = col.cyan;
    ctx.beginPath();
    ctx.arc(ox + pw, oy - Math.cos(th) * ph, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col.bg;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = col.amber;
    ctx.beginPath();
    ctx.arc(ox + pw, oy - Math.sin(th) * ph, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col.bg;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    drawLabel(ctx, `— Φ(t) = ${fmt(phiNow, 2)} Wb`, ox + 6, 52, col.cyan, false, 'left');
    drawLabel(ctx, `— e(t) = ${fmt(eNow, 2)} V`, ox + Math.min(180, pw * 0.48), 52, col.amber, false, 'left');
  }

  global.ACGenScene = {
    drawMagnetFieldAndPoles,
    drawRotationAxisAndOmega,
    drawExternalLoopAndBulb,
    drawSyncGraphs
  };
})(window);
