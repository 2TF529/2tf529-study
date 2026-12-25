/* =====================================================================
   AC Generator 3D Orbit Renderer (Experimental Standalone Module)
   Module: frontend/js/sims/ac_gen_3d_orbit.js
   Classic-script safe. Attaches window.ACGen3DOrbit.

   True right-handed 3D scene with full interactive orbit camera
   (yaw/pitch/zoom), Lambertian + Blinn-Phong lit 3D magnet boxes,
   seamless 2-pass depth-shaded copper coil & coaxial leads (zero ticks),
   silky-smooth camera-split continuous torus slip rings (zero jaggedness),
   leader-line callouts, floor drop shadows, and synchronized Φ(t)/e(t) scope.
   ===================================================================== */
(function (global) {
  'use strict';

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function norm3(v) {
    const len = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  }

  function dot3(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  function sub3(a, b) {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  }

  function rotY(p, th) {
    const c = Math.cos(th);
    const s = Math.sin(th);
    return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
  }

  function filletPolyline3D(pts, radius, steps) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const out = [pts[0]];
    for (let i = 1; i < n - 1; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const c = pts[i + 1];
      const v1 = sub3(a, b);
      const v2 = sub3(c, b);
      const l1 = Math.hypot(v1.x, v1.y, v1.z);
      const l2 = Math.hypot(v2.x, v2.y, v2.z);
      if (l1 < 0.001 || l2 < 0.001) {
        out.push(b);
        continue;
      }
      const r = Math.min(radius, l1 * 0.44, l2 * 0.44);
      const pStart = { x: b.x + (v1.x / l1) * r, y: b.y + (v1.y / l1) * r, z: b.z + (v1.z / l1) * r };
      const pEnd = { x: b.x + (v2.x / l2) * r, y: b.y + (v2.y / l2) * r, z: b.z + (v2.z / l2) * r };
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const u = 1 - t;
        out.push({
          x: u * u * pStart.x + 2 * u * t * b.x + t * t * pEnd.x,
          y: u * u * pStart.y + 2 * u * t * b.y + t * t * pEnd.y,
          z: u * u * pStart.z + 2 * u * t * b.z + t * t * pEnd.z
        });
      }
    }
    out.push(pts[n - 1]);
    return out;
  }

  function subdividePolyline3D(pts, maxSegLen) {
    if (pts.length < 2) return pts.slice();
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      const n = Math.max(1, Math.ceil(len / maxSegLen));
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        out.push({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) });
      }
    }
    return out;
  }

  function createOrbitCamera(originX, originY, yaw, pitch, scale, fov) {
    const cy = Math.cos(-yaw);
    const sy = Math.sin(-yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    function toCam(p) {
      const x1 = p.x * cy + p.z * sy;
      const z1 = -p.x * sy + p.z * cy;
      const y2 = p.y * cp - z1 * sp;
      const z2 = p.y * sp + z1 * cp;
      return { x: x1, y: y2, z: z2 };
    }

    function dirToCam(d) {
      const x1 = d.x * cy + d.z * sy;
      const z1 = -d.x * sy + d.z * cy;
      const y2 = d.y * cp - z1 * sp;
      const z2 = d.y * sp + z1 * cp;
      return { x: x1, y: y2, z: z2 };
    }

    function project(p) {
      const c = toCam(p);
      const denom = Math.max(180, fov - c.z);
      const persp = fov / denom;
      return {
        x: originX + c.x * scale * persp,
        y: originY - c.y * scale * persp,
        z: c.z,
        s: persp * scale
      };
    }

    return { toCam, dirToCam, project };
  }

  const LIGHT_CAM = norm3({ x: -0.40, y: 0.72, z: 0.56 });
  const HALF_CAM = norm3({ x: LIGHT_CAM.x, y: LIGHT_CAM.y, z: LIGHT_CAM.z + 1.0 });

  function shadeRGB(base, dark, litAmt, specAmt) {
    const r = clamp(Math.round(lerp(dark[0], base[0], litAmt) + 255 * specAmt), 0, 255);
    const g = clamp(Math.round(lerp(dark[1], base[1], litAmt) + 245 * specAmt), 0, 255);
    const b = clamp(Math.round(lerp(dark[2], base[2], litAmt) + 195 * specAmt), 0, 255);
    return `rgb(${r},${g},${b})`;
  }

  function pushBox(queue, cam, cx, cy, cz, hx, hy, hz, palette, opts) {
    const v = [
      { x: cx - hx, y: cy - hy, z: cz - hz },
      { x: cx + hx, y: cy - hy, z: cz - hz },
      { x: cx + hx, y: cy + hy, z: cz - hz },
      { x: cx - hx, y: cy + hy, z: cz - hz },
      { x: cx - hx, y: cy - hy, z: cz + hz },
      { x: cx + hx, y: cy - hy, z: cz + hz },
      { x: cx + hx, y: cy + hy, z: cz + hz },
      { x: cx - hx, y: cy + hy, z: cz + hz }
    ];
    const p = v.map(pt => cam.project(pt));
    const faces = [
      { idx: [4, 5, 6, 7], n: { x: 0, y: 0, z: 1 }, key: 'front' },
      { idx: [1, 0, 3, 2], n: { x: 0, y: 0, z: -1 }, key: 'back' },
      { idx: [5, 1, 2, 6], n: { x: 1, y: 0, z: 0 }, key: 'right' },
      { idx: [0, 4, 7, 3], n: { x: -1, y: 0, z: 0 }, key: 'left' },
      { idx: [7, 6, 2, 3], n: { x: 0, y: 1, z: 0 }, key: 'top' },
      { idx: [0, 1, 5, 4], n: { x: 0, y: -1, z: 0 }, key: 'bottom' }
    ];

    for (let f = 0; f < faces.length; f++) {
      const face = faces[f];
      const nc = cam.dirToCam(face.n);
      if (nc.z <= -0.02) continue;
      const pts = face.idx.map(k => p[k]);
      const avgZ = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25;
      const ndl = clamp(dot3(nc, LIGHT_CAM), 0, 1);
      const spec = Math.pow(clamp(dot3(nc, HALF_CAM), 0, 1), 20) * (opts && opts.spec != null ? opts.spec : 0.14);
      const lit = 0.40 + 0.60 * ndl;
      const fill = shadeRGB(palette.base, palette.dark, lit, spec);
      const edge = opts && opts.edge ? opts.edge : 'rgba(255,255,255,0.22)';
      let label = null;
      let labelScale = 1.0;
      if (opts && opts.label && opts.labelFaces && opts.labelFaces.indexOf(face.key) !== -1 && nc.z > 0.24) {
        label = opts.label;
        labelScale = (face.key === 'left' || face.key === 'right') ? 0.85 : 1.0;
      }
      queue.push({
        type: 'poly',
        z: avgZ + (opts && opts.zBias ? opts.zBias : 0),
        pts,
        fill,
        stroke: edge,
        lineWidth: opts && opts.lineWidth != null ? opts.lineWidth : 1.0,
        label,
        labelColor: (opts && opts.labelColor) || '#ffffff',
        labelAlpha: label ? clamp((nc.z - 0.20) / 0.35, 0, 1) * labelScale : 0,
        labelSize: 18 * labelScale
      });
    }
  }

  /*
   * Seamless 2-pass tube renderer:
   * Every segment emits its rim at `midZ - zRimOffset` and its core at `midZ + zRimOffset`.
   * Because rim ALWAYS sits slightly behind core on the same wire while staying well within
   * the turn-to-turn gap (7.8 units), ALL rims fuse into ONE continuous smooth outline and
   * ALL cores fuse into ONE silky metallic wire — ZERO dark scalloped ticks!
   */
  function pushTubeChain(queue, cam, pts3D, opts) {
    if (!pts3D || pts3D.length < 2) return 0;
    const base = opts.base || [246, 174, 45];
    const dark = opts.dark || [126, 62, 10];
    const rimColor = opts.rim || [92, 42, 8];
    const coreW = opts.coreW || 4.4;
    const rimW = opts.rimW || 6.2;
    const zMin = opts.zMin;
    const zSpan = opts.zSpan;
    const zRimOff = opts.zRimOff != null ? opts.zRimOff : 0.85;
    const drawFlow = !!(opts.flow && opts.flow.show);
    const flow = opts.flow;

    const proj = pts3D.map(pt => cam.project(pt));
    const vShade = proj.map((pt, i) => {
      const prev = proj[Math.max(0, i - 1)];
      const next = proj[Math.min(proj.length - 1, i + 1)];
      const d = clamp((pt.z - zMin) / zSpan, 0, 1);
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const tLen = Math.hypot(tx, ty) || 1;
      const nx = -ty / tLen;
      const ny = tx / tLen;
      const rimBias = 0.08 * clamp(Math.abs(nx * 0.4 + ny * 0.6), 0, 1);
      const lit = clamp(0.32 + 0.68 * d + rimBias, 0, 1);
      const spec = d > 0.35 ? Math.pow(clamp((d - 0.35) / 0.65, 0, 1), 1.45) * 0.22 : 0;
      return {
        d,
        core: shadeRGB(base, dark, lit, spec),
        rim: shadeRGB(rimColor, [44, 18, 4], clamp(0.35 + 0.65 * d, 0, 1), 0),
        specA: opts.highlight === false ? 0 : (d > 0.44 ? 0.34 * Math.pow(clamp((d - 0.44) / 0.56, 0, 1), 1.25) : 0)
      };
    });

    let acc = opts.accStart || 0;
    for (let i = 0; i < proj.length - 1; i++) {
      const p0 = proj[i];
      const p1 = proj[i + 1];
      const s0 = vShade[i];
      const s1 = vShade[i + 1];
      const midZ = (p0.z + p1.z) * 0.5 + (opts.zBias || 0);
      const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      const avgS = (p0.s + p1.s) * 0.5;
      const avgD = (s0.d + s1.d) * 0.5;
      const wScale = lerp(0.88, 1.05, avgD) * clamp(avgS, 0.72, 1.32);

      // Pass 1: rim behind
      queue.push({
        type: 'stroke',
        z: midZ - zRimOff,
        p0,
        p1,
        c0: s0.rim,
        c1: s1.rim,
        lw: rimW * wScale,
        cap: 'round'
      });

      // Pass 2: smooth metallic core + optional specular + optional flow dots
      queue.push({
        type: 'core',
        z: midZ + zRimOff,
        p0,
        p1,
        c0: s0.core,
        c1: s1.core,
        specA0: s0.specA,
        specA1: s1.specA,
        lw: coreW * wScale,
        cap: 'round',
        segLen,
        accStart: acc,
        flow: drawFlow ? flow : null,
        flowDotR: clamp(1.85 * avgS, 1.3, 2.7),
        flowAlpha: lerp(0.78, 1.0, avgD)
      });

      acc += segLen;
    }
    return acc;
  }

  /*
   * Silky-smooth 3D torus slip ring split analytically along the camera-space Z equator:
   * With `z1 = r * sin(a + yaw)`, the near semicircle (z1 >= 0) is u ∈ [0, π] and the far
   * semicircle (z1 <= 0) is u ∈ [π, 2π] with a = u - yaw.
   * Both arcs meet at the exact left/right silhouettes (|xB - xA| = 2*r*scale, NEVER zero!).
   */
  function pushSlipRing(queue, cam, ry, rRing, yaw) {
    const steps = 36;
    const centerCamZ = cam.toCam({ x: 0, y: ry, z: 0 }).z;

    const frontArc = [];
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * Math.PI;
      const a = u - yaw;
      frontArc.push(cam.project({ x: Math.cos(a) * rRing, y: ry, z: Math.sin(a) * rRing }));
    }

    const backArc = [];
    for (let i = 0; i <= steps; i++) {
      const u = Math.PI + (i / steps) * Math.PI;
      const a = u - yaw;
      backArc.push(cam.project({ x: Math.cos(a) * rRing, y: ry, z: Math.sin(a) * rRing }));
    }

    const avgS = cam.project({ x: 0, y: ry, z: 0 }).s;
    const rimW = 9.0 * clamp(avgS, 0.72, 1.32);
    const coreW = 6.2 * clamp(avgS, 0.72, 1.32);

    queue.push({
      type: 'ring_arc',
      z: centerCamZ - rRing * 0.55,
      pts: backArc,
      isFront: false,
      rimW,
      coreW
    });
    queue.push({
      type: 'ring_arc',
      z: centerCamZ + rRing * 0.55,
      pts: frontArc,
      isFront: true,
      rimW,
      coreW
    });
  }

  function drawVectorArrow2D(ctx, x0, y0, x1, y1, color, lw, head) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 3) return;
    const ux = dx / len;
    const uy = dy / len;
    const h = Math.min(head || 8, len * 0.45);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw || 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - ux * h * 0.6, y1 - uy * h * 0.6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - ux * h - uy * h * 0.46, y1 - uy * h + ux * h * 0.46);
    ctx.lineTo(x1 - ux * h + uy * h * 0.46, y1 - uy * h - ux * h * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCalloutPill(ctx, text, x, y, color, bg, border, align, vectorHat) {
    ctx.save();
    ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + (vectorHat ? 14 : 14);
    const ph = vectorHat ? 23 : 20;
    const px = align === 'left' ? x : align === 'right' ? x - pw : x - pw * 0.5;
    const py = y - ph * 0.5;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.1;
    drawRoundRect(ctx, px, py, pw, ph, 6);
    ctx.fill();
    ctx.stroke();

    const tx = px + pw * 0.5;
    const ty = py + ph * 0.5 + (vectorHat ? 2.5 : 0.5);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, tx, ty);

    if (vectorHat) {
      const hy = py + 5.5;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx - 4.5, hy);
      ctx.lineTo(tx + 4.5, hy);
      ctx.moveTo(tx + 2.0, hy - 2.1);
      ctx.lineTo(tx + 4.8, hy);
      ctx.lineTo(tx + 2.0, hy + 2.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGraphPanel(ctx, gx, gy, gw, gh, state, col, fmt) {
    const { omega, phi0, E0, t } = state;
    const isLight = !!col.light;
    ctx.save();
    ctx.fillStyle = isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.86)';
    ctx.strokeStyle = isLight ? 'rgba(148,163,184,0.45)' : 'rgba(100,116,139,0.42)';
    ctx.lineWidth = 1.2;
    drawRoundRect(ctx, gx, gy, gw, gh, 12);
    ctx.fill();
    ctx.stroke();

    const padX = 14;
    const innerW = gw - padX * 2;
    const mid1 = gy + gh * 0.29;
    const mid2 = gy + gh * 0.70;
    const amp = Math.min(26, gh * 0.13);
    const windowSec = Math.max(2.5, (Math.PI * 4) / Math.max(0.25, omega));
    const tEnd = t;
    const tStart = tEnd - windowSec;

    // Subtle vertical crosshair at current time t
    const nowX = gx + padX + innerW;
    ctx.strokeStyle = isLight ? 'rgba(100,116,139,0.22)' : 'rgba(148,163,184,0.22)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(nowX, gy + 26);
    ctx.lineTo(nowX, gy + gh - 26);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawTrace = (midY, valNow, labelText, color, fn, ampLabel) => {
      const plotX = gx + padX + 20;
      const plotW = Math.max(40, innerW - 20);
      ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(labelText, gx + padX, midY - amp - 14);

      // Peak dashed guide lines
      ctx.strokeStyle = isLight ? 'rgba(148,163,184,0.24)' : 'rgba(100,116,139,0.24)';
      ctx.lineWidth = 0.85;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(plotX, midY - amp);
      ctx.lineTo(plotX + plotW, midY - amp);
      ctx.moveTo(plotX, midY + amp);
      ctx.lineTo(plotX + plotW, midY + amp);
      ctx.stroke();
      ctx.setLineDash([]);

      // Zero axis
      ctx.strokeStyle = isLight ? 'rgba(100,116,139,0.34)' : 'rgba(148,163,184,0.34)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(plotX, midY);
      ctx.lineTo(plotX + plotW, midY);
      ctx.stroke();

      // Clean left-margin amplitude labels (never overlapped by wave!)
      ctx.font = '600 9px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = isLight ? 'rgba(71,85,105,0.72)' : 'rgba(148,163,184,0.78)';
      ctx.fillText(`+${ampLabel}`, plotX - 4, midY - amp);
      ctx.fillText(`0`, plotX - 4, midY);
      ctx.fillText(`−${ampLabel}`, plotX - 4, midY + amp);
      ctx.textAlign = 'left';

      // Wave curve
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const f = i / 90;
        const tt = lerp(tStart, tEnd, f);
        const px = plotX + f * plotW;
        const py = midY - fn(tt) * amp;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Active sample dot
      const dotY = midY - valNow * amp;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(nowX, dotY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isLight ? '#ffffff' : '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };

    drawTrace(
      mid1,
      Math.cos(omega * t),
      `Φ(t) = ${fmt(phi0 * Math.cos(omega * t), 2)} Wb`,
      col.cyan || '#0284c7',
      tt => Math.cos(omega * tt),
      'Φ₀'
    );

    ctx.strokeStyle = isLight ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx + padX, gy + gh * 0.49);
    ctx.lineTo(gx + padX + innerW, gy + gh * 0.49);
    ctx.stroke();

    drawTrace(
      mid2,
      Math.sin(omega * t),
      `e(t) = ${fmt(E0 * Math.sin(omega * t), 2)} V`,
      col.amber || '#d97706',
      tt => Math.sin(omega * tt),
      'E₀'
    );

    ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('e(t) trễ pha π/2 so với Φ(t)', gx + gw * 0.5, gy + gh - 12);
    ctx.restore();
  }

  function drawScene(ctx, w, h, state, col, helpers) {
    const fmt = (helpers && helpers.fmt) || ((v, d) => Number(v).toFixed(d || 0));
    const {
      omega = 1.0,
      B = 0.5,
      S = 0.1,
      N = 3,
      t = 0,
      flowS = 0,
      flowMode = 'current',
      yaw = -0.42,
      pitch = 0.28,
      zoom = 1.0,
      showGraph = true,
      showField = true,
      showLabels = true
    } = state;

    const isLight = !!col.light;
    const phi0 = N * B * S;
    const E0 = omega * phi0;
    const theta = omega * t;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const eNorm = Math.abs(sinT);
    const deg = (((theta * 180) / Math.PI) % 360 + 360) % 360;

    // 1. Clean studio backdrop
    const bgGrad = ctx.createRadialGradient(w * 0.40, h * 0.44, 28, w * 0.40, h * 0.44, Math.max(w, h) * 0.78);
    if (isLight) {
      bgGrad.addColorStop(0, '#ffffff');
      bgGrad.addColorStop(1, '#e6eff8');
    } else {
      bgGrad.addColorStop(0, '#14233d');
      bgGrad.addColorStop(1, '#08101e');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const compact = w < 640;
    const panelOn = showGraph && !compact;
    const gw = panelOn ? Math.min(242, Math.max(196, w * 0.28)) : 0;
    const sceneW = panelOn ? w - gw - 24 : w;
    const originX = sceneW * 0.5;
    const originY = h * 0.43;
    const baseScale = Math.min(sceneW / 425, h / 332) * zoom;
    const cam = createOrbitCamera(originX, originY, yaw, pitch, baseScale, 780);

    const zMin = -180;
    const zSpan = 360;

    const flowSign = flowMode === 'electron' ? -1 : 1;
    const flowOpts = {
      show: flowMode !== 'off',
      flowPos: flowSign * flowS,
      spacing: 25,
      fill: flowMode === 'electron' ? '#38bdf8' : '#fef08a',
      rim: flowMode === 'electron' ? '#0c4a6e' : '#92400e'
    };

    const queue = [];

    // 2. Floor bench grid & soft grounding drop shadows
    const floorY = -132;
    const gridN = 4;
    const gridStep = 46;
    for (let i = -gridN; i <= gridN; i++) {
      const c = i * gridStep;
      const pA = cam.project({ x: c, y: floorY, z: -gridN * gridStep });
      const pB = cam.project({ x: c, y: floorY, z: gridN * gridStep });
      const pC = cam.project({ x: -gridN * gridStep, y: floorY, z: c });
      const pD = cam.project({ x: gridN * gridStep, y: floorY, z: c });
      queue.push({
        type: 'line',
        z: (pA.z + pB.z) * 0.5 - 80,
        p0: pA,
        p1: pB,
        stroke: isLight ? 'rgba(100,116,139,0.13)' : 'rgba(148,163,184,0.11)',
        lw: 1
      });
      queue.push({
        type: 'line',
        z: (pC.z + pD.z) * 0.5 - 80,
        p0: pC,
        p1: pD,
        stroke: isLight ? 'rgba(100,116,139,0.13)' : 'rgba(148,163,184,0.11)',
        lw: 1
      });
    }

    // Soft elliptical shadows on the bench floor under N, S magnets and rotor
    const magX = 132;
    const magHx = 24;
    const magHy = 56;
    const magHz = 48;
    const shadowColor = isLight ? 'rgba(15,23,42,0.085)' : 'rgba(0,0,0,0.34)';
    [
      { x: -magX, z: 0, rx: 32, ry: 12 },
      { x: magX, z: 0, rx: 32, ry: 12 },
      { x: 0, z: 0, rx: 46, ry: 14 }
    ].forEach(sh => {
      const sp = cam.project({ x: sh.x, y: floorY + 0.5, z: sh.z });
      queue.push({
        type: 'shadow',
        z: sp.z - 65,
        x: sp.x,
        y: sp.y,
        rx: sh.rx * clamp(sp.s, 0.7, 1.4),
        ry: sh.ry * clamp(sp.s, 0.7, 1.4) * clamp(0.45 + Math.abs(Math.sin(pitch)) * 0.85, 0.45, 1.2),
        fill: shadowColor
      });
    });

    // 3. 3D N / S Magnet Poles
    pushBox(queue, cam, -magX, 4, 0, magHx, magHy, magHz, {
      base: [239, 68, 68],
      dark: [127, 29, 29]
    }, {
      label: 'N',
      labelFaces: ['front', 'back', 'left', 'right'],
      edge: 'rgba(255,255,255,0.26)',
      spec: 0.16
    });
    pushBox(queue, cam, magX, 4, 0, magHx, magHy, magHz, {
      base: [59, 130, 246],
      dark: [30, 58, 138]
    }, {
      label: 'S',
      labelFaces: ['front', 'back', 'left', 'right'],
      edge: 'rgba(255,255,255,0.26)',
      spec: 0.16
    });

    // 4. Uniform magnetic field B lines (cleaner spacing + B label separated from omega)
    if (showField) {
      const bAlpha = clamp(0.24 + 0.40 * (B / 1.5), 0.22, 0.68);
      const bColor = isLight ? `rgba(2,132,199,${bAlpha.toFixed(2)})` : `rgba(56,189,248,${bAlpha.toFixed(2)})`;
      for (const fy of [-30, -6, 18, 42]) {
        for (const fz of [-24, 0, 24]) {
          const a = cam.project({ x: -(magX - magHx - 2), y: fy, z: fz });
          const b = cam.project({ x: magX - magHx - 2, y: fy, z: fz });
          const mid = cam.project({ x: 10, y: fy, z: fz });
          queue.push({
            type: 'line',
            z: (a.z + b.z) * 0.5 - 3,
            p0: a,
            p1: b,
            stroke: bColor,
            lw: 1.2
          });
          if (fz === 0) {
            const tip = cam.project({ x: 24, y: fy, z: fz });
            queue.push({
              type: 'arrow',
              z: mid.z - 2.5,
              p0: mid,
              p1: tip,
              color: bColor,
              lw: 1.4,
              head: 7
            });
          }
        }
      }
      const bLblPt = cam.project({ x: 64, y: 66, z: 0 });
      queue.push({
        type: 'pill',
        z: bLblPt.z + 25,
        x: bLblPt.x,
        y: bLblPt.y,
        text: `B = ${fmt(B, 1)} T`,
        color: isLight ? '#0369a1' : '#7dd3fc',
        bg: isLight ? 'rgba(240,249,255,0.94)' : 'rgba(12,74,110,0.82)',
        border: isLight ? 'rgba(2,132,199,0.38)' : 'rgba(56,189,248,0.45)'
      });
    }

    // 5. Rotation axis (Y axis) dashed line + curved omega arrow cleanly above coil
    const axTop = cam.project({ x: 0, y: 92, z: 0 });
    const axBot = cam.project({ x: 0, y: -116, z: 0 });
    queue.push({
      type: 'line',
      z: (axTop.z + axBot.z) * 0.5 - 12,
      p0: axTop,
      p1: axBot,
      stroke: isLight ? 'rgba(71,85,105,0.48)' : 'rgba(148,163,184,0.44)',
      lw: 1.5,
      dash: [5, 5]
    });
    const wR = 19;
    const wPts = [];
    for (let i = 0; i <= 18; i++) {
      const ang = -0.35 + (i / 18) * (Math.PI * 1.45);
      wPts.push(cam.project({ x: Math.cos(ang) * wR, y: 84, z: Math.sin(ang) * wR }));
    }
    for (let i = 0; i < wPts.length - 1; i++) {
      queue.push({
        type: 'line',
        z: (wPts[i].z + wPts[i + 1].z) * 0.5 + 14,
        p0: wPts[i],
        p1: wPts[i + 1],
        stroke: isLight ? '#334155' : '#cbd5e1',
        lw: 1.85
      });
    }
    queue.push({
      type: 'arrow',
      z: wPts[wPts.length - 1].z + 14,
      p0: wPts[wPts.length - 2],
      p1: wPts[wPts.length - 1],
      color: isLight ? '#334155' : '#cbd5e1',
      lw: 1.85,
      head: 6.5
    });
    const wLbl = cam.project({ x: -wR - 11, y: 86, z: 0 });
    queue.push({
      type: 'text',
      z: wLbl.z + 16,
      x: wLbl.x,
      y: wLbl.y,
      text: 'ω',
      color: isLight ? '#1e293b' : '#e2e8f0',
      font: 'italic 700 13.5px "Be Vietnam Pro", serif'
    });

    // 6. Rotating multi-turn helical copper coil (clean uniform pitch — ZERO center kink!)
    const halfW = 54;
    const halfH = 42;
    const coilCenterY = 4;
    const turnCount = Math.max(1, Math.min(5, Math.round(N)));
    const turnGap = 9.2;
    const totalDepth = (turnCount - 1) * turnGap;
    const ring1Y = -66;
    const ring2Y = -98;
    const rRing = 25;

    const rawCoil = [];
    const lead1LocalX = -10;
    const lead2LocalX = 10;

    for (let k = 0; k < turnCount; k++) {
      const zOff = -totalDepth * 0.5 + k * turnGap;
      if (k === 0) {
        rawCoil.push({ x: lead1LocalX, y: coilCenterY - halfH, z: zOff });
      }
      rawCoil.push({ x: -halfW, y: coilCenterY - halfH, z: zOff });
      rawCoil.push({ x: -halfW, y: coilCenterY + halfH, z: zOff });
      rawCoil.push({ x: halfW, y: coilCenterY + halfH, z: zOff });
      rawCoil.push({ x: halfW, y: coilCenterY - halfH, z: zOff });
      if (k === turnCount - 1) {
        rawCoil.push({ x: lead2LocalX, y: coilCenterY - halfH, z: zOff });
      }
    }

    const coilFilleted = filletPolyline3D(rawCoil, 9.5, 6);
    const coilLocal = subdividePolyline3D(coilFilleted, 12);
    const coilWorld = coilLocal.map(p => rotY(p, theta));

    // Translucent coil area plane
    const qPts = [
      rotY({ x: -halfW + 3, y: coilCenterY - halfH + 3, z: 0 }, theta),
      rotY({ x: halfW - 3, y: coilCenterY - halfH + 3, z: 0 }, theta),
      rotY({ x: halfW - 3, y: coilCenterY + halfH - 3, z: 0 }, theta),
      rotY({ x: -halfW + 3, y: coilCenterY + halfH - 3, z: 0 }, theta)
    ].map(p => cam.project(p));
    const qZ = (qPts[0].z + qPts[1].z + qPts[2].z + qPts[3].z) * 0.25;
    queue.push({
      type: 'poly',
      z: qZ - 0.9,
      pts: qPts,
      fill: isLight
        ? `rgba(245,158,11,${(0.11 + 0.11 * Math.abs(cosT)).toFixed(3)})`
        : `rgba(251,191,36,${(0.10 + 0.11 * Math.abs(cosT)).toFixed(3)})`,
      stroke: isLight ? 'rgba(217,119,6,0.22)' : 'rgba(251,191,36,0.24)',
      lineWidth: 0.8
    });

    // Normal vector n with vector hat pill
    const nStart = cam.project(rotY({ x: 0, y: coilCenterY, z: 0 }, theta));
    const nEnd = cam.project(rotY({ x: 0, y: coilCenterY, z: 50 }, theta));
    queue.push({
      type: 'arrow',
      z: nEnd.z + 2.0,
      p0: nStart,
      p1: nEnd,
      color: '#10b981',
      lw: 2.8,
      head: 8.5
    });
    const nLbl = cam.project(rotY({ x: 0, y: coilCenterY + 3, z: 62 }, theta));
    queue.push({
      type: 'pill',
      z: nLbl.z + 3.0,
      x: nLbl.x,
      y: nLbl.y,
      text: 'n',
      color: '#047857',
      bg: isLight ? 'rgba(236,253,245,0.95)' : 'rgba(6,78,59,0.85)',
      border: 'rgba(16,185,129,0.58)',
      vectorHat: true
    });

    const coilAccEnd = pushTubeChain(queue, cam, coilWorld, {
      base: [246, 174, 45],
      dark: [130, 64, 10],
      rim: [92, 42, 8],
      coreW: 4.2,
      rimW: 5.8,
      zMin,
      zSpan,
      zRimOff: 0.32,
      flow: flowOpts,
      accStart: 0
    });

    // 7. Seamless coaxial leads (Lead 2 runs dead-center along rotation axis!)
    const lead1Raw = [
      { x: lead1LocalX, y: coilCenterY - halfH, z: -totalDepth * 0.5 },
      { x: lead1LocalX, y: ring1Y, z: -totalDepth * 0.5 },
      { x: -(rRing - 1.2), y: ring1Y, z: 0 }
    ];
    const lead2Raw = [
      { x: lead2LocalX, y: coilCenterY - halfH, z: totalDepth * 0.5 },
      { x: lead2LocalX, y: coilCenterY - halfH - 10, z: totalDepth * 0.5 },
      { x: 0, y: coilCenterY - halfH - 18, z: 0 },
      { x: 0, y: ring2Y, z: 0 },
      { x: rRing - 1.2, y: ring2Y, z: 0 }
    ];
    const lead1World = subdividePolyline3D(filletPolyline3D(lead1Raw, 7.8, 5), 11).map(p => rotY(p, theta));
    const lead2World = subdividePolyline3D(filletPolyline3D(lead2Raw, 7.8, 5), 11).map(p => rotY(p, theta));

    pushTubeChain(queue, cam, lead1World, {
      base: [242, 164, 36],
      dark: [124, 60, 10],
      rim: [88, 38, 8],
      coreW: 3.8,
      rimW: 5.3,
      zMin,
      zSpan,
      zRimOff: 0.32,
      flow: flowOpts,
      accStart: coilAccEnd
    });
    pushTubeChain(queue, cam, lead2World, {
      base: [242, 164, 36],
      dark: [124, 60, 10],
      rim: [88, 38, 8],
      coreW: 3.8,
      rimW: 5.3,
      zMin,
      zSpan,
      zRimOff: 0.32,
      flow: flowOpts,
      accStart: coilAccEnd
    });

    // Rotating weld lugs
    const lug1 = cam.project(rotY({ x: -(rRing - 1.5), y: ring1Y, z: 0 }, theta));
    const lug2 = cam.project(rotY({ x: rRing - 1.5, y: ring2Y, z: 0 }, theta));
    queue.push({ type: 'dot', z: lug1.z + 2.0, x: lug1.x, y: lug1.y, r: 3.2 * lug1.s, fill: '#fef08a', stroke: '#92400e', lw: 1.0 });
    queue.push({ type: 'dot', z: lug2.z + 2.0, x: lug2.x, y: lug2.y, r: 3.2 * lug2.s, fill: '#fef08a', stroke: '#92400e', lw: 1.0 });

    // 8. Silky-smooth continuous 3D torus slip rings (ZERO jaggedness!)
    pushSlipRing(queue, cam, ring1Y, rRing, yaw);
    pushSlipRing(queue, cam, ring2Y, rRing, yaw);

    // 9. Stationary Carbon Brushes + Brass Holders
    pushBox(queue, cam, -(rRing + 7.5), ring1Y, 0, 6.2, 5.0, 5.2, {
      base: [51, 65, 85],
      dark: [15, 23, 42]
    }, { edge: 'rgba(255,255,255,0.18)', spec: 0.24 });
    pushBox(queue, cam, -(rRing + 16), ring1Y, 0, 2.8, 6.5, 6.2, {
      base: [217, 150, 24],
      dark: [110, 68, 6]
    }, { edge: 'rgba(15,23,42,0.22)', spec: 0.36 });

    pushBox(queue, cam, rRing + 7.5, ring2Y, 0, 6.2, 5.0, 5.2, {
      base: [51, 65, 85],
      dark: [15, 23, 42]
    }, { edge: 'rgba(255,255,255,0.18)', spec: 0.24 });
    pushBox(queue, cam, rRing + 16, ring2Y, 0, 2.8, 6.5, 6.2, {
      base: [217, 150, 24],
      dark: [110, 68, 6]
    }, { edge: 'rgba(15,23,42,0.22)', spec: 0.36 });

    // Contact spark glows
    const sp1 = cam.project({ x: -(rRing + 1.2), y: ring1Y, z: 0 });
    const sp2 = cam.project({ x: rRing + 1.2, y: ring2Y, z: 0 });
    if (eNorm > 0.10) {
      queue.push({ type: 'glow', z: sp1.z + 3, x: sp1.x, y: sp1.y, r: (5 + 6 * eNorm) * sp1.s, color: `rgba(254,240,138,${(0.32 + 0.44 * eNorm).toFixed(2)})` });
      queue.push({ type: 'glow', z: sp2.z + 3, x: sp2.x, y: sp2.y, r: (5 + 6 * eNorm) * sp2.s, color: `rgba(254,240,138,${(0.32 + 0.44 * eNorm).toFixed(2)})` });
    }

    // 10. Seamless External Circuit Wires + Detailed Incandescent Bulb
    const wireL = [
      { x: -(rRing + 19), y: ring1Y, z: 0 },
      { x: -(rRing + 66), y: ring1Y, z: 0 },
      { x: -(rRing + 66), y: floorY + 8, z: 0 },
      { x: -13, y: floorY + 8, z: 0 }
    ];
    const wireR = [
      { x: rRing + 19, y: ring2Y, z: 0 },
      { x: rRing + 66, y: ring2Y, z: 0 },
      { x: rRing + 66, y: floorY + 8, z: 0 },
      { x: 13, y: floorY + 8, z: 0 }
    ];
    const wireLSub = subdividePolyline3D(filletPolyline3D(wireL, 9, 5), 16);
    const wireRSub = subdividePolyline3D(filletPolyline3D(wireR, 9, 5), 16);

    pushTubeChain(queue, cam, wireLSub, {
      base: isLight ? [100, 116, 139] : [148, 163, 184],
      dark: isLight ? [51, 65, 85] : [71, 85, 105],
      rim: isLight ? [51, 65, 85] : [30, 41, 59],
      coreW: 2.6,
      rimW: 4.0,
      zMin,
      zSpan,
      zRimOff: 0.6,
      highlight: false,
      flow: flowOpts,
      accStart: 0
    });
    pushTubeChain(queue, cam, wireRSub, {
      base: isLight ? [100, 116, 139] : [148, 163, 184],
      dark: isLight ? [51, 65, 85] : [71, 85, 105],
      rim: isLight ? [51, 65, 85] : [30, 41, 59],
      coreW: 2.6,
      rimW: 4.0,
      zMin,
      zSpan,
      zRimOff: 0.6,
      highlight: false,
      flow: flowOpts,
      accStart: 0
    });

    const bulbPt = cam.project({ x: 0, y: floorY + 8, z: 0 });
    const brightness = clamp(eNorm * eNorm * clamp(E0 / 0.25, 0.25, 1.35), 0, 1);
    queue.push({
      type: 'bulb',
      z: bulbPt.z + 3,
      x: bulbPt.x,
      y: bulbPt.y,
      r: 14 * clamp(bulbPt.s, 0.78, 1.25),
      brightness
    });

    // Crisp leader-line callouts (Vành 1, Vành 2, Chổi than)
    if (showLabels) {
      const r1Anchor = cam.project({ x: rRing + 2, y: ring1Y, z: 0 });
      const r1Pill = cam.project({ x: rRing + 46, y: ring1Y + 4, z: 0 });
      queue.push({
        type: 'leader',
        z: Math.max(r1Anchor.z, r1Pill.z) + 32,
        a: r1Anchor,
        b: r1Pill,
        stroke: isLight ? 'rgba(180,83,9,0.55)' : 'rgba(251,191,36,0.55)',
        dotColor: isLight ? '#d97706' : '#fbbf24',
        text: 'Vành 1',
        color: isLight ? '#92400e' : '#fde68a',
        bg: isLight ? 'rgba(255,251,235,0.95)' : 'rgba(120,53,15,0.82)',
        border: 'rgba(217,119,6,0.48)'
      });

      const r2Anchor = cam.project({ x: -(rRing + 2), y: ring2Y, z: 0 });
      const r2Pill = cam.project({ x: -(rRing + 48), y: ring2Y - 4, z: 0 });
      queue.push({
        type: 'leader',
        z: Math.max(r2Anchor.z, r2Pill.z) + 32,
        a: r2Anchor,
        b: r2Pill,
        stroke: isLight ? 'rgba(180,83,9,0.55)' : 'rgba(251,191,36,0.55)',
        dotColor: isLight ? '#d97706' : '#fbbf24',
        text: 'Vành 2',
        color: isLight ? '#92400e' : '#fde68a',
        bg: isLight ? 'rgba(255,251,235,0.95)' : 'rgba(120,53,15,0.82)',
        border: 'rgba(217,119,6,0.48)'
      });

      const bAnchor = cam.project({ x: -(rRing + 9), y: ring1Y + 5, z: 0 });
      const bPill = cam.project({ x: -(rRing + 48), y: ring1Y + 18, z: 0 });
      queue.push({
        type: 'leader',
        z: Math.max(bAnchor.z, bPill.z) + 32,
        a: bAnchor,
        b: bPill,
        stroke: isLight ? 'rgba(51,65,85,0.45)' : 'rgba(148,163,184,0.5)',
        dotColor: isLight ? '#334155' : '#cbd5e1',
        text: 'Chổi than',
        color: isLight ? '#1e293b' : '#e2e8f0',
        bg: isLight ? 'rgba(248,250,252,0.95)' : 'rgba(30,41,59,0.88)',
        border: isLight ? 'rgba(100,116,139,0.42)' : 'rgba(148,163,184,0.45)'
      });
    }

    // 11. Unified Painter's Algorithm Sort & Render Pass
    queue.sort((a, b) => a.z - b.z);

    for (let i = 0; i < queue.length; i++) {
      const it = queue[i];
      if (it.type === 'shadow') {
        ctx.save();
        ctx.fillStyle = it.fill;
        ctx.beginPath();
        ctx.ellipse(it.x, it.y, it.rx, it.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (it.type === 'poly') {
        const pts = it.pts;
        ctx.save();
        ctx.fillStyle = it.fill;
        ctx.strokeStyle = it.stroke;
        ctx.lineWidth = it.lineWidth;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
        ctx.closePath();
        ctx.fill();
        if (it.lineWidth > 0) ctx.stroke();
        if (it.label && it.labelAlpha > 0.05) {
          const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) * 0.25;
          const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) * 0.25;
          ctx.globalAlpha = it.labelAlpha;
          ctx.fillStyle = it.labelColor;
          ctx.font = `800 ${Math.round(it.labelSize)}px "Be Vietnam Pro", system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.label, cx, cy);
        }
        ctx.restore();
      } else if (it.type === 'line') {
        ctx.save();
        ctx.strokeStyle = it.stroke;
        ctx.lineWidth = it.lw;
        if (it.dash) ctx.setLineDash(it.dash);
        ctx.beginPath();
        ctx.moveTo(it.p0.x, it.p0.y);
        ctx.lineTo(it.p1.x, it.p1.y);
        ctx.stroke();
        ctx.restore();
      } else if (it.type === 'arrow') {
        drawVectorArrow2D(ctx, it.p0.x, it.p0.y, it.p1.x, it.p1.y, it.color, it.lw, it.head);
      } else if (it.type === 'stroke') {
        ctx.save();
        ctx.lineCap = it.cap;
        ctx.lineJoin = 'round';
        if (it.c0 === it.c1) {
          ctx.strokeStyle = it.c0;
        } else {
          const g = ctx.createLinearGradient(it.p0.x, it.p0.y, it.p1.x, it.p1.y);
          g.addColorStop(0, it.c0);
          g.addColorStop(1, it.c1);
          ctx.strokeStyle = g;
        }
        ctx.lineWidth = it.lw;
        ctx.beginPath();
        ctx.moveTo(it.p0.x, it.p0.y);
        ctx.lineTo(it.p1.x, it.p1.y);
        ctx.stroke();
        ctx.restore();
      } else if (it.type === 'core') {
        ctx.save();
        ctx.lineCap = it.cap;
        ctx.lineJoin = 'round';
        if (it.c0 === it.c1) {
          ctx.strokeStyle = it.c0;
        } else {
          const g = ctx.createLinearGradient(it.p0.x, it.p0.y, it.p1.x, it.p1.y);
          g.addColorStop(0, it.c0);
          g.addColorStop(1, it.c1);
          ctx.strokeStyle = g;
        }
        ctx.lineWidth = it.lw;
        ctx.beginPath();
        ctx.moveTo(it.p0.x, it.p0.y);
        ctx.lineTo(it.p1.x, it.p1.y);
        ctx.stroke();

        if (it.specA0 > 0.02 || it.specA1 > 0.02) {
          const sg = ctx.createLinearGradient(it.p0.x, it.p0.y, it.p1.x, it.p1.y);
          sg.addColorStop(0, `rgba(254,240,138,${it.specA0.toFixed(3)})`);
          sg.addColorStop(1, `rgba(254,240,138,${it.specA1.toFixed(3)})`);
          ctx.strokeStyle = sg;
          ctx.lineWidth = Math.max(0.9, it.lw * 0.24);
          ctx.beginPath();
          ctx.moveTo(it.p0.x, it.p0.y);
          ctx.lineTo(it.p1.x, it.p1.y);
          ctx.stroke();
        }

        if (it.flow && it.segLen > 0.2) {
          const sp = it.flow.spacing;
          const phase = ((it.flow.flowPos - it.accStart) % sp + sp) % sp;
          ctx.fillStyle = it.flow.fill;
          ctx.strokeStyle = it.flow.rim;
          ctx.lineWidth = 0.72;
          ctx.globalAlpha = it.flowAlpha;
          for (let p = phase; p < it.segLen; p += sp) {
            const f = p / it.segLen;
            ctx.beginPath();
            ctx.arc(lerp(it.p0.x, it.p1.x, f), lerp(it.p0.y, it.p1.y, f), it.flowDotR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      } else if (it.type === 'ring_arc') {
        const pts = it.pts;
        const leftPt = pts[0];
        const rightPt = pts[pts.length - 1];
        const xA = Math.min(leftPt.x, rightPt.x);
        const xB = Math.max(leftPt.x, rightPt.x);
        const midY = pts[Math.floor(pts.length * 0.5)].y;
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
        };
        ctx.save();
        ctx.lineJoin = 'round';

        // 1. Seamless outer rim gradient
        ctx.lineCap = 'butt';
        const rimG = ctx.createLinearGradient(xA, midY, xB, midY);
        rimG.addColorStop(0, '#78350f');
        rimG.addColorStop(0.5, it.isFront ? '#92400e' : '#4a1f06');
        rimG.addColorStop(1, '#78350f');
        ctx.strokeStyle = rimG;
        ctx.lineWidth = it.rimW;
        trace();
        ctx.stroke();

        // 2. Silky continuous metallic copper core
        ctx.lineCap = it.isFront ? 'round' : 'butt';
        const coreG = ctx.createLinearGradient(xA, midY, xB, midY);
        coreG.addColorStop(0, '#c26a0c');
        coreG.addColorStop(0.26, it.isFront ? '#ea9a19' : '#96480a');
        coreG.addColorStop(0.5, it.isFront ? '#fbbf24' : '#713208');
        coreG.addColorStop(0.74, it.isFront ? '#ea9a19' : '#96480a');
        coreG.addColorStop(1, '#c26a0c');
        ctx.strokeStyle = coreG;
        ctx.lineWidth = it.coreW;
        trace();
        ctx.stroke();

        // 3. Soft specular ribbon on front half
        if (it.isFront) {
          ctx.lineCap = 'round';
          const hiG = ctx.createLinearGradient(xA, midY, xB, midY);
          hiG.addColorStop(0, 'rgba(254,240,138,0)');
          hiG.addColorStop(0.32, 'rgba(254,240,138,0.42)');
          hiG.addColorStop(0.5, 'rgba(254,240,138,0.74)');
          hiG.addColorStop(0.68, 'rgba(254,240,138,0.42)');
          hiG.addColorStop(1, 'rgba(254,240,138,0)');
          ctx.strokeStyle = hiG;
          ctx.lineWidth = Math.max(1.1, it.coreW * 0.22);
          trace();
          ctx.stroke();
        }
        ctx.restore();
      } else if (it.type === 'dot') {
        ctx.save();
        ctx.fillStyle = it.fill;
        ctx.strokeStyle = it.stroke;
        ctx.lineWidth = it.lw;
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (it.type === 'glow') {
        ctx.save();
        const g = ctx.createRadialGradient(it.x, it.y, 1, it.x, it.y, it.r);
        g.addColorStop(0, it.color);
        g.addColorStop(1, 'rgba(254,240,138,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (it.type === 'bulb') {
        ctx.save();
        if (it.brightness > 0.04) {
          const haloR = it.r * (1.8 + 1.9 * it.brightness);
          const hg = ctx.createRadialGradient(it.x, it.y, it.r * 0.2, it.x, it.y, haloR);
          hg.addColorStop(0, `rgba(254,240,138,${(0.60 * it.brightness).toFixed(3)})`);
          hg.addColorStop(0.5, `rgba(251,191,36,${(0.24 * it.brightness).toFixed(3)})`);
          hg.addColorStop(1, 'rgba(251,191,36,0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(it.x, it.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
        const gg = ctx.createRadialGradient(it.x - it.r * 0.28, it.y - it.r * 0.28, it.r * 0.12, it.x, it.y, it.r);
        gg.addColorStop(0, it.brightness > 0.14 ? '#fef9c3' : (isLight ? '#ffffff' : '#475569'));
        gg.addColorStop(1, it.brightness > 0.14 ? '#f59e0b' : (isLight ? '#cbd5e1' : '#1e293b'));
        ctx.fillStyle = gg;
        ctx.strokeStyle = isLight ? '#475569' : '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Visible glowing filament coil inside glass bulb
        ctx.strokeStyle = it.brightness > 0.14 ? '#ffffff' : (isLight ? '#64748b' : '#94a3b8');
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(it.x - it.r * 0.26, it.y + it.r * 0.65);
        ctx.lineTo(it.x - it.r * 0.20, it.y + it.r * 0.05);
        ctx.lineTo(it.x - it.r * 0.08, it.y - it.r * 0.18);
        ctx.lineTo(it.x + it.r * 0.08, it.y + it.r * 0.02);
        ctx.lineTo(it.x + it.r * 0.20, it.y - it.r * 0.18);
        ctx.lineTo(it.x + it.r * 0.26, it.y + it.r * 0.65);
        ctx.stroke();

        // Screw socket base
        ctx.fillStyle = '#64748b';
        drawRoundRect(ctx, it.x - it.r * 0.42, it.y + it.r * 0.76, it.r * 0.84, it.r * 0.44, 2.5);
        ctx.fill();
        ctx.restore();
      } else if (it.type === 'leader') {
        ctx.save();
        ctx.strokeStyle = it.stroke;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(it.a.x, it.a.y);
        ctx.lineTo(it.b.x, it.b.y);
        ctx.stroke();
        ctx.fillStyle = it.dotColor;
        ctx.beginPath();
        ctx.arc(it.a.x, it.a.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawCalloutPill(ctx, it.text, it.b.x, it.b.y, it.color, it.bg, it.border, 'center', false);
      } else if (it.type === 'pill') {
        drawCalloutPill(ctx, it.text, it.x, it.y, it.color, it.bg, it.border, 'center', !!it.vectorHat);
      } else if (it.type === 'text') {
        ctx.save();
        ctx.fillStyle = it.color;
        ctx.font = it.font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.text, it.x, it.y);
        ctx.restore();
      }
    }

    // 12. Synchronized Phi(t) & e(t) oscilloscope panel
    if (panelOn) {
      drawGraphPanel(ctx, w - gw - 16, 18, gw, Math.min(268, h - 36), { omega, phi0, E0, t }, col, fmt);
    }

    // 13. Top-left orbit hint badge
    const yawDeg = Math.round((yaw * 180) / Math.PI);
    const pitchDeg = Math.round((pitch * 180) / Math.PI);
    drawCalloutPill(
      ctx,
      `Kéo để xoay 3D (${yawDeg}°, ${pitchDeg}°)`,
      14,
      24,
      isLight ? '#334155' : '#cbd5e1',
      isLight ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.78)',
      isLight ? 'rgba(148,163,184,0.42)' : 'rgba(100,116,139,0.42)',
      'left',
      false
    );

    return { phi0, E0, deg };
  }

  global.ACGen3DOrbit = { drawScene };
})(window);
