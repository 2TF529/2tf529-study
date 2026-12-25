/* =====================================================================
   AC Generator 3D Renderer — Unified 3D->2D Painter's Algorithm Pipeline
   Module: frontend/js/sims/ac_gen_renderer/ac_gen_renderer.js
   Classic-script safe. Attaches window.ACGenRenderer.
   Every 3D primitive (coil turns, coil plane quads, coaxial leads,
   Ring 1 arcs, Ring 2 arcs, normal vector n, weld lugs, flow dots)
   is placed into ONE render queue, sorted back-to-front by true camera Z,
   and projected cleanly to Canvas 2D.
   ===================================================================== */
(function (global) {
  'use strict';

  function getDepthGradAxis(pts, zMin, zSpan, clamp) {
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let k = 0; k < pts.length; k++) {
      const z = pts[k].z;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    const dz = maxZ - minZ;
    if (dz < 1.0) return null;
    const band = Math.max(0.5, dz * 0.12);
    let xLo = 0, yLo = 0, cLo = 0;
    let xHi = 0, yHi = 0, cHi = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p.z <= minZ + band) { xLo += p.x; yLo += p.y; cLo++; }
      if (p.z >= maxZ - band) { xHi += p.x; yHi += p.y; cHi++; }
    }
    if (!cLo || !cHi) return null;
    xLo /= cLo; yLo /= cLo;
    xHi /= cHi; yHi /= cHi;
    if (Math.hypot(xHi - xLo, yHi - yLo) < 1.5) return null;
    return {
      xLo, yLo, dLo: clamp((minZ - zMin) / zSpan, 0, 1),
      xHi, yHi, dHi: clamp((maxZ - zMin) / zSpan, 0, 1),
    };
  }

  function renderQueue(ctx, queue, zMin, zSpan, flowOpts) {
    const { clamp, lerp, lerpRgb } = global.ACGenMath;
    queue.sort((a, b) => a.z - b.z);

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      if (item.type === 'quad') {
        ctx.save();
        ctx.fillStyle = item.fill;
        ctx.beginPath();
        ctx.moveTo(item.pts[0].x, item.pts[0].y);
        ctx.lineTo(item.pts[1].x, item.pts[1].y);
        ctx.lineTo(item.pts[2].x, item.pts[2].y);
        ctx.lineTo(item.pts[3].x, item.pts[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (item.type === 'tube_rim') {
        const { p0, p1 } = item;
        const d0 = clamp((p0.z - zMin) / zSpan, 0, 1);
        const d1 = clamp((p1.z - zMin) / zSpan, 0, 1);
        const dMid = (d0 + d1) * 0.5;
        ctx.save();
        ctx.lineCap = item.cap || 'round';
        ctx.lineJoin = 'round';
        const rg = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        rg.addColorStop(0, lerpRgb(item.rimBack, item.rimFront, d0));
        rg.addColorStop(1, lerpRgb(item.rimBack, item.rimFront, d1));
        ctx.strokeStyle = rg;
        ctx.lineWidth = item.rimW * lerp(0.92, 1.04, dMid);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        ctx.restore();
      } else if (item.type === 'ring_arc') {
        const pts = item.pts;
        const n = pts.length;
        const leftPt = pts[0];
        const rightPt = pts[n - 1];
        const xA = Math.min(leftPt.x, rightPt.x);
        const xB = Math.max(leftPt.x, rightPt.x);
        const midY = pts[Math.floor(n * 0.5)].y;
        const trace = () => {
          ctx.beginPath();
          pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        };
        ctx.save();
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'round';

        // 1. Continuous outer rim gradient (butt cap at left/right seams eliminates dark round-cap crease!)
        const rimG = ctx.createLinearGradient(xA, midY, xB, midY);
        rimG.addColorStop(0, '#71350b');
        rimG.addColorStop(0.5, item.isFront ? '#8c400c' : '#4a1f06');
        rimG.addColorStop(1, '#71350b');
        ctx.strokeStyle = rimG;
        ctx.lineWidth = item.rimW;
        trace();
        ctx.stroke();

        // 2. Continuous bright copper core gradient (slight round cap smoothly welds front/back seam)
        ctx.lineCap = item.isFront ? 'round' : 'butt';
        const coreG = ctx.createLinearGradient(xA, midY, xB, midY);
        coreG.addColorStop(0, '#c26a0c');
        coreG.addColorStop(0.28, item.isFront ? '#e38c13' : '#8f4309');
        coreG.addColorStop(0.5, item.isFront ? '#f6b329' : '#6b2f08');
        coreG.addColorStop(0.72, item.isFront ? '#e38c13' : '#8f4309');
        coreG.addColorStop(1, '#c26a0c');
        ctx.strokeStyle = coreG;
        ctx.lineWidth = item.coreW;
        trace();
        ctx.stroke();

        // 3. Soft metallic specular highlight along front convex wall
        if (item.isFront) {
          ctx.lineCap = 'round';
          const hiG = ctx.createLinearGradient(xA, midY, xB, midY);
          hiG.addColorStop(0, 'rgba(254,240,138,0)');
          hiG.addColorStop(0.32, 'rgba(254,240,138,0.42)');
          hiG.addColorStop(0.5, 'rgba(254,240,138,0.72)');
          hiG.addColorStop(0.68, 'rgba(254,240,138,0.42)');
          hiG.addColorStop(1, 'rgba(254,240,138,0)');
          ctx.strokeStyle = hiG;
          ctx.lineWidth = 1.25;
          trace();
          ctx.stroke();
        }
        ctx.restore();
      } else if (item.type === 'poly_tube') {
        const pts = item.pts;
        const pFirst = pts[0];
        const pMid = pts[Math.floor(pts.length * 0.5)];
        const dFirst = clamp((pFirst.z - zMin) / zSpan, 0, 1);
        const dMid = clamp((pMid.z - zMin) / zSpan, 0, 1);
        const dAvg = clamp((item.z - zMin) / zSpan, 0, 1);
        const dist = Math.hypot(pMid.x - pFirst.x, pMid.y - pFirst.y);
        const trace = () => {
          ctx.beginPath();
          pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        };

        // Smooth 3D depth gradient from seam endpoint (pFirst, exact matching Z across
        // both near & far halves!) out to the side edge (pMid) -> ZERO brightness jump!
        const makeGrad = (cBack, cFront) => {
          if (dist < 1.5) return lerpRgb(cBack, cFront, dAvg);
          const g = ctx.createLinearGradient(pFirst.x, pFirst.y, pMid.x, pMid.y);
          g.addColorStop(0, lerpRgb(cBack, cFront, dFirst));
          g.addColorStop(1, lerpRgb(cBack, cFront, dMid));
          return g;
        };

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = makeGrad(item.rimBack, item.rimFront);
        ctx.lineWidth = item.rimW * lerp(0.93, 1.03, dAvg);
        trace();
        ctx.stroke();

        ctx.strokeStyle = makeGrad(item.coreBack, item.coreFront);
        ctx.lineWidth = item.coreW * lerp(0.93, 1.03, dAvg);
        trace();
        ctx.stroke();

        // Smoothly faded specular highlight (zero hard cutoff at the top/bottom center seam!)
        const hiA0 = dFirst > 0.45 ? 0.10 + 0.28 * ((dFirst - 0.45) / 0.55) : 0;
        const hiA1 = dMid > 0.45 ? 0.14 + 0.34 * ((dMid - 0.45) / 0.55) : 0;
        if (hiA0 > 0.01 || hiA1 > 0.01) {
          if (dist >= 1.5) {
            const hg = ctx.createLinearGradient(pFirst.x, pFirst.y, pMid.x, pMid.y);
            hg.addColorStop(0, `rgba(254,240,138,${hiA0.toFixed(3)})`);
            hg.addColorStop(1, `rgba(254,240,138,${hiA1.toFixed(3)})`);
            ctx.strokeStyle = hg;
          } else {
            ctx.strokeStyle = `rgba(254,240,138,${Math.max(hiA0, hiA1).toFixed(3)})`;
          }
          ctx.lineWidth = 1.0;
          trace();
          ctx.stroke();
        }
        if (flowOpts && flowOpts.show && item.flowGroup && item.segLens) {
          const sp = flowOpts.spacing;
          const dotR = dAvg > 0.5 ? 2.1 : 1.75;
          ctx.fillStyle = flowOpts.fill;
          ctx.strokeStyle = flowOpts.rim;
          ctx.lineWidth = dAvg > 0.5 ? 0.85 : 0.7;
          ctx.globalAlpha = dAvg > 0.5 ? 1.0 : 0.86;
          let acc = item.accStart || 0;
          for (let k = 0; k < item.segLens.length; k++) {
            const len = item.segLens[k];
            const p0 = pts[k];
            const p1 = pts[k + 1];
            const phase = ((flowOpts.flowPos - acc) % sp + sp) % sp;
            for (let p = phase; p < len; p += sp) {
              const f = p / Math.max(0.01, len);
              ctx.beginPath();
              ctx.arc(lerp(p0.x, p1.x, f), lerp(p0.y, p1.y, f), dotR, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            acc += len;
          }
        }
        ctx.restore();
      } else if (item.type === 'poly_rim') {
        const pts = item.pts;
        const d = clamp((item.z - zMin) / zSpan, 0, 1);
        const axis = getDepthGradAxis(pts, zMin, zSpan, clamp);
        let stroke = lerpRgb(item.rimBack, item.rimFront, d);
        if (axis) {
          const g = ctx.createLinearGradient(axis.xLo, axis.yLo, axis.xHi, axis.yHi);
          g.addColorStop(0, lerpRgb(item.rimBack, item.rimFront, axis.dLo));
          g.addColorStop(1, lerpRgb(item.rimBack, item.rimFront, axis.dHi));
          stroke = g;
        }
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke;
        ctx.lineWidth = item.rimW * lerp(0.92, 1.04, d);
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
      } else if (item.type === 'poly_core') {
        const pts = item.pts;
        const d = clamp((item.z - zMin) / zSpan, 0, 1);
        const axis = getDepthGradAxis(pts, zMin, zSpan, clamp);
        let stroke = lerpRgb(item.coreBack, item.coreFront, d);
        if (axis) {
          const g = ctx.createLinearGradient(axis.xLo, axis.yLo, axis.xHi, axis.yHi);
          g.addColorStop(0, lerpRgb(item.coreBack, item.coreFront, axis.dLo));
          g.addColorStop(1, lerpRgb(item.coreBack, item.coreFront, axis.dHi));
          stroke = g;
        }
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke;
        ctx.lineWidth = item.coreW * lerp(0.92, 1.04, d);
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        if (item.highlight) {
          const specAlpha = (dv) => (dv <= 0.48 ? 0 : 0.38 * Math.pow(clamp((dv - 0.48) / 0.52, 0, 1), 1.15));
          const aLo = axis ? specAlpha(axis.dLo) : specAlpha(d);
          const aHi = axis ? specAlpha(axis.dHi) : specAlpha(d);
          if (aHi > 0.01) {
            if (axis) {
              const hg = ctx.createLinearGradient(axis.xLo, axis.yLo, axis.xHi, axis.yHi);
              hg.addColorStop(0, `rgba(254,240,138,${aLo.toFixed(3)})`);
              if (axis.dLo < 0.48 && axis.dHi > 0.48) {
                const tZero = clamp((0.48 - axis.dLo) / Math.max(0.0001, axis.dHi - axis.dLo), 0.01, 0.99);
                hg.addColorStop(tZero, 'rgba(254,240,138,0)');
              }
              hg.addColorStop(1, `rgba(254,240,138,${aHi.toFixed(3)})`);
              ctx.strokeStyle = hg;
            } else {
              ctx.strokeStyle = `rgba(254,240,138,${aHi.toFixed(3)})`;
            }
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }
        }
        if (flowOpts && flowOpts.show && item.flowGroup && item.segLens) {
          const sp = flowOpts.spacing;
          const dotR = d > 0.5 ? 2.1 : 1.75;
          ctx.fillStyle = flowOpts.fill;
          ctx.strokeStyle = flowOpts.rim;
          ctx.lineWidth = d > 0.5 ? 0.85 : 0.7;
          ctx.globalAlpha = d > 0.5 ? 1.0 : 0.86;
          let acc = item.accStart || 0;
          for (let k = 0; k < item.segLens.length; k++) {
            const len = item.segLens[k];
            const p0 = pts[k];
            const p1 = pts[k + 1];
            const phase = ((flowOpts.flowPos - acc) % sp + sp) % sp;
            for (let p = phase; p < len; p += sp) {
              const f = p / Math.max(0.01, len);
              ctx.beginPath();
              ctx.arc(lerp(p0.x, p1.x, f), lerp(p0.y, p1.y, f), dotR, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            acc += len;
          }
        }
        ctx.restore();
      } else if (item.type === 'tube_core') {
        const { p0, p1 } = item;
        const d0 = clamp((p0.z - zMin) / zSpan, 0, 1);
        const d1 = clamp((p1.z - zMin) / zSpan, 0, 1);
        const dMid = (d0 + d1) * 0.5;
        ctx.save();
        ctx.lineCap = item.cap || 'round';
        ctx.lineJoin = 'round';
        const cg = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        cg.addColorStop(0, lerpRgb(item.coreBack, item.coreFront, d0));
        cg.addColorStop(1, lerpRgb(item.coreBack, item.coreFront, d1));
        ctx.strokeStyle = cg;
        ctx.lineWidth = item.coreW * lerp(0.92, 1.04, dMid);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        if (item.highlight && dMid > 0.50) {
          ctx.strokeStyle = `rgba(254,240,138,${0.16 + 0.36 * (dMid - 0.50) / 0.50})`;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        if (flowOpts && flowOpts.show && item.flowGroup && item.segLen > 0.2) {
          const sp = flowOpts.spacing;
          const phase = ((flowOpts.flowPos - item.accStart) % sp + sp) % sp;
          const dotR = dMid > 0.5 ? 2.1 : 1.7;
          ctx.fillStyle = flowOpts.fill;
          ctx.strokeStyle = flowOpts.rim;
          ctx.lineWidth = dMid > 0.5 ? 0.85 : 0.7;
          ctx.globalAlpha = dMid > 0.5 ? 1.0 : 0.84;
          for (let p = phase; p < item.segLen; p += sp) {
            const f = p / item.segLen;
            ctx.beginPath();
            ctx.arc(lerp(p0.x, p1.x, f), lerp(p0.y, p1.y, f), dotR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      } else if (item.type === 'tube') {
        const { p0, p1 } = item;
        const d0 = clamp((p0.z - zMin) / zSpan, 0, 1);
        const d1 = clamp((p1.z - zMin) / zSpan, 0, 1);
        const dMid = (d0 + d1) * 0.5;
        ctx.save();
        ctx.lineCap = item.cap || 'round';
        ctx.lineJoin = 'round';

        const rg = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        rg.addColorStop(0, lerpRgb(item.rimBack, item.rimFront, d0));
        rg.addColorStop(1, lerpRgb(item.rimBack, item.rimFront, d1));
        ctx.strokeStyle = rg;
        ctx.lineWidth = item.rimW * lerp(0.92, 1.04, dMid);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        const cg = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        cg.addColorStop(0, lerpRgb(item.coreBack, item.coreFront, d0));
        cg.addColorStop(1, lerpRgb(item.coreBack, item.coreFront, d1));
        ctx.strokeStyle = cg;
        ctx.lineWidth = item.coreW * lerp(0.92, 1.04, dMid);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        if (item.highlight && dMid > 0.50) {
          ctx.strokeStyle = `rgba(254,240,138,${0.16 + 0.36 * (dMid - 0.50) / 0.50})`;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        // Flow dots synced on the exact same depth layer as their parent wire!
        if (flowOpts && flowOpts.show && item.flowGroup && item.segLen > 0.2) {
          const sp = flowOpts.spacing;
          const phase = ((flowOpts.flowPos - item.accStart) % sp + sp) % sp;
          const dotR = dMid > 0.5 ? 2.1 : 1.7;
          ctx.fillStyle = flowOpts.fill;
          ctx.strokeStyle = flowOpts.rim;
          ctx.lineWidth = dMid > 0.5 ? 0.85 : 0.7;
          ctx.globalAlpha = dMid > 0.5 ? 1.0 : 0.84;
          for (let p = phase; p < item.segLen; p += sp) {
            const f = p / item.segLen;
            ctx.beginPath();
            ctx.arc(lerp(p0.x, p1.x, f), lerp(p0.y, p1.y, f), dotR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      } else if (item.type === 'joint_rim') {
        const d = clamp((item.z - zMin) / zSpan, 0, 1);
        ctx.save();
        ctx.fillStyle = lerpRgb(item.rimBack, item.rimFront, d);
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r * lerp(0.92, 1.04, d), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (item.type === 'joint_core') {
        const d = clamp((item.z - zMin) / zSpan, 0, 1);
        ctx.save();
        ctx.fillStyle = lerpRgb(item.coreBack, item.coreFront, d);
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r * lerp(0.92, 1.04, d), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (item.type === 'joint') {
        ctx.save();
        ctx.fillStyle = item.rim;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = item.core;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (item.type === 'dot') {
        ctx.save();
        ctx.globalAlpha = item.alpha == null ? 1.0 : item.alpha;
        ctx.fillStyle = item.fill;
        ctx.strokeStyle = item.stroke;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (item.type === 'arrow') {
        global.ACGenMath.drawVectorArrow(ctx, item.x1, item.y1, item.x2, item.y2, item.color, item.lw, item.head, item.label, item.isVec);
      }
    }
  }

  function drawScene(ctx, w, h, state, col, helpers) {
    const M = global.ACGenMath;
    const Coil = global.ACGenCoil;
    const Rings = global.ACGenSlipRings;
    const Scene = global.ACGenScene;
    if (!M || !Coil || !Rings || !Scene) return;

    const { clamp, rotY, createCamera3D, polylineLength } = M;
    const light = col.light;
    const { omega, B, S, N, t, flowS, flowMode } = state;
    const fmtFn = (helpers && helpers.fmt) || ((v, d) => Number(v).toFixed(d));

    const phi0 = N * B * S;
    const E0 = omega * phi0;
    const th = omega * t;
    const sinT = Math.sin(th);
    const cosT = Math.cos(th);
    const phiNow = phi0 * cosT;
    const eNow = E0 * sinT;
    const deg = (((th * 180) / Math.PI) % 360 + 360) % 360;
    const mag = clamp(Math.abs(sinT), 0, 1);

    const showFlow = flowMode !== 'off';
    const isElectron = flowMode === 'electron';
    const curDir = (eNow >= 0 ? 1 : -1) * (isElectron ? -1 : 1);
    const flowOpts = {
      show: showFlow,
      flowPos: (isElectron ? -1 : 1) * flowS,
      spacing: 26,
      fill: isElectron ? '#38bdf8' : '#fbbf24',
      rim: isElectron ? '#0c4a6e' : '#78350f'
    };

    const panelLeft = 18;
    const leftW = Math.min(410, w * 0.47);
    const panelRight = panelLeft + leftW;
    const cx = panelLeft + leftW / 2;
    const cy = Math.max(146, Math.min(h * 0.37, h - 220));
    const halfW = Math.min(54, leftW * 0.145);
    const halfH = Math.min(40, Math.max(30, h * 0.082));
    const rRing = 21;
    const ring1LocalY = halfH + 40;
    const ring2LocalY = ring1LocalY + 34;

    // 1. Background panel, magnets, B-field & rotation axis
    drawBoxPanel(ctx, panelLeft, 18, leftW, h - 36, 'MÁY PHÁT ĐIỆN XOAY CHIỀU (3D)');
    const { poleH } = Scene.drawMagnetFieldAndPoles(ctx, cx, cy, leftW, halfH, col, light);
    Scene.drawRotationAxisAndOmega(ctx, cx, cy, poleH, cy + ring2LocalY, col, light);

    // 2. Build unified 3D primitive queue
    const cam = createCamera3D(cx, cy, 0.27, 0.0, 760);
    const queue = [];

    const { w1Phi, w2Phi } = Coil.pushCoilAndLeads3D(queue, cam, {
      halfW,
      halfH,
      turns: N,
      leadOffset: 7.5,
      th,
      rRing,
      ring1Y: ring1LocalY,
      ring2Y: ring2LocalY
    });

    // Stationary brush contact points on Ring 1 (left, φ = π) and Ring 2 (right, φ = 0)
    const b1Proj = cam.project({ x: -rRing, y: ring1LocalY, z: 0 });
    const b2Proj = cam.project({ x: rRing, y: ring2LocalY, z: 0 });

    const loopY = h - 68;
    const wireLX = cx - Math.min(82, leftW * 0.24);
    const wireRX = cx + Math.min(82, leftW * 0.24);
    const brushLX = b1Proj.x - 31;
    const brushRX = b2Proj.x + 31;
    const loopPts = [
      [b1Proj.x, b1Proj.y],
      [brushLX, b1Proj.y],
      [wireLX, b1Proj.y],
      [wireLX, loopY],
      [wireRX, loopY],
      [wireRX, b2Proj.y],
      [brushRX, b2Proj.y],
      [b2Proj.x, b2Proj.y]
    ];
    const extLen = polylineLength(loopPts);

    Rings.pushSlipRing3D(queue, cam, ring1LocalY, rRing, 36, flowOpts, Math.PI, w1Phi, -1, 0);
    Rings.pushSlipRing3D(queue, cam, ring2LocalY, rRing, 36, flowOpts, 0, w2Phi, 1, extLen);

    // Normal vector n anchored at coil center (0, 0, 0) in real 3D
    const nEnd3D = rotY({ x: 46, y: 0, z: 0 }, th);
    const nOrigin = cam.project({ x: 0, y: 0, z: 0 });
    const nTip = cam.project(nEnd3D);
    queue.push({
      type: 'arrow',
      z: nTip.z * 0.55,
      x1: nOrigin.x,
      y1: nOrigin.y,
      x2: nTip.x,
      y2: nTip.y,
      color: col.accent,
      lw: 2.3,
      head: 7,
      label: 'n',
      isVec: true
    });

    // Compute exact global Z bounds for smooth depth shading across all primitives
    let zMin = Infinity;
    let zMax = -Infinity;
    for (const item of queue) {
      if (item.z < zMin) zMin = item.z;
      if (item.z > zMax) zMax = item.z;
    }
    const zSpan = Math.max(1, zMax - zMin);

    // 3. Single unified back-to-front Z-sorted draw pass!
    renderQueue(ctx, queue, zMin, zSpan, flowOpts);

    // 4. Stationary carbon brushes, external circuit loop, bulb & non-clipping labels
    Rings.drawCarbonBrush(ctx, b1Proj.x, b1Proj.y, -1, mag, light);
    Rings.drawCarbonBrush(ctx, b2Proj.x, b2Proj.y, 1, mag, light);
    Scene.drawExternalLoopAndBulb(ctx, loopPts, wireLX, wireRX, loopY, brushLX, brushRX, cx, rRing, b1Proj.y, b2Proj.y, mag, curDir, flowOpts, col, light);
    Rings.drawLabels(ctx, b1Proj.x, b1Proj.y, b2Proj.x, b2Proj.y, wireLX, wireRX, col, light, panelLeft, panelRight);

    const bottomPrefix = flowMode === 'off' ? '' : (isElectron ? 'e⁻(t)  •  ' : 'i(t)  •  ');
    const bottomColor = isElectron ? '#0284c7' : (eNow >= 0 ? '#d97706' : '#0284c7');
    drawLabel(ctx, `${bottomPrefix}e(t) = ${fmtFn(eNow, 2)} V  •  α = ${fmtFn(deg, 0)}°`, cx, h - 38, bottomColor, false, 'center');

    // 5. Right panel: synchronized Φ(t) & e(t) graphs
    const gx = 32 + leftW;
    const gw = w - gx - 18;
    Scene.drawSyncGraphs(ctx, gx, gw, h, { omega, t, th, phi0, E0, phiNow, eNow }, col, light, fmtFn);

    return { phi0, E0, eNow, phiNow, deg };
  }

  global.ACGenRenderer = {
    drawScene
  };
})(window);
