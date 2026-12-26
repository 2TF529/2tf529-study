/* =========================================================
   js/sims/thermo_modern.js — 8 mô phỏng Vật lý 12 (Nhiệt, Từ, Xoay chiều & Hạt nhân)
   ========================================================= */
const SIMS_THERMO_MODERN = [
    // ---------- VẬT LÝ 12: NHIỆT ----------
    {
      id: 'heating', grade: '12', topic: __t('s.b0303c2f'),
      title: __t('s.1f18b9c8'),
      hint: __t('s.aea45ce4'),
      formulas: ['Q = m·c·Δt', __t('s.762d85fa'), __t('s.cbc81760')],
      guide: __t('s.f4147fad'),
      freeTime: true, tlMax: 120,
      create(api) {
        let Q = 0, P = 18, m = 0.5, auto = true, animT = 0;
        const cIce = 2.1, Lf = 334, cW = 4.2, Lv = 2260;

        api.addSlider({ label: __t('s.7d85ae95'), min: 5, max: 45, step: 1, value: P, unit: 'kW', decimals: 0, onChange: v => P = v });
        api.addSlider({ label: __t('s.6f6114b7'), min: 0.2, max: 1.5, step: 0.1, value: m, unit: 'kg', onChange: v => { m = v; Q = 0; } });
        api.addToggle({ label: __t('s.50a772dc'), checked: true, onChange: v => auto = v });
        api.addButtons([
          { label: __t('s.f8a181f0'), primary: true, onClick: () => Q = 0 },
          { label: __t('s.97d0ae07'), onClick: () => Q = m * cIce * 20 + m * Lf * 0.35 },
          { label: __t('s.28413bbe'), onClick: () => Q = m * cIce * 20 + m * Lf + m * cW * 100 + m * Lv * 0.35 }
        ]);
        api.addReadout('T', __t('s.f334a50c'));
        api.addReadout('state', __t('s.9b682339'));
        api.addReadout('Q', __t('s.83187720'));
        api.addReadout('t_el', __t('s.7920ea14'));

        function thresholds() {
          const Q1 = m * cIce * 20;
          const Q2 = Q1 + m * Lf;
          const Q3 = Q2 + m * cW * 100;
          const Q4 = Q3 + m * Lv;
          // Match exact specific heat of steam from 100°C -> 135°C so graph line & dot align 100%
          const Q5 = Q4 + Math.max(m * 2.0 * 35, (Q4 - Q3) * 0.22);
          return { Q1, Q2, Q3, Q4, Qmax: Q5 };
        }
        function stateAt(qVal) {
          const th = thresholds();
          const q = clamp(qVal, 0, th.Qmax);
          if (q < th.Q1) return { T: -20 + q / (m * cIce), st: __t('s.734b42b0'), seg: 0, ...th };
          if (q < th.Q2) return { T: 0, st: __t('s.fc2831b0'), seg: 1, ...th };
          if (q < th.Q3) return { T: (q - th.Q2) / (m * cW), st: __t('s.8aada774'), seg: 2, ...th };
          if (q < th.Q4) return { T: 100, st: __t('s.b5d4b13c'), seg: 3, ...th };
          const frac = (q - th.Q4) / Math.max(1e-6, th.Qmax - th.Q4);
          return { T: 100 + frac * 35, st: __t('s.511c3b3d'), seg: 4, ...th };
        }

        function drawCampfire(ctx, cx, baseY, intensity, time) {
          ctx.save();
          // Crossed firewood logs
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 11; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(cx - 42, baseY + 8); ctx.lineTo(cx + 38, baseY - 2); ctx.stroke();
          ctx.strokeStyle = '#92400e';
          ctx.beginPath(); ctx.moveTo(cx + 42, baseY + 8); ctx.lineTo(cx - 38, baseY - 2); ctx.stroke();

          // Ember glow
          const glowR = 38 + intensity * 26;
          const g = ctx.createRadialGradient(cx, baseY - 12, 4, cx, baseY - 12, glowR);
          g.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
          g.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, baseY - 12, glowR, 0, Math.PI * 2); ctx.fill();

          // Animated layered flames
          const drawTongue = (ox, scH, scW, color, phase) => {
            const sway = Math.sin(time * 9 + phase) * 5 * intensity;
            const fh = (26 + intensity * 26) * scH + Math.cos(time * 13 + phase) * 4;
            const fw = (14 + intensity * 8) * scW;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(cx + ox - fw, baseY - 2);
            ctx.quadraticCurveTo(cx + ox - fw * 0.9, baseY - fh * 0.55, cx + ox + sway, baseY - fh);
            ctx.quadraticCurveTo(cx + ox + fw * 0.9, baseY - fh * 0.55, cx + ox + fw, baseY - 2);
            ctx.closePath(); ctx.fill();
          };
          drawTongue(-14, 0.78, 0.85, '#ea580c', 0.4);
          drawTongue(14, 0.82, 0.85, '#ea580c', 2.1);
          drawTongue(0, 1.0, 1.05, '#f97316', 1.2);
          drawTongue(0, 0.68, 0.68, '#facc15', 3.4);
          drawTongue(0, 0.38, 0.38, '#fef9c3', 4.7);
          ctx.restore();
        }

        function drawPhaseTriangle(ctx, x, y, w, h, activeSeg) {
          const col = C();
          drawBoxPanel(ctx, x, y, w, h, __t('s.6f683a3f'));
          const cx = x + w / 2;
          const pw = 84, ph = 30;
          const top = { x: cx, y: y + 48, lbl: __t('s.5b4b8269'), sub: __t('s.36cc0322'), c: col.coral, icon: 'gas' };
          const left = { x: x + Math.max(58, w * 0.16), y: y + h - 38, lbl: __t('s.b289e1fd'), sub: __t('s.703fd5a2'), c: col.cyan, icon: 'solid' };
          const right = { x: x + w - Math.max(58, w * 0.16), y: y + h - 38, lbl: __t('s.05f456b6'), sub: __t('s.17d0444d'), c: col.accent, icon: 'liquid' };

          // Soft subtle triangle backdrop fill
          ctx.save();
          ctx.fillStyle = col.light ? 'rgba(56,189,248,0.045)' : 'rgba(148,163,184,0.05)';
          ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(left.x, left.y); ctx.lineTo(right.x, right.y); ctx.closePath(); ctx.fill();
          ctx.restore();

          // Draw crisp parallel double-arrows with zero overlap against pill nodes or text
          const drawParallelEdge = (p1, p2, lblFwd, lblRev, cFwd, cRev, highlightFwd, trimStart, trimEnd) => {
            const dx = p2.x - p1.x, dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len, uy = dy / len;
            // Unit normal pointing outward from triangle centroid
            let nx = -uy, ny = ux;
            const centX = (top.x + left.x + right.x) / 3, centY = (top.y + left.y + right.y) / 3;
            const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
            if ((mx - centX) * nx + (my - centY) * ny < 0) { nx = -nx; ny = -ny; }

            const sep = 6.5;

            // Outer forward arrow (p1 -> p2)
            const f1x = p1.x + ux * trimStart + nx * sep, f1y = p1.y + uy * trimStart + ny * sep;
            const f2x = p2.x - ux * trimEnd + nx * sep, f2y = p2.y - uy * trimEnd + ny * sep;
            drawArrow(ctx, f1x, f1y, f2x, f2y, highlightFwd ? col.amber : cFwd, highlightFwd ? 2.8 : 1.9, 7);

            // Inner reverse arrow (p2 -> p1)
            const r1x = p2.x - ux * trimEnd - nx * sep, r1y = p2.y - uy * trimEnd - ny * sep;
            const r2x = p1.x + ux * trimStart - nx * sep, r2y = p1.y + uy * trimStart - ny * sep;
            drawArrow(ctx, r1x, r1y, r2x, r2y, cRev, 1.6, 6.5);

            // Readable rotation angle parallel to edge (never upside down)
            let ang = Math.atan2(dy, dx);
            if (ang > Math.PI / 2) ang -= Math.PI;
            if (ang < -Math.PI / 2) ang += Math.PI;

            const midOffU = (trimStart - trimEnd) * 0.5;
            const drawEdgeText = (txt, offN, color, bold) => {
              ctx.save();
              ctx.translate(mx + ux * midOffU + nx * offN, my + uy * midOffU + ny * offN);
              ctx.rotate(ang);
              ctx.font = `${bold ? 'bold ' : '600 '}10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillStyle = color;
              ctx.fillText(txt, 0, 0);
              ctx.restore();
            };

            drawEdgeText(lblFwd, sep + 12, highlightFwd ? col.amber : cFwd, highlightFwd);
            drawEdgeText(lblRev, -(sep + 12), cRev, false);
          };

          // Generous trims so arrows start & end clearly OUTSIDE the pill badges
          drawParallelEdge(left, right, __t('s.49e9ff20'), __t('s.5c0bb60e'), col.amber, col.cyan, activeSeg === 1, pw / 2 + 8, pw / 2 + 8);
          drawParallelEdge(right, top, __t('s.cfd75fb6'), __t('s.e01520b4'), col.coral, col.cyan, activeSeg === 3, 28, 34);
          drawParallelEdge(left, top, __t('s.30880de3'), __t('s.0e47fd78'), col.violet, col.dim, false, 28, 34);

          const drawNodeIcon = (icon, ix, iy, color) => {
            ctx.save();
            ctx.translate(ix, iy);
            ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
            if (icon === 'solid') {
              ctx.beginPath();
              ctx.moveTo(0, -6); ctx.lineTo(5.4, -3); ctx.lineTo(5.4, 3);
              ctx.lineTo(0, 6); ctx.lineTo(-5.4, 3); ctx.lineTo(-5.4, -3); ctx.closePath();
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(-5.4, -3); ctx.lineTo(0, 0); ctx.lineTo(5.4, -3);
              ctx.moveTo(0, 0); ctx.lineTo(0, 6);
              ctx.stroke();
            } else if (icon === 'liquid') {
              ctx.beginPath();
              ctx.moveTo(0, -6.2);
              ctx.bezierCurveTo(5.8, -0.5, 5.6, 6, 0, 6);
              ctx.bezierCurveTo(-5.6, 6, -5.8, -0.5, 0, -6.2);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,0.65)';
              ctx.beginPath(); ctx.ellipse(-1.6, 1.4, 1.0, 2.0, -0.25, 0, Math.PI * 2); ctx.fill();
            } else {
              for (const ox of [-4, 0, 4]) {
                ctx.beginPath();
                ctx.moveTo(ox, 5.4);
                ctx.bezierCurveTo(ox - 2.2, 2, ox + 2.2, -1.6, ox, -5.4);
                ctx.stroke();
              }
            }
            ctx.restore();
          };

          [top, left, right].forEach((n, idx) => {
            const isAct = (idx === 0 && activeSeg === 4) || (idx === 1 && activeSeg === 0) || (idx === 2 && activeSeg === 2);
            const px = n.x - pw / 2, py = n.y - ph / 2;
            ctx.save();
            if (isAct) {
              ctx.shadowColor = n.c;
              ctx.shadowBlur = 12;
            }
            drawRoundRect(ctx, px, py, pw, ph, 15);
            ctx.fillStyle = isAct ? n.c : col.panel;
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = n.c;
            ctx.lineWidth = isAct ? 2.6 : 1.8;
            ctx.stroke();
            ctx.restore();

            const fg = isAct ? '#ffffff' : n.c;
            drawNodeIcon(n.icon, px + 17, n.y, fg);
            ctx.fillStyle = fg;
            ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText(n.lbl, px + 30, n.y - 4.5);
            ctx.fillStyle = isAct ? 'rgba(255,255,255,0.86)' : col.dim;
            ctx.font = '500 8.5px -apple-system, sans-serif';
            ctx.fillText(n.sub, px + 30, n.y + 6.5);
          });
        }

        return {
          reset() { Q = 0; animT = 0; },
          update(dt) {
            animT += dt;
            const st = stateAt(Q);
            if (auto) {
              // Smooth pace so learners can watch melting & boiling clearly without running out of time
              Q += P * dt * 1.15;
              if (Q >= st.Qmax) Q = 0;
            }
          },
          draw(ctx, w, h) {
            const col = C();
            const st = stateAt(Q);
            const leftW = Math.min(272, w * 0.37);

            // LEFT PANEL: Campfire + Beaker
            drawBoxPanel(ctx, 18, 18, leftW, h - 36, __t('s.29ecd9a7'));
            const bx = 52, bw = leftW - 68, bh = Math.min(h - 210, 220);
            const by = 58;
            const liqFrac = st.seg === 0 ? 0.35 : st.seg === 1 ? lerp(0.35, 0.65, (Q - st.Q1) / (st.Q2 - st.Q1)) : st.seg === 2 ? 0.65 : st.seg === 3 ? Math.max(0, lerp(0.65, 0.0, (Q - st.Q3) / (st.Q4 - st.Q3))) : 0.0;
            const liqCol = st.seg <= 1 ? 'rgba(125,211,252,0.52)' : st.seg === 3 ? 'rgba(56,189,248,0.48)' : 'rgba(56,189,248,0.42)';
            drawBeaker(ctx, bx, by, bw, bh, liqFrac, liqCol);

            // Ice cubes when solid or melting
            if (st.seg <= 1) {
              const meltFrac = st.seg === 0 ? 0 : (Q - st.Q1) / (st.Q2 - st.Q1);
              const sCube = Math.max(8, 22 * (1 - meltFrac * 0.65));
              const liqTopY = by + bh - bh * liqFrac;
              ctx.save(); ctx.fillStyle = 'rgba(224,242,254,0.88)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5;
              for (let i = 0; i < 4; i++) {
                const ix = bx + 20 + i * ((bw - 52) / 3) + Math.sin(animT * 1.6 + i) * (st.seg === 1 ? 3 : 0);
                const iy = st.seg === 0 ? by + bh - sCube - 10 - (i % 2) * 18 : liqTopY + 4 + (i % 2) * 8;
                drawRoundRect(ctx, ix, iy, sCube, sCube, 4); ctx.fill(); ctx.stroke();
              }
              ctx.restore();
            }

            // Bubbles when boiling & steam rising
            if (st.seg >= 2 && st.T > 70 && liqFrac > 0.04) {
              const nB = st.seg === 3 ? 18 : 6;
              ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.3;
              for (let i = 0; i < nB; i++) {
                const bpx = bx + 14 + ((i * 37) % Math.max(20, bw - 28));
                const bpy = by + bh - 8 - ((animT * (55 + i * 7) + i * 29) % Math.max(20, bh * liqFrac - 12));
                ctx.beginPath(); ctx.arc(bpx, bpy, 3 + (i % 3), 0, Math.PI * 2); ctx.stroke();
              }
            }
            if (st.seg >= 3) {
              ctx.save();
              for (let i = 0; i < 10; i++) {
                const prog = ((animT * 0.65 + i * 0.1) % 1);
                const sx = bx + 22 + ((i * 43) % Math.max(20, bw - 44)) + Math.sin(animT * 3 + i) * 10;
                const sy = by + 18 - prog * 46;
                ctx.fillStyle = `rgba(226,232,240,${(1 - prog) * 0.55})`;
                ctx.beginPath(); ctx.arc(sx, sy, 6 + prog * 10, 0, Math.PI * 2); ctx.fill();
              }
              ctx.restore();
            }

            // Stand bars & crackling Campfire below beaker
            ctx.strokeStyle = col.metal; ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bx - 10, by + bh + 2); ctx.lineTo(bx + bw + 10, by + bh + 2);
            ctx.stroke();
            const fireBaseY = Math.min(h - 36, by + bh + 66);
            drawCampfire(ctx, bx + bw / 2, fireBaseY, clamp(P / 35, 0.35, 1.15), animT);
            drawLabel(ctx, `T = ${fmt(st.T, 1)} °C`, bx + bw / 2, by - 14, st.T >= 100 ? col.coral : col.cyan, false, 'center');

            // RIGHT TOP: T - Q graph with clearly highlighted phase-change plateaus
            const gx = 32 + leftW, gw = w - gx - 18;
            const triH = Math.min(208, Math.max(166, h * 0.42));
            const graphH = h - 36 - triH - 12;
            drawBoxPanel(ctx, gx, 18, gw, graphH, __t('s.27fbcb1b'));
            const ox = gx + 48, oy = 18 + graphH - 36, pw = gw - 68, ph = Math.max(70, graphH - 76);
            const mx = qv => ox + (qv / st.Qmax) * (pw - 12);
            const my = tv => oy - ((tv + 25) / 165) * (ph - 12);

            // Colored plateau bands for Melting (ice -> water) and Boiling (water -> gas)
            ctx.save();
            ctx.fillStyle = 'rgba(56,189,248,0.16)';
            ctx.fillRect(mx(st.Q1), oy - ph + 6, mx(st.Q2) - mx(st.Q1), ph - 6);
            ctx.fillStyle = 'rgba(244,63,94,0.13)';
            ctx.fillRect(mx(st.Q3), oy - ph + 6, mx(st.Q4) - mx(st.Q3), ph - 6);
            ctx.restore();

            drawAxes(ctx, ox, oy, pw, ph, 'Q (kJ)', 'T (°C)');

            // 0°C and 100°C dashed horizontal guides
            ctx.save(); ctx.strokeStyle = col.dim; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ox, my(0)); ctx.lineTo(ox + pw - 10, my(0));
            ctx.moveTo(ox, my(100)); ctx.lineTo(ox + pw - 10, my(100));
            ctx.stroke(); ctx.restore();
            drawLabel(ctx, '0°C', ox - 6, my(0), col.cyan, false, 'right');
            drawLabel(ctx, '100°C', ox - 6, my(100), col.coral, false, 'right');

            // Main heating curve segments with distinct colors
            const drawSeg = (qA, qB, color, lw) => {
              ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
              const steps = 20;
              for (let i = 0; i <= steps; i++) {
                const qv = lerp(qA, qB, i / steps);
                const px = mx(qv), py = my(stateAt(qv).T);
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();
            };
            drawSeg(0, st.Q1, '#38bdf8', 2.8);
            drawSeg(st.Q1, st.Q2, '#0284c7', 4.0); // Đá -> Nước
            drawSeg(st.Q2, st.Q3, '#10b981', 2.8);
            drawSeg(st.Q3, st.Q4, '#e11d48', 4.0); // Nước -> Khí
            drawSeg(st.Q4, st.Qmax, '#f97316', 2.8);

            // Explicit text annotations on the graph
            drawLabel(ctx, __t('s.39d4234e'), (mx(st.Q1) + mx(st.Q2)) / 2, my(0) - 18, col.cyan, false, 'center');
            drawLabel(ctx, __t('s.81f9ebc6'), (mx(st.Q3) + mx(st.Q4)) / 2, my(100) - 18, col.coral, false, 'center');

            // Live tracking dot
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(mx(clamp(Q, 0, st.Qmax)), my(st.T), 6.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6; ctx.stroke();

            // RIGHT BOTTOM: Phase Transition Triangle Theory Diagram
            drawPhaseTriangle(ctx, gx, 18 + graphH + 12, gw, triH, st.seg);

            const elapsed = Q / Math.max(1, P);
            api.setReadout('T', `${fmt(st.T, 1)} °C`, st.T >= 100 ? col.coral : col.cyan);
            api.setReadout('state', st.st, col.accent);
            api.setReadout('Q', `${fmt(Q, 0)} kJ`);
            api.setReadout('t_el', `${fmt(elapsed, 1)} s`);
            api.setStatus(__t('s.a3effffe', st.st, fmt(st.T,1), fmt(Q,0)));
          }
        };
      }
    },
    {
      id: 'gas', grade: '12', topic: __t('s.8e393423'),
      title: __t('s.5be75f19'),
      hint: __t('s.65ba9069'),
      formulas: ['p·V = n·R·T', __t('s.546323f7'), __t('s.c88d3005'), __t('s.2587fc1e')],
      guide: __t('s.0e9868ac'),
      create(api) {
        let proc = 'free', autoRun = false, simPhase = 0;
        let V = 2.0, T = 300, n = 0.08, R = 8.314;
        let isoBarP = (n * R * 300) / 2.0; // constant pressure target for isobaric mode
        let isoThermT = 300;               // constant temperature target for isothermal mode
        let isoChorV = 2.0;                // constant volume target for isochoric mode
        let dragging = false, hoverPiston = false;
        let trail = [];
        let graphView = 'all', swapAxes = false;
        const particles = Array.from({ length: 65 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 }));

        // Last cylinder geometry cached for crisp pointer hit-testing
        let geom = { cx: 48, cw: 146, cy0: 320, maxH: 200, lidY: 200 };

        function pushTrail() {
          const pKPa = (n * R * T) / V;
          const last = trail[trail.length - 1];
          if (!last || Math.hypot(last.V - V, (last.p - pKPa) / 100, (last.T - T) / 120) > 0.03) {
            trail.push({ V, p: pKPa, T });
            if (trail.length > 140) trail.shift();
          }
        }

        const sV = api.addSlider({ label: __t('s.3d9429c5'), min: 1.0, max: 4.0, step: 0.05, value: V, unit: 'L', onChange: v => {
          V = v;
          if (proc === 'isobar') {
            T = clamp((isoBarP * V) / (n * R), 150, 600);
            sT.set(T);
          } else if (proc === 'isochor') {
            isoChorV = V;
            trail = [];
          }
          pushTrail();
        }});
        const sT = api.addSlider({ label: __t('s.a66008ba'), min: 150, max: 600, step: 5, value: T, unit: 'K', decimals: 0, onChange: v => {
          T = v;
          if (proc === 'isobar') {
            V = clamp((n * R * T) / isoBarP, 1.0, 4.0);
            sV.set(V);
          } else if (proc === 'isotherm') {
            isoThermT = T;
            trail = [];
          }
          pushTrail();
        }});
        const selProc = api.addSelect({
          label: __t('s.be00289e'),
          value: proc,
          options: [
            { value: 'free', label: __t('s.d36bde4a') },
            { value: 'isotherm', label: __t('s.20c20741') },
            { value: 'isobar', label: __t('s.751bca71') },
            { value: 'isochor', label: __t('s.f0e454db') }
          ],
          onChange: v => {
            proc = v;
            simPhase = 0;
            trail = [];
            if (v === 'isotherm') {
              isoThermT = clamp(T, 180, 560);
              T = isoThermT; sT.set(T);
              autoRun = true; tAuto.set(true);
            } else if (v === 'isobar') {
              isoBarP = clamp((n * R * T) / V, 60, 165);
              autoRun = true; tAuto.set(true);
            } else if (v === 'isochor') {
              isoChorV = clamp(V, 1.2, 3.6);
              V = isoChorV; sV.set(V);
              autoRun = true; tAuto.set(true);
            } else {
              autoRun = false; tAuto.set(false);
            }
            pushTrail();
          }
        });
        const tAuto = api.addToggle({
          label: __t('s.55f47792'),
          checked: false,
          onChange: v => {
            autoRun = v;
            if (v && proc === 'free') {
              proc = 'isotherm';
              isoThermT = T;
              selProc.set?.('isotherm');
              trail = [];
            }
          }
        });
        api.addSelect({
          label: __t('s.8bf99f08'),
          value: graphView,
          options: [
            { value: 'all', label: __t('s.e4b43c16') },
            { value: 'pV', label: __t('s.34ce621e') },
            { value: 'pT', label: __t('s.61d560ae') },
            { value: 'VT', label: __t('s.71703db8') }
          ],
          onChange: v => graphView = v
        });
        api.addToggle({
          label: __t('s.bd1f62ca'),
          checked: false,
          onChange: v => swapAxes = v
        });
        api.addReadout('p', __t('s.260c11a2'));
        api.addReadout('V', __t('s.fe3d34d1'));
        api.addReadout('T', __t('s.f334a50c'));

        function drawGauge(ctx, gx, gy, r, val, maxVal) {
          const col = C();
          ctx.save();
          const bg = ctx.createLinearGradient(gx - r, gy - r, gx + r, gy + r);
          bg.addColorStop(0, '#94a3b8'); bg.addColorStop(1, '#334155');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(gx, gy, r + 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = col.light ? '#f8fafc' : '#0f172a';
          ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
          const a0 = Math.PI * 0.78, a1 = Math.PI * 2.22;
          for (let i = 0; i <= 8; i++) {
            const a = lerp(a0, a1, i / 8);
            ctx.strokeStyle = i >= 6 ? col.coral : col.dim; ctx.lineWidth = i % 2 === 0 ? 2 : 1;
            ctx.beginPath();
            ctx.moveTo(gx + Math.cos(a) * (r - 8), gy + Math.sin(a) * (r - 8));
            ctx.lineTo(gx + Math.cos(a) * (r - 2), gy + Math.sin(a) * (r - 2));
            ctx.stroke();
          }
          const frac = clamp(val / maxVal, 0, 1);
          const ang = lerp(a0, a1, frac);
          drawArrow(ctx, gx, gy, gx + Math.cos(ang) * (r - 7), gy + Math.sin(ang) * (r - 7), col.coral, 2.2, 6);
          ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(gx, gy, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.font = 'bold 8.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center';
          ctx.fillText('kPa', gx, gy + r * 0.56);
          ctx.restore();
        }

        function hitPiston(x, y) {
          const handleTop = Math.max(30, geom.lidY - 62);
          return x >= geom.cx - 10 && x <= geom.cx + geom.cw + 10 && y >= handleTop && y <= geom.lidY + 26;
        }

        return {
          reset() {
            V = 2.0; T = 300; simPhase = 0; trail = [];
            isoBarP = (n * R * 300) / 2.0; isoThermT = 300; isoChorV = 2.0;
            sV.set(V); sT.set(T);
            pushTrail();
          },
          onPointerDown(x, y) {
            if (hitPiston(x, y)) {
              dragging = true;
              if (autoRun && proc !== 'isochor') { autoRun = false; tAuto.set(false); }
            }
          },
          onPointerMove(x, y) {
            hoverPiston = hitPiston(x, y);
            if (!dragging) return;
            if (proc === 'isochor') return; // Volume locked in isochoric process
            const targetCurH = clamp(geom.cy0 - y - 8, (1.0 / 4.0) * geom.maxH, geom.maxH);
            const newV = clamp((targetCurH / geom.maxH) * 4.0, 1.0, 4.0);
            V = newV;
            if (proc === 'isobar') {
              T = clamp((isoBarP * V) / (n * R), 150, 600);
              V = clamp((n * R * T) / isoBarP, 1.0, 4.0);
              sT.set(T);
            }
            sV.set(V);
            pushTrail();
          },
          onPointerUp() { dragging = false; },
          update(dt) {
            // Automatic gas process playback
            if (autoRun && !dragging) {
              simPhase += dt * 1.15;
              const osc = 0.5 - 0.5 * Math.cos(simPhase); // smooth 0 -> 1 -> 0
              if (proc === 'isotherm') {
                T = isoThermT;
                V = lerp(1.15, 3.85, osc);
                sV.set(V);
                pushTrail();
              } else if (proc === 'isobar') {
                const tMin = Math.max(150, (isoBarP * 1.05) / (n * R));
                const tMax = Math.min(600, (isoBarP * 3.90) / (n * R));
                T = lerp(tMin, tMax, osc);
                V = clamp((n * R * T) / isoBarP, 1.0, 4.0);
                sT.set(T); sV.set(V);
                pushTrail();
              } else if (proc === 'isochor') {
                V = isoChorV;
                T = lerp(160, 580, osc);
                sV.set(V); sT.set(T);
                pushTrail();
              }
            }

            const spd = Math.sqrt(T / 300) * 1.15;
            particles.forEach(p => {
              p.x += p.vx * dt * spd; p.y += p.vy * dt * spd;
              if (p.x < 0) { p.x = 0; p.vx *= -1; }
              if (p.x > 1) { p.x = 1; p.vx *= -1; }
              if (p.y < 0) { p.y = 0; p.vy *= -1; }
              if (p.y > 1) { p.y = 1; p.vy *= -1; }
            });
          },
          draw(ctx, w, h) {
            const col = C();
            const pKPa = (n * R * T) / V;
            const boxW = Math.min(315, w * 0.44);
            drawBoxPanel(ctx, 18, 18, boxW, h - 36, __t('s.ceeb391b'));

            const cw = Math.min(146, boxW * 0.48);
            const cx = 48;
            const cy0 = h - 72;
            const maxH = Math.min(h - 190, 220);
            const curH = (V / 4.0) * maxH;
            const lidY = cy0 - curH - 16;
            geom = { cx, cw, cy0, maxH, lidY };

            const tempFrac = clamp((T - 150) / 450, 0, 1);

            // Gas interior subtle thermal tint
            ctx.fillStyle = tempFrac > 0.6
              ? `rgba(244,63,94,${0.10 + tempFrac * 0.16})`
              : tempFrac < 0.35
                ? `rgba(56,189,248,${0.13 + (1 - tempFrac) * 0.12})`
                : 'rgba(16,185,129,0.10)';
            ctx.fillRect(cx, cy0 - curH, cw, curH);

            // Particles moving inside chamber
            const pCol = T > 430 ? col.coral : T < 240 ? col.cyan : col.accent;
            ctx.fillStyle = pCol;
            particles.forEach(p => {
              const px = cx + 8 + p.x * (cw - 16);
              const py = cy0 - 7 - p.y * Math.max(10, curH - 14);
              ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
            });

            // Glass cylinder walls with metallic sheen
            const wallG = ctx.createLinearGradient(cx, 0, cx + cw, 0);
            wallG.addColorStop(0, 'rgba(148,163,184,0.28)');
            wallG.addColorStop(0.18, 'rgba(255,255,255,0.22)');
            wallG.addColorStop(0.85, 'rgba(255,255,255,0.04)');
            wallG.addColorStop(1, 'rgba(100,116,139,0.25)');
            ctx.fillStyle = wallG;
            ctx.fillRect(cx, cy0 - maxH - 8, cw, maxH + 8);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(cx, cy0 - maxH - 10); ctx.lineTo(cx, cy0);
            ctx.lineTo(cx + cw, cy0); ctx.lineTo(cx + cw, cy0 - maxH - 10);
            ctx.stroke();

            // Graduated volume ticks on left edge
            ctx.font = 'bold 9.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            for (let lv = 1; lv <= 4; lv++) {
              const ty = cy0 - (lv / 4.0) * maxH;
              ctx.strokeStyle = col.dim; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(cx - 7, ty); ctx.lineTo(cx + 8, ty); ctx.stroke();
              ctx.fillText(`${lv}L`, cx - 10, ty);
            }

            // 3D Metallic Piston Head + rubber O-rings + drag highlight
            ctx.save();
            if (dragging || hoverPiston) {
              ctx.shadowColor = proc === 'isochor' ? 'rgba(244,63,94,0.65)' : 'rgba(56,189,248,0.65)';
              ctx.shadowBlur = dragging ? 14 : 8;
            }
            const pGrad = ctx.createLinearGradient(cx, lidY, cx + cw, lidY);
            pGrad.addColorStop(0, '#475569'); pGrad.addColorStop(0.32, '#cbd5e1');
            pGrad.addColorStop(0.7, '#64748b'); pGrad.addColorStop(1, '#1e293b');
            ctx.fillStyle = pGrad;
            drawRoundRect(ctx, cx + 2, lidY, cw - 4, 16, 2); ctx.fill();
            ctx.restore();

            // Rubber gaskets
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx + 1, lidY + 3, 5, 10);
            ctx.fillRect(cx + cw - 6, lidY + 3, 5, 10);

            // Mechanical lock pins on cylinder walls during Đẳng tích (isochor)
            if (proc === 'isochor') {
              ctx.save();
              ctx.fillStyle = '#f43f5e';
              ctx.strokeStyle = '#fff';
              ctx.lineWidth = 1.2;
              drawRoundRect(ctx, cx - 10, lidY + 4, 14, 8, 2); ctx.fill(); ctx.stroke();
              drawRoundRect(ctx, cx + cw - 4, lidY + 4, 14, 8, 2); ctx.fill(); ctx.stroke();
              ctx.restore();
            }

            // Piston rod & draggable knob handle
            const rodX = cx + cw / 2;
            const handleY = Math.max(38, lidY - 54);
            const rodGrad = ctx.createLinearGradient(rodX - 7, 0, rodX + 7, 0);
            rodGrad.addColorStop(0, '#475569'); rodGrad.addColorStop(0.5, '#e2e8f0'); rodGrad.addColorStop(1, '#334155');
            ctx.fillStyle = rodGrad;
            ctx.fillRect(rodX - 6, handleY + 8, 12, lidY - (handleY + 8));
            ctx.fillStyle = dragging ? '#0284c7' : (hoverPiston ? '#38bdf8' : '#475569');
            drawRoundRect(ctx, rodX - 28, handleY, 56, 12, 5); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();

            // Tiny drag hint near handle
            const dragHint = proc === 'isochor' ? __t('s.16cf8b44') : (dragging ? __t('s.2e17c7f0') : __t('s.e1cc5a72'));
            drawLabel(ctx, dragHint, rodX, Math.max(54, handleY - 11), proc === 'isochor' ? col.coral : (dragging || hoverPiston ? col.cyan : col.dim), false, 'center');

            // Thermal plate (heater/cooler) under cylinder base
            const hPlate = ctx.createLinearGradient(cx - 6, cy0 + 2, cx + cw + 6, cy0 + 2);
            hPlate.addColorStop(0, T > 360 ? '#ea580c' : T < 240 ? '#0284c7' : '#475569');
            hPlate.addColorStop(0.5, T > 360 ? '#fbbf24' : T < 240 ? '#38bdf8' : '#94a3b8');
            hPlate.addColorStop(1, T > 360 ? '#ea580c' : T < 240 ? '#0284c7' : '#475569');
            ctx.fillStyle = hPlate;
            drawRoundRect(ctx, cx - 8, cy0 + 3, cw + 16, 16, 4); ctx.fill();
            drawLabel(ctx, T > 360 ? __t('s.80f89592') : T < 240 ? __t('s.1b6c1176') : __t('s.d99619d7'), cx + cw / 2, cy0 + 30, pCol, false, 'center');

            // Connected Manometer Pressure Gauge on the right side of the cylinder
            const gaugeX = cx + cw + Math.min(62, (boxW - cw - 52) * 0.65);
            const gaugeY = cy0 - curH * 0.5;
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(cx + cw, gaugeY); ctx.lineTo(gaugeX - 24, gaugeY); ctx.stroke();
            drawGauge(ctx, gaugeX, gaugeY, 26, pKPa, 420);

            // Right side: 3 Swappable Graphs (p-V, p-T, V-T)
            const gx = 34 + boxW, gw = w - gx - 18, gh = h - 36;
            const pMax = 450, vMax = 4.4, tMax = 650;
            const trCol = proc === 'isobar' ? (col.emerald || '#10b981') : proc === 'isochor' ? col.coral : proc === 'isotherm' ? col.cyan : col.amber;

            function drawSinglePlot(bx, by, bw, bh, type) {
              // Define x/y variable meta based on type and swapAxes
              const defs = {
                pV: {
                  title: swapAxes ? 'V – p' : 'p – V',
                  xKey: swapAxes ? 'p' : 'V', yKey: swapAxes ? 'V' : 'p',
                  xLbl: swapAxes ? 'p (kPa)' : 'V (L)', yLbl: swapAxes ? 'V (L)' : 'p (kPa)',
                  xMax: swapAxes ? pMax : vMax, yMax: swapAxes ? vMax : pMax
                },
                pT: {
                  title: swapAxes ? 'T – p' : 'p – T',
                  xKey: swapAxes ? 'p' : 'T', yKey: swapAxes ? 'T' : 'p',
                  xLbl: swapAxes ? 'p (kPa)' : 'T (K)', yLbl: swapAxes ? 'T (K)' : 'p (kPa)',
                  xMax: swapAxes ? pMax : tMax, yMax: swapAxes ? tMax : pMax
                },
                VT: {
                  title: swapAxes ? 'T – V' : 'V – T',
                  xKey: swapAxes ? 'V' : 'T', yKey: swapAxes ? 'T' : 'V',
                  xLbl: swapAxes ? 'V (L)' : 'T (K)', yLbl: swapAxes ? 'T (K)' : 'V (L)',
                  xMax: swapAxes ? vMax : tMax, yMax: swapAxes ? tMax : vMax
                }
              }[type];

              const compact = bh < 210 || bw < 220;
              drawBoxPanel(ctx, bx, by, bw, bh, compact ? defs.title : __t('s.afa0dcb6', defs.title));
              const padL = compact ? 38 : 48, padR = 16, padT = compact ? 30 : 38, padB = compact ? 26 : 34;
              const ox = bx + padL, oy = by + bh - padB;
              const pw = Math.max(40, bw - padL - padR), ph = Math.max(40, bh - padT - padB);

              const valOf = (st, key) => key === 'p' ? Math.min(pMax, st.p) : key === 'V' ? st.V : st.T;
              const mapX = v => ox + clamp(v / defs.xMax, 0, 1) * (pw - 8);
              const mapY = v => oy - clamp(v / defs.yMax, 0, 1) * (ph - 8);

              // Axes
              ctx.save();
              ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.moveTo(ox, oy - ph); ctx.lineTo(ox, oy); ctx.lineTo(ox + pw, oy); ctx.stroke();
              ctx.font = compact ? 'bold 9px monospace' : 'bold 10.5px monospace';
              ctx.fillStyle = col.dim;
              ctx.textAlign = 'right'; ctx.fillText(defs.xLbl, ox + pw, oy + (compact ? 15 : 19));
              ctx.textAlign = 'left'; ctx.fillText(defs.yLbl, ox + 5, oy - ph + (compact ? 7 : 8));
              ctx.restore();

              // Reference family curves + active guide lines
              const drawCurve = (pts, stroke, lw, dash, alpha) => {
                ctx.save();
                ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.globalAlpha = alpha ?? 1;
                if (dash) ctx.setLineDash(dash);
                ctx.beginPath();
                pts.forEach((pt, i) => {
                  const sx = mapX(valOf(pt, defs.xKey)), sy = mapY(valOf(pt, defs.yKey));
                  i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
                });
                ctx.stroke();
                ctx.restore();
              };

              if (type === 'pV') {
                // Reference isotherms
                [200, 400, 600].forEach(Tr => {
                  const pts = [];
                  for (let i = 0; i <= 48; i++) {
                    const vv = 0.9 + (i / 48) * 3.3;
                    pts.push({ V: vv, p: (n * R * Tr) / vv, T: Tr });
                  }
                  drawCurve(pts, col.grid, 1.0, null, 0.9);
                });
                // Current isotherm
                const curPts = [];
                for (let i = 0; i <= 60; i++) {
                  const vv = 0.9 + (i / 60) * 3.3;
                  curPts.push({ V: vv, p: (n * R * T) / vv, T });
                }
                drawCurve(curPts, col.cyan, proc === 'isotherm' ? 2.4 : 1.5, null, proc === 'isotherm' ? 0.95 : 0.48);
                if (proc === 'isobar') drawCurve([{ V: 1.0, p: isoBarP, T: 0 }, { V: 4.0, p: isoBarP, T: 0 }], col.emerald || '#10b981', 2.2, [5, 4], 0.95);
                if (proc === 'isochor') drawCurve([{ V: isoChorV, p: 0, T: 0 }, { V: isoChorV, p: pMax, T: 0 }], col.coral, 2.2, [5, 4], 0.95);
              } else if (type === 'pT') {
                // Reference isochores (rays from origin)
                [1.0, 2.0, 4.0].forEach(Vr => {
                  drawCurve([{ T: 0, p: 0, V: Vr }, { T: tMax, p: (n * R * tMax) / Vr, V: Vr }], col.grid, 1.0, null, 0.9);
                });
                // Current isochore ray
                drawCurve([{ T: 0, p: 0, V }, { T: tMax, p: (n * R * tMax) / V, V }], col.coral, proc === 'isochor' ? 2.4 : 1.4, null, proc === 'isochor' ? 0.95 : 0.45);
                if (proc === 'isotherm') drawCurve([{ T: isoThermT, p: 0, V: 0 }, { T: isoThermT, p: pMax, V: 0 }], col.cyan, 2.2, [5, 4], 0.95);
                if (proc === 'isobar') drawCurve([{ T: 150, p: isoBarP, V: 0 }, { T: 600, p: isoBarP, V: 0 }], col.emerald || '#10b981', 2.2, [5, 4], 0.95);
              } else if (type === 'VT') {
                // Reference isobars (rays from origin)
                [60, 120, 240].forEach(Pr => {
                  drawCurve([{ T: 0, V: 0, p: Pr }, { T: tMax, V: (n * R * tMax) / Pr, p: Pr }], col.grid, 1.0, null, 0.9);
                });
                // Current isobar ray
                drawCurve([{ T: 0, V: 0, p: pKPa }, { T: tMax, V: (n * R * tMax) / pKPa, p: pKPa }], col.emerald || '#10b981', proc === 'isobar' ? 2.4 : 1.4, null, proc === 'isobar' ? 0.95 : 0.45);
                if (proc === 'isotherm') drawCurve([{ T: isoThermT, V: 1.0, p: 0 }, { T: isoThermT, V: 4.0, p: 0 }], col.cyan, 2.2, [5, 4], 0.95);
                if (proc === 'isochor') drawCurve([{ T: 150, V: isoChorV, p: 0 }, { T: 600, V: isoChorV, p: 0 }], col.coral, 2.2, [5, 4], 0.95);
              }

              // Live traced trajectory
              if (trail.length > 1) drawCurve(trail, trCol, compact ? 2.5 : 3.2, null, 0.95);

              // Current state point + dashed projections
              const cur = { p: pKPa, V, T };
              const sx = mapX(valOf(cur, defs.xKey)), sy = mapY(valOf(cur, defs.yKey));
              ctx.save(); ctx.strokeStyle = col.amber; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.1;
              ctx.beginPath(); ctx.moveTo(sx, oy); ctx.lineTo(sx, sy); ctx.lineTo(ox, sy); ctx.stroke(); ctx.restore();
              ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(sx, sy, compact ? 5.2 : 7, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4; ctx.stroke();
            }

            if (graphView === 'all') {
              const gap = 10;
              if (gw >= 540) {
                const subW = (gw - gap * 2) / 3;
                drawSinglePlot(gx, 18, subW, gh, 'pV');
                drawSinglePlot(gx + subW + gap, 18, subW, gh, 'pT');
                drawSinglePlot(gx + (subW + gap) * 2, 18, subW, gh, 'VT');
              } else {
                const subW = (gw - gap) / 2;
                const subH = (gh - gap) / 2;
                drawSinglePlot(gx, 18, subW, subH, 'pV');
                drawSinglePlot(gx + subW + gap, 18, subW, subH, 'pT');
                drawSinglePlot(gx, 18 + subH + gap, gw, subH, 'VT');
              }
            } else {
              drawSinglePlot(gx, 18, gw, gh, graphView);
            }

            api.setReadout('p', `${fmt(pKPa, 1)} kPa`, col.amber);
            api.setReadout('V', `${fmt(V, 2)} L`, col.cyan);
            api.setReadout('T', `${fmt(T, 0)} K`, pCol);
            const procLabel = proc === 'isotherm' ? __t('s.0a748747') : proc === 'isobar' ? __t('s.a45626f1') : proc === 'isochor' ? __t('s.a055b42b') : __t('s.40d06bcd');
            api.setStatus(__t('s.0065507d', procLabel, fmt(pKPa * V / T, 3), fmt(pKPa, 1)));
          }
        };
      }
    },
    {
      id: 'piston_eq',
      grade: '12',
      topic: __t('s.ps_peq_topic'),
      title: __t('s.ps_peq_title'),
      hint: __t('s.ps_peq_hint'),
      formulas: [
        __t('s.ps_peq_f1'),
        __t('s.ps_peq_f2'),
        __t('s.ps_peq_f3'),
        __t('s.ps_peq_f4')
      ],
      guide: __t('s.ps_peq_guide'),
      create(api) {
        const g = 9.8, R = 8.314;
        const hMin = 0.14, hMax = 1.45;
        let mode = 'vertical'; // 'vertical' | 'horizontal'
        let mWeight = 12, mPiston = 2.0, S_cm2 = 40;
        let p0 = 101.3, T = 300, n = 0.16, Fms = 0;
        let hPos = 0.62, hRef = 0.62, vel = 0;
        let wFric = 0; // accumulated friction energy dissipated (J)
        let fActual = 0, stateTag = 'eq'; // 'eq' | 'static' | 'slide_out' | 'slide_in' | 'wall'
        let dragging = false, hoverPiston = false;
        let geom1 = { mode: 'vertical', x0: 0, y0: 0, cw: 140, ch: 200, posPx: 0, thick: 20 };

        const particles = Array.from({ length: 56 }, () => ({
          u: Math.random(), v: Math.random(),
          du: (Math.random() - 0.5) * 2, dv: (Math.random() - 0.5) * 2
        }));

        function calcDerived(hVal) {
          const S_m2 = S_cm2 * 1e-4;
          const p0_Pa = p0 * 1e3;
          const F0 = p0_Pa * S_m2;
          const P_tot = mode === 'vertical' ? (mWeight + mPiston) * g : 0;
          const pCenterKPa = p0 + P_tot / (S_m2 * 1000);
          const dpFKPa = Fms / (S_m2 * 1000);
          const pMinKPa = Math.max(10, pCenterKPa - dpFKPa);
          const pMaxKPa = pCenterKPa + dpFKPa;
          const V_m3 = S_m2 * Math.max(hMin, hVal);
          const pGasPa = (n * R * T) / V_m3;
          const pGasKPa = pGasPa / 1000;
          const FGas = pGasPa * S_m2;
          const FDrive = FGas - F0 - P_tot;
          return { S_m2, p0_Pa, F0, P_tot, pCenterKPa, dpFKPa, pMinKPa, pMaxKPa, V_m3, pGasPa, pGasKPa, FGas, FDrive };
        }

        function syncRefToCurrent() {
          hRef = hPos;
          wFric = 0;
        }

        function snapToEquilibrium() {
          const d = calcDerived(hPos);
          const hEq = clamp((n * R * T) / (d.pCenterKPa * 1000 * d.S_m2), hMin, hMax);
          hPos = hEq;
          vel = 0;
          fActual = 0;
          stateTag = 'eq';
        }

        const selMode = api.addSelect({
          label: __t('s.ps_peq_sel_mode'),
          value: mode,
          options: [
            { value: 'vertical', label: __t('s.ps_peq_opt_vert') },
            { value: 'horizontal', label: __t('s.ps_peq_opt_horiz') }
          ],
          onChange: v => {
            mode = v;
            if (v === 'horizontal' && Fms < 5) {
              Fms = 45; sFms.set(45);
            } else if (v === 'vertical') {
              Fms = 0; sFms.set(0);
            }
            vel = 0;
            wFric = 0;
          }
        });
        const sWeight = api.addSlider({ label: __t('s.ps_peq_sl_m'), min: 0, max: 40, step: 0.5, value: mWeight, unit: 'kg', decimals: 1, onChange: v => { mWeight = v; } });
        const sPiston = api.addSlider({ label: __t('s.ps_peq_sl_mp'), min: 0.5, max: 15, step: 0.5, value: mPiston, unit: 'kg', decimals: 1, onChange: v => { mPiston = v; } });
        const sS = api.addSlider({ label: __t('s.ps_peq_sl_S'), min: 15, max: 100, step: 1, value: S_cm2, unit: 'cm²', decimals: 0, onChange: v => { S_cm2 = v; } });
        const sP0 = api.addSlider({ label: __t('s.ps_peq_sl_p0'), min: 60, max: 150, step: 1, value: p0, unit: 'kPa', decimals: 1, onChange: v => { p0 = v; } });
        const sT = api.addSlider({ label: __t('s.ps_peq_sl_T'), min: 180, max: 650, step: 5, value: T, unit: 'K', decimals: 0, onChange: v => { T = v; } });
        const sN = api.addSlider({ label: __t('s.ps_peq_sl_n'), min: 0.05, max: 0.45, step: 0.01, value: n, unit: 'mol', decimals: 2, onChange: v => { n = v; } });
        const sFms = api.addSlider({ label: __t('s.ps_peq_sl_fms'), min: 0, max: 220, step: 5, value: Fms, unit: 'N', decimals: 0, onChange: v => { Fms = v; } });

        api.addButtons([
          { label: __t('s.ps_peq_btn_heat'), onClick: () => { T = clamp(T + 40, 180, 650); sT.set(T); } },
          { label: __t('s.ps_peq_btn_cool'), onClick: () => { T = clamp(T - 40, 180, 650); sT.set(T); } },
          { label: __t('s.ps_peq_btn_eq'), onClick: () => { snapToEquilibrium(); } },
          { label: __t('s.ps_peq_btn_sync'), onClick: () => { syncRefToCurrent(); } }
        ]);

        api.addReadout('p_gas', __t('s.ps_peq_ro_p1'));
        api.addReadout('p_eq', __t('s.ps_peq_ro_peq'));
        api.addReadout('vol', __t('s.ps_peq_ro_dh'));
        api.addReadout('work', __t('s.ps_peq_ro_work'));

        function hitPiston(x, y) {
          if (geom1.mode === 'vertical') {
            return x >= geom1.x0 - 16 && x <= geom1.x0 + geom1.cw + 16 && y >= geom1.posPx - 36 && y <= geom1.posPx + geom1.thick + 18;
          }
          return x >= geom1.posPx - 14 && x <= geom1.posPx + geom1.thick + 32 && y >= geom1.y0 - 14 && y <= geom1.y0 + geom1.ch + 14;
        }

        function setFromPointer(x, y) {
          if (geom1.mode === 'vertical') {
            const innerH = geom1.ch - geom1.thick - 10;
            const frac = clamp((geom1.y0 + geom1.ch - 6 - y) / Math.max(20, innerH), 0, 1);
            hPos = hMin + frac * (hMax - hMin);
          } else {
            const innerW = geom1.cw - geom1.thick - 10;
            const frac = clamp((x - (geom1.x0 + 6)) / Math.max(20, innerW), 0, 1);
            hPos = hMin + frac * (hMax - hMin);
          }
          // Synchronize BOTH pistons while dragging!
          hRef = hPos;
          vel = 0;
          wFric = 0;
        }

        snapToEquilibrium();
        syncRefToCurrent();

        // Local crisp text helper (NO bogus vector arrows!)
        function txt(ctx, str, x, y, color, opts = {}) {
          const {
            size = 11,
            weight = '600',
            align = 'left',
            baseline = 'middle',
            maxW = null
          } = opts;
          ctx.save();
          ctx.font = `${weight} ${size}px "Be Vietnam Pro", system-ui, -apple-system, sans-serif`;
          ctx.fillStyle = color;
          ctx.textAlign = align;
          ctx.textBaseline = baseline;
          if (maxW != null) ctx.fillText(str, x, y, maxW);
          else ctx.fillText(str, x, y);
          ctx.restore();
        }

        function drawPill(ctx, str, cx, cy, fg, bg, border, size = 10.5, weight = '700') {
          ctx.save();
          ctx.font = `${weight} ${size}px "Be Vietnam Pro", system-ui, -apple-system, sans-serif`;
          const tw = ctx.measureText(str).width;
          const pw = tw + 12, ph = size + 8;
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 999);
          ctx.fill();
          if (border) {
            ctx.strokeStyle = border;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
          ctx.fillStyle = fg;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(str, cx, cy + 0.5);
          ctx.restore();
        }

        function drawDimLine(ctx, x1, y1, x2, y2, label, color, side = 'left') {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          if (Math.abs(x1 - x2) < 1) {
            ctx.moveTo(x1 - 4, y1); ctx.lineTo(x1 + 4, y1);
            ctx.moveTo(x2 - 4, y2); ctx.lineTo(x2 + 4, y2);
            ctx.stroke();
            const my = (y1 + y2) / 2;
            txt(ctx, label, x1 + (side === 'left' ? -7 : 7), my, color, {
              size: 10.5, weight: '700', align: side === 'left' ? 'right' : 'left'
            });
          } else {
            ctx.moveTo(x1, y1 - 4); ctx.lineTo(x1, y1 + 4);
            ctx.moveTo(x2, y2 - 4); ctx.lineTo(x2, y2 + 4);
            ctx.stroke();
            const mx = (x1 + x2) / 2;
            txt(ctx, label, mx, y1 + (side === 'top' ? -10 : 11), color, {
              size: 10.5, weight: '700', align: 'center'
            });
          }
          ctx.restore();
        }

        return {
          getDragHint() {
            if (geom1.mode === 'vertical') {
              return {
                x: geom1.x0 + geom1.cw / 2,
                y: geom1.posPx + geom1.thick / 2,
                axis: 'vertical',
                dx: 0,
                dy: -40
              };
            }
            return {
              x: geom1.posPx + geom1.thick + 14,
              y: geom1.y0 + geom1.ch / 2,
              axis: 'horizontal',
              dx: 42,
              dy: 0
            };
          },
          onPointerDown(x, y) {
            if (hitPiston(x, y)) {
              dragging = true;
              setFromPointer(x, y);
            }
          },
          onPointerMove(x, y) {
            hoverPiston = hitPiston(x, y);
            if (dragging) setFromPointer(x, y);
          },
          onPointerUp() {
            if (dragging) {
              // Lock reference frame at exact release position
              hRef = hPos;
              wFric = 0;
            }
            dragging = false;
          },
          reset() {
            mode = 'vertical'; selMode.set('vertical');
            mWeight = 12; sWeight.set(12);
            mPiston = 2.0; sPiston.set(2.0);
            S_cm2 = 40; sS.set(40);
            p0 = 101.3; sP0.set(101.3);
            T = 300; sT.set(300);
            n = 0.16; sN.set(0.16);
            Fms = 0; sFms.set(0);
            dragging = false;
            snapToEquilibrium();
            syncRefToCurrent();
          },
          update(dt) {
            const safeDt = Math.min(dt, 0.04);
            const speedScale = 0.35 + 0.55 * Math.sqrt(T / 300);
            for (const pt of particles) {
              pt.u += pt.du * speedScale * safeDt;
              pt.v += pt.dv * speedScale * safeDt;
              if (pt.u < 0.02) { pt.u = 0.02; pt.du = Math.abs(pt.du); }
              if (pt.u > 0.98) { pt.u = 0.98; pt.du = -Math.abs(pt.du); }
              if (pt.v < 0.02) { pt.v = 0.02; pt.dv = Math.abs(pt.dv); }
              if (pt.v > 0.98) { pt.v = 0.98; pt.dv = -Math.abs(pt.dv); }
            }

            const d = calcDerived(hPos);
            if (dragging) {
              if (Math.abs(d.FDrive) <= Fms) {
                fActual = -d.FDrive;
                stateTag = Fms > 0 && Math.abs(d.FDrive) > 0.5 ? 'static' : 'eq';
              } else {
                fActual = -Math.sign(d.FDrive) * Fms;
                stateTag = d.FDrive > 0 ? 'slide_out' : 'slide_in';
              }
              return;
            }

            const effMass = Math.max(0.8, mode === 'vertical' ? mPiston + mWeight : mPiston) * 0.45;
            const damping = 5.2;
            const subSteps = 4;
            const hDt = safeDt / subSteps;

            for (let s = 0; s < subSteps; s++) {
              const cur = calcDerived(hPos);
              const FDrive = cur.FDrive;
              if (Math.abs(vel) < 0.008 && Math.abs(FDrive) <= Fms + 0.05) {
                vel = 0;
                fActual = -FDrive;
                stateTag = (Fms > 0 && Math.abs(FDrive) > 0.6) ? 'static' : 'eq';
                break;
              }
              const fDir = Math.abs(vel) >= 0.008 ? Math.sign(vel) : Math.sign(FDrive);
              const fFric = -fDir * Fms;
              const FNet = FDrive + fFric - damping * vel;
              vel += (FNet / effMass) * hDt;
              vel = clamp(vel, -1.8, 1.8);
              const prevH = hPos;
              hPos += vel * hDt;
              fActual = fFric;
              stateTag = FDrive > 0 ? 'slide_out' : 'slide_in';

              if (hPos <= hMin) {
                hPos = hMin;
                if (vel < 0) vel = 0;
                if (FDrive < -Fms) stateTag = 'wall';
              } else if (hPos >= hMax) {
                hPos = hMax;
                if (vel > 0) vel = 0;
                if (FDrive > Fms) stateTag = 'wall';
              }
              const dhStep = Math.abs(hPos - prevH);
              if (dhStep > 0 && Fms > 0) {
                wFric += Math.abs(fFric) * dhStep;
              }
            }
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            const d1 = calcDerived(hPos);
            const dR = calcDerived(hRef);
            const pad = 14, gap = 12;
            const topH = Math.round((h - pad * 2 - gap) * 0.64);
            const botY = pad + topH + gap;
            const botH = h - botY - pad;
            const pW = Math.floor((w - pad * 2 - gap) / 2);
            const x1Panel = pad;
            const x2Panel = pad + pW + gap;

            // Colors
            const atmCol = light ? '#0284c7' : '#38bdf8';
            const gasVecCol = light ? '#059669' : '#34d399';
            const weightCol = '#ef4444';
            const fricCol = '#f97316';
            const wallStroke = light ? '#334155' : '#cbd5e1';
            const pillBg = light ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)';
            const gasBase = T >= 420 ? (light ? 'rgba(244,63,94,' : 'rgba(251,113,133,') :
                            T <= 240 ? (light ? 'rgba(2,132,199,' : 'rgba(56,189,248,') :
                                       (light ? 'rgba(245,158,11,' : 'rgba(251,191,36,');
            const partCol = T >= 420 ? col.coral : (T <= 240 ? col.cyan : col.amber);

            // Panel frames
            const drawPanelFrame = (px, py, pw, ph, title, chipText, chipCol, highlightBorder = false) => {
              ctx.save();
              ctx.fillStyle = light ? 'rgba(255,255,255,0.86)' : 'rgba(15,23,42,0.62)';
              ctx.strokeStyle = highlightBorder ? (light ? '#0ea5e9' : '#38bdf8') : (light ? 'rgba(148,163,184,0.42)' : 'rgba(148,163,184,0.22)');
              ctx.lineWidth = highlightBorder ? 1.8 : 1.1;
              ctx.beginPath();
              ctx.roundRect(px, py, pw, ph, 14);
              ctx.fill();
              ctx.stroke();
              ctx.restore();

              txt(ctx, title, px + 14, py + 18, col.dim, { size: 10.5, weight: '800', maxW: pw - 104 });
              if (chipText) {
                ctx.save();
                ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
                const cw = ctx.measureText(chipText).width + 14;
                const cx = px + pw - cw - 12, cy = py + 9;
                ctx.fillStyle = light ? 'rgba(241,245,249,0.95)' : 'rgba(30,41,59,0.9)';
                ctx.strokeStyle = chipCol;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.roundRect(cx, cy, cw, 18, 999);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = chipCol;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(chipText, cx + cw / 2, cy + 9.5);
                ctx.restore();
              }
            };

            drawPanelFrame(
              x1Panel, pad, pW, topH,
              __t('s.ps_peq_hdr_1'),
              dragging ? __t('s.ps_peq_chip_drag') : __t('s.ps_peq_chip_free'),
              dragging ? atmCol : gasVecCol,
              dragging
            );
            drawPanelFrame(
              x2Panel, pad, pW, topH,
              __t('s.ps_peq_hdr_2'),
              dragging ? __t('s.ps_peq_chip_sync') : __t('s.ps_peq_chip_lock'),
              dragging ? atmCol : '#f59e0b',
              false
            );

            // Compute status badge text for Frame 1
            const badgeText =
              stateTag === 'static' ? __t('s.ps_peq_badge_static') :
              stateTag === 'slide_out' ? (mode === 'vertical' ? __t('s.ps_peq_badge_out_v') : __t('s.ps_peq_badge_out_h')) :
              stateTag === 'slide_in' ? (mode === 'vertical' ? __t('s.ps_peq_badge_in_v') : __t('s.ps_peq_badge_in_h')) :
              stateTag === 'wall' ? __t('s.ps_peq_badge_wall') :
              __t('s.ps_peq_badge_eq');
            const badgeCol =
              stateTag === 'static' ? fricCol :
              stateTag === 'eq' ? '#10b981' :
              stateTag === 'wall' ? '#ef4444' : atmCol;

            // Draw a single cylinder assembly (isControl = true for Frame 1, false for Frame 2)
            function drawCylinder(px, py, pw, ph, hVal, dVal, otherHVal, isControl) {
              const cx = px + pw / 2;
              const norm = (hVal - hMin) / (hMax - hMin);
              const normOther = (otherHVal - hMin) / (hMax - hMin);
              const gasAlpha = clamp(0.12 + (dVal.pGasKPa / 320) * 0.24, 0.12, 0.36);

              if (mode === 'vertical') {
                const cw = Math.min(144, Math.max(96, pw * 0.36));
                const ch = Math.min(220, Math.max(138, ph * 0.56));
                const x0 = cx - cw / 2;
                const yBottom = py + ph - 52;
                const y0 = yBottom - ch;
                const thick = 20;
                const innerH = ch - thick - 10;
                const pistonBottomY = yBottom - 6 - (0.08 + norm * 0.92) * innerH;
                const pistonTopY = pistonBottomY - thick;
                const otherBottomY = yBottom - 6 - (0.08 + normOther * 0.92) * innerH;

                if (isControl) geom1 = { mode: 'vertical', x0, y0, cw, ch, posPx: pistonTopY, thick };

                // Machined stand base
                ctx.save();
                const baseGrad = ctx.createLinearGradient(0, yBottom, 0, yBottom + 10);
                baseGrad.addColorStop(0, light ? '#94a3b8' : '#475569');
                baseGrad.addColorStop(1, light ? '#64748b' : '#1e293b');
                ctx.fillStyle = baseGrad;
                ctx.beginPath();
                ctx.roundRect(x0 - 20, yBottom, cw + 40, 10, 4);
                ctx.fill();
                ctx.restore();

                // Glass cylinder subtle backdrop
                ctx.save();
                const glassGrad = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
                glassGrad.addColorStop(0, light ? 'rgba(203,213,225,0.28)' : 'rgba(148,163,184,0.10)');
                glassGrad.addColorStop(0.22, light ? 'rgba(255,255,255,0.36)' : 'rgba(255,255,255,0.06)');
                glassGrad.addColorStop(1, light ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.18)');
                ctx.fillStyle = glassGrad;
                ctx.fillRect(x0 + 2, y0, cw - 4, ch);
                ctx.restore();

                // Gas chamber fill
                const gasH = yBottom - 3 - pistonBottomY;
                ctx.save();
                ctx.fillStyle = gasBase + gasAlpha.toFixed(3) + ')';
                ctx.fillRect(x0 + 3, pistonBottomY, cw - 6, gasH);

                // Delta shading band on comparison frame (Frame 2)
                if (!isControl && Math.abs(hVal - otherHVal) > 0.006) {
                  const dyTop = Math.min(pistonBottomY, otherBottomY);
                  const dyH = Math.abs(pistonBottomY - otherBottomY);
                  ctx.fillStyle = otherHVal > hVal ? 'rgba(16,185,129,0.20)' : 'rgba(244,63,94,0.20)';
                  ctx.fillRect(x0 + 3, dyTop, cw - 6, dyH);
                }

                // Particles
                ctx.fillStyle = partCol;
                for (const pt of particles) {
                  const pxp = x0 + 7 + pt.u * (cw - 14);
                  const pyp = pistonBottomY + 5 + pt.v * Math.max(5, gasH - 10);
                  ctx.beginPath();
                  ctx.arc(pxp, pyp, 2.0, 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.restore();

                // Reference dashed line showing the OTHER piston's position
                if (Math.abs(hVal - otherHVal) > 0.006) {
                  ctx.save();
                  ctx.strokeStyle = isControl ? 'rgba(245,158,11,0.85)' : 'rgba(16,185,129,0.85)';
                  ctx.lineWidth = 1.6;
                  ctx.setLineDash([5, 4]);
                  ctx.beginPath();
                  ctx.moveTo(x0 + 3, otherBottomY);
                  ctx.lineTo(x0 + cw - 3, otherBottomY);
                  ctx.stroke();
                  ctx.restore();
                }

                // Cylinder outer glass walls (open top)
                ctx.save();
                ctx.strokeStyle = wallStroke;
                ctx.lineWidth = 3.8;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(x0, yBottom);
                ctx.lineTo(x0 + cw, yBottom);
                ctx.lineTo(x0 + cw, y0);
                ctx.stroke();

                // Subtle vertical sheen stripe
                ctx.strokeStyle = light ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.14)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(x0 + 10, y0 + 6);
                ctx.lineTo(x0 + 10, yBottom - 6);
                ctx.stroke();

                // Friction roughness ticks
                if (Fms > 0) {
                  ctx.strokeStyle = light ? 'rgba(225,29,72,0.48)' : 'rgba(251,113,133,0.52)';
                  ctx.lineWidth = 1.5;
                  for (let yy = y0 + 12; yy < yBottom - 8; yy += 11) {
                    ctx.beginPath();
                    ctx.moveTo(x0 - 6, yy); ctx.lineTo(x0 - 2, yy + 3.5);
                    ctx.moveTo(x0 + cw + 2, yy + 3.5); ctx.lineTo(x0 + cw + 6, yy);
                    ctx.stroke();
                  }
                }
                ctx.restore();

                // Atmospheric pressure arrows at top (cleanly outside weight block)
                const arrTop = Math.max(py + 46, y0 - 28);
                const arrBot = Math.max(arrTop + 16, y0 - 4);
                drawArrow(ctx, x0 + cw * 0.16, arrTop, x0 + cw * 0.16, arrBot, atmCol, 1.7, 5);
                drawArrow(ctx, x0 + cw * 0.84, arrTop, x0 + cw * 0.84, arrBot, atmCol, 1.7, 5);
                drawPill(ctx, `p₀ = ${fmt(p0, 1)} kPa`, cx, Math.max(py + 38, arrTop - 10), atmCol, pillBg, light ? 'rgba(2,132,199,0.28)' : 'rgba(56,189,248,0.32)', 10, '700');

                // Machined piston head
                const pg = ctx.createLinearGradient(x0, pistonTopY, x0 + cw, pistonBottomY);
                pg.addColorStop(0, light ? '#64748b' : '#475569');
                pg.addColorStop(0.35, light ? '#cbd5e1' : '#94a3b8');
                pg.addColorStop(0.7, light ? '#94a3b8' : '#64748b');
                pg.addColorStop(1, light ? '#475569' : '#334155');
                ctx.save();
                ctx.fillStyle = pg;
                ctx.strokeStyle = isControl && (dragging || hoverPiston) ? atmCol : (!isControl && !dragging ? '#f59e0b' : wallStroke);
                ctx.lineWidth = isControl && (dragging || hoverPiston) ? 2.6 : 1.7;
                ctx.beginPath();
                ctx.roundRect(x0 + 2, pistonTopY, cw - 4, thick, 3);
                ctx.fill();
                ctx.stroke();
                // Dual O-ring gaskets
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(x0 + 1, pistonTopY + 4, 4.5, 3.8);
                ctx.fillRect(x0 + cw - 5.5, pistonTopY + 4, 4.5, 3.8);
                ctx.fillRect(x0 + 1, pistonBottomY - 8, 4.5, 3.8);
                ctx.fillRect(x0 + cw - 5.5, pistonBottomY - 8, 4.5, 3.8);
                // Center highlight seam
                ctx.strokeStyle = 'rgba(255,255,255,0.4)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x0 + 8, pistonTopY + 3);
                ctx.lineTo(x0 + cw - 8, pistonTopY + 3);
                ctx.stroke();
                ctx.restore();

                // Calibration weight block m on top of piston
                if (mWeight > 0.01) {
                  const mw = Math.min(cw * 0.62, 50 + mWeight * 1.15);
                  const mh = Math.min(40, 22 + mWeight * 0.48);
                  const mx = cx - mw / 2;
                  const my = pistonTopY - mh;
                  const mg = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
                  mg.addColorStop(0, '#f87171');
                  mg.addColorStop(0.28, '#ef4444');
                  mg.addColorStop(1, '#991b1b');
                  ctx.save();
                  // Top grip knob
                  ctx.fillStyle = '#991b1b';
                  ctx.beginPath();
                  ctx.roundRect(cx - 10, my - 5, 20, 6, 3);
                  ctx.fill();
                  ctx.fillStyle = mg;
                  ctx.strokeStyle = '#7f1d1d';
                  ctx.lineWidth = 1.4;
                  ctx.beginPath();
                  ctx.roundRect(mx, my, mw, mh, 5);
                  ctx.fill();
                  ctx.stroke();
                  ctx.fillStyle = '#fff';
                  ctx.font = 'bold 10.5px "Be Vietnam Pro", system-ui, sans-serif';
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(`${fmt(mWeight, 1)} kg`, cx, my + mh / 2 + 0.5);
                  ctx.restore();
                }

                // Force vectors — ZERO overlap!
                // Fₚ acts UP from INSIDE the gas chamber onto the BOTTOM face of the piston
                const fScale = 0.072;
                const lenGas = Math.min(Math.max(18, dVal.FGas * fScale), Math.max(18, gasH - 22));
                const len0 = clamp(dVal.F0 * fScale, 16, 48);
                const lenP = clamp(dVal.P_tot * fScale, 14, 46);
                const midPY = pistonTopY + thick / 2;
                if (gasH >= 28) {
                  drawArrow(ctx, cx, pistonBottomY + lenGas, cx, pistonBottomY + 2, gasVecCol, 2.5, 7.5);
                  drawPill(ctx, `Fₚ=${fmt(dVal.FGas, 0)}N`, cx, pistonBottomY + Math.min(gasH * 0.42, lenGas + 12), gasVecCol, pillBg, light ? 'rgba(5,150,105,0.28)' : 'rgba(52,211,153,0.32)', 9.5, '700');
                }
                // F₀ right of piston
                drawArrow(ctx, x0 + cw + 18, midPY - 10, x0 + cw + 18, midPY - 10 + len0, atmCol, 2.2, 6.5);
                txt(ctx, `F₀=${fmt(dVal.F0, 0)}N`, x0 + cw + 24, midPY + len0 * 0.45, atmCol, { size: 10, weight: '700', align: 'left' });
                // P left of piston
                if (dVal.P_tot > 0.1) {
                  drawArrow(ctx, x0 - 18, midPY - 10, x0 - 18, midPY - 10 + lenP, weightCol, 2.2, 6.5);
                  txt(ctx, `P=${fmt(dVal.P_tot, 0)}N`, x0 - 24, midPY + lenP * 0.45, weightCol, { size: 10, weight: '700', align: 'right' });
                }

                // Gas pressure pill inside lower chamber
                drawPill(ctx, `${isControl ? 'p₁' : 'pᵣ'} = ${fmt(dVal.pGasKPa, 1)} kPa`, cx, yBottom - Math.max(15, gasH * 0.18), col.text, pillBg, light ? 'rgba(148,163,184,0.35)' : 'rgba(148,163,184,0.24)', 10, '700');

                // Dimension line for h on the left below piston (non-overlapping)
                drawDimLine(ctx, x0 - 10, pistonBottomY, x0 - 10, yBottom, `${isControl ? 'h₁' : 'hᵣ'}=${fmt(hVal * 100, 1)}`, col.dim, 'left');

                // Bottom caption inside panel
                const footY = yBottom + 23;
                if (isControl) {
                  txt(ctx, dragging ? __t('s.ps_peq_dragging') : __t('s.ps_peq_drag_hint_v'), cx, footY, dragging ? atmCol : col.dim, { size: 10, weight: '600', align: 'center', maxW: pw - 24 });
                } else {
                  const dhCm = (hPos - hRef) * 100;
                  const refTxt = Math.abs(dhCm) < 0.05 ? __t('s.ps_peq_ref_note') : `Δh = ${dhCm >= 0 ? '+' : ''}${fmt(dhCm, 1)} cm`;
                  txt(ctx, refTxt, cx, footY, Math.abs(dhCm) < 0.05 ? col.dim : (dhCm > 0 ? gasVecCol : col.coral), { size: 10, weight: '700', align: 'center', maxW: pw - 24 });
                }
              } else {
                // HORIZONTAL PISTON WITH FRICTION
                const cw = Math.min(256, Math.max(150, pw * 0.64));
                const ch = Math.min(118, Math.max(82, ph * 0.38));
                const x0 = cx - cw / 2 - 8;
                const y0 = py + ph * 0.48 - ch / 2;
                const yBot = y0 + ch;
                const thick = 20;
                const innerW = cw - thick - 10;
                const pistonLeftX = x0 + 6 + (0.08 + norm * 0.92) * innerW;
                const pistonRightX = pistonLeftX + thick;
                const otherLeftX = x0 + 6 + (0.08 + normOther * 0.92) * innerW;

                if (isControl) geom1 = { mode: 'horizontal', x0, y0, cw, ch, posPx: pistonLeftX, thick };

                // Bench / support rail
                ctx.save();
                const benchGrad = ctx.createLinearGradient(0, yBot + 4, 0, yBot + 12);
                benchGrad.addColorStop(0, light ? '#94a3b8' : '#475569');
                benchGrad.addColorStop(1, light ? '#64748b' : '#1e293b');
                ctx.fillStyle = benchGrad;
                ctx.beginPath();
                ctx.roundRect(x0 - 12, yBot + 4, cw + 24, 8, 4);
                ctx.fill();
                ctx.restore();

                // Glass backdrop
                ctx.save();
                const glassGrad = ctx.createLinearGradient(0, y0, 0, yBot);
                glassGrad.addColorStop(0, light ? 'rgba(203,213,225,0.28)' : 'rgba(148,163,184,0.10)');
                glassGrad.addColorStop(0.28, light ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.06)');
                glassGrad.addColorStop(1, light ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.18)');
                ctx.fillStyle = glassGrad;
                ctx.fillRect(x0 + 2, y0 + 2, cw - 2, ch - 4);
                ctx.restore();

                // Gas fill
                const gasW = pistonLeftX - (x0 + 3);
                ctx.save();
                ctx.fillStyle = gasBase + gasAlpha.toFixed(3) + ')';
                ctx.fillRect(x0 + 3, y0 + 3, gasW, ch - 6);

                // Delta band on comparison frame
                if (!isControl && Math.abs(hVal - otherHVal) > 0.006) {
                  const dxL = Math.min(pistonLeftX, otherLeftX);
                  const dxW = Math.abs(pistonLeftX - otherLeftX);
                  ctx.fillStyle = otherHVal > hVal ? 'rgba(16,185,129,0.22)' : 'rgba(244,63,94,0.22)';
                  ctx.fillRect(dxL, y0 + 3, dxW, ch - 6);
                }

                // Particles
                ctx.fillStyle = partCol;
                for (const pt of particles) {
                  const pxp = x0 + 6 + pt.u * Math.max(6, gasW - 12);
                  const pyp = y0 + 7 + pt.v * (ch - 14);
                  ctx.beginPath();
                  ctx.arc(pxp, pyp, 2.0, 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.restore();

                // Reference dashed line
                if (Math.abs(hVal - otherHVal) > 0.006) {
                  ctx.save();
                  ctx.strokeStyle = isControl ? 'rgba(245,158,11,0.85)' : 'rgba(16,185,129,0.85)';
                  ctx.lineWidth = 1.6;
                  ctx.setLineDash([5, 4]);
                  ctx.beginPath();
                  ctx.moveTo(otherLeftX, y0 + 3);
                  ctx.lineTo(otherLeftX, yBot - 3);
                  ctx.stroke();
                  ctx.restore();
                }

                // Cylinder walls (open right)
                ctx.save();
                ctx.strokeStyle = wallStroke;
                ctx.lineWidth = 3.8;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(x0 + cw, y0);
                ctx.lineTo(x0, y0);
                ctx.lineTo(x0, yBot);
                ctx.lineTo(x0 + cw, yBot);
                ctx.stroke();

                // Friction hatches
                if (Fms > 0) {
                  ctx.strokeStyle = light ? 'rgba(225,29,72,0.52)' : 'rgba(251,113,133,0.55)';
                  ctx.lineWidth = 1.5;
                  for (let xx = x0 + 12; xx < x0 + cw - 6; xx += 11) {
                    ctx.beginPath();
                    ctx.moveTo(xx, y0 - 6); ctx.lineTo(xx + 3.5, y0 - 2);
                    ctx.moveTo(xx + 3.5, yBot + 2); ctx.lineTo(xx, yBot + 6);
                    ctx.stroke();
                  }
                }
                ctx.restore();

                // Atmospheric arrows & p₀ pill cleanly ABOVE the open right mouth (NO overlap with Fₘₛ!)
                const rightOpenX = x0 + cw;
                for (let i = 0; i < 3; i++) {
                  const ay = y0 + ch * (0.24 + i * 0.26);
                  drawArrow(ctx, rightOpenX + 32, ay, rightOpenX + 4, ay, atmCol, 1.7, 5);
                }
                drawPill(ctx, `p₀=${fmt(p0, 1)}kPa`, Math.min(px + pw - 42, rightOpenX + 18), y0 + ch * 0.0 - 16, atmCol, pillBg, light ? 'rgba(2,132,199,0.28)' : 'rgba(56,189,248,0.32)', 9.5, '700');

                // Machined piston body + rod
                const pg = ctx.createLinearGradient(pistonLeftX, y0, pistonRightX, yBot);
                pg.addColorStop(0, light ? '#64748b' : '#475569');
                pg.addColorStop(0.5, light ? '#cbd5e1' : '#94a3b8');
                pg.addColorStop(1, light ? '#475569' : '#334155');
                ctx.save();
                ctx.fillStyle = pg;
                ctx.strokeStyle = isControl && (dragging || hoverPiston) ? atmCol : (!isControl && !dragging ? '#f59e0b' : wallStroke);
                ctx.lineWidth = isControl && (dragging || hoverPiston) ? 2.6 : 1.7;
                ctx.beginPath();
                ctx.roundRect(pistonLeftX, y0 + 2, thick, ch - 4, 3);
                ctx.fill();
                ctx.stroke();
                // Dual O-rings
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(pistonLeftX + 4, y0 + 1, 3.8, 4.5);
                ctx.fillRect(pistonRightX - 8, y0 + 1, 3.8, 4.5);
                ctx.fillRect(pistonLeftX + 4, yBot - 5.5, 3.8, 4.5);
                ctx.fillRect(pistonRightX - 8, yBot - 5.5, 3.8, 4.5);
                // Rod & knob
                ctx.fillStyle = isControl && dragging ? atmCol : '#64748b';
                ctx.fillRect(pistonRightX, y0 + ch / 2 - 3.5, 16, 7);
                ctx.beginPath();
                ctx.arc(pistonRightX + 17, y0 + ch / 2, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                // Force arrows cleanly separated
                const midY = y0 + ch / 2;
                const fScale = 0.068;
                const lenGas = Math.min(Math.max(18, dVal.FGas * fScale), Math.max(20, gasW - 18));
                const len0 = clamp(dVal.F0 * fScale, 18, 52);
                if (gasW >= 30) {
                  drawArrow(ctx, Math.max(x0 + 6, pistonLeftX - lenGas), midY - 14, pistonLeftX - 2, midY - 14, gasVecCol, 2.3, 6.5);
                  drawPill(ctx, `Fₚ=${fmt(dVal.FGas, 0)}N`, Math.max(x0 + 38, pistonLeftX - lenGas * 0.5), midY - 30, gasVecCol, pillBg, light ? 'rgba(5,150,105,0.28)' : 'rgba(52,211,153,0.32)', 9.5, '700');
                }
                drawArrow(ctx, Math.min(rightOpenX + 26, pistonRightX + len0), midY + 18, pistonRightX + 2, midY + 18, atmCol, 2.2, 6.5);
                drawPill(ctx, `F₀=${fmt(dVal.F0, 0)}N`, Math.min(rightOpenX + 10, pistonRightX + len0 * 0.55), midY + 34, atmCol, pillBg, light ? 'rgba(2,132,199,0.28)' : 'rgba(56,189,248,0.32)', 9.5, '700');

                // Friction force arrow strictly on Frame 1, high above piston center (far from p₀ pill!)
                if (isControl && Fms > 0 && Math.abs(fActual) > 0.5) {
                  const lenF = clamp(Math.abs(fActual) * 0.28, 16, 44);
                  const dir = Math.sign(fActual);
                  const fxStart = pistonLeftX + thick / 2;
                  const fyLine = y0 - 14;
                  drawArrow(ctx, fxStart, fyLine, fxStart + dir * lenF, fyLine, fricCol, 2.3, 6.5);
                  drawPill(ctx, `Fₘₛ=${fmt(Math.abs(fActual), 0)}N`, fxStart, fyLine - 15, fricCol, pillBg, 'rgba(249,115,22,0.35)', 9.5, '700');
                }

                // Gas pressure pill inside gas chamber
                if (gasW >= 44) {
                  drawPill(ctx, `${isControl ? 'p₁' : 'pᵣ'}=${fmt(dVal.pGasKPa, 1)}`, x0 + gasW * 0.5, yBot - 15, col.text, pillBg, light ? 'rgba(148,163,184,0.32)' : 'rgba(148,163,184,0.22)', 9.5, '700');
                }

                // Dimension line for h below bench
                drawDimLine(ctx, x0 + 3, yBot + 24, pistonLeftX, yBot + 24, `${isControl ? 'h₁' : 'hᵣ'} = ${fmt(hVal * 100, 1)} cm`, col.dim, 'bottom');

                const footY = py + ph - 18;
                if (isControl) {
                  txt(ctx, dragging ? __t('s.ps_peq_dragging') : __t('s.ps_peq_drag_hint_h'), cx, footY, dragging ? atmCol : col.dim, { size: 10, weight: '600', align: 'center', maxW: pw - 24 });
                } else {
                  const dhCm = (hPos - hRef) * 100;
                  const refTxt = Math.abs(dhCm) < 0.05 ? __t('s.ps_peq_ref_note') : `Δh = ${dhCm >= 0 ? '+' : ''}${fmt(dhCm, 1)} cm`;
                  txt(ctx, refTxt, cx, footY, Math.abs(dhCm) < 0.05 ? col.dim : (dhCm > 0 ? gasVecCol : col.coral), { size: 10, weight: '700', align: 'center', maxW: pw - 24 });
                }
              }
            }

            drawCylinder(x1Panel, pad, pW, topH, hPos, d1, hRef, true);
            drawCylinder(x2Panel, pad, pW, topH, hRef, dR, hPos, false);

            // Live status pill centered at bottom edge of Frame 1 (just above hint or tucked inside)
            drawPill(ctx, badgeText, x1Panel + pW / 2, pad + topH - 12, badgeCol, pillBg, badgeCol, 9.5, '800');

            // =========================================================================
            // BOTTOM DASHBOARD PANEL: Pressure Scale + Force Bars | Comparison & Work
            // =========================================================================
            ctx.save();
            ctx.fillStyle = light ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.66)';
            ctx.strokeStyle = light ? 'rgba(148,163,184,0.42)' : 'rgba(148,163,184,0.22)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.roundRect(pad, botY, w - pad * 2, botH, 14);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            const splitX = pad + Math.round((w - pad * 2) * 0.46);
            // Vertical divider
            ctx.save();
            ctx.strokeStyle = light ? 'rgba(148,163,184,0.32)' : 'rgba(148,163,184,0.18)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(splitX, botY + 14);
            ctx.lineTo(splitX, botY + botH - 14);
            ctx.stroke();
            ctx.restore();

            // --- LEFT BOTTOM: Pressure gauge & Force bars ---
            const lx = pad + 16;
            const lw = splitX - pad - 30;
            let ly = botY + 20;

            txt(ctx, __t('s.ps_peq_gauge_title'), lx, ly, col.text, { size: 11, weight: '800', maxW: lw });
            ly += 16;
            const pScaleMax = Math.max(220, d1.pMaxKPa * 1.25, d1.pGasKPa * 1.15, dR.pGasKPa * 1.12);
            const pxOf = pv => lx + clamp(pv / pScaleMax, 0, 1) * lw;
            const barH = 18;

            ctx.save();
            ctx.fillStyle = light ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.16)';
            ctx.beginPath();
            ctx.roundRect(lx, ly, lw, barH, 7);
            ctx.fill();

            // Equilibrium band
            const xMin = pxOf(d1.pMinKPa), xMax = pxOf(d1.pMaxKPa);
            ctx.fillStyle = 'rgba(249,115,22,0.28)';
            ctx.strokeStyle = fricCol;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.roundRect(xMin, ly, Math.max(4, xMax - xMin), barH, 5);
            ctx.fill();
            ctx.stroke();

            // p₀ dashed line
            const xP0 = pxOf(p0);
            ctx.strokeStyle = atmCol;
            ctx.lineWidth = 1.8;
            ctx.setLineDash([3, 2]);
            ctx.beginPath(); ctx.moveTo(xP0, ly - 3); ctx.lineTo(xP0, ly + barH + 3); ctx.stroke();
            ctx.setLineDash([]);

            // Reference pressure diamond (Frame 2)
            const xRef = pxOf(dR.pGasKPa);
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.moveTo(xRef, ly + 2);
            ctx.lineTo(xRef + 5, ly + barH / 2);
            ctx.lineTo(xRef, ly + barH - 2);
            ctx.lineTo(xRef - 5, ly + barH / 2);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.1; ctx.stroke();

            // Live Frame 1 dot with soft halo
            const xGas = pxOf(d1.pGasKPa);
            const dotCol = stateTag === 'eq' ? '#10b981' : (stateTag === 'static' ? fricCol : col.coral);
            ctx.fillStyle = stateTag === 'eq' ? 'rgba(16,185,129,0.28)' : 'rgba(249,115,22,0.28)';
            ctx.beginPath(); ctx.arc(xGas, ly + barH / 2, 10.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = dotCol;
            ctx.beginPath(); ctx.arc(xGas, ly + barH / 2, 6.2, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.restore();

            ly += barH + 12;
            txt(ctx, `p₀ = ${fmt(p0, 1)} kPa`, lx, ly, atmCol, { size: 10, weight: '700' });
            txt(ctx, Fms > 0 ? `[${fmt(d1.pMinKPa, 1)} ; ${fmt(d1.pMaxKPa, 1)}] kPa` : `p_cb = ${fmt(d1.pCenterKPa, 1)} kPa`, lx + lw, ly, fricCol, { size: 10, weight: '700', align: 'right' });

            // Force comparison horizontal bars
            ly += 19;
            txt(ctx, __t('s.ps_peq_forces_title'), lx, ly, col.text, { size: 11, weight: '800', maxW: lw });
            ly += 14;
            const maxForce = Math.max(50, d1.FGas, d1.F0 + d1.P_tot + Fms) * 1.08;
            const labColW = 76;
            const valColW = 48;
            const barTrackW = Math.max(40, lw - labColW - valColW);
            const drawBarRow = (label, val, color) => {
              const bwVal = clamp((Math.abs(val) / maxForce) * barTrackW, 2, barTrackW);
              txt(ctx, label, lx, ly + 6, col.dim, { size: 10, weight: '600', maxW: labColW - 6 });
              ctx.save();
              ctx.fillStyle = light ? 'rgba(15,23,42,0.07)' : 'rgba(148,163,184,0.14)';
              ctx.beginPath(); ctx.roundRect(lx + labColW, ly + 1, barTrackW, 10, 5); ctx.fill();
              ctx.fillStyle = color;
              ctx.beginPath(); ctx.roundRect(lx + labColW, ly + 1, bwVal, 10, 5); ctx.fill();
              ctx.restore();
              txt(ctx, `${fmt(val, 1)}`, lx + lw, ly + 6, color, { size: 10, weight: '700', align: 'right' });
              ly += 18;
            };
            drawBarRow('Fₚ = p·S', d1.FGas, gasVecCol);
            drawBarRow('F₀ = p₀·S', d1.F0, atmCol);
            if (mode === 'vertical') drawBarRow('P = Σmg', d1.P_tot, weightCol);
            drawBarRow(__t('s.ps_peq_f_fms'), Math.abs(fActual), fricCol);

            // --- RIGHT BOTTOM: Comparison Metrics & Thermodynamics (A, Q, W_ms) ---
            const rx = splitX + 16;
            const rw = w - pad - rx - 14;
            let ry = botY + 20;

            txt(ctx, __t('s.ps_peq_cmp_title'), rx, ry, col.text, { size: 11, weight: '800', maxW: rw });
            ry += 15;

            const dh_m = hPos - hRef;
            const dh_cm = dh_m * 100;
            const dV_L = (d1.V_m3 - dR.V_m3) * 1000;
            const dp_kPa = d1.pGasKPa - dR.pGasKPa;
            // GDPT 2018 convention (ΔU = A + Q): Work DONE ON the gas for isothermal process T = const
            const A_gas = -n * R * T * Math.log(d1.V_m3 / dR.V_m3);
            const Q_gas = -A_gas;
            const FNetTrue = (stateTag === 'eq' || stateTag === 'static') ? 0 : (d1.FDrive + fActual);

            const colGap = 10;
            const cardW = (rw - colGap) / 2;
            const cardH = Math.min(26, Math.max(20, Math.floor((botH - 68) / 4)));
            const cardBg = light ? 'rgba(241,245,249,0.85)' : 'rgba(30,41,59,0.62)';
            const cardBorder = light ? 'rgba(148,163,184,0.28)' : 'rgba(148,163,184,0.16)';

            const drawMetric = (cx, cy, label, value, valColor) => {
              ctx.save();
              ctx.fillStyle = cardBg;
              ctx.strokeStyle = cardBorder;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.roundRect(cx, cy, cardW, cardH, 7);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
              txt(ctx, label, cx + 8, cy + cardH / 2, col.dim, { size: 9.8, weight: '600', maxW: cardW * 0.56 });
              txt(ctx, value, cx + cardW - 8, cy + cardH / 2, valColor, { size: 10, weight: '800', align: 'right', maxW: cardW * 0.44 });
            };

            const sign = v => (v > 0.005 ? '+' : '');
            drawMetric(rx, ry, __t('s.ps_peq_m_dh'), `${sign(dh_cm)}${fmt(dh_cm, 1)} cm`, Math.abs(dh_cm) < 0.05 ? col.text : (dh_cm > 0 ? gasVecCol : col.coral));
            drawMetric(rx + cardW + colGap, ry, __t('s.ps_peq_m_dv'), `${sign(dV_L)}${fmt(dV_L, 2)} L`, Math.abs(dV_L) < 0.005 ? col.text : (dV_L > 0 ? gasVecCol : col.coral));
            ry += cardH + 6;
            drawMetric(rx, ry, __t('s.ps_peq_m_dp'), `${sign(dp_kPa)}${fmt(dp_kPa, 2)} kPa`, Math.abs(dp_kPa) < 0.01 ? col.text : atmCol);
            drawMetric(rx + cardW + colGap, ry, __t('s.ps_peq_m_fnet'), `${fmt(FNetTrue, 1)} N`, Math.abs(FNetTrue) < 0.2 ? gasVecCol : col.coral);
            ry += cardH + 6;
            drawMetric(rx, ry, __t('s.ps_peq_m_work_a'), `${sign(A_gas)}${fmt(A_gas, 1)} J`, Math.abs(A_gas) < 0.05 ? col.text : (A_gas > 0 ? atmCol : col.coral));
            drawMetric(rx + cardW + colGap, ry, __t('s.ps_peq_m_heat_q'), `${sign(Q_gas)}${fmt(Q_gas, 1)} J`, Math.abs(Q_gas) < 0.05 ? col.text : (Q_gas > 0 ? '#f59e0b' : atmCol));
            ry += cardH + 6;
            drawMetric(rx, ry, __t('s.ps_peq_m_wf'), `${fmt(wFric, 1)} J`, fricCol);
            drawMetric(rx + cardW + colGap, ry, __t('s.ps_peq_m_fdrv'), `${sign(d1.FDrive)}${fmt(d1.FDrive, 1)} N`, Math.abs(d1.FDrive) > Fms ? col.coral : gasVecCol);
            ry += cardH + 9;

            const noteText =
              Math.abs(dV_L) < 0.005 ? __t('s.ps_peq_note_same') :
              dV_L > 0 ? __t('s.ps_peq_note_exp') : __t('s.ps_peq_note_comp');
            txt(ctx, noteText, rx, Math.min(ry + 3, botY + botH - 12), Math.abs(dV_L) < 0.005 ? col.dim : (dV_L > 0 ? gasVecCol : atmCol), { size: 9.8, weight: '600', maxW: rw });

            api.setReadout('p_gas', `${fmt(d1.pGasKPa, 2)} kPa`, col.amber);
            api.setReadout('p_eq', Fms > 0 ? `${fmt(d1.pMinKPa, 1)}–${fmt(d1.pMaxKPa, 1)} kPa` : `${fmt(d1.pCenterKPa, 2)} kPa`, fricCol);
            api.setReadout('vol', `${sign(dh_cm)}${fmt(dh_cm, 1)} cm / ${sign(dV_L)}${fmt(dV_L, 2)} L`, atmCol);
            api.setReadout('work', `${sign(A_gas)}${fmt(A_gas, 1)} J`, Math.abs(A_gas) < 0.05 ? col.text : (A_gas > 0 ? atmCol : col.coral));
            api.setStatus(__t('s.ps_peq_status', mode === 'vertical' ? __t('s.ps_peq_mode_v') : __t('s.ps_peq_mode_h'), fmt(d1.pGasKPa, 2), fmt(dR.pGasKPa, 2), `${sign(dh_cm)}${fmt(dh_cm, 1)}`, `${sign(A_gas)}${fmt(A_gas, 1)}`, badgeText));
          }
        };
      }
    },
    {
      id: 'bfield', grade: '12', topic: __t('s.d348c627'),
      title: __t('s.ea72ef16'),
      hint: __t('s.cefaf9d2'),
      formulas: [__t('s.650d3a34'), __t('s.e7745477')],
      guide: __t('s.4daf759d'),
      create(api) {
        let mode = 'solenoid', angle = 0, I = 5, showLines = true, showCompasses = true;
        api.addSelect({ label: __t('s.f8b3a50d'), value: mode, options: [
          { value: 'solenoid', label: __t('s.b92f01d8') },
          { value: 'bar', label: __t('s.d3ca9683') }
        ], onChange: v => mode = v });
        api.addSlider({ label: __t('s.c40125c4'), min: 0, max: 360, step: 5, value: angle, unit: '°', decimals: 0, onChange: v => angle = v });
        api.addSlider({ label: __t('s.82874b51'), min: -10, max: 10, step: 1, value: I, unit: 'A', decimals: 0, onChange: v => I = v });
        api.addToggle({ label: __t('s.f9c6ee7d'), checked: true, onChange: v => showLines = v });
        api.addToggle({ label: __t('s.8c61f5d5'), checked: true, onChange: v => showCompasses = v });
        api.addReadout('B', __t('s.16cd0b53'));
        api.addReadout('pole', __t('s.69ce1956'));

        function drawFieldLines(ctx, cx, cy, rad, pol, color) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rad);
          ctx.strokeStyle = color; ctx.lineWidth = 1.9; ctx.globalAlpha = 0.85;
          const loops = [42, 76, 118, 165];
          loops.forEach(ly => {
            for (const sgn of [-1, 1]) {
              ctx.beginPath();
              ctx.moveTo(-66, sgn * Math.min(18, ly * 0.16));
              ctx.bezierCurveTo(-155, sgn * ly * 1.15, 155, sgn * ly * 1.15, 66, sgn * Math.min(18, ly * 0.16));
              ctx.stroke();

              // Direction arrow at apex (N -> S outside)
              const ay = sgn * (ly * 0.86 + Math.min(18, ly * 0.16) * 0.25);
              const dirX = -pol; // if pol=1 (N right, S left), outside arrows go left (-1)
              drawArrow(ctx, -dirX * 8, ay, dirX * 10, ay, color, 2.0, 7);
            }
          });
          // Straight uniform internal lines (S -> N inside)
          if (mode === 'solenoid') {
            for (const iy of [-16, 0, 16]) {
              ctx.beginPath(); ctx.moveTo(-62, iy); ctx.lineTo(62, iy); ctx.stroke();
              drawArrow(ctx, -pol * 16, iy, pol * 18, iy, color, 2.0, 6);
            }
          }
          ctx.restore();
        }

        return {
          reset() { angle = 0; I = 5; },
          update() {},
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w / 2, cy = h / 2, rad = mode === 'bar' ? deg2rad(angle) : 0;
            const pol = mode === 'bar' ? 1 : (I === 0 ? 1 : Math.sign(I));
            const nx = cx + 62 * Math.cos(rad) * pol, ny = cy + 62 * Math.sin(rad) * pol;
            const sx = cx - 62 * Math.cos(rad) * pol, sy = cy - 62 * Math.sin(rad) * pol;

            if (showLines && (mode === 'bar' || I !== 0)) {
              drawFieldLines(ctx, cx, cy, rad, pol, mode === 'solenoid' ? col.cyan : col.amber);
            }

            if (showCompasses && (mode === 'bar' || I !== 0)) {
              const gs = 54;
              for (let y = gs / 2; y < h; y += gs) {
                for (let x = gs / 2; x < w; x += gs) {
                  if (Math.hypot(x - cx, y - cy) < 86) continue;
                  const d1x = x - nx, d1y = y - ny, r1 = Math.hypot(d1x, d1y) + 10;
                  const d2x = x - sx, d2y = y - sy, r2 = Math.hypot(d2x, d2y) + 10;
                  const bx = d1x / (r1 * r1 * r1) - d2x / (r2 * r2 * r2);
                  const by = d1y / (r1 * r1 * r1) - d2y / (r2 * r2 * r2);
                  if (Math.hypot(bx, by) < 1e-9) continue;
                  drawCompassNeedle(ctx, x, y, Math.atan2(by, bx), 11);
                }
              }
            }

            ctx.save(); ctx.translate(cx, cy); ctx.rotate(rad);
            if (mode === 'bar') {
              drawBarMagnet3D(ctx, 0, 0, 136, 40);
            } else {
              // 3D Wound Copper Solenoid with core cylinder & front/back coil loops
              const sw = 136, sh = 56;
              // Translucent iron/hollow core
              const coreG = ctx.createLinearGradient(0, -sh / 2, 0, sh / 2);
              coreG.addColorStop(0, '#475569'); coreG.addColorStop(0.4, '#cbd5e1'); coreG.addColorStop(1, '#1e293b');
              ctx.fillStyle = coreG; ctx.globalAlpha = 0.55;
              drawRoundRect(ctx, -sw / 2 - 4, -sh / 2 + 4, sw + 8, sh - 8, 8); ctx.fill();
              ctx.globalAlpha = 1;

              // Copper coils (front arcs)
              const nTurns = 9;
              for (let i = 0; i < nTurns; i++) {
                const lx = -sw / 2 + 10 + i * ((sw - 20) / (nTurns - 1));
                ctx.strokeStyle = '#78350f'; ctx.lineWidth = 7;
                ctx.beginPath(); ctx.moveTo(lx - 4, -sh / 2); ctx.lineTo(lx + 4, sh / 2); ctx.stroke();
                const cg = ctx.createLinearGradient(lx - 4, -sh / 2, lx + 4, sh / 2);
                cg.addColorStop(0, '#fde68a'); cg.addColorStop(0.5, '#d97706'); cg.addColorStop(1, '#92400e');
                ctx.strokeStyle = cg; ctx.lineWidth = 4.6;
                ctx.beginPath(); ctx.moveTo(lx - 4, -sh / 2); ctx.lineTo(lx + 4, sh / 2); ctx.stroke();
                if (I !== 0) {
                  const dy = I > 0 ? 1 : -1;
                  drawArrow(ctx, lx - dy * 2, -dy * 12, lx + dy * 2, dy * 12, '#fef08a', 1.6, 5);
                }
              }

              // Pole badges at ends of solenoid
              if (I !== 0) {
                drawLabel(ctx, pol > 0 ? 'S' : 'N', -sw / 2 - 22, 0, pol > 0 ? '#3b82f6' : '#e11d48', false, 'center');
                drawLabel(ctx, pol > 0 ? 'N' : 'S', sw / 2 + 22, 0, pol > 0 ? '#e11d48' : '#3b82f6', false, 'center');
              }

              // Lead wires to bottom power source
              ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(-sw / 2 + 6, sh / 2); ctx.lineTo(-sw / 2 + 6, sh / 2 + 34); ctx.lineTo(-34, sh / 2 + 34);
              ctx.moveTo(sw / 2 - 6, sh / 2); ctx.lineTo(sw / 2 - 6, sh / 2 + 34); ctx.lineTo(34, sh / 2 + 34);
              ctx.stroke();
              drawRoundRect(ctx, -34, sh / 2 + 22, 68, 24, 5);
              ctx.fillStyle = col.panel; ctx.fill(); ctx.strokeStyle = col.border; ctx.lineWidth = 1.5; ctx.stroke();
              drawLabel(ctx, `I = ${I} A`, 0, sh / 2 + 34, col.amber, false, 'center');
            }
            ctx.restore();

            const Bval = mode === 'solenoid' ? Math.abs(4 * Math.PI * 1e-7 * 500 * I) * 1e3 : 12.5;
            api.setReadout('B', `${fmt(Bval, 2)} mT`, col.accent);
            api.setReadout('pole', mode === 'bar' ? __t('s.6eb66e47') : (I === 0 ? __t('s.0b58ff8b') : I > 0 ? __t('s.e35ceed8') : __t('s.e0d2fb8d')), col.cyan);
            api.setStatus(mode === 'solenoid' ? __t('s.af7f2ee9') : __t('s.434a3d8a'));
          }
        };
      }
    },
    {
      id: 'faraday', grade: '12', topic: __t('s.d348c627'),
      title: __t('s.6a98a025'),
      hint: __t('s.405d3edb'),
      formulas: ['Φ = N·B·S·cosα,   e<sub>c</sub> = −ΔΦ / Δt', __t('s.1297c8da'), __t('s.5e5e80c5')],
      guide: __t('s.1abd8c2b'),
      create(api) {
        const COIL_X = 0.62;
        let mx = 0.24;          // normalized magnet center position [0.14..0.60]
        let targetMx = 0.24;    // smoothed drag target
        let pole = 1;           // +1: N facing coil (right), -1: S facing coil (right)
        let mode = 'idle';      // 'idle' | 'move' | 'osc' | 'drag'
        let autoDir = 0;        // +1 right, -1 left
        let oscT = 0;
        let moveSpeed = 0.22;   // normalized units/s
        let vSmooth = 0;        // silky smooth velocity
        let emfSmooth = 0;      // silky smooth induced EMF
        let gNeedle = 0;        // damped galvanometer needle angle [-1..1]
        let curPhase = 0;
        let activeCase = __t('s.7b1e59ea');
        let showLines = true;

        function startCase(p, startX, dir, label) {
          pole = p;
          mx = startX;
          targetMx = startX;
          mode = dir === 0 ? 'idle' : 'move';
          autoDir = dir;
          vSmooth = dir * moveSpeed;
          emfSmooth = 0;
          activeCase = label;
        }

        api.addButtons([
          { label: __t('s.0d44dce3'), primary: true, onClick: () => startCase(1, 0.16, 1, __t('s.f207e173')) },
          { label: __t('s.ed931cbe'), onClick: () => startCase(1, 0.48, -1, __t('s.e9976226')) },
          { label: __t('s.9051d798'), onClick: () => startCase(-1, 0.16, 1, __t('s.d0edba80')) },
          { label: __t('s.c30f4a4f'), onClick: () => startCase(-1, 0.48, -1, __t('s.abc92097')) },
          { label: __t('s.846e2b08'), onClick: () => startCase(pole, COIL_X - 0.12, 0, __t('s.7b9874e8')) },
          { label: __t('s.dbd0c587'), onClick: () => { mode = 'osc'; oscT = 0; activeCase = __t('s.f79840d4'); } },
        ]);
        api.addButtons([
          { label: __t('s.291b02b4'), onClick: () => { pole = -pole; } },
          { label: __t('s.da34f728'), onClick: () => { mode = 'idle'; autoDir = 0; } }
        ]);
        api.addSlider({ label: __t('s.3cc29599'), min: 0.08, max: 0.50, step: 0.02, value: moveSpeed, unit: __t('s.4a2a30a4'), onChange: v => moveSpeed = v });
        api.addToggle({ label: __t('s.ea945d1b'), checked: true, onChange: v => showLines = v });

        api.addReadout('phi', __t('s.f508ecf3'));
        api.addReadout('emf', __t('s.6b631044'));
        api.addReadout('bc', __t('s.bace5512'));
        api.addReadout('dir', __t('s.c37ceaa1'));

        // Smooth Gaussian flux profile centered at coil mouth (right tip of magnet enters coil)
        const phiAt = (xPos) => {
          const tipX = xPos + 0.08;
          return pole * Math.exp(-((tipX - COIL_X) ** 2) / 0.032);
        };
        const dPhiDxAt = (xPos) => {
          const tipX = xPos + 0.08;
          const g = Math.exp(-((tipX - COIL_X) ** 2) / 0.032);
          return pole * g * (-2 * (tipX - COIL_X) / 0.032);
        };

        return {
          reset() {
            startCase(1, 0.24, 0, __t('s.1bc0522a'));
            gNeedle = 0; curPhase = 0;
          },
          onPointerDown(x, y, w, h) {
            const cy = h * 0.56;
            const bx = mx * w;
            if (Math.abs(x - bx) < 76 && Math.abs(y - cy) < 42) {
              mode = 'drag';
              targetMx = clamp(x / w, 0.14, COIL_X - 0.04);
              activeCase = __t('s.6f9f2b6c');
            }
          },
          onPointerMove(x, y, w) {
            if (mode === 'drag') {
              targetMx = clamp(x / w, 0.14, COIL_X - 0.04);
            }
          },
          onPointerUp() {
            if (mode === 'drag') {
              mode = 'idle';
            }
          },
          update(dt) {
            const sdt = Math.min(dt, 0.04); // protect against tab-switch spikes
            let instV = 0;

            if (mode === 'move') {
              // Smooth ease-in/out near bounds so it never jerks at stop
              const distEnd = autoDir > 0 ? (0.49 - mx) : (mx - 0.15);
              const ease = clamp(distEnd / 0.06, 0, 1);
              instV = autoDir * moveSpeed * Math.max(0.18, ease);
              mx += instV * sdt;
              if (autoDir > 0 && mx >= 0.49) { mx = 0.49; mode = 'idle'; instV = 0; }
              if (autoDir < 0 && mx <= 0.15) { mx = 0.15; mode = 'idle'; instV = 0; }
            } else if (mode === 'osc') {
              oscT += sdt * (moveSpeed * 9.5);
              const nextX = 0.32 + Math.sin(oscT) * 0.16;
              instV = (nextX - mx) / Math.max(sdt, 0.004);
              mx = nextX;
            } else if (mode === 'drag') {
              // Critically damped smooth following eliminates mouse jitter completely!
              const err = targetMx - mx;
              const move = err * Math.min(1, sdt * 16);
              instV = move / Math.max(sdt, 0.004);
              mx += move;
            } else {
              instV = 0;
            }

            // Smooth velocity & Faraday's law EMF (e = -dΦ/dt = -(dΦ/dx) * v)
            vSmooth = lerp(vSmooth, clamp(instV, -0.7, 0.7), Math.min(1, sdt * 12));
            const rawEmf = -dPhiDxAt(mx) * vSmooth * 1.45; // scaled cleanly to ~ [-15, 15] mV
            emfSmooth = lerp(emfSmooth, clamp(rawEmf, -15, 15), Math.min(1, sdt * 10));

            // Damped galvanometer needle physics
            gNeedle = lerp(gNeedle, emfSmooth / 15, Math.min(1, sdt * 8));
            curPhase = (curPhase + sdt * emfSmooth * 0.42) % (Math.PI * 2);
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);

            const cy = h * 0.56;
            const coilX = w * COIL_X;
            const coilW = 92;
            const coilR = 68;
            const bx = mx * w;

            // Top live status banner inside canvas
            drawBoxPanel(ctx, 18, 14, w - 36, 40, '');
            const phiNow = phiAt(mx); // [-1..1]
            const dPhiSign = Math.abs(emfSmooth) < 0.18 ? 0 : (Math.sign(phiNow) * Math.sign(dPhiDxAt(mx) * vSmooth));
            const bcText = Math.abs(emfSmooth) < 0.18
              ? __t('s.9236d22e')
              : (dPhiSign > 0 ? __t('s.dc4ca5bc') : __t('s.0cd23df0'));
            drawLabel(ctx, `${activeCase}   •   ${bcText}`, w / 2, 34, Math.abs(emfSmooth) < 0.18 ? col.dim : col.amber, false, 'center');

            // 1. Smooth, textbook-grade symmetric dipole magnetic field lines (C¹ two-segment Bezier, N -> S)
            if (showLines) {
              ctx.save();
              ctx.translate(bx, cy);
              const fCol = col.light ? '#0284c7' : '#38bdf8';
              const s = pole > 0 ? 1 : -1; // +1: N on right (+64 -> -64), -1: N on left (-64 -> +64)

              // Graceful nested dipole arches: exit cleanly from pole faces (±64, ±y0)
              // with strictly horizontal tangent at top/bottom crest (0, ±ry)
              const loops = [
                { y0: 15, ry: 48,  xOut: 98,  cTop: 58,  lw: 2.1, alpha: 0.90 },
                { y0: 10, ry: 78,  xOut: 132, cTop: 84,  lw: 1.9, alpha: 0.76 },
                { y0: 6,  ry: 112, xOut: 174, cTop: 114, lw: 1.7, alpha: 0.60 },
                { y0: 2,  ry: 148, xOut: 222, cTop: 148, lw: 1.5, alpha: 0.44 }
              ];

              const bezPt = (p0, p1, p2, p3, t) => {
                const u = 1 - t;
                return {
                  x: u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x,
                  y: u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y
                };
              };
              const bezTan = (p0, p1, p2, p3, t) => {
                const u = 1 - t;
                return {
                  x: 3*u*u*(p1.x - p0.x) + 6*u*t*(p2.x - p1.x) + 3*t*t*(p3.x - p2.x),
                  y: 3*u*u*(p1.y - p0.y) + 6*u*t*(p2.y - p1.y) + 3*t*t*(p3.y - p2.y)
                };
              };
              // Sleek swept chevron arrowhead (cleaner & sharper than chunky triangle)
              const drawHead = (x, y, ang, size) => {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(ang);
                ctx.fillStyle = fCol;
                ctx.beginPath();
                ctx.moveTo(size * 0.58, 0);
                ctx.lineTo(-size * 0.62, -size * 0.46);
                ctx.lineTo(-size * 0.30, 0);
                ctx.lineTo(-size * 0.62, size * 0.46);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              };

              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';

              // Subtle glowing central axial field rays extending straight from N and into S
              const axLen = 112;
              for (const side of [-1, 1]) {
                const xStart = side * 64;
                const xEnd = side * (64 + axLen);
                const grad = ctx.createLinearGradient(xStart, 0, xEnd, 0);
                grad.addColorStop(0, fCol);
                grad.addColorStop(0.65, fCol);
                grad.addColorStop(1, 'rgba(56,189,248,0)');
                ctx.save();
                ctx.globalAlpha = 0.52;
                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.7;
                ctx.beginPath();
                ctx.moveTo(xStart, 0);
                ctx.lineTo(xEnd, 0);
                ctx.stroke();
                // Arrowhead on axial ray pointing strictly N -> S (rightward when pole > 0, leftward when pole < 0)
                drawHead(side * (64 + axLen * 0.48), 0, s > 0 ? 0 : Math.PI, 8.2);
                ctx.restore();
              }

              // Soft ambient glow in dark mode
              const useGlow = !col.light;
              loops.forEach(({ y0, ry, xOut, cTop, lw, alpha }) => {
                for (const sgn of [-1, 1]) {
                  // Right half: pole face (+64, ±y0) -> crest (0, ±ry)
                  const r0 = { x: 64,   y: sgn * y0 };
                  const r1 = { x: xOut, y: sgn * (y0 + (ry - y0) * 0.16) };
                  const r2 = { x: cTop, y: sgn * ry };
                  const r3 = { x: 0,    y: sgn * ry };
                  // Left half: crest (0, ±ry) -> pole face (-64, ±y0)
                  const l0 = { x: 0,     y: sgn * ry };
                  const l1 = { x: -cTop, y: sgn * ry };
                  const l2 = { x: -xOut, y: sgn * (y0 + (ry - y0) * 0.16) };
                  const l3 = { x: -64,   y: sgn * y0 };

                  ctx.save();
                  ctx.strokeStyle = fCol;
                  ctx.lineWidth = lw;
                  ctx.globalAlpha = alpha;
                  if (useGlow) {
                    ctx.shadowColor = 'rgba(56, 189, 248, 0.38)';
                    ctx.shadowBlur = 5;
                  }
                  ctx.beginPath();
                  ctx.moveTo(r0.x, r0.y);
                  ctx.bezierCurveTo(r1.x, r1.y, r2.x, r2.y, r3.x, r3.y);
                  ctx.bezierCurveTo(l1.x, l1.y, l2.x, l2.y, l3.x, l3.y);
                  ctx.stroke();

                  // Disable shadow for crisp arrowheads
                  ctx.shadowBlur = 0;

                  // Crest arrowhead (strictly horizontal, pointing N -> S)
                  drawHead(0, sgn * ry, s > 0 ? Math.PI : 0, 8.6);

                  // Two balanced side arrowheads along the curving arcs (pointing N -> S)
                  const ptR = bezPt(r0, r1, r2, r3, 0.42);
                  const tnR = bezTan(r0, r1, r2, r3, 0.42);
                  drawHead(ptR.x, ptR.y, Math.atan2(tnR.y * s, tnR.x * s), 7.6);

                  const ptL = bezPt(l0, l1, l2, l3, 0.58);
                  const tnL = bezTan(l0, l1, l2, l3, 0.58);
                  drawHead(ptL.x, ptL.y, Math.atan2(tnL.y * s, tnL.x * s), 7.6);
                  ctx.restore();
                }
              });
              ctx.restore();
            }

            // Exact continuous parametric 3D helix so wires NEVER disconnect or gap!
            const nTurns = 5;
            const pitch = coilW / nTurns;
            const startX = coilX - coilW / 2;
            const rxCoil = 12;
            const helixPt = (t) => {
              const theta = 2 * Math.PI * t;
              return {
                x: startX + t * pitch + Math.sin(theta) * rxCoil,
                y: cy - Math.cos(theta) * coilR
              };
            };
            const pStart = helixPt(0);       // exact left end at top of helix
            const pEnd = helixPt(nTurns);    // exact right end at top of helix

            // 2. Galvanometer G centered cleanly above the helical coil
            const gx = coilX, gy = Math.max(106, cy - coilR - 74);
            const termL = { x: gx - 38, y: gy + 16 };
            const termR = { x: gx + 38, y: gy + 16 };
            const activeI = Math.abs(emfSmooth) > 0.22;
            const bMag = Math.abs(phiNow); // 0..1
            const bDir = pole > 0 ? 1 : -1;
            const bcDir = dPhiSign > 0 ? -bDir : bDir; // Lenz's law!
            // Right-hand rule for our helix: +t goes DOWN in front -> thumb RIGHT (+1)
            const frontDown = bcDir > 0 ? 1 : -1;

            // Continuous insulated copper lead wires directly from EXACT helix ends to G terminals
            ctx.save();
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 3.2;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            // Left lead wire
            ctx.beginPath();
            ctx.moveTo(pStart.x, pStart.y);
            ctx.lineTo(pStart.x, termL.y);
            ctx.lineTo(termL.x, termL.y);
            ctx.stroke();
            // Right lead wire
            ctx.beginPath();
            ctx.moveTo(pEnd.x, pEnd.y);
            ctx.lineTo(pEnd.x, termR.y);
            ctx.lineTo(termR.x, termR.y);
            ctx.stroke();

            // Solder junction dots at both ends of helix & G terminals
            ctx.fillStyle = '#fde68a';
            [pStart, pEnd, termL, termR].forEach(pt => {
              ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.2; ctx.stroke();
            });

            // Current direction arrows on BOTH vertical lead wires (matching right-hand rule!)
            if (activeI) {
              const midLeadY = (pStart.y + termL.y) / 2;
              // If frontDown=+1 (+t), current enters pStart going DOWN into coil, exits pEnd going UP to G
              drawArrow(ctx, pStart.x, midLeadY - frontDown * 12, pStart.x, midLeadY + frontDown * 12, '#fde047', 2.4, 7);
              drawArrow(ctx, pEnd.x, midLeadY + frontDown * 12, pEnd.x, midLeadY - frontDown * 12, '#fde047', 2.4, 7);
            }
            ctx.restore();

            // Galvanometer casing
            ctx.save();
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.arc(gx, gy, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = col.light ? '#cbd5e1' : '#334155'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(gx, gy, 36, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
            for (let i = -4; i <= 4; i++) {
              const a = -Math.PI / 2 + (i / 4) * 1.1;
              ctx.strokeStyle = i === 0 ? col.accent : (Math.abs(i) === 4 ? col.coral : col.dim);
              ctx.lineWidth = i === 0 ? 2 : 1.2;
              ctx.beginPath();
              ctx.moveTo(gx + Math.cos(a) * 29, gy + Math.sin(a) * 29);
              ctx.lineTo(gx + Math.cos(a) * 36, gy + Math.sin(a) * 36);
              ctx.stroke();
            }
            const gAng = -Math.PI / 2 + gNeedle * 1.05;
            drawArrow(ctx, gx, gy, gx + Math.cos(gAng) * 30, gy + Math.sin(gAng) * 30, Math.abs(emfSmooth) > 0.25 ? col.coral : col.accent, 2.5, 6.5);
            ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(gx, gy, 4, 0, Math.PI * 2); ctx.fill();
            ctx.font = 'bold 10px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center';
            ctx.fillText('G (mV)', gx, gy + 20);
            ctx.fillStyle = col.text; ctx.fillText(`${fmt(emfSmooth, 1)}`, gx, gy + 32);
            ctx.restore();

            // 3. Back half of continuous 3D helix (t in [i+0.5, i+1.0], drawn behind magnet)
            ctx.lineCap = 'round';
            for (let i = 0; i < nTurns; i++) {
              ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6.2;
              ctx.beginPath();
              for (let s = 0; s <= 18; s++) {
                const pt = helixPt(i + 0.5 + (s / 18) * 0.5);
                s === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
              }
              ctx.stroke();
            }

            // 4. Realistic 3D Bar Magnet (passes cleanly INSIDE the continuous helix)
            ctx.save();
            const mw = 128, mh = 42;
            const mLeft = bx - mw / 2, mTop = cy - mh / 2;
            ctx.fillStyle = 'rgba(15,23,42,0.22)';
            drawRoundRect(ctx, mLeft + 4, mTop + 6, mw, mh, 5); ctx.fill();
            const leftIsS = pole === 1;
            const gL = ctx.createLinearGradient(0, mTop, 0, mTop + mh);
            if (leftIsS) { gL.addColorStop(0, '#60a5fa'); gL.addColorStop(0.5, '#2563eb'); gL.addColorStop(1, '#1e3a8a'); }
            else { gL.addColorStop(0, '#fb7185'); gL.addColorStop(0.5, '#e11d48'); gL.addColorStop(1, '#881337'); }
            ctx.fillStyle = gL; ctx.fillRect(mLeft, mTop, mw / 2, mh);

            const gR = ctx.createLinearGradient(0, mTop, 0, mTop + mh);
            if (leftIsS) { gR.addColorStop(0, '#fb7185'); gR.addColorStop(0.5, '#e11d48'); gR.addColorStop(1, '#881337'); }
            else { gR.addColorStop(0, '#60a5fa'); gR.addColorStop(0.5, '#2563eb'); gR.addColorStop(1, '#1e3a8a'); }
            ctx.fillStyle = gR; ctx.fillRect(bx, mTop, mw / 2, mh);

            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            ctx.fillRect(mLeft + 3, mTop + 3, mw - 6, 7);
            ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 1.4;
            ctx.strokeRect(mLeft, mTop, mw, mh);
            ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(leftIsS ? 'S' : 'N', mLeft + mw * 0.25, cy + 1);
            ctx.fillText(leftIsS ? 'N' : 'S', bx + mw * 0.25, cy + 1);
            ctx.restore();

            // 5. Front half of continuous 3D helix (t in [i, i+0.5], drawn in front of magnet)
            for (let i = 0; i < nTurns; i++) {
              ctx.strokeStyle = '#d97706'; ctx.lineWidth = 6.2;
              ctx.beginPath();
              for (let s = 0; s <= 18; s++) {
                const pt = helixPt(i + (s / 18) * 0.5);
                s === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
              }
              ctx.stroke();

              // Metallic specular sheen
              ctx.strokeStyle = 'rgba(254,240,138,0.60)'; ctx.lineWidth = 1.6;
              ctx.beginPath();
              for (let s = 3; s <= 15; s++) {
                const pt = helixPt(i + (s / 18) * 0.5);
                s === 3 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
              }
              ctx.stroke();

              // 6. Induced current directional arrows on front helical wire (exact right-hand rule)
              if (activeI) {
                const pa = helixPt(i + 0.25 - frontDown * 0.09);
                const pb = helixPt(i + 0.25 + frontDown * 0.09);
                drawArrow(ctx, pa.x, pa.y, pb.x, pb.y, '#fde047', 2.4, 7.5);
              }
            }
            if (activeI) {
              drawLabel(ctx, frontDown > 0 ? __t('s.5cb9c28e') : __t('s.6aaf2690'), coilX + coilW / 2 + 24, cy - coilR + 6, '#fde047', false, 'left');
            }

            // 7. ACCURATE, PROPORTIONAL VECTOR MAGNITUDES: v, B, Bc
            // Velocity vector v on top of magnet
            const vMag = Math.abs(vSmooth);
            if (vMag > 0.015) {
              const vLen = clamp(vMag * 175, 18, 92) * Math.sign(vSmooth);
              drawArrow(ctx, bx, mTop - 20, bx + vLen, mTop - 20, col.amber, 2.8, 8, `v (${fmt(vMag, 2)})`, true);
            } else {
              drawLabel(ctx, __t('s.b0b5e763'), bx, mTop - 20, col.dim, false, 'center');
            }

            // External magnetic field vector B inside coil — length strictly proportional to |Φ|
            const bLen = clamp(bMag * 86, 14, 86);
            drawArrow(ctx, coilX - bDir * (bLen * 0.3), cy - 12, coilX + bDir * (bLen * 0.7), cy - 12, col.cyan, 2.8, 8, `B (${fmt(bMag * 10, 1)} mT)`, true);

            // Induced magnetic field vector Bc — length STRICTLY PROPORTIONAL to |emf| = |ΔΦ/Δt|
            if (activeI) {
              const bcMag = clamp(Math.abs(emfSmooth) / 12, 0.1, 1.0);
              const bcLen = clamp(bcMag * 96, 16, 96);
              drawArrow(ctx, coilX - bcDir * (bcLen * 0.3), cy + 16, coilX + bcDir * (bcLen * 0.7), cy + 16, col.coral, 3.0, 9, `B_c (${fmt(Math.abs(emfSmooth), 1)})`, true);
            }

            // Bottom legend
            const botY = h - 18;
            drawLabel(ctx, __t('s.2b0fef02'), w / 2, botY, col.dim, false, 'center');

            api.setReadout('phi', `${fmt(Math.abs(phiNow) * 12, 2)} mWb`, col.cyan);
            api.setReadout('emf', `${fmt(emfSmooth, 2)} mV`, activeI ? col.accent : '');
            api.setReadout('bc', !activeI ? 'B_c = 0' : (dPhiSign > 0 ? __t('s.36608643') : __t('s.704b6cd5')), activeI ? col.coral : col.dim);
            api.setReadout('dir', !activeI ? 'i_c = 0' : (emfSmooth > 0 ? __t('s.48567dea') : __t('s.629939c4')), col.amber);
            api.setStatus(__t('s.63b3207a', activeCase, fmt(Math.abs(emfSmooth), 2)));
          }
        };
      }
    },
    {
      id: 'flux', grade: '12', topic: __t('s.d348c627'),
      title: __t('s.cd83dd3a'),
      hint: __t('s.0d7c6cd8'),
      formulas: ['Φ = N · B · S · cosα'],
      guide: __t('s.9a405dd1'),
      create(api) {
        let B = 0.4, S = 0.05, N = 10, alpha = 30;
        const sB = api.addSlider({ label: __t('s.5a14a75e'), min: 0.1, max: 1.0, step: 0.05, value: B, unit: 'T', onChange: v => B = v });
        const sS = api.addSlider({ label: 'Diện tích khung (S)', min: 0.01, max: 0.20, step: 0.01, value: S, unit: 'm²', decimals: 2, onChange: v => S = v });
        const sN = api.addSlider({ label: __t('s.b0bed2c6'), min: 1, max: 30, step: 1, value: N, decimals: 0, onChange: v => N = v });
        const sA = api.addSlider({ label: __t('s.27f2959c'), min: 0, max: 180, step: 5, value: alpha, unit: '°', decimals: 0, onChange: v => alpha = v });
        api.addButtons([
          { label: 'α = 0° (Φ max)', onClick: () => { alpha = 0; sA.set(0); } },
          { label: 'α = 90° (Φ = 0)', onClick: () => { alpha = 90; sA.set(90); } },
          { label: 'α = 180° (−Φ max)', onClick: () => { alpha = 180; sA.set(180); } }
        ]);
        api.addReadout('phi', __t('s.f508ecf3'));
        api.addReadout('phi0', 'Từ thông cực đại Φ₀');
        return {
          reset() { B = 0.4; S = 0.05; N = 10; alpha = 30; sB.set(0.4); sS.set(0.05); sN.set(10); sA.set(30); },
          update() {},
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            const phi0 = N * B * S;
            const rad = deg2rad(alpha);
            const phi = phi0 * Math.cos(rad);
            const leftW = w * 0.48;

            // --- LEFT PANEL: 3D MAGNETIC FLUX LOOP (smooth 2-pass copper coil + dense 3D B-field lines) ---
            drawBoxPanel(ctx, 18, 18, leftW - 24, h - 36, __t('s.898af901'));
            const panelX = 18, panelW = leftW - 24;
            const cx = panelX + panelW / 2, cy = h * 0.50;
            const sizeScale = 0.80 + 0.30 * (S / 0.20);
            const halfH = Math.min(96, Math.max(64, h * 0.22)) * sizeScale;
            const halfW = Math.min(72, Math.max(46, panelW * 0.195)) * sizeScale;
            const spanX = Math.min(148, Math.max(94, panelW * 0.43));

            const M = window.ACGenMath;
            const lerpC = (a, b, t) => M ? M.lerpRgb(a, b, t) : `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
            const rot3 = (p, th) => M ? M.rotY(p, th) : { x: p.x * Math.cos(th) + p.z * Math.sin(th), y: p.y, z: -p.x * Math.sin(th) + p.z * Math.cos(th) };
            // Slightly elevated 3/4 camera so the horizontal (B, n, α) plane opens up clearly
            const cam = M
              ? M.createCamera3D(cx, cy, 0.36, -0.28, 690)
              : {
                  project(p) {
                    const cp = Math.cos(0.36), sp = Math.sin(0.36), cyw = Math.cos(-0.28), syw = Math.sin(-0.28);
                    const x1 = p.x * cyw + p.z * syw, z1 = -p.x * syw + p.z * cyw;
                    const y2 = p.y * cp + z1 * sp, z2 = -p.y * sp + z1 * cp;
                    const sc = 690 / Math.max(220, 690 - z2);
                    return { x: cx + x1 * sc, y: cy + y2 * sc, z: z2, scale: sc };
                  }
                };

            // Local coil lies in YZ plane (x = 0) with local normal n0 = (+1, 0, 0).
            // Rotate by -rad around +Y so n = (cos α, 0, sin α): 0° -> +X (∥ B), 90° -> +Z (toward viewer), 180° -> -X.
            const cosA = Math.cos(rad), sinA = Math.sin(rad);
            const nWorld = { x: cosA, y: 0, z: sinA };
            const tWorld = { x: -sinA, y: 0, z: cosA };
            const toWorld = p => rot3(p, -rad);

            // Helper: mathematically clean closed rounded-rectangle loop in 3D (zero corner kinks/bumps)
            const buildRoundedLoop3D = (xLoc, hw, hh, r, segs = 5) => {
              const cr = Math.min(r, hw * 0.35, hh * 0.35);
              const pts = [];
              const corners = [
                { cy: -hh + cr, cz: -hw + cr, a0: Math.PI, a1: Math.PI * 1.5 },       // top-back
                { cy: -hh + cr, cz: hw - cr, a0: Math.PI * 1.5, a1: Math.PI * 2 },    // top-front
                { cy: hh - cr, cz: hw - cr, a0: 0, a1: Math.PI * 0.5 },               // bot-front
                { cy: hh - cr, cz: -hw + cr, a0: Math.PI * 0.5, a1: Math.PI }         // bot-back
              ];
              for (const c of corners) {
                for (let i = 0; i <= segs; i++) {
                  const a = c.a0 + ((c.a1 - c.a0) * i) / segs;
                  pts.push(toWorld({ x: xLoc, y: c.cy + Math.sin(a) * cr, z: c.cz + Math.cos(a) * cr }));
                }
              }
              return pts;
            };

            // Split a closed projected polyline into contiguous front/back runs relative to splitZ
            const splitRunsByDepth = (projPts, splitZ) => {
              const n = projPts.length;
              const flags = projPts.map(p => p.z >= splitZ);
              const allSame = flags.every(f => f === flags[0]);
              if (allSame) {
                return [{ front: flags[0], pts: projPts.concat([projPts[0]]), avgZ: projPts.reduce((s, p) => s + p.z, 0) / n }];
              }
              // Start at a transition index so runs are never split awkwardly across wrap-around
              let startIdx = 0;
              for (let i = 0; i < n; i++) {
                if (flags[i] !== flags[(i + n - 1) % n]) { startIdx = i; break; }
              }
              const runs = [];
              let cur = [projPts[startIdx]];
              let curFront = flags[startIdx];
              for (let step = 1; step <= n; step++) {
                const idx = (startIdx + step) % n;
                const p = projPts[idx];
                const f = flags[idx];
                if (f === curFront) {
                  cur.push(p);
                } else {
                  const prev = projPts[(idx + n - 1) % n];
                  const dz = p.z - prev.z;
                  const t = Math.abs(dz) > 1e-4 ? clamp((splitZ - prev.z) / dz, 0, 1) : 0.5;
                  const mid = {
                    x: prev.x + (p.x - prev.x) * t,
                    y: prev.y + (p.y - prev.y) * t,
                    z: splitZ,
                    scale: prev.scale + (p.scale - prev.scale) * t
                  };
                  cur.push(mid);
                  if (cur.length >= 2) {
                    runs.push({ front: curFront, pts: cur, avgZ: cur.reduce((s, q) => s + q.z, 0) / cur.length });
                  }
                  cur = [mid, p];
                  curFront = f;
                }
              }
              if (cur.length >= 2) {
                runs.push({ front: curFront, pts: cur, avgZ: cur.reduce((s, q) => s + q.z, 0) / cur.length });
              }
              return runs;
            };

            // Draw a smooth continuous copper run with 2-pass rim/core + soft specular highlight (no striping!)
            const drawCopperRun = (run, rimW, coreW, depthT, rimBack, rimFront, coreBack, coreFront) => {
              const pts = run.pts;
              if (pts.length < 2) return;
              const tMid = depthT(run.avgZ);
              const sc = pts.reduce((s, p) => s + p.scale, 0) / pts.length;
              const pA = pts[0], pB = pts[pts.length - 1];
              const tA = depthT(pA.z), tB = depthT(pB.z);
              const gradLen = Math.hypot(pB.x - pA.x, pB.y - pA.y);

              const tracePath = () => {
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y);
                for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
              };

              ctx.save();
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';

              // Pass 1: outer dark bronze rim
              if (gradLen > 2) {
                const rg = ctx.createLinearGradient(pA.x, pA.y, pB.x, pB.y);
                rg.addColorStop(0, lerpC(rimBack, rimFront, tA));
                rg.addColorStop(1, lerpC(rimBack, rimFront, tB));
                ctx.strokeStyle = rg;
              } else {
                ctx.strokeStyle = lerpC(rimBack, rimFront, tMid);
              }
              ctx.lineWidth = rimW * sc;
              tracePath();
              ctx.stroke();

              // Pass 2: inner bright golden copper core
              if (gradLen > 2) {
                const cg = ctx.createLinearGradient(pA.x, pA.y, pB.x, pB.y);
                cg.addColorStop(0, lerpC(coreBack, coreFront, tA));
                cg.addColorStop(1, lerpC(coreBack, coreFront, tB));
                ctx.strokeStyle = cg;
              } else {
                ctx.strokeStyle = lerpC(coreBack, coreFront, tMid);
              }
              ctx.lineWidth = coreW * sc;
              tracePath();
              ctx.stroke();

              // Pass 3: gentle specular highlight on front-facing sections
              if (tMid > 0.36) {
                const spA = clamp((tMid - 0.36) / 0.50, 0, 1) * 0.52;
                ctx.strokeStyle = `rgba(254,243,199,${spA.toFixed(3)})`;
                ctx.lineWidth = Math.max(0.75, coreW * 0.30 * sc);
                tracePath();
                ctx.stroke();
              }
              ctx.restore();
            };

            // Subtle vertical rotation axis (dashed) matching ac_gen
            const axisTop = cam.project({ x: 0, y: -halfH - 36, z: 0 });
            const axisBot = cam.project({ x: 0, y: halfH + 34, z: 0 });
            ctx.save();
            ctx.strokeStyle = light ? 'rgba(51,65,85,0.34)' : 'rgba(148,163,184,0.38)';
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(axisTop.x, axisTop.y);
            ctx.lineTo(axisBot.x, axisBot.y);
            ctx.stroke();
            ctx.restore();

            // Translucent coil surface quad (S) & depth reference plane
            const facePts = [
              cam.project(toWorld({ x: 0, y: -halfH, z: -halfW })),
              cam.project(toWorld({ x: 0, y: -halfH, z: halfW })),
              cam.project(toWorld({ x: 0, y: halfH, z: halfW })),
              cam.project(toWorld({ x: 0, y: halfH, z: -halfW }))
            ];
            const faceZ = (facePts[0].z + facePts[1].z + facePts[2].z + facePts[3].z) * 0.25;

            // Build multi-turn smooth copper coil runs split into back (behind face) & front (in front of face)
            const nVis = Math.max(1, Math.min(6, Math.round(1 + ((N - 1) * 5) / 29)));
            const turnGap = nVis > 1 ? Math.min(6.4, 28 / (nVis - 1)) : 0;
            const rimW = nVis > 4 ? 4.4 : 5.0;
            const coreW = nVis > 4 ? 2.6 : 3.1;
            const rimBack = [98, 44, 10], rimFront = [148, 66, 14];
            const coreBack = [168, 88, 18], coreFront = [248, 180, 38];
            const zDepthMin = -Math.hypot(halfW, halfH) * 0.95;
            const zDepthMax = Math.hypot(halfW, halfH) * 0.95;
            const depthT = z => clamp((z - zDepthMin) / Math.max(1, zDepthMax - zDepthMin), 0, 1);

            const backRuns = [], frontRuns = [];
            for (let ti = 0; ti < nVis; ti++) {
              const xLoc = (ti - (nVis - 1) * 0.5) * turnGap;
              const loop3D = buildRoundedLoop3D(xLoc, halfW, halfH, 12, 5);
              const projPts = loop3D.map(p => cam.project(p));
              const runs = splitRunsByDepth(projPts, faceZ);
              for (const r of runs) {
                if (r.front) frontRuns.push(r);
                else backRuns.push(r);
              }
            }
            backRuns.sort((a, b) => a.avgZ - b.avgZ);
            frontRuns.sort((a, b) => a.avgZ - b.avgZ);

            // Ultra-dense, deterministically pseudo-random uniform B-field lines (scales smoothly with B: 48 -> 180 lines!)
            // Uses a fixed-seed PRNG so random positions stay steady without flickering when dragging sliders.
            const B_norm = clamp((B - 0.1) / 0.9, 0, 1);
            const canPierce = Math.abs(cosA) > 0.05;
            const nLines = Math.round(48 + 132 * B_norm);
            const bBehind = [], bFront = [], pierceDots = [];
            const rngNext = (() => {
              let s = 20261225;
              return () => {
                s = (s * 1664525 + 1013904223) >>> 0;
                return s / 4294967296;
              };
            })();
            const baseRgb = light ? '2,132,199' : '56,189,248';
            const lineWBackBase = 0.58 + 0.22 * B_norm;
            const lineWFrontBase = 0.78 + 0.34 * B_norm;

            for (let i = 0; i < nLines; i++) {
              // Random uniform distribution across a slightly wider 3D volume around the coil
              const fy = (rngNext() * 2 - 1) * halfH * 1.18;
              const fz = (rngNext() * 2 - 1) * halfW * 0.94;
              const xPadL = (rngNext() - 0.5) * 26;
              const xPadR = (rngNext() - 0.5) * 26;
              const alphaJit = 0.70 + rngNext() * 0.52;
              const widthJit = 0.84 + rngNext() * 0.30;
              const showArrow = rngNext() < 0.60;
              const backA = clamp((0.12 + 0.11 * B_norm) * alphaJit, 0.08, 0.30).toFixed(2);
              const frontA = clamp((0.36 + 0.22 * B_norm) * alphaJit, 0.24, 0.70).toFixed(2);
              const lineBackCol = `rgba(${baseRgb},${backA})`;
              const lineFrontCol = `rgba(${baseRgb},${frontA})`;
              const wBack = lineWBackBase * widthJit;
              const wFront = lineWFrontBase * widthJit;

              let hit = false, xCross = 0;
              if (canPierce) {
                const localZ = fz / cosA;
                xCross = -fz * Math.tan(rad);
                hit = Math.abs(localZ) <= halfW * 0.88 && Math.abs(fy) <= halfH * 0.88 && Math.abs(xCross) <= spanX - 24;
              }
              const pStart = cam.project({ x: -spanX + xPadL, y: fy, z: fz });
              const pEnd = cam.project({ x: spanX + xPadR, y: fy, z: fz });
              if (hit) {
                const pCross = cam.project({ x: xCross, y: fy, z: fz });
                if (cosA >= 0) {
                  bBehind.push({ p0: pStart, p1: pCross, color: lineBackCol, width: wBack, arrow: false });
                  bFront.push({ p0: pCross, p1: pEnd, color: lineFrontCol, width: wFront, arrow: showArrow });
                } else {
                  bFront.push({ p0: pStart, p1: pCross, color: lineFrontCol, width: wFront, arrow: false });
                  bBehind.push({ p0: pCross, p1: pEnd, color: lineBackCol, width: wBack, arrow: showArrow });
                }
                pierceDots.push(pCross);
              } else {
                const inFrontOfFace = fz >= 0;
                const targetArr = inFrontOfFace ? bFront : bBehind;
                targetArr.push({
                  p0: pStart,
                  p1: pEnd,
                  color: inFrontOfFace ? lineFrontCol : lineBackCol,
                  width: inFrontOfFace ? wFront * 0.88 : wBack,
                  arrow: showArrow
                });
              }
            }

            // Helper to draw a B-field line segment cleanly
            const drawBSeg = seg => {
              if (seg.arrow) {
                drawArrow(ctx, seg.p0.x, seg.p0.y, seg.p1.x, seg.p1.y, seg.color, seg.width, 4.2);
              } else {
                ctx.save();
                ctx.strokeStyle = seg.color;
                ctx.lineWidth = seg.width;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(seg.p0.x, seg.p0.y);
                ctx.lineTo(seg.p1.x, seg.p1.y);
                ctx.stroke();
                ctx.restore();
              }
            };

            // --- RENDER LAYERS (strict Painter's order, zero artifacts) ---
            // Layer 1: Back copper coil runs
            for (const r of backRuns) drawCopperRun(r, rimW, coreW, depthT, rimBack, rimFront, coreBack, coreFront);

            // Layer 2: Behind-face B-field line segments
            for (const seg of bBehind) drawBSeg(seg);

            // Layer 3: Translucent coil surface quad (S)
            {
              const fluxStrength = Math.abs(cosA);
              const aFront = 0.13 + 0.20 * fluxStrength;
              const aBack = 0.04 + 0.08 * fluxStrength;
              const pBackMid = { x: (facePts[0].x + facePts[3].x) * 0.5, y: (facePts[0].y + facePts[3].y) * 0.5 };
              const pFrontMid = { x: (facePts[1].x + facePts[2].x) * 0.5, y: (facePts[1].y + facePts[2].y) * 0.5 };
              const fg = ctx.createLinearGradient(pFrontMid.x, pFrontMid.y, pBackMid.x, pBackMid.y);
              if (alpha === 90) {
                fg.addColorStop(0, light ? 'rgba(100,116,139,0.14)' : 'rgba(148,163,184,0.16)');
                fg.addColorStop(1, light ? 'rgba(100,116,139,0.05)' : 'rgba(148,163,184,0.06)');
              } else if (phi >= 0) {
                fg.addColorStop(0, `rgba(16,185,129,${aFront.toFixed(3)})`);
                fg.addColorStop(1, `rgba(16,185,129,${aBack.toFixed(3)})`);
              } else {
                fg.addColorStop(0, `rgba(239,68,68,${aFront.toFixed(3)})`);
                fg.addColorStop(1, `rgba(239,68,68,${aBack.toFixed(3)})`);
              }
              ctx.save();
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.moveTo(facePts[0].x, facePts[0].y);
              ctx.lineTo(facePts[1].x, facePts[1].y);
              ctx.lineTo(facePts[2].x, facePts[2].y);
              ctx.lineTo(facePts[3].x, facePts[3].y);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }

            // Layer 4: Pierce dots where B-field lines cross the coil plane
            ctx.save();
            for (const p of pierceDots) {
              ctx.fillStyle = light ? 'rgba(2,132,199,0.20)' : 'rgba(56,189,248,0.26)';
              ctx.beginPath(); ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = light ? '#0284c7' : '#38bdf8';
              ctx.beginPath(); ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = light ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.88)';
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
            ctx.restore();

            // Layer 5: Front-of-face B-field line segments
            for (const seg of bFront) drawBSeg(seg);

            // Layer 6: Front copper coil runs
            for (const r of frontRuns) drawCopperRun(r, rimW, coreW, depthT, rimBack, rimFront, coreBack, coreFront);

            // Layer 7: B badge pill (neatly above the top B-field line)
            ctx.save();
            const bTxt = `B = ${fmt(B, 2)} T`;
            ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
            const btw = ctx.measureText(bTxt).width + 14;
            const bTopPt = cam.project({ x: spanX * 0.52, y: -halfH - 18, z: 0 });
            const bbx = clamp(bTopPt.x - btw / 2, panelX + 10, panelX + panelW - btw - 10);
            const bby = Math.max(46, bTopPt.y - 12);
            ctx.fillStyle = light ? 'rgba(255,255,255,0.94)' : 'rgba(15,23,42,0.90)';
            drawRoundRect(ctx, bbx, bby, btw, 20, 6);
            ctx.fill();
            ctx.strokeStyle = light ? 'rgba(2,132,199,0.38)' : 'rgba(56,189,248,0.45)';
            ctx.lineWidth = 1.1;
            ctx.stroke();
            ctx.fillStyle = col.cyan;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(bTxt, bbx + btw / 2, bby + 10.5);
            ctx.restore();

            // Layer 8: Center vectors — dashed B reference ray, right-angle marker, 3D α sector, green normal n⃗
            const o3 = cam.project({ x: 0, y: 0, z: 0 });
            const rayLen = Math.min(104, Math.max(76, spanX * 0.72));
            const bRef = cam.project({ x: rayLen, y: 0, z: 0 });
            const nEnd = cam.project({ x: nWorld.x * rayLen, y: 0, z: nWorld.z * rayLen });

            // Dashed +B reference ray from center
            ctx.save();
            ctx.strokeStyle = col.cyan;
            ctx.setLineDash([4, 3]);
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(o3.x, o3.y);
            ctx.lineTo(bRef.x, bRef.y);
            ctx.stroke();
            ctx.restore();

            // 3D right-angle square marker showing n⃗ ⊥ coil plane
            const sq = 12;
            const r1 = cam.project({ x: nWorld.x * sq, y: 0, z: nWorld.z * sq });
            const r2 = cam.project({ x: (nWorld.x + tWorld.x) * sq, y: 0, z: (nWorld.z + tWorld.z) * sq });
            const r3 = cam.project({ x: tWorld.x * sq, y: 0, z: tWorld.z * sq });
            ctx.save();
            ctx.strokeStyle = light ? 'rgba(15,23,42,0.52)' : 'rgba(226,232,240,0.56)';
            ctx.lineWidth = 1.35;
            ctx.beginPath();
            ctx.moveTo(r1.x, r1.y); ctx.lineTo(r2.x, r2.y); ctx.lineTo(r3.x, r3.y);
            ctx.stroke();
            ctx.restore();

            // 3D angle sector & arc α between +B (+X) and n⃗
            const arcR = 40;
            if (alpha > 0) {
              const arcSteps = Math.max(10, Math.ceil(alpha / 5));
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(o3.x, o3.y);
              for (let i = 0; i <= arcSteps; i++) {
                const th = (rad * i) / arcSteps;
                const ap = cam.project({ x: Math.cos(th) * arcR, y: 0, z: Math.sin(th) * arcR });
                ctx.lineTo(ap.x, ap.y);
              }
              ctx.closePath();
              ctx.fillStyle = light ? 'rgba(244,63,94,0.16)' : 'rgba(251,113,133,0.20)';
              ctx.fill();
              ctx.strokeStyle = col.coral;
              ctx.lineWidth = 2.1;
              ctx.beginPath();
              for (let i = 0; i <= arcSteps; i++) {
                const th = (rad * i) / arcSteps;
                const ap = cam.project({ x: Math.cos(th) * arcR, y: 0, z: Math.sin(th) * arcR });
                if (i === 0) ctx.moveTo(ap.x, ap.y); else ctx.lineTo(ap.x, ap.y);
              }
              ctx.stroke();
              ctx.restore();
            }

            // Bold green normal vector n⃗ with clear pill badge
            drawArrow(ctx, o3.x, o3.y, nEnd.x, nEnd.y, col.accent, 3.2, 8.8, 'n', true);

            // Origin dot
            ctx.save();
            ctx.fillStyle = col.accent;
            ctx.beginPath(); ctx.arc(o3.x, o3.y, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = light ? '#fff' : '#0f172a';
            ctx.lineWidth = 1.0;
            ctx.stroke();
            ctx.restore();

            // Angle pill badge α = XX° positioned clearly outside the n⃗ arrowhead
            ctx.save();
            const aTxt = alpha === 0 ? 'α = 0° (n⃗ ∥ B⃗)' : `α = ${alpha}°`;
            ctx.font = 'bold 11px "Be Vietnam Pro", system-ui, sans-serif';
            const atw = ctx.measureText(aTxt).width + 12;
            let lxA, lyA;
            if (alpha === 0) {
              const lp = cam.project({ x: arcR + 24, y: -26, z: 0 });
              lxA = lp.x; lyA = lp.y;
            } else {
              const midTh = rad * 0.5;
              const lp = cam.project({ x: Math.cos(midTh) * (arcR + 18), y: -24, z: Math.sin(midTh) * (arcR + 18) });
              lxA = lp.x;
              lyA = lp.y;
              // Push vertically clear if too close to the green arrowhead tip
              if (Math.hypot(lxA - nEnd.x, lyA - nEnd.y) < 34) {
                lyA = Math.min(o3.y - 30, nEnd.y - 30);
              }
            }
            lxA = clamp(lxA, panelX + atw / 2 + 8, panelX + panelW - atw / 2 - 8);
            lyA = clamp(lyA, 56, h - 56);
            ctx.fillStyle = light ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.92)';
            drawRoundRect(ctx, lxA - atw / 2, lyA - 9.5, atw, 19, 5.5);
            ctx.fill();
            ctx.strokeStyle = light ? 'rgba(244,63,94,0.40)' : 'rgba(251,113,133,0.46)';
            ctx.lineWidth = 1.05;
            ctx.stroke();
            ctx.fillStyle = col.coral;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(aTxt, lxA, lyA + 0.5);
            ctx.restore();

            // Bottom state hint inside left panel
            const stateTxt = alpha === 90
              ? 'Φ = 0 (mặt khung song song B⃗)'
              : phi > 0
                ? `Φ > 0 (${fmt(phi, 3)} Wb)`
                : `Φ < 0 (${fmt(phi, 3)} Wb)`;
            drawLabel(ctx, stateTxt, cx, h - 38, alpha === 90 ? col.dim : (phi > 0 ? col.accent : col.coral), false, 'center');

            // --- RIGHT PANEL: Φ(α) = Φ₀·cos(α) GRAPH ---
            const gx = leftW + 8, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.cfde9724'));
            const ox = gx + 58, oy = h * 0.54, pw = gw - 82, ph = Math.min(h * 0.29, (h - 156) * 0.43);
            const mx = a => ox + (a / 180) * (pw - 12);
            const my = f => oy - (f / Math.max(phi0, 1e-6)) * ph;

            // Subtle grid lines (+Φ₀, 0, -Φ₀ and 90°, 180°)
            ctx.save();
            ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ox, my(phi0)); ctx.lineTo(ox + pw - 12, my(phi0));
            ctx.moveTo(ox, my(-phi0)); ctx.lineTo(ox + pw - 12, my(-phi0));
            ctx.moveTo(mx(90), my(phi0)); ctx.lineTo(mx(90), my(-phi0));
            ctx.moveTo(mx(180), my(phi0)); ctx.lineTo(mx(180), my(-phi0));
            ctx.stroke();
            ctx.restore();

            // Axes (with clear headroom for Φ (Wb) title above arrowhead)
            drawArrow(ctx, ox, oy, ox + pw + 8, oy, col.axis, 1.5, 6);
            drawArrow(ctx, ox, oy + ph + 18, ox, oy - ph - 32, col.axis, 1.5, 6);
            drawLabel(ctx, 'α (°)', ox + pw + 8, oy + 16, col.dim, false, 'right');
            drawLabel(ctx, 'Φ (Wb)', ox, oy - ph - 44, col.dim, false, 'center');

            // Axis scale labels
            ctx.save();
            ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillStyle = col.dim;
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            ctx.fillText(`+${fmt(phi0, 2)}`, ox - 6, my(phi0));
            ctx.fillText('0', ox - 6, oy);
            ctx.fillText(`−${fmt(phi0, 2)}`, ox - 6, my(-phi0));
            ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            ctx.fillText('0°', mx(0), oy + 6);
            ctx.fillText('90°', mx(90), oy + 6);
            ctx.fillText('180°', mx(180), oy + 6);
            ctx.restore();

            // Dashed crosshairs for live (α, Φ)
            const px = mx(alpha), py = my(phi);
            ctx.save();
            ctx.strokeStyle = col.coral; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(px, oy); ctx.lineTo(px, py);
            ctx.moveTo(ox, py); ctx.lineTo(px, py);
            ctx.stroke();
            ctx.restore();

            // Cosine curve Φ(α)
            ctx.save();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6; ctx.beginPath();
            for (let a = 0; a <= 180; a += 2) {
              const f = phi0 * Math.cos(deg2rad(a));
              a === 0 ? ctx.moveTo(mx(a), my(f)) : ctx.lineTo(mx(a), my(f));
            }
            ctx.stroke();
            ctx.restore();

            // Live red dot & non-overlapping pill readout
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(px, py, 6.2, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = col.bg; ctx.lineWidth = 1.6; ctx.stroke();

            ctx.save();
            const ptTxt = `(${alpha}°, ${fmt(phi, 3)} Wb)`;
            ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
            const ptw = ctx.measureText(ptTxt).width + 12;
            const pth = 19;
            let pbx = alpha > 125 ? px - ptw - 10 : px + 10;
            let pby = phi >= 0 ? py - pth - 8 : py + 8;
            // Keep clear of Φ (Wb) header when α is near 0°
            if (alpha < 25) pby = py + 10;
            pbx = clamp(pbx, ox + 4, gx + gw - ptw - 10);
            pby = clamp(pby, oy - ph - 26, oy + ph + 2);
            ctx.fillStyle = light ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.92)';
            drawRoundRect(ctx, pbx, pby, ptw, pth, 5.5);
            ctx.fill();
            ctx.strokeStyle = light ? 'rgba(244,63,94,0.38)' : 'rgba(251,113,133,0.45)';
            ctx.lineWidth = 1.1;
            ctx.stroke();
            ctx.fillStyle = col.coral;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(ptTxt, pbx + ptw / 2, pby + pth / 2 + 0.5);
            ctx.restore();

            api.setReadout('phi', `${fmt(phi, 3)} Wb`, phi >= 0 ? col.accent : col.coral);
            api.setReadout('phi0', `${fmt(phi0, 3)} Wb`, col.cyan);
            api.setStatus(`Φ = NBS·cos(${alpha}°) = <strong>${fmt(phi, 3)} Wb</strong> • Φ₀ = NBS = ${fmt(phi0, 3)} Wb.`);
          }
        };
      }
    },
    {
      id: 'ac_gen', grade: '12', topic: __t('s.d348c627'),
      title: 'Máy phát điện xoay chiều 3D',
      hint: 'Chỉnh tốc độ góc ω, từ trường B và số vòng dây N. Quan sát khung dây quay, vành khuyên – chổi quét, đèn sáng theo |e(t)| và độ lệch pha π/2 giữa Φ(t) và e(t).',
      formulas: ['Φ(t) = N·B·S·cos(ωt)', 'e(t) = −dΦ/dt = ωΦ₀·sin(ωt)', 'E = E₀ / √2'],
      guide: 'Khi khung dây quay đều với tốc độ góc <b>ω</b> trong từ trường đều <b>B</b> (hướng N → S), từ thông biến thiên điều hòa <b>Φ(t) = Φ₀cos(ωt)</b>. Theo định luật Faraday, suất điện động cảm ứng <b>e(t) = −dΦ/dt = E₀sin(ωt) = E₀cos(ωt − π/2)</b> nên <b>e(t) trễ pha π/2 so với Φ(t)</b>. Hai vành khuyên quay cùng khung và tiếp xúc trượt với hai chổi quét cố định để dẫn dòng xoay chiều ra mạch ngoài.',
      create(api) {
        let omega = 1.0, B = 0.5, S = 0.1, N = 3, t = 0;
        let flowS = 0;
        let flowMode = 'current';
        api.addSlider({ label: __t('s.3d33569d'), min: 0.2, max: 4.0, step: 0.1, value: omega, unit: 'rad/s', onChange: v => omega = v });
        api.addSlider({ label: __t('s.32850538'), min: 0.1, max: 1.5, step: 0.1, value: B, unit: 'T', onChange: v => B = v });
        api.addSlider({ label: __t('s.807c0d74'), min: 1, max: 5, step: 1, value: N, decimals: 0, onChange: v => N = v });
        api.addSelect({
          label: 'Hiển thị hạt tải',
          value: flowMode,
          options: [
            { value: 'current', label: 'Dòng điện' },
            { value: 'electron', label: 'Electron' },
            { value: 'off', label: 'Tắt' }
          ],
          onChange: v => { flowMode = v; }
        });
        api.addReadout('Phi0', 'Từ thông cực đại Φ₀');
        api.addReadout('E0', 'SĐĐ cực đại E₀');
        api.addReadout('Erms', 'Hiệu dụng E');
        api.addReadout('alpha', 'Góc α = (n, B)');

        return {
          reset() { t = 0; flowS = 0; },
          update(dt) {
            const step = Math.min(dt, 0.05);
            t += step;
            const phi0 = N * B * S;
            const flowAmp = 34 + 14 * clamp(phi0 / 0.5, 0, 1);
            flowS += flowAmp * omega * Math.sin(omega * t) * step;
          },
          draw(ctx, w, h) {
            const col = C();
            const res = window.ACGenRenderer
              ? window.ACGenRenderer.drawScene(ctx, w, h, { omega, B, S, N, t, flowS, flowMode }, col, { fmt })
              : { phi0: N * B * S, E0: omega * N * B * S, deg: (((rad2deg(omega * t)) % 360) + 360) % 360 };
            const { phi0, E0, deg } = res;
            api.setReadout('Phi0', `${fmt(phi0, 2)} Wb`, col.cyan);
            api.setReadout('E0', `${fmt(E0, 2)} V`, col.amber);
            api.setReadout('Erms', `${fmt(E0 / Math.SQRT2, 2)} V`, col.accent);
            api.setReadout('alpha', `${fmt(deg, 0)}°`);
            api.setStatus(`E = E₀/√2 = ${fmt(E0 / Math.SQRT2, 2)} V • α = ${fmt(deg, 0)}° • e(t) trễ pha π/2 so với Φ(t).`);
          }
        };
      }
    },
    // ---------- VẬT LÝ 12: HẠT NHÂN & PHÓNG XẠ ----------
    {
      id: 'rutherford', grade: '12', topic: __t('s.b8e7a858'),
      title: __t('s.f237ba19'),
      hint: __t('s.927360ee'),
      formulas: ['F = k·(2e)(Ze) / r²', __t('s.b195b304'), __t('s.e41b595c')],
      guide: __t('s.74eaf9bc'),
      create(api) {
        let mode = 'beam'; // 'beam' | 'single'
        let E = 5.0;       // MeV
        let Z = 79;        // Au=79, Ag=47, Al=13
        let bSingle = 0.22;
        let showCloud = true;
        let particles = [], flashes = [], timer = 0;
        let stats = { total: 0, straight: 0, mid: 0, back: 0 };

        api.addSelect({ label: __t('s.0add1e6f'), value: mode, options: [
          { value: 'beam', label: __t('s.f5b66501') },
          { value: 'single', label: __t('s.c944088b') }
        ], onChange: v => { mode = v; resetAll(); } });
        api.addSelect({ label: __t('s.38066f1e'), value: '79', options: [
          { value: '79', label: __t('s.5d1c695d') },
          { value: '47', label: __t('s.6fe94408') },
          { value: '13', label: __t('s.3f0b6eb7') }
        ], onChange: v => { Z = parseInt(v, 10); resetAll(); } });
        api.addSlider({ label: __t('s.cc25925b'), min: 2, max: 12, step: 0.5, value: E, unit: 'MeV', onChange: v => { E = v; resetAll(); } });
        const sB = api.addSlider({ label: __t('s.78a9ca01'), min: -0.95, max: 0.95, step: 0.05, value: bSingle, onChange: v => { bSingle = v; if (mode === 'single') spawnSingle(); } });
        api.addButtons([
          { label: __t('s.28a48480'), primary: true, onClick: () => { mode = 'single'; bSingle = 0; sB.set(0); spawnSingle(); } },
          { label: __t('s.dee5d9e0'), onClick: () => { mode = 'single'; bSingle = 0.15; sB.set(0.15); spawnSingle(); } },
          { label: __t('s.e97c8dbd'), onClick: () => { mode = 'single'; bSingle = 0.75; sB.set(0.75); spawnSingle(); } },
          { label: __t('s.530ed77e'), onClick: resetAll }
        ]);
        api.addToggle({ label: __t('s.f560b7cf'), checked: true, onChange: v => showCloud = v });
        api.addReadout('tot', __t('s.1d6d4009'));
        api.addReadout('st', __t('s.866852a7'));
        api.addReadout('md', __t('s.8ee91bb3'));
        api.addReadout('bk', __t('s.714e5dc0'));

        // Precompute realistic packed nucleon cluster for the target nucleus
        const nucleons = Array.from({ length: 24 }, (_, i) => {
          const ang = i * 2.39996;
          const r = Math.sqrt(i + 0.35) * 3.1;
          return { dx: Math.cos(ang) * r, dy: Math.sin(ang) * r, p: i % 2 === 0 };
        });

        function resetAll() {
          particles = []; flashes = []; timer = 0;
          stats = { total: 0, straight: 0, mid: 0, back: 0 };
          if (mode === 'single') spawnSingle();
        }

        function spawnSingle() {
          particles = [];
          const spd = Math.sqrt(E) * 102;
          particles.push({ x: null, y: null, b: bSingle, vx: spd, vy: 0, trail: [], done: false });
        }

        function spawnBeam() {
          const b = (Math.random() - 0.5) * 1.9;
          const spd = Math.sqrt(E) * 102;
          particles.push({ x: null, y: null, b, vx: spd, vy: 0, trail: [], done: false });
        }

        function targetMeta() {
          return Z === 79 ? { sym: 'Au', name: __t('s.27d57aed') } : Z === 47 ? { sym: 'Ag', name: __t('s.7386c9c6') } : { sym: 'Al', name: __t('s.e3bae559') };
        }

        return {
          reset: resetAll,
          update(dt, w, h) {
            const sdt = Math.min(dt, 0.04);
            const cx = w * 0.56, cy = h * 0.50;
            const detR = Math.min(w * 0.38, h * 0.43);
            const emitX = Math.max(82, cx - detR + 12);
            const K = 4200 * Z; // physically scales with atomic number Z!

            // Update scintillation flashes on ZnS screen
            flashes.forEach(f => f.life -= sdt * 1.8);
            flashes = flashes.filter(f => f.life > 0);

            if (mode === 'beam') {
              timer += sdt;
              if (timer > 0.22 && particles.length < 22) { timer = 0; spawnBeam(); }
            }

            // Sub-stepped velocity Verlet integration for rock-solid hyperbolic orbits
            const sub = 6, hdt = sdt / sub;
            particles.forEach(p => {
              if (p.x === null) {
                p.x = emitX;
                p.y = cy + p.b * (detR * 0.52);
              }
              if (p.done) return;
              for (let s = 0; s < sub; s++) {
                const dx = p.x - cx, dy = p.y - cy;
                const r2 = dx * dx + dy * dy + 110;
                const r = Math.sqrt(r2);
                const f = K / r2;
                p.vx += (f * dx / r) * hdt;
                p.vy += (f * dy / r) * hdt;
                p.x += p.vx * hdt;
                p.y += p.vy * hdt;
                if (Math.hypot(p.x - cx, p.y - cy) >= detR - 4 && p.x > emitX + 16) {
                  p.done = true;
                  const angDeg = Math.abs(rad2deg(Math.atan2(p.vy, p.vx)));
                  stats.total++;
                  if (angDeg < 20) stats.straight++;
                  else if (angDeg <= 90) stats.mid++;
                  else stats.back++;
                  // Bright green scintillation flash right on ZnS detector screen!
                  const hitAng = Math.atan2(p.y - cy, p.x - cx);
                  flashes.push({ x: cx + Math.cos(hitAng) * detR, y: cy + Math.sin(hitAng) * detR, life: 1.0, back: angDeg > 90 });
                  break;
                }
                if (p.x < 16 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
                  p.done = true; break;
                }
              }
              if (p.trail.length === 0 || Math.hypot(p.x - p.trail[p.trail.length - 1].x, p.y - p.trail[p.trail.length - 1].y) > 3) {
                p.trail.push({ x: p.x, y: p.y });
                if (p.trail.length > 90) p.trail.shift();
              }
            });

            if (mode === 'beam') {
              particles = particles.filter(p => !p.done);
            } else if (particles.length && particles[0].done && particles[0].trail.length > 2) {
              // Keep finished single-particle trajectory visible until reset or slider change
            }
          },
          draw(ctx, w, h) {
            const col = C();
            const meta = targetMeta();
            // Deep dark-room vacuum chamber backdrop
            const bg = ctx.createRadialGradient(w * 0.56, h * 0.50, 12, w * 0.56, h * 0.50, w * 0.65);
            bg.addColorStop(0, col.light ? '#17253e' : '#101a2e');
            bg.addColorStop(1, '#050811');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

            const cx = w * 0.56, cy = h * 0.50;
            const detR = Math.min(w * 0.38, h * 0.43);
            const emitX = Math.max(82, cx - detR + 12);

            // 1. Subtle angle degree ticks around ZnS fluorescent detector screen
            ctx.save();
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.32)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(cx, cy, detR, -Math.PI * 0.86, Math.PI * 0.86); ctx.stroke();
            ctx.strokeStyle = '#34d399'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(cx, cy, detR + 3, -Math.PI * 0.86, Math.PI * 0.86); ctx.stroke();
            ctx.font = '10px monospace'; ctx.fillStyle = 'rgba(148,163,184,0.75)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            [0, 45, 90, 135, -45, -90, -135].forEach(deg => {
              const a = deg2rad(deg);
              const tx = cx + Math.cos(a) * (detR + 18), ty = cy + Math.sin(a) * (detR + 18);
              ctx.fillText(`${Math.abs(deg)}°`, tx, ty);
            });
            ctx.restore();
            drawLabel(ctx, __t('s.7afcb976'), cx, cy - detR - 18, '#6ee7b7', false, 'center');

            // 2. Faint translucent electron cloud ring (atom is mostly empty space!)
            if (showCloud) {
              const cG = ctx.createRadialGradient(cx, cy, 14, cx, cy, detR * 0.56);
              cG.addColorStop(0, 'rgba(56,189,248,0.16)');
              cG.addColorStop(0.6, 'rgba(56,189,248,0.06)');
              cG.addColorStop(1, 'rgba(56,189,248,0)');
              ctx.fillStyle = cG; ctx.beginPath(); ctx.arc(cx, cy, detR * 0.56, 0, Math.PI * 2); ctx.fill();
              ctx.save(); ctx.strokeStyle = 'rgba(56,189,248,0.22)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.arc(cx, cy, detR * 0.56, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
            }

            // 3. Lead Shield Radioactive Source Box (left collimator)
            ctx.save();
            const boxW = 62, boxH = 54, boxX = emitX - boxW - 2, boxY = cy - boxH / 2;
            const leadG = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxH);
            leadG.addColorStop(0, '#64748b'); leadG.addColorStop(0.45, '#334155'); leadG.addColorStop(1, '#0f172a');
            ctx.fillStyle = leadG;
            drawRoundRect(ctx, boxX, boxY, boxW, boxH, 6); ctx.fill();
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();
            // Collimator slit nozzle
            ctx.fillStyle = '#1e293b'; ctx.fillRect(emitX - 6, cy - 10, 14, 20);
            ctx.fillStyle = '#fb7185'; ctx.fillRect(emitX + 2, cy - 4, 6, 8);
            // Yellow radiation source core badge
            ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(boxX + boxW * 0.45, cy, 11, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('α', boxX + boxW * 0.45, cy + 0.5);
            drawLabel(ctx, __t('s.a3a7a22e'), boxX + boxW / 2, boxY + boxH + 14, '#cbd5e1', false, 'center');
            drawLabel(ctx, __t('s.ba60d782'), boxX + boxW / 2, boxY + boxH + 28, '#94a3b8', false, 'center');
            ctx.restore();

            // 4. Packed 3D Target Nucleus (Au / Ag / Al) with repulsive aura
            const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
            aura.addColorStop(0, 'rgba(251,191,36,0.55)'); aura.addColorStop(1, 'rgba(251,191,36,0)');
            ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
            const nScale = Z === 79 ? 1.0 : Z === 47 ? 0.85 : 0.68;
            nucleons.forEach(n => {
              ctx.fillStyle = n.p ? '#e11d48' : '#94a3b8';
              ctx.beginPath(); ctx.arc(cx + n.dx * nScale, cy + n.dy * nScale, 4.4, 0, Math.PI * 2); ctx.fill();
            });
            drawLabel(ctx, __t('s.d29730fd', meta.sym, Z), cx, cy + 32, '#fde047', false, 'center');

            // 5. Alpha particle trails & glowing bullets
            particles.forEach(p => {
              if (p.trail.length > 1) {
                ctx.save();
                ctx.lineWidth = mode === 'single' ? 2.6 : 1.7;
                ctx.strokeStyle = mode === 'single' ? '#38bdf8' : 'rgba(56,189,248,0.62)';
                ctx.beginPath();
                p.trail.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
                ctx.stroke(); ctx.restore();
              }
              if (!p.done) {
                const pG = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 9);
                pG.addColorStop(0, '#fff7ed'); pG.addColorStop(0.45, '#fb7185'); pG.addColorStop(1, 'rgba(251,113,133,0)');
                ctx.fillStyle = pG; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
              }
            });

            // 6. Scintillation flashes on ZnS screen
            flashes.forEach(f => {
              ctx.save(); ctx.globalAlpha = f.life;
              const fG = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.back ? 18 : 11);
              fG.addColorStop(0, '#ffffff');
              fG.addColorStop(0.35, f.back ? '#fbbf24' : '#34d399');
              fG.addColorStop(1, 'rgba(52,211,153,0)');
              ctx.fillStyle = fG; ctx.beginPath(); ctx.arc(f.x, f.y, f.back ? 18 : 11, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            });

            const pct = v => stats.total ? `${fmt((v * 100) / stats.total, 1)}%` : '0%';
            api.setReadout('tot', __t('s.ca32ca32', stats.total), '#e2e8f0');
            api.setReadout('st', pct(stats.straight), '#34d399');
            api.setReadout('md', pct(stats.mid), '#38bdf8');
            api.setReadout('bk', pct(stats.back), '#fbbf24');
            api.setStatus(__t('s.0a355042', meta.name, meta.sym, Z, fmt(E,1)));
          }
        };
      }
    },
    {
      id: 'decay', grade: '12', topic: __t('s.b8e7a858'),
      title: __t('s.f9ff34b4'),
      hint: __t('s.d09a8b52'),
      formulas: ['N(t) = N₀ · 2^(−t/T)', 'H(t) = λ · N(t) = H₀ · 2^(−t/T)', 'λ = ln(2) / T'],
      guide: __t('s.36342ede'),
      tlMax: 32,
      create(api) {
        let N0 = 200, T = 4.0, t = 0, atoms = [], hist = [], lastSampleT = -1;
        function initAtoms() {
          const lam = Math.LN2 / T;
          atoms = Array.from({ length: N0 }, () => true);
          t = 0; lastSampleT = 0;
          hist = [{ t: 0, n: N0, H: lam * N0 }];
        }
        api.addSlider({ label: __t('s.8bdf6949'), min: 100, max: 400, step: 50, value: N0, decimals: 0, onChange: v => { N0 = v; initAtoms(); } });
        api.addSlider({ label: __t('s.0479ee30'), min: 1.5, max: 8.0, step: 0.5, value: T, unit: 's', onChange: v => { T = v; initAtoms(); } });
        api.addButtons([{ label: __t('s.bf368518'), primary: true, onClick: () => initAtoms() }]);
        api.addReadout('N', __t('s.20bac4b6'));
        api.addReadout('H', __t('s.8e0d4318'));
        api.addReadout('lam', __t('s.17d6936a'));
        api.addReadout('t', __t('s.214c122a'));
        initAtoms();
        return {
          reset: initAtoms,
          update(dt) {
            const sdt = Math.min(dt, 0.05);
            t += sdt;
            const lam = Math.LN2 / T;
            const p = 1 - Math.exp(-lam * sdt);
            let alive = 0;
            for (let i = 0; i < atoms.length; i++) {
              if (atoms[i] && Math.random() < p) atoms[i] = false;
              if (atoms[i]) alive++;
            }
            const tMax = T * 4;
            // Time-based sampling so the curve ALWAYS traces all the way from 0 to 4T!
            if (t - lastSampleT >= tMax / 160) {
              hist.push({ t, n: alive, H: lam * alive });
              lastSampleT = t;
            }
            if (t >= tMax) initAtoms();
          },
          draw(ctx, w, h) {
            const col = C();
            const lam = Math.LN2 / T;
            const H0 = lam * N0;
            const tMax = T * 4;

            // Left panel: Radioactive nuclei grid
            const cols = Math.ceil(Math.sqrt(N0 * 1.15)), rows = Math.ceil(N0 / cols);
            const leftW = Math.min(265, w * 0.40);
            drawBoxPanel(ctx, 18, 18, leftW, h - 36, __t('s.e225a309', N0));
            const cs = Math.min((leftW - 32) / cols, (h - 108) / rows);
            let alive = 0;
            for (let i = 0; i < atoms.length; i++) {
              if (atoms[i]) alive++;
              const cx = 34 + (i % cols) * cs + cs / 2;
              const cy = 54 + Math.floor(i / cols) * cs + cs / 2;
              ctx.fillStyle = atoms[i] ? col.accent : col.coral;
              ctx.globalAlpha = atoms[i] ? 1 : 0.42;
              ctx.beginPath(); ctx.arc(cx, cy, Math.max(2.5, cs * 0.34), 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
            drawLabel(ctx, __t('s.33ab5514', alive, N0 - alive), 18 + leftW / 2, h - 32, col.dim, false, 'center');

            // Right column: TWO stacked synchronized graphs (N(t) top, H(t) bottom)
            const gx = 32 + leftW, gw = w - gx - 18;
            const gh = Math.floor((h - 48) / 2);

            const drawDecayGraph = (y0, boxH, title, yLabel, maxVal, color, getHistVal, unitTxt) => {
              drawBoxPanel(ctx, gx, y0, gw, boxH, title);
              const ox = gx + 52, oy = y0 + boxH - 30, pw = gw - 70, ph = Math.max(48, boxH - 64);
              const mx = tt => ox + (clamp(tt, 0, tMax) / tMax) * (pw - 10);
              const my = val => oy - (clamp(val, 0, maxVal) / maxVal) * (ph - 8);

              // Grid lines at 0, T, 2T, 3T, 4T and maxVal/2, maxVal/4
              ctx.save();
              ctx.strokeStyle = col.grid; ctx.lineWidth = 0.9;
              ctx.font = '9.5px monospace'; ctx.fillStyle = col.dim;
              for (let k = 1; k <= 4; k++) {
                const tx = mx(k * T);
                ctx.beginPath(); ctx.moveTo(tx, oy); ctx.lineTo(tx, oy - ph); ctx.stroke();
                ctx.textAlign = 'center'; ctx.textBaseline = 'top';
                ctx.fillText(`${k}T`, tx, oy + 6);
              }
              for (const f of [0.25, 0.5, 1.0]) {
                const gy = my(maxVal * f);
                ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(ox + pw - 10, gy); ctx.stroke();
                ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
                const lbl = f === 1 ? `${fmt(maxVal, maxVal >= 100 ? 0 : 1)}` : (f === 0.5 ? '½' : '¼');
                ctx.fillText(lbl, ox - 6, gy);
              }
              ctx.restore();

              drawAxes(ctx, ox, oy, pw, ph, 't', yLabel);

              // Theoretical exponential curve (dashed)
              ctx.save();
              ctx.strokeStyle = col.dim; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.6;
              ctx.beginPath();
              for (let i = 0; i <= 80; i++) {
                const tt = (i / 80) * tMax;
                const val = maxVal * Math.pow(2, -tt / T);
                i === 0 ? ctx.moveTo(mx(tt), my(val)) : ctx.lineTo(mx(tt), my(val));
              }
              ctx.stroke(); ctx.restore();

              // Live experimental curve from sampled history
              if (hist.length > 0) {
                ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath();
                hist.forEach((p, idx) => {
                  const px = mx(p.t), py = my(getHistVal(p));
                  idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                });
                const curV = getHistVal({ n: alive, H: lam * alive });
                ctx.lineTo(mx(t), my(curV));
                ctx.stroke();

                // Tracking dot
                ctx.fillStyle = color;
                ctx.beginPath(); ctx.arc(mx(t), my(curV), 5, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = col.bg; ctx.lineWidth = 1.4; ctx.stroke();
                drawLabel(ctx, `${fmt(curV, maxVal >= 100 ? 0 : 1)} ${unitTxt}`, mx(t) + 8, my(curV) - 10, color, false, t > tMax * 0.72 ? 'right' : 'left');
              }
            };

            drawDecayGraph(18, gh, __t('s.e398923b'), 'N', N0, col.accent, p => p.n, __t('s.59a7a25d'));
            drawDecayGraph(18 + gh + 12, h - 36 - gh - 12, __t('s.1ab74e08'), 'H (Bq)', H0, col.coral, p => p.H, 'Bq');

            const Hnow = lam * alive;
            api.setReadout('N', `${alive} / ${N0}`, col.accent);
            api.setReadout('H', `${fmt(Hnow, 1)} Bq`, col.coral);
            api.setReadout('lam', `${fmt(lam, 3)} s⁻¹`, col.cyan);
            api.setReadout('t', `${fmt(t, 1)} s (${fmt(t / T, 2)}T)`);
            api.setStatus(__t('s.43c245d4', fmt(t / T, 2), fmt(alive * 100 / N0, 1), fmt(Hnow, 1)));
          }
        };
      }
    },
    {
      id: 'fission', grade: '12', topic: __t('s.b8e7a858'),
      title: __t('s.f34b952a'),
      hint: 'Chỉnh độ sâu 3 thanh điều khiển, độ làm giàu ²³⁵U, bật/tắt chất làm chậm hoặc bấm trực tiếp vào lò để bắn neutron.',
      formulas: ['¹₀n + ²³⁵₉₂U → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3¹₀n + ~200 MeV', 'k = N(thế hệ sau) / N(thế hệ trước)'],
      guide: 'Khi k < 1 phản ứng tắt dần (dưới tới hạn), k ≈ 1 phản ứng duy trì ổn định (nhà máy điện hạt nhân), k > 1 phản ứng bùng nổ theo hàm mũ (vượt tới hạn).',
      create(api) {
        let rod = 0.30, enrichment = 85, useModerator = true;
        let nuclei = [], neutrons = [], fragments = [], waves = [], sparks = [], rodFlashes = [];
        let history = []; // { n, p }
        let histTimer = 0, simTime = 0;
        let fissions = 0, totalU235 = 0, absorbed = 0, escaped = 0;
        let coreRect = { x: 24, y: 24, w: 500, h: 400 };
        let kSmooth = 0, genSpawned = 0, genConsumed = 0, kTimer = 0;

        const ROD_XS = [0.34, 0.52, 0.70];
        const MAX_NEUTRONS = 95;
        const MAX_SPARKS = 140;

        function seedReactor() {
          nuclei = [];
          neutrons = [];
          fragments = [];
          waves = [];
          sparks = [];
          rodFlashes = [];
          history = [];
          histTimer = 0;
          simTime = 0;
          fissions = 0;
          absorbed = 0;
          escaped = 0;
          kSmooth = 0;
          genSpawned = 0;
          genConsumed = 0;
          kTimer = 0;
          totalU235 = 0;

          // Staggered hexagonal reactor core lattice (avoids control rod shafts)
          const rows = 6, cols = 8;
          for (let r = 0; r < rows; r++) {
            const offset = (r % 2) * 0.042;
            for (let c = 0; c < cols; c++) {
              const x = 0.16 + c * 0.098 + offset;
              const y = 0.15 + r * 0.138;
              if (x < 0.11 || x > 0.92) continue;
              // Keep nuclei slightly clear of control rod tracks
              if (ROD_XS.some(rx => Math.abs(x - rx) < 0.028)) continue;
              const isU235 = (Math.random() * 100) < enrichment;
              if (isU235) totalU235++;
              nuclei.push({
                x, y,
                alive: true,
                type: isU235 ? 'U235' : 'U238',
                phase: Math.random() * Math.PI * 2,
                pulse: 0
              });
            }
          }
          // Guarantee at least 1 fissile nucleus in front of neutron launcher
          if (totalU235 === 0 && nuclei.length > 0) {
            nuclei[0].type = 'U235';
            totalU235 = 1;
          }
          fireNeutron(0.05, 0.50, 0.0);
        }

        function fireNeutron(x = 0.05, y = 0.50, angleRad = 0, isThermal = true) {
          if (neutrons.length >= MAX_NEUTRONS) return;
          const speed = isThermal ? 0.25 : 0.42;
          neutrons.push({
            x, y,
            vx: Math.cos(angleRad) * speed,
            vy: Math.sin(angleRad) * speed,
            thermal: isThermal,
            age: 0,
            trail: []
          });
        }

        function spawnFission(u) {
          u.alive = false;
          fissions++;
          genSpawned += 3;

          // Double shockwave + flash
          waves.push({ x: u.x, y: u.y, r: 0.008, maxR: 0.16, color: '#fbbf24', lw: 3.4 });
          waves.push({ x: u.x, y: u.y, r: 0.003, maxR: 0.095, color: '#fef08a', lw: 2.2 });

          // Energetic gamma/heat sparks
          for (let s = 0; s < 10; s++) {
            if (sparks.length >= MAX_SPARKS) break;
            const a = Math.random() * Math.PI * 2;
            const sp = 0.08 + Math.random() * 0.26;
            sparks.push({
              x: u.x, y: u.y,
              vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              life: 0.35 + Math.random() * 0.35,
              maxLife: 0.7,
              color: s % 2 === 0 ? '#fde047' : '#fb923c'
            });
          }

          // Daughter nuclei: Ba-141 & Kr-92 flying in opposite directions
          const dAng = Math.random() * Math.PI * 2;
          const dSpeed = 0.085 + Math.random() * 0.035;
          fragments.push({
            x: u.x, y: u.y,
            vx: Math.cos(dAng) * dSpeed, vy: Math.sin(dAng) * dSpeed,
            label: 'Ba', mass: '141',
            colorA: '#fb923c', colorB: '#c2410c', r: 9.5,
            life: 2.4, maxLife: 2.4, trail: []
          });
          fragments.push({
            x: u.x, y: u.y,
            vx: -Math.cos(dAng) * dSpeed * 1.18, vy: -Math.sin(dAng) * dSpeed * 1.18,
            label: 'Kr', mass: '92',
            colorA: '#38bdf8', colorB: '#0369a1', r: 8.2,
            life: 2.4, maxLife: 2.4, trail: []
          });

          // 3 prompt fast neutrons emitted isotropically
          const baseA = Math.random() * Math.PI * 2;
          for (let k = 0; k < 3; k++) {
            const a = baseA + k * (Math.PI * 2 / 3) + (Math.random() - 0.5) * 0.45;
            fireNeutron(u.x, u.y, a, false);
          }
        }

        const sRod = api.addSlider({ label: __t('s.8416058a'), min: 0, max: 0.95, step: 0.05, value: rod, onChange: v => { rod = v; } });
        const sEnr = api.addSlider({ label: 'Độ làm giàu ²³⁵U', min: 20, max: 100, step: 5, value: enrichment, unit: '%', decimals: 0, onChange: v => { enrichment = v; seedReactor(); } });
        api.addToggle({ label: 'Chất làm chậm (nước nặng)', checked: useModerator, onChange: v => { useModerator = v; } });
        api.addButtons([
          { label: __t('s.f5066f54'), primary: true, onClick: () => fireNeutron(0.05, 0.25 + Math.random() * 0.5, (Math.random() - 0.5) * 0.22, true) },
          { label: 'Chế độ ổn định (k≈1)', onClick: () => { rod = 0.55; sRod.set(0.55); useModerator = true; seedReactor(); } },
          { label: 'Rút thanh (bùng nổ)', onClick: () => { rod = 0.05; sRod.set(0.05); if (neutrons.length === 0) fireNeutron(0.05, 0.5, 0, true); } }
        ]);
        api.addReadout('fiss', __t('s.5a9b38f3'));
        api.addReadout('n', __t('s.0f3b3592'));
        api.addReadout('E', __t('s.415882cb'));
        api.addReadout('k_eff', 'Hệ số nhân k');

        seedReactor();

        return {
          onPointerDown(px, py) {
            if (px >= coreRect.x && px <= coreRect.x + coreRect.w && py >= coreRect.y && py <= coreRect.y + coreRect.h) {
              const targetY = clamp((py - coreRect.y) / coreRect.h, 0.08, 0.92);
              const targetX = clamp((px - coreRect.x) / coreRect.w, 0.08, 0.92);
              const ang = Math.atan2(targetY - 0.5, Math.max(0.15, targetX - 0.05));
              fireNeutron(0.05, clamp(targetY * 0.4 + 0.3, 0.15, 0.85), ang * 0.5, true);
            }
          },
          reset: seedReactor,
          update(dt) {
            const safeDt = Math.min(dt, 0.04);
            simTime += safeDt;

            // Update waves, sparks, rod flashes
            for (let i = waves.length - 1; i >= 0; i--) {
              waves[i].r += safeDt * 0.24;
              if (waves[i].r >= waves[i].maxR) waves.splice(i, 1);
            }
            for (let i = sparks.length - 1; i >= 0; i--) {
              const sp = sparks[i];
              sp.x += sp.vx * safeDt;
              sp.y += sp.vy * safeDt;
              sp.vx *= 0.96;
              sp.vy *= 0.96;
              sp.life -= safeDt;
              if (sp.life <= 0) sparks.splice(i, 1);
            }
            for (let i = rodFlashes.length - 1; i >= 0; i--) {
              rodFlashes[i].life -= safeDt * 2.8;
              if (rodFlashes[i].life <= 0) rodFlashes.splice(i, 1);
            }

            // Update daughter fragments (Ba-141 & Kr-92)
            for (let i = fragments.length - 1; i >= 0; i--) {
              const fg = fragments[i];
              fg.trail.push({ x: fg.x, y: fg.y });
              if (fg.trail.length > 14) fg.trail.shift();
              fg.x += fg.vx * safeDt;
              fg.y += fg.vy * safeDt;
              fg.vx *= 0.985;
              fg.vy *= 0.985;
              fg.life -= safeDt;
              if (fg.life <= 0 || fg.x < -0.05 || fg.x > 1.05 || fg.y < -0.05 || fg.y > 1.05) {
                fragments.splice(i, 1);
              }
            }

            // Update neutrons
            for (let i = neutrons.length - 1; i >= 0; i--) {
              const n = neutrons[i];
              n.trail.push({ x: n.x, y: n.y });
              if (n.trail.length > 10) n.trail.shift();
              n.age += safeDt;

              // Moderator slows fast neutrons into thermal neutrons smoothly
              if (!n.thermal && useModerator && n.age > 0.16) {
                const spd = Math.hypot(n.vx, n.vy);
                const targetSpd = 0.23;
                if (spd > targetSpd) {
                  const s = Math.max(targetSpd, spd - safeDt * 0.55) / spd;
                  n.vx *= s;
                  n.vy *= s;
                  if (spd <= 0.27) n.thermal = true;
                }
              }

              n.x += n.vx * safeDt;
              n.y += n.vy * safeDt;

              // Control rod bank absorption
              let hitRod = false;
              for (const rx of ROD_XS) {
                if (Math.abs(n.x - rx) < 0.014 && n.y < rod) {
                  absorbed++;
                  genConsumed++;
                  rodFlashes.push({ x: rx, y: Math.max(0.03, n.y), life: 1.0 });
                  neutrons.splice(i, 1);
                  hitRod = true;
                  break;
                }
              }
              if (hitRod) continue;

              // Escape reactor boundaries
              if (n.x < 0 || n.x > 1 || n.y < 0 || n.y > 1) {
                escaped++;
                genConsumed++;
                neutrons.splice(i, 1);
                continue;
              }

              // Nucleus collision check
              const captureRadius = n.thermal ? 0.036 : 0.025;
              let collided = false;
              for (const u of nuclei) {
                if (!u.alive) continue;
                if (Math.hypot(n.x - u.x, n.y - u.y) < captureRadius) {
                  if (u.type === 'U235') {
                    // Thermal neutrons trigger fission much more reliably than fast neutrons
                    if (n.thermal || Math.random() < 0.35) {
                      genConsumed++;
                      neutrons.splice(i, 1);
                      spawnFission(u);
                      collided = true;
                      break;
                    }
                  } else {
                    // U-238 absorbs fast/epithermal neutrons or gently scatters them
                    u.pulse = 1.0;
                    if (Math.random() < 0.45) {
                      absorbed++;
                      genConsumed++;
                      neutrons.splice(i, 1);
                      collided = true;
                      break;
                    } else {
                      const a = Math.random() * Math.PI * 2;
                      const spd = Math.hypot(n.vx, n.vy);
                      n.vx = Math.cos(a) * spd;
                      n.vy = Math.sin(a) * spd;
                    }
                  }
                }
              }
              if (collided) continue;
            }

            // Decay U-238 pulses
            for (const u of nuclei) {
              if (u.pulse > 0) u.pulse = Math.max(0, u.pulse - safeDt * 2.5);
            }

            // Estimate smoothed multiplication factor k & history chart
            kTimer += safeDt;
            if (kTimer >= 0.45) {
              const rawK = genConsumed > 0 ? genSpawned / genConsumed : (neutrons.length > 0 ? 1.0 : 0);
              kSmooth = kSmooth * 0.58 + clamp(rawK, 0, 3.2) * 0.42;
              genSpawned = 0;
              genConsumed = 0;
              kTimer = 0;
            }

            histTimer += safeDt;
            if (histTimer >= 0.18) {
              history.push({ n: neutrons.length, f: fissions });
              if (history.length > 68) history.shift();
              histTimer = 0;
            }
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            const leftW = Math.round(w * 0.69);
            const rightX = leftW + 10;
            const rightW = w - rightX - 18;
            const panelH = h - 36;

            drawBoxPanel(ctx, 18, 18, leftW - 24, panelH, 'LÒ PHẢN ỨNG PHÂN HẠCH ²³⁵U');
            drawBoxPanel(ctx, rightX, 18, rightW, panelH, 'HỆ SỐ NHÂN k & CÔNG SUẤT');

            // Core area inside left panel
            const cx = 32, cy = 54, cw = leftW - 52, ch = panelH - 54;
            coreRect = { x: cx, y: cy, w: cw, h: ch };
            const mapX = nx => cx + nx * cw;
            const mapY = ny => cy + ny * ch;

            // Reactor vessel background with live Cherenkov glow
            const powerGlow = clamp((neutrons.length * 0.025) + (waves.length * 0.12), 0, 0.85);
            ctx.save();
            const bgGrad = ctx.createRadialGradient(
              cx + cw * 0.52, cy + ch * 0.5, 18,
              cx + cw * 0.52, cy + ch * 0.5, Math.max(cw, ch) * 0.7
            );
            if (useModerator) {
              bgGrad.addColorStop(0, `rgba(14,165,233,${(0.14 + powerGlow * 0.24).toFixed(3)})`);
              bgGrad.addColorStop(0.6, light ? 'rgba(224,242,254,0.45)' : 'rgba(12,74,110,0.28)');
              bgGrad.addColorStop(1, light ? 'rgba(241,245,249,0.72)' : 'rgba(15,23,42,0.85)');
            } else {
              bgGrad.addColorStop(0, light ? `rgba(251,191,36,${(0.06 + powerGlow * 0.18).toFixed(3)})` : `rgba(245,158,11,${(0.06 + powerGlow * 0.20).toFixed(3)})`);
              bgGrad.addColorStop(1, light ? 'rgba(241,245,249,0.75)' : 'rgba(15,23,42,0.92)');
            }
            ctx.fillStyle = bgGrad;
            ctx.strokeStyle = useModerator ? (light ? 'rgba(2,132,199,0.45)' : 'rgba(56,189,248,0.42)') : col.grid;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(cx, cy, cw, ch, 12);
            ctx.fill();
            ctx.stroke();

            // Subtle moderator horizontal wave shimmer
            if (useModerator) {
              ctx.strokeStyle = light ? 'rgba(2,132,199,0.10)' : 'rgba(56,189,248,0.12)';
              ctx.lineWidth = 1.2;
              for (let wy = cy + 28; wy < cy + ch - 18; wy += 32) {
                ctx.beginPath();
                for (let wx = cx + 10; wx < cx + cw - 10; wx += 14) {
                  const dy = Math.sin(wx * 0.03 + simTime * 1.8 + wy) * 3;
                  wx === cx + 10 ? ctx.moveTo(wx, wy + dy) : ctx.lineTo(wx, wy + dy);
                }
                ctx.stroke();
              }
            }
            ctx.restore();

            // Neutron emitter nozzle on the left wall
            const emY = mapY(0.5);
            ctx.save();
            ctx.fillStyle = light ? '#475569' : '#64748b';
            ctx.beginPath();
            ctx.roundRect(cx - 2, emY - 12, 16, 24, 4);
            ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(cx + 12, emY - 5, 4, 10);
            ctx.restore();

            // Control rod bank (3 metallic cadmium/boron rods)
            const rodH = rod * ch;
            for (const rxNorm of ROD_XS) {
              const rx = mapX(rxNorm);
              // Faint dashed guide track
              ctx.save();
              ctx.strokeStyle = light ? 'rgba(100,116,139,0.22)' : 'rgba(148,163,184,0.20)';
              ctx.setLineDash([4, 5]);
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(rx, cy + 2);
              ctx.lineTo(rx, cy + ch - 2);
              ctx.stroke();
              ctx.setLineDash([]);

              if (rodH > 3) {
                const rg = ctx.createLinearGradient(rx - 7, 0, rx + 7, 0);
                rg.addColorStop(0, '#334155');
                rg.addColorStop(0.4, '#64748b');
                rg.addColorStop(1, '#1e293b');
                ctx.fillStyle = rg;
                ctx.beginPath();
                ctx.roundRect(rx - 7, cy, 14, rodH, [0, 0, 5, 5]);
                ctx.fill();
                // Cadmium tip accent
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(rx - 7, cy + Math.max(0, rodH - 6), 14, Math.min(6, rodH));
                // Subtle diagonal hatch
                ctx.strokeStyle = 'rgba(255,255,255,0.12)';
                ctx.lineWidth = 1;
                for (let yy = cy + 10; yy < cy + rodH - 8; yy += 14) {
                  ctx.beginPath(); ctx.moveTo(rx - 5, yy); ctx.lineTo(rx + 5, yy - 5); ctx.stroke();
                }
              }
              ctx.restore();
            }

            // Label on middle control rod
            drawLabel(ctx, __t('s.10aa37be'), mapX(ROD_XS[1]), Math.max(cy + 14, cy + rodH + 12), col.dim, true, 'center');

            // Rod absorption flashes
            for (const rf of rodFlashes) {
              ctx.save();
              const r = (1 - rf.life) * 20 + 6;
              ctx.globalAlpha = rf.life;
              ctx.fillStyle = '#fb923c';
              ctx.beginPath();
              ctx.arc(mapX(rf.x), mapY(rf.y), r * 0.55, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(mapX(rf.x), mapY(rf.y), r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // Expanding fission shockwaves
            for (const wv of waves) {
              const t = 1 - wv.r / wv.maxR;
              ctx.save();
              ctx.globalAlpha = clamp(t, 0, 1);
              ctx.strokeStyle = wv.color;
              ctx.lineWidth = wv.lw * (0.4 + 0.6 * t);
              ctx.beginPath();
              ctx.arc(mapX(wv.x), mapY(wv.y), wv.r * Math.min(cw, ch), 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // Energy / gamma sparks
            for (const sp of sparks) {
              ctx.save();
              ctx.globalAlpha = clamp(sp.life / sp.maxLife, 0, 1);
              ctx.fillStyle = sp.color;
              ctx.beginPath();
              ctx.arc(mapX(sp.x), mapY(sp.y), 2.3, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            // Nuclei (U-235 glowing emerald, U-238 muted slate)
            for (const u of nuclei) {
              if (!u.alive) continue;
              const ux = mapX(u.x), uy = mapY(u.y);
              const breath = 1 + Math.sin(simTime * 2.4 + u.phase) * 0.04;
              const radPx = (u.type === 'U235' ? 13.5 : 12.0) * breath;

              ctx.save();
              if (u.type === 'U235') {
                // Soft fissile halo
                ctx.fillStyle = 'rgba(16,185,129,0.18)';
                ctx.beginPath(); ctx.arc(ux, uy, radPx + 4.5, 0, Math.PI * 2); ctx.fill();
                const ng = ctx.createRadialGradient(ux - 4, uy - 4, 2, ux, uy, radPx);
                ng.addColorStop(0, '#a7f3d0');
                ng.addColorStop(0.45, '#10b981');
                ng.addColorStop(1, '#047857');
                ctx.fillStyle = ng;
                ctx.beginPath(); ctx.arc(ux, uy, radPx, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#052e16';
                ctx.font = 'bold 8.5px "Be Vietnam Pro", system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('235', ux, uy + 0.5);
              } else {
                const ng = ctx.createRadialGradient(ux - 3, uy - 3, 2, ux, uy, radPx);
                ng.addColorStop(0, light ? '#cbd5e1' : '#94a3b8');
                ng.addColorStop(0.6, light ? '#64748b' : '#475569');
                ng.addColorStop(1, light ? '#334155' : '#1e293b');
                ctx.fillStyle = ng;
                ctx.beginPath(); ctx.arc(ux, uy, radPx, 0, Math.PI * 2); ctx.fill();
                if (u.pulse > 0) {
                  ctx.strokeStyle = `rgba(251,146,60,${u.pulse.toFixed(2)})`;
                  ctx.lineWidth = 2.4;
                  ctx.beginPath(); ctx.arc(ux, uy, radPx + 3, 0, Math.PI * 2); ctx.stroke();
                }
                ctx.fillStyle = '#e2e8f0';
                ctx.font = 'bold 8px "Be Vietnam Pro", system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('238', ux, uy + 0.5);
              }
              ctx.restore();
            }

            // Daughter nuclei (Ba-141 & Kr-92) with fading trails
            for (const fg of fragments) {
              const alpha = clamp(fg.life / fg.maxLife, 0, 1);
              ctx.save();
              ctx.globalAlpha = alpha * 0.55;
              if (fg.trail.length > 1) {
                ctx.strokeStyle = fg.colorA;
                ctx.lineWidth = 3.2;
                ctx.lineCap = 'round';
                ctx.beginPath();
                fg.trail.forEach((pt, idx) => idx === 0 ? ctx.moveTo(mapX(pt.x), mapY(pt.y)) : ctx.lineTo(mapX(pt.x), mapY(pt.y)));
                ctx.stroke();
              }
              ctx.globalAlpha = alpha;
              const fx = mapX(fg.x), fy = mapY(fg.y);
              const fgrad = ctx.createRadialGradient(fx - 2.5, fy - 2.5, 1, fx, fy, fg.r);
              fgrad.addColorStop(0, '#fef9c3');
              fgrad.addColorStop(0.45, fg.colorA);
              fgrad.addColorStop(1, fg.colorB);
              ctx.fillStyle = fgrad;
              ctx.beginPath(); ctx.arc(fx, fy, fg.r, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fff';
              ctx.font = 'bold 7.5px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(fg.label, fx, fy + 0.5);
              ctx.restore();
            }

            // Neutrons (fast = red/orange, thermal = bright cyan/sky) with glowing trails
            for (const n of neutrons) {
              const nx = mapX(n.x), ny = mapY(n.y);
              const nCol = n.thermal ? '#38bdf8' : '#fb7185';
              const nCore = n.thermal ? '#e0f2fe' : '#ffe4e6';
              ctx.save();
              if (n.trail.length > 1) {
                ctx.strokeStyle = nCol;
                ctx.globalAlpha = 0.38;
                ctx.lineWidth = n.thermal ? 2.4 : 2.0;
                ctx.lineCap = 'round';
                ctx.beginPath();
                n.trail.forEach((pt, idx) => idx === 0 ? ctx.moveTo(mapX(pt.x), mapY(pt.y)) : ctx.lineTo(mapX(pt.x), mapY(pt.y)));
                ctx.stroke();
              }
              ctx.globalAlpha = 0.28;
              ctx.fillStyle = nCol;
              ctx.beginPath(); ctx.arc(nx, ny, 8.2, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = 1;
              ctx.fillStyle = nCol;
              ctx.beginPath(); ctx.arc(nx, ny, 4.4, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = nCore;
              ctx.beginPath(); ctx.arc(nx - 1.2, ny - 1.2, 1.8, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }

            // Compact inline legend along bottom of core
            const ly = cy + ch - 12;
            const legendItems = [
              { c: '#10b981', t: '²³⁵U' },
              { c: '#64748b', t: '²³⁸U' },
              { c: '#38bdf8', t: 'n nhiệt' },
              { c: '#fb7185', t: 'n nhanh' },
              { c: '#fb923c', t: 'Ba / Kr' }
            ];
            let lx = cx + 14;
            ctx.save();
            ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.textBaseline = 'middle';
            for (const it of legendItems) {
              ctx.fillStyle = it.c;
              ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = light ? '#334155' : '#cbd5e1';
              ctx.textAlign = 'left';
              ctx.fillText(it.t, lx + 8, ly + 0.5);
              lx += ctx.measureText(it.t).width + 24;
            }
            ctx.restore();

            // --- RIGHT PANEL: k-FACTOR GAUGE, SPARKLINE & STATS ---
            const rx = rightX + 16, rw = rightW - 32;
            let ry = 56;

            // 1. Multiplication factor k gauge
            const kStatus = kSmooth < 0.85 ? 'Dưới tới hạn' : (kSmooth <= 1.18 ? 'Tới hạn (ổn định)' : 'Vượt tới hạn!');
            const kCol = kSmooth < 0.85 ? '#0284c7' : (kSmooth <= 1.18 ? '#10b981' : '#ef4444');
            drawLabel(ctx, `Hệ số nhân neutron k ≈ ${fmt(kSmooth, 2)}`, rx, ry, col.text, true, 'left');
            ry += 18;
            drawLabel(ctx, kStatus, rx, ry, kCol, true, 'left');
            ry += 16;

            const barH = 18;
            const kFrac = clamp(kSmooth / 2.2, 0, 1);
            ctx.save();
            const kg = ctx.createLinearGradient(rx, 0, rx + rw, 0);
            kg.addColorStop(0, '#0284c7');
            kg.addColorStop(0.45, '#10b981');
            kg.addColorStop(0.62, '#f59e0b');
            kg.addColorStop(1, '#ef4444');
            ctx.fillStyle = light ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.16)';
            ctx.beginPath(); ctx.roundRect(rx, ry, rw, barH, 8); ctx.fill();
            ctx.fillStyle = kg;
            ctx.beginPath(); ctx.roundRect(rx, ry, Math.max(8, kFrac * rw), barH, 8); ctx.fill();
            // k = 1 marker
            const xOne = rx + (1.0 / 2.2) * rw;
            ctx.strokeStyle = light ? '#0f172a' : '#fff';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(xOne, ry - 3); ctx.lineTo(xOne, ry + barH + 3); ctx.stroke();
            ctx.restore();
            ry += barH + 14;
            drawLabel(ctx, '0', rx, ry, col.dim, false, 'left');
            drawLabel(ctx, 'k=1', xOne, ry, col.text, false, 'center');
            drawLabel(ctx, '2.2+', rx + rw, ry, col.dim, false, 'right');

            // 2. Live sparkline: active neutrons n(t)
            ry += 26;
            drawLabel(ctx, 'Số neutron hoạt động n(t)', rx, ry, col.text, true, 'left');
            ry += 14;
            const plotH = Math.min(126, Math.max(82, panelH * 0.30));
            ctx.save();
            ctx.fillStyle = light ? 'rgba(241,245,249,0.75)' : 'rgba(15,23,42,0.55)';
            ctx.strokeStyle = col.grid;
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.roundRect(rx, ry, rw, plotH, 8); ctx.fill(); ctx.stroke();

            if (history.length > 1) {
              const maxN = Math.max(10, ...history.map(p => p.n));
              // Area fill
              ctx.beginPath();
              history.forEach((pt, idx) => {
                const px = rx + (idx / (history.length - 1)) * rw;
                const py = ry + plotH - 8 - (pt.n / maxN) * (plotH - 18);
                idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              });
              ctx.lineTo(rx + rw, ry + plotH - 4);
              ctx.lineTo(rx, ry + plotH - 4);
              ctx.closePath();
              ctx.fillStyle = 'rgba(56,189,248,0.18)';
              ctx.fill();

              // Stroke line
              ctx.beginPath();
              history.forEach((pt, idx) => {
                const px = rx + (idx / (history.length - 1)) * rw;
                const py = ry + plotH - 8 - (pt.n / maxN) * (plotH - 18);
                idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              });
              ctx.strokeStyle = light ? '#0284c7' : '#38bdf8';
              ctx.lineWidth = 2.2;
              ctx.stroke();
            }
            ctx.restore();
            ry += plotH + 20;

            // 3. Summary metrics box
            const remU = totalU235 - fissions;
            const totalMeV = fissions * 200;
            const rowsInfo = [
              ['²³⁵U còn lại', `${remU} / ${totalU235}`, '#10b981'],
              ['Hấp thụ (thanh/²³⁸U)', `${absorbed}`, '#f59e0b'],
              ['Thoát khỏi lò', `${escaped}`, col.dim],
              ['Năng lượng tỏa ra', `${totalMeV} MeV`, col.amber]
            ];
            for (const [lb, vl, cc] of rowsInfo) {
              drawLabel(ctx, lb, rx, ry, col.dim, false, 'left');
              drawLabel(ctx, vl, rx + rw, ry, cc, true, 'right');
              ry += 22;
            }

            api.setReadout('fiss', `${fissions} / ${totalU235}`);
            api.setReadout('n', `${neutrons.length}`, col.cyan);
            api.setReadout('E', `${totalMeV} MeV`, col.amber);
            api.setReadout('k_eff', `${fmt(kSmooth, 2)} (${kStatus})`, kCol);
            api.setStatus(`Phân hạch: ${fissions}/${totalU235} • Năng lượng: ${totalMeV} MeV • Bấm vào lò để bắn neutron`);
          }
        };
      }
    }

    ,
    {
      id: 'thermo_scales', grade: '12', topic: __t('s.b0303c2f'),
      title: 'Các thang nhiệt độ & Thang tùy chỉnh (°X)',
      hint: 'Kéo thẳng lên/xuống trên ống nhiệt kế hoặc chỉnh thanh trượt. Tùy chỉnh 2 điểm mốc nước đóng băng / nước sôi để tạo thang nhiệt độ riêng (°X).',
      formulas: [
        'T(\\text{K}) = t(^{\\circ}\\text{C}) + 273{,}15',
        't(^{\\circ}\\text{F}) = 1{,}8\\,t(^{\\circ}\\text{C}) + 32',
        'T(^{\\circ}\\text{R}) = T(\\text{K})\\cdot 1{,}8 \\quad | \\quad t(^{\\circ}\\text{R\\acute{e}}) = 0{,}8\\,t(^{\\circ}\\text{C})',
        't_X = X_0 + \\frac{X_{100} - X_0}{100}\\,t(^{\\circ}\\text{C})'
      ],
      guide: __t('s.2a321ed1'),
      create(api) {
        let tC = 25, dragT = false;
        let showCustom = true;
        let x0 = 0, x100 = 120;
        let customSym = '°X';

        const sT = api.addSlider({ label: 'Nhiệt độ chuẩn (t)', min: -273, max: 150, step: 1, value: tC, unit: '°C', decimals: 0, onChange: v => tC = v });
        api.addButtons([
          { label: '0 K (−273°C)', onClick: () => { tC = -273; sT.set(-273); } },
          { label: 'Đóng băng (0°C)', onClick: () => { tC = 0; sT.set(0); } },
          { label: 'Phòng (25°C)', onClick: () => { tC = 25; sT.set(25); } },
          { label: 'Cơ thể (37°C)', onClick: () => { tC = 37; sT.set(37); } },
          { label: 'Sôi (100°C)', onClick: () => { tC = 100; sT.set(100); } }
        ]);
        api.addToggle({ label: 'Hiện thang tùy chỉnh (°X)', checked: showCustom, onChange: v => showCustom = v });
        const sX0 = api.addSlider({ label: 'Mốc đóng băng nước (X₀)', min: -100, max: 200, step: 1, value: x0, unit: '', decimals: 0, onChange: v => { x0 = v; customSym = '°X'; } });
        const sX100 = api.addSlider({ label: 'Mốc sôi nước (X₁₀₀)', min: -50, max: 500, step: 1, value: x100, unit: '', decimals: 0, onChange: v => { x100 = v === x0 ? v + 1 : v; customSym = '°X'; } });
        api.addButtons([
          { label: 'Delisle (°De)', onClick: () => { showCustom = true; x0 = 150; x100 = 0; customSym = '°De'; sX0.set(150); sX100.set(0); } },
          { label: 'Newton (°N)', onClick: () => { showCustom = true; x0 = 0; x100 = 33; customSym = '°N'; sX0.set(0); sX100.set(33); } },
          { label: 'Rømer (°Rø)', onClick: () => { showCustom = true; x0 = 7.5; x100 = 60; customSym = '°Rø'; sX0.set(7.5); sX100.set(60); } }
        ]);

        api.addReadout('c', 'Celsius (°C)');
        api.addReadout('k', 'Kelvin (K)');
        api.addReadout('f', 'Fahrenheit (°F)');
        api.addReadout('r', 'Rankine (°R)');
        api.addReadout('re', 'Réaumur (°Ré)');
        api.addReadout('x', 'Tùy chỉnh (°X)');

        const toCustom = c => x0 + ((x100 - x0) / 100) * c;

        return {
          reset() {
            tC = 25; sT.set(25);
            showCustom = true; x0 = 0; x100 = 120; customSym = '°X';
            sX0.set(0); sX100.set(120);
          },
          update() {},
          onPointerDown(x, y, w, h) {
            dragT = true;
            const topY = 78, botY = h - 78;
            tC = Math.round(clamp((botY - y) / (botY - topY), 0, 1) * 423 - 273);
            sT.set(tC);
          },
          onPointerMove(x, y, w, h) {
            if (!dragT) return;
            const topY = 78, botY = h - 78;
            tC = Math.round(clamp((botY - y) / (botY - topY), 0, 1) * 423 - 273);
            sT.set(tC);
          },
          onPointerUp() { dragT = false; },
          draw(ctx, w, h) {
            const col = C();
            const TK = tC + 273.15;
            const tF = tC * 1.8 + 32;
            const TR = TK * 1.8;
            const tRe = tC * 0.8;
            const tX = toCustom(tC);
            const frac = clamp((tC + 273) / 423, 0, 1);

            drawBoxPanel(ctx, 18, 18, w - 36, h - 36, 'So sánh các thang nhiệt độ & Thang tùy chỉnh');
            const topY = 78, botY = h - 78, tH = botY - topY;
            const colCol = tC < 0 ? col.cyan : tC >= 100 ? col.coral : col.amber;

            // Background reference lines: 0°C (freezing) & 100°C (boiling)
            const yOfC = c => botY - clamp((c + 273) / 423, 0, 1) * tH;
            const refLines = [
              { c: -273, lbl: 'Độ không tuyệt đối (0 K = −273,15 °C)', color: col.accent },
              { c: 0, lbl: 'Đóng băng (0 °C = 273,15 K)', color: col.cyan },
              { c: 37, lbl: 'Cơ thể người (37 °C ≈ 310,15 K)', color: col.amber },
              { c: 100, lbl: 'Nước sôi (100 °C = 373,15 K)', color: col.coral }
            ];
            refLines.forEach(rf => {
              const ry = yOfC(rf.c);
              ctx.save();
              ctx.strokeStyle = rf.color;
              ctx.globalAlpha = 0.28;
              ctx.setLineDash([5, 5]);
              ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(32, ry); ctx.lineTo(w - 32, ry); ctx.stroke();
              ctx.setLineDash([]);
              ctx.globalAlpha = 0.72;
              ctx.font = '600 10px system-ui, sans-serif';
              ctx.fillStyle = rf.color;
              ctx.textAlign = 'left';
              ctx.fillText(rf.lbl, 34, ry - 5);
              ctx.restore();
            });

            const scales = [
              { name: 'Celsius', unit: '°C', val: tC, dec: 1, lo: -273, hi: 150, accent: col.cyan },
              { name: 'Kelvin', unit: 'K', val: TK, dec: 1, lo: 0, hi: 423, accent: col.accent },
              { name: 'Fahrenheit', unit: '°F', val: tF, dec: 1, lo: -459.4, hi: 302, accent: col.amber },
              { name: 'Rankine', unit: '°R', val: TR, dec: 1, lo: 0, hi: 761.4, accent: col.purple || '#a78bfa' },
              { name: 'Réaumur', unit: '°Ré', val: tRe, dec: 1, lo: -218.4, hi: 120, accent: col.emerald || '#10b981' }
            ];
            if (showCustom) {
              scales.push({
                name: customSym === '°X' ? 'Tùy chỉnh' : customSym.replace('°', ''),
                unit: customSym,
                val: tX,
                dec: 1,
                lo: toCustom(-273),
                hi: toCustom(150),
                accent: col.coral
              });
            }

            const n = scales.length;
            const leftPad = 68, rightPad = 56;
            const usableW = Math.max(220, w - leftPad - rightPad);
            const stepX = n > 1 ? usableW / (n - 1) : 0;
            const xs = scales.map((_, i) => leftPad + i * stepX);
            const tubeW = clamp(usableW / (n * 3.4), 16, 26);

            // Sync bridge dashed line across all thermometers
            const curY = botY - frac * tH;
            ctx.save();
            ctx.strokeStyle = colCol;
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(xs[0] + tubeW / 2, curY);
            ctx.lineTo(xs[n - 1] - tubeW / 2, curY);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            scales.forEach((sc, i) => {
              const tx = xs[i];
              // Outer glass tube
              drawRoundRect(ctx, tx - tubeW / 2, topY, tubeW, tH, tubeW / 2);
              ctx.fillStyle = col.light ? '#e2e8f0' : '#1e293b';
              ctx.fill();
              ctx.strokeStyle = sc.unit === customSym && showCustom ? sc.accent : col.axis;
              ctx.lineWidth = sc.unit === customSym && showCustom ? 2.2 : 1.6;
              ctx.stroke();

              // Liquid fill
              const innerW = Math.max(8, tubeW - 8);
              const fillH = frac * (tH - 10);
              drawRoundRect(ctx, tx - innerW / 2, botY - fillH - 5, innerW, fillH + 5, innerW / 2);
              ctx.fillStyle = colCol;
              ctx.fill();

              // Bulb
              const bulbR = tubeW * 0.72;
              ctx.fillStyle = colCol;
              ctx.beginPath();
              ctx.arc(tx, botY + 8, bulbR, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = col.light ? '#ffffff' : '#0f172a';
              ctx.lineWidth = 1.4;
              ctx.stroke();

              // Top value + scale name
              drawLabel(ctx, `${fmt(sc.val, sc.dec)} ${sc.unit}`, tx, topY - 24, colCol, true, 'center');
              ctx.font = '700 10.5px system-ui, sans-serif';
              ctx.fillStyle = sc.accent;
              ctx.textAlign = 'center';
              ctx.fillText(sc.name, tx, botY + bulbR + 24);

              // Ticks (0%, 25%, 50%, 75%, 100% of tube)
              for (let k = 0; k <= 4; k++) {
                const yy = botY - (k / 4) * tH;
                const vTick = lerp(sc.lo, sc.hi, k / 4);
                ctx.strokeStyle = col.dim;
                ctx.globalAlpha = 0.55;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(tx + tubeW / 2 + 2, yy);
                ctx.lineTo(tx + tubeW / 2 + 7, yy);
                ctx.stroke();
                ctx.globalAlpha = 1;
                ctx.font = '9.5px monospace';
                ctx.fillStyle = col.dim;
                ctx.textAlign = 'left';
                ctx.fillText(`${Math.round(vTick)}`, tx + tubeW / 2 + 9, yy + 3);
              }
            });

            api.setReadout('c', `${fmt(tC, 1)} °C`, colCol);
            api.setReadout('k', `${fmt(TK, 2)} K`, col.accent);
            api.setReadout('f', `${fmt(tF, 1)} °F`, col.amber);
            api.setReadout('r', `${fmt(TR, 1)} °R`, col.purple || '#a78bfa');
            api.setReadout('re', `${fmt(tRe, 1)} °Ré`, col.emerald || '#10b981');
            api.setReadout('x', showCustom ? `${fmt(tX, 1)} ${customSym}` : '—', col.coral);

            const statusCustom = showCustom
              ? ` · ${customSym}: ${fmt(tX, 1)} (0°C=${x0}, 100°C=${x100})`
              : '';
            api.setStatus(`${fmt(tC, 1)} °C = ${fmt(TK, 2)} K = ${fmt(tF, 1)} °F = ${fmt(TR, 1)} °R = ${fmt(tRe, 1)} °Ré${statusCustom}`);
          }
        };
      }
    },
    {
      id: 'lorentz_wire', grade: '12', topic: __t('s.d348c627'),
      title: 'Lực từ lên dây dẫn mang dòng điện',
      hint: 'Kéo dây dẫn hoặc chỉnh góc α = (I, B), cảm ứng từ B, cường độ dòng I và chiều dài ℓ. Dùng quy tắc bàn tay trái xác định chiều lực từ F.',
      formulas: ['F = B · I · ℓ · sinα', 'F<sub>max</sub> = B·I·ℓ khi α = 90° (I ⊥ B)', 'F = 0 khi α = 0° hoặc 180° (I ∥ B)'],
      guide: 'Dây dẫn mang dòng điện <b>I</b> đặt trong từ trường đều <b>B</b> chịu lực từ <b>F = B·I·ℓ·sinα</b>. Với <b>B</b> hướng sang phải và <b>I</b> hợp góc 0° &lt; α &lt; 180° ngược chiều kim đồng hồ, theo <b>quy tắc bàn tay trái</b> lực từ <b>F</b> hướng <b>vuông góc vào trong mặt phẳng hình vẽ (⊗)</b>.',
      create(api) {
        let B = 0.4, I = 5, L = 0.3, alpha = 90, dragWire = false;
        api.addSlider({ label: __t('s.5a14a75e'), min: 0.1, max: 1.0, step: 0.05, value: B, unit: 'T', onChange: v => B = v });
        api.addSlider({ label: __t('s.7cb38bca'), min: 0, max: 10, step: 0.5, value: I, unit: 'A', onChange: v => I = v });
        api.addSlider({ label: __t('s.5a907033'), min: 0.1, max: 0.8, step: 0.05, value: L, unit: 'm', onChange: v => L = v });
        const sA = api.addSlider({ label: __t('s.605907f2'), min: 0, max: 180, step: 5, value: alpha, unit: '°', decimals: 0, onChange: v => alpha = v });
        api.addButtons([
          { label: '0° (F = 0)', onClick: () => { alpha = 0; sA.set(0); } },
          { label: '90° (Fmax)', primary: true, onClick: () => { alpha = 90; sA.set(90); } },
          { label: '180° (F = 0)', onClick: () => { alpha = 180; sA.set(180); } }
        ]);
        api.addReadout('F', 'Lực từ F');
        api.addReadout('Fmax', 'F cực đại');
        api.addReadout('dir', 'Chiều lực từ');
        return {
          reset() { B = 0.4; I = 5; L = 0.3; alpha = 90; sA.set(90); },
          update() {},
          onPointerDown(x, y, w) { if (x < w * 0.52) dragWire = true; },
          onPointerMove(x, y, w, h) {
            if (!dragWire) return;
            const leftW = w * 0.52, cx = 18 + (leftW - 24) / 2, cy = h / 2;
            let deg = rad2deg(Math.atan2(cy - y, x - cx));
            if (deg < 0) deg += 180;
            alpha = Math.round(clamp(deg, 0, 180));
            sA.set(alpha);
          },
          onPointerUp() { dragWire = false; },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            const FmaxVal = B * I * L;
            const F = FmaxVal * Math.sin(deg2rad(alpha));
            const leftW = w * 0.52;
            drawBoxPanel(ctx, 18, 18, leftW - 24, h - 36, 'DÂY DẪN TRONG TỪ TRƯỜNG ĐỀU B');
            const cx = 18 + (leftW - 24) / 2, cy = h * 0.50;

            // Uniform horizontal B field lines (pointing right +x)
            ctx.save();
            ctx.globalAlpha = 0.46;
            const fHalfW = Math.min(130, (leftW - 60) * 0.48);
            for (let oy = -76; oy <= 76; oy += 38) {
              drawArrow(ctx, cx - fHalfW, cy + oy, cx + fHalfW, cy + oy, col.cyan, 1.5, 6);
            }
            ctx.restore();
            drawLabel(ctx, 'B (từ trường đều)', cx + fHalfW - 4, cy - 92, col.cyan, false, 'right');

            // Angle arc α = (I, B) from +x axis counterclockwise to wire direction
            const rad = deg2rad(alpha);
            if (alpha > 2 && alpha < 178) {
              ctx.save();
              ctx.strokeStyle = col.amber; ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(cx, cy, 38, 0, -rad, true);
              ctx.stroke();
              const midA = rad * 0.5;
              drawLabel(ctx, `α = ${alpha}°`, cx + Math.cos(midA) * 56, cy - Math.sin(midA) * 52, col.amber, false, 'center');
              ctx.restore();
            } else {
              drawLabel(ctx, `α = ${alpha}°`, cx + 48, cy - 16, col.amber, false, 'left');
            }

            // Wire tilted at angle α (with metallic highlight)
            const wl = 94 + L * 76;
            const wx1 = cx - Math.cos(rad) * wl / 2, wy1 = cy + Math.sin(rad) * wl / 2;
            const wx2 = cx + Math.cos(rad) * wl / 2, wy2 = cy - Math.sin(rad) * wl / 2;
            ctx.save();
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(wx1, wy1); ctx.lineTo(wx2, wy2); ctx.stroke();
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(wx1, wy1); ctx.lineTo(wx2, wy2); ctx.stroke();
            ctx.restore();

            // Current direction arrow I along wire
            drawArrow(ctx, cx + Math.cos(rad) * 14, cy - Math.sin(rad) * 14, cx + Math.cos(rad) * (wl * 0.44), cy - Math.sin(rad) * (wl * 0.44), '#fef08a', 2.6, 7.5);
            drawLabel(ctx, 'I', wx2 + Math.cos(rad) * 14, wy2 - Math.sin(rad) * 14, light ? '#b45309' : '#fde047', false, 'center');

            // Force vector indicator: by left-hand rule (I × B), for 0 < α < 180°, F points INTO the screen (⊗)!
            const fR = clamp(F * 32, 0, 28);
            if (F > 0.005) {
              ctx.save();
              ctx.fillStyle = light ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)';
              ctx.beginPath(); ctx.arc(cx, cy, Math.max(11, fR), 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = col.coral; ctx.lineWidth = 2.6;
              ctx.stroke();
              // Draw ⊗ cross inside circle (vector pointing INTO plane)
              const cr = Math.max(11, fR) * 0.62;
              ctx.beginPath();
              ctx.moveTo(cx - cr, cy - cr); ctx.lineTo(cx + cr, cy + cr);
              ctx.moveTo(cx + cr, cy - cr); ctx.lineTo(cx - cr, cy + cr);
              ctx.stroke();
              ctx.restore();

              // Clean pill badge cleanly BELOW the wire center, zero overlap
              const fText = `F = ${fmt(F, 3)} N (⊗ vào trong)`;
              ctx.save();
              ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
              const btw = ctx.measureText(fText).width + 14;
              const bx = cx - btw / 2, by = cy + 108;
              ctx.fillStyle = light ? 'rgba(254,242,242,0.96)' : 'rgba(127,29,29,0.35)';
              drawRoundRect(ctx, bx, by - 11, btw, 22, 11); ctx.fill();
              ctx.strokeStyle = col.coral; ctx.lineWidth = 1.2; ctx.stroke();
              ctx.fillStyle = col.coral; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(fText, cx, by);
              ctx.restore();
            } else {
              drawLabel(ctx, 'F = 0 (dây song song với B)', cx, cy + 108, col.dim, false, 'center');
            }
            ctx.save();
            ctx.font = '600 10.5px "Be Vietnam Pro", system-ui, sans-serif';
            const lhPart1 = __t('sim.lorentz.rule_prefix');
            const lhPart2 = __t('sim.lorentz.rule_into');
            const w1 = ctx.measureText(lhPart1).width;
            const w2 = ctx.measureText(lhPart2).width;
            const totalW = w1 + 18 + 14 + 6 + w2;
            const sx = cx - totalW / 2;
            ctx.fillStyle = col.dim;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(lhPart1, sx, h - 38);
            if (window.DrawKit) {
              DrawKit.arrow(ctx, sx + w1 + 4, h - 38, sx + w1 + 16, h - 38, { color: col.dim, lineWidth: 1.3, headSize: 4.5 });
              DrawKit.icon(ctx, 'crossInCircle', sx + w1 + 26, h - 38, 12, col.dim);
            }
            ctx.fillText(lhPart2, sx + w1 + 36, h - 38);
            ctx.restore();

            // --- RIGHT PANEL: F(α) GRAPH WITH TICKS & Fmax ---
            const gx = leftW + 8, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, 'ĐỒ THỊ LỰC TỪ F(α)');
            const ox = gx + 54, oy = h - 58, pw = gw - 74, ph = h - 116;
            const yMax = Math.max(0.5, FmaxVal * 1.18);
            const mx = a => ox + (a / 180) * (pw - 12);
            const my = f => oy - (f / yMax) * (ph - 12);
            drawAxes(ctx, ox, oy, pw, ph, 'α (°)', 'F (N)');

            // x-axis ticks: 0°, 90°, 180°
            ctx.save();
            ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillStyle = col.dim; ctx.textAlign = 'center';
            for (const angTick of [0, 90, 180]) {
              const tx = mx(angTick);
              ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
              if (angTick > 0) {
                ctx.beginPath(); ctx.moveTo(tx, oy); ctx.lineTo(tx, oy - ph + 10); ctx.stroke();
              }
              ctx.fillText(`${angTick}°`, tx, oy + 16);
            }
            // Horizontal dashed guide at Fmax
            if (FmaxVal > 0.01) {
              const fyMax = my(FmaxVal);
              ctx.strokeStyle = col.accent; ctx.globalAlpha = 0.45; ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(ox, fyMax); ctx.lineTo(ox + pw - 10, fyMax); ctx.stroke();
              ctx.setLineDash([]); ctx.globalAlpha = 1;
              ctx.fillStyle = col.accent; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
              ctx.fillText(`${fmt(FmaxVal, 2)}`, ox - 6, fyMax);
            }
            ctx.restore();

            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6; ctx.beginPath();
            for (let a = 0; a <= 180; a += 2) {
              const ff = FmaxVal * Math.sin(deg2rad(a));
              a === 0 ? ctx.moveTo(mx(a), my(ff)) : ctx.lineTo(mx(a), my(ff));
            }
            ctx.stroke();
            ctx.fillStyle = col.coral; ctx.beginPath(); ctx.arc(mx(alpha), my(F), 6, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = col.bg; ctx.lineWidth = 1.6; ctx.stroke();

            const dirText = F > 0.005 ? 'Vào trong (⊗)' : 'Không có lực';
            api.setReadout('F', `${fmt(F, 3)} N`, col.coral);
            api.setReadout('Fmax', `${fmt(FmaxVal, 3)} N`, col.accent);
            api.setReadout('dir', dirText, F > 0.005 ? col.coral : col.dim);
            api.setStatus(`F = B·I·ℓ·sin(${alpha}°) = ${fmt(F, 3)} N • Chiều: ${dirText}`);
          }
        };
      }
    },
    {
      id: 'transformer', grade: '12', topic: __t('s.d348c627'),
      title: 'Máy biến áp lý tưởng (Tăng áp / Hạ áp)',
      hint: 'Chỉnh điện áp sơ cấp U₁, số vòng dây N₁, N₂ và điện trở tải R. Quan sát từ thông xoay chiều dao động trong lõi thép và dòng điện xoay chiều ở hai cuộn.',
      formulas: ['U₂ / U₁ = N₂ / N₁ = I₁ / I₂', 'P₁ = P₂ = U₂² / R (lý tưởng)'],
      guide: 'Máy biến áp lý tưởng hoạt động dựa trên hiện tượng <b>cảm ứng điện từ</b> nhờ dòng điện xoay chiều tạo ra <b>từ thông Φ(t) biến thiên qua lõi thép</b>. Khi <b>N₂ &gt; N₁</b> là máy <b>tăng áp</b> (U₂ &gt; U₁, I₂ &lt; I₁); khi <b>N₂ &lt; N₁</b> là máy <b>hạ áp</b> (U₂ &lt; U₁, I₂ &gt; I₁). Công suất được bảo toàn: <b>P₁ = P₂</b>.',
      create(api) {
        let U1 = 220, N1 = 200, N2 = 100, Rload = 50, t = 0;
        api.addSlider({ label: 'Điện áp sơ cấp U₁', min: 12, max: 240, step: 4, value: U1, unit: 'V', decimals: 0, onChange: v => U1 = v });
        const sN1 = api.addSlider({ label: 'Số vòng sơ cấp N₁', min: 50, max: 400, step: 10, value: N1, decimals: 0, onChange: v => N1 = v });
        const sN2 = api.addSlider({ label: 'Số vòng thứ cấp N₂', min: 50, max: 400, step: 10, value: N2, decimals: 0, onChange: v => N2 = v });
        api.addSlider({ label: 'Điện trở tải R', min: 10, max: 200, step: 10, value: Rload, unit: 'Ω', decimals: 0, onChange: v => Rload = v });
        api.addButtons([
          { label: 'Hạ áp (2:1)', onClick: () => { N1 = 200; N2 = 100; sN1.set(200); sN2.set(100); } },
          { label: 'Tăng áp (1:2)', onClick: () => { N1 = 100; N2 = 200; sN1.set(100); sN2.set(200); } }
        ]);
        api.addReadout('U2', 'Điện áp thứ cấp U₂');
        api.addReadout('I1', 'Dòng sơ cấp I₁');
        api.addReadout('I2', 'Dòng thứ cấp I₂');
        api.addReadout('kind', 'Loại máy');
        return {
          reset() { t = 0; },
          update(dt) { t += Math.min(dt, 0.05) * 2.8; },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const U2 = U1 * (N2 / N1);
            const I2 = U2 / Rload;
            const I1 = I2 * (N2 / N1);
            const P = U2 * I2;
            const kind = N2 > N1 ? 'Tăng áp' : N2 < N1 ? 'Hạ áp' : 'Tỉ lệ 1:1';
            const kindCol = N2 > N1 ? col.coral : N2 < N1 ? col.accent : col.cyan;

            // Top summary badge
            drawLabel(ctx, `MÁY BIẾN ÁP ${kind.toUpperCase()}  •  N₂/N₁ = ${fmt(N2 / N1, 2)}  •  P₁ = P₂ = ${fmt(P, 0)} W`, w / 2, 32, kindCol, false, 'center');

            const cx = w / 2, cy = Math.max(158, h * 0.36);
            const cw = 216, ch = 152;
            const coreThick = 34;
            const halfT = coreThick / 2;
            const outerL = cx - cw / 2 - halfT, outerR = cx + cw / 2 + halfT;
            const outerT = cy - ch / 2 - halfT, outerB = cy + ch / 2 + halfT;
            const innerL = cx - cw / 2 + halfT, innerR = cx + cw / 2 - halfT;
            const innerT = cy - ch / 2 + halfT, innerB = cy + ch / 2 - halfT;
            const coreL = cx - cw / 2, coreR = cx + cw / 2;
            const coreT = cy - ch / 2, coreB = cy + ch / 2;
            const dX = 18, dY = -12; // 3D laminated depth vector

            const p1Cnt = clamp(Math.round(N1 / 28), 4, 12);
            const p2Cnt = clamp(Math.round(N2 / 28), 4, 12);
            const coilTopY = cy - 48, coilBotY = cy + 48;
            const wrapPad = 6;

            // Helper: draw the back-half of helical turns (behind the 3D laminated iron core)
            const drawCoilBack = (xC, cnt, darkColor) => {
              const step = (coilBotY - coilTopY) / cnt;
              const xL = xC - halfT - wrapPad;
              const xR = xC + halfT + wrapPad;
              ctx.save();
              ctx.strokeStyle = darkColor;
              ctx.lineWidth = 4.0;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              for (let i = 0; i < cnt; i++) {
                const y0 = coilTopY + i * step;
                const yMid = y0 + step * 0.5;
                ctx.beginPath();
                // Wrap from left front edge -> behind back face shifted by (dX, dY) -> back-right edge
                ctx.moveTo(xL, y0);
                ctx.bezierCurveTo(
                  xL + dX * 0.25 - 3, y0 + dY * 0.6 - 2,
                  xL + dX * 0.7, y0 + dY,
                  xL + dX, y0 + dY
                );
                ctx.bezierCurveTo(
                  xL + dX + (xR - xL) * 0.35, y0 + dY - 2,
                  xR + dX + 2, yMid + dY - 2,
                  xR + dX, yMid + dY
                );
                ctx.stroke();
              }
              ctx.restore();
            };

            // Helper: draw the 3D side wrap + front-half of helical turns seamlessly around the core
            const drawCoilFront = (xC, cnt, baseColor, hiColor, side) => {
              const step = (coilBotY - coilTopY) / cnt;
              const xL = xC - halfT - wrapPad;
              const xR = xC + halfT + wrapPad;
              ctx.save();
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              for (let i = 0; i < cnt; i++) {
                const yStart = coilTopY + i * step + step * 0.5;
                const yEnd = coilTopY + (i + 1) * step;

                const isSecLast = side === 1 && i === cnt - 1;
                // Continuous turn: back-right edge (xR + dX, yStart + dY) -> 3D side wall -> front edge (xR, yStart) -> front face -> (xL, yEnd)
                // For the secondary coil's last turn, stop cleanly at the right front edge (xR, yStart) where the bottom lead exits!
                const traceTurn = (dxOff = 0, dyOff = 0) => {
                  ctx.beginPath();
                  ctx.moveTo(xR + dX + dxOff, yStart + dY + dyOff);
                  ctx.bezierCurveTo(
                    xR + dX + 3 + dxOff, yStart + dY * 0.65 + 1 + dyOff,
                    xR + 3 + dxOff, yStart + dY * 0.25 + 1 + dyOff,
                    xR + dxOff, yStart + dyOff
                  );
                  if (!isSecLast) {
                    ctx.bezierCurveTo(
                      xR + 2 + dxOff, yStart + 3 + dyOff,
                      xL - 2 + dxOff, yEnd - 3 + dyOff,
                      xL + dxOff, yEnd + dyOff
                    );
                  }
                };

                ctx.strokeStyle = 'rgba(15,23,42,0.38)';
                ctx.lineWidth = 5.6;
                traceTurn(0, 0);
                ctx.stroke();

                ctx.strokeStyle = baseColor;
                ctx.lineWidth = 3.8;
                traceTurn(0, 0);
                ctx.stroke();

                ctx.strokeStyle = hiColor;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(xR + dX - 1, yStart + dY + 0.5);
                ctx.bezierCurveTo(
                  xR + dX + 1.5, yStart + dY * 0.65 + 1,
                  xR + 1.5, yStart + dY * 0.25 + 1,
                  xR - 1.5, yStart + 0.5
                );
                if (!isSecLast) {
                  ctx.bezierCurveTo(
                    xR - 1, yStart + 2.5,
                    xL + 1, yEnd - 3.5,
                    xL + 2, yEnd - 0.5
                  );
                }
                ctx.stroke();
              }

              // Connect top & bottom horizontal leads DIRECTLY to exact coil endpoints
              const xWire = side === -1 ? xL - 56 : xR + 48;
              ctx.strokeStyle = baseColor;
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              if (side === -1) {
                ctx.moveTo(xL, coilTopY); ctx.lineTo(xWire, coilTopY);
                ctx.moveTo(xL, coilBotY); ctx.lineTo(xWire, coilBotY);
              } else {
                ctx.moveTo(xR, coilTopY + step * 0.5); ctx.lineTo(xWire, coilTopY + step * 0.5);
                ctx.moveTo(xR, coilBotY - step * 0.5); ctx.lineTo(xWire, coilBotY - step * 0.5);
              }
              ctx.stroke();
              ctx.restore();
              return side === -1
                ? { xWire, topY: coilTopY, botY: coilBotY }
                : { xWire, topY: coilTopY + step * 0.5, botY: coilBotY - step * 0.5 };
            };

            // 1. Back coil turns FIRST (behind core)
            drawCoilBack(coreL, p1Cnt, '#78350f');
            drawCoilBack(coreR, p2Cnt, '#064e3b');

            // 2. Realistic 3D laminated silicon-steel core (flat brushed front + stacked thin plates on depth edges)
            ctx.save();
            const nSheets = 9;

            // Helper: draw a quad face
            const fillQuad = (x1, y1, x2, y2, x3, y3, x4, y4, fill) => {
              ctx.fillStyle = fill;
              ctx.beginPath();
              ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
              ctx.closePath(); ctx.fill();
              ctx.strokeStyle = light ? '#1e293b' : '#020617';
              ctx.lineWidth = 1.1; ctx.stroke();
            };

            // Extruded Top face (outer top edge)
            const topG = ctx.createLinearGradient(outerL, outerT, outerL + dX, outerT + dY);
            topG.addColorStop(0, '#94a3b8');
            topG.addColorStop(1, '#475569');
            fillQuad(outerL, outerT, outerR, outerT, outerR + dX, outerT + dY, outerL + dX, outerT + dY, topG);

            // Extruded Right face (outer right edge)
            const rightG = ctx.createLinearGradient(outerR, outerT, outerR + dX, outerT + dY);
            rightG.addColorStop(0, '#64748b');
            rightG.addColorStop(1, '#1e293b');
            fillQuad(outerR, outerT, outerR + dX, outerT + dY, outerR + dX, outerB + dY, outerR, outerB, rightG);

            // Inner window depth faces (visible bottom & left walls inside window)
            const winBotG = ctx.createLinearGradient(innerL, innerB, innerL + dX, innerB + dY);
            winBotG.addColorStop(0, '#64748b');
            winBotG.addColorStop(1, '#334155');
            fillQuad(innerL, innerB, innerR, innerB, innerR + dX, innerB + dY, innerL + dX, innerB + dY, winBotG);
            fillQuad(innerL, innerT, innerL + dX, innerT + dY, innerL + dX, innerB + dY, innerL, innerB, '#475569');

            // Thin parallel lamination lines across ALL 3D depth faces (true stacked steel sheets!)
            ctx.strokeStyle = 'rgba(15,23,42,0.58)';
            ctx.lineWidth = 0.85;
            for (let s = 1; s < nSheets; s++) {
              const f = s / nSheets;
              const sx = dX * f, sy = dY * f;
              // Top face lamination seam
              ctx.beginPath();
              ctx.moveTo(outerL + sx, outerT + sy);
              ctx.lineTo(outerR + sx, outerT + sy);
              // Right face lamination seam
              ctx.lineTo(outerR + sx, outerB + sy);
              // Inner bottom window wall seam
              ctx.moveTo(innerL + sx, innerB + sy);
              ctx.lineTo(Math.min(innerR, innerR + sx), innerB + sy);
              // Inner left window wall seam
              ctx.moveTo(innerL + sx, Math.max(innerT, innerT + sy));
              ctx.lineTo(innerL + sx, innerB + sy);
              ctx.stroke();
            }

            // Front face: clean flat brushed silicon-steel frame (evenodd cutout)
            const faceG = ctx.createLinearGradient(outerL, outerT, outerR, outerB);
            faceG.addColorStop(0, '#cbd5e1');
            faceG.addColorStop(0.28, '#94a3b8');
            faceG.addColorStop(0.62, '#64748b');
            faceG.addColorStop(1, '#475569');
            ctx.fillStyle = faceG;
            ctx.beginPath();
            ctx.rect(outerL, outerT, outerR - outerL, outerB - outerT);
            ctx.rect(innerL, innerT, innerR - innerL, innerB - innerT);
            ctx.fill('evenodd');

            // Subtle crisp metallic border on front face
            ctx.strokeStyle = light ? '#1e293b' : '#0f172a';
            ctx.lineWidth = 1.6;
            ctx.strokeRect(outerL, outerT, outerR - outerL, outerB - outerT);
            ctx.strokeRect(innerL, innerT, innerR - innerL, innerB - innerT);

            // Subtle inner highlight along top/left edges for bevel
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(outerL + 1.5, outerB - 1.5);
            ctx.lineTo(outerL + 1.5, outerT + 1.5);
            ctx.lineTo(outerR - 1.5, outerT + 1.5);
            ctx.stroke();

            // 4 corner clamping bolts (realistic transformer core hardware)
            const boltPts = [
              [coreL, coreT], [coreR, coreT],
              [coreL, coreB], [coreR, coreB]
            ];
            for (const [bx, by] of boltPts) {
              ctx.fillStyle = '#334155';
              ctx.beginPath(); ctx.arc(bx, by, 4.8, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#cbd5e1';
              ctx.beginPath(); ctx.arc(bx - 0.6, by - 0.6, 2.8, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#475569'; ctx.lineWidth = 0.8;
              ctx.beginPath(); ctx.moveTo(bx - 2, by); ctx.lineTo(bx + 2, by); ctx.stroke();
            }

            // Clean oscillating AC magnetic flux Φ(t) with reversing directional arrowheads
            const fluxDir = Math.cos(t) >= 0 ? 1 : -1;
            const fluxMag = clamp(Math.abs(Math.cos(t)), 0, 1);
            const fluxOffset = Math.sin(t) * 28;
            ctx.strokeStyle = col.cyan;
            ctx.lineWidth = 2.2;
            ctx.setLineDash([9, 8]);
            ctx.lineDashOffset = -fluxOffset;
            ctx.strokeRect(coreL, coreT, cw, ch);
            ctx.setLineDash([]);
            if (fluxMag > 0.08) {
              const af = 5.5;
              ctx.fillStyle = col.cyan;
              ctx.beginPath();
              ctx.moveTo(cx + fluxDir * af, coreT);
              ctx.lineTo(cx - fluxDir * af, coreT - 4.2);
              ctx.lineTo(cx - fluxDir * af, coreT + 4.2);
              ctx.closePath(); ctx.fill();
              ctx.beginPath();
              ctx.moveTo(cx - fluxDir * af, coreB);
              ctx.lineTo(cx + fluxDir * af, coreB - 4.2);
              ctx.lineTo(cx + fluxDir * af, coreB + 4.2);
              ctx.closePath(); ctx.fill();
            }
            drawLabel(ctx, 'Φ(t) xoay chiều', cx, coreT + 34, col.cyan, false, 'center');
            drawLabel(ctx, 'Lõi thép lá ghép cách điện', cx, outerB + 16, col.dim, false, 'center');
            ctx.restore();

            // 3. Front helical coil turns OVER the laminated core
            const p1W = drawCoilFront(coreL, p1Cnt, '#d97706', '#fde68a', -1);
            const p2W = drawCoilFront(coreR, p2Cnt, '#059669', '#a7f3d0', 1);

            // Left: AC Source (~ U1)
            ctx.save();
            const acX = p1W.xWire;
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(acX, p1W.topY); ctx.lineTo(acX, cy - 20);
            ctx.moveTo(acX, cy + 20); ctx.lineTo(acX, p1W.botY);
            ctx.stroke();
            ctx.fillStyle = light ? '#fffbeb' : '#1e293b';
            ctx.beginPath(); ctx.arc(acX, cy, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(acX - 10, cy);
            ctx.bezierCurveTo(acX - 5, cy - 9, acX - 2, cy - 9, acX, cy);
            ctx.bezierCurveTo(acX + 2, cy + 9, acX + 5, cy + 9, acX + 10, cy);
            ctx.stroke();
            const i1Dir = Math.cos(t) >= 0 ? 1 : -1;
            const i1Pos = ((t * 0.8 * i1Dir) % 1 + 1) % 1;
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath(); ctx.arc(lerp(acX, coreL - halfT - 5, i1Pos), p1W.topY, 3.4, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(lerp(coreL - halfT - 5, acX, i1Pos), p1W.botY, 3.4, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Right: Load Resistor R + parallel Voltmeter V (measuring U₂)
            ctx.save();
            const rX = p2W.xWire;
            const vX = rX + 46;
            ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(rX, p2W.topY); ctx.lineTo(rX, cy - 24);
            ctx.moveTo(rX, cy + 24); ctx.lineTo(rX, p2W.botY);
            ctx.stroke();
            // Load resistor box R
            ctx.fillStyle = light ? '#ecfdf5' : '#0f172a';
            drawRoundRect(ctx, rX - 12, cy - 24, 24, 48, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = col.accent; ctx.font = 'bold 12px "Be Vietnam Pro", sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('R', rX, cy);

            // Voltmeter branch in parallel with R
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.moveTo(rX, p2W.topY); ctx.lineTo(vX, p2W.topY); ctx.lineTo(vX, cy - 17);
            ctx.moveTo(vX, cy + 17); ctx.lineTo(vX, p2W.botY); ctx.lineTo(rX, p2W.botY);
            ctx.stroke();
            // Junction nodes
            ctx.fillStyle = '#059669';
            ctx.beginPath(); ctx.arc(rX, p2W.topY, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(rX, p2W.botY, 3.2, 0, Math.PI * 2); ctx.fill();
            // Voltmeter circle V
            ctx.fillStyle = light ? '#ecfeff' : '#0f172a';
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(vX, cy, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = col.cyan; ctx.font = 'bold 13px "Be Vietnam Pro", sans-serif';
            ctx.fillText('V', vX, cy);

            // Animated AC dots on secondary wires
            const i2Pos = ((t * 0.8 * i1Dir) % 1 + 1) % 1;
            ctx.fillStyle = '#10b981';
            ctx.beginPath(); ctx.arc(lerp(coreR + halfT + 5, rX, i2Pos), p2W.topY, 3.4, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(lerp(rX, coreR + halfT + 5, i2Pos), p2W.botY, 3.4, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Clean labels outside both circuits
            drawLabel(ctx, `Sơ cấp: N₁ = ${N1}`, acX - 28, cy - 26, col.amber, false, 'right');
            drawLabel(ctx, `U₁ = ${U1} V`, acX - 28, cy, col.text, false, 'right');
            drawLabel(ctx, `I₁ = ${fmt(I1, 2)} A`, acX - 28, cy + 22, col.dim, false, 'right');

            drawLabel(ctx, `Thứ cấp: N₂ = ${N2}`, vX + 26, cy - 26, col.accent, false, 'left');
            drawLabel(ctx, `U₂ = ${fmt(U2, 1)} V`, vX + 26, cy, col.text, false, 'left');
            drawLabel(ctx, `I₂ = ${fmt(I2, 2)} A`, vX + 26, cy + 22, col.dim, false, 'left');
            drawLabel(ctx, `R = ${Rload} Ω`, rX, p2W.botY + 18, col.dim, false, 'center');

            // 4. Clear live oscilloscope comparing u₁(t) and u₂(t) amplitudes
            const gx = Math.max(24, cx - 320), gw = Math.min(w - 48, 640);
            const gh = Math.max(128, Math.min(156, h * 0.27));
            const gy = h - gh - 16;
            drawBoxPanel(ctx, gx, gy, gw, gh, 'SO SÁNH DẠNG SÓNG ĐIỆN ÁP XOAY CHIỀU u₁(t) & u₂(t)');
            const ox = gx + 20, ow = gw - 40;
            const oyMid = gy + gh * 0.59;
            const maxAmpV = Math.max(U1, U2, 100);
            const yScale = (gh * 0.30) / maxAmpV;

            // Horizontal reference lines (±Umax and 0)
            ctx.save();
            ctx.strokeStyle = col.grid; ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(ox, oyMid - maxAmpV * yScale); ctx.lineTo(ox + ow, oyMid - maxAmpV * yScale);
            ctx.moveTo(ox, oyMid + maxAmpV * yScale); ctx.lineTo(ox + ow, oyMid + maxAmpV * yScale);
            ctx.stroke();
            ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(ox, oyMid); ctx.lineTo(ox + ow, oyMid); ctx.stroke();

            // u₁(t) amber sine wave
            ctx.strokeStyle = col.amber; ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let i = 0; i <= 150; i++) {
              const px = ox + (i / 150) * ow;
              const phase = (i / 150) * Math.PI * 4 - t;
              const py = oyMid - Math.sin(phase) * U1 * yScale;
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();

            // u₂(t) emerald sine wave (same phase in ideal transformer)
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let i = 0; i <= 150; i++) {
              const px = ox + (i / 150) * ow;
              const phase = (i / 150) * Math.PI * 4 - t;
              const py = oyMid - Math.sin(phase) * U2 * yScale;
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Legend cleanly spaced on top-right of oscilloscope
            drawLabel(ctx, `— u₁ (${U1} V)`, gx + gw - 150, gy + 16, col.amber, false, 'right');
            drawLabel(ctx, `— u₂ (${fmt(U2, 1)} V)`, gx + gw - 18, gy + 16, col.accent, false, 'right');
            ctx.restore();

            api.setReadout('U2', `${fmt(U2, 1)} V`, col.accent);
            api.setReadout('I1', `${fmt(I1, 2)} A`, col.amber);
            api.setReadout('I2', `${fmt(I2, 2)} A`, col.cyan);
            api.setReadout('kind', kind, kindCol);
            api.setStatus(`Máy biến áp ${kind} • Tỉ số N₂/N₁ = ${fmt(N2 / N1, 2)} • Công suất bảo toàn P = ${fmt(P, 0)} W.`);
          }
        };
      }
    },
    {
      id: 'binding_energy', grade: '12', topic: __t('s.b8e7a858'),
      title: __t('s.ff4011e2'),
      hint: __t('s.ee113d04'),
      formulas: ['Δm = Z·m_p + (A−Z)·m_n − m_hn', 'W_lk = Δm·c² ≈ Δm · 931.5 MeV', __t('s.331cade9')],
      guide: __t('s.48824db8'),
      create(api) {
        const nuclides = [
          { sym: 'H-2', A: 2, Z: 1, ea: 1.11 },
          { sym: 'He-4', A: 4, Z: 2, ea: 7.07 },
          { sym: 'Li-7', A: 7, Z: 3, ea: 5.61 },
          { sym: 'C-12', A: 12, Z: 6, ea: 7.68 },
          { sym: 'O-16', A: 16, Z: 8, ea: 7.98 },
          { sym: 'Fe-56', A: 56, Z: 26, ea: 8.79 },
          { sym: 'Ni-62', A: 62, Z: 28, ea: 8.795 },
          { sym: 'Ag-107', A: 107, Z: 47, ea: 8.55 },
          { sym: 'Pb-208', A: 208, Z: 82, ea: 7.87 },
          { sym: 'U-235', A: 235, Z: 92, ea: 7.59 },
        ];
        let selIdx = 5; // Fe-56 default
        api.addSelect({ label: __t('s.ed422a58'), value: '5', options: nuclides.map((n, i) => ({ value: String(i), label: `${n.sym} (A=${n.A}, Z=${n.Z})` })), onChange: v => selIdx = parseInt(v, 10) });
        api.addButtons([
          { label: __t('s.5af338a7'), primary: true, onClick: () => selIdx = 5 },
          { label: __t('s.756263fc'), onClick: () => selIdx = 9 }
        ]);
        api.addReadout('wlk', __t('s.4767dfa8'));
        api.addReadout('ea', __t('s.67a9d146'));
        api.addReadout('dm', __t('s.0c1d675e'));
        return {
          reset() { selIdx = 5; },
          update() {},
          onPointerDown(x, y, w, h) {
            const ox = 60, oy = h - 54, pw = w - 102, ph = h - 108;
            const mx = A => ox + (Math.log(A) / Math.log(250)) * (pw - 18);
            const my = e => oy - (e / 10) * (ph - 12);
            let best = selIdx, bestD = 32;
            nuclides.forEach((n, i) => {
              const d = Math.hypot(x - mx(n.A), y - my(n.ea));
              if (d < bestD) { bestD = d; best = i; }
            });
            selIdx = best;
          },
          draw(ctx, w, h) {
            const col = C();
            drawBoxPanel(ctx, 18, 18, w - 36, h - 36, __t('s.12a50e9b'));
            const ox = 60, oy = h - 54, pw = w - 102, ph = h - 108;
            const mx = A => ox + (Math.log(A) / Math.log(250)) * (pw - 18);
            const my = e => oy - (e / 10) * (ph - 12);
            // Stability peak region highlight (A = 50..70)
            ctx.save();
            ctx.fillStyle = 'rgba(16,185,129,0.12)';
            ctx.fillRect(mx(48), oy - ph + 6, mx(72) - mx(48), ph - 6);
            drawLabel(ctx, __t('s.9d3417d6'), (mx(48) + mx(72)) / 2, oy - ph + 20, col.accent, false, 'center');
            ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
            for (const ee of [2, 4, 6, 8]) {
              const yy = my(ee); ctx.beginPath(); ctx.moveTo(ox, yy); ctx.lineTo(ox + pw - 10, yy); ctx.stroke();
              ctx.font = '9.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'right'; ctx.fillText(ee, ox - 6, yy + 3);
            }
            ctx.restore();
            drawAxes(ctx, ox, oy, pw, ph, __t('s.6f8e6751'), 'MeV/nucleon');
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6; ctx.beginPath();
            nuclides.forEach((n, i) => i === 0 ? ctx.moveTo(mx(n.A), my(n.ea)) : ctx.lineTo(mx(n.A), my(n.ea)));
            ctx.stroke();
            nuclides.forEach((n, i) => {
              const active = i === selIdx;
              ctx.fillStyle = active ? col.coral : col.accent;
              ctx.beginPath(); ctx.arc(mx(n.A), my(n.ea), active ? 8 : 5, 0, Math.PI * 2); ctx.fill();
              if (active || i === 1 || i === 5 || i === 9) {
                drawLabel(ctx, n.sym, mx(n.A), my(n.ea) - (active ? 16 : 12), active ? col.coral : col.dim, false, 'center');
              }
            });
            const cur = nuclides[selIdx];
            const wlk = cur.ea * cur.A;
            const dm = wlk / 931.5;
            api.setReadout('wlk', `${fmt(wlk, 1)} MeV`, col.accent);
            api.setReadout('ea', `${fmt(cur.ea, 2)} MeV`, col.coral);
            api.setReadout('dm', `${fmt(dm, 3)} u`, col.cyan);
            api.setStatus(__t('s.9eb34adb', cur.sym, fmt(cur.ea,2), cur.A >= 50 && cur.A <= 70 ? __t('s.8f427030') : cur.A > 200 ? __t('s.d44ab205') : __t('s.e9e6824d')));
          }
        };
      }
    },
    {
      id: 'isotopes', grade: '12', topic: __t('s.b8e7a858'),
      title: __t('s.072d9389'),
      hint: __t('s.ac09a919'),
      formulas: [__t('s.3ead2eb5'), __t('s.f5b729f9')],
      guide: __t('s.d2309a6a'),
      create(api) {
        let Z = 6, N = 6;
        const elems = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'];
        const sZ = api.addSlider({ label: __t('s.8316b276'), min: 1, max: 17, step: 1, value: Z, decimals: 0, onChange: v => Z = v });
        const sN = api.addSlider({ label: __t('s.ee78a276'), min: 0, max: 22, step: 1, value: N, decimals: 0, onChange: v => N = v });
        api.addButtons([
          { label: 'Carbon-12 (Z=6, N=6)', onClick: () => { Z = 6; N = 6; sZ.set(6); sN.set(6); } },
          { label: __t('s.addd0896'), onClick: () => { Z = 6; N = 8; sZ.set(6); sN.set(8); } }
        ]);
        api.addReadout('sym', __t('s.105ae3ae'));
        api.addReadout('A', __t('s.ddbbd2f0'));
        return {
          reset() { Z = 6; N = 6; sZ.set(6); sN.set(6); },
          update() {},
          draw(ctx, w, h) {
            const col = C(); drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w / 2, cy = h / 2, tot = Z + N;
            const particles = [];
            for (let i = 0; i < tot; i++) particles.push(i < Z ? 'p' : 'n');
            particles.forEach((kind, i) => {
              const ang = i * 2.39996, rad = Math.sqrt(i + 0.5) * 14;
              const px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad;
              ctx.fillStyle = kind === 'p' ? col.coral : '#64748b';
              ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
            });
            const name = `${elems[Z] || 'X'}-${tot}`;
            drawLabel(ctx, name, cx, 42, col.accent, false, 'center');
            ctx.save();
            ctx.font = '600 10.5px "Be Vietnam Pro", system-ui, sans-serif';
            const pTxt = 'Proton (Z)';
            const nTxt = 'Neutron (N)';
            const pw = ctx.measureText(pTxt).width;
            const nw = ctx.measureText(nTxt).width;
            const totW = 12 + pw + 22 + 12 + nw;
            let lx = cx - totW / 2;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            if (window.DrawKit) DrawKit.icon(ctx, 'dot', lx + 4, h - 28, 9, col.coral);
            ctx.fillStyle = col.dim;
            ctx.fillText(pTxt, lx + 12, h - 28);
            lx += 12 + pw + 22;
            if (window.DrawKit) DrawKit.icon(ctx, 'dot', lx + 4, h - 28, 9, '#64748b');
            ctx.fillText(nTxt, lx + 12, h - 28);
            ctx.restore();
            api.setReadout('sym', name, col.accent);
            api.setReadout('A', `${tot} (${Z}p + ${N}n)`, col.cyan);
            api.setStatus(__t('s.3a95df72', name, Z, N));
          }
        };
      }
    }


    ,
    {
      id: 'thermal_motion', grade: '12', topic: __t('s.b0303c2f'),
      title: __t('s.38775288'),
      hint: __t('s.eb248c52'),
      formulas: [__t('s.a2836535')],
      guide: __t('s.605c0d18'),
      create(api) {
        let level = 50; // Mức nhiệt tương đối trong khoảng tồn tại của từng thể (0–100%)
        let showTransitions = true;
        let tt = 0;

        const stateTemps = (lvl) => {
          const u = lvl / 100;
          const iceC = -80 + u * 79;   // -80 °C → -1 °C (rắn)
          const liqC = 1 + u * 98;     //   1 °C → 99 °C (lỏng)
          const gasC = 101 + u * 199;  // 101 °C → 300 °C (khí)
          return {
            u,
            iceC, iceK: iceC + 273.15,
            liqC, liqK: liqC + 273.15,
            gasC, gasK: gasC + 273.15
          };
        };

        const hash = (n) => {
          const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
          return s - Math.floor(s);
        };

        // Liquid H2O molecules (closely packed, sliding & tumbling)
        const liqMols = Array.from({ length: 16 }, (_, i) => ({
          x: 0.14 + ((i % 4) + 0.5) * 0.18 + (hash(i * 1.7) - 0.5) * 0.08,
          y: 0.24 + (Math.floor(i / 4) + 0.5) * 0.18 + (hash(i * 2.3) - 0.5) * 0.06,
          vx: (hash(i * 3.1) - 0.5) * 0.34,
          vy: (hash(i * 4.7) - 0.5) * 0.34,
          ang: hash(i * 5.9) * Math.PI * 2,
          vang: (hash(i * 6.3) - 0.5) * 2.2
        }));

        // Gas/Steam H2O molecules (sparse, fast, bouncing with trails)
        const gasMols = Array.from({ length: 10 }, (_, i) => ({
          x: 0.15 + hash(i * 7.1) * 0.70,
          y: 0.18 + hash(i * 8.3) * 0.68,
          vx: (hash(i * 9.7) - 0.5) * 1.3,
          vy: (hash(i * 10.9) - 0.5) * 1.3,
          ang: hash(i * 11.3) * Math.PI * 2,
          vang: (hash(i * 12.1) - 0.5) * 4.5,
          trail: []
        }));

        // Rising steam puffs for macro column 3
        const steamPuffs = Array.from({ length: 14 }, (_, i) => ({
          u: i / 14,
          drift: (hash(i * 13.7) - 0.5) * 2,
          size: 0.7 + hash(i * 14.9) * 0.7
        }));

        api.addSlider({ label: 'Mức nhiệt mỗi thể', min: 0, max: 100, step: 1, value: level, unit: '%', decimals: 0, onChange: v => level = v });
        api.addToggle({ label: 'Mũi tên chuyển thể', checked: showTransitions, onChange: v => showTransitions = !!v });
        api.addReadout('ice', 'Nước đá', '-41 °C (233 K)');
        api.addReadout('liq', 'Nước lỏng', '50 °C (323 K)');
        api.addReadout('gas', 'Hơi nước', '201 °C (474 K)');

        function rrect(ctx, x, y, w, h, r) {
          const rr = Math.min(r, w / 2, h / 2);
          ctx.beginPath();
          ctx.moveTo(x + rr, y);
          ctx.arcTo(x + w, y, x + w, y + h, rr);
          ctx.arcTo(x + w, y + h, x, y + h, rr);
          ctx.arcTo(x, y + h, x, y, rr);
          ctx.arcTo(x, y, x + w, y, rr);
          ctx.closePath();
        }

        // Draw a bent H2O molecule (1 red Oxygen + 2 white Hydrogen at ~104.5°)
        function drawH2O(ctx, x, y, angle, scale, dark) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          const rO = 5.4 * scale;
          const rH = 3.5 * scale;
          const d = 6.9 * scale;
          const half = (104.5 / 2) * (Math.PI / 180);
          const h1x = Math.cos(half) * d, h1y = -Math.sin(half) * d;
          const h2x = Math.cos(-half) * d, h2y = -Math.sin(-half) * d;

          // Covalent bonds
          ctx.strokeStyle = dark ? 'rgba(226,232,240,0.7)' : 'rgba(71,85,105,0.65)';
          ctx.lineWidth = Math.max(1.1, 1.5 * scale);
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(h1x, h1y);
          ctx.moveTo(0, 0); ctx.lineTo(h2x, h2y);
          ctx.stroke();

          // Hydrogen atoms
          [[h1x, h1y], [h2x, h2y]].forEach(([hx, hy]) => {
            const hg = ctx.createRadialGradient(hx - rH * 0.3, hy - rH * 0.3, 0.5, hx, hy, rH);
            hg.addColorStop(0, '#ffffff');
            hg.addColorStop(1, dark ? '#94a3b8' : '#cbd5e1');
            ctx.fillStyle = hg;
            ctx.beginPath(); ctx.arc(hx, hy, rH, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = dark ? 'rgba(15,23,42,0.5)' : 'rgba(100,116,139,0.5)';
            ctx.lineWidth = 0.7;
            ctx.stroke();
          });

          // Oxygen atom
          const og = ctx.createRadialGradient(-rO * 0.32, -rO * 0.32, 0.6, 0, 0, rO);
          og.addColorStop(0, '#fca5a5');
          og.addColorStop(0.55, '#ef4444');
          og.addColorStop(1, '#b91c1c');
          ctx.fillStyle = og;
          ctx.beginPath(); ctx.arc(0, 0, rO, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        function drawCard(ctx, x, y, w, h, title, badgeText, accent, dark) {
          ctx.save();
          rrect(ctx, x, y, w, h, 14);
          ctx.fillStyle = dark ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.92)';
          ctx.fill();
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.20)' : 'rgba(15,23,42,0.10)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Accent top bar
          ctx.fillStyle = accent;
          rrect(ctx, x + 14, y, Math.min(54, w * 0.34), 3, 2);
          ctx.fill();

          // Header title
          ctx.fillStyle = dark ? '#f1f5f9' : '#0f172a';
          ctx.font = '800 12.5px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(title, x + 13, y + 19);

          if (badgeText) {
            ctx.font = '700 10px system-ui, sans-serif';
            const bw = ctx.measureText(badgeText).width + 12;
            rrect(ctx, x + w - bw - 10, y + 10, bw, 18, 9);
            ctx.fillStyle = accent + (dark ? '2c' : '1d');
            ctx.fill();
            ctx.strokeStyle = accent + '88';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = dark ? '#f8fafc' : accent;
            ctx.textAlign = 'center';
            ctx.fillText(badgeText, x + w - bw / 2 - 10, y + 19.5);
          }
          ctx.restore();
        }

        return {
          reset() { level = 50; showTransitions = true; tt = 0; gasMols.forEach(m => m.trail = []); },
          update(dt) {
            tt += dt;
            const st = stateTemps(level);
            const liqSpeed = Math.sqrt(st.liqK / 323) * (0.65 + st.u * 0.75);
            const gasSpeed = Math.sqrt(st.gasK / 473) * (0.65 + st.u * 0.90);

            // Update liquid H2O
            liqMols.forEach(m => {
              m.x += m.vx * dt * liqSpeed;
              m.y += m.vy * dt * liqSpeed;
              m.ang += m.vang * dt * liqSpeed;
              if (m.x < 0.11) { m.x = 0.11; m.vx = Math.abs(m.vx); }
              if (m.x > 0.89) { m.x = 0.89; m.vx = -Math.abs(m.vx); }
              if (m.y < 0.22) { m.y = 0.22; m.vy = Math.abs(m.vy); }
              if (m.y > 0.90) { m.y = 0.90; m.vy = -Math.abs(m.vy); }
            });

            // Update gas/steam H2O
            gasMols.forEach(m => {
              m.trail.push({ x: m.x, y: m.y });
              if (m.trail.length > 7) m.trail.shift();
              m.x += m.vx * dt * gasSpeed * 0.85;
              m.y += m.vy * dt * gasSpeed * 0.85;
              m.ang += m.vang * dt * gasSpeed;
              if (m.x < 0.08) { m.x = 0.08; m.vx = Math.abs(m.vx); m.trail = []; }
              if (m.x > 0.92) { m.x = 0.92; m.vx = -Math.abs(m.vx); m.trail = []; }
              if (m.y < 0.16) { m.y = 0.16; m.vy = Math.abs(m.vy); m.trail = []; }
              if (m.y > 0.90) { m.y = 0.90; m.vy = -Math.abs(m.vy); m.trail = []; }
            });

            // Update rising steam puffs
            steamPuffs.forEach(s => {
              s.u += dt * (0.26 + gasSpeed * 0.26);
              if (s.u > 1) s.u -= 1;
            });
          },
          draw(ctx, w, h) {
            const dark = document.body.classList.contains('dark');
            const st = stateTemps(level);

            // Studio backdrop
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            if (dark) {
              bg.addColorStop(0, '#07101f');
              bg.addColorStop(1, '#0f1a2d');
            } else {
              bg.addColorStop(0, '#f8fafc');
              bg.addColorStop(1, '#ecf2f8');
            }
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const pad = Math.max(12, Math.min(20, w * 0.018));
            const gap = Math.max(10, Math.min(14, w * 0.014));
            const cw = (w - pad * 2 - gap * 2) / 3;
            const ch = (h - pad * 2 - gap) / 2;
            const yTopRow = pad;
            const yBotRow = pad + ch + gap;
            const xCols = [pad, pad + cw + gap, pad + (cw + gap) * 2];

            const accIce = dark ? '#38bdf8' : '#0284c7';
            const accWater = dark ? '#2dd4bf' : '#0d9488';
            const accSteam = dark ? '#fb923c' : '#ea580c';

            const vib = 0.75 + st.u * 2.65;

            // =====================================================
            // ROW 1 (VĨ MÔ): Nước đá | Nước lỏng | Hơi nước
            // =====================================================

            // --- (0,0) MACRO: Nước đá (Ice Cubes) ---
            drawCard(ctx, xCols[0], yTopRow, cw, ch, 'Nước đá (Rắn)', `${Math.round(st.iceC)} °C`, accIce, dark);
            {
              const cx = xCols[0] + cw / 2;
              const cy = yTopRow + ch * 0.59;
              const s = Math.min(cw, ch) * 0.24;

              // Frost glow halo
              const fg = ctx.createRadialGradient(cx, cy, s * 0.2, cx, cy, s * 2.1);
              fg.addColorStop(0, dark ? 'rgba(56,189,248,0.20)' : 'rgba(56,189,248,0.18)');
              fg.addColorStop(1, 'rgba(56,189,248,0)');
              ctx.fillStyle = fg;
              ctx.beginPath(); ctx.arc(cx, cy, s * 2.1, 0, Math.PI * 2); ctx.fill();

              // Glass dish base
              ctx.fillStyle = dark ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.20)';
              ctx.beginPath(); ctx.ellipse(cx, cy + s * 1.15, s * 1.65, s * 0.34, 0, 0, Math.PI * 2); ctx.fill();

              // Helper to draw isometric glossy ice cube
              const drawCube = (ox, oy, sz, rot) => {
                ctx.save();
                ctx.translate(ox, oy);
                ctx.rotate(rot);
                const g = ctx.createLinearGradient(-sz, -sz, sz, sz);
                g.addColorStop(0, dark ? 'rgba(224,242,254,0.90)' : 'rgba(240,249,255,0.96)');
                g.addColorStop(0.5, dark ? 'rgba(125,211,252,0.72)' : 'rgba(125,211,252,0.78)');
                g.addColorStop(1, dark ? 'rgba(2,132,199,0.68)' : 'rgba(14,165,233,0.68)');
                ctx.fillStyle = g;
                rrect(ctx, -sz * 0.52, -sz * 0.52, sz * 1.04, sz * 1.04, sz * 0.22);
                ctx.fill();
                ctx.strokeStyle = dark ? 'rgba(224,242,254,0.85)' : 'rgba(255,255,255,0.95)';
                ctx.lineWidth = 1.6;
                ctx.stroke();
                // Inner glossy bevel
                ctx.fillStyle = 'rgba(255,255,255,0.48)';
                rrect(ctx, -sz * 0.36, -sz * 0.38, sz * 0.42, sz * 0.16, sz * 0.08);
                ctx.fill();
                ctx.restore();
              };

              drawCube(cx - s * 0.62, cy + s * 0.32, s * 1.02, -0.14);
              drawCube(cx + s * 0.62, cy + s * 0.36, s * 0.96, 0.16);
              drawCube(cx + s * 0.02, cy - s * 0.36, s * 0.94, 0.06);

              // Caption
              ctx.fillStyle = dark ? '#94a3b8' : '#475569';
              ctx.font = '600 10.5px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('Hình dạng & thể tích xác định', cx, yTopRow + ch - 13);
            }

            // --- (0,1) MACRO: Nước lỏng (Glass Beaker with Water) ---
            drawCard(ctx, xCols[1], yTopRow, cw, ch, 'Nước lỏng (Lỏng)', `${Math.round(st.liqC)} °C`, accWater, dark);
            {
              const cx = xCols[1] + cw / 2;
              const bw = Math.min(cw * 0.48, ch * 0.56);
              const bh = ch * 0.52;
              const bx = cx - bw / 2;
              const by = yTopRow + ch * 0.25;
              const waterTop = by + bh * 0.32;

              // Shadow under beaker
              ctx.fillStyle = dark ? 'rgba(0,0,0,0.32)' : 'rgba(15,23,42,0.10)';
              ctx.beginPath(); ctx.ellipse(cx, by + bh + 4, bw * 0.58, 6, 0, 0, Math.PI * 2); ctx.fill();

              // Liquid fill clipped to beaker
              ctx.save();
              rrect(ctx, bx + 2, by + 2, bw - 4, bh - 3, 10);
              ctx.clip();
              const wg = ctx.createLinearGradient(0, waterTop, 0, by + bh);
              wg.addColorStop(0, dark ? 'rgba(45,212,191,0.72)' : 'rgba(56,189,248,0.68)');
              wg.addColorStop(0.55, dark ? 'rgba(14,165,233,0.68)' : 'rgba(14,165,233,0.66)');
              wg.addColorStop(1, dark ? 'rgba(3,105,161,0.85)' : 'rgba(2,132,199,0.82)');
              ctx.fillStyle = wg;
              ctx.beginPath();
              ctx.moveTo(bx, by + bh);
              const amp = 1.2 + st.u * 2.8;
              const wFreq = 2.2 + st.u * 2.4;
              for (let i = 0; i <= 32; i++) {
                const u = i / 32;
                const wx = bx + u * bw;
                const wy = waterTop + Math.sin(u * Math.PI * 2.5 + tt * wFreq) * amp;
                ctx.lineTo(wx, wy);
              }
              ctx.lineTo(bx + bw, by + bh);
              ctx.closePath();
              ctx.fill();

              // Surface meniscus highlight
              ctx.strokeStyle = 'rgba(255,255,255,0.78)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              for (let i = 0; i <= 32; i++) {
                const u = i / 32;
                const wx = bx + u * bw;
                const wy = waterTop + Math.sin(u * Math.PI * 2.5 + tt * wFreq) * amp;
                if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
              }
              ctx.stroke();
              ctx.restore();

              // Glass beaker outline & ticks
              ctx.strokeStyle = dark ? 'rgba(226,232,240,0.65)' : 'rgba(51,65,85,0.6)';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(bx - 3, by);
              ctx.lineTo(bx, by + 6);
              ctx.lineTo(bx, by + bh - 8);
              ctx.quadraticCurveTo(bx, by + bh, bx + 8, by + bh);
              ctx.lineTo(bx + bw - 8, by + bh);
              ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw, by + bh - 8);
              ctx.lineTo(bx + bw, by + 6);
              ctx.lineTo(bx + bw + 3, by);
              ctx.stroke();

              // Vertical glass reflection
              ctx.strokeStyle = 'rgba(255,255,255,0.42)';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(bx + 7, by + 12);
              ctx.lineTo(bx + 7, by + bh - 12);
              ctx.stroke();

              // Caption
              ctx.fillStyle = dark ? '#94a3b8' : '#475569';
              ctx.font = '600 10.5px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('Thể tích xác định · theo hình bình', cx, yTopRow + ch - 13);
            }

            // --- (0,2) MACRO: Hơi nước (Sealed Boiling Flask with Trapped Steam) ---
            drawCard(ctx, xCols[2], yTopRow, cw, ch, 'Hơi nước (Khí)', `${Math.round(st.gasC)} °C`, accSteam, dark);
            {
              const cx = xCols[2] + cw / 2;
              const r = Math.min(cw, ch) * 0.215;
              const baseY = yTopRow + ch * 0.815;
              const cyFlask = baseY - r;
              const neckW = r * 0.56;
              const nw2 = neckW / 2;
              const joinDy = Math.sqrt(Math.max(0, r * r - nw2 * nw2));
              const angL = Math.atan2(-joinDy, -nw2);
              const angR = Math.atan2(-joinDy, nw2);
              const neckTop = cyFlask - r - r * 0.34;
              const stopperH = r * 0.28;
              const stopperBot = neckTop + stopperH * 0.45;
              const waterTop = cyFlask + r * 0.36;

              // Subtle warm burner glow under flask
              const hg = ctx.createRadialGradient(cx, baseY + 5, 2, cx, baseY + 5, r * 1.45);
              hg.addColorStop(0, 'rgba(249,115,22,0.42)');
              hg.addColorStop(1, 'rgba(249,115,22,0)');
              ctx.fillStyle = hg;
              ctx.beginPath(); ctx.ellipse(cx, baseY + 5, r * 1.45, 7, 0, 0, Math.PI * 2); ctx.fill();

              // Helper path for sealed flask interior (bulb + neck up to stopper)
              const traceFlaskPath = (inset = 0) => {
                const rr = Math.max(4, r - inset);
                const hw = Math.max(3, nw2 - inset);
                const dy = Math.sqrt(Math.max(0, rr * rr - hw * hw));
                const aL = Math.atan2(-dy, -hw);
                const aR = Math.atan2(-dy, hw);
                ctx.beginPath();
                ctx.moveTo(cx - hw, stopperBot);
                ctx.lineTo(cx - hw, cyFlask - dy);
                ctx.arc(cx, cyFlask, rr, aL, aR, true);
                ctx.lineTo(cx + hw, stopperBot);
                ctx.closePath();
              };

              // Clip ALL vapor, water, and bubbles strictly INSIDE the sealed flask
              ctx.save();
              traceFlaskPath(2);
              ctx.clip();

              // Soft ambient steam fill throughout the entire flask
              const vaporBg = ctx.createRadialGradient(cx, cyFlask - r * 0.12, r * 0.08, cx, cyFlask, r * 1.25);
              if (dark) {
                vaporBg.addColorStop(0, 'rgba(241,245,249,0.22)');
                vaporBg.addColorStop(0.65, 'rgba(203,213,225,0.14)');
                vaporBg.addColorStop(1, 'rgba(251,146,60,0.08)');
              } else {
                vaporBg.addColorStop(0, 'rgba(148,163,184,0.22)');
                vaporBg.addColorStop(0.65, 'rgba(203,213,225,0.26)');
                vaporBg.addColorStop(1, 'rgba(251,146,60,0.08)');
              }
              ctx.fillStyle = vaporBg;
              ctx.fillRect(cx - r - 4, neckTop - 4, (r + 4) * 2, baseY - neckTop + 8);

              // Swirling steam puffs trapped inside the flask
              steamPuffs.forEach((s, idx) => {
                const phase = s.u * Math.PI * 2 + idx * 0.9;
                const px = cx + Math.sin(phase * 1.1 + s.drift * 2.4 + tt * 1.2) * (r * 0.58);
                const py = waterTop - 4 - s.u * (waterTop - stopperBot - 4);
                const rad = r * (0.20 + Math.sin(s.u * Math.PI) * 0.24) * s.size;
                const fade = Math.sin(s.u * Math.PI);
                const alpha = (0.14 + fade * 0.28) * (dark ? 0.85 : 1.0);
                ctx.fillStyle = dark
                  ? `rgba(226,232,240,${alpha.toFixed(2)})`
                  : `rgba(148,163,184,${alpha.toFixed(2)})`;
                ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
              });

              // Boiling water at the bottom of the flask
              const bg2 = ctx.createLinearGradient(0, waterTop, 0, baseY);
              bg2.addColorStop(0, 'rgba(56,189,248,0.72)');
              bg2.addColorStop(1, 'rgba(2,132,199,0.88)');
              ctx.fillStyle = bg2;
              ctx.beginPath();
              ctx.moveTo(cx - r, baseY + 4);
              const bAmp = 1.2 + st.u * 2.2;
              const bFreq = 3.0 + st.u * 3.0;
              for (let i = 0; i <= 24; i++) {
                const u = i / 24;
                const wx = (cx - r) + u * (r * 2);
                const wy = waterTop + Math.sin(u * Math.PI * 3 + tt * bFreq) * bAmp;
                ctx.lineTo(wx, wy);
              }
              ctx.lineTo(cx + r, baseY + 4);
              ctx.closePath();
              ctx.fill();

              // Water surface highlight
              ctx.strokeStyle = 'rgba(255,255,255,0.75)';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              for (let i = 0; i <= 24; i++) {
                const u = i / 24;
                const wx = (cx - r) + u * (r * 2);
                const wy = waterTop + Math.sin(u * Math.PI * 3 + tt * bFreq) * bAmp;
                if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
              }
              ctx.stroke();

              // Tiny boiling bubbles rising inside the water
              for (let b = 0; b < 5; b++) {
                const bu = (tt * 1.6 + b * 0.21) % 1;
                const bx2 = cx + ((b - 2) * r * 0.28);
                const by2 = baseY - 3 - bu * (baseY - waterTop - 5);
                ctx.strokeStyle = 'rgba(255,255,255,0.88)';
                ctx.lineWidth = 1.1;
                ctx.beginPath(); ctx.arc(bx2, by2, 2.1, 0, Math.PI * 2); ctx.stroke();
              }

              ctx.restore();

              // Curved glass reflection inside left bulb wall
              ctx.save();
              ctx.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.68)';
              ctx.lineWidth = 2.8;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(cx, cyFlask, r - 6.5, Math.PI * 0.88, Math.PI * 1.24, false);
              ctx.stroke();
              ctx.restore();

              // Round-bottom flask glass outline
              ctx.strokeStyle = dark ? 'rgba(226,232,240,0.72)' : 'rgba(51,65,85,0.66)';
              ctx.lineWidth = 2.1;
              ctx.beginPath();
              ctx.moveTo(cx - nw2 - 2.5, neckTop);
              ctx.lineTo(cx - nw2, neckTop + 4);
              ctx.lineTo(cx - nw2, cyFlask - joinDy);
              ctx.arc(cx, cyFlask, r, angL, angR, true);
              ctx.lineTo(cx + nw2, neckTop + 4);
              ctx.lineTo(cx + nw2 + 2.5, neckTop);
              ctx.stroke();

              // Sealed rubber/cork stopper on flask neck
              const stTopY = neckTop - stopperH * 0.6;
              const stWTop = nw2 + 3.2;
              const stWBot = nw2 - 1.5;
              const sg = ctx.createLinearGradient(cx - stWTop, stTopY, cx + stWTop, stTopY);
              sg.addColorStop(0, '#78350f');
              sg.addColorStop(0.35, '#b45309');
              sg.addColorStop(0.7, '#92400e');
              sg.addColorStop(1, '#451a03');
              ctx.fillStyle = sg;
              ctx.beginPath();
              ctx.moveTo(cx - stWTop, stTopY);
              ctx.lineTo(cx + stWTop, stTopY);
              ctx.lineTo(cx + stWBot, stopperBot);
              ctx.lineTo(cx - stWBot, stopperBot);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = dark ? 'rgba(255,237,213,0.45)' : 'rgba(69,26,3,0.55)';
              ctx.lineWidth = 1.2;
              ctx.stroke();

              // Caption
              ctx.fillStyle = dark ? '#94a3b8' : '#475569';
              ctx.font = '600 10.5px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('Lan tỏa chiếm toàn bộ bình', cx, yTopRow + ch - 13);
            }

            // =====================================================
            // ROW 2 (VI MÔ — PHÂN TỬ H₂O): Mạng tinh thể | Lỏng | Khí
            // =====================================================

            // --- (1,0) MICRO: Mạng tinh thể nước đá ---
            drawCard(ctx, xCols[0], yBotRow, cw, ch, 'Cấu trúc nước đá', 'Vi mô · H₂O', accIce, dark);
            {
              const ix = xCols[0] + 12, iy = yBotRow + 36, iw = cw - 24, ih = ch - 62;
              rrect(ctx, ix, iy, iw, ih, 10);
              ctx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(224,242,254,0.38)';
              ctx.fill();
              ctx.strokeStyle = accIce + '44'; ctx.lineWidth = 1; ctx.stroke();

              const colsN = 4, rowsN = 3;
              const nodes = [];
              for (let r = 0; r < rowsN; r++) {
                for (let c = 0; c < colsN; c++) {
                  const nx = ix + iw * ((c + 0.5) / colsN);
                  const ny = iy + ih * ((r + 0.5) / rowsN) + (c % 2 ? 7 : -7);
                  const jx = Math.sin(tt * 9 + r * 2.1 + c * 3.7) * vib;
                  const jy = Math.cos(tt * 8 + r * 3.4 + c * 1.9) * vib;
                  nodes.push({ x: nx + jx, y: ny + jy, r, c, ang: (r + c) * 0.55 + Math.sin(tt * 6 + c) * 0.08 * (vib / 2) });
                }
              }

              // Dashed hydrogen bonds connecting neighbors
              ctx.save();
              ctx.strokeStyle = dark ? 'rgba(56,189,248,0.48)' : 'rgba(2,132,199,0.45)';
              ctx.lineWidth = 1.25;
              ctx.setLineDash([3, 3]);
              for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                if (a.c + 1 < colsN) {
                  const b = nodes[i + 1];
                  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
                if (a.r + 1 < rowsN) {
                  const b = nodes[i + colsN];
                  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
              }
              ctx.setLineDash([]);
              ctx.restore();

              nodes.forEach(n => drawH2O(ctx, n.x, n.y, n.ang, 0.92, dark));

              ctx.fillStyle = dark ? '#94a3b8' : '#475569';
              ctx.font = '600 10.5px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('Liên kết H bền · dao động quanh VTCB', xCols[0] + cw / 2, yBotRow + ch - 13);
            }

            // --- (1,1) MICRO: Nước lỏng ---
            drawCard(ctx, xCols[1], yBotRow, cw, ch, 'Cấu trúc nước lỏng', 'Vi mô · H₂O', accWater, dark);
            {
              const ix = xCols[1] + 12, iy = yBotRow + 36, iw = cw - 24, ih = ch - 62;
              rrect(ctx, ix, iy, iw, ih, 10);
              ctx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(204,251,241,0.34)';
              ctx.fill();
              ctx.strokeStyle = accWater + '44'; ctx.lineWidth = 1; ctx.stroke();

              // Transient hydrogen bonds between nearby molecules
              ctx.save();
              ctx.strokeStyle = dark ? 'rgba(45,212,191,0.36)' : 'rgba(13,148,136,0.35)';
              ctx.lineWidth = 1.1;
              ctx.setLineDash([2.5, 3]);
              for (let i = 0; i < liqMols.length; i++) {
                const ax = ix + liqMols[i].x * iw, ay = iy + liqMols[i].y * ih;
                for (let j = i + 1; j < liqMols.length; j++) {
                  const bx = ix + liqMols[j].x * iw, by = iy + liqMols[j].y * ih;
                  if (Math.hypot(bx - ax, by - ay) < Math.min(iw, ih) * 0.28) {
                    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
                  }
                }
              }
              ctx.setLineDash([]);
              ctx.restore();

              liqMols.forEach(m => drawH2O(ctx, ix + m.x * iw, iy + m.y * ih, m.ang, 0.90, dark));

              ctx.fillStyle = dark ? '#94a3b8' : '#475569';
              ctx.font = '600 10.5px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('Gần nhau · trượt và xoay linh hoạt', xCols[1] + cw / 2, yBotRow + ch - 13);
            }

            // --- (1,2) MICRO: Hơi nước (Khí) ---
            drawCard(ctx, xCols[2], yBotRow, cw, ch, 'Cấu trúc hơi nước', 'Vi mô · H₂O', accSteam, dark);
            {
              const ix = xCols[2] + 12, iy = yBotRow + 36, iw = cw - 24, ih = ch - 62;
              rrect(ctx, ix, iy, iw, ih, 10);
              ctx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(255,237,213,0.34)';
              ctx.fill();
              ctx.strokeStyle = accSteam + '44'; ctx.lineWidth = 1; ctx.stroke();

              // Motion trails for fast gas molecules
              gasMols.forEach(m => {
                if (m.trail.length > 1) {
                  ctx.save();
                  ctx.strokeStyle = dark ? 'rgba(251,146,60,0.42)' : 'rgba(234,88,12,0.35)';
                  ctx.lineWidth = 1.1;
                  ctx.lineCap = 'round';
                  ctx.beginPath();
                  m.trail.forEach((pt, idx) => {
                    const tx = ix + pt.x * iw, ty = iy + pt.y * ih;
                    if (idx === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
                  });
                  ctx.stroke();
                  ctx.restore();
                }
                drawH2O(ctx, ix + m.x * iw, iy + m.y * ih, m.ang, 0.48, dark);
              });

              ctx.fillStyle = dark ? '#94a3b8' : '#475569';
              ctx.font = '600 10.5px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('Rất xa nhau · chuyển động hỗn loạn nhanh', xCols[2] + cw / 2, yBotRow + ch - 13);
            }

            // Phase transition bridge arrows (KNTT 12 — Bài 1: Sự chuyển thể)
            if (showTransitions) {
              const drawPairArrow = (xLeft, xRight, cy, topLabel, botLabel, colHot, colCold) => {
                const arrowFn = (x1, y1, x2, y2, color) => {
                  if (window.DrawKit && typeof window.DrawKit.arrow === 'function') {
                    window.DrawKit.arrow(ctx, x1, y1, x2, y2, { color, lineWidth: 2, headSize: 6 });
                    return;
                  }
                  const ang = Math.atan2(y2 - y1, x2 - x1);
                  ctx.save();
                  ctx.strokeStyle = color;
                  ctx.fillStyle = color;
                  ctx.lineWidth = 2;
                  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
                  ctx.beginPath();
                  ctx.moveTo(x2, y2);
                  ctx.lineTo(x2 - 6 * Math.cos(ang - 0.5), y2 - 6 * Math.sin(ang - 0.5));
                  ctx.lineTo(x2 - 6 * Math.cos(ang + 0.5), y2 - 6 * Math.sin(ang + 0.5));
                  ctx.closePath(); ctx.fill();
                  ctx.restore();
                };
                const pillW = Math.max(82, Math.min(118, cw * 0.44));
                const mx = (xLeft + xRight) / 2;
                ctx.save();
                rrect(ctx, mx - pillW / 2, cy - 23, pillW, 46, 10);
                ctx.fillStyle = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.95)';
                ctx.fill();
                ctx.strokeStyle = dark ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.14)';
                ctx.lineWidth = 1.1;
                ctx.stroke();

                ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = colHot;
                ctx.fillText(topLabel, mx, cy - 13);
                arrowFn(mx - pillW * 0.34, cy - 4, mx + pillW * 0.34, cy - 4, colHot);

                arrowFn(mx + pillW * 0.34, cy + 5, mx - pillW * 0.34, cy + 5, colCold);
                ctx.fillStyle = colCold;
                ctx.fillText(botLabel, mx, cy + 14.5);
                ctx.restore();
              };

              const yMid = yTopRow + ch * 0.52;
              drawPairArrow(xCols[0] + cw, xCols[1], yMid, 'Nóng chảy (+Q)', 'Đông đặc (−Q)', dark ? '#fb923c' : '#ea580c', dark ? '#38bdf8' : '#0284c7');
              drawPairArrow(xCols[1] + cw, xCols[2], yMid, 'Hoá hơi (+Q)', 'Ngưng tụ (−Q)', dark ? '#fb923c' : '#ea580c', dark ? '#2dd4bf' : '#0d9488');

              // Compact sublimation/deposition note bar at very bottom center
              const noteW = Math.min(340, w - pad * 2);
              const nx = (w - noteW) / 2;
              const ny = yTopRow + ch + gap / 2 - 11;
              ctx.save();
              rrect(ctx, nx, ny, noteW, 22, 11);
              ctx.fillStyle = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)';
              ctx.fill();
              ctx.strokeStyle = dark ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.12)';
              ctx.lineWidth = 1;
              ctx.stroke();
              ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('Rắn sang Khí: Thăng hoa (+Q)  |  Khí sang Rắn: Ngưng kết (−Q)', w / 2, ny + 11.5);
              ctx.restore();
            }

            api.setReadout('ice', `${Math.round(st.iceC)} °C (${Math.round(st.iceK)} K)`, accIce);
            api.setReadout('liq', `${Math.round(st.liqC)} °C (${Math.round(st.liqK)} K)`, accWater);
            api.setReadout('gas', `${Math.round(st.gasC)} °C (${Math.round(st.gasK)} K)`, accSteam);
            api.setStatus(`Mức nhiệt ${level}% — Nước đá: ${Math.round(st.iceC)} °C · Nước lỏng: ${Math.round(st.liqC)} °C · Hơi nước: ${Math.round(st.gasC)} °C`);
          }
        };
      }
    },
    {
      id: 'maxwell_speed', grade: '12', topic: __t('s.8e393423'),
      title: __t('s.2c5dc964'),
      hint: __t('s.eaf13caf'),
      formulas: [
        __t('s.d0b97553'),
        __t('s.4e5ac6f7'),
        __t('s.e771655e')
      ],
      guide: __t('s.c4cc8782'),
      create(api) {
        let T = 300, M = 0.028, fixedY = true, showRef = true, showSpeeds = true;
        const R = 8.314;
        const GASES = {
          '0.002': 'H₂ (2 g/mol)',
          '0.004': 'He (4 g/mol)',
          '0.028': 'N₂ (28 g/mol)',
          '0.032': 'O₂ (32 g/mol)',
          '0.044': 'CO₂ (44 g/mol)'
        };

        const sT = api.addSlider({ label: __t('s.a66008ba'), min: 100, max: 1000, step: 10, value: T, unit: 'K', decimals: 0, onChange: v => T = v });
        const sGas = api.addSelect({
          label: __t('s.8a4d6855'), value: '0.028',
          options: Object.entries(GASES).map(([value, label]) => ({ value, label })),
          onChange: v => M = parseFloat(v)
        });
        api.addToggle({ label: __t('s.1ba1168a'), checked: fixedY, onChange: v => fixedY = v });
        api.addToggle({ label: __t('s.f4f02c05'), checked: showRef, onChange: v => showRef = v });
        api.addToggle({ label: __t('s.a2aac036'), checked: showSpeeds, onChange: v => showSpeeds = v });

        api.addReadout('vp', __t('s.13c2a6d7'));
        api.addReadout('vavg', __t('s.e1d8de4b'));
        api.addReadout('vrms', __t('s.97d0f961'));

        function fMaxwell(v, temp, molarMass) {
          const a = molarMass / (2 * Math.PI * R * temp);
          return 4 * Math.PI * Math.pow(a, 1.5) * v * v * Math.exp((-molarMass * v * v) / (2 * R * temp));
        }

        function niceVMax(molarMass) {
          if (molarMass <= 0.0025) return 5600; // H2
          if (molarMass <= 0.006) return 4000;  // He
          if (molarMass <= 0.035) return 1800;  // N2, O2
          return 1500;                          // CO2
        }

        return {
          reset() {
            T = 300; M = 0.028; fixedY = true; showRef = true; showSpeeds = true;
            if (sT && sT.set) sT.set(300);
            if (sGas && sGas.set) sGas.set('0.028');
          },
          update() {},
          draw(ctx, w, h) {
            const col = C();
            const light = col.light;

            ctx.fillStyle = col.bg;
            ctx.fillRect(0, 0, w, h);

            drawBoxPanel(ctx, 18, 18, w - 36, h - 36, __t('s.98df1c8c', GASES[String(M)] || __t('s.8ce20f05'), T));

            const ox = 66, oy = h - 58;
            const pw = Math.max(180, w - 104);
            const ph = Math.max(150, h - 128);

            const vp = Math.sqrt((2 * R * T) / M);
            const vavg = Math.sqrt((8 * R * T) / (Math.PI * M));
            const vrms = Math.sqrt((3 * R * T) / M);

            const vMax = niceVMax(M);
            // Reference peak at 150 K gives a stable Y-axis so raising T visibly flattens & shifts the curve!
            const peakCur = fMaxwell(vp, T, M);
            const refTempForScale = fixedY ? 160 : T;
            const vpScale = Math.sqrt((2 * R * refTempForScale) / M);
            const yMax = Math.max(peakCur * 1.16, fMaxwell(vpScale, refTempForScale, M) * 1.10);

            const mx = v => ox + (v / vMax) * pw;
            const my = f => oy - (f / yMax) * ph;

            // Subtle gridlines + ticks
            ctx.save();
            ctx.strokeStyle = col.grid;
            ctx.fillStyle = col.dim;
            ctx.lineWidth = 1;
            ctx.font = '600 10px system-ui, -apple-system, sans-serif';

            const nx = 6;
            ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            for (let i = 0; i <= nx; i++) {
              const vTick = Math.round((vMax * i) / nx / 50) * 50;
              const xx = mx(vTick);
              if (i > 0) {
                ctx.beginPath(); ctx.moveTo(xx, oy); ctx.lineTo(xx, oy - ph); ctx.stroke();
              }
              ctx.fillText(`${vTick}`, xx, oy + 7);
            }

            const ny = 5;
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            for (let i = 1; i <= ny; i++) {
              const fTick = (yMax * i) / ny;
              const yy = my(fTick);
              ctx.beginPath(); ctx.moveTo(ox, yy); ctx.lineTo(ox + pw, yy); ctx.stroke();
              ctx.fillText(fmt(fTick * 1000, 2), ox - 8, yy);
            }
            ctx.restore();

            drawAxes(ctx, ox, oy, pw, ph, 'v (m/s)', 'f(v) ×10⁻³ s/m');

            // Ghost reference curve at T = 300 K
            if (showRef && Math.abs(T - 300) >= 10) {
              ctx.save();
              ctx.strokeStyle = light ? 'rgba(100,116,139,0.62)' : 'rgba(148,163,184,0.58)';
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              for (let i = 0; i <= 140; i++) {
                const v = (i / 140) * vMax;
                const yy = clamp(my(fMaxwell(v, 300, M)), oy - ph, oy);
                if (i === 0) ctx.moveTo(mx(v), yy); else ctx.lineTo(mx(v), yy);
              }
              ctx.stroke();
              ctx.setLineDash([]);
              const vp300 = Math.sqrt((2 * R * 300) / M);
              const ly300 = clamp(my(fMaxwell(vp300, 300, M)) - 10, oy - ph + 10, oy - 16);
              drawLabel(ctx, __t('s.068a7a8d'), mx(vp300), ly300, col.dim, false, 'center');
              ctx.restore();
            }

            // Main shaded area
            ctx.save();
            const areaGrad = ctx.createLinearGradient(0, oy - ph, 0, oy);
            areaGrad.addColorStop(0, light ? 'rgba(2,132,199,0.28)' : 'rgba(56,189,248,0.28)');
            areaGrad.addColorStop(1, light ? 'rgba(2,132,199,0.03)' : 'rgba(56,189,248,0.02)');
            ctx.fillStyle = areaGrad;
            ctx.beginPath();
            ctx.moveTo(mx(0), oy);
            for (let i = 0; i <= 160; i++) {
              const v = (i / 160) * vMax;
              ctx.lineTo(mx(v), my(fMaxwell(v, T, M)));
            }
            ctx.lineTo(mx(vMax), oy);
            ctx.closePath();
            ctx.fill();

            // Main curve stroke
            ctx.strokeStyle = col.cyan;
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i <= 160; i++) {
              const v = (i / 160) * vMax;
              const px = mx(v), py = my(fMaxwell(v, T, M));
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();

            // Characteristic speed markers: v_p < v_avg < v_rms
            if (showSpeeds) {
              const marks = [
                { v: vp, lbl: `vₚ`, full: `vₚ = ${fmt(vp, 0)}`, color: col.accent, dy: 0 },
                { v: vavg, lbl: `v̄`, full: `v̄ = ${fmt(vavg, 0)}`, color: col.amber, dy: 16 },
                { v: vrms, lbl: `v_rms`, full: `v_rms = ${fmt(vrms, 0)}`, color: col.coral, dy: 32 }
              ];
              marks.forEach(mk => {
                if (mk.v > vMax) return;
                const x = mx(mk.v);
                const yCurve = my(fMaxwell(mk.v, T, M));
                ctx.save();
                ctx.strokeStyle = mk.color;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([4, 3]);
                ctx.beginPath(); ctx.moveTo(x, oy); ctx.lineTo(x, yCurve); ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = mk.color;
                ctx.beginPath(); ctx.arc(x, yCurve, 4.2, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = light ? '#ffffff' : '#0f172a';
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.restore();
              });

              // Compact legend box top-right (zero overlapping labels!)
              const lgW = 192, lgH = 82;
              const lgX = ox + pw - lgW - 8;
              const lgY = oy - ph + 8;
              ctx.save();
              drawRoundRect(ctx, lgX, lgY, lgW, lgH, 8);
              ctx.fillStyle = light ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)';
              ctx.fill();
              ctx.strokeStyle = col.border;
              ctx.lineWidth = 1;
              ctx.stroke();

              marks.forEach((mk, idx) => {
                const ry = lgY + 18 + idx * 22;
                ctx.fillStyle = mk.color;
                ctx.beginPath(); ctx.arc(lgX + 14, ry, 4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = col.text;
                ctx.font = '700 11.5px system-ui, -apple-system, sans-serif';
                ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
                ctx.fillText(mk.full + ' m/s', lgX + 26, ry);
              });
              ctx.restore();
            }

            api.setReadout('vp', `${fmt(vp, 0)} m/s`, col.accent);
            api.setReadout('vavg', `${fmt(vavg, 0)} m/s`, col.amber);
            api.setReadout('vrms', `${fmt(vrms, 0)} m/s`, col.coral);
            api.setStatus(
              __t('s.2ae4fe4f', GASES[String(M)] || '', T) +
              `v<sub>p</sub> = <strong>${fmt(vp, 0)}</strong> &lt; v̄ = <strong>${fmt(vavg, 0)}</strong> &lt; v<sub>rms</sub> = <strong>${fmt(vrms, 0)} m/s</strong>.`
            );
          }
        };
      }
    },

    // ---------- 17. KHINH KHÍ CẦU & ĐIỀU KIỆN BAY LÊN ----------
    {
      id: 'hot_air_balloon', grade: '12', topic: __t('hab.topic'),
      freeTime: true,
      title: __t('hab.title'),
      hint: __t('hab.hint'),
      formulas: ['pV = nRT,  ρ = pM / RT', 'Fₐ = ρ₀ · V · g', 'P = (m₀ + ρV)g'],
      guide: __t('hab.guide'),
      create(api) {
        const P_ATM = 101300;  // Pa
        const M_AIR = 0.029;   // kg/mol
        const R_GAS = 8.314;   // J/(mol·K)
        const G = 9.8;         // m/s²
        const LAPSE_RATE = 0.0065; // °C/m (6.5 °C/km, chuẩn khí quyển ISA)
        const T_TROPOPAUSE = -56.5; // °C

        let T0C = 27;          // °C outside at ground (h = 0)
        let TC = 105;          // °C inside
        let V = 2000;          // m³
        let m0 = 380;          // kg (envelope + basket + pilot)
        let extTempMode = 'const'; // 'const' | 'lapse'
        let alt = 0;           // m altitude (unlimited upward!)
        let vel = 0;           // m/s vertical velocity
        let simT = 0;
        let showMolecules = true;
        let showForces = true;

        // Seeded drifting clouds (wrap both horizontally & vertically as balloon climbs)
        const clouds = [
          { x: 0.14, y: 0.14, s: 1.08, spd: 0.011, p: 0.52 },
          { x: 0.58, y: 0.08, s: 0.86, spd: 0.008, p: 0.36 },
          { x: 0.84, y: 0.28, s: 1.16, spd: 0.014, p: 0.65 },
          { x: 0.32, y: 0.42, s: 0.74, spd: 0.006, p: 0.42 },
          { x: 0.72, y: 0.62, s: 0.96, spd: 0.009, p: 0.56 },
          { x: 0.20, y: 0.78, s: 0.82, spd: 0.012, p: 0.48 }
        ];
        const stars = Array.from({ length: 36 }, (_, i) => ({
          x: ((i * 73.13) % 100) / 100,
          y: ((i * 41.77) % 100) / 100,
          r: 0.8 + (i % 3) * 0.55,
          ph: i * 1.9
        }));
        const mols = Array.from({ length: 42 }, (_, i) => ({
          a: (i * 2.39996) % (Math.PI * 2),
          r: Math.sqrt((i + 0.5) / 42) * 0.82,
          ph: i * 1.13
        }));

        const sTC = api.addSlider({ label: __t('hab.ctrl.T'), min: 20, max: 180, step: 1, value: TC, unit: '°C', decimals: 0, onChange: v => { TC = v; } });
        const sT0 = api.addSlider({ label: __t('hab.ctrl.T0'), min: 0, max: 45, step: 1, value: T0C, unit: '°C', decimals: 0, onChange: v => { T0C = v; } });
        const selExtMode = api.addSelect({
          label: __t('hab.ctrl.extMode'),
          value: extTempMode,
          options: [
            { value: 'const', label: __t('hab.ext.const') },
            { value: 'lapse', label: __t('hab.ext.lapse') }
          ],
          onChange: v => { extTempMode = v === 'lapse' ? 'lapse' : 'const'; }
        });
        const sV = api.addSlider({ label: __t('hab.ctrl.V'), min: 800, max: 4000, step: 100, value: V, unit: 'm³', decimals: 0, onChange: v => { V = v; } });
        const sM0 = api.addSlider({ label: __t('hab.ctrl.m0'), min: 150, max: 850, step: 10, value: m0, unit: 'kg', decimals: 0, onChange: v => { m0 = v; } });
        api.addToggle({ label: __t('hab.ctrl.mol'), checked: true, onChange: v => { showMolecules = v; } });
        api.addToggle({ label: __t('hab.ctrl.forces'), checked: true, onChange: v => { showForces = v; } });

        const getOutsideTempC = (h = alt) => (
          extTempMode === 'lapse' ? Math.max(T_TROPOPAUSE, T0C - LAPSE_RATE * h) : T0C
        );

        const calcState = () => {
          const T0EffC = getOutsideTempC(alt);
          const T0K = T0EffC + 273.15;
          const TK = Math.max(T0K - 20, TC + 273.15);
          const rho0 = (P_ATM * M_AIR) / (R_GAS * T0K);
          const rho = (P_ATM * M_AIR) / (R_GAS * TK);
          const mAir = rho * V;
          const FA = rho0 * V * G;
          const P = (m0 + mAir) * G;
          const Fnet = FA - P;
          const acc = Fnet / Math.max(1, m0 + mAir);
          const denom = 1 - (m0 * R_GAS * T0K) / (P_ATM * M_AIR * V);
          const TghK = denom > 0.05 ? T0K / denom : Infinity;
          const TghC = isFinite(TghK) ? TghK - 273.15 : Infinity;
          return { T0EffC, T0K, TK, rho0, rho, mAir, FA, P, Fnet, acc, TghK, TghC };
        };

        api.addButtons([
          { label: __t('hab.btn.cool'), onClick: () => { alt = 0; vel = 0; TC = Math.max(20, Math.round(getOutsideTempC(0) + 10)); sTC.set(TC); } },
          { label: __t('hab.btn.hover'), onClick: () => {
            const st = calcState();
            if (isFinite(st.TghC)) {
              TC = clamp(Math.round(st.TghC), 20, 180);
              sTC.set(TC);
              vel = 0;
              if (alt < 25) alt = 42;
            }
          } },
          { label: __t('hab.btn.rise'), primary: true, onClick: () => {
            const st = calcState();
            TC = isFinite(st.TghC) ? clamp(Math.round(st.TghC + 30), 20, 180) : 150;
            sTC.set(TC);
          } }
        ]);

        api.addReadout('FA', __t('hab.ro.FA'));
        api.addReadout('P', __t('hab.ro.P'));
        api.addReadout('Tgh', __t('hab.ro.Tgh'));
        api.addReadout('rho', __t('hab.ro.rho'));

        const drawCloud = (ctx, cx, cy, sc, alpha = 0.90) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(sc, sc);
          ctx.globalAlpha = alpha;
          // Soft cloud bottom shadow
          ctx.fillStyle = 'rgba(186,230,253,0.75)';
          ctx.beginPath();
          ctx.ellipse(2, 12, 34, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-22, 4, 15, 0, Math.PI * 2);
          ctx.arc(0, -6, 22, 0, Math.PI * 2);
          ctx.arc(24, 3, 17, 0, Math.PI * 2);
          ctx.arc(10, 8, 15, 0, Math.PI * 2);
          ctx.arc(-10, 8, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };

        const drawVecTag = (ctx, x, y, main, sub, color) => {
          ctx.save();
          ctx.fillStyle = color;
          ctx.strokeStyle = color;
          ctx.font = 'italic 700 14px "Be Vietnam Pro", system-ui, sans-serif';
          const mw = ctx.measureText(main).width;
          const hasSub = !!sub;
          const sw = hasSub ? 8 : 0;
          const tot = mw + sw;
          const x0 = x - tot / 2;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(main, x0, y);
          if (hasSub) {
            ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillText(sub, x0 + mw + 1, y + 4.5);
          }
          // Crisp vector arrow centered over main letter
          const ay = y - 11;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x0, ay);
          ctx.lineTo(x0 + mw, ay);
          ctx.moveTo(x0 + mw - 3.2, ay - 2.6);
          ctx.lineTo(x0 + mw, ay);
          ctx.lineTo(x0 + mw - 3.2, ay + 2.6);
          ctx.stroke();
          ctx.restore();
        };

        const drawPill = (ctx, x, y, text, fg, bg, border) => {
          ctx.save();
          ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
          const tw = ctx.measureText(text).width + 14;
          drawRoundRect(ctx, x - tw / 2, y - 10, tw, 20, 10);
          ctx.fillStyle = bg; ctx.fill();
          if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1.2; ctx.stroke(); }
          ctx.fillStyle = fg;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, x, y + 0.5);
          ctx.restore();
        };

        const drawBalloon = (ctx, bx, by, scale, st, heatFrac, t) => {
          ctx.save();
          ctx.translate(bx, by);
          ctx.scale(scale, scale);

          const sway = Math.sin(t * 1.15) * (alt > 2 ? 0.042 : 0.014);
          ctx.rotate(sway);

          // Suspension ropes from skirt ring to basket
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-14, 24); ctx.lineTo(-14, 52);
          ctx.moveTo(14, 24); ctx.lineTo(14, 52);
          ctx.moveTo(-6, 24); ctx.lineTo(-9, 52);
          ctx.moveTo(6, 24); ctx.lineTo(9, 52);
          ctx.stroke();

          // Sandbags hanging on basket sides
          ctx.fillStyle = '#a16207';
          ctx.beginPath(); ctx.ellipse(-20, 62, 3.5, 5, 0.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(20, 62, 3.5, 5, -0.2, 0, Math.PI * 2); ctx.fill();

          // Friendly pilot silhouette peeking out
          ctx.fillStyle = '#fde68a';
          ctx.beginPath(); ctx.arc(-4, 46, 4.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#334155';
          ctx.beginPath(); ctx.arc(-4, 52, 4.8, Math.PI, 0); ctx.fill();

          // Woven wicker basket
          const bGrad = ctx.createLinearGradient(-18, 52, 18, 72);
          bGrad.addColorStop(0, '#d97706');
          bGrad.addColorStop(0.5, '#b45309');
          bGrad.addColorStop(1, '#78350f');
          ctx.fillStyle = bGrad;
          drawRoundRect(ctx, -18, 52, 36, 20, 4);
          ctx.fill();
          ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(69,26,3,0.45)'; ctx.lineWidth = 1;
          for (let wy = 57; wy <= 67; wy += 5) {
            ctx.beginPath(); ctx.moveTo(-17, wy); ctx.lineTo(17, wy); ctx.stroke();
          }
          for (let wx = -11; wx <= 11; wx += 7) {
            ctx.beginPath(); ctx.moveTo(wx, 53); ctx.lineTo(wx, 71); ctx.stroke();
          }
          ctx.fillStyle = '#92400e';
          drawRoundRect(ctx, -20, 50, 40, 4.5, 2);
          ctx.fill();

          // Burner frame & nozzle
          ctx.fillStyle = '#334155';
          drawRoundRect(ctx, -6, 36, 12, 6, 2);
          ctx.fill();

          // Animated propane burner flame
          if (heatFrac > 0.08) {
            const fLen = (12 + heatFrac * 24) * (0.88 + 0.16 * Math.sin(t * 16));
            const fW = 5 + heatFrac * 6;
            const fg = ctx.createRadialGradient(0, 32 - fLen * 0.4, 2, 0, 32 - fLen * 0.35, fLen * 0.85);
            fg.addColorStop(0, 'rgba(255,255,255,0.98)');
            fg.addColorStop(0.28, 'rgba(253,224,71,0.95)');
            fg.addColorStop(0.65, 'rgba(249,115,22,0.82)');
            fg.addColorStop(1, 'rgba(239,68,68,0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.moveTo(0, 36 - fLen);
            ctx.quadraticCurveTo(fW, 24, 3.5, 36);
            ctx.lineTo(-3.5, 36);
            ctx.quadraticCurveTo(-fW, 24, 0, 36 - fLen);
            ctx.fill();
          }

          // Envelope outer teardrop path
          const envPath = () => {
            ctx.beginPath();
            ctx.moveTo(-16, 24);
            ctx.bezierCurveTo(-24, 6, -56, -16, -58, -50);
            ctx.bezierCurveTo(-60, -86, -32, -108, 0, -108);
            ctx.bezierCurveTo(32, -108, 60, -86, 58, -50);
            ctx.bezierCurveTo(56, -16, 24, 6, 16, 24);
            ctx.closePath();
          };

          ctx.save();
          envPath();
          ctx.clip();

          // Warm cream base
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(-70, -120, 140, 160);

          // Colorful vertical balloon gores
          const stripes = [
            { x0: -60, x1: -34, c: '#ef4444' },
            { x0: -34, x1: -14, c: '#f59e0b' },
            { x0: -14, x1: 14,  c: '#fef08a' },
            { x0: 14,  x1: 34,  c: '#0ea5e9' },
            { x0: 34,  x1: 60,  c: '#ef4444' }
          ];
          stripes.forEach(s => {
            ctx.fillStyle = s.c;
            ctx.beginPath();
            ctx.moveTo(s.x0 * 0.28, 28);
            ctx.bezierCurveTo(s.x0 * 0.85, -10, s.x0 * 1.05, -62, s.x0 * 0.4, -112);
            ctx.lineTo(s.x1 * 0.4, -112);
            ctx.bezierCurveTo(s.x1 * 1.05, -62, s.x1 * 0.85, -10, s.x1 * 0.28, 28);
            ctx.closePath();
            ctx.fill();
          });

          // Horizontal decorative band
          ctx.fillStyle = '#0f766e';
          ctx.fillRect(-66, -54, 132, 12);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(-66, -52, 132, 1.8);
          ctx.fillRect(-66, -45.8, 132, 1.8);

          // Internal burner glow
          const glowG = ctx.createRadialGradient(0, 14, 4, 0, -28, 92);
          glowG.addColorStop(0, `rgba(254,240,138,${0.18 + heatFrac * 0.46})`);
          glowG.addColorStop(0.5, `rgba(249,115,22,${0.08 + heatFrac * 0.22})`);
          glowG.addColorStop(1, 'rgba(249,115,22,0)');
          ctx.fillStyle = glowG;
          ctx.fillRect(-70, -120, 140, 160);

          // Animated air molecules inside (drawn BEFORE temperature pill so text stays razor sharp!)
          if (showMolecules) {
            const densityRatio = clamp(st.rho / st.rho0, 0.55, 1.0);
            const activeCount = Math.round(12 + (densityRatio - 0.55) / 0.45 * (mols.length - 12));
            const speedMul = 0.8 + heatFrac * 2.2;
            for (let i = 0; i < activeCount; i++) {
              const m = mols[i];
              const mx = Math.cos(m.a + t * 0.4 * speedMul) * m.r * 46 + Math.sin(t * 2.1 * speedMul + m.ph) * 4;
              const my = -46 + Math.sin(m.a + t * 0.55 * speedMul) * m.r * 42 + Math.cos(t * 2.4 * speedMul + m.ph) * 4;
              ctx.fillStyle = heatFrac > 0.45 ? 'rgba(255,255,255,0.82)' : 'rgba(15,23,42,0.45)';
              ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
            }
          }

          // 3D specular highlight & lower-right shading
          const spec = ctx.createRadialGradient(-24, -72, 4, -20, -64, 52);
          spec.addColorStop(0, 'rgba(255,255,255,0.42)');
          spec.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = spec;
          ctx.fillRect(-70, -120, 140, 160);

          const shd = ctx.createLinearGradient(-50, -50, 58, 12);
          shd.addColorStop(0, 'rgba(15,23,42,0)');
          shd.addColorStop(0.75, 'rgba(15,23,42,0.08)');
          shd.addColorStop(1, 'rgba(15,23,42,0.32)');
          ctx.fillStyle = shd;
          ctx.fillRect(-70, -120, 140, 160);

          ctx.restore();

          // Crisp envelope outline & mouth collar
          envPath();
          ctx.strokeStyle = 'rgba(120,53,15,0.58)';
          ctx.lineWidth = 1.9;
          ctx.stroke();

          ctx.fillStyle = '#475569';
          drawRoundRect(ctx, -17, 22, 34, 5, 2.5);
          ctx.fill();

          // Solid crisp temperature pill sitting cleanly over the teal band (zero overlap with molecules!)
          drawPill(ctx, 0, -48, `T = ${Math.round(TC)}°C`, '#ffffff', '#0f766e', '#fde047');

          ctx.restore();
        };

        return {
          reset() {
            T0C = 27; TC = 105; V = 2000; m0 = 380; extTempMode = 'const';
            alt = 0; vel = 0; simT = 0;
            sTC.set(TC); sT0.set(T0C); sV.set(V); sM0.set(m0); selExtMode.set('const');
          },
          update(dt) {
            const cdt = Math.min(dt, 0.05);
            simT += cdt;
            const st = calcState();
            const drag = -vel * 0.72;
            const aEff = clamp(st.acc * 1.45, -4.5, 4.5) + drag;
            vel += aEff * cdt;
            alt += vel * cdt * 12;
            if (alt < 0) { alt = 0; if (vel < 0) vel = 0; }
            // No upper cap — balloon keeps rising forever!
          },
          draw(ctx, w, h) {
            const col = C();
            const st = calcState();
            const heatFrac = clamp((TC - st.T0EffC) / 130, 0, 1);

            // Smooth sky color progression as altitude climbs endlessly
            const deepFactor = clamp(alt / 500, 0, 1);
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            const topR = Math.round(lerp(2, 15, deepFactor));
            const topG = Math.round(lerp(132, 23, deepFactor));
            const topB = Math.round(lerp(199, 68, deepFactor));
            const midR = Math.round(lerp(125, 30, deepFactor));
            const midG = Math.round(lerp(211, 64, deepFactor));
            const midB = Math.round(lerp(252, 138, deepFactor));
            const botR = Math.round(lerp(224, 56, deepFactor));
            const botG = Math.round(lerp(242, 118, deepFactor));
            const botB = Math.round(lerp(254, 189, deepFactor));
            sky.addColorStop(0, `rgb(${topR},${topG},${topB})`);
            sky.addColorStop(0.56, `rgb(${midR},${midG},${midB})`);
            sky.addColorStop(1, `rgb(${botR},${botG},${botB})`);
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            // Faint twinkling stars at very high altitude
            if (deepFactor > 0.35) {
              const starAlpha = clamp((deepFactor - 0.35) / 0.55, 0, 0.85);
              ctx.save();
              stars.forEach(s => {
                const tw = 0.55 + 0.45 * Math.sin(simT * 2.4 + s.ph);
                ctx.fillStyle = `rgba(255,255,255,${starAlpha * tw})`;
                ctx.beginPath();
                ctx.arc(s.x * w, s.y * h * 0.72, s.r, 0, Math.PI * 2);
                ctx.fill();
              });
              ctx.restore();
            }

            // Radiant sun (drifts slowly upward off-center at very high altitude)
            const sunX = w * 0.84, sunY = h * 0.17 + clamp(alt * 0.04, 0, 42);
            const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 74);
            sg.addColorStop(0, '#fef9c3');
            sg.addColorStop(0.38, 'rgba(253,224,71,0.52)');
            sg.addColorStop(1, 'rgba(253,224,71,0)');
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.arc(sunX, sunY, 74, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();

            // Camera scroll math: from 0..55m balloon rises in viewport; >55m sky/clouds/ground scroll downward forever
            const pxPerM = Math.max(2.6, (h * 0.42) / 55);
            const camAlt = Math.max(0, alt - 55);
            const groundBaseY = h - 56;
            const groundY = groundBaseY + camAlt * pxPerM;

            // Infinite wrapping parallax clouds
            clouds.forEach(c => {
              const cx = ((c.x + simT * c.spd) % 1.24 - 0.12) * w;
              const cy = ((c.y * h + camAlt * pxPerM * c.p) % (h + 120) + (h + 120)) % (h + 120) - 60;
              drawCloud(ctx, cx, cy, c.s, lerp(0.92, 0.55, deepFactor));
            });

            // Ground, distant mountains, meadow, trees & launch pad (scroll smoothly off bottom!)
            const bx = w * 0.50;
            if (groundY < h + 110) {
              // Distant mountain silhouettes
              ctx.fillStyle = 'rgba(14,116,144,0.22)';
              ctx.beginPath();
              ctx.moveTo(0, groundY);
              ctx.lineTo(w * 0.16, groundY - 58);
              ctx.lineTo(w * 0.34, groundY - 18);
              ctx.lineTo(w * 0.56, groundY - 76);
              ctx.lineTo(w * 0.78, groundY - 22);
              ctx.lineTo(w * 0.92, groundY - 48);
              ctx.lineTo(w, groundY - 12);
              ctx.lineTo(w, h + 120); ctx.lineTo(0, h + 120); ctx.closePath();
              ctx.fill();

              // Rolling meadow
              const gGrad = ctx.createLinearGradient(0, groundY - 12, 0, groundY + 80);
              gGrad.addColorStop(0, '#4ade80');
              gGrad.addColorStop(0.5, '#22c55e');
              gGrad.addColorStop(1, '#15803d');
              ctx.fillStyle = gGrad;
              ctx.beginPath();
              ctx.moveTo(0, groundY + 6);
              ctx.quadraticCurveTo(w * 0.28, groundY - 18, w * 0.55, groundY + 2);
              ctx.quadraticCurveTo(w * 0.80, groundY + 18, w, groundY - 6);
              ctx.lineTo(w, h + 120); ctx.lineTo(0, h + 120); ctx.closePath();
              ctx.fill();

              // Wooden launch pad + soft shadow
              const padY = groundY + 10;
              ctx.fillStyle = 'rgba(15,23,42,0.18)';
              ctx.beginPath(); ctx.ellipse(bx, padY + 6, 42, 4.5, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#92400e';
              drawRoundRect(ctx, bx - 36, padY - 5, 72, 10, 3);
              ctx.fill();
              ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.2; ctx.stroke();

              // Trees
              const drawTree = (tx, ty, s) => {
                ctx.fillStyle = '#78350f';
                ctx.fillRect(tx - 2.5 * s, ty - 14 * s, 5 * s, 14 * s);
                ctx.fillStyle = '#15803d';
                ctx.beginPath(); ctx.arc(tx, ty - 18 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#22c55e';
                ctx.beginPath(); ctx.arc(tx - 4 * s, ty - 21 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
              };
              drawTree(w * 0.22, groundY + 2, 1.0);
              drawTree(w * 0.26, groundY + 6, 0.78);
              drawTree(w * 0.76, groundY + 8, 0.95);
              drawTree(w * 0.81, groundY + 4, 0.72);
            }

            // Balloon vertical screen position
            const bScale = 0.80 + ((V - 800) / 3200) * 0.40;
            const groundBasketCenterY = groundBaseY + 10 - 5 - 72 * bScale;
            const cruiseY = h * 0.49 + Math.sin(simT * 1.4) * (alt > 55 ? 4 : 0);
            const climbFrac = clamp(alt / 55, 0, 1);
            const by = lerp(groundBasketCenterY, cruiseY, climbFrac);

            drawBalloon(ctx, bx, by, bScale, st, heatFrac, simT);

            // Force vectors (Fₐ upward, P downward) — crisp subscript vector tags + value pills
            if (showForces) {
              const refF = Math.max(st.FA, st.P, 1);
              const lenFA = clamp((st.FA / refF) * 86, 30, 94);
              const lenP = clamp((st.P / refF) * 86, 30, 94);
              const vecCenterY = by - 46 * bScale;
              const xFA = bx - 96 * bScale;
              const xP = bx + 96 * bScale;
              const faBot = vecCenterY + lenFA * 0.45, faTop = vecCenterY - lenFA * 0.55;
              const pTop = vecCenterY - lenP * 0.45, pBot = vecCenterY + lenP * 0.55;

              drawArrow(ctx, xFA, faBot, xFA, faTop, '#0284c7', 3.4, 9);
              drawArrow(ctx, xP, pTop, xP, pBot, '#dc2626', 3.4, 9);
              drawVecTag(ctx, xFA, faTop - 16, 'F', 'A', '#0369a1');
              drawVecTag(ctx, xP, pTop - 16, 'P', '', '#b91c1c');
              drawPill(ctx, xFA, faBot + 18, `${fmt(st.FA / 1000, 2)} kN`, '#0369a1', 'rgba(240,249,255,0.94)', '#38bdf8');
              drawPill(ctx, xP, pBot + 18, `${fmt(st.P / 1000, 2)} kN`, '#991b1b', 'rgba(254,242,242,0.94)', '#f87171');
            }

            // Dynamic infinite scrolling altitude ruler card (left)
            const rX = 44, rTop = 82, rBot = h - 72;
            const spanM = 120;
            const centerM = Math.max(60, alt);
            const minM = centerM - spanM / 2;
            const maxM = centerM + spanM / 2;
            ctx.save();
            ctx.fillStyle = 'rgba(255,255,255,0.82)';
            drawRoundRect(ctx, 16, rTop - 22, 82, rBot - rTop + 58, 12);
            ctx.fill();
            ctx.strokeStyle = 'rgba(15,23,42,0.18)'; ctx.lineWidth = 1.2; ctx.stroke();

            ctx.strokeStyle = 'rgba(15,23,42,0.45)';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(rX, rTop); ctx.lineTo(rX, rBot); ctx.stroke();
            ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';

            const firstTick = Math.max(0, Math.ceil(minM / 30) * 30);
            for (let m = firstTick; m <= maxM; m += 30) {
              const frac = (m - minM) / spanM;
              const my = lerp(rBot, rTop, frac);
              ctx.beginPath(); ctx.moveTo(rX - 5, my); ctx.lineTo(rX + 5, my); ctx.stroke();
              ctx.fillText(`${m} m`, rX + 9, my);
            }
            const dotFrac = clamp((alt - minM) / spanM, 0, 1);
            const aY = lerp(rBot, rTop, dotFrac);
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(rX, aY, 4.8, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.3; ctx.stroke();

            // Live h & outside temperature pills at bottom of ruler card
            drawPill(ctx, 57, rBot + 20, `h = ${fmt(alt, 0)} m`, '#0f172a', '#e0f2fe', '#38bdf8');
            if (extTempMode === 'lapse') {
              drawPill(ctx, 57, rTop - 10, `T₀=${fmt(st.T0EffC, 1)}°C`, '#9a3412', '#ffedd5', '#fb923c');
            }
            ctx.restore();

            // Top status pill showing clear lift-off condition (clean subscripts, zero raw underscore!)
            const isRise = st.Fnet > 45;
            const isFall = st.Fnet < -45;
            const tghTxt = isFinite(st.TghC) ? `${fmt(st.TghC, 1)}°C` : '∞';
            const badgeText = isRise
              ? __t('hab.badge.rise', Math.round(TC), tghTxt)
              : isFall
                ? __t('hab.badge.fall', tghTxt)
                : __t('hab.badge.hover', tghTxt);
            const badgeCol = isRise ? '#15803d' : isFall ? '#b91c1c' : '#b45309';

            ctx.save();
            const bw = Math.min(w - 40, 460);
            drawRoundRect(ctx, (w - bw) / 2, 16, bw, 36, 18);
            ctx.fillStyle = 'rgba(255,255,255,0.94)';
            ctx.fill();
            ctx.strokeStyle = badgeCol;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = badgeCol;
            ctx.font = 'bold 12.5px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(badgeText, w / 2, 34);
            ctx.restore();

            // Readouts & status bar
            api.setReadout('FA', `${fmt(st.FA / 1000, 2)} kN`, col.cyan);
            api.setReadout('P', `${fmt(st.P / 1000, 2)} kN`, col.coral);
            api.setReadout('Tgh', isFinite(st.TghC) ? `${fmt(st.TghC, 1)} °C (${fmt(st.TghK, 1)} K)` : __t('hab.cantFly'), isRise ? col.accent : col.amber);
            api.setReadout('rho', `${fmt(st.rho, 3)} / ${fmt(st.rho0, 3)} kg/m³`, col.violet);
            const extInfo = extTempMode === 'lapse'
              ? __t('hab.extInfo.lapse', fmt(st.T0EffC, 1))
              : __t('hab.extInfo.const', fmt(st.T0EffC, 0));
            api.setStatus(
              isFinite(st.TghC)
                ? __t('hab.status.ok', (st.Fnet >= 0 ? '+' : '') + fmt(st.Fnet, 0), fmt(alt, 1), extInfo, fmt(st.TghC, 1))
                : __t('hab.status.heavy')
            );
          }
        };
      }
    }
];

