/* =====================================================================
   AC Generator 3D Renderer — True 3D Math, Camera & Z-Sort Queue
   Module: frontend/js/sims/ac_gen_renderer/ac_gen_math.js
   Classic-script safe. Attaches window.ACGenMath.
   Uses genuine 3D world coordinates -> camera transform -> 2D projection
   so every coil turn, lead segment, slip-ring arc, and normal vector
   sorts accurately against each other via a single unified Z-queue.
   ===================================================================== */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgb(cBack, cFront, t) {
    const k = clamp(t, 0, 1);
    return (
      'rgb(' +
      Math.round(lerp(cBack[0], cFront[0], k)) + ',' +
      Math.round(lerp(cBack[1], cFront[1], k)) + ',' +
      Math.round(lerp(cBack[2], cFront[2], k)) + ')'
    );
  }

  /**
   * 3D rotation around the vertical Y axis by angle theta (radians).
   * World coordinates:
   *   +X = right (direction of uniform magnetic field B)
   *   +Y = down  (aligned with canvas vertical axis; rotation shaft lies on X=0, Z=0)
   *   +Z = toward viewer
   */
  function rotY(p, th) {
    const s = Math.sin(th);
    const c = Math.cos(th);
    return {
      x: p.x * c + p.z * s,
      y: p.y,
      z: -p.x * s + p.z * c
    };
  }

  /**
   * Real 3D camera with configurable pitch (tilt downward) and optional yaw.
   * Projects world point (x, y, z) -> screen point (sx, sy) with exact camera depth cz.
   */
  function createCamera3D(cx, cy, pitch = 0.25, yaw = 0.0, fov = 720) {
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const cyw = Math.cos(yaw);
    const syw = Math.sin(yaw);

    return {
      cx,
      cy,
      pitch,
      yaw,
      fov,
      toCam(p) {
        // Apply yaw around Y
        const x1 = p.x * cyw + p.z * syw;
        const z1 = -p.x * syw + p.z * cyw;
        const y1 = p.y;
        // Apply pitch around X (positive pitch tilts top slightly away, front slightly down)
        const y2 = y1 * cp + z1 * sp;
        const z2 = -y1 * sp + z1 * cp;
        return { x: x1, y: y2, z: z2 };
      },
      project(p) {
        const c = this.toCam(p);
        const scale = fov > 0 ? fov / Math.max(220, fov - c.z) : 1;
        return {
          x: cx + c.x * scale,
          y: cy + c.y * scale,
          z: c.z,
          scale
        };
      }
    };
  }

  /**
   * Push a 3D line/tube segment subdivided into chunks of `maxLen` so long
   * straight edges sort cleanly against rings, faces, and adjacent turns.
   */
  function pushSubdividedTube(queue, cam, a, b, opts) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dy, dz);
    if (len < 0.05) return;
    const maxLen = opts.maxLen || 9;
    const steps = Math.max(1, Math.ceil(len / maxLen));
    const accBase = opts.accStart || 0;

    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      // Tiny overlap on interior joins prevents hairline anti-aliasing gaps with butt caps
      const pad = steps > 1 ? 0.022 : 0;
      const e0 = Math.max(0, t0 - (i > 0 ? pad : 0));
      const e1 = Math.min(1, t1 + (i < steps - 1 ? pad : 0));
      const p0 = { x: a.x + dx * e0, y: a.y + dy * e0, z: a.z + dz * e0 };
      const p1 = { x: a.x + dx * e1, y: a.y + dy * e1, z: a.z + dz * e1 };
      const s0 = cam.project(p0);
      const s1 = cam.project(p1);
      const midZ = (s0.z + s1.z) * 0.5 + (opts.zBias || 0);
      queue.push({
        type: 'tube',
        z: midZ,
        p0: s0,
        p1: s1,
        rimW: opts.rimW || 4.8,
        coreW: opts.coreW || 2.9,
        rimBack: opts.rimBack || PALETTE.copperRimBack,
        rimFront: opts.rimFront || PALETTE.copperRimFront,
        coreBack: opts.coreBack || PALETTE.copperCoreBack,
        coreFront: opts.coreFront || PALETTE.copperCoreFront,
        highlight: !!opts.highlight,
        cap: 'butt',
        segLen: len / steps,
        accStart: accBase + (len * i) / steps,
        flowGroup: opts.flowGroup || null
      });
    }
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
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

  function drawVectorArrow(ctx, x1, y1, x2, y2, color, lineWidth, headSize, label, isVector) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - headSize * 0.55 * Math.cos(ang), y2 - headSize * 0.55 * Math.sin(ang));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headSize * Math.cos(ang - 0.44), y2 - headSize * Math.sin(ang - 0.44));
    ctx.lineTo(x2 - headSize * 0.62 * Math.cos(ang), y2 - headSize * Math.sin(ang) * 0.62);
    ctx.lineTo(x2 - headSize * Math.cos(ang + 0.44), y2 - headSize * Math.sin(ang + 0.44));
    ctx.closePath();
    ctx.fill();

    if (label) {
      const lx = x2 + Math.cos(ang) * 11;
      const ly = y2 + Math.sin(ang) * 11;
      ctx.font = '700 12px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const padX = 4.5;
      const pillW = Math.max(16, ctx.measureText(label).width + padX * 2);
      const pillH = isVector ? 21 : 16;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      drawRoundRect(ctx, lx - pillW / 2, ly - pillH / 2, pillW, pillH, 4);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillText(label, lx, isVector ? ly + 2.5 : ly);
      if (isVector) {
        const vy = ly - 5.5;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(lx - 4.5, vy);
        ctx.lineTo(lx + 4.5, vy);
        ctx.lineTo(lx + 2, vy - 2.3);
        ctx.moveTo(lx + 4.5, vy);
        ctx.lineTo(lx + 2, vy + 2.3);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function polylineLength(pts) {
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      total += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    }
    return total;
  }

  function drawFlowDotsOnPolyline(ctx, pts, flowPos, dotRadius, spacing, fill, rim, accOffset, softZoneFn) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = rim;
    let accLen = accOffset || 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const segLen = Math.hypot(x2 - x1, y2 - y1);
      if (segLen < 0.05) continue;
      const phase = ((flowPos - accLen) % spacing + spacing) % spacing;
      for (let p = phase; p < segLen; p += spacing) {
        const f = p / segLen;
        const px = lerp(x1, x2, f);
        const py = lerp(y1, y2, f);
        const isSoft = softZoneFn ? softZoneFn(px, py) : false;
        ctx.globalAlpha = isSoft ? 0.58 : 1.0;
        ctx.lineWidth = isSoft ? 0.7 : 0.95;
        ctx.beginPath();
        ctx.arc(px, py, isSoft ? dotRadius * 0.65 : dotRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      accLen += segLen;
    }
    ctx.restore();
  }

  const PALETTE = {
    copperRimBack: [98, 44, 10],
    copperRimFront: [148, 66, 14],
    copperCoreBack: [168, 88, 18],
    copperCoreFront: [248, 180, 38],
    brassDark: '#854d0e',
    brassMid: '#ca8a04',
    brassLight: '#facc15',
    carbonTop: '#475569',
    carbonMid: '#1e293b',
    carbonBot: '#0f172a'
  };

  /**
   * Smooth sharp corners of a 3D polyline using true 3D quadratic Bezier fillets.
   * Returns a denser 3D point array that projects smoothly from any camera angle.
   */
  function filletPolyline3D(pts, radius = 4.2, steps = 5) {
    if (!pts || pts.length < 3) return pts ? pts.slice() : [];
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const next = pts[i + 1];
      const v1x = prev.x - curr.x, v1y = prev.y - curr.y, v1z = prev.z - curr.z;
      const v2x = next.x - curr.x, v2y = next.y - curr.y, v2z = next.z - curr.z;
      const len1 = Math.hypot(v1x, v1y, v1z);
      const len2 = Math.hypot(v2x, v2y, v2z);
      const r = Math.min(radius, len1 * 0.42, len2 * 0.42);
      if (r < 0.15) {
        out.push(curr);
        continue;
      }
      const pStart = {
        x: curr.x + (v1x / len1) * r,
        y: curr.y + (v1y / len1) * r,
        z: curr.z + (v1z / len1) * r
      };
      const pEnd = {
        x: curr.x + (v2x / len2) * r,
        y: curr.y + (v2y / len2) * r,
        z: curr.z + (v2z / len2) * r
      };
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const u = 1 - t;
        out.push({
          x: u * u * pStart.x + 2 * u * t * curr.x + t * t * pEnd.x,
          y: u * u * pStart.y + 2 * u * t * curr.y + t * t * pEnd.y,
          z: u * u * pStart.z + 2 * u * t * curr.z + t * t * pEnd.z
        });
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  global.ACGenMath = {
    clamp,
    lerp,
    lerpRgb,
    rotY,
    createCamera3D,
    pushSubdividedTube,
    filletPolyline3D,
    drawRoundRect,
    drawVectorArrow,
    polylineLength,
    drawFlowDotsOnPolyline,
    PALETTE
  };
})(window);
