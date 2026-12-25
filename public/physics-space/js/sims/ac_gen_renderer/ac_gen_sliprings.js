/* =====================================================================
   AC Generator 3D Renderer — Seamless 3D Slip Rings, Brushes & Labels
   Module: frontend/js/sims/ac_gen_renderer/ac_gen_sliprings.js
   Classic-script safe. Attaches window.ACGenSlipRings.
   Draws each slip ring as two continuous, glassy-smooth projected 3D
   polylines (back half z < 0, front half z >= 0) so Lead 2 passes cleanly
   inside the bore of Ring 1 with ZERO striped seams or jagged notches.
   ===================================================================== */
(function (global) {
  'use strict';

  const M = () => global.ACGenMath;

  function buildArcPoints(cam, yLocal, rRing, startPhi, endPhi, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const phi = startPhi + ((endPhi - startPhi) * i) / steps;
      pts.push(cam.project({ x: rRing * Math.cos(phi), y: yLocal, z: rRing * Math.sin(phi) }));
    }
    return pts;
  }

  function pushSlipRing3D(queue, cam, yLocal, rRing, _ringSegments, flowOpts, brushPhi, weldPhi, dirSign, brushOff) {
    const { clamp } = M();

    // Back half: phi in [π, 2π] -> z <= 0 (always behind BOTH leads inside the bore)
    const backPts = buildArcPoints(cam, yLocal, rRing, Math.PI, Math.PI * 2, 36);
    const backMidZ = -(rRing + 4);
    queue.push({
      type: 'ring_arc',
      z: backMidZ,
      pts: backPts,
      isFront: false,
      rimW: 6.6,
      coreW: 4.3
    });

    // Front half: phi in [0, π] -> z >= 0 (always in front of BOTH leads inside the bore)
    const frontPts = buildArcPoints(cam, yLocal, rRing, 0, Math.PI, 36);
    const frontMidZ = rRing + 4;
    queue.push({
      type: 'ring_arc',
      z: frontMidZ,
      pts: frontPts,
      isFront: true,
      rimW: 6.6,
      coreW: 4.3
    });

    // Animated current/electron dots anchored to the stationary brush along the active arc
    if (flowOpts && flowOpts.show) {
      let dPhi = (weldPhi - brushPhi) % (Math.PI * 2);
      if (dPhi > Math.PI) dPhi -= Math.PI * 2;
      if (dPhi < -Math.PI) dPhi += Math.PI * 2;
      const absDPhi = Math.abs(dPhi);
      const totalLen = rRing * absDPhi;
      if (totalLen >= 0.8) {
        const flipFade = clamp((Math.PI - absDPhi) / 0.35, 0, 1);
        if (flipFade > 0.02) {
          const stepSign = dPhi >= 0 ? 1 : -1;
          const sp = flowOpts.spacing;
          const phase = (((dirSign >= 0 ? flowOpts.flowPos - brushOff : brushOff - flowOpts.flowPos) % sp) + sp) % sp;
          for (let d = phase; d <= totalLen; d += sp) {
            const phi = brushPhi + stepSign * (d / rRing);
            const pt = cam.project({ x: rRing * Math.cos(phi), y: yLocal, z: rRing * Math.sin(phi) });
            const endFade = clamp((totalLen - d) / 6, 0.25, 1);
            const isFrontDot = Math.sin(phi) >= 0;
            queue.push({
              type: 'dot',
              z: isFrontDot ? frontMidZ + 0.5 : backMidZ + 0.5,
              x: pt.x,
              y: pt.y,
              r: 2.25,
              fill: flowOpts.fill,
              stroke: flowOpts.rim,
              alpha: flipFade * endFade
            });
          }
        }
      }
    }
  }

  function drawCarbonBrush(ctx, bx, by, side, sparkIntensity, light) {
    const { drawRoundRect, PALETTE } = M();
    const bw = 13;
    const bh = 11;
    const xBlock = side === -1 ? bx - bw : bx;

    ctx.save();
    const bg = ctx.createLinearGradient(xBlock, by - bh / 2, xBlock, by + bh / 2);
    bg.addColorStop(0, PALETTE.carbonTop);
    bg.addColorStop(0.5, PALETTE.carbonMid);
    bg.addColorStop(1, PALETTE.carbonBot);
    ctx.fillStyle = bg;
    drawRoundRect(ctx, xBlock, by - bh / 2, bw, bh, 1.5);
    ctx.fill();
    ctx.strokeStyle = light ? '#0f172a' : '#cbd5e1';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const hw = 6;
    const hh = bh + 3;
    const xHold = side === -1 ? xBlock - hw : xBlock + bw;
    ctx.fillStyle = PALETTE.brassMid;
    drawRoundRect(ctx, xHold, by - hh / 2, hw, hh, 1.5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1;
    ctx.stroke();

    const sx0 = side === -1 ? xHold : xHold + hw;
    ctx.strokeStyle = light ? '#475569' : '#cbd5e1';
    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(sx0, by);
    ctx.lineTo(sx0 + side * 3, by - 3);
    ctx.lineTo(sx0 + side * 6, by + 3);
    ctx.lineTo(sx0 + side * 9, by - 3);
    ctx.lineTo(sx0 + side * 12, by);
    ctx.stroke();

    if (sparkIntensity > 0.35) {
      ctx.fillStyle = `rgba(253,224,71,${0.72 * sparkIntensity})`;
      ctx.beginPath();
      ctx.arc(bx, by, 1.1 + sparkIntensity * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPillText(ctx, text, x, y, align, color, light) {
    const { drawRoundRect } = M();
    ctx.save();
    ctx.font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width;
    const padX = 4;
    const pw = tw + padX * 2;
    const ph = 14;
    const px = align === 'left' ? x - padX : align === 'right' ? x - tw - padX : x - pw / 2;
    ctx.fillStyle = light ? 'rgba(248,250,252,0.92)' : 'rgba(15,23,42,0.86)';
    drawRoundRect(ctx, px, y - ph / 2, pw, ph, 3.5);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y + 0.3);
    ctx.restore();
  }

  function drawLabels(ctx, b1x, b1y, b2x, b2y, wireLX, wireRX, col, light, panelLeft, panelRight) {
    const lblDim = light ? '#334155' : '#cbd5e1';
    const lblMain = light ? '#1e293b' : '#e2e8f0';
    const cx = (b1x + b2x) * 0.5;
    const rRing = (b2x - b1x) * 0.5;

    ctx.save();
    ctx.strokeStyle = light ? 'rgba(100,116,139,0.62)' : 'rgba(148,163,184,0.55)';
    ctx.lineWidth = 1;

    // Ring 1 leader from RIGHT edge of Ring 1 to label placed cleanly BELOW the magnet bottom line
    const r1RightX = cx + rRing + 3;
    const r1LabelX = Math.min(wireRX + 2, panelRight - 42);
    const r1LabelY = b1y + 12;
    ctx.beginPath();
    ctx.moveTo(r1RightX, b1y);
    ctx.lineTo(wireRX - 10, b1y);
    ctx.lineTo(r1LabelX - 4, r1LabelY);
    ctx.stroke();

    // Ring 2 leader from LEFT edge of Ring 2 straight left
    const r2LeftX = cx - rRing - 3;
    const r2LabelX = Math.max(wireLX - 4, panelLeft + 44);
    ctx.beginPath();
    ctx.moveTo(r2LeftX, b2y);
    ctx.lineTo(wireLX + 2, b2y);
    ctx.stroke();
    ctx.restore();

    drawPillText(ctx, 'Vành 1', r1LabelX, r1LabelY, 'left', lblDim, light);
    drawPillText(ctx, 'Vành 2', r2LabelX, b2y, 'right', lblDim, light);

    // Carbon brush labels cleanly inside panel bounds
    ctx.save();
    ctx.font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillStyle = lblMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Chổi than', Math.max(panelLeft + 34, b1x - 24), b1y - 14);
    ctx.fillText('Chổi than', Math.min(panelRight - 34, b2x + 24), b2y - 14);
    ctx.restore();
  }

  global.ACGenSlipRings = {
    pushSlipRing3D,
    drawCarbonBrush,
    drawLabels
  };
})(window);
