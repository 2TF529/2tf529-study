/* PhysicsSpace — Crisp DPR-scaled HTML5 Canvas artwork for the 6 curriculum grade cards */
(() => {
  'use strict';

  const drawFns = {
    KHTN(ctx, w, h, dark) {
      // Soft emerald ambient halo
      const glow = ctx.createRadialGradient(w * 0.56, h * 0.54, 4, w * 0.56, h * 0.54, w * 0.44);
      glow.addColorStop(0, dark ? 'rgba(52,211,153,0.28)' : 'rgba(16,185,129,0.20)');
      glow.addColorStop(1, 'rgba(16,185,129,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Optical prism (back right) with faint dispersed light beam
      ctx.save();
      ctx.translate(w * 0.68, h * 0.27);
      const rainbow = ['#fb7185', '#fbbf24', '#34d399', '#38bdf8'];
      rainbow.forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.globalAlpha = dark ? 0.55 : 0.45;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(4, 2 + i * 1.4);
        ctx.lineTo(30, -2 + i * 4.2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      const pg = ctx.createLinearGradient(-14, -14, 14, 14);
      pg.addColorStop(0, dark ? 'rgba(226,232,240,0.42)' : 'rgba(255,255,255,0.88)');
      pg.addColorStop(1, dark ? 'rgba(52,211,153,0.22)' : 'rgba(167,243,208,0.55)');
      ctx.fillStyle = pg;
      ctx.strokeStyle = dark ? 'rgba(167,243,208,0.75)' : 'rgba(5,150,105,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(17, 13);
      ctx.lineTo(-15, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Erlenmeyer flask (center)
      ctx.save();
      ctx.translate(w * 0.45, h * 0.54);
      const traceFlask = () => {
        ctx.beginPath();
        ctx.moveTo(-7, -30);
        ctx.lineTo(-7, -14);
        ctx.lineTo(-24, 22);
        ctx.quadraticCurveTo(-26, 28, -19, 28);
        ctx.lineTo(19, 28);
        ctx.quadraticCurveTo(26, 28, 24, 22);
        ctx.lineTo(7, -14);
        ctx.lineTo(7, -30);
        ctx.closePath();
      };
      ctx.save();
      traceFlask();
      ctx.clip();
      // Glass tint
      ctx.fillStyle = dark ? 'rgba(226,232,240,0.10)' : 'rgba(255,255,255,0.48)';
      ctx.fillRect(-30, -34, 60, 68);
      // Liquid inside
      const lg = ctx.createLinearGradient(0, 0, 0, 29);
      lg.addColorStop(0, dark ? 'rgba(52,211,153,0.72)' : 'rgba(16,185,129,0.62)');
      lg.addColorStop(1, dark ? 'rgba(4,120,87,0.88)' : 'rgba(5,150,105,0.82)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-28, 4);
      ctx.quadraticCurveTo(-10, -1, 0, 4);
      ctx.quadraticCurveTo(10, 9, 28, 3);
      ctx.lineTo(28, 32);
      ctx.lineTo(-28, 32);
      ctx.closePath();
      ctx.fill();
      // Bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      [[-7, 17, 2.3], [5, 11, 1.8], [10, 20, 2.8], [-2, 6, 1.4]].forEach(([bx, by, br]) => {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      // Flask outline & rim
      traceFlask();
      ctx.strokeStyle = dark ? 'rgba(167,243,208,0.80)' : 'rgba(4,120,87,0.72)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, -30); ctx.lineTo(10, -30);
      ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
      // Glass highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-15, 18); ctx.lineTo(-5, -6); ctx.stroke();
      ctx.restore();

      // Magnifying glass (front right)
      ctx.save();
      ctx.translate(w * 0.72, h * 0.63);
      ctx.rotate(-0.55);
      // Handle
      ctx.strokeStyle = dark ? '#a7f3d0' : '#047857';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 30); ctx.stroke();
      // Lens
      const mg = ctx.createRadialGradient(-4, -4, 1, 0, 0, 14);
      mg.addColorStop(0, dark ? 'rgba(236,253,245,0.34)' : 'rgba(255,255,255,0.82)');
      mg.addColorStop(1, dark ? 'rgba(16,185,129,0.22)' : 'rgba(110,231,183,0.45)');
      ctx.fillStyle = mg;
      ctx.strokeStyle = dark ? '#6ee7b7' : '#059669';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 9.5, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
      ctx.restore();
    },

    '10'(ctx, w, h, dark) {
      const glow = ctx.createRadialGradient(w * 0.6, h * 0.54, 4, w * 0.6, h * 0.54, w * 0.44);
      glow.addColorStop(0, dark ? 'rgba(251,191,36,0.26)' : 'rgba(245,158,11,0.22)');
      glow.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Helper to draw crisp gear
      const drawGear = (gx, gy, rOuter, rInner, teeth, rot) => {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(rot);
        ctx.fillStyle = dark ? 'rgba(251,191,36,0.26)' : 'rgba(217,119,6,0.24)';
        ctx.strokeStyle = dark ? 'rgba(253,230,138,0.72)' : 'rgba(180,83,9,0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i < teeth; i++) {
          const a0 = (i / teeth) * Math.PI * 2;
          const a1 = a0 + (0.25 / teeth) * Math.PI * 2;
          const a2 = a0 + (0.50 / teeth) * Math.PI * 2;
          const a3 = a0 + (0.75 / teeth) * Math.PI * 2;
          if (i === 0) ctx.moveTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
          else ctx.lineTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
          ctx.lineTo(Math.cos(a1) * rOuter, Math.sin(a1) * rOuter);
          ctx.lineTo(Math.cos(a2) * rOuter, Math.sin(a2) * rOuter);
          ctx.lineTo(Math.cos(a3) * rInner, Math.sin(a3) * rInner);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, rInner * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = dark ? 'rgba(120,53,15,0.65)' : 'rgba(254,243,199,0.8)';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      drawGear(w * 0.42, h * 0.40, 18, 13.5, 9, 0.2);
      drawGear(w * 0.62, h * 0.30, 12.5, 9.2, 7, 0.45);

      // Isometric base plate + inclined plane ramp
      ctx.save();
      const rampFill = ctx.createLinearGradient(w * 0.25, h * 0.42, w * 0.85, h * 0.86);
      rampFill.addColorStop(0, dark ? 'rgba(253,230,138,0.42)' : 'rgba(254,243,199,0.92)');
      rampFill.addColorStop(1, dark ? 'rgba(217,119,6,0.48)' : 'rgba(245,158,11,0.58)');
      ctx.fillStyle = rampFill;
      ctx.strokeStyle = dark ? 'rgba(253,230,138,0.78)' : 'rgba(180,83,9,0.65)';
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.80);
      ctx.lineTo(w * 0.84, h * 0.80);
      ctx.lineTo(w * 0.84, h * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Base rail
      ctx.strokeStyle = dark ? 'rgba(254,243,199,0.65)' : 'rgba(146,64,14,0.65)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.83);
      ctx.lineTo(w * 0.88, h * 0.83);
      ctx.stroke();

      // Trajectory arc above ramp
      ctx.setLineDash([3.5, 3.5]);
      ctx.strokeStyle = dark ? 'rgba(253,230,138,0.70)' : 'rgba(180,83,9,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.30, h * 0.72);
      ctx.quadraticCurveTo(w * 0.62, h * 0.14, w * 0.90, h * 0.50);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glossy golden rolling sphere
      const bx = w * 0.61, by = h * 0.53, br = 9.5;
      const sg = ctx.createRadialGradient(bx - 3, by - 3.2, 1.2, bx, by, br);
      sg.addColorStop(0, '#fef9c3');
      sg.addColorStop(0.5, '#f59e0b');
      sg.addColorStop(1, '#92400e');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    },

    '11'(ctx, w, h, dark) {
      const glow = ctx.createRadialGradient(w * 0.6, h * 0.52, 4, w * 0.6, h * 0.52, w * 0.45);
      glow.addColorStop(0, dark ? 'rgba(192,132,252,0.30)' : 'rgba(147,51,234,0.22)');
      glow.addColorStop(1, 'rgba(147,51,234,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Glowing sinusoidal wave ribbon
      ctx.save();
      const wg = ctx.createLinearGradient(w * 0.14, 0, w * 0.94, 0);
      wg.addColorStop(0, dark ? 'rgba(192,132,252,0.12)' : 'rgba(168,85,247,0.14)');
      wg.addColorStop(0.5, dark ? 'rgba(216,180,254,0.72)' : 'rgba(126,34,206,0.68)');
      wg.addColorStop(1, dark ? 'rgba(240,171,252,0.48)' : 'rgba(168,85,247,0.42)');
      ctx.strokeStyle = wg;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 44; i++) {
        const u = i / 44;
        const x = w * 0.14 + u * (w * 0.78);
        const y = h * 0.52 - Math.sin(u * Math.PI * 3.1) * 18;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary crisp harmonic overlay
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.60)' : 'rgba(255,255,255,0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 44; i++) {
        const u = i / 44;
        const x = w * 0.14 + u * (w * 0.78);
        const y = h * 0.52 - Math.sin(u * Math.PI * 3.1) * 18;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Solenoid coil (lower left-center)
      ctx.save();
      ctx.translate(w * 0.44, h * 0.76);
      ctx.rotate(-0.22);
      ctx.fillStyle = dark ? 'rgba(88,28,135,0.55)' : 'rgba(233,213,255,0.75)';
      ctx.strokeStyle = dark ? 'rgba(216,180,254,0.75)' : 'rgba(107,33,168,0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-20, -8, 40, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = dark ? '#e9d5ff' : '#7e22ce';
      ctx.lineWidth = 2;
      for (let i = -14; i <= 14; i += 7) {
        ctx.beginPath();
        ctx.ellipse(i, 0, 3.2, 8.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Tuning fork + sound arcs (upper right)
      ctx.save();
      ctx.translate(w * 0.78, h * 0.33);
      ctx.rotate(0.28);
      ctx.strokeStyle = dark ? '#e9d5ff' : '#6b21a8';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -18); ctx.lineTo(-7, 0);
      ctx.quadraticCurveTo(-7, 8, 0, 8);
      ctx.quadraticCurveTo(7, 8, 7, 0);
      ctx.lineTo(7, -18);
      ctx.moveTo(0, 8); ctx.lineTo(0, 22);
      ctx.stroke();
      // Sound wave arcs
      ctx.strokeStyle = dark ? 'rgba(216,180,254,0.65)' : 'rgba(147,51,234,0.52)';
      ctx.lineWidth = 1.4;
      [11, 16].forEach(rad => {
        ctx.beginPath(); ctx.arc(-9, -12, rad, Math.PI * 0.78, Math.PI * 1.28); ctx.stroke();
        ctx.beginPath(); ctx.arc(9, -12, rad, -Math.PI * 0.28, Math.PI * 0.22); ctx.stroke();
      });
      ctx.restore();
    },

    '12'(ctx, w, h, dark) {
      const glow = ctx.createRadialGradient(w * 0.56, h * 0.48, 4, w * 0.56, h * 0.48, w * 0.45);
      glow.addColorStop(0, dark ? 'rgba(56,189,248,0.32)' : 'rgba(14,165,233,0.22)');
      glow.addColorStop(1, 'rgba(14,165,233,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Bohr atom (center)
      ctx.save();
      ctx.translate(w * 0.56, h * 0.42);
      [0, Math.PI / 3, -Math.PI / 3].forEach((rot, idx) => {
        ctx.save();
        ctx.rotate(rot);
        ctx.strokeStyle = dark ? 'rgba(125,211,252,0.72)' : 'rgba(2,132,199,0.62)';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, 29, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Orbiting electron
        const ea = idx * 2.1 + 0.5;
        const ex = Math.cos(ea) * 29, ey = Math.sin(ea) * 11;
        ctx.fillStyle = dark ? '#e0f2fe' : '#0284c7';
        ctx.beginPath(); ctx.arc(ex, ey, 3.1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      // Nucleus cluster
      [[-3.2, -2, '#38bdf8'], [3.2, -1.5, '#fb7185'], [0, 3.2, '#60a5fa'], [0, -3.5, '#f43f5e']].forEach(([nx, ny, nc]) => {
        ctx.fillStyle = nc;
        ctx.beginPath(); ctx.arc(nx, ny, 4.1, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // Horseshoe magnet (bottom left)
      ctx.save();
      ctx.translate(w * 0.34, h * 0.77);
      ctx.rotate(-0.4);
      ctx.lineWidth = 6.2;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
      ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI * 0.1, Math.PI * 0.9, false); ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-11.4, 3.5); ctx.lineTo(-11.4, -8); ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(11.4, 3.5); ctx.lineTo(11.4, -8); ctx.stroke();
      ctx.restore();

      // Thermometer (bottom right)
      ctx.save();
      ctx.translate(w * 0.76, h * 0.74);
      ctx.rotate(0.75);
      ctx.fillStyle = dark ? 'rgba(226,232,240,0.22)' : 'rgba(255,255,255,0.82)';
      ctx.strokeStyle = dark ? 'rgba(186,230,253,0.75)' : 'rgba(2,132,199,0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-4.2, -20, 8.4, 28, 4.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.roundRect(-2, -10, 4, 18, 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 9, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    },

    CD(ctx, w, h, dark) {
      const glow = ctx.createRadialGradient(w * 0.58, h * 0.50, 4, w * 0.58, h * 0.50, w * 0.45);
      glow.addColorStop(0, dark ? 'rgba(45,212,191,0.30)' : 'rgba(13,148,136,0.22)');
      glow.addColorStop(1, 'rgba(13,148,136,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Tilted glass observatory disc
      ctx.save();
      ctx.translate(w * 0.58, h * 0.58);
      ctx.rotate(-0.28);
      const dg = ctx.createRadialGradient(0, -4, 4, 0, 0, 36);
      dg.addColorStop(0, dark ? 'rgba(94,234,212,0.22)' : 'rgba(204,251,241,0.72)');
      dg.addColorStop(1, dark ? 'rgba(15,118,110,0.26)' : 'rgba(45,212,191,0.24)');
      ctx.fillStyle = dg;
      ctx.strokeStyle = dark ? 'rgba(94,234,212,0.68)' : 'rgba(15,118,110,0.52)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // 3D isometric crystal cube lattice
      ctx.save();
      ctx.translate(w * 0.61, h * 0.48);
      const sz = 18;
      const pts = [
        [0, -sz], [sz * 0.9, -sz * 0.45], [sz * 0.9, sz * 0.48],
        [0, sz], [-sz * 0.9, sz * 0.48], [-sz * 0.9, -sz * 0.45], [0, 0]
      ];
      ctx.strokeStyle = dark ? 'rgba(153,246,228,0.78)' : 'rgba(15,118,110,0.70)';
      ctx.lineWidth = 1.5;
      const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[2,6],[4,6],[1,4],[5,2]];
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.stroke();
      });
      pts.forEach(([px, py], i) => {
        const ng = ctx.createRadialGradient(px - 1, py - 1, 0.5, px, py, 3.8);
        ng.addColorStop(0, '#ffffff');
        ng.addColorStop(1, i === 6 ? '#f59e0b' : (dark ? '#2dd4bf' : '#0d9488'));
        ctx.fillStyle = ng;
        ctx.beginPath(); ctx.arc(px, py, i === 6 ? 4.4 : 3.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // Small telescope (left)
      ctx.save();
      ctx.translate(w * 0.28, h * 0.48);
      ctx.strokeStyle = dark ? 'rgba(153,246,228,0.72)' : 'rgba(15,118,110,0.68)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, 18); ctx.lineTo(0, 3); ctx.lineTo(6, 18); ctx.stroke();
      ctx.rotate(-0.48);
      ctx.fillStyle = dark ? '#5eead4' : '#0f766e';
      ctx.beginPath(); ctx.roundRect(-12, -4, 24, 7.5, 2.5); ctx.fill();
      ctx.restore();
    },

    DH(ctx, w, h, dark) {
      const glow = ctx.createRadialGradient(w * 0.55, h * 0.50, 4, w * 0.55, h * 0.50, w * 0.45);
      glow.addColorStop(0, dark ? 'rgba(251,113,133,0.28)' : 'rgba(225,29,72,0.20)');
      glow.addColorStop(1, 'rgba(225,29,72,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Armillary sphere / gyroscope (left-center)
      ctx.save();
      ctx.translate(w * 0.46, h * 0.54);
      const rs = [0, 0.72, -0.72];
      rs.forEach((rot, i) => {
        ctx.save();
        ctx.rotate(rot);
        ctx.strokeStyle = dark ? 'rgba(253,164,175,0.78)' : 'rgba(190,18,60,0.64)';
        ctx.lineWidth = i === 0 ? 2.2 : 1.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, 23, i === 0 ? 23 : 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      // Center core star
      const cg = ctx.createRadialGradient(-1, -1, 0.8, 0, 0, 6);
      cg.addColorStop(0, '#ffe4e6');
      cg.addColorStop(1, dark ? '#fb7185' : '#e11d48');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill();
      // Stand base
      ctx.strokeStyle = dark ? 'rgba(254,205,211,0.7)' : 'rgba(159,18,57,0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 23); ctx.lineTo(0, 29); ctx.moveTo(-12, 29); ctx.lineTo(12, 29); ctx.stroke();
      ctx.restore();

      // Graduation mortarboard cap (upper right)
      ctx.save();
      ctx.translate(w * 0.73, h * 0.27);
      ctx.rotate(0.16);
      ctx.fillStyle = dark ? 'rgba(251,113,133,0.48)' : 'rgba(190,18,60,0.76)';
      ctx.strokeStyle = dark ? '#fecdd3' : '#9f1239';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(19, -2); ctx.lineTo(0, 6); ctx.lineTo(-19, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(15, 11); ctx.stroke();
      ctx.restore();

      // Optical lens + light ray (lower right)
      ctx.save();
      ctx.translate(w * 0.76, h * 0.66);
      ctx.strokeStyle = dark ? 'rgba(254,205,211,0.62)' : 'rgba(225,29,72,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-22, 12); ctx.lineTo(20, -10); ctx.stroke();
      const lg = ctx.createRadialGradient(-3, -3, 1, 0, 0, 15);
      lg.addColorStop(0, dark ? 'rgba(255,228,230,0.36)' : 'rgba(255,255,255,0.85)');
      lg.addColorStop(1, dark ? 'rgba(244,63,94,0.22)' : 'rgba(251,113,133,0.34)');
      ctx.fillStyle = lg;
      ctx.strokeStyle = dark ? '#fda4af' : '#be123c';
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 17, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  };

  function renderAll() {
    const dark = document.body.classList.contains('dark');
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const W = 136, H = 104;

    document.querySelectorAll('.ref-qcard[data-il-grade] .rq-art').forEach(art => {
      const card = art.closest('.ref-qcard[data-il-grade]');
      const grade = card?.dataset.ilGrade;
      const fn = drawFns[grade];
      if (!fn) return;

      let canvas = art.querySelector('canvas.rq-canvas');
      if (!canvas) {
        art.innerHTML = '';
        canvas = document.createElement('canvas');
        canvas.className = 'rq-canvas';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        art.appendChild(canvas);
      }

      const targetW = Math.round(W * dpr);
      const targetH = Math.round(H * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      fn(ctx, W, H, dark);
    });
  }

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
