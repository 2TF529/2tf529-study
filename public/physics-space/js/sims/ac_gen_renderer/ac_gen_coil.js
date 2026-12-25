/* =====================================================================
   AC Generator 3D Renderer — Seamless Coil & Coaxial Slip-Ring Leads
   Module: frontend/js/sims/ac_gen_renderer/ac_gen_coil.js
   Classic-script safe. Attaches window.ACGenCoil.
   Uses true 3D quadratic Bezier corner fillets (filletPolyline3D) on
   both the continuous multi-turn helical coil and the two coaxial leads.
   (Restored to the ?v=20261225t version requested by the user.)
   ===================================================================== */
(function (global) {
  'use strict';

  const M = () => global.ACGenMath;

  function coilLocalToWorld(u, v, nVal, th) {
    return M().rotY({ x: nVal, y: v, z: u }, th);
  }

  function pushCoilAndLeads3D(queue, cam, opts) {
    const { rotY, clamp, filletPolyline3D, PALETTE } = M();
    const { halfW, halfH, turns, leadOffset, th, rRing, ring1Y, ring2Y } = opts;

    const visTurns = Math.max(1, Math.min(5, Math.round(turns)));
    const pitch = visTurns > 1 ? Math.min(7.2, 28 / visTurns) : 0;
    const totalSpan = (visTurns - 1) * pitch;
    const nBase = -totalSpan * 0.5;
    const perim = 2 * (2 * halfW + 2 * halfH);
    const nAt = (d) => nBase + (visTurns > 1 ? (d / perim) * pitch : 0);

    // Build real 3D helical vertices
    const pts3D = [];
    let dAcc = 0;
    pts3D.push(coilLocalToWorld(leadOffset, halfH, nAt(0), th));
    const pushCorner = (u, v, len) => {
      dAcc += len;
      pts3D.push(coilLocalToWorld(u, v, nAt(dAcc), th));
    };

    const sideToLead = halfW - leadOffset;
    const segW = halfW * 2;
    const segH = halfH * 2;
    for (let k = 0; k < visTurns; k++) {
      if (k === 0) pushCorner(halfW, halfH, sideToLead);
      pushCorner(halfW, -halfH, segH);
      pushCorner(-halfW, -halfH, segW);
      pushCorner(-halfW, halfH, segH);
      if (k < visTurns - 1) {
        pushCorner(halfW, halfH, segW);
      } else {
        pushCorner(-leadOffset, halfH, sideToLead);
      }
    }

    // Apply true 3D quadratic Bezier corner fillets to the entire coil loop
    const smoothCoil3D = filletPolyline3D(pts3D, 5.2, 5);

    // Split the smoothed 3D coil into continuous chains sharing the same side of z = 0
    let accLen = 0;
    const chains = [];
    for (let i = 0; i < smoothCoil3D.length - 1; i++) {
      const a = smoothCoil3D[i];
      const b = smoothCoil3D[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      if (segLen < 0.05) continue;
      const isFront = (a.z + b.z) * 0.5 >= 0;
      const last = chains[chains.length - 1];
      if (last && last.isFront === isFront) {
        last.pts3D.push(b);
        last.segLens.push(segLen);
      } else {
        chains.push({
          isFront,
          pts3D: [a, b],
          segLens: [segLen],
          accStart: accLen
        });
      }
      accLen += segLen;
    }
    const coilTotalLen = accLen;

    for (const ch of chains) {
      const sPts = ch.pts3D.map(p => cam.project(p));
      let zSum = 0;
      for (const sp of sPts) zSum += sp.z;
      const avgZ = zSum / sPts.length;
      queue.push({
        type: 'poly_rim',
        z: avgZ - 0.8,
        pts: sPts,
        rimW: 4.8,
        rimBack: PALETTE.copperRimBack,
        rimFront: PALETTE.copperRimFront
      });
      queue.push({
        type: 'poly_core',
        z: avgZ + 0.8,
        pts: sPts,
        coreW: 2.9,
        coreBack: PALETTE.copperCoreBack,
        coreFront: PALETTE.copperCoreFront,
        highlight: true,
        segLens: ch.segLens,
        accStart: ch.accStart,
        flowGroup: 'coil'
      });
    }

    // Translucent coil plane face placed cleanly at z = 0 plane
    const fluxMag = Math.abs(Math.cos(th));
    const q = [
      cam.project(coilLocalToWorld(-halfW, -halfH, 0, th)),
      cam.project(coilLocalToWorld(halfW, -halfH, 0, th)),
      cam.project(coilLocalToWorld(halfW, halfH, 0, th)),
      cam.project(coilLocalToWorld(-halfW, halfH, 0, th))
    ];
    queue.push({
      type: 'quad',
      z: 0,
      pts: q,
      fill: `rgba(245,174,34,${0.10 + 0.11 * fluxMag})`
    });

    // TRUE 3D COAXIAL LEADS (drop straight down below coil first, smooth 3D Bezier elbows)
    const rShaft = 7.5;
    const rWeld = rRing - 1.5;
    const dropY = halfH + 11;

    const startExit = pts3D[0];
    const endExit = pts3D[pts3D.length - 1];

    const lead1DropPt = { x: endExit.x, y: dropY, z: endExit.z };
    const lead2DropPt = { x: startExit.x, y: dropY, z: startExit.z };

    const lead1ShaftTop = rotY({ x: 0, y: dropY, z: -rShaft }, th);
    const lead1ShaftBot = rotY({ x: 0, y: ring1Y, z: -rShaft }, th);
    const lead1Weld = rotY({ x: 0, y: ring1Y, z: -rWeld }, th);

    const lead2ShaftTop = rotY({ x: 0, y: dropY, z: rShaft }, th);
    const lead2ShaftBot = rotY({ x: 0, y: ring2Y, z: rShaft }, th);
    const lead2Weld = rotY({ x: 0, y: ring2Y, z: rWeld }, th);

    const pushPolyLead = (rawPts, accStart, flowGroup) => {
      const smoothPts = filletPolyline3D(rawPts, 4.6, 5);
      const sPts = smoothPts.map(p => cam.project(p));
      let zSum = 0;
      for (const sp of sPts) zSum += sp.z;
      const boreZ = clamp(zSum / sPts.length, -(rRing - 3), rRing - 3);
      const segLens = [];
      for (let i = 0; i < smoothPts.length - 1; i++) {
        const a = smoothPts[i];
        const b = smoothPts[i + 1];
        segLens.push(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z));
      }
      queue.push({
        type: 'poly_rim',
        z: boreZ - 0.8,
        pts: sPts,
        rimW: 4.5,
        rimBack: PALETTE.copperRimBack,
        rimFront: PALETTE.copperRimFront
      });
      queue.push({
        type: 'poly_core',
        z: boreZ + 0.8,
        pts: sPts,
        coreW: 2.7,
        coreBack: PALETTE.copperCoreBack,
        coreFront: PALETTE.copperCoreFront,
        highlight: true,
        segLens,
        accStart,
        flowGroup
      });
    };

    const l1Pts = [endExit, lead1DropPt, lead1ShaftTop, lead1ShaftBot, lead1Weld];
    pushPolyLead(l1Pts, coilTotalLen, 'lead1');

    const l2Pts = [lead2Weld, lead2ShaftBot, lead2ShaftTop, lead2DropPt, startExit];
    let l2Len = 0;
    for (let i = 0; i < l2Pts.length - 1; i++) {
      const a = l2Pts[i];
      const b = l2Pts[i + 1];
      l2Len += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    }
    pushPolyLead(l2Pts, -l2Len, 'lead2');

    // Subtle brass weld lugs anchored on the rotating inner walls (strictly inside ring bore)
    const w1Proj = cam.project(lead1Weld);
    const w2Proj = cam.project(lead2Weld);
    queue.push({ type: 'dot', z: clamp(w1Proj.z, -(rRing - 2), rRing - 2) + 0.9, x: w1Proj.x, y: w1Proj.y, r: 2.2, fill: '#facc15', stroke: '#78350f' });
    queue.push({ type: 'dot', z: clamp(w2Proj.z, -(rRing - 2), rRing - 2) + 0.9, x: w2Proj.x, y: w2Proj.y, r: 2.2, fill: '#facc15', stroke: '#78350f' });

    return {
      coilTotalLen,
      w1Phi: Math.atan2(lead1Weld.z, lead1Weld.x),
      w2Phi: Math.atan2(lead2Weld.z, lead2Weld.x)
    };
  }

  global.ACGenCoil = {
    pushCoilAndLeads3D
  };
})(window);
