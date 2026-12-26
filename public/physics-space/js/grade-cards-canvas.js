/* =========================================================
   PhysicsSpace — Pure-code DPR-scaled 3D-style Canvas artworks
   for all 6 curriculum levels (KHTN, 10, 11, 12, CD, DH).
   - 100% transparent background (zero white cutout artifacts).
   - Shared by Homepage cards (.ref-qcard) AND Study Materials
     (sidebar thumbnail, hero banner, lesson page header).
   ========================================================= */
(() => {
  'use strict';

  const BASE_W = 240;
  const BASE_H = 200;

  function drawSphere3D(ctx, x, y, r, lightCol, midCol, darkCol) {
    const g = ctx.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.08, x, y, r);
    g.addColorStop(0, lightCol);
    g.addColorStop(0.55, midCol);
    g.addColorStop(1, darkCol);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.32, y - r * 0.32, r * 0.28, r * 0.16, -0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGlassOrbit(ctx, cx, cy, rx, ry, rot, dark) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Outer translucent glass tube stroke
    ctx.strokeStyle = dark ? 'rgba(125,211,252,0.42)' : 'rgba(56,189,248,0.48)';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Mid body gradient feel
    ctx.strokeStyle = dark ? 'rgba(186,230,253,0.52)' : 'rgba(186,230,253,0.75)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp inner specular rim
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, -Math.PI * 0.9, -Math.PI * 0.12);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 0.12, Math.PI * 0.85);
    ctx.stroke();

    ctx.restore();
  }

  function drawElectron(ctx, cx, cy, rx, ry, rot, angle, isWhite) {
    const lx = rx * Math.cos(angle);
    const ly = ry * Math.sin(angle);
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const ex = cx + lx * cosR - ly * sinR;
    const ey = cy + lx * sinR + ly * cosR;

    // Soft glow halo
    const halo = ctx.createRadialGradient(ex, ey, 1, ex, ey, 13);
    halo.addColorStop(0, isWhite ? 'rgba(255,255,255,0.75)' : 'rgba(56,189,248,0.68)');
    halo.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, 13, 0, Math.PI * 2);
    ctx.fill();

    if (isWhite) {
      drawSphere3D(ctx, ex, ey, 6.2, '#ffffff', '#e0f2fe', '#93c5fd');
    } else {
      drawSphere3D(ctx, ex, ey, 6.4, '#e0f2fe', '#38bdf8', '#0284c7');
    }
  }

  function drawSparkle(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const drawFns = {
    /* -------------------- KHTN -------------------- */
    KHTN(ctx, dark) {
      const glow = ctx.createRadialGradient(126, 108, 10, 126, 108, 96);
      glow.addColorStop(0, dark ? 'rgba(52,211,153,0.28)' : 'rgba(16,185,129,0.22)');
      glow.addColorStop(1, 'rgba(16,185,129,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      // Soft ground shadow
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.32)' : 'rgba(15,23,42,0.09)';
      ctx.beginPath(); ctx.ellipse(104, 166, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(176, 162, 26, 6, 0, 0, Math.PI * 2); ctx.fill();

      // Optical prism + dispersed rainbow rays (back right)
      ctx.save();
      ctx.translate(168, 58);
      const rays = ['#fb7185', '#fbbf24', '#34d399', '#38bdf8'];
      rays.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.globalAlpha = dark ? 0.8 : 0.72;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(8, 0 + i * 3);
        ctx.lineTo(54, -8 + i * 9);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      // Incoming white ray
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-36, 12); ctx.lineTo(-10, 4); ctx.stroke();

      const pg = ctx.createLinearGradient(-22, -24, 24, 22);
      pg.addColorStop(0, dark ? 'rgba(241,245,249,0.52)' : 'rgba(255,255,255,0.92)');
      pg.addColorStop(0.55, dark ? 'rgba(110,231,183,0.34)' : 'rgba(167,243,208,0.68)');
      pg.addColorStop(1, dark ? 'rgba(16,185,129,0.38)' : 'rgba(52,211,153,0.55)');
      ctx.fillStyle = pg;
      ctx.strokeStyle = dark ? 'rgba(167,243,208,0.85)' : 'rgba(5,150,105,0.55)';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(29, 22); ctx.lineTo(-27, 19); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Facet highlight
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(2, 20); ctx.lineTo(-27, 19); ctx.closePath(); ctx.fill();
      ctx.restore();

      // 3D Glass Erlenmeyer Flask (center-left)
      ctx.save();
      ctx.translate(102, 108);
      const traceFlask = () => {
        ctx.beginPath();
        ctx.moveTo(-14, -56);
        ctx.lineTo(-14, -22);
        ctx.lineTo(-44, 42);
        ctx.quadraticCurveTo(-48, 55, -34, 55);
        ctx.lineTo(34, 55);
        ctx.quadraticCurveTo(48, 55, 44, 42);
        ctx.lineTo(14, -22);
        ctx.lineTo(14, -56);
        ctx.closePath();
      };
      ctx.save();
      traceFlask();
      ctx.clip();
      const fg = ctx.createLinearGradient(-44, 0, 44, 0);
      fg.addColorStop(0, dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.78)');
      fg.addColorStop(0.5, dark ? 'rgba(255,255,255,0.06)' : 'rgba(236,253,245,0.5)');
      fg.addColorStop(1, dark ? 'rgba(16,185,129,0.22)' : 'rgba(167,243,208,0.62)');
      ctx.fillStyle = fg;
      ctx.fillRect(-54, -64, 108, 128);

      // Emerald liquid
      const lg = ctx.createLinearGradient(0, 0, 0, 56);
      lg.addColorStop(0, '#34d399');
      lg.addColorStop(0.55, '#10b981');
      lg.addColorStop(1, '#047857');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-50, 8);
      ctx.quadraticCurveTo(-18, -2, 0, 8);
      ctx.quadraticCurveTo(18, 18, 50, 6);
      ctx.lineTo(50, 60); ctx.lineTo(-50, 60); ctx.closePath();
      ctx.fill();

      // Liquid surface sheen
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.beginPath(); ctx.ellipse(0, 9, 28, 5.5, 0, 0, Math.PI * 2); ctx.fill();

      // Bubbles
      drawSphere3D(ctx, -14, 34, 5.2, '#ffffff', '#a7f3d0', '#10b981');
      drawSphere3D(ctx, 11, 24, 4, '#ffffff', '#a7f3d0', '#10b981');
      drawSphere3D(ctx, 19, 41, 6, '#ffffff', '#6ee7b7', '#059669');
      drawSphere3D(ctx, -3, 18, 3.2, '#ffffff', '#a7f3d0', '#10b981');
      ctx.restore();

      traceFlask();
      ctx.strokeStyle = dark ? 'rgba(167,243,208,0.88)' : 'rgba(4,120,87,0.72)';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Glass rim pill
      const rg = ctx.createLinearGradient(-20, -56, 20, -56);
      rg.addColorStop(0, '#d1fae5'); rg.addColorStop(0.5, '#ffffff'); rg.addColorStop(1, '#6ee7b7');
      ctx.fillStyle = rg;
      ctx.strokeStyle = dark ? 'rgba(167,243,208,0.85)' : 'rgba(4,120,87,0.68)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-20, -61, 40, 9, 4.5); ctx.fill(); ctx.stroke();

      // Side specular streak
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-27, 36); ctx.lineTo(-10, -10); ctx.stroke();
      ctx.restore();

      // Rising floating bubbles outside flask
      drawSphere3D(ctx, 94, 34, 5, '#ffffff', '#a7f3d0', '#10b981');
      drawSphere3D(ctx, 110, 22, 3.8, '#ffffff', '#d1fae5', '#34d399');

      // 3D Magnifying Glass (front right)
      ctx.save();
      ctx.translate(174, 128);
      ctx.rotate(-0.55);
      // Handle
      const hg = ctx.createLinearGradient(-5, 22, 5, 22);
      hg.addColorStop(0, '#065f46'); hg.addColorStop(0.5, '#34d399'); hg.addColorStop(1, '#047857');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.roundRect(-6, 22, 12, 36, 6); ctx.fill();
      // Metallic collar
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.roundRect(-4.5, 19, 9, 7, 2); ctx.fill();
      // Glass lens
      const magG = ctx.createRadialGradient(-7, -7, 2, 0, 0, 24);
      magG.addColorStop(0, 'rgba(255,255,255,0.92)');
      magG.addColorStop(0.65, dark ? 'rgba(56,189,248,0.28)' : 'rgba(186,230,253,0.52)');
      magG.addColorStop(1, dark ? 'rgba(14,165,233,0.38)' : 'rgba(56,189,248,0.42)');
      ctx.fillStyle = magG;
      ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = dark ? '#e2e8f0' : '#0f766e';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 15.5, -2.5, -1.35); ctx.stroke();
      ctx.restore();

      drawSparkle(ctx, 48, 56, 7, dark ? '#6ee7b7' : '#10b981');
    },

    /* -------------------- LỚP 10 -------------------- */
    '10'(ctx, dark) {
      const glow = ctx.createRadialGradient(122, 108, 12, 122, 108, 98);
      glow.addColorStop(0, dark ? 'rgba(251,191,36,0.26)' : 'rgba(245,158,11,0.22)');
      glow.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      // Ground shadow
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.34)' : 'rgba(15,23,42,0.09)';
      ctx.beginPath(); ctx.ellipse(122, 170, 88, 9, 0, 0, Math.PI * 2); ctx.fill();

      // Parabolic projectile arc
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(252,211,77,0.75)' : 'rgba(217,119,6,0.62)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(28, 146);
      ctx.quadraticCurveTo(106, -4, 198, 92);
      ctx.stroke();
      ctx.setLineDash([]);
      // Glowing trail dots
      [[52, 102, 4], [84, 66, 5], [122, 54, 6], [160, 62, 5]].forEach(([x, y, r]) => {
        drawSphere3D(ctx, x, y, r, '#fef3c7', '#fbbf24', '#d97706');
      });
      // Main flying projectile ball
      drawSphere3D(ctx, 194, 88, 12, '#fef08a', '#f59e0b', '#b45309');
      // Velocity vector arrow
      ctx.strokeStyle = '#ef4444'; ctx.fillStyle = '#ef4444';
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(194, 88); ctx.lineTo(222, 114); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(225, 117); ctx.lineTo(213, 114); ctx.lineTo(221, 105); ctx.closePath(); ctx.fill();
      ctx.restore();

      // 3D Inclined ramp
      ctx.save();
      // Back side thickness
      ctx.fillStyle = dark ? '#78350f' : '#d97706';
      ctx.beginPath();
      ctx.moveTo(32, 166); ctx.lineTo(176, 166); ctx.lineTo(176, 152); ctx.lineTo(148, 96); ctx.closePath();
      ctx.fill();
      // Front face
      const rmpG = ctx.createLinearGradient(32, 100, 168, 168);
      rmpG.addColorStop(0, '#fde68a');
      rmpG.addColorStop(0.55, '#fbbf24');
      rmpG.addColorStop(1, '#d97706');
      ctx.fillStyle = rmpG;
      ctx.strokeStyle = dark ? '#fef3c7' : '#92400e';
      ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(28, 168); ctx.lineTo(164, 168); ctx.lineTo(164, 102); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Sliding glossy block on ramp
      ctx.translate(104, 121);
      ctx.rotate(-0.45);
      // 3D top face
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.moveTo(-18, -16); ctx.lineTo(-10, -24); ctx.lineTo(24, -24); ctx.lineTo(18, -16); ctx.closePath(); ctx.fill();
      // 3D right side
      ctx.fillStyle = '#0284c7';
      ctx.beginPath(); ctx.moveTo(18, -16); ctx.lineTo(24, -24); ctx.lineTo(24, 6); ctx.lineTo(18, 14); ctx.closePath(); ctx.fill();
      // Front face
      const blkG = ctx.createLinearGradient(-18, -16, 18, 14);
      blkG.addColorStop(0, '#7dd3fc'); blkG.addColorStop(1, '#0369a1');
      ctx.fillStyle = blkG;
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-18, -16, 36, 30, 5); ctx.fill(); ctx.stroke();
      // Force arrow pulling up ramp
      ctx.strokeStyle = '#10b981'; ctx.fillStyle = '#10b981'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(20, -2); ctx.lineTo(50, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(55, -2); ctx.lineTo(44, -8); ctx.lineTo(44, 4); ctx.closePath(); ctx.fill();
      ctx.restore();

      // Hanging coil spring (top left)
      ctx.save();
      ctx.strokeStyle = dark ? '#fde68a' : '#b45309';
      ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(34, 18); ctx.lineTo(66, 18); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(50, 18); ctx.lineTo(50, 26);
      for (let i = 0; i < 4; i++) {
        ctx.lineTo(i % 2 === 0 ? 40 : 60, 32 + i * 9);
      }
      ctx.lineTo(50, 68);
      ctx.stroke();
      drawSphere3D(ctx, 50, 77, 10, '#fee2e2', '#f87171', '#b91c1c');
      ctx.restore();

      drawSparkle(ctx, 206, 38, 7.5, dark ? '#fde68a' : '#f59e0b');
    },

    /* -------------------- LỚP 11 -------------------- */
    '11'(ctx, dark) {
      const glow = ctx.createRadialGradient(120, 104, 12, 120, 104, 98);
      glow.addColorStop(0, dark ? 'rgba(167,139,250,0.32)' : 'rgba(139,92,246,0.22)');
      glow.addColorStop(1, 'rgba(139,92,246,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      // Soft shadow
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.3)' : 'rgba(76,29,149,0.09)';
      ctx.beginPath(); ctx.ellipse(120, 168, 86, 8, 0, 0, Math.PI * 2); ctx.fill();

      // Axis line
      ctx.strokeStyle = dark ? 'rgba(221,214,254,0.3)' : 'rgba(109,40,217,0.2)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(22, 114); ctx.lineTo(220, 114); ctx.stroke();
      ctx.setLineDash([]);

      // Translucent wave fill ribbon
      const wFill = ctx.createLinearGradient(0, 66, 0, 158);
      wFill.addColorStop(0, dark ? 'rgba(167,139,250,0.36)' : 'rgba(139,92,246,0.28)');
      wFill.addColorStop(0.5, 'rgba(139,92,246,0.04)');
      wFill.addColorStop(1, dark ? 'rgba(56,189,248,0.32)' : 'rgba(56,189,248,0.24)');
      ctx.fillStyle = wFill;
      ctx.beginPath();
      ctx.moveTo(22, 114);
      for (let x = 22; x <= 218; x += 4) {
        ctx.lineTo(x, 114 - Math.sin((x - 22) * 0.062) * 40);
      }
      ctx.lineTo(218, 114);
      ctx.closePath();
      ctx.fill();

      // Secondary harmonic cyan wave
      ctx.strokeStyle = dark ? 'rgba(103,232,249,0.75)' : 'rgba(14,165,233,0.72)';
      ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 22; x <= 218; x += 3) {
        const y = 114 - Math.cos((x - 22) * 0.056) * 28;
        if (x === 22) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Main 3D violet wave
      const wg = ctx.createLinearGradient(22, 70, 218, 154);
      wg.addColorStop(0, '#c084fc');
      wg.addColorStop(0.5, '#7c3aed');
      wg.addColorStop(1, '#4f46e5');
      ctx.strokeStyle = wg;
      ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 22; x <= 218; x += 3) {
        const y = 114 - Math.sin((x - 22) * 0.062) * 40;
        if (x === 22) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Wave inner highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 22; x <= 218; x += 3) {
        const y = 112 - Math.sin((x - 22) * 0.062) * 40;
        if (x === 22) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Crest glowing spheres
      drawSphere3D(ctx, 47, 74, 8, '#f5f3ff', '#a78bfa', '#6d28d9');
      drawSphere3D(ctx, 149, 74, 8, '#e0f2fe', '#38bdf8', '#0284c7');

      // 3D Phasor Circle (top left)
      ctx.save();
      ctx.translate(64, 46);
      ctx.strokeStyle = dark ? 'rgba(196,181,253,0.75)' : 'rgba(109,40,217,0.55)';
      ctx.fillStyle = dark ? 'rgba(139,92,246,0.18)' : 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ec4899'; ctx.fillStyle = '#ec4899'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -13); ctx.stroke();
      drawSphere3D(ctx, 18, -15, 5.2, '#fce7f3', '#f472b6', '#be185d');
      ctx.restore();

      // Glowing Lightning Bolt / Electric field badge (top right)
      ctx.save();
      ctx.translate(184, 46);
      const boltG = ctx.createLinearGradient(-12, -26, 14, 24);
      boltG.addColorStop(0, '#fef08a');
      boltG.addColorStop(0.55, '#f59e0b');
      boltG.addColorStop(1, '#ea580c');
      ctx.fillStyle = boltG;
      ctx.strokeStyle = dark ? '#fef9c3' : '#9a3412';
      ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(4, -26); ctx.lineTo(-14, 2); ctx.lineTo(-1, 2);
      ctx.lineTo(-6, 26); ctx.lineTo(15, -4); ctx.lineTo(2, -4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // Capacitor plates (bottom center-right)
      ctx.save();
      ctx.translate(168, 152);
      ctx.strokeStyle = dark ? '#c4b5fd' : '#5b21b6';
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-6, 0); ctx.moveTo(6, 0); ctx.lineTo(26, 0); ctx.stroke();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(-6, 14); ctx.moveTo(6, -14); ctx.lineTo(6, 14); ctx.stroke();
      ctx.restore();

      drawSparkle(ctx, 114, 28, 7, dark ? '#ddd6fe' : '#8b5cf6');
    },

    /* -------------------- LỚP 12 (Exact pure-code 3D recreation of Atom + Magnet + Thermometer) -------------------- */
    '12'(ctx, dark) {
      // Soft sky ambient glow (100% transparent outside!)
      const glow = ctx.createRadialGradient(124, 96, 12, 124, 96, 102);
      glow.addColorStop(0, dark ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.22)');
      glow.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      // Subtle grounded shadows (transparent soft alpha)
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.32)' : 'rgba(14,116,144,0.12)';
      ctx.beginPath(); ctx.ellipse(126, 152, 48, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(62, 168, 36, 9, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(186, 164, 30, 8, 0.55, 0, Math.PI * 2); ctx.fill();

      // ===== 1. 3D GLASS ATOM (top-center) =====
      const ax = 124, ay = 82;
      // Back translucent orbits
      drawGlassOrbit(ctx, ax, ay, 58, 25, -0.58, dark);
      drawGlassOrbit(ctx, ax, ay, 58, 25, 0.58, dark);
      drawGlassOrbit(ctx, ax, ay, 24, 58, 0.0, dark);

      // Proton / Neutron 3D Cluster (nucleus)
      const nucleons = [
        [-10, -10, 9.2, '#f8fafc', '#e0f2fe', '#94a3b8'],
        [ 10,  -9, 9.4, '#bae6fd', '#38bdf8', '#0284c7'],
        [  0, -14, 9.0, '#ffffff', '#dbeafe', '#93c5fd'],
        [-12,   4, 9.4, '#93c5fd', '#3b82f6', '#1d4ed8'],
        [ 11,   6, 9.5, '#f0f9ff', '#e0f2fe', '#94a3b8'],
        [  0,  12, 9.2, '#60a5fa', '#2563eb', '#1e40af'],
        [ -7,  11, 8.8, '#ffffff', '#e0f2fe', '#93c5fd'],
        [  0,   0, 10.6, '#cffafe', '#22d3ee', '#0284c7']
      ];
      nucleons.forEach(([ox, oy, r, c1, c2, c3]) => {
        drawSphere3D(ctx, ax + ox, ay + oy, r, c1, c2, c3);
      });

      // Glowing Orbiting Electrons
      drawElectron(ctx, ax, ay, 58, 25, -0.58, 0.4, false);
      drawElectron(ctx, ax, ay, 58, 25, -0.58, 3.6, true);
      drawElectron(ctx, ax, ay, 58, 25, 0.58, 2.35, false);
      drawElectron(ctx, ax, ay, 24, 58, 0.0, -1.05, false);
      drawElectron(ctx, ax, ay, 24, 58, 0.0, 2.05, true);

      // ===== 2. 3D HORSESHOE MAGNET (bottom-left) =====
      ctx.save();
      ctx.translate(58, 146);
      ctx.rotate(-0.42);
      ctx.scale(0.92, 0.92);

      // Smooth translucent magnetic field lines
      ctx.strokeStyle = dark ? 'rgba(186,230,253,0.45)' : 'rgba(56,189,248,0.48)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const s = i * 6;
        ctx.beginPath();
        ctx.moveTo(26 + s, -12);
        ctx.bezierCurveTo(46 + s * 1.4, -12, 46 + s * 1.4, 18, 26 + s, 18);
        ctx.stroke();
      }

      // 3D Extruded Bottom Depth — Red half (N pole)
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(16, -18); ctx.lineTo(-4, -18);
      ctx.arc(-4, 4, 22, -Math.PI / 2, Math.PI, true);
      ctx.lineTo(-12, 4);
      ctx.arc(-4, 4, 8, Math.PI, -Math.PI / 2, false);
      ctx.lineTo(16, -4); ctx.closePath();
      ctx.fill();

      // 3D Extruded Bottom Depth — Blue half (S pole)
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(-26, 4);
      ctx.arc(-4, 4, 22, Math.PI, Math.PI / 2, true);
      ctx.lineTo(16, 26); ctx.lineTo(16, 12); ctx.lineTo(-4, 12);
      ctx.arc(-4, 4, 8, Math.PI / 2, Math.PI, false);
      ctx.closePath();
      ctx.fill();

      // Top glossy Red half (N pole)
      const redG = ctx.createLinearGradient(-28, -24, 16, -4);
      redG.addColorStop(0, '#fca5a5');
      redG.addColorStop(0.35, '#ef4444');
      redG.addColorStop(1, '#b91c1c');
      ctx.fillStyle = redG;
      ctx.beginPath();
      ctx.moveTo(16, -24); ctx.lineTo(-4, -24);
      ctx.arc(-4, -2, 22, -Math.PI / 2, Math.PI, true);
      ctx.lineTo(-12, -2);
      ctx.arc(-4, -2, 8, Math.PI, -Math.PI / 2, false);
      ctx.lineTo(16, -10); ctx.closePath();
      ctx.fill();

      // Top glossy Blue half (S pole)
      const blueG = ctx.createLinearGradient(-28, 2, 16, 20);
      blueG.addColorStop(0, '#93c5fd');
      blueG.addColorStop(0.4, '#3b82f6');
      blueG.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = blueG;
      ctx.beginPath();
      ctx.moveTo(-26, -2);
      ctx.arc(-4, -2, 22, Math.PI, Math.PI / 2, true);
      ctx.lineTo(16, 20); ctx.lineTo(16, 6); ctx.lineTo(-4, 6);
      ctx.arc(-4, -2, 8, Math.PI / 2, Math.PI, false);
      ctx.closePath();
      ctx.fill();

      // Metallic silver pole tips
      const tipG1 = ctx.createLinearGradient(16, -24, 28, -10);
      tipG1.addColorStop(0, '#f8fafc'); tipG1.addColorStop(0.5, '#cbd5e1'); tipG1.addColorStop(1, '#64748b');
      ctx.fillStyle = tipG1;
      ctx.beginPath(); ctx.roundRect(15, -24, 13, 14, 2.5); ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.roundRect(15, -10, 13, 6, 1.5); ctx.fill();

      const tipG2 = ctx.createLinearGradient(16, 6, 28, 20);
      tipG2.addColorStop(0, '#f8fafc'); tipG2.addColorStop(0.5, '#cbd5e1'); tipG2.addColorStop(1, '#64748b');
      ctx.fillStyle = tipG2;
      ctx.beginPath(); ctx.roundRect(15, 6, 13, 14, 2.5); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.roundRect(15, 20, 13, 6, 1.5); ctx.fill();

      // Gloss highlight on magnet curve
      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-4, -2, 18.5, -Math.PI * 0.9, -Math.PI * 0.52); ctx.stroke();
      ctx.restore();

      // ===== 3. 3D GLASS THERMOMETER (bottom-right) =====
      ctx.save();
      ctx.translate(184, 148);
      ctx.rotate(0.72);
      ctx.scale(0.95, 0.95);

      // Outer glass body
      const thG = ctx.createLinearGradient(-10, 0, 10, 0);
      thG.addColorStop(0, dark ? 'rgba(226,232,240,0.45)' : 'rgba(255,255,255,0.94)');
      thG.addColorStop(0.55, dark ? 'rgba(186,230,253,0.28)' : 'rgba(224,242,254,0.82)');
      thG.addColorStop(1, dark ? 'rgba(125,211,252,0.42)' : 'rgba(148,163,184,0.48)');
      ctx.fillStyle = thG;
      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.65)' : 'rgba(148,163,184,0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-8.5, -36, 17, 54, 8.5); ctx.fill(); ctx.stroke();

      // Tick marks
      ctx.strokeStyle = dark ? 'rgba(226,232,240,0.55)' : 'rgba(71,85,105,0.45)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const ty = -26 + i * 6.5;
        ctx.beginPath(); ctx.moveTo(2, ty); ctx.lineTo(i % 2 === 0 ? 6.5 : 4.8, ty); ctx.stroke();
      }

      // Red mercury stem
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.roundRect(-2.8, -14, 5.6, 36, 2.8); ctx.fill();

      // Glossy ruby-red bulb
      drawSphere3D(ctx, 0, 22, 11.5, '#fecaca', '#ef4444', '#b91c1c');

      // Glass tube specular shine
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4.8, -28); ctx.lineTo(-4.8, 10); ctx.stroke();
      ctx.restore();
    },

    /* -------------------- CHUYÊN ĐỀ -------------------- */
    CD(ctx, dark) {
      const glow = ctx.createRadialGradient(120, 104, 10, 120, 104, 98);
      glow.addColorStop(0, dark ? 'rgba(45,212,191,0.3)' : 'rgba(20,184,166,0.22)');
      glow.addColorStop(1, 'rgba(20,184,166,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      // Shadow
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.3)' : 'rgba(15,118,110,0.1)';
      ctx.beginPath(); ctx.ellipse(122, 168, 76, 8, 0, 0, Math.PI * 2); ctx.fill();

      // Ringed planet (upper right)
      ctx.save();
      ctx.translate(166, 62);
      // Back half of ring
      ctx.strokeStyle = dark ? 'rgba(153,246,228,0.62)' : 'rgba(13,148,136,0.52)';
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 44, 13, -0.32, Math.PI, Math.PI * 2); ctx.stroke();
      // Planet sphere
      drawSphere3D(ctx, 0, 0, 23, '#ccfbf1', '#14b8a6', '#115e59');
      // Front half of ring
      ctx.strokeStyle = dark ? '#99f6e4' : '#5eead4';
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 44, 13, -0.32, 0, Math.PI); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, -1, 44, 13, -0.32, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.restore();

      // 3D Isometric Crystal Cube (center-left)
      ctx.save();
      ctx.translate(88, 108);
      const R = 42;
      // Top face
      const topG = ctx.createLinearGradient(-R, -R, R, 0);
      topG.addColorStop(0, '#ccfbf1'); topG.addColorStop(1, '#5eead4');
      ctx.fillStyle = topG;
      ctx.strokeStyle = dark ? '#e2e8f0' : '#0f766e';
      ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -R); ctx.lineTo(R * 0.9, -R * 0.48); ctx.lineTo(0, 4); ctx.lineTo(-R * 0.9, -R * 0.48);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Left face
      const leftG = ctx.createLinearGradient(-R, 0, 0, R);
      leftG.addColorStop(0, '#2dd4bf'); leftG.addColorStop(1, '#0d9488');
      ctx.fillStyle = leftG;
      ctx.beginPath();
      ctx.moveTo(-R * 0.9, -R * 0.48); ctx.lineTo(0, 4); ctx.lineTo(0, R + 4); ctx.lineTo(-R * 0.9, R * 0.52);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Right face
      const rightG = ctx.createLinearGradient(0, 0, R, R);
      rightG.addColorStop(0, '#0f766e'); rightG.addColorStop(1, '#115e59');
      ctx.fillStyle = rightG;
      ctx.beginPath();
      ctx.moveTo(R * 0.9, -R * 0.48); ctx.lineTo(0, 4); ctx.lineTo(0, R + 4); ctx.lineTo(R * 0.9, R * 0.52);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Inner glowing vertices
      [[0, -R], [0, 4], [-R * 0.9, -R * 0.48], [R * 0.9, -R * 0.48], [0, R + 4]].forEach(([vx, vy]) => {
        drawSphere3D(ctx, vx, vy, 5.2, '#ffffff', '#99f6e4', '#0d9488');
      });
      ctx.restore();

      // Stars & sparkles
      drawSparkle(ctx, 44, 42, 8, dark ? '#99f6e4' : '#0d9488');
      drawSparkle(ctx, 198, 132, 9, dark ? '#5eead4' : '#14b8a6');
      drawSparkle(ctx, 146, 152, 5.5, dark ? '#ccfbf1' : '#0f766e');
    },

    /* -------------------- ĐẠI HỌC -------------------- */
    DH(ctx, dark) {
      const glow = ctx.createRadialGradient(120, 102, 12, 120, 102, 98);
      glow.addColorStop(0, dark ? 'rgba(251,113,133,0.3)' : 'rgba(244,63,94,0.2)');
      glow.addColorStop(1, 'rgba(244,63,94,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      // Soft shadow
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.3)' : 'rgba(136,19,55,0.1)';
      ctx.beginPath(); ctx.ellipse(122, 168, 82, 8, 0, 0, Math.PI * 2); ctx.fill();

      // Biconvex optical lens & converging light rays (center-left)
      ctx.save();
      ctx.translate(92, 114);
      // Parallel incoming rays → converging focal point
      ctx.strokeStyle = dark ? 'rgba(253,164,175,0.72)' : 'rgba(225,29,72,0.55)';
      ctx.lineWidth = 2.2;
      [-24, 0, 24].forEach((ry) => {
        ctx.beginPath();
        ctx.moveTo(-64, ry);
        ctx.lineTo(0, ry);
        ctx.lineTo(74, 0);
        ctx.stroke();
      });
      // Focal point glow
      drawSphere3D(ctx, 74, 0, 6.2, '#ffffff', '#fda4af', '#e11d48');

      // Glass lens body
      const lensG = ctx.createLinearGradient(-20, -44, 20, 44);
      lensG.addColorStop(0, dark ? 'rgba(255,228,230,0.48)' : 'rgba(255,255,255,0.92)');
      lensG.addColorStop(0.55, dark ? 'rgba(251,113,133,0.26)' : 'rgba(254,205,211,0.55)');
      lensG.addColorStop(1, dark ? 'rgba(244,63,94,0.36)' : 'rgba(251,113,133,0.48)');
      ctx.fillStyle = lensG;
      ctx.strokeStyle = dark ? '#fecdd3' : '#be123c';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(-4, -2, 10, 34, 0, -Math.PI * 0.85, -Math.PI * 0.25); ctx.stroke();
      ctx.restore();

      // 3D Graduation Mortarboard Cap (upper right)
      ctx.save();
      ctx.translate(164, 62);
      ctx.rotate(0.14);
      // Lower skull cap
      ctx.fillStyle = '#9f1239';
      ctx.beginPath();
      ctx.ellipse(0, 14, 24, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-24, 2, 48, 12);
      // Top diamond mortarboard
      const capG = ctx.createLinearGradient(-42, -16, 42, 14);
      capG.addColorStop(0, '#fb7185'); capG.addColorStop(1, '#be123c');
      ctx.fillStyle = capG;
      ctx.strokeStyle = dark ? '#ffe4e6' : '#881337';
      ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(44, 0); ctx.lineTo(0, 18); ctx.lineTo(-44, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden tassel
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 8); ctx.lineTo(30, 28); ctx.stroke();
      drawSphere3D(ctx, 30, 30, 4.8, '#fef3c7', '#fbbf24', '#b45309');
      drawSphere3D(ctx, 0, 0, 4.2, '#fef08a', '#f59e0b', '#b45309');
      ctx.restore();

      // Gaussian Bell Curve (lower right)
      ctx.save();
      ctx.translate(174, 152);
      const bellG = ctx.createLinearGradient(0, -30, 0, 12);
      bellG.addColorStop(0, dark ? 'rgba(251,113,133,0.42)' : 'rgba(244,63,94,0.28)');
      bellG.addColorStop(1, 'rgba(244,63,94,0)');
      ctx.fillStyle = bellG;
      ctx.strokeStyle = dark ? '#fda4af' : '#e11d48';
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = -42; i <= 42; i += 2) {
        const y = 8 - 34 * Math.exp(-(i * i) / (2 * 14 * 14));
        if (i === -42) ctx.moveTo(i, y); else ctx.lineTo(i, y);
      }
      ctx.stroke();
      ctx.lineTo(42, 10); ctx.lineTo(-42, 10); ctx.closePath(); ctx.fill();
      ctx.restore();

      drawSparkle(ctx, 52, 42, 7.5, dark ? '#fecdd3' : '#e11d48');
    }
  };

  function drawGradeArt(canvas, grade, w, h, dark) {
    if (!canvas) return false;
    const fn = drawFns[String(grade || '').toUpperCase()];
    if (!fn) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const width = Math.max(1, Number(w) || BASE_W);
    const height = Math.max(1, Number(h) || BASE_H);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const scale = Math.min(width / BASE_W, height / BASE_H);
    const offX = (width - BASE_W * scale) / 2;
    const offY = (height - BASE_H * scale) / 2;
    ctx.save();
    ctx.translate(offX, offY);
    ctx.scale(scale, scale);
    fn(ctx, !!dark);
    ctx.restore();
    return true;
  }

  function renderInto(el, grade, w, h) {
    if (!el) return;
    const dark = document.body.classList.contains('dark');
    let canvas = el.tagName === 'CANVAS' ? el : el.querySelector('canvas.rq-canvas');
    if (!canvas) {
      el.innerHTML = '';
      canvas = document.createElement('canvas');
      canvas.className = 'rq-canvas';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      el.appendChild(canvas);
    }
    canvas.dataset.gradeArt = String(grade || '').toUpperCase();
    drawGradeArt(canvas, grade, w || el.clientWidth || 160, h || el.clientHeight || 134, dark);
  }

  function renderAll() {
    const dark = document.body.classList.contains('dark');
    // 1. Homepage 6 grade cards
    document.querySelectorAll('.ref-qcard[data-il-grade] .rq-art').forEach((art) => {
      const card = art.closest('.ref-qcard[data-il-grade]');
      const grade = card?.dataset.ilGrade;
      if (!drawFns[grade]) return;
      renderInto(art, grade, 136, 114);
    });
    // 2. Study Materials canvases (sidebar thumb, hero banner, lesson header)
    document.querySelectorAll('canvas[data-grade-art]').forEach((cv) => {
      const g = cv.dataset.gradeArt;
      const w = Number(cv.dataset.artW) || cv.clientWidth || 160;
      const h = Number(cv.dataset.artH) || cv.clientHeight || 134;
      drawGradeArt(cv, g, w, h, dark);
    });
  }

  window.PhysicsSpaceGradeArt = {
    renderInto,
    renderAll,
    draw: drawGradeArt
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderAll, { once: true });
  } else {
    renderAll();
  }

  // Re-render crisply when switching light/dark mode
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.attributeName === 'class') { renderAll(); break; }
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('resize', renderAll, { passive: true });
})();
