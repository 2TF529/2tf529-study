/* =========================================================
   js/sims/waves_electro.js — 9 mô phỏng Vật lý 11 (Dao động, Sóng & Điện)
   ========================================================= */
const SIMS_WAVES_ELECTRO = [
    // ---------- VẬT LÝ 11: DAO ĐỘNG ----------
    {
      id: 'shm', grade: '11', topic: __t('s.32e669f4'),
      title: __t('s.584bb0c2'),
      hint: __t('s.28ec40c5'),
      formulas: ['x = A·cos(ωt + φ)', 'v = −ωA·sin(ωt + φ)', 'a = −ω²x'],
      guide: __t('s.343b83cc'),
      create(api) {
        let A = 4, omega = 2, phi = 0, t = 0;
        api.addSlider({ label: __t('s.884d955e'), min: 1, max: 6, step: 0.5, value: A, unit: 'cm', onChange: v => A = v });
        api.addSlider({ label: __t('s.bed6570d'), min: 0.5, max: 5, step: 0.1, value: omega, unit: 'rad/s', onChange: v => omega = v });
        api.addSlider({ label: __t('s.5aacb32d'), min: -180, max: 180, step: 5, value: phi, unit: '°', decimals: 0, onChange: v => phi = v });
        api.addReadout('x', __t('s.5de1cf53'));
        api.addReadout('v', __t('s.97c4a721'));
        api.addReadout('a', __t('s.45726813'));
        api.addReadout('T', __t('s.daf7f0a3'));
        return {
          reset() { t = 0; },
          update(dt) { t += dt; },
          draw(ctx, w, h) {
            const col = C();
            const leftW = Math.min(310, w * 0.42);
            const theta = omega * t + deg2rad(phi);
            const xVal = A * Math.cos(theta), vVal = -omega * A * Math.sin(theta), aVal = -omega * omega * xVal;
            const phiStr = phi === 0 ? '' : (phi > 0 ? ` + ${phi}°` : ` − ${Math.abs(phi)}°`);

            // Split left column: top = Simple pendulum, bottom = Phase circle
            const pendH = Math.min((h - 44) * 0.44, 220);
            const pendY = 18;
            const circleY = pendY + pendH + 10;
            const circleH = h - 18 - circleY;

            // --- TOP LEFT: SYNCHRONIZED SIMPLE PENDULUM ---
            drawBoxPanel(ctx, 18, pendY, leftW, pendH, __t('s.e75178e7'));
            const cx = 18 + leftW / 2;
            const pivX = cx, pivY = pendY + 34;
            const L = Math.max(46, pendH - 68);
            const maxAng = deg2rad(8 + A * 4); // scales nicely from ~12° to ~32°
            const ang = maxAng * Math.cos(theta);
            const bobX = pivX + L * Math.sin(ang);
            const bobY = pivY + L * Math.cos(ang);

            // Pivot bracket
            ctx.fillStyle = col.metal;
            ctx.fillRect(pivX - 30, pivY - 7, 60, 7);
            // Vertical equilibrium line (VTCB)
            ctx.save();
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(pivX, pivY); ctx.lineTo(pivX, pivY + L + 14); ctx.stroke();
            ctx.restore();
            // Sweep arc
            ctx.save();
            ctx.strokeStyle = col.light ? 'rgba(5,150,105,0.35)' : 'rgba(0,230,118,0.3)';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(pivX, pivY, L, Math.PI / 2 - maxAng, Math.PI / 2 + maxAng);
            ctx.stroke();
            ctx.restore();
            // String
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(pivX, pivY); ctx.lineTo(bobX, bobY); ctx.stroke();
            // Brass pendulum bob with soft highlight
            ctx.save();
            const bg = ctx.createRadialGradient(bobX - 4, bobY - 4, 2, bobX, bobY, 13);
            bg.addColorStop(0, '#fef08a');
            bg.addColorStop(0.55, '#d97706');
            bg.addColorStop(1, '#78350f');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(bobX, bobY, 12, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(120,53,15,0.5)'; ctx.lineWidth = 1; ctx.stroke();
            ctx.restore();
            // Small tangent velocity arrow on pendulum bob
            const vScale = clamp(Math.abs(vVal) * 2.2, 0, 42) * Math.sign(vVal);
            if (Math.abs(vScale) > 5) {
              drawArrow(ctx, bobX, bobY, bobX + Math.cos(ang) * vScale, bobY - Math.sin(ang) * vScale, col.cyan, 2, 6);
            }
            // Labels on pendulum
            drawLabel(ctx, 'O', pivX, pendY + pendH - 12, col.dim, false, 'center');
            drawLabel(ctx, `−A`, pivX - L * Math.sin(maxAng) - 10, pivY + L * Math.cos(maxAng) + 12, col.dim, false, 'right');
            drawLabel(ctx, `+A`, pivX + L * Math.sin(maxAng) + 10, pivY + L * Math.cos(maxAng) + 12, col.dim, false, 'left');

            // --- BOTTOM LEFT: PHASE CIRCLE WITH cos / -cos / sin / -sin ---
            drawBoxPanel(ctx, 18, circleY, leftW, circleH, __t('s.1f6cfc10'));
            const R = Math.min((leftW - 104) * 0.5, (circleH - 86) * 0.5, 86);
            const cy = circleY + 26 + (circleH - 26) / 2;
            const px = cx + Math.cos(theta) * R, py = cy - Math.sin(theta) * R;

            // Circle & orthogonal axes with arrowheads
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
            drawArrow(ctx, cx - R - 18, cy, cx + R + 22, cy, col.axis, 1.3, 6);
            drawArrow(ctx, cx, cy + R + 18, cx, cy - R - 20, col.axis, 1.3, 6);

            // Axis trig & amplitude labels: +cos/+A, -cos/-A, +sin, -sin
            drawLabel(ctx, '+cos', cx + R + 26, cy - 3, col.accent, true, 'left');
            drawLabel(ctx, '+A', cx + R + 6, cy + 15, col.text, true, 'left');
            drawLabel(ctx, '−cos', cx - R - 22, cy - 3, col.accent, true, 'right');
            drawLabel(ctx, '−A', cx - R - 6, cy + 15, col.text, true, 'right');
            drawLabel(ctx, '+sin', cx, cy - R - 26, col.cyan, true, 'center');
            drawLabel(ctx, '−sin', cx, cy + R + 25, col.cyan, true, 'center');

            // Subtle angle arc for theta
            ctx.save();
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.4;
            ctx.beginPath();
            const angNorm = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            ctx.arc(cx, cy, Math.min(20, R * 0.3), 0, -angNorm, true);
            ctx.stroke();
            ctx.restore();

            // Projection lines onto both cos (x) and sin (y) axes
            ctx.save();
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(px, py); ctx.lineTo(px, cy);
            ctx.moveTo(px, py); ctx.lineTo(cx, py);
            ctx.stroke();
            ctx.restore();

            // Phasor vector & moving points
            drawArrow(ctx, cx, cy, px, py, col.amber, 2.2, 7);
            ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(px, cy, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = col.cyan; ctx.beginPath(); ctx.arc(cx, py, 4.5, 0, Math.PI * 2); ctx.fill();

            // --- RIGHT COLUMN: 3 SINE/COSINE GRAPHS WITH BASE EQUATION, VALUES & AMPLITUDE ---
            const gx = 18 + leftW + 14, gw = w - gx - 18, gh = (h - 52) / 3;
            const curves = [
              {
                title: __t('s.f13b9837'),
                expr: `x = A·cos(ωt + φ)  =  ${fmt(A, 1)}·cos(${fmt(omega, 1)}t${phiStr})`,
                amp: A,
                ampLabelPos: `+A (${fmt(A, 1)})`,
                ampLabelNeg: `−A (−${fmt(A, 1)})`,
                color: col.accent,
                fn: τ => A * Math.cos(omega * τ + deg2rad(phi)),
                max: 6
              },
              {
                title: __t('s.0cca8960'),
                expr: `v = −ωA·sin(ωt + φ)  =  −${fmt(omega * A, 1)}·sin(${fmt(omega, 1)}t${phiStr})`,
                amp: omega * A,
                ampLabelPos: `+ωA (${fmt(omega * A, 1)})`,
                ampLabelNeg: `−ωA (−${fmt(omega * A, 1)})`,
                color: col.cyan,
                fn: τ => -omega * A * Math.sin(omega * τ + deg2rad(phi)),
                max: Math.max(6, omega * A * 1.18)
              },
              {
                title: __t('s.ed7007f9'),
                expr: `a = −ω²A·cos(ωt + φ)  =  −${fmt(omega * omega * A, 1)}·cos(${fmt(omega, 1)}t${phiStr})`,
                amp: omega * omega * A,
                ampLabelPos: `+ω²A (${fmt(omega * omega * A, 1)})`,
                ampLabelNeg: `−ω²A (−${fmt(omega * omega * A, 1)})`,
                color: col.coral,
                fn: τ => -omega * omega * A * Math.cos(omega * τ + deg2rad(phi)),
                max: Math.max(10, omega * omega * A * 1.18)
              },
            ];
            const tSpan = 8;
            curves.forEach((cv, idx) => {
              const y0 = 18 + idx * (gh + 8);
              drawBoxPanel(ctx, gx, y0, gw, gh, cv.title);
              // Base equation + numeric equation cleanly above the waveform
              drawLabel(ctx, cv.expr, gx + gw - 14, y0 + 18, cv.color, true, 'right');

              const ox = gx + 76, oy = y0 + gh * 0.60, pw = gw - 90, ph = gh * 0.27;
              // Zero axis & amplitude dashed guide lines
              ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + pw, oy); ctx.stroke();
              for (let k = 1; k < 4; k++) {
                const tx = ox + (k / 4) * pw;
                ctx.beginPath(); ctx.moveTo(tx, oy - ph - 4); ctx.lineTo(tx, oy + ph + 4); ctx.stroke();
              }

              const ampYPos = oy - (cv.amp / cv.max) * ph;
              const ampYNeg = oy + (cv.amp / cv.max) * ph;
              ctx.save();
              ctx.strokeStyle = cv.color;
              ctx.globalAlpha = 0.38;
              ctx.lineWidth = 1.1;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(ox, ampYPos); ctx.lineTo(ox + pw, ampYPos);
              ctx.moveTo(ox, ampYNeg); ctx.lineTo(ox + pw, ampYNeg);
              ctx.stroke();
              ctx.restore();

              // Amplitude labels on the left of each graph
              ctx.save();
              ctx.font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.fillStyle = cv.color;
              ctx.textAlign = 'right';
              ctx.textBaseline = 'middle';
              ctx.fillText(cv.ampLabelPos, ox - 6, ampYPos);
              ctx.fillText(cv.ampLabelNeg, ox - 6, ampYNeg);
              ctx.fillStyle = col.dim;
              ctx.fillText('0', ox - 6, oy);
              ctx.restore();

              // Waveform
              ctx.strokeStyle = cv.color; ctx.lineWidth = 2.2; ctx.beginPath();
              for (let i = 0; i <= 140; i++) {
                const τ = t - tSpan + (i / 140) * tSpan;
                const val = cv.fn(τ);
                const sx = ox + (i / 140) * pw, sy = oy - (val / cv.max) * ph;
                i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
              }
              ctx.stroke();
              // Live tracking dot
              const curY = oy - (cv.fn(t) / cv.max) * ph;
              ctx.fillStyle = cv.color;
              ctx.beginPath(); ctx.arc(ox + pw, curY, 4.8, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = col.bg; ctx.lineWidth = 1.4; ctx.stroke();
            });

            api.setReadout('x', `${fmt(xVal)} cm`, col.accent);
            api.setReadout('v', `${fmt(vVal)} cm/s`, col.cyan);
            api.setReadout('a', `${fmt(aVal)} cm/s²`, col.coral);
            api.setReadout('T', `${fmt(2 * Math.PI / omega)} s`);
            api.setStatus(__t('s.9a262cdc', fmt(((rad2deg(theta) % 360) + 360) % 360, 0)));
          }
        };
      }
    },
    {
      id: 'shm_energy', grade: '11', topic: __t('s.32e669f4'),
      title: __t('s.c5cd908e'),
      hint: __t('s.c7f7dbf7'),
      formulas: ['W<sub>t</sub> = ½k·x²', __t('s.5c90e4ce'), 'W = ½kA² = const'],
      guide: __t('s.c6917f2c'),
      create(api) {
        let A = 0.1, k = 40, m = 1.0, t = 0;
        let slowFactor = 0.38;
        let showSpring = true, showCircle = true, showWx = true, showWt = true, showWtCurve = true, showWdCurve = true;
        let pinNote = '';
        api.addSlider({ label: __t('s.884d955e'), min: 0.04, max: 0.2, step: 0.01, value: A, unit: 'm', onChange: v => { A = v; pinNote = ''; } });
        api.addSlider({ label: __t('s.ca443aae'), min: 10, max: 100, step: 5, value: k, unit: 'N/m', decimals: 0, onChange: v => { k = v; pinNote = ''; } });
        api.addSlider({ label: __t('s.34014413'), min: 0.1, max: 2, step: 0.1, value: m, unit: 'kg', onChange: v => { m = v; pinNote = ''; } });
        api.addSlider({ label: __t('s.fba411b2'), min: 0.1, max: 1.0, step: 0.05, value: slowFactor, unit: '×', onChange: v => slowFactor = v });
        api.addToggle({ label: __t('s.7b833367'), checked: showSpring, onChange: v => showSpring = v });
        api.addToggle({ label: __t('s.20d84836'), checked: showCircle, onChange: v => showCircle = v });
        api.addToggle({ label: __t('s.0b4a2526'), checked: showWx, onChange: v => showWx = v });
        api.addToggle({ label: __t('s.f30cbf97'), checked: showWt, onChange: v => showWt = v });
        api.addToggle({ label: __t('s.9c350108'), checked: showWtCurve, onChange: v => showWtCurve = v });
        api.addToggle({ label: __t('s.7db8de98'), checked: showWdCurve, onChange: v => showWdCurve = v });
        api.addButtons([
          {
            label: __t('s.76f19a82'),
            primary: true,
            onClick: () => {
              A = 0.10; k = 40; m = 1.0; t = 0;
              const W = 0.5 * k * A * A;
              pinNote = __t('s.b569790f', fmt(W, 3), fmt(2 * Math.PI * Math.sqrt(m / k), 2));
            }
          },
          {
            label: __t('s.32c0e6e0'),
            onClick: () => {
              const omega = Math.sqrt(k / m);
              t = (Math.PI / 4) / omega;
              const W = 0.5 * k * A * A;
              pinNote = __t('s.70948f37', fmt(A * 100 / Math.SQRT2, 2), fmt(W / 2, 3));
            }
          },
          {
            label: __t('s.1e28a119'),
            onClick: () => {
              const omega = Math.sqrt(k / m);
              t = (Math.PI / 3) / omega;
              const W = 0.5 * k * A * A;
              pinNote = __t('s.8a4478fa', fmt(A * 50, 2), fmt(W / 4, 3), fmt(3 * W / 4, 3));
            }
          }
        ]);
        api.addReadout('W', __t('s.f41c2e5c'));
        api.addReadout('Wt', __t('s.cd4a7065'));
        api.addReadout('Wd', __t('s.7aa3b307'));
        api.addReadout('x', __t('s.5de1cf53'));
        return {
          reset() { t = 0; pinNote = ''; },
          update(dt) { t += dt * slowFactor; },
          draw(ctx, w, h) {
            const col = C();
            const omega = Math.sqrt(k / m);
            const T = 2 * Math.PI / omega;
            const theta = omega * t;
            const x = A * Math.cos(theta);
            const v = -omega * A * Math.sin(theta);
            const W = 0.5 * k * A * A;
            const Wt = 0.5 * k * x * x;
            const Wd = Math.max(0, W - Wt);

            const bottomPanels = [];
            if (showCircle) bottomPanels.push('circle');
            if (showWx) bottomPanels.push('wx');
            if (showWt) bottomPanels.push('wt');

            if (!showSpring && bottomPanels.length === 0) {
              drawBoxPanel(ctx, 18, 18, w - 36, h - 36, __t('s.bff8b6f4'));
              drawLabel(ctx, __t('s.a83d0913'), w / 2, h / 2, col.dim, true, 'center');
              api.setReadout('W', `${fmt(W, 3)} J`, col.accent);
              api.setReadout('Wt', `${fmt(Wt, 3)} J`, col.amber);
              api.setReadout('Wd', `${fmt(Wd, 3)} J`, col.cyan);
              api.setReadout('x', `${fmt(x * 100, 1)} cm`);
              return;
            }

            const pad = 18, gap = 12;
            const topH = showSpring ? (bottomPanels.length > 0 ? Math.min(136, h * 0.28) : h - pad * 2) : 0;

            // --- TOP PANEL: HORIZONTAL 3D SPRING-MASS OSCILLATOR ---
            if (showSpring) {
              drawBoxPanel(ctx, pad, pad, w - pad * 2, topH, __t('s.f21ec077'));
              const trackY = pad + topH * 0.58;
              const wallX = 54;
              const eqX = w * 0.44;
              const maxDispPx = Math.min(130, Math.max(48, (w * 0.44 - wallX - 70) * 0.72));
              const dispPx = (x / A) * maxDispPx;
              const blockW = 46, blockH = 38;
              const blockX = eqX + dispPx;

              // Fixed wall with hatched lines
              ctx.fillStyle = col.metal;
              ctx.fillRect(wallX - 10, trackY - 34, 10, 56);
              ctx.strokeStyle = col.axis; ctx.lineWidth = 1.2;
              for (let i = -30; i < 20; i += 8) {
                ctx.beginPath(); ctx.moveTo(wallX - 10, trackY + i); ctx.lineTo(wallX - 18, trackY + i + 6); ctx.stroke();
              }
              // Floor rail
              ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(wallX - 10, trackY + 22); ctx.lineTo(eqX + maxDispPx + 54, trackY + 22); ctx.stroke();

              // Equilibrium & amplitude guides
              ctx.save();
              ctx.strokeStyle = col.dim; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(eqX, trackY - 34); ctx.lineTo(eqX, trackY + 28);
              ctx.moveTo(eqX - maxDispPx, trackY - 20); ctx.lineTo(eqX - maxDispPx, trackY + 26);
              ctx.moveTo(eqX + maxDispPx, trackY - 20); ctx.lineTo(eqX + maxDispPx, trackY + 26);
              ctx.stroke();
              ctx.restore();
              drawLabel(ctx, 'O', eqX, trackY + 35, col.dim, false, 'center');
              drawLabel(ctx, '−A', eqX - maxDispPx, trackY + 35, col.dim, false, 'center');
              drawLabel(ctx, '+A', eqX + maxDispPx, trackY + 35, col.dim, false, 'center');

              // Horizontal 3D helical spring
              const springEnd = blockX - blockW / 2;
              const springLen = Math.max(24, springEnd - wallX);
              ctx.save();
              ctx.translate(wallX, trackY + 2);
              ctx.rotate(-Math.PI / 2);
              drawSpringCoil3D(ctx, 0, 0, springLen, 10, 14);
              ctx.restore();

              // Metallic oscillating mass block
              drawMetallicBlock(ctx, blockX - blockW / 2, trackY + 2 - blockH / 2, blockW, blockH, `${fmt(m, 1)} kg`, '#0284c7');

              // Live velocity arrow above block
              if (Math.abs(v) > 0.02) {
                const vPx = clamp(Math.abs(v) / (omega * A) * 44, 10, 44) * Math.sign(v);
                drawArrow(ctx, blockX, trackY - 28, blockX + vPx, trackY - 28, col.cyan, 2.2, 6, 'v', true);
              }

              // Compact live energy bars on the right side of the top panel
              const barX = Math.max(eqX + maxDispPx + 66, w * 0.67);
              const barW = Math.max(70, w - 38 - barX);
              if (barW > 72) {
                const rows = [
                  ...(showWtCurve ? [{ lbl: 'Wt', val: Wt, color: col.amber }] : []),
                  ...(showWdCurve ? [{ lbl: __t('s.afbc388e'), val: Wd, color: col.cyan }] : []),
                  { lbl: 'W',  val: W,  color: col.accent },
                ];
                rows.forEach((r, idx) => {
                  const ry = pad + 44 + idx * 28;
                  ctx.fillStyle = col.light ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.14)';
                  drawRoundRect(ctx, barX + 28, ry - 7, barW - 80, 14, 4);
                  ctx.fill();
                  const frac = W > 0 ? clamp(r.val / W, 0, 1) : 0;
                  ctx.fillStyle = r.color;
                  drawRoundRect(ctx, barX + 28, ry - 7, Math.max(2, (barW - 80) * frac), 14, 4);
                  ctx.fill();
                  drawLabel(ctx, r.lbl, barX, ry, r.color, true, 'left');
                  drawLabel(ctx, `${fmt(r.val, 3)} J`, barX + barW, ry, col.text, false, 'right');
                });
              }
            }

            // --- BOTTOM AREA: DYNAMICALLY LAID-OUT ACTIVE PANELS ---
            if (bottomPanels.length > 0) {
              const gyTop = showSpring ? pad + topH + gap : pad;
              const gh = h - gyTop - pad;
              const nCols = bottomPanels.length;
              const colW = (w - pad * 2 - gap * (nCols - 1)) / nCols;
              const yMax = Math.max(0.01, W * 1.18);

              bottomPanels.forEach((kind, idx) => {
                const px0 = pad + idx * (colW + gap);

                if (kind === 'circle') {
                  drawBoxPanel(ctx, px0, gyTop, colW, gh, __t('s.67a47b20'));
                  const R = Math.min((colW - 92) * 0.5, (gh - 92) * 0.5, 110);
                  const cx = px0 + colW / 2;
                  const cy = gyTop + 26 + (gh - 48) / 2;
                  const px = cx + Math.cos(theta) * R;
                  const py = cy - Math.sin(theta) * R;

                  // Subtle 45° diagonal lines where Wđ = Wt = W/2
                  ctx.save();
                  ctx.strokeStyle = col.light ? 'rgba(217,119,6,0.28)' : 'rgba(251,191,36,0.28)';
                  ctx.lineWidth = 1.2;
                  ctx.setLineDash([4, 4]);
                  const d = R * Math.SQRT1_2;
                  ctx.beginPath();
                  ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d);
                  ctx.moveTo(cx - d, cy + d); ctx.lineTo(cx + d, cy - d);
                  ctx.stroke();
                  ctx.restore();

                  // Main circle & axes
                  ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
                  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
                  drawArrow(ctx, cx - R - 16, cy, cx + R + 18, cy, col.axis, 1.3, 6);
                  drawArrow(ctx, cx, cy + R + 16, cx, cy - R - 18, col.axis, 1.3, 6);

                  // Cardinal trig & amplitude labels
                  drawLabel(ctx, '+cos', cx + R + 21, cy - 3, col.accent, true, 'left');
                  drawLabel(ctx, '+A', cx + R + 5, cy + 15, col.text, true, 'left');
                  drawLabel(ctx, '−cos', cx - R - 19, cy - 3, col.accent, true, 'right');
                  drawLabel(ctx, '−A', cx - R - 5, cy + 15, col.text, true, 'right');
                  drawLabel(ctx, '+sin', cx, cy - R - 23, col.cyan, true, 'center');
                  drawLabel(ctx, '−sin', cx, cy + R + 22, col.cyan, true, 'center');

                  // Angle arc
                  const angNorm = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
                  ctx.save();
                  ctx.strokeStyle = col.amber; ctx.lineWidth = 1.4;
                  ctx.beginPath();
                  ctx.arc(cx, cy, Math.min(20, R * 0.3), 0, -angNorm, true);
                  ctx.stroke();
                  ctx.restore();

                  // Projections onto x (cos) and y (sin)
                  ctx.save();
                  ctx.strokeStyle = col.dim; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
                  ctx.beginPath();
                  ctx.moveTo(px, py); ctx.lineTo(px, cy);
                  ctx.moveTo(px, py); ctx.lineTo(cx, py);
                  ctx.stroke();
                  ctx.restore();

                  // Phasor & points
                  drawArrow(ctx, cx, cy, px, py, col.amber, 2.2, 7);
                  ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
                  ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(px, cy, 5.2, 0, Math.PI * 2); ctx.fill();
                  ctx.fillStyle = col.cyan; ctx.beginPath(); ctx.arc(cx, py, 4.4, 0, Math.PI * 2); ctx.fill();

                  // Bottom phase readout
                  drawLabel(ctx, __t('s.d878f315', fmt(rad2deg(angNorm), 0)), cx, gyTop + gh - 14, col.dim, false, 'center');
                }

                if (kind === 'wx') {
                  drawBoxPanel(ctx, px0, gyTop, colW, gh, __t('s.4a86c245'));
                  const ox1 = px0 + colW / 2, oy1 = gyTop + gh - 34;
                  const pw1 = colW - 64, ph1 = Math.max(70, gh - 84);
                  const mx = xv => ox1 + (xv / A) * (pw1 * 0.45);
                  const my = wv => oy1 - (wv / yMax) * ph1;

                  ctx.save();
                  ctx.strokeStyle = col.grid; ctx.lineWidth = 0.8;
                  for (const f of [0.25, 0.5, 0.75, 1.0]) {
                    const y = my(W * f);
                    ctx.beginPath(); ctx.moveTo(ox1 - pw1 * 0.48, y); ctx.lineTo(ox1 + pw1 * 0.48, y); ctx.stroke();
                  }
                  for (const f of [-1, -0.5, 0.5, 1]) {
                    const xx = mx(f * A);
                    ctx.beginPath(); ctx.moveTo(xx, oy1); ctx.lineTo(xx, oy1 - ph1); ctx.stroke();
                  }
                  ctx.restore();

                  drawArrow(ctx, ox1 - pw1 * 0.5, oy1, ox1 + pw1 * 0.52, oy1, col.axis, 1.5, 6);
                  drawArrow(ctx, ox1, oy1 + 4, ox1, oy1 - ph1 - 10, col.axis, 1.5, 6);
                  drawLabel(ctx, 'x', ox1 + pw1 * 0.54, oy1 + 2, col.dim, false, 'left');
                  drawLabel(ctx, 'W (J)', ox1 + 8, oy1 - ph1 - 8, col.dim, false, 'left');
                  drawLabel(ctx, '−A', mx(-A), oy1 + 14, col.dim, false, 'center');
                  drawLabel(ctx, '0', ox1 - 6, oy1 + 14, col.dim, false, 'right');
                  drawLabel(ctx, '+A', mx(A), oy1 + 14, col.dim, false, 'center');
                  drawLabel(ctx, 'W', ox1 - 8, my(W), col.accent, true, 'right');
                  drawLabel(ctx, 'W/2', ox1 - 8, my(W * 0.5), col.dim, false, 'right');

                  ctx.strokeStyle = col.accent; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
                  ctx.beginPath(); ctx.moveTo(mx(-A), my(W)); ctx.lineTo(mx(A), my(W)); ctx.stroke(); ctx.setLineDash([]);

                  if (showWtCurve) {
                    ctx.strokeStyle = col.amber; ctx.lineWidth = 2.4; ctx.beginPath();
                    for (let i = -60; i <= 60; i++) {
                      const xv = (i / 60) * A;
                      i === -60 ? ctx.moveTo(mx(xv), my(0.5 * k * xv * xv)) : ctx.lineTo(mx(xv), my(0.5 * k * xv * xv));
                    }
                    ctx.stroke();
                  }

                  if (showWdCurve) {
                    ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.4; ctx.beginPath();
                    for (let i = -60; i <= 60; i++) {
                      const xv = (i / 60) * A;
                      i === -60 ? ctx.moveTo(mx(xv), my(W - 0.5 * k * xv * xv)) : ctx.lineTo(mx(xv), my(W - 0.5 * k * xv * xv));
                    }
                    ctx.stroke();
                  }

                  ctx.save();
                  ctx.strokeStyle = col.dim; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
                  ctx.beginPath(); ctx.moveTo(mx(x), oy1); ctx.lineTo(mx(x), my(W)); ctx.stroke();
                  ctx.restore();

                  if (showWtCurve) {
                    ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(mx(x), my(Wt), 5.6, 0, Math.PI * 2); ctx.fill();
                    drawLabel(ctx, 'Wt', mx(A * 0.72), my(W * 0.68), col.amber, true, 'left');
                  }
                  if (showWdCurve) {
                    ctx.fillStyle = col.cyan; ctx.beginPath(); ctx.arc(mx(x), my(Wd), 5.6, 0, Math.PI * 2); ctx.fill();
                    drawLabel(ctx, __t('s.afbc388e'), mx(-A * 0.72), my(W * 0.78), col.cyan, true, 'right');
                  }
                }

                if (kind === 'wt') {
                  drawBoxPanel(ctx, px0, gyTop, colW, gh, __t('s.762af9d4'));
                  const ox2 = px0 + 40, oy2 = gyTop + gh - 34;
                  const pw2 = colW - 60, ph2 = Math.max(70, gh - 84);
                  const tSpan = 2 * T;
                  const my2 = wv => oy2 - (wv / yMax) * ph2;

                  ctx.save();
                  ctx.strokeStyle = col.grid; ctx.lineWidth = 0.8;
                  for (const f of [0.25, 0.5, 0.75, 1.0]) {
                    const y = my2(W * f);
                    ctx.beginPath(); ctx.moveTo(ox2, y); ctx.lineTo(ox2 + pw2, y); ctx.stroke();
                  }
                  for (let i = 1; i <= 4; i++) {
                    const tx = ox2 + (i / 4) * pw2;
                    ctx.beginPath(); ctx.moveTo(tx, oy2); ctx.lineTo(tx, oy2 - ph2); ctx.stroke();
                  }
                  ctx.restore();

                  drawAxes(ctx, ox2, oy2, pw2, ph2, 't', 'W (J)');
                  drawLabel(ctx, 'W', ox2 - 6, my2(W), col.accent, true, 'right');
                  drawLabel(ctx, 'W/2', ox2 - 6, my2(W * 0.5), col.dim, false, 'right');
                  drawLabel(ctx, '0', ox2 - 6, oy2 + 12, col.dim, false, 'right');
                  drawLabel(ctx, 'T', ox2 + pw2 * 0.5, oy2 + 14, col.dim, false, 'center');
                  drawLabel(ctx, '2T', ox2 + pw2, oy2 + 14, col.dim, false, 'center');

                  ctx.strokeStyle = col.accent; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]);
                  ctx.beginPath(); ctx.moveTo(ox2, my2(W)); ctx.lineTo(ox2 + pw2, my2(W)); ctx.stroke(); ctx.setLineDash([]);

                  if (showWtCurve) {
                    ctx.strokeStyle = col.amber; ctx.lineWidth = 2.2; ctx.beginPath();
                    for (let i = 0; i <= 120; i++) {
                      const τ = t - tSpan + i * tSpan / 120;
                      const xx = A * Math.cos(omega * τ);
                      const px = ox2 + (i / 120) * pw2;
                      i === 0 ? ctx.moveTo(px, my2(0.5 * k * xx * xx)) : ctx.lineTo(px, my2(0.5 * k * xx * xx));
                    }
                    ctx.stroke();
                    ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(ox2 + pw2, my2(Wt), 5.2, 0, Math.PI * 2); ctx.fill();
                  }

                  if (showWdCurve) {
                    ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.2; ctx.beginPath();
                    for (let i = 0; i <= 120; i++) {
                      const τ = t - tSpan + i * tSpan / 120;
                      const xx = A * Math.cos(omega * τ);
                      const px = ox2 + (i / 120) * pw2;
                      i === 0 ? ctx.moveTo(px, my2(W - 0.5 * k * xx * xx)) : ctx.lineTo(px, my2(W - 0.5 * k * xx * xx));
                    }
                    ctx.stroke();
                    ctx.fillStyle = col.cyan; ctx.beginPath(); ctx.arc(ox2 + pw2, my2(Wd), 5.2, 0, Math.PI * 2); ctx.fill();
                  }
                }
              });
            }

            api.setReadout('W', `${fmt(W, 3)} J`, col.accent);
            api.setReadout('Wt', `${fmt(Wt, 3)} J`, col.amber);
            api.setReadout('Wd', `${fmt(Wd, 3)} J`, col.cyan);
            api.setReadout('x', `${fmt(x * 100, 1)} cm`);
            api.setStatus(pinNote || __t('s.d01f4cbb', fmt(T, 2), fmt(omega, 2)));
          }
        };
      }
    },
    {
      id: 'resonance', grade: '11', topic: __t('s.32e669f4'),
      title: __t('s.d24b3226'),
      hint: __t('s.aa4738e1'),
      formulas: ['m·x″ + 2βm·x′ + kx = F<sub>ext</sub>(t)', __t('s.554b1e84'), __t('s.2202cd3f')],
      guide: __t('s.51136d93'),
      create(api) {
        let mode = 'forced', f0 = 1.4, f = 1.4, beta = 0.22;
        let t = 0, x = 0, v = 0, history = [];
        let fExtNow = 0, fDragNow = 0, fKickNow = 0;

        api.addSelect({
          label: __t('s.db035d9a'),
          value: mode,
          options: [
            { value: 'forced', label: __t('s.72245bb3') },
            { value: 'damped', label: __t('s.cb2e05dd') },
            { value: 'maintained', label: __t('s.736630d3') }
          ],
          onChange: val => { mode = val; reset(); }
        });
        api.addSlider({ label: __t('s.5702e124'), min: 0.4, max: 2.8, step: 0.02, value: f, unit: 'Hz', onChange: val => { f = val; if (mode === 'forced') reset(); } });
        api.addSlider({ label: __t('s.5a59dfdc'), min: 0.06, max: 0.90, step: 0.02, value: beta, onChange: val => { beta = val; reset(); } });
        api.addSlider({ label: __t('s.d704ba30'), min: 0.8, max: 2.4, step: 0.1, value: f0, unit: 'Hz', onChange: val => { f0 = val; reset(); } });
        api.addButtons([
          { label: __t('s.cef4eb35'), primary: true, onClick: () => { mode = 'forced'; f = f0; reset(); } },
          { label: __t('s.4db0718f'), onClick: () => reset() }
        ]);
        api.addReadout('x', __t('s.5de1cf53'));
        api.addReadout('fext', __t('s.f037b85a'));
        api.addReadout('fdrag', __t('s.b9a5b388'));
        api.addReadout('ratio', __t('s.6e3c9375'));

        const steadyAmp = (freq) => {
          const w0 = 2 * Math.PI * f0, w = 2 * Math.PI * freq;
          const F0 = 18;
          return F0 / Math.sqrt((w0 * w0 - w * w) ** 2 + (2 * beta * w0 * w) ** 2);
        };

        function reset() {
          t = 0;
          history = [];
          fExtNow = 0; fDragNow = 0; fKickNow = 0;
          if (mode === 'forced') {
            x = 0; v = 0; // Start from rest so transient amplitude ramp-up is unmistakably clear
          } else {
            x = 1.0; v = 0;
          }
          history.push({ t: 0, x });
        }

        function accel(curT, curX, curV) {
          const w0 = 2 * Math.PI * f0;
          const F_spring = -(w0 * w0) * curX;
          const F_drag = -2 * beta * w0 * curV;
          let F_ext = 0, F_kick = 0;
          if (mode === 'forced') {
            F_ext = 18 * Math.cos(2 * Math.PI * f * curT);
          } else if (mode === 'maintained') {
            // Brief energy pulse pushing along velocity when crossing equilibrium downward/upward
            if (Math.abs(curX) < 0.22 && curV > 0.2) {
              F_kick = 2 * beta * w0 * 6.5;
            }
          }
          return { a: F_spring + F_drag + F_ext + F_kick, F_ext, F_drag, F_kick };
        }

        reset();

        return {
          reset,
          update(dt) {
            const subSteps = 6;
            const h = dt / subSteps;
            for (let s = 0; s < subSteps; s++) {
              const r1 = accel(t, x, v);
              const k1x = v, k1v = r1.a;
              const r2 = accel(t + h * 0.5, x + k1x * h * 0.5, v + k1v * h * 0.5);
              const k2x = v + k1v * h * 0.5, k2v = r2.a;
              const r3 = accel(t + h * 0.5, x + k2x * h * 0.5, v + k2v * h * 0.5);
              const k3x = v + k2v * h * 0.5, k3v = r3.a;
              const r4 = accel(t + h, x + k3x * h, v + k3v * h);
              const k4x = v + k3v * h, k4v = r4.a;
              x += (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
              v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
              t += h;
              fExtNow = r4.F_ext;
              fDragNow = r4.F_drag;
              fKickNow = r4.F_kick;
            }
            history.push({ t, x });
            const maxHistT = 9.0;
            while (history.length > 0 && t - history[0].t > maxHistT) history.shift();
          },
          draw(ctx, w, h) {
            const col = C();
            const leftW = Math.min(280, w * 0.39);
            const panelTitle = mode === 'forced'
              ? __t('s.a540f430')
              : (mode === 'damped' ? __t('s.d1a1f33e') : __t('s.369edcd4'));
            drawBoxPanel(ctx, 18, 18, leftW, h - 36, panelTitle);

            const isRes = mode === 'forced' && Math.abs(f - f0) < 0.12;
            const driveDisp = mode === 'forced' ? Math.cos(2 * Math.PI * f * t) * 10 : 0;
            const sx = 18 + leftW / 2;
            const topMountY = 56;
            const yBase = 92 + driveDisp;
            const eqMassY = Math.max(yBase + 115, h * 0.58);
            const pxPerUnit = Math.min(62, (h * 0.24));
            const yMass = clamp(eqMassY + x * pxPerUnit, yBase + 46, h - 62);

            // --- Lab stand & electromagnetic shaker head ---
            ctx.save();
            const mg = ctx.createLinearGradient(sx - 56, topMountY - 8, sx - 56, topMountY + 12);
            mg.addColorStop(0, '#475569'); mg.addColorStop(1, '#1e293b');
            ctx.fillStyle = mg;
            drawRoundRect(ctx, sx - 56, topMountY - 6, 112, 16, 4);
            ctx.fill();
            ctx.fillStyle = col.light ? '#cbd5e1' : '#64748b';
            ctx.fillRect(sx - 42, topMountY + 10, 4.5, 58);
            ctx.fillRect(sx + 37.5, topMountY + 10, 4.5, 58);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(sx - 6, topMountY + 10, 12, Math.max(10, yBase - topMountY - 12));
            ctx.fillStyle = mode === 'forced' ? '#d97706' : (mode === 'maintained' ? '#0284c7' : '#64748b');
            drawRoundRect(ctx, sx - 13, topMountY + 10, 26, 12, 3);
            ctx.fill();

            // Moving shaker plate
            const pg = ctx.createLinearGradient(sx - 52, yBase - 9, sx - 52, yBase + 7);
            pg.addColorStop(0, col.light ? '#334155' : '#64748b'); pg.addColorStop(1, '#0f172a');
            ctx.fillStyle = pg;
            drawRoundRect(ctx, sx - 52, yBase - 8, 104, 15, 4);
            ctx.fill();
            ctx.strokeStyle = isRes ? col.coral : (mode === 'maintained' ? col.cyan : col.dim);
            ctx.lineWidth = 1.4; ctx.stroke();

            // Status LED
            ctx.fillStyle = isRes ? '#fb7185' : (mode === 'maintained' ? '#38bdf8' : (mode === 'damped' ? '#f59e0b' : '#22c55e'));
            ctx.beginPath(); ctx.arc(sx + 36, yBase - 0.5, 3.3, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Friction damping fluid/air chamber visual around equilibrium
            if (beta > 0.05) {
              ctx.save();
              ctx.fillStyle = col.light ? 'rgba(217,119,6,0.06)' : 'rgba(251,191,36,0.06)';
              ctx.strokeStyle = col.light ? 'rgba(217,119,6,0.28)' : 'rgba(251,191,36,0.25)';
              ctx.setLineDash([3, 3]);
              drawRoundRect(ctx, sx - 38, eqMassY - 78, 76, 156, 8);
              ctx.fill(); ctx.stroke();
              ctx.restore();
            }

            // Bottom base stand bar
            ctx.fillStyle = col.light ? '#cbd5e1' : '#1e293b';
            drawRoundRect(ctx, 34, h - 38, leftW - 32, 8, 3);
            ctx.fill();

            // Equilibrium dashed guide
            ctx.save();
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1.1; ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(sx - 56, eqMassY); ctx.lineTo(sx + 56, eqMassY); ctx.stroke();
            ctx.restore();
            drawLabel(ctx, 'VTCB', sx - 58, eqMassY, col.dim, false, 'right');

            // 3D helical spring
            drawSpringCoil3D(ctx, sx, yBase + 7, Math.max(yMass - 20, yBase + 24), 12, 16);

            // Live Force Vectors directly on the bob
            // 1. Friction/drag force F_ms (rose) opposing velocity
            const dragLen = clamp(Math.abs(fDragNow) * 2.1, 0, 56) * Math.sign(fDragNow);
            if (Math.abs(dragLen) > 4) {
              drawArrow(ctx, sx + 26, yMass, sx + 26, yMass + dragLen, col.coral, 2.2, 6, 'Fms', true);
            }
            // 2. External force F_ext (amber) in forced mode or F_bù in maintained mode
            if (mode === 'forced') {
              const extLen = clamp(Math.abs(fExtNow) * 2.1, 0, 54) * Math.sign(fExtNow);
              if (Math.abs(extLen) > 4) {
                drawArrow(ctx, sx - 26, yMass, sx - 26, yMass + extLen, col.amber, 2.4, 6, __t('s.66051476'), true);
              }
            } else if (mode === 'maintained' && fKickNow > 1) {
              drawArrow(ctx, sx - 28, yMass - 14, sx - 28, yMass + 26, col.amber, 2.8, 7, __t('s.46d736ce'), true);
            }

            // Glossy 3D spherical bob
            ctx.save();
            if (isRes || fKickNow > 1) {
              const halo = ctx.createRadialGradient(sx, yMass, 16, sx, yMass, 34);
              halo.addColorStop(0, isRes ? 'rgba(225,29,72,0.32)' : 'rgba(217,119,6,0.32)');
              halo.addColorStop(1, 'rgba(225,29,72,0)');
              ctx.fillStyle = halo;
              ctx.beginPath(); ctx.arc(sx, yMass, 34, 0, Math.PI * 2); ctx.fill();
            }
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(sx, yMass - 20, 4.2, 0, Math.PI * 2); ctx.stroke();

            const bg = ctx.createRadialGradient(sx - 6, yMass - 7, 3, sx, yMass, 20);
            if (isRes) {
              bg.addColorStop(0, '#fda4af'); bg.addColorStop(0.5, '#e11d48'); bg.addColorStop(1, '#881337');
            } else if (mode === 'damped') {
              bg.addColorStop(0, '#fde68a'); bg.addColorStop(0.5, '#d97706'); bg.addColorStop(1, '#78350f');
            } else if (mode === 'maintained') {
              bg.addColorStop(0, '#bae6fd'); bg.addColorStop(0.5, '#0284c7'); bg.addColorStop(1, '#0c4a6e');
            } else {
              bg.addColorStop(0, '#6ee7b7'); bg.addColorStop(0.5, '#059669'); bg.addColorStop(1, '#064e3b');
            }
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(sx, yMass, 19, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = isRes ? '#9f1239' : (mode === 'damped' ? '#92400e' : (mode === 'maintained' ? '#075985' : '#065f46'));
            ctx.lineWidth = 1.2; ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.font = '700 10px system-ui, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('m', sx, yMass + 1);
            ctx.restore();

            // Force legend at bottom of left panel
            drawLabel(ctx, __t('s.e2b08f4b'), sx, h - 24, col.dim, false, 'center');

            // --- RIGHT SIDE ---
            const gx = 32 + leftW, gw = w - gx - 18;
            if (mode === 'forced') {
              // Split right side: TOP = live x(t) showing amplitude ramping up, BOTTOM = A(f) resonance curve
              const topGH = Math.floor((h - 46) * 0.52);
              const botY = 18 + topGH + 10;
              const botGH = h - 18 - botY;

              // TOP: live x(t) ramp-up curve
              drawBoxPanel(ctx, gx, 18, gw, topGH, __t('s.4e520d74'));
              const ox1 = gx + 42, oy1 = 18 + topGH * 0.56;
              const pw1 = gw - 58, ph1 = topGH * 0.34;
              const tMaxWin = 9.0;
              const tStart = Math.max(0, t - tMaxWin);
              const maxHistAbs = Math.max(1.0, ...history.map(p => Math.abs(p.x))) * 1.12;
              const mx1 = τ => ox1 + ((τ - tStart) / tMaxWin) * pw1;
              const my1 = val => oy1 - (val / maxHistAbs) * ph1;

              ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
              ctx.beginPath(); ctx.moveTo(ox1, oy1); ctx.lineTo(ox1 + pw1, oy1); ctx.stroke();
              drawLabel(ctx, '0', ox1 - 6, oy1, col.dim, false, 'right');
              drawLabel(ctx, `t (s)`, ox1 + pw1, oy1 + 14, col.dim, false, 'right');

              ctx.strokeStyle = isRes ? col.coral : col.accent;
              ctx.lineWidth = 2.1; ctx.beginPath();
              history.forEach((p, idx) => {
                const px = mx1(p.t), py = my1(p.x);
                idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              });
              ctx.stroke();
              if (history.length > 0) {
                const last = history[history.length - 1];
                ctx.fillStyle = isRes ? col.coral : col.accent;
                ctx.beginPath(); ctx.arc(mx1(last.t), my1(last.x), 4.6, 0, Math.PI * 2); ctx.fill();
              }

              // BOTTOM: A(f) resonance curve
              drawBoxPanel(ctx, gx, botY, gw, botGH, __t('s.c7f9ad21'));
              const ox2 = gx + 48, oy2 = botY + botGH - 30;
              const pw2 = gw - 66, ph2 = Math.max(46, botGH - 66);
              const mx2 = fr => ox2 + ((fr - 0.3) / 2.6) * (pw2 - 8);
              const Amax = steadyAmp(f0), maxA = Math.max(0.5, Amax * 1.15);
              const my2 = av => oy2 - (av / maxA) * ph2;

              drawAxes(ctx, ox2, oy2, pw2, ph2, 'f (Hz)', 'A');
              ctx.strokeStyle = col.dim; ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(mx2(f0), oy2); ctx.lineTo(mx2(f0), oy2 - ph2); ctx.stroke(); ctx.setLineDash([]);
              drawLabel(ctx, `f₀=${fmt(f0,1)}`, mx2(f0), oy2 - ph2 + 8, col.dim, true, 'center');

              ctx.strokeStyle = col.accent; ctx.lineWidth = 2.2; ctx.beginPath();
              for (let i = 0; i <= 120; i++) {
                const fr = 0.3 + i * 2.6 / 120;
                i === 0 ? ctx.moveTo(mx2(fr), my2(steadyAmp(fr))) : ctx.lineTo(mx2(fr), my2(steadyAmp(fr)));
              }
              ctx.stroke();
              const Acur = steadyAmp(f);
              ctx.fillStyle = col.coral;
              ctx.beginPath(); ctx.arc(mx2(f), my2(Acur), 5.6, 0, Math.PI * 2); ctx.fill();
            } else {
              // Full height x(t) graph for Damped & Maintained
              const title = mode === 'damped'
                ? __t('s.10cd453a')
                : __t('s.b1366c36');
              drawBoxPanel(ctx, gx, 18, gw, h - 36, title);
              const ox = gx + 48, oy = h * 0.52, pw = gw - 68, ph = (h - 116) * 0.44;
              const tMaxWin = 9.0;
              const tStart = Math.max(0, t - tMaxWin);
              const mx = τ => ox + ((τ - tStart) / tMaxWin) * pw;
              const my = val => oy - (val / 1.35) * ph;

              ctx.save();
              ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
              for (const fv of [-1, -0.5, 0.5, 1]) {
                ctx.beginPath(); ctx.moveTo(ox, my(fv)); ctx.lineTo(ox + pw, my(fv)); ctx.stroke();
              }
              ctx.restore();

              drawArrow(ctx, ox, oy, ox + pw, oy, col.axis, 1.5, 6);
              drawArrow(ctx, ox, oy + ph + 8, ox, oy - ph - 16, col.axis, 1.5, 6);
              drawLabel(ctx, 't (s)', ox + pw - 4, oy + 16, col.dim, false, 'right');
              drawLabel(ctx, 'x', ox - 10, oy - ph - 12, col.dim, false, 'right');
              drawLabel(ctx, '+A₀', ox - 8, my(1), col.dim, false, 'right');
              drawLabel(ctx, '−A₀', ox - 8, my(-1), col.dim, false, 'right');

              ctx.strokeStyle = mode === 'damped' ? col.amber : col.cyan;
              ctx.lineWidth = 2.3; ctx.beginPath();
              history.forEach((p, idx) => {
                const px = mx(p.t), py = my(p.x);
                idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              });
              ctx.stroke();
              if (history.length > 0) {
                const last = history[history.length - 1];
                ctx.fillStyle = col.coral;
                ctx.beginPath(); ctx.arc(mx(last.t), my(last.x), 5.2, 0, Math.PI * 2); ctx.fill();
              }
            }

            api.setReadout('x', `${fmt(x, 2)}`, col.accent);
            api.setReadout('fext', `${fmt(mode === 'forced' ? fExtNow : fKickNow, 1)} N`, col.amber);
            api.setReadout('fdrag', `${fmt(fDragNow, 1)} N`, col.coral);
            api.setReadout('ratio', mode === 'forced' ? fmt(f / f0, 2) : `β = ${fmt(beta, 2)}`);
            api.setStatus(
              mode === 'forced'
                ? (isRes ? __t('s.f25acf8e') : __t('s.6c207afb'))
                : (mode === 'damped'
                  ? __t('s.77a703a2')
                  : __t('s.c32dcead'))
            );
          }
        };
      }
    },
    // ---------- VẬT LÝ 11: SÓNG ----------
    {
      id: 'wave_type', grade: '11', topic: __t('s.097f5e28'),
      title: __t('s.0dea62bf'),
      hint: __t('s.5eb727d0'),
      formulas: ['v = λ · f = λ / T', 'u(x,t) = A·sin(ωt − kx)', 'Δp(x,t) ∝ −∂u/∂x = A·k·cos(ωt − kx)'],
      guide: __t('s.a8714efd'),
      create(api) {
        let mode = 'longitudinal', A = 1.0, f = 1.1, lam = 3.2, t = 0;
        let showGraph = true, showParticles = true;

        // Deterministic pseudo-random offsets for natural-looking gas molecules inside the air tube
        const cols = 38, rows = 9;
        const jitter = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const seed = (r * 97 + c * 31) % 101;
            jitter.push({
              r, c,
              jy: ((seed / 100) - 0.5) * 0.72,
              jx: (((r * 53 + c * 71) % 89) / 88 - 0.5) * 0.36,
              rad: 2.3 + ((seed % 7) * 0.22)
            });
          }
        }

        // Smooth diverging pressure color: -1 (dãn/thấp: blue) -> 0 (p0: neutral) -> +1 (nén/cao: orange-red)
        function pressureRGBA(pNorm, light, alpha) {
          const p = clamp(pNorm, -1, 1);
          if (p >= 0) {
            const e = Math.pow(p, 0.85);
            const r = Math.round(lerp(light ? 226 : 30, 239, e));
            const g = Math.round(lerp(light ? 236 : 41, 78, e));
            const b = Math.round(lerp(light ? 248 : 59, 68, e));
            return `rgba(${r},${g},${b},${alpha})`;
          } else {
            const e = Math.pow(-p, 0.85);
            const r = Math.round(lerp(light ? 226 : 30, 37, e));
            const g = Math.round(lerp(light ? 236 : 41, 128, e));
            const b = Math.round(lerp(light ? 248 : 59, 245, e));
            return `rgba(${r},${g},${b},${alpha})`;
          }
        }

        api.addSelect({
          label: __t('s.5a59f302'),
          value: mode,
          options: [
            { value: 'longitudinal', label: __t('s.60bd6e3a') },
            { value: 'transverse', label: __t('s.46bdb8ec') },
            { value: 'both', label: __t('s.f3edc713') }
          ],
          onChange: v => mode = v
        });
        api.addSlider({ label: __t('s.884d955e'), min: 0.3, max: 1.5, step: 0.1, value: A, onChange: v => A = v });
        api.addSlider({ label: __t('s.f16ad992'), min: 0.4, max: 3.0, step: 0.1, value: f, unit: 'Hz', onChange: v => f = v });
        api.addSlider({ label: __t('s.e37614d4'), min: 1.5, max: 6.0, step: 0.2, value: lam, unit: 'm', onChange: v => lam = v });
        api.addToggle({ label: __t('s.712d4548'), checked: true, onChange: v => showGraph = v });
        api.addToggle({ label: __t('s.a6e00e4e'), checked: true, onChange: v => showParticles = v });
        api.addReadout('v', __t('s.596cece4'));
        api.addReadout('T', __t('s.daf7f0a3'));
        api.addReadout('dp', __t('s.bcd67195'));

        return {
          reset() { t = 0; },
          update(dt) { t += dt; },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const light = col.light;
            const worldL = 10;
            const k = 2 * Math.PI / lam;
            const om = 2 * Math.PI * f;
            const padL = 78, padR = 46;
            const x0 = padL, x1 = w - padR;
            const tubeW = x1 - x0;

            const drawPressureLegend = (lx, ly, lw) => {
              ctx.save();
              const gLeg = ctx.createLinearGradient(lx, 0, lx + lw, 0);
              gLeg.addColorStop(0, '#2563eb');
              gLeg.addColorStop(0.5, light ? '#e2e8f0' : '#334155');
              gLeg.addColorStop(1, '#ef4444');
              ctx.fillStyle = gLeg;
              ctx.strokeStyle = col.border;
              ctx.lineWidth = 1;
              drawRoundRect(ctx, lx, ly, lw, 10, 5);
              ctx.fill(); ctx.stroke();
              ctx.font = '600 10.5px "Be Vietnam Pro", sans-serif';
              ctx.fillStyle = col.dim;
              ctx.textAlign = 'left'; ctx.fillText(__t('s.bd718728'), lx, ly - 5);
              ctx.textAlign = 'center'; ctx.fillText('p₀', lx + lw / 2, ly - 5);
              ctx.textAlign = 'right'; ctx.fillText(__t('s.113587c0'), lx + lw, ly - 5);
              ctx.restore();
            };

            const drawAirTube = (ty, th, showWaveGraph) => {
              const midY = ty + th / 2;
              const pDisp = A * 20 * Math.sin(om * t); // piston position offset

              // 1. Pressure color heatmap inside the glass air tube
              ctx.save();
              drawRoundRect(ctx, x0, ty, tubeW, th, 14);
              ctx.clip();

              const nSeg = 72;
              const gHeat = ctx.createLinearGradient(x0, 0, x1, 0);
              for (let i = 0; i <= nSeg; i++) {
                const frac = i / nSeg;
                const xw = frac * worldL;
                // Δp ∝ cos(ωt - kx), normalized with amplitude
                const pVal = clamp((A / 1.15) * Math.cos(om * t - k * xw), -1, 1);
                gHeat.addColorStop(frac, pressureRGBA(pVal, light, light ? 0.68 : 0.62));
              }
              ctx.fillStyle = gHeat;
              ctx.fillRect(x0, ty, tubeW, th);

              // Subtle top & bottom cylindrical glass shading
              const gGlass = ctx.createLinearGradient(0, ty, 0, ty + th);
              gGlass.addColorStop(0, light ? 'rgba(255,255,255,0.62)' : 'rgba(255,255,255,0.16)');
              gGlass.addColorStop(0.18, 'rgba(255,255,255,0.03)');
              gGlass.addColorStop(0.82, 'rgba(0,0,0,0.03)');
              gGlass.addColorStop(1, light ? 'rgba(15,23,42,0.16)' : 'rgba(0,0,0,0.34)');
              ctx.fillStyle = gGlass;
              ctx.fillRect(x0, ty, tubeW, th);

              // Dashed vertical equilibrium line for the tracked particle
              const markCol = 14;
              const markXW = (markCol / (cols - 1)) * worldL;
              const markBaseX = lerp(x0 + 18, x1 - 18, markCol / (cols - 1));
              ctx.strokeStyle = light ? 'rgba(15,23,42,0.32)' : 'rgba(255,255,255,0.28)';
              ctx.lineWidth = 1.2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(markBaseX, ty + 8); ctx.lineTo(markBaseX, ty + th - 8); ctx.stroke();
              ctx.setLineDash([]);

              // 2. Gas molecules clustered naturally inside the pressure zones
              if (showParticles) {
                const maxDx = clamp(tubeW / cols * 1.15, 10, 22) * A;
                for (let j = 0; j < jitter.length; j++) {
                  const pt = jitter[j];
                  const frac = pt.c / (cols - 1);
                  const xw = frac * worldL;
                  const baseX = lerp(x0 + 16, x1 - 16, frac) + pt.jx * 6;
                  const dx = maxDx * Math.sin(om * t - k * xw);
                  const px = baseX + dx;
                  const py = lerp(ty + 15, ty + th - 15, pt.r / (rows - 1)) + pt.jy * 11;
                  const isMark = pt.r === Math.floor(rows / 2) && pt.c === markCol;
                  const pVal = clamp((A / 1.15) * Math.cos(om * t - k * xw), -1, 1);

                  if (isMark) continue; // draw tracked particle on top later
                  ctx.fillStyle = pVal > 0.25
                    ? (light ? 'rgba(185,28,28,0.82)' : 'rgba(254,226,226,0.92)')
                    : (pVal < -0.25
                      ? (light ? 'rgba(29,78,216,0.68)' : 'rgba(186,230,253,0.72)')
                      : (light ? 'rgba(51,65,85,0.58)' : 'rgba(226,232,240,0.62)'));
                  ctx.beginPath();
                  ctx.arc(px, py, pt.rad, 0, Math.PI * 2);
                  ctx.fill();
                }

                // Highlighted tracked air molecule (yellow-gold with dark ring)
                const markDx = maxDx * Math.sin(om * t - k * markXW);
                const mx = markBaseX + markDx;
                const my = midY;
                ctx.save();
                ctx.shadowColor = 'rgba(250,204,21,0.75)';
                ctx.shadowBlur = 10;
                ctx.fillStyle = '#fde047';
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(mx, my, 7.2, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
                ctx.restore();
              }

              // Specular glass glare stripe near top
              ctx.fillStyle = light ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.12)';
              drawRoundRect(ctx, x0 + 16, ty + 6, tubeW - 32, 6, 3);
              ctx.fill();

              ctx.restore();

              // 3. Outer crisp glass tube border & open right rim ellipse
              ctx.save();
              ctx.strokeStyle = light ? 'rgba(51,65,85,0.55)' : 'rgba(148,163,184,0.50)';
              ctx.lineWidth = 2.4;
              drawRoundRect(ctx, x0, ty, tubeW, th, 14);
              ctx.stroke();
              // Right open end cap rim
              ctx.strokeStyle = light ? 'rgba(51,65,85,0.35)' : 'rgba(203,213,225,0.35)';
              ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.ellipse(x1 - 2, midY, 8, th * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
              ctx.restore();

              // 4. Vibrating Piston / Speaker Cone on left end
              const pistX = x0 - 4 + pDisp * 0.45;
              ctx.save();
              // Rod
              ctx.fillStyle = light ? '#64748b' : '#94a3b8';
              ctx.fillRect(Math.max(12, pistX - 38), midY - 6, 38, 12);
              // Piston plate
              const pGrad = ctx.createLinearGradient(pistX - 10, ty, pistX + 6, ty + th);
              pGrad.addColorStop(0, '#94a3b8');
              pGrad.addColorStop(0.5, '#e2e8f0');
              pGrad.addColorStop(1, '#475569');
              ctx.fillStyle = pGrad;
              ctx.strokeStyle = light ? '#334155' : '#cbd5e1';
              ctx.lineWidth = 1.8;
              drawRoundRect(ctx, pistX - 10, ty + 4, 16, th - 8, 5);
              ctx.fill(); ctx.stroke();
              ctx.restore();

              // 5. Dynamic wavelength λ bracket spanning two compression maxima above tube
              const phaseShift = ((om * t) / (2 * Math.PI)) % 1;
              const lamPx = (lam / worldL) * tubeW;
              let cStartX = x0 + phaseShift * lamPx;
              while (cStartX < x0 + 20) cStartX += lamPx;
              if (cStartX + lamPx < x1 - 12) {
                const by = ty - 14;
                ctx.save();
                ctx.strokeStyle = col.amber;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(cStartX, by); ctx.lineTo(cStartX + lamPx, by);
                ctx.moveTo(cStartX, by - 5); ctx.lineTo(cStartX, by + 6);
                ctx.moveTo(cStartX + lamPx, by - 5); ctx.lineTo(cStartX + lamPx, by + 6);
                ctx.stroke();
                drawLabel(ctx, `λ = ${fmt(lam,1)} m`, cStartX + lamPx / 2, by - 10, col.amber, false, 'center');
                ctx.restore();
              }

              // 6. Synchronized Pressure Graph Δp(x,t) below tube
              if (showWaveGraph) {
                const gy = ty + th + 68;
                const gAmp = Math.min(42, (h - (ty + th) - 52) * 0.48);
                if (gAmp > 18) {
                  ctx.save();
                  // Axis line (p = p0)
                  ctx.strokeStyle = col.dim;
                  ctx.lineWidth = 1.2;
                  ctx.setLineDash([5, 5]);
                  ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
                  ctx.setLineDash([]);
                  drawLabel(ctx, 'p₀', x0 - 12, gy + 1, col.dim, false, 'right');

                  // Shaded positive (red) and negative (blue) lobes
                  const steps = 120;
                  for (let side of [1, -1]) {
                    ctx.beginPath();
                    ctx.moveTo(x0, gy);
                    for (let i = 0; i <= steps; i++) {
                      const frac = i / steps;
                      const xw = frac * worldL;
                      const val = clamp((A / 1.15) * Math.cos(om * t - k * xw), -1, 1);
                      const yOff = side > 0 ? Math.max(0, val) * gAmp : Math.min(0, val) * gAmp;
                      ctx.lineTo(lerp(x0, x1, frac), gy - yOff);
                    }
                    ctx.lineTo(x1, gy);
                    ctx.closePath();
                    ctx.fillStyle = side > 0 ? 'rgba(239,68,68,0.22)' : 'rgba(59,130,246,0.22)';
                    ctx.fill();
                  }

                  // Crisp gradient curve
                  const curveG = ctx.createLinearGradient(0, gy - gAmp, 0, gy + gAmp);
                  curveG.addColorStop(0, '#ef4444');
                  curveG.addColorStop(0.5, light ? '#64748b' : '#cbd5e1');
                  curveG.addColorStop(1, '#3b82f6');
                  ctx.strokeStyle = curveG;
                  ctx.lineWidth = 2.4;
                  ctx.beginPath();
                  for (let i = 0; i <= steps; i++) {
                    const frac = i / steps;
                    const xw = frac * worldL;
                    const val = clamp((A / 1.15) * Math.cos(om * t - k * xw), -1, 1);
                    const px = lerp(x0, x1, frac);
                    const py = gy - val * gAmp;
                    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                  }
                  ctx.stroke();
                  drawLabel(ctx, __t('s.ba5e7ba1'), x0 + 6, gy - gAmp - 8, col.dim, false, 'left');
                  ctx.restore();
                }
              }
            };

            const drawTransverse = (cy, ampPx) => {
              const N = 84;
              // Equilibrium axis
              ctx.save();
              ctx.strokeStyle = col.dim;
              ctx.lineWidth = 1.2;
              ctx.setLineDash([5, 5]);
              ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
              ctx.setLineDash([]);

              // Vertical track rail for tracked particle
              const markFrac = 14 / 41;
              const markXW = markFrac * worldL;
              const markX = lerp(x0, x1, markFrac);
              ctx.strokeStyle = 'rgba(248,113,113,0.45)';
              ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.moveTo(markX, cy - ampPx * 1.1); ctx.lineTo(markX, cy + ampPx * 1.1); ctx.stroke();

              // Soft filled wave area
              ctx.beginPath();
              ctx.moveTo(x0, cy);
              for (let i = 0; i <= N; i++) {
                const frac = i / N;
                const px = lerp(x0, x1, frac);
                const py = cy - ampPx * Math.sin(om * t - k * frac * worldL);
                ctx.lineTo(px, py);
              }
              ctx.lineTo(x1, cy);
              ctx.closePath();
              ctx.fillStyle = light ? 'rgba(14,165,233,0.16)' : 'rgba(56,189,248,0.14)';
              ctx.fill();

              // Smooth glowing curve
              ctx.strokeStyle = col.cyan;
              ctx.lineWidth = 2.8;
              ctx.beginPath();
              for (let i = 0; i <= N; i++) {
                const frac = i / N;
                const px = lerp(x0, x1, frac);
                const py = cy - ampPx * Math.sin(om * t - k * frac * worldL);
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();

              // Discrete beads
              if (showParticles) {
                for (let i = 0; i < 36; i++) {
                  const frac = i / 35;
                  const px = lerp(x0, x1, frac);
                  const py = cy - ampPx * Math.sin(om * t - k * frac * worldL);
                  ctx.fillStyle = col.accent;
                  ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
                }
              }

              // Tracked glowing particle
              const markY = cy - ampPx * Math.sin(om * t - k * markXW);
              ctx.fillStyle = col.coral;
              ctx.strokeStyle = '#fff';
              ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(markX, markY, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.restore();
            };

            // Header legend & propagation arrow
            drawArrow(ctx, x0, h - 24, x0 + 150, h - 24, col.amber, 2.2, 7.5, __t('s.1e635266'));

            if (mode === 'longitudinal') {
              drawPressureLegend(x1 - 190, 26, 190);
              const tubeH = Math.min(138, Math.max(96, h * 0.28));
              const tubeY = showGraph ? Math.max(68, h * 0.22) : (h - tubeH) * 0.48;
              drawAirTube(tubeY, tubeH, showGraph);
            } else if (mode === 'transverse') {
              drawTransverse(h * 0.48, Math.min(92, h * 0.22) * (A / 1.1));
            } else {
              drawPressureLegend(x1 - 190, 24, 190);
              const tubeH = Math.min(108, h * 0.24);
              drawAirTube(62, tubeH, false);
              drawLabel(ctx, __t('s.92ae28ad'), x0 + 4, 62 + tubeH + 28, col.dim, false, 'left');
              drawTransverse(62 + tubeH + Math.max(92, (h - (62 + tubeH) - 42) * 0.54), Math.min(62, h * 0.14) * (A / 1.1));
            }

            const relDP = (A * k) / 1.8;
            api.setReadout('v', `${fmt(lam * f)} m/s`, col.accent);
            api.setReadout('T', `${fmt(1 / f)} s`);
            api.setReadout('dp', `${fmt(relDP, 2)}×`, '#ef4444');
            api.setStatus(
              mode === 'longitudinal'
                ? __t('s.59e69cfe')
                : (mode === 'transverse'
                  ? __t('s.099a7fe5')
                  : __t('s.fa64f249'))
            );
          }
        };
      }
    },
    {
      id: 'interference', grade: '11', topic: __t('s.097f5e28'),
      title: __t('s.88d0cc15'),
      hint: __t('s.36982d76'),
      formulas: [__t('s.332e5677'), __t('s.42938754'), __t('s.young_formula')],
      guide: __t('s.cb5e1e40'),
      create(api) {
        let mode = 'ripple', sep = 4.0, lam = 0.9, D = 2.0, t = 0;
        let onS1 = true, onS2 = true, dPhiDeg = 0, showNodal = true;
        // Point M in world coords (ripple: x in [-8,8], y in [-5,5]; young: xM_mm in [-12,12])
        let mxW = 1.8, myW = -2.2, youngY = 0.25;
        let draggingM = false;
        let off = null;
        // 3D orbit camera state
        let yaw3d = 0.52, pitch3d = 0.58;
        let drag3d = false, lastPx = 0, lastPy = 0;

        api.addSelect({ label: __t('s.c4a9e99a'), value: mode, options: [
          { value: 'ripple', label: __t('s.09d05486') },
          { value: 'ripple3d', label: 'Mô hình 3D (xoay được)' },
          { value: 'young', label: __t('s.53c6f59e') }
        ], onChange: v => { mode = v; } });
        api.addToggle({ label: __t('s.c82c8dcb'), checked: true, onChange: v => onS1 = v });
        api.addToggle({ label: __t('s.95816dab'), checked: true, onChange: v => onS2 = v });
        api.addSelect({ label: __t('s.a40669b7'), value: '0', options: [
          { value: '0', label: __t('s.aae7e1ed') },
          { value: '180', label: __t('s.ad782147') },
          { value: '90', label: __t('s.342a675d') }
        ], onChange: v => { dPhiDeg = parseFloat(v); sPhi.set(dPhiDeg); } });
        const sPhi = api.addSlider({ label: __t('s.e21437e3'), min: 0, max: 360, step: 5, value: 0, unit: '°', decimals: 0, onChange: v => dPhiDeg = v });
        api.addSlider({ label: __t('s.fa7ab33a'), min: 1.0, max: 8.0, step: 0.2, value: sep, unit: __t('s.8209f12d'), onChange: v => sep = v });
        api.addSlider({ label: __t('s.e37614d4'), min: 0.35, max: 2.0, step: 0.05, value: lam, unit: __t('s.8209f12d'), onChange: v => lam = v });
        const sMx = api.addSlider({ label: __t('s.98dafb00'), min: -7.0, max: 7.0, step: 0.1, value: mxW, unit: __t('s.8209f12d'), onChange: v => mxW = v });
        const sMy = api.addSlider({ label: __t('s.ef5d77b7'), min: -4.5, max: 4.5, step: 0.1, value: myW, unit: __t('s.8209f12d'), onChange: v => {
          myW = v;
          youngY = clamp(v / 4.5, -0.95, 0.95);
        } });
        api.addToggle({ label: __t('s.1d67f2e8'), checked: true, onChange: v => showNodal = v });
        api.addReadout('d12', __t('s.2c10659f'));
        api.addReadout('dd', __t('s.0bbf16f1'));
        api.addReadout('i', __t('s.e5c0bb9a'));
        api.addReadout('mType', __t('s.cb25b274'));

        function setMFromCanvas(px, py, w, h) {
          if (mode === 'ripple') {
            const hTank = Math.round(h * 0.74);
            const wSpan = 16, hSpan = wSpan * hTank / w;
            mxW = clamp((px / w - 0.5) * wSpan, -7.2, 7.2);
            sMx.set(mxW);
            if (py <= hTank) {
              myW = clamp((py / hTank - 0.5) * hSpan, -4.5, 4.5);
              sMy.set(myW);
            }
          } else if (mode === 'young') {
            youngY = clamp((py - h / 2) / (h * 0.43), -0.95, 0.95);
            myW = youngY * 4.5;
            sMy.set(myW);
          }
        }

        const evalWave = (x, y, dPhi, activeCount) => {
          const k = 2 * Math.PI / lam;
          const s1x = -sep / 2, s2x = sep / 2;
          const r1 = Math.hypot(x - s1x, y), r2 = Math.hypot(x - s2x, y);
          let val = 0;
          if (onS1) val += Math.sin(k * r1 - t) / (1 + r1 * 0.045);
          if (onS2) val += Math.sin(k * r2 - t + dPhi) / (1 + r2 * 0.045);
          if (activeCount === 2) val *= 0.55;
          return clamp(val, -1, 1);
        };

        const evalEnv = (x, y, dPhi, activeCount) => {
          if (activeCount === 0) return 0;
          const s1x = -sep / 2, s2x = sep / 2;
          const r1 = Math.hypot(x - s1x, y), r2 = Math.hypot(x - s2x, y);
          const a1 = onS1 ? 1 / (1 + r1 * 0.045) : 0;
          const a2 = onS2 ? 1 / (1 + r2 * 0.045) : 0;
          if (activeCount === 1) return clamp(a1 + a2, 0, 1);
          const k = 2 * Math.PI / lam;
          const ph = k * (r2 - r1) + dPhi;
          return clamp(0.55 * Math.sqrt(Math.max(0, a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(ph))), 0, 1);
        };

        return {
          reset() { t = 0; mxW = 1.8; myW = -2.2; youngY = 0.25; yaw3d = 0.52; pitch3d = 0.58; sMx.set(mxW); sMy.set(myW); },
          update(dt) { t += dt * 4.2; },
          onPointerDown(x, y, w, h) {
            if (mode === 'ripple3d') {
              drag3d = true; lastPx = x; lastPy = y;
              return;
            }
            draggingM = true;
            setMFromCanvas(x, y, w, h);
          },
          onPointerMove(x, y, w, h) {
            if (mode === 'ripple3d') {
              if (!drag3d) return;
              yaw3d += (x - lastPx) * 0.008;
              pitch3d = clamp(pitch3d + (y - lastPy) * 0.006, 0.22, 1.25);
              lastPx = x; lastPy = y;
              return;
            }
            if (draggingM) setMFromCanvas(x, y, w, h);
          },
          onPointerUp() { draggingM = false; drag3d = false; },
          draw(ctx, w, h) {
            const col = C();
            const dPhi = deg2rad(dPhiDeg);
            const activeCount = (onS1 ? 1 : 0) + (onS2 ? 1 : 0);

            if (mode === 'ripple') {
              const hTank = Math.round(h * 0.74);
              const gY = hTank;
              const gH = h - hTank;

              // Crisp water ripple rendering in upper tank area
              const rw = 260, rh = Math.max(100, Math.round(rw * hTank / w));
              if (!off || off.width !== rw || off.height !== rh) {
                off = document.createElement('canvas'); off.width = rw; off.height = rh;
              }
              const octx = off.getContext('2d'), img = octx.createImageData(rw, rh), d = img.data;
              const wSpan = 16, hSpan = wSpan * rh / rw;
              for (let py = 0; py < rh; py++) {
                const y = (py / rh - 0.5) * hSpan;
                for (let px = 0; px < rw; px++) {
                  const x = (px / rw - 0.5) * wSpan;
                  const val = evalWave(x, y, dPhi, activeCount);
                  const idx = (py * rw + px) * 4;
                  const u = (val + 1) * 0.5;
                  const crest = Math.pow(Math.max(0, val), 2.2);
                  d[idx]     = Math.round(4 + u * 28 + crest * 195);
                  d[idx + 1] = Math.round(32 + u * 155 + crest * 68);
                  d[idx + 2] = Math.round(78 + u * 162 + crest * 15);
                  d[idx + 3] = 255;
                }
              }
              octx.putImageData(img, 0, 0);
              ctx.imageSmoothingEnabled = true;
              ctx.drawImage(off, 0, 0, w, hTank);

              const hSpanW = 16 * hTank / w;
              const toPxX = x => (x / 16 + 0.5) * w;
              const toPxY = y => (y / hSpanW + 0.5) * hTank;
              const px1 = toPxX(-sep / 2), px2 = toPxX(sep / 2), pyS = hTank / 2;

              // Draw hyperbolic maxima lines faintly when enabled
              if (showNodal && activeCount === 2) {
                const maxK = Math.floor(sep / lam);
                ctx.save();
                ctx.beginPath(); ctx.rect(0, 0, w, hTank); ctx.clip();
                for (let kk = -maxK; kk <= maxK; kk++) {
                  const delta = (kk - dPhi / (2 * Math.PI)) * lam;
                  if (Math.abs(delta) >= sep - 0.05) continue;
                  ctx.strokeStyle = kk === 0 ? '#facc15' : 'rgba(253, 224, 71, 0.35)';
                  ctx.lineWidth = kk === 0 ? 1.8 : 1.0;
                  ctx.setLineDash(kk === 0 ? [] : [4, 4]);
                  if (Math.abs(delta) < 0.02) {
                    ctx.beginPath(); ctx.moveTo(w / 2, 10); ctx.lineTo(w / 2, hTank - 6); ctx.stroke();
                  } else {
                    const a = delta / 2;
                    const c = sep / 2;
                    const b2 = c * c - a * a;
                    if (b2 <= 0) continue;
                    ctx.beginPath();
                    let first = true;
                    for (let i = -80; i <= 80; i++) {
                      const y = (i / 80) * (hSpanW * 0.49);
                      const x = Math.sign(a) * Math.abs(a) * Math.sqrt(1 + (y * y) / b2);
                      if (Math.abs(x) > 8.2) continue;
                      const sx = toPxX(x), sy = toPxY(y);
                      if (first) { ctx.moveTo(sx, sy); first = false; } else ctx.lineTo(sx, sy);
                    }
                    ctx.stroke();
                  }
                }
                ctx.restore();
              }

              // Point M & horizontal cross-section cut line
              const pmX = toPxX(mxW), pmY = clamp(toPxY(myW), 10, hTank - 10);
              ctx.save();
              ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([6, 4]);
              ctx.beginPath(); ctx.moveTo(0, pmY); ctx.lineTo(w, pmY); ctx.stroke();
              ctx.restore();

              const d1 = Math.hypot(mxW + sep / 2, myW);
              const d2 = Math.hypot(mxW - sep / 2, myW);
              const dd = d2 - d1;
              const phaseDiff = (2 * Math.PI / lam) * dd + dPhi;
              const ampFactor = activeCount === 2 ? Math.abs(Math.cos(phaseDiff / 2)) : (activeCount === 1 ? 0.5 : 0);
              const kOrder = (dd / lam) + dPhi / (2 * Math.PI);

              ctx.save();
              ctx.setLineDash([5, 4]);
              if (onS1) {
                ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(px1, pyS); ctx.lineTo(pmX, pmY); ctx.stroke();
              }
              if (onS2) {
                ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(px2, pyS); ctx.lineTo(pmX, pmY); ctx.stroke();
              }
              ctx.restore();

              if (onS1) drawLabel(ctx, `d₁=${fmt(d1,2)}`, (px1 + pmX) / 2 - 6, (pyS + pmY) / 2 - 12, '#7dd3fc', false, 'right');
              if (onS2) drawLabel(ctx, `d₂=${fmt(d2,2)}`, (px2 + pmX) / 2 + 6, (pyS + pmY) / 2 + 12, '#fdba74', false, 'left');

              // Draw vibrant sources S1, S2
              const drawSrc = (px, active, lbl) => {
                if (active) {
                  const glow = ctx.createRadialGradient(px, pyS, 3, px, pyS, 22);
                  glow.addColorStop(0, 'rgba(250, 204, 21, 0.95)');
                  glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
                  ctx.fillStyle = glow;
                  ctx.beginPath(); ctx.arc(px, pyS, 22, 0, Math.PI * 2); ctx.fill();
                }
                ctx.fillStyle = active ? '#fde047' : '#64748b';
                ctx.beginPath(); ctx.arc(px, pyS, 7.5, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
                drawLabel(ctx, active ? lbl : lbl + __t('s.e3b639d7'), px, pyS - 20, active ? '#fef08a' : '#cbd5e1', false, 'center');
              };
              drawSrc(px1, onS1, 'S₁');
              drawSrc(px2, onS2, 'S₂');

              // Draw draggable point M
              const mColor = activeCount < 2 ? '#e2e8f0' : ampFactor > 0.85 ? '#4ade80' : ampFactor < 0.2 ? '#fb7185' : '#fde047';
              ctx.save();
              ctx.fillStyle = mColor;
              ctx.beginPath(); ctx.arc(pmX, pmY, 8.5, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2; ctx.stroke();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.arc(pmX, pmY, 12 + Math.sin(t) * 2.5 * ampFactor, 0, Math.PI * 2); ctx.stroke();
              ctx.restore();
              drawLabel(ctx, __t('s.40f088f5'), pmX, pmY - 19, mColor, false, 'center');

              // ---- HORIZONTAL CROSS-SECTION GRAPH u(x, y_M, t) ----
              ctx.save();
              ctx.fillStyle = '#071324';
              ctx.fillRect(0, gY, w, gH);
              ctx.strokeStyle = 'rgba(56,189,248,0.45)';
              ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.moveTo(0, gY); ctx.lineTo(w, gY); ctx.stroke();

              const midGY = gY + gH * 0.56;
              const ampPx = gH * 0.34;
              // Zero equilibrium line
              ctx.strokeStyle = 'rgba(148,163,184,0.32)';
              ctx.lineWidth = 1;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(0, midGY); ctx.lineTo(w, midGY); ctx.stroke();
              ctx.setLineDash([]);

              // Vertical x = x_M guide line
              ctx.strokeStyle = 'rgba(74,222,128,0.35)';
              ctx.lineWidth = 1;
              ctx.setLineDash([3, 3]);
              ctx.beginPath(); ctx.moveTo(pmX, gY + 18); ctx.lineTo(pmX, h - 4); ctx.stroke();
              ctx.setLineDash([]);

              // Envelope ±A(x)
              const steps = 220;
              ctx.strokeStyle = 'rgba(250,204,21,0.30)';
              ctx.lineWidth = 1.1;
              for (const sign of [1, -1]) {
                ctx.beginPath();
                for (let i = 0; i <= steps; i++) {
                  const sx = (i / steps) * w;
                  const wx = (i / steps - 0.5) * 16;
                  const env = evalEnv(wx, myW, dPhi, activeCount);
                  const sy = midGY - sign * env * ampPx;
                  if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
                }
                ctx.stroke();
              }

              // Soft filled area under live wave curve
              ctx.beginPath();
              ctx.moveTo(0, midGY);
              for (let i = 0; i <= steps; i++) {
                const sx = (i / steps) * w;
                const wx = (i / steps - 0.5) * 16;
                const u = evalWave(wx, myW, dPhi, activeCount);
                ctx.lineTo(sx, midGY - u * ampPx);
              }
              ctx.lineTo(w, midGY);
              ctx.closePath();
              ctx.fillStyle = 'rgba(56,189,248,0.20)';
              ctx.fill();

              // Crisp live wave curve u(x, y_M, t)
              ctx.beginPath();
              for (let i = 0; i <= steps; i++) {
                const sx = (i / steps) * w;
                const wx = (i / steps - 0.5) * 16;
                const u = evalWave(wx, myW, dPhi, activeCount);
                const sy = midGY - u * ampPx;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
              }
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 2.2;
              ctx.stroke();

              // Live bobbing dot at M(x_M, u_M)
              const uM = evalWave(mxW, myW, dPhi, activeCount);
              const mDotY = midGY - uM * ampPx;
              ctx.fillStyle = mColor;
              ctx.beginPath(); ctx.arc(pmX, mDotY, 5.5, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

              // Graph labels
              ctx.font = 'bold 11px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.fillStyle = '#bae6fd';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'top';
              ctx.fillText(`Lát cắt ngang u(x, t) tại yₘ = ${fmt(myW, 1)}`, 12, gY + 6);
              ctx.fillStyle = 'rgba(250,204,21,0.75)';
              ctx.textAlign = 'right';
              ctx.fillText('— biên độ ±A(x)', w - 12, gY + 6);
              ctx.restore();

              const mType = activeCount < 2 ? __t('s.923405d0') : ampFactor > 0.9 ? __t('s.3a214052') : ampFactor < 0.18 ? __t('s.382e3c2d') : __t('s.intermediate');
              api.setReadout('d12', `${fmt(d1,2)} / ${fmt(d2,2)}`, '#38bdf8');
              api.setReadout('dd', __t('s.3da4c395', fmt(dd,2)), '#fbbf24');
              api.setReadout('i', `k ≈ ${fmt(kOrder,2)}`, '#38bdf8');
              api.setReadout('mType', mType, mType === __t('s.3a214052') ? '#4ade80' : mType === __t('s.382e3c2d') ? '#fb7185' : '#fbbf24');
              api.setStatus(__t('s.d5a2ddfc', fmt(mxW,1), fmt(myW,1), fmt(dd,2), fmt(kOrder,2), mType));
            } else if (mode === 'ripple3d') {
              // ---- INTERACTIVE 3D SURFACE WAVE INTERFERENCE MODEL (SMOOTH + AMPLITUDE COLORMAP) ----
              const bg = ctx.createLinearGradient(0, 0, 0, h);
              bg.addColorStop(0, '#050b18');
              bg.addColorStop(0.55, '#0a162b');
              bg.addColorStop(1, '#0e2240');
              ctx.fillStyle = bg;
              ctx.fillRect(0, 0, w, h);

              // GPU-accelerated WebGL surface renderer (silky smooth 140x104 mesh, 1 draw call, zero CPU sort!)
              const xMax = 7.4, yMax = 5.4;
              const cosY = Math.cos(yaw3d), sinY = Math.sin(yaw3d);
              const cosP = Math.cos(pitch3d), sinP = Math.sin(pitch3d);
              const fov = Math.min(w, h) * 1.18;
              const camDist = 17.8;
              const zAmp = 0.86;

              const project = (wx, wy, wz) => {
                const rx = wx * cosY - wy * sinY;
                const ry = wx * sinY + wy * cosY;
                const rz = wz;
                const y2 = ry * cosP - rz * sinP;
                const z2 = ry * sinP + rz * cosP;
                const depth = camDist + z2;
                const s = fov / Math.max(2, depth);
                return { sx: w / 2 + rx * s, sy: h * 0.52 - y2 * s * 0.90, depth };
              };

              // Lazily initialize pure WebGL context + shaders (reused every frame, 0 allocation)
              const getGL = () => {
                if (api._rippleGL === false) return null;
                if (api._rippleGL) return api._rippleGL;
                try {
                  const cv = document.createElement('canvas');
                  const gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: true, premultipliedAlpha: false });
                  if (!gl) { api._rippleGL = false; return null; }

                  const vsSrc = `
                    attribute vec2 aPos;
                    uniform float uTime, uLam, uSep, uDPhi, uOn1, uOn2, uZAmp;
                    uniform float uCosY, uSinY, uCosP, uSinP, uFov, uCamDist, uW, uH;
                    varying vec2 vWorld;
                    varying float vVal;

                    float waveH(vec2 p) {
                      float s = 0.0;
                      float k = 6.283185307 / max(0.05, uLam);
                      if (uOn1 > 0.5) {
                        float r1 = length(p + vec2(uSep * 0.5, 0.0));
                        s += sin(k * r1 - uTime) / (1.0 + 0.075 * r1);
                      }
                      if (uOn2 > 0.5) {
                        float r2 = length(p - vec2(uSep * 0.5, 0.0));
                        s += sin(k * r2 - uTime + uDPhi) / (1.0 + 0.075 * r2);
                      }
                      float cnt = uOn1 + uOn2;
                      float norm = (cnt > 1.5) ? s * 0.56 : s * 0.85;
                      // GLSL ES 1.0 compatible tanh
                      float e2 = exp(clamp(2.3 * norm, -16.0, 16.0));
                      return (e2 - 1.0) / (e2 + 1.0);
                    }

                    void main() {
                      float val = waveH(aPos);
                      float wz = val * uZAmp;
                      float rx = aPos.x * uCosY - aPos.y * uSinY;
                      float ry = aPos.x * uSinY + aPos.y * uCosY;
                      float y2 = ry * uCosP - wz * uSinP;
                      float z2 = ry * uSinP + wz * uCosP;
                      float depth = max(2.0, uCamDist + z2);
                      float sc = uFov / depth;
                      float sx = uW * 0.5 + rx * sc;
                      float sy = uH * 0.52 - y2 * sc * 0.90;
                      float ndcX = (sx / uW) * 2.0 - 1.0;
                      float ndcY = 1.0 - (sy / uH) * 2.0;
                      float ndcZ = clamp((depth - 4.0) / 36.0 * 2.0 - 1.0, -0.99, 0.99);
                      gl_Position = vec4(ndcX, ndcY, ndcZ, 1.0);
                      vWorld = aPos;
                      vVal = val;
                    }
                  `;

                  const fsSrc = `
                    precision mediump float;
                    varying vec2 vWorld;
                    varying float vVal;
                    uniform float uTime, uLam, uSep, uDPhi, uOn1, uOn2, uZAmp;

                    float waveH(vec2 p) {
                      float s = 0.0;
                      float k = 6.283185307 / max(0.05, uLam);
                      if (uOn1 > 0.5) {
                        float r1 = length(p + vec2(uSep * 0.5, 0.0));
                        s += sin(k * r1 - uTime) / (1.0 + 0.075 * r1);
                      }
                      if (uOn2 > 0.5) {
                        float r2 = length(p - vec2(uSep * 0.5, 0.0));
                        s += sin(k * r2 - uTime + uDPhi) / (1.0 + 0.075 * r2);
                      }
                      float cnt = uOn1 + uOn2;
                      float norm = (cnt > 1.5) ? s * 0.56 : s * 0.85;
                      float e2 = exp(clamp(2.3 * norm, -16.0, 16.0));
                      return (e2 - 1.0) / (e2 + 1.0);
                    }

                    vec3 ampColor(float v) {
                      float tc = clamp((v + 1.0) * 0.5, 0.0, 1.0);
                      vec3 c0 = vec3(0.118, 0.106, 0.471); // -A deep indigo
                      vec3 c1 = vec3(0.145, 0.388, 0.922); // -A/2 royal blue
                      vec3 c2 = vec3(0.024, 0.714, 0.831); //  0 cyan
                      vec3 c3 = vec3(0.980, 0.800, 0.082); // +A/2 gold
                      vec3 c4 = vec3(0.957, 0.247, 0.369); // +A coral
                      if (tc < 0.25) return mix(c0, c1, tc / 0.25);
                      if (tc < 0.50) return mix(c1, c2, (tc - 0.25) / 0.25);
                      if (tc < 0.75) return mix(c2, c3, (tc - 0.50) / 0.25);
                      return mix(c3, c4, (tc - 0.75) / 0.25);
                    }

                    void main() {
                      float eps = 0.06;
                      float hL = waveH(vWorld - vec2(eps, 0.0)) * uZAmp;
                      float hR = waveH(vWorld + vec2(eps, 0.0)) * uZAmp;
                      float hD = waveH(vWorld - vec2(0.0, eps)) * uZAmp;
                      float hU = waveH(vWorld + vec2(0.0, eps)) * uZAmp;
                      vec3 N = normalize(vec3(hL - hR, hD - hU, 2.0 * eps));
                      vec3 L = normalize(vec3(0.42, -0.34, 0.84));
                      float diff = max(dot(N, L), 0.0);
                      vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
                      float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.42;
                      vec3 base = ampColor(vVal);
                      vec3 color = base * (0.48 + 0.62 * diff) + vec3(spec);
                      gl_FragColor = vec4(clamp(color, 0.0, 1.0), 0.98);
                    }
                  `;

                  const compile = (type, src) => {
                    const sh = gl.createShader(type);
                    gl.shaderSource(sh, src);
                    gl.compileShader(sh);
                    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
                      throw new Error(gl.getShaderInfoLog(sh) || 'shader error');
                    }
                    return sh;
                  };
                  const prog = gl.createProgram();
                  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
                  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
                  gl.linkProgram(prog);
                  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
                    throw new Error(gl.getProgramInfoLog(prog) || 'link error');
                  }

                  // Static GPU grid 140x104 (uploaded ONCE, reused forever)
                  const gx = 140, gy = 104;
                  const verts = new Float32Array((gx + 1) * (gy + 1) * 2);
                  let vi = 0;
                  for (let j = 0; j <= gy; j++) {
                    const wy = (j / gy - 0.5) * 2 * yMax;
                    for (let i = 0; i <= gx; i++) {
                      const wx = (i / gx - 0.5) * 2 * xMax;
                      verts[vi++] = wx;
                      verts[vi++] = wy;
                    }
                  }
                  const indices = new Uint16Array(gx * gy * 6);
                  let ii = 0;
                  for (let j = 0; j < gy; j++) {
                    for (let i = 0; i < gx; i++) {
                      const a = j * (gx + 1) + i;
                      const b = a + 1;
                      const c = a + (gx + 1);
                      const d = c + 1;
                      indices[ii++] = a; indices[ii++] = b; indices[ii++] = d;
                      indices[ii++] = a; indices[ii++] = d; indices[ii++] = c;
                    }
                  }
                  const vbo = gl.createBuffer();
                  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
                  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

                  const ibo = gl.createBuffer();
                  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
                  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

                  gl.useProgram(prog);
                  const aPos = gl.getAttribLocation(prog, 'aPos');
                  gl.enableVertexAttribArray(aPos);
                  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

                  const u = {};
                  ['uTime','uLam','uSep','uDPhi','uOn1','uOn2','uZAmp','uCosY','uSinY','uCosP','uSinP','uFov','uCamDist','uW','uH'].forEach(n => {
                    u[n] = gl.getUniformLocation(prog, n);
                  });

                  gl.enable(gl.DEPTH_TEST);
                  api._rippleGL = { cv, gl, prog, u, count: indices.length };
                  return api._rippleGL;
                } catch (_) {
                  api._rippleGL = false;
                  return null;
                }
              };

              const glObj = getGL();
              if (glObj) {
                const { cv, gl, prog, u, count } = glObj;
                const dpr = Math.min(2, window.devicePixelRatio || 1);
                const rw = Math.max(1, Math.round(w * dpr));
                const rh = Math.max(1, Math.round(h * dpr));
                if (cv.width !== rw || cv.height !== rh) {
                  cv.width = rw; cv.height = rh;
                }
                gl.viewport(0, 0, rw, rh);
                gl.clearColor(0, 0, 0, 0);
                gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                gl.useProgram(prog);
                gl.uniform1f(u.uTime, t);
                gl.uniform1f(u.uLam, lam);
                gl.uniform1f(u.uSep, sep);
                gl.uniform1f(u.uDPhi, dPhi);
                gl.uniform1f(u.uOn1, onS1 ? 1.0 : 0.0);
                gl.uniform1f(u.uOn2, onS2 ? 1.0 : 0.0);
                gl.uniform1f(u.uZAmp, zAmp);
                gl.uniform1f(u.uCosY, cosY);
                gl.uniform1f(u.uSinY, sinY);
                gl.uniform1f(u.uCosP, cosP);
                gl.uniform1f(u.uSinP, sinP);
                gl.uniform1f(u.uFov, fov);
                gl.uniform1f(u.uCamDist, camDist);
                gl.uniform1f(u.uW, w);
                gl.uniform1f(u.uH, h);
                gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
                ctx.drawImage(cv, 0, 0, w, h);
              } else {
                // Lightweight Canvas2D fallback if WebGL is unavailable
                const nx = 44, ny = 32;
                const ampColor2D = (v) => {
                  const tC = clamp((v + 1) * 0.5, 0, 1);
                  const stops = [
                    { p: 0.00, r: 30, g: 27, b: 120 }, { p: 0.25, r: 37, g: 99, b: 235 },
                    { p: 0.50, r: 6, g: 182, b: 212 }, { p: 0.75, r: 250, g: 204, b: 21 },
                    { p: 1.00, r: 244, g: 63, b: 94 }
                  ];
                  let lo = stops[0], hi = stops[4];
                  for (let s = 0; s < 4; s++) {
                    if (tC >= stops[s].p && tC <= stops[s + 1].p) { lo = stops[s]; hi = stops[s + 1]; break; }
                  }
                  const f = (tC - lo.p) / Math.max(1e-5, hi.p - lo.p);
                  return [lo.r + (hi.r - lo.r) * f, lo.g + (hi.g - lo.g) * f, lo.b + (hi.b - lo.b) * f];
                };
                const evalSmooth2D = (wx, wy) => {
                  if (activeCount === 0) return 0;
                  let sum = 0;
                  if (onS1) { const r1 = Math.hypot(wx + sep / 2, wy); sum += Math.sin((2 * Math.PI / lam) * r1 - t) / (1 + 0.075 * r1); }
                  if (onS2) { const r2 = Math.hypot(wx - sep / 2, wy); sum += Math.sin((2 * Math.PI / lam) * r2 - t + dPhi) / (1 + 0.075 * r2); }
                  return Math.tanh((activeCount === 2 ? sum * 0.56 : sum * 0.85) * 1.15);
                };
                const grid = [];
                for (let j = 0; j <= ny; j++) {
                  const row = []; const wy = (j / ny - 0.5) * 2 * yMax;
                  for (let i = 0; i <= nx; i++) {
                    const wx = (i / nx - 0.5) * 2 * xMax; const val = evalSmooth2D(wx, wy);
                    row.push({ ...project(wx, wy, val * zAmp), val });
                  }
                  grid.push(row);
                }
                const quads = [];
                for (let j = 0; j < ny; j++) {
                  for (let i = 0; i < nx; i++) {
                    const p0 = grid[j][i], p1 = grid[j][i + 1], p2 = grid[j + 1][i + 1], p3 = grid[j + 1][i];
                    quads.push({ p0, p1, p2, p3, avgD: (p0.depth + p1.depth + p2.depth + p3.depth) * 0.25, avgV: (p0.val + p1.val + p2.val + p3.val) * 0.25 });
                  }
                }
                quads.sort((a, b) => b.avgD - a.avgD);
                for (const q of quads) {
                  const [cr, cg, cb] = ampColor2D(q.avgV);
                  ctx.fillStyle = `rgb(${Math.round(cr)},${Math.round(cg)},${Math.round(cb)})`;
                  ctx.beginPath();
                  ctx.moveTo(q.p0.sx, q.p0.sy); ctx.lineTo(q.p1.sx, q.p1.sy);
                  ctx.lineTo(q.p2.sx, q.p2.sy); ctx.lineTo(q.p3.sx, q.p3.sy);
                  ctx.closePath(); ctx.fill();
                }
              }

              // Amplitude colorbar legend on right edge
              const cbW = 14, cbH = Math.min(180, h * 0.42);
              const cbX = w - 38, cbY = Math.max(28, (h - cbH) * 0.5);
              ctx.save();
              const cbGrad = ctx.createLinearGradient(0, cbY, 0, cbY + cbH);
              cbGrad.addColorStop(0.00, '#f43f5e'); // +A coral
              cbGrad.addColorStop(0.25, '#facc15'); // +A/2 gold
              cbGrad.addColorStop(0.50, '#06b6d4'); //  0 cyan
              cbGrad.addColorStop(0.75, '#2563eb'); // -A/2 royal blue
              cbGrad.addColorStop(1.00, '#1e1b78'); // -A deep indigo
              drawRoundRect(ctx, cbX, cbY, cbW, cbH, 7);
              ctx.fillStyle = cbGrad;
              ctx.fill();
              ctx.strokeStyle = 'rgba(226,232,240,0.45)';
              ctx.lineWidth = 1.2;
              ctx.stroke();

              ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.fillStyle = '#e2e8f0';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillText('+A', cbX + cbW + 5, cbY + 6);
              ctx.fillText(' 0', cbX + cbW + 5, cbY + cbH * 0.5);
              ctx.fillText('−A', cbX + cbW + 5, cbY + cbH - 6);
              ctx.textAlign = 'center';
              ctx.fillStyle = '#94a3b8';
              ctx.fillText('Biên độ', cbX + cbW / 2, cbY - 12);
              ctx.restore();

              // 3D source markers S1 & S2
              const drawSrc3D = (sxW, active, phOff, lbl) => {
                const z = active ? Math.sin(-t + phOff) * zAmp * 0.7 : 0;
                const pTop = project(sxW, 0, z + 1.1);
                const pBot = project(sxW, 0, z);
                ctx.save();
                ctx.strokeStyle = active ? 'rgba(250,204,21,0.85)' : 'rgba(148,163,184,0.45)';
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(pBot.sx, pBot.sy); ctx.lineTo(pTop.sx, pTop.sy); ctx.stroke();
                ctx.fillStyle = active ? '#fde047' : '#64748b';
                ctx.beginPath(); ctx.arc(pBot.sx, pBot.sy, 6.5, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6; ctx.stroke();
                drawLabel(ctx, lbl, pTop.sx, pTop.sy - 10, active ? '#fef08a' : '#cbd5e1', false, 'center');
                ctx.restore();
              };
              drawSrc3D(-sep / 2, onS1, 0, 'S₁');
              drawSrc3D(sep / 2, onS2, dPhi, 'S₂');

              // 3D marker pin at point M
              const d1 = Math.hypot(mxW + sep / 2, myW);
              const d2 = Math.hypot(mxW - sep / 2, myW);
              const dd = d2 - d1;
              const phaseDiff = (2 * Math.PI / lam) * dd + dPhi;
              const ampFactor = activeCount === 2 ? Math.abs(Math.cos(phaseDiff / 2)) : (activeCount === 1 ? 0.5 : 0);
              const kOrder = (dd / lam) + dPhi / (2 * Math.PI);
              const uM = evalWave(mxW, myW, dPhi, activeCount);
              const mColor = activeCount < 2 ? '#e2e8f0' : ampFactor > 0.85 ? '#4ade80' : ampFactor < 0.2 ? '#fb7185' : '#fde047';
              const pM = project(mxW, myW, uM * zAmp);
              const pMTop = project(mxW, myW, uM * zAmp + 1.3);
              ctx.save();
              ctx.strokeStyle = mColor; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(pM.sx, pM.sy); ctx.lineTo(pMTop.sx, pMTop.sy); ctx.stroke();
              ctx.fillStyle = mColor;
              ctx.beginPath(); ctx.arc(pM.sx, pM.sy, 6, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
              drawLabel(ctx, 'M', pMTop.sx, pMTop.sy - 10, mColor, false, 'center');
              ctx.restore();

              // Hint text
              drawLabel(ctx, 'Kéo chuột trên khung để xoay mô hình 3D', w / 2, h - 18, 'rgba(186,230,253,0.8)', false, 'center');

              const mType = activeCount < 2 ? __t('s.923405d0') : ampFactor > 0.9 ? __t('s.3a214052') : ampFactor < 0.18 ? __t('s.382e3c2d') : __t('s.intermediate');
              api.setReadout('d12', `${fmt(d1,2)} / ${fmt(d2,2)}`, '#38bdf8');
              api.setReadout('dd', __t('s.3da4c395', fmt(dd,2)), '#fbbf24');
              api.setReadout('i', `k ≈ ${fmt(kOrder,2)}`, '#38bdf8');
              api.setReadout('mType', mType, mType === __t('s.3a214052') ? '#4ade80' : mType === __t('s.382e3c2d') ? '#fb7185' : '#fbbf24');
              api.setStatus(__t('s.d5a2ddfc', fmt(mxW,1), fmt(myW,1), fmt(dd,2), fmt(kOrder,2), mType));
            } else {
              // YOUNG'S DOUBLE SLIT WITH BRIGHT LIGHT EMISSION & RAYS
              ctx.fillStyle = '#050811'; ctx.fillRect(0, 0, w, h);
              const lampX = Math.max(44, w * 0.07);
              const slitX = w * 0.24;
              const screenX = w * 0.78;
              const sy1 = h / 2 - sep * 13;
              const sy2 = h / 2 + sep * 13;
              const lamNm = clamp(380 + (lam - 0.35) / 1.65 * 350, 380, 730);
              const rgb = wavelengthToRGB(lamNm);
              const rgbMatch = rgb.match(/\d+/g);
              const [cr, cg, cb] = rgbMatch ? rgbMatch.map(Number) : [255, 220, 0];
              const rgba = a => `rgba(${cr},${cg},${cb},${clamp(a,0,1)})`;
              const iPx = (lam * D / sep) * 78;

              // Glowing laser/monochromatic source lamp S0 on left
              const lGlow = ctx.createRadialGradient(lampX, h / 2, 4, lampX, h / 2, 72);
              lGlow.addColorStop(0, rgba(0.95));
              lGlow.addColorStop(0.35, rgba(0.45));
              lGlow.addColorStop(1, rgba(0));
              ctx.fillStyle = lGlow;
              ctx.beginPath(); ctx.arc(lampX, h / 2, 72, 0, Math.PI * 2); ctx.fill();

              // Incoming light cone from lamp to slit barrier
              const coneGrad = ctx.createLinearGradient(lampX, h / 2, slitX, h / 2);
              coneGrad.addColorStop(0, rgba(0.6));
              coneGrad.addColorStop(1, rgba(0.18));
              ctx.fillStyle = coneGrad;
              ctx.beginPath();
              ctx.moveTo(lampX, h / 2);
              ctx.lineTo(slitX, sy1 - 36);
              ctx.lineTo(slitX, sy2 + 36);
              ctx.closePath(); ctx.fill();

              // Lamp housing
              ctx.fillStyle = '#334155';
              drawRoundRect(ctx, lampX - 24, h / 2 - 14, 24, 28, 4); ctx.fill();
              ctx.fillStyle = rgb;
              ctx.beginPath(); ctx.arc(lampX, h / 2, 7, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, `λ=${fmt(lamNm,0)}nm`, lampX, h / 2 + 28, '#e2e8f0', false, 'center');

              // Emitted diffracted light cones from each open slit to screen E
              if (onS1) {
                const g1 = ctx.createLinearGradient(slitX, sy1, screenX, h / 2);
                g1.addColorStop(0, rgba(0.55)); g1.addColorStop(1, rgba(0.08));
                ctx.fillStyle = g1;
                ctx.beginPath(); ctx.moveTo(slitX + 4, sy1); ctx.lineTo(screenX, 20); ctx.lineTo(screenX, h - 20); ctx.closePath(); ctx.fill();
                // Animated wavefront arcs from S1
                ctx.save();
                ctx.beginPath(); ctx.rect(slitX + 4, 20, screenX - slitX - 4, h - 40); ctx.clip();
                ctx.strokeStyle = rgba(0.28); ctx.lineWidth = 1.4;
                const phaseOff = (t * 8) % 28;
                for (let r = phaseOff; r < screenX - slitX + 120; r += 28) {
                  ctx.beginPath(); ctx.arc(slitX + 4, sy1, r, -0.75, 0.75); ctx.stroke();
                }
                ctx.restore();
              }
              if (onS2) {
                const g2 = ctx.createLinearGradient(slitX, sy2, screenX, h / 2);
                g2.addColorStop(0, rgba(0.55)); g2.addColorStop(1, rgba(0.08));
                ctx.fillStyle = g2;
                ctx.beginPath(); ctx.moveTo(slitX + 4, sy2); ctx.lineTo(screenX, 20); ctx.lineTo(screenX, h - 20); ctx.closePath(); ctx.fill();
                ctx.save();
                ctx.beginPath(); ctx.rect(slitX + 4, 20, screenX - slitX - 4, h - 40); ctx.clip();
                ctx.strokeStyle = rgba(0.28); ctx.lineWidth = 1.4;
                const phaseOff = ((t * 8) + (dPhiDeg / 360) * 28) % 28;
                for (let r = phaseOff; r < screenX - slitX + 120; r += 28) {
                  ctx.beginPath(); ctx.arc(slitX + 4, sy2, r, -0.75, 0.75); ctx.stroke();
                }
                ctx.restore();
              }

              // Slit barrier
              ctx.fillStyle = '#475569';
              ctx.fillRect(slitX - 5, 18, 10, h - 36);
              if (onS1) {
                ctx.fillStyle = rgb; ctx.fillRect(slitX - 5, sy1 - 5, 10, 10);
                const sg1 = ctx.createRadialGradient(slitX + 2, sy1, 2, slitX + 2, sy1, 22);
                sg1.addColorStop(0, '#fff'); sg1.addColorStop(0.35, rgba(0.8)); sg1.addColorStop(1, rgba(0));
                ctx.fillStyle = sg1; ctx.beginPath(); ctx.arc(slitX + 2, sy1, 22, 0, Math.PI * 2); ctx.fill();
              }
              if (onS2) {
                ctx.fillStyle = rgb; ctx.fillRect(slitX - 5, sy2 - 5, 10, 10);
                const sg2 = ctx.createRadialGradient(slitX + 2, sy2, 2, slitX + 2, sy2, 22);
                sg2.addColorStop(0, '#fff'); sg2.addColorStop(0.35, rgba(0.8)); sg2.addColorStop(1, rgba(0));
                ctx.fillStyle = sg2; ctx.beginPath(); ctx.arc(slitX + 2, sy2, 22, 0, Math.PI * 2); ctx.fill();
              }
              drawLabel(ctx, 'S₁', slitX - 18, sy1, '#e2e8f0', false, 'right');
              drawLabel(ctx, 'S₂', slitX - 18, sy2, '#e2e8f0', false, 'right');

              // Interference fringe screen E + intensity curve
              ctx.fillStyle = '#0f172a'; ctx.fillRect(screenX, 18, 52, h - 36);
              ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.strokeRect(screenX, 18, 52, h - 36);
              ctx.strokeStyle = 'rgba(148,163,184,0.3)'; ctx.setLineDash([4,4]);
              ctx.beginPath(); ctx.moveTo(slitX + 6, h / 2); ctx.lineTo(screenX + 52, h / 2); ctx.stroke();
              ctx.setLineDash([]);

              ctx.beginPath();
              for (let y = 20; y < h - 20; y++) {
                const dy = y - h / 2;
                let I = 0;
                if (activeCount === 2) {
                  I = Math.cos((Math.PI * dy / Math.max(4, iPx)) + dPhi / 2) ** 2;
                } else if (activeCount === 1) {
                  I = 0.45;
                }
                ctx.fillStyle = rgb; ctx.globalAlpha = I;
                ctx.fillRect(screenX + 2, y, 48, 1.5);
                const ix = screenX - I * 78;
                if (y === 20) ctx.moveTo(ix, y); else ctx.lineTo(ix, y);
              }
              ctx.globalAlpha = 1;
              ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.8; ctx.stroke();

              // Point M on screen E with crisp light rays from S1 & S2
              const pmY = h / 2 + youngY * (h * 0.43);
              const dyPx = pmY - h / 2;
              const kOrder = (dyPx / Math.max(4, iPx)) + dPhi / (2 * Math.PI);
              const IM = activeCount === 2 ? Math.cos(Math.PI * kOrder) ** 2 : (activeCount === 1 ? 0.45 : 0);
              if (onS1) {
                ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(slitX + 4, sy1); ctx.lineTo(screenX + 2, pmY); ctx.stroke();
              }
              if (onS2) {
                ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(slitX + 4, sy2); ctx.lineTo(screenX + 2, pmY); ctx.stroke();
              }
              ctx.globalAlpha = 1;
              ctx.fillStyle = '#fde047';
              ctx.beginPath(); ctx.arc(screenX + 26, pmY, 6.5, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6; ctx.stroke();
              drawLabel(ctx, `M (k=${fmt(kOrder,2)})`, screenX + 58, pmY, '#fde047', false, 'left');
              drawLabel(ctx, __t('s.164023ca'), screenX + 26, 10, '#cbd5e1', false, 'center');
              drawLabel(ctx, 'O', screenX + 60, h / 2, '#94a3b8', false, 'left');

              const iVal = lam * D / sep;
              const mType = activeCount < 2 ? __t('s.4518797a') : IM > 0.88 ? __t('s.97e1fed0') : IM < 0.12 ? __t('s.e74e949c') : __t('s.intermediate');
              api.setReadout('d12', `xₘ = ${fmt(dyPx / 78 * 2, 2)} mm`, '#38bdf8');
              api.setReadout('dd', `Δd ≈ ${fmt(kOrder * lam, 2)}λ`, '#fbbf24');
              api.setReadout('i', `i = ${fmt(iVal, 2)} mm`, '#38bdf8');
              api.setReadout('mType', mType, mType === __t('s.97e1fed0') ? '#4ade80' : mType === __t('s.e74e949c') ? '#fb7185' : '#fbbf24');
              api.setStatus(__t('s.ac2cd0e9', fmt(iVal,2), mType, fmt(kOrder,2)));
            }
          }
        };
      }
    },
    {
      id: 'standing', grade: '11', topic: __t('s.097f5e28'),
      title: __t('s.0a361ae4'),
      hint: __t('s.3c72f8ca'),
      formulas: [__t('s.e185f694'), __t('s.b6f37a91'), __t('s.166a4bbc')],
      guide: __t('s.0cac1b5e'),
      create(api) {
        let mode = 'fixed', simType = 'build', f = 15, v = 20, L = 2.0, t = 0;
        let showComponents = true;

        api.addSelect({ label: __t('s.5e36942b'), value: simType, options: [
          { value: 'build', label: __t('s.2e3e6d39') },
          { value: 'pulse', label: __t('s.482e4455') },
          { value: 'steady', label: __t('s.4d842792') }
        ], onChange: val => { simType = val; t = 0; } });
        api.addSelect({ label: __t('s.2e5a0750'), value: mode, options: [
          { value: 'fixed', label: __t('s.22b8bcbc') },
          { value: 'free', label: __t('s.81a8f57b') }
        ], onChange: val => { mode = val; t = 0; } });
        api.addSlider({ label: __t('s.f16ad992'), min: 5, max: 40, step: 0.5, value: f, unit: 'Hz', onChange: val => f = val });
        api.addSlider({ label: __t('s.27cf3e87'), min: 10, max: 40, step: 1, value: v, unit: 'm/s', decimals: 0, onChange: val => v = val });
        api.addSlider({ label: __t('s.3c75a312'), min: 1, max: 4, step: 0.2, value: L, unit: 'm', onChange: val => L = val });
        api.addToggle({ label: __t('s.42c517cc'), checked: true, onChange: val => showComponents = val });
        api.addButtons([{ label: __t('s.69aa0aeb'), primary: true, onClick: () => { t = 0; } }]);
        api.addReadout('lam', __t('s.5245d092'));
        api.addReadout('loops', __t('s.8b781464'));
        api.addReadout('phase', __t('s.37a1fd4c'));
        api.addReadout('match', __t('s.628221bc'));

        return {
          reset() { t = 0; },
          update(dt) {
            t += dt * 1.15;
            if (simType === 'pulse' && t > 4.6) t = 0;
            if (simType === 'build' && t > 9.0) t = 0;
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const x0 = 66, x1 = w - 66, cy = h * 0.50;
            const lam = v / f;
            const nHalf = (2 * L) / lam;
            const nearest = mode === 'fixed' ? Math.max(1, Math.round(nHalf)) : Math.max(0.5, Math.round(nHalf - 0.5) + 0.5);
            const detune = Math.abs(nHalf - nearest);
            const res = detune < 0.08;
            const k = 2 * Math.PI / lam;
            const om = 2 * Math.PI * 1.65;
            const vSim = om / k; // visual wave speed in L-units per second
            const signRef = mode === 'fixed' ? -1 : 1; // fixed flips phase, free keeps phase
            const A = 46;

            // Equilibrium axis
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke(); ctx.setLineDash([]);

            // Wall support at right end
            if (mode === 'fixed') {
              ctx.fillStyle = col.metal; ctx.fillRect(x1, cy - 82, 12, 164);
              ctx.strokeStyle = col.axis; ctx.lineWidth = 1.2;
              for (let yy = cy - 76; yy < cy + 80; yy += 10) {
                ctx.beginPath(); ctx.moveTo(x1 + 12, yy); ctx.lineTo(x1 + 22, yy + 7); ctx.stroke();
              }
            } else {
              // Vertical guide rod for free ring
              ctx.strokeStyle = col.metal; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(x1, cy - 82); ctx.lineTo(x1, cy + 82); ctx.stroke();
            }

            // Compute incident, reflected, and resultant displacements
            const N = 160;
            const yIncArr = new Array(N + 1).fill(0);
            const yRefArr = new Array(N + 1).fill(0);
            const yTotArr = new Array(N + 1).fill(0);

            let stageText = '';
            const pulseW = L * 0.24;
            const pSpeed = L * 0.62;

            for (let i = 0; i <= N; i++) {
              const xw = (i / N) * L;
              let yi = 0, yr = 0;
              if (simType === 'pulse') {
                // Single half-sine belly pulse traveling S -> Q -> S
                const dFront = t * pSpeed;
                const dIn = dFront - xw;
                if (dIn >= 0 && dIn <= pulseW) {
                  yi = A * 1.45 * Math.sin(Math.PI * dIn / pulseW);
                }
                const dRef = dFront - (2 * L - xw);
                if (dRef >= 0 && dRef <= pulseW) {
                  yr = signRef * A * 1.45 * Math.sin(Math.PI * dRef / pulseW);
                }
                stageText = dFront < L ? __t('s.1c46830a') : dFront < 2 * L ? __t('s.f63ae368') : __t('s.fe085974');
              } else if (simType === 'build') {
                // Continuous sinusoidal wave traveling from S, reflecting at Q, then creating standing wave!
                const travelTime = t * vSim;
                if (travelTime >= xw) {
                  yi = A * Math.sin(om * t - k * xw);
                }
                if (travelTime >= 2 * L - xw) {
                  const tRef = t - (2 * L - xw) / vSim;
                  yr = signRef * A * Math.sin(om * tRef);
                }
                stageText = travelTime < L ? __t('s.ac391517') : travelTime < 2 * L ? __t('s.a84b6bf0') : __t('s.d1503856');
              } else {
                // Pure steady standing wave
                const amp = clamp(82 - detune * 95, 28, 92);
                yi = (amp * 0.5) * Math.sin(om * t - k * xw);
                yr = signRef * (amp * 0.5) * Math.sin(om * t + k * xw - 2 * k * L);
                stageText = res ? __t('s.3db19ee2') : __t('s.17ee7961');
              }
              yIncArr[i] = yi;
              yRefArr[i] = yr;
              yTotArr[i] = yi + yr;
            }

            // Envelope for steady standing wave
            if (simType === 'steady') {
              const amp = clamp(82 - detune * 95, 28, 92);
              ctx.strokeStyle = col.dim; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
              for (const sgn of [1, -1]) {
                ctx.beginPath();
                for (let i = 0; i <= N; i++) {
                  const u = i / N, xw = u * L;
                  const px = lerp(x0, x1, u);
                  const env = mode === 'fixed' ? Math.abs(Math.sin(k * (L - xw))) : Math.abs(Math.cos(k * (L - xw)));
                  const py = cy + sgn * amp * env;
                  i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                }
                ctx.stroke();
              }
              ctx.setLineDash([]);
            }

            // Draw incident wave (cyan) and reflected wave (coral)
            if (showComponents) {
              ctx.save(); ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]);
              ctx.strokeStyle = col.cyan; ctx.beginPath();
              for (let i = 0; i <= N; i++) {
                const px = lerp(x0, x1, i / N), py = cy - yIncArr[i];
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();

              ctx.strokeStyle = col.coral; ctx.beginPath();
              for (let i = 0; i <= N; i++) {
                const px = lerp(x0, x1, i / N), py = cy - yRefArr[i];
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.restore();
            }

            // Draw resultant wave (thick solid green/amber)
            ctx.strokeStyle = (simType !== 'pulse' && res) ? col.accent : '#f59e0b';
            ctx.lineWidth = 3.2; ctx.beginPath();
            for (let i = 0; i <= N; i++) {
              const px = lerp(x0, x1, i / N), py = cy - yTotArr[i];
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Vibrating source S at left end
            const yS = cy - yTotArr[0];
            ctx.fillStyle = col.cyan;
            ctx.beginPath(); ctx.arc(x0, yS, 8, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
            drawLabel(ctx, __t('s.5a1a6d97'), x0, cy + 96, col.cyan, false, 'center');

            // Right end Q marker
            const yQ = cy - yTotArr[N];
            ctx.fillStyle = mode === 'fixed' ? col.amber : col.bg;
            ctx.strokeStyle = mode === 'fixed' ? '#fff' : col.coral; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(x1, yQ, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawLabel(ctx, mode === 'fixed' ? __t('s.000c5c0f') : __t('s.c8f926f9'), x1, cy + 96, mode === 'fixed' ? col.amber : col.coral, false, 'center');

            // Legend at top
            drawLabel(ctx, __t('s.aae424e4'), 36, 28, col.cyan, false, 'left');
            drawLabel(ctx, __t('s.e7417ade'), 132, 28, col.coral, false, 'left');
            drawLabel(ctx, __t('s.a0333906'), 252, 28, res ? col.accent : '#f59e0b', false, 'left');

            const bung = mode === 'fixed' ? Math.round(nHalf) : Math.floor(nHalf + 0.5);
            const nut = mode === 'fixed' ? bung + 1 : bung;
            api.setReadout('lam', `${fmt(lam)} m`);
            api.setReadout('loops', __t('s.07f38e17', bung, nut), col.accent);
            api.setReadout('phase', stageText.slice(0, 22), col.cyan);
            api.setReadout('match', res ? __t('s.0b59c7d8') : __t('s.4a71af96'), res ? col.accent : col.amber);
            api.setStatus(`<strong>${stageText}</strong> · ${mode === 'fixed' ? __t('s.ed1e7993') : __t('s.fed420bb')} · f<sub>ch</sub> ≈ <strong>${fmt(nearest * v / (2 * L), 1)} Hz</strong>`);
          }
        };
      }
    },
    {
      id: 'efield', grade: '11', topic: __t('s.7e069776'),
      title: __t('s.239714c6'),
      hint: __t('s.7e875168'),
      formulas: ['E = k|q| / r²', __t('s.3a0454fa'), 'F = q₀ · E,   V = k·q / r'],
      guide: __t('s.d3daa22d'),
      create(api) {
        // World coordinate space: x in [-10, 10] cm, y in [-6, 6] cm (larger testing area)
        const X_LIM = 10, Y_LIM = 6;
        const kConst = 9e3; // scaled for q in μC, r in m -> V in V, E in V/m (with r = cm * 0.01)

        const PRESETS = {
          dipole: () => ({
            charges: [{ x: -3.5, y: 0, q: 2 }, { x: 3.5, y: 0, q: -2 }],
            m: { x: 0, y: 2.5 }
          }),
          same_pos: () => ({
            charges: [{ x: -3.5, y: 0, q: 2 }, { x: 3.5, y: 0, q: 2 }],
            m: { x: 0, y: 2.5 }
          }),
          same_neg: () => ({
            charges: [{ x: -3.5, y: 0, q: -2 }, { x: 3.5, y: 0, q: -2 }],
            m: { x: 0, y: 2.5 }
          }),
          triangle: () => ({
            charges: [{ x: -3.0, y: -2.0, q: 2 }, { x: 3.0, y: -2.0, q: -2 }, { x: 0, y: 3.0, q: 2 }],
            m: { x: 0, y: 0 }
          }),
          single_pos: () => ({
            charges: [{ x: 0, y: 0, q: 3 }],
            m: { x: 3.5, y: 2.0 }
          }),
          quadrupole: () => ({
            charges: [
              { x: -3.0, y: 2.2, q: 2 }, { x: 3.0, y: 2.2, q: -2 },
              { x: -3.0, y: -2.2, q: -2 }, { x: 3.0, y: -2.2, q: 2 }
            ],
            m: { x: 0, y: 0 }
          })
        };

        let charges = PRESETS.dipole().charges;
        let ptM = PRESETS.dipole().m;
        let q0 = 1.0; // μC test charge
        let selectedIdx = 0;
        let dragTarget = null; // { type: 'charge', idx } | { type: 'M' }
        let showEquip = true, showLines = true, showVec = false, showDistR = true;
        let ctxMenuEl = null;

        function closeCtxMenu() {
          if (ctxMenuEl && ctxMenuEl.parentNode) ctxMenuEl.parentNode.removeChild(ctxMenuEl);
          ctxMenuEl = null;
        }
        window.addEventListener('pointerdown', (ev) => {
          if (ctxMenuEl && !ctxMenuEl.contains(ev.target)) closeCtxMenu();
        });
        window.addEventListener('keydown', (ev) => {
          if (ev.key === 'Escape') closeCtxMenu();
        });

        function worldToPx(wx, wy, w, h) {
          const pad = 22;
          const sc = Math.min((w - pad * 2) / (X_LIM * 2), (h - pad * 2) / (Y_LIM * 2));
          return { x: w / 2 + wx * sc, y: h / 2 - wy * sc, sc };
        }
        function pxToWorld(px, py, w, h) {
          const pad = 22;
          const sc = Math.min((w - pad * 2) / (X_LIM * 2), (h - pad * 2) / (Y_LIM * 2));
          return {
            x: clamp((px - w / 2) / sc, -X_LIM + 0.3, X_LIM - 0.3),
            y: clamp((h / 2 - py) / sc, -Y_LIM + 0.3, Y_LIM - 0.3)
          };
        }

        function syncSelectedSliders() {
          if (selectedIdx >= 0 && selectedIdx < charges.length) {
            const c = charges[selectedIdx];
            sQ.set(c.q);
            sQx.set(c.x);
            sQy.set(c.y);
          }
          sMx.set(ptM.x);
          sMy.set(ptM.y);
        }

        function applyPreset(key) {
          const p = (PRESETS[key] || PRESETS.dipole)();
          charges = p.charges;
          ptM = p.m;
          selectedIdx = charges.length ? 0 : -1;
          closeCtxMenu();
          syncSelectedSliders();
        }

        api.addSelect({
          label: __t('s.3622d911'),
          value: 'dipole',
          options: [
            { value: 'dipole', label: __t('s.a353586d') },
            { value: 'same_pos', label: __t('s.3e808240') },
            { value: 'same_neg', label: __t('s.4c707c2a') },
            { value: 'triangle', label: __t('s.7245bf5b') },
            { value: 'single_pos', label: __t('s.2d96a829') },
            { value: 'quadrupole', label: __t('s.97ba2198') }
          ],
          onChange: v => applyPreset(v)
        });

        api.addButtons([
          { label: __t('s.2bea4a31'), onClick: () => { charges.push({ x: Number(((Math.random() - 0.5) * 10).toFixed(1)), y: Number(((Math.random() - 0.5) * 6).toFixed(1)), q: 2 }); selectedIdx = charges.length - 1; syncSelectedSliders(); } },
          { label: __t('s.38c74af3'), onClick: () => { charges.push({ x: Number(((Math.random() - 0.5) * 10).toFixed(1)), y: Number(((Math.random() - 0.5) * 6).toFixed(1)), q: -2 }); selectedIdx = charges.length - 1; syncSelectedSliders(); } },
          { label: __t('s.d6453c96'), onClick: () => {
            if (!charges.length) return;
            const idx = (selectedIdx >= 0 && selectedIdx < charges.length) ? selectedIdx : charges.length - 1;
            charges.splice(idx, 1);
            selectedIdx = charges.length ? Math.min(idx, charges.length - 1) : -1;
            syncSelectedSliders();
          } },
          { label: __t('s.038b9afe'), onClick: () => { charges = []; selectedIdx = -1; closeCtxMenu(); } },
        ]);

        const sQ = api.addSlider({ label: __t('s.1059c912'), min: -8, max: 8, step: 0.5, value: 2, unit: 'μC', onChange: v => {
          if (selectedIdx >= 0 && selectedIdx < charges.length) charges[selectedIdx].q = v === 0 ? 0.5 : v;
        }});
        const sQx = api.addSlider({ label: __t('s.c49aa7f7'), min: -9.5, max: 9.5, step: 0.1, value: -3.5, unit: 'cm', decimals: 1, onChange: v => {
          if (selectedIdx >= 0 && selectedIdx < charges.length) charges[selectedIdx].x = v;
        }});
        const sQy = api.addSlider({ label: __t('s.26e14477'), min: -5.5, max: 5.5, step: 0.1, value: 0, unit: 'cm', decimals: 1, onChange: v => {
          if (selectedIdx >= 0 && selectedIdx < charges.length) charges[selectedIdx].y = v;
        }});

        const sMx = api.addSlider({ label: __t('s.eed5a6c3'), min: -9.5, max: 9.5, step: 0.1, value: ptM.x, unit: 'cm', decimals: 1, onChange: v => { ptM.x = v; } });
        const sMy = api.addSlider({ label: __t('s.dc6e1335'), min: -5.5, max: 5.5, step: 0.1, value: ptM.y, unit: 'cm', decimals: 1, onChange: v => { ptM.y = v; } });
        api.addSlider({ label: __t('s.806f0349'), min: -5, max: 5, step: 0.5, value: q0, unit: 'μC', onChange: v => q0 = v });

        api.addToggle({ label: __t('s.db629f87'), checked: true, onChange: v => showLines = v });
        api.addToggle({ label: __t('s.034b7f02'), checked: true, onChange: v => showDistR = v });
        api.addToggle({ label: __t('s.d358331c'), checked: true, onChange: v => showEquip = v });
        api.addToggle({ label: __t('s.364b08d2'), checked: false, onChange: v => showVec = v });

        api.addReadout('EM', __t('s.92c9eb2f'));
        api.addReadout('FM', __t('s.d61617bc'));
        api.addReadout('VM', __t('s.30c87154'));
        api.addReadout('sum', __t('s.59ad22b9'));

        function fieldAtPx(px, py, w, h) {
          const pw = pxToWorld(px, py, w, h);
          return fieldAtWorld(pw.x, pw.y);
        }

        function fieldAtWorld(wx, wy) {
          let ex = 0, ey = 0, pot = 0;
          for (const c of charges) {
            const dxM = (wx - c.x) * 0.01; // cm -> m
            const dyM = (wy - c.y) * 0.01;
            const r2 = dxM * dxM + dyM * dyM + 1e-4;
            const r = Math.sqrt(r2);
            const E = kConst * c.q / r2; // V/m (since q in μC * 1e-6 * 9e9 = 9e3)
            ex += E * dxM / r;
            ey += E * dyM / r;
            pot += kConst * c.q / r; // V
          }
          return { ex, ey, pot };
        }

        function drawFieldLine(ctx, startPxX, startPxY, dir, w, h, color) {
          let px = startPxX, py = startPxY;
          const pts = [[px, py]];
          for (let s = 0; s < 190; s++) {
            const { ex, ey } = fieldAtPx(px, py, w, h);
            const mag = Math.hypot(ex, ey);
            if (mag < 1e-2) break;
            // Note: screen Y is downward while world Y is upward
            px += dir * (ex / mag) * 8;
            py -= dir * (ey / mag) * 8;
            if (px < -10 || px > w + 10 || py < -10 || py > h + 10) break;
            pts.push([px, py]);
            const hit = charges.some(o => {
              const op = worldToPx(o.x, o.y, w, h);
              return (dir > 0 ? o.q < 0 : o.q > 0) && Math.hypot(px - op.x, py - op.y) < 16;
            });
            if (hit) break;
          }
          if (pts.length < 3) return;
          ctx.save();
          ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.85;
          ctx.beginPath();
          pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
          ctx.stroke();

          for (const idx of [Math.floor(pts.length * 0.34), Math.floor(pts.length * 0.7)]) {
            if (idx > 1 && idx < pts.length - 1) {
              const p1 = pts[idx - 1], p2 = pts[idx + 1];
              const vx = dir > 0 ? p2[0] - p1[0] : p1[0] - p2[0];
              const vy = dir > 0 ? p2[1] - p1[1] : p1[1] - p2[1];
              const ang = Math.atan2(vy, vx);
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.moveTo(p2[0], p2[1]);
              ctx.lineTo(p2[0] - 8.5 * Math.cos(ang - 0.45), p2[1] - 8.5 * Math.sin(ang - 0.45));
              ctx.lineTo(p2[0] - 8.5 * Math.cos(ang + 0.45), p2[1] - 8.5 * Math.sin(ang + 0.45));
              ctx.closePath(); ctx.fill();
            }
          }
          ctx.restore();
        }

        function openChargeContextMenu(clientX, clientY, targetType, idx, worldPt) {
          closeCtxMenu();
          const col = C();
          const menu = document.createElement('div');
          menu.style.cssText = `
            position: fixed; z-index: 9999; min-width: 215px;
            background: ${col.light ? '#ffffff' : '#1b273c'};
            color: ${col.text};
            border: 1px solid ${col.border};
            border-radius: 10px;
            box-shadow: 0 10px 28px rgba(0,0,0,0.28);
            padding: 10px 12px;
            font-size: 12px;
            display: flex; flex-direction: column; gap: 7px;
          `;
          menu.style.left = `${Math.min(clientX, window.innerWidth - 230)}px`;
          menu.style.top = `${Math.min(clientY, window.innerHeight - 250)}px`;

          const rowInput = (lbl, val, min, max, step, onInp) => {
            const r = document.createElement('div');
            r.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px;';
            const sp = document.createElement('span'); sp.textContent = lbl;
            const inp = document.createElement('input');
            inp.type = 'number'; inp.value = fmt(val, 1); inp.min = min; inp.max = max; inp.step = step;
            inp.style.cssText = `width:78px; padding:3px 6px; border-radius:6px; border:1px solid ${col.border}; background:${col.light ? '#f1f5f9' : '#0f172a'}; color:${col.text}; font-family:monospace; font-size:12px;`;
            inp.addEventListener('input', () => {
              const v = parseFloat(inp.value);
              if (Number.isFinite(v)) onInp(clamp(v, min, max));
            });
            r.append(sp, inp);
            return r;
          };

          const title = document.createElement('div');
          title.style.cssText = `font-weight:700; font-size:12px; color:${col.cyan}; border-bottom:1px solid ${col.border}; padding-bottom:5px;`;

          if (targetType === 'charge') {
            selectedIdx = idx;
            const c = charges[idx];
            title.textContent = __t('s.62b3ca71', idx + 1);
            menu.appendChild(title);
            menu.appendChild(rowInput(__t('s.9ff96fb0'), c.q, -10, 10, 0.5, v => { c.q = v === 0 ? 0.5 : v; syncSelectedSliders(); }));
            menu.appendChild(rowInput(__t('s.9fb2990c'), c.x, -9.5, 9.5, 0.1, v => { c.x = v; syncSelectedSliders(); }));
            menu.appendChild(rowInput(__t('s.d6296371'), c.y, -5.5, 5.5, 0.1, v => { c.y = v; syncSelectedSliders(); }));

            const btnRow = document.createElement('div');
            btnRow.style.cssText = 'display:flex; gap:6px; margin-top:2px;';
            const bFlip = document.createElement('button');
            bFlip.className = 'btn'; bFlip.style.flex = '1'; bFlip.style.justifyContent = 'center'; bFlip.textContent = __t('s.91f2e56e');
            bFlip.onclick = () => { c.q = -c.q; syncSelectedSliders(); closeCtxMenu(); };
            const bDel = document.createElement('button');
            bDel.className = 'btn'; bDel.style.flex = '1'; bDel.style.justifyContent = 'center'; bDel.style.color = '#e11d48'; bDel.textContent = __t('s.9b8b3e02');
            bDel.onclick = () => {
              charges.splice(idx, 1);
              selectedIdx = charges.length ? Math.min(idx, charges.length - 1) : -1;
              syncSelectedSliders();
              closeCtxMenu();
            };
            btnRow.append(bFlip, bDel);
            menu.appendChild(btnRow);
          } else if (targetType === 'M') {
            title.textContent = __t('s.8e3e6221');
            menu.appendChild(title);
            menu.appendChild(rowInput('xₘ (cm):', ptM.x, -9.5, 9.5, 0.1, v => { ptM.x = v; syncSelectedSliders(); }));
            menu.appendChild(rowInput('yₘ (cm):', ptM.y, -5.5, 5.5, 0.1, v => { ptM.y = v; syncSelectedSliders(); }));
            menu.appendChild(rowInput('q₀ (μC):', q0, -5, 5, 0.5, v => { q0 = v; }));
          } else {
            title.textContent = __t('s.08d72014', fmt(worldPt.x, 1), fmt(worldPt.y, 1));
            menu.appendChild(title);
            const mkBtn = (text, fn) => {
              const b = document.createElement('button');
              b.className = 'btn'; b.style.justifyContent = 'flex-start'; b.textContent = text;
              b.onclick = () => { fn(); syncSelectedSliders(); closeCtxMenu(); };
              return b;
            };
            menu.appendChild(mkBtn(__t('s.6d515bbf'), () => { charges.push({ x: worldPt.x, y: worldPt.y, q: 2 }); selectedIdx = charges.length - 1; }));
            menu.appendChild(mkBtn(__t('s.461fd9f3'), () => { charges.push({ x: worldPt.x, y: worldPt.y, q: -2 }); selectedIdx = charges.length - 1; }));
            menu.appendChild(mkBtn(__t('s.32a03adf'), () => { ptM.x = worldPt.x; ptM.y = worldPt.y; }));
          }

          document.body.appendChild(menu);
          ctxMenuEl = menu;
        }

        return {
          reset() { applyPreset('dipole'); },
          cleanup() { closeCtxMenu(); },
          update() {},
          onContextMenu(e, x, y, w, h) {
            const mp = worldToPx(ptM.x, ptM.y, w, h);
            if (Math.hypot(x - mp.x, y - mp.y) < 22) {
              openChargeContextMenu(e.clientX, e.clientY, 'M', -1, ptM);
              return true;
            }
            const ci = charges.findIndex(c => {
              const cp = worldToPx(c.x, c.y, w, h);
              return Math.hypot(x - cp.x, y - cp.y) < 26;
            });
            if (ci >= 0) {
              openChargeContextMenu(e.clientX, e.clientY, 'charge', ci, charges[ci]);
              return true;
            }
            openChargeContextMenu(e.clientX, e.clientY, 'empty', -1, pxToWorld(x, y, w, h));
            return true;
          },
          onPointerDown(x, y, w, h, button) {
            if (button === 2) return; // handled by contextmenu
            closeCtxMenu();
            const mp = worldToPx(ptM.x, ptM.y, w, h);
            if (Math.hypot(x - mp.x, y - mp.y) < 22) {
              dragTarget = { type: 'M' };
              return;
            }
            const ci = charges.findIndex(c => {
              const cp = worldToPx(c.x, c.y, w, h);
              return Math.hypot(x - cp.x, y - cp.y) < 25;
            });
            if (ci >= 0) {
              dragTarget = { type: 'charge', idx: ci };
              selectedIdx = ci;
              syncSelectedSliders();
            } else {
              const wp = pxToWorld(x, y, w, h);
              ptM.x = wp.x;
              ptM.y = wp.y;
              syncSelectedSliders();
            }
          },
          onPointerMove(x, y, w, h) {
            if (!dragTarget) return;
            const wp = pxToWorld(x, y, w, h);
            if (dragTarget.type === 'M') {
              ptM.x = wp.x; ptM.y = wp.y;
            } else if (dragTarget.idx >= 0 && dragTarget.idx < charges.length) {
              charges[dragTarget.idx].x = wp.x;
              charges[dragTarget.idx].y = wp.y;
            }
            syncSelectedSliders();
          },
          onPointerUp() { dragTarget = null; },
          draw(ctx, w, h) {
            const col = C();
            // Coordinate grid (1 cm spacing)
            ctx.save();
            const o = worldToPx(0, 0, w, h);
            ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
            ctx.beginPath();
            for (let gx = -X_LIM; gx <= X_LIM; gx++) {
              const px = worldToPx(gx, 0, w, h).x;
              ctx.moveTo(px, 0); ctx.lineTo(px, h);
            }
            for (let gy = -Y_LIM; gy <= Y_LIM; gy++) {
              const py = worldToPx(0, gy, w, h).y;
              ctx.moveTo(0, py); ctx.lineTo(w, py);
            }
            ctx.stroke();
            // Principal Oxy axes
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.55;
            ctx.beginPath();
            ctx.moveTo(10, o.y); ctx.lineTo(w - 10, o.y);
            ctx.moveTo(o.x, 10); ctx.lineTo(o.x, h - 10);
            ctx.stroke();
            ctx.font = '10px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center';
            for (let gx = -8; gx <= 8; gx += 2) {
              if (gx === 0) continue;
              const px = worldToPx(gx, 0, w, h).x;
              ctx.fillText(gx, px, o.y + 13);
            }
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            for (let gy = -4; gy <= 4; gy += 2) {
              if (gy === 0) continue;
              const py = worldToPx(0, gy, w, h).y;
              ctx.fillText(gy, o.x - 6, py);
            }
            drawLabel(ctx, 'x (cm)', w - 26, o.y - 12, col.dim, false, 'right');
            drawLabel(ctx, 'y (cm)', o.x + 8, 14, col.dim, false, 'left');
            ctx.restore();

            if (showEquip && charges.length) {
              const step = 20;
              for (let y = 0; y < h; y += step) {
                for (let x = 0; x < w; x += step) {
                  const p = fieldAtPx(x + step / 2, y + step / 2, w, h).pot;
                  const a = clamp(Math.abs(p) * 0.00000075, 0, 0.28);
                  if (a > 0.03) {
                    ctx.fillStyle = p > 0 ? `rgba(244,63,94,${a})` : `rgba(56,189,248,${a})`;
                    ctx.fillRect(x, y, step, step);
                  }
                }
              }
            }

            if (showVec && charges.length) {
              const gs = 50;
              for (let y = gs / 2; y < h; y += gs) {
                for (let x = gs / 2; x < w; x += gs) {
                  const { ex, ey } = fieldAtPx(x, y, w, h);
                  const mag = Math.hypot(ex, ey);
                  if (mag < 2e4) continue;
                  const len = clamp(Math.log10(mag) * 4.2 - 12, 8, 26);
                  drawArrow(ctx, x, y, x + (ex / mag) * len, y - (ey / mag) * len, col.accent, 1.35, 5);
                }
              }
            }

            // Crisp electric field lines for BOTH positive and negative charges
            if (showLines && charges.length) {
              charges.filter(c => c.q > 0).forEach(c => {
                const cp = worldToPx(c.x, c.y, w, h);
                const nLines = Math.max(8, Math.min(16, Math.round(Math.abs(c.q) * 4) + 4));
                for (let i = 0; i < nLines; i++) {
                  const a0 = (i / nLines) * Math.PI * 2;
                  drawFieldLine(ctx, cp.x + Math.cos(a0) * 19, cp.y + Math.sin(a0) * 19, 1, w, h, col.amber);
                }
              });
              const hasPos = charges.some(o => o.q > 0);
              charges.filter(c => c.q < 0).forEach(c => {
                const cp = worldToPx(c.x, c.y, w, h);
                const nLines = hasPos ? 6 : 12;
                for (let i = 0; i < nLines; i++) {
                  const a0 = (i / nLines) * Math.PI * 2 + (hasPos ? Math.PI / 6 : 0);
                  drawFieldLine(ctx, cp.x + Math.cos(a0) * 19, cp.y + Math.sin(a0) * 19, -1, w, h, col.cyan);
                }
              });
            }

            // Distance lines r_i from each charge to point M
            const mp = worldToPx(ptM.x, ptM.y, w, h);
            if (showDistR) {
              ctx.save();
              ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
              charges.forEach((c, idx) => {
                const cp = worldToPx(c.x, c.y, w, h);
                const distCm = Math.hypot(ptM.x - c.x, ptM.y - c.y);
                ctx.strokeStyle = c.q > 0 ? 'rgba(244,63,94,0.65)' : 'rgba(56,189,248,0.65)';
                ctx.beginPath(); ctx.moveTo(cp.x, cp.y); ctx.lineTo(mp.x, mp.y); ctx.stroke();
                drawLabel(ctx, `r${idx + 1}=${fmt(distCm, 1)}cm`, (cp.x + mp.x) / 2, (cp.y + mp.y) / 2 - 10, c.q > 0 ? col.coral : col.cyan, false, 'center');
              });
              ctx.restore();
            }

            // Draw charges
            charges.forEach((c, idx) => {
              const cp = worldToPx(c.x, c.y, w, h);
              const gC = ctx.createRadialGradient(cp.x - 5, cp.y - 5, 2, cp.x, cp.y, 18);
              if (c.q > 0) { gC.addColorStop(0, '#fda4af'); gC.addColorStop(1, '#e11d48'); }
              else { gC.addColorStop(0, '#7dd3fc'); gC.addColorStop(1, '#0284c7'); }
              ctx.fillStyle = gC;
              ctx.beginPath(); ctx.arc(cp.x, cp.y, 18, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
              if (idx === selectedIdx) {
                ctx.save();
                ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.4; ctx.setLineDash([4, 3]);
                ctx.beginPath(); ctx.arc(cp.x, cp.y, 24, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
              }
              ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(c.q > 0 ? '+' : '−', cp.x, cp.y + 1);
              drawLabel(ctx, `q${idx + 1}=${c.q > 0 ? '+' : ''}${fmt(c.q, 1)}μC`, cp.x, cp.y + 29, c.q > 0 ? col.coral : col.cyan, false, 'center');
            });

            // Calculate field E and force F at M (use real SI: q in μC, r in cm)
            const { ex, ey, pot } = fieldAtWorld(ptM.x, ptM.y);
            const Emag = Math.hypot(ex, ey); // V/m
            const Fx = q0 * 1e-6 * ex;       // N
            const Fy = q0 * 1e-6 * ey;
            const Fmag = Math.hypot(Fx, Fy);

            // Draw LONGER, clearer component vectors Ei at M
            const maxRefE = Math.max(Emag, ...charges.map(c => {
              const dxM = (ptM.x - c.x) * 0.01, dyM = (ptM.y - c.y) * 0.01;
              return Math.abs(kConst * c.q / (dxM * dxM + dyM * dyM + 1e-4));
            }), 1);
            const vecScale = 128 / maxRefE; // Longest vector scales cleanly up to ~128–150px!

            charges.forEach((c, idx) => {
              const dxM = (ptM.x - c.x) * 0.01;
              const dyM = (ptM.y - c.y) * 0.01;
              const r2 = dxM * dxM + dyM * dyM + 1e-4;
              const r = Math.sqrt(r2);
              const eVal = kConst * c.q / r2;
              const exi = eVal * dxM / r, eyi = eVal * dyM / r;
              const len = clamp(Math.hypot(exi, eyi) * vecScale, 32, 148);
              const ang = Math.atan2(-eyi, exi);
              drawArrow(ctx, mp.x, mp.y, mp.x + Math.cos(ang) * len, mp.y + Math.sin(ang) * len,
                c.q > 0 ? 'rgba(244,63,94,0.75)' : 'rgba(56,189,248,0.75)', 2.1, 7, `E${idx + 1}`, true);
            });

            // Resultant E vector (long, bold green)
            if (Emag > 1e3) {
              const eLen = clamp(Emag * vecScale, 42, 165);
              drawArrow(ctx, mp.x, mp.y, mp.x + (ex / Emag) * eLen, mp.y - (ey / Emag) * eLen,
                col.accent, 3.4, 10, `E (${fmt(Emag / 1e6, 2)} MV/m)`, true);
            }
            // Electrostatic Force vector F = q0 * E (long, bold violet)
            if (Math.abs(q0) > 0.01 && Emag > 1e3) {
              const fLen = clamp((Math.abs(q0) / 2.0) * Emag * vecScale * 0.92, 34, 152);
              const sgn = q0 >= 0 ? 1 : -1;
              drawArrow(ctx, mp.x, mp.y, mp.x + sgn * (ex / Emag) * fLen, mp.y - sgn * (ey / Emag) * fLen,
                col.violet, 2.9, 9, `F (${fmt(Fmag, 2)} N)`, true);
            }

            // Draw M marker
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(mp.x, mp.y, 7.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
            drawLabel(ctx, `M(${fmt(ptM.x,1)}, ${fmt(ptM.y,1)})`, mp.x, mp.y - 18, '#fde047', false, 'center');

            const qSum = charges.reduce((a, c) => a + c.q, 0);
            api.setReadout('EM', `${fmt(Emag / 1e6, 2)} MV/m`, col.accent);
            api.setReadout('FM', `${fmt(Fmag, 2)} N`, col.violet);
            api.setReadout('VM', `${fmt(pot / 1e3, 1)} kV`, col.amber);
            api.setReadout('sum', __t('s.7fd09249', charges.length, qSum > 0 ? '+' : '', fmt(qSum, 1)));
            api.setStatus(__t('s.b44d87ca', fmt(ptM.x,1), fmt(ptM.y,1), fmt(Emag / 1e6, 2), fmt(Fmag, 2)));
          }
        };
      }
    },
    {
      id: 'capacitor', grade: '11', topic: __t('s.7e069776'),
      title: __t('s.dd05e38b'),
      hint: __t('s.10200daf'),
      formulas: ['C = ε·ε₀·S / d,   Q = C·U,   W = ½CU²', __t('s.9bbebd38'), 'Song song: C<sub>b</sub> = ΣC<sub>i</sub>,  U<sub>b</sub> = U<sub>i</sub>'],
      guide: __t('s.4e2ef77c'),
      create(api) {
        let mode = 'builder'; // 'builder' | 'single'
        let orthoWire = true;
        // Single parallel-plate mode state
        let S = 0.04, d = 0.005, eps = 1, U0 = 12, sw = 'charge', uC = 0;
        const eps0 = 8.854e-12;

        // Interactive circuit builder state
        const palette = ['#38bdf8', '#fbbf24', '#c084fc', '#34d399', '#fb7185', '#60a5fa'];
        let nextCapId = 3;
        let nextNodeId = 3;
        let caps = [
          { id: 1, nx: 0.40, ny: 0.26, C: 4, color: palette[0], rot: 0 },
          { id: 2, nx: 0.70, ny: 0.26, C: 6, color: palette[1], rot: 0 }
        ];
        let freeNodes = [
          { id: 1, nx: 0.84, ny: 0.76 }
        ];
        let wires = [
          { a: 'bat+', b: 'c1_a', bend: 'vh' },
          { a: 'c1_b', b: 'c2_a', bend: 'hv' },
          { a: 'c2_b', b: 'n1', bend: 'hv' },
          { a: 'n1', b: 'bat-', bend: 'hv' }
        ];
        let selectedCapId = 1;
        let selectedNodeId = null;
        let activeTerm = null;
        let wireBendMode = 'auto'; // 'auto' | 'hv' | 'vh' — follows mouse movement direction
        let pointerPos = { x: 0, y: 0 };
        let snapPos = { x: 0, y: 0, alignX: null, alignY: null };
        let dragging = null; // { type: 'cap'|'node', id, startX, startY, moved }
        let dragOffset = { x: 0, y: 0 };
        let hoverTerm = null;
        let hoverWireIdx = -1;
        let hoverSplit = null; // { wireIdx, x, y }
        let lastBoard = null;
        let wireAnim = 0;

        api.addSelect({
          label: __t('s.c4a9e99a'), value: mode,
          options: [
            { value: 'builder', label: __t('s.399d747a') },
            { value: 'single', label: __t('s.ccbd9700') }
          ],
          onChange: v => { mode = v; activeTerm = null; dragging = null; }
        });
        api.addToggle({
          label: __t('s.3e138efb'),
          checked: true,
          onChange: v => { orthoWire = v; }
        });
        api.addSelect({
          label: __t('s.a0b18405'), value: sw,
          options: [
            { value: 'charge', label: __t('s.7cdc3e1e') },
            { value: 'discharge', label: __t('s.600228a0') },
            { value: 'open', label: __t('s.0d3107dd') }
          ],
          onChange: v => sw = v
        });
        const sU = api.addSlider({ label: __t('s.3dbafa46'), min: 3, max: 24, step: 1, value: U0, unit: 'V', decimals: 0, onChange: v => U0 = v });
        const sSelC = api.addSlider({
          label: __t('s.63fbf969'), min: 1, max: 24, step: 1, value: caps[0].C, unit: 'μF', decimals: 0,
          onChange: v => {
            const c = caps.find(item => item.id === selectedCapId);
            if (c) c.C = v;
          }
        });
        api.addSlider({ label: __t('s.ec360bfb'), min: 1, max: 6, step: 0.5, value: eps, onChange: v => eps = v });
        api.addSlider({ label: __t('s.07955ee1'), min: 0.002, max: 0.02, step: 0.001, value: d, unit: 'm', decimals: 3, onChange: v => d = v });

        api.addButtons([
          { label: __t('s.345a703d'), primary: true, onClick: () => addCap() },
          { label: __t('s.6feb61dd'), onClick: () => removeCap() },
          { label: __t('s.42b99767'), primary: true, onClick: () => rotateSelectedCap() },
          { label: __t('s.3e771484'), onClick: () => addFreeNode() },
          { label: __t('s.1e1ac7db'), onClick: () => removeFreeNode() },
          { label: __t('s.b38bda71'), onClick: () => applyPreset('series') },
          { label: __t('s.03aef06c'), onClick: () => applyPreset('parallel') },
          { label: __t('s.c97f00ec'), onClick: () => applyPreset('mixed') },
          { label: __t('s.8c24bcd6'), onClick: () => { activeTerm = null; } },
          { label: __t('s.cb54ad15'), onClick: () => { mode = 'builder'; wires = []; activeTerm = null; } }
        ]);

        api.addReadout('Cb', __t('s.181d56ec'));
        api.addReadout('Qb', __t('s.cf7e3e3d'));
        api.addReadout('U12', __t('s.ae8ab5de'));
        api.addReadout('W', __t('s.6265d061'));

        function syncSelectedSlider() {
          const c = caps.find(item => item.id === selectedCapId) || caps[0];
          if (c) {
            selectedCapId = c.id;
            sSelC.set(c.C);
          }
        }

        function rotateSelectedCap() {
          mode = 'builder';
          const c = caps.find(item => item.id === selectedCapId);
          if (c) c.rot = (c.rot === 90 ? 0 : 90);
        }

        function addCap() {
          mode = 'builder';
          if (caps.length >= 6) return;
          const idx = caps.length;
          const col = idx % 3, row = Math.floor(idx / 3);
          const cObj = {
            id: nextCapId++,
            nx: clamp(0.36 + col * 0.24, 0.24, 0.86),
            ny: clamp(0.30 + row * 0.38, 0.18, 0.84),
            C: 4 + (idx % 3) * 2,
            color: palette[idx % palette.length],
            rot: 0
          };
          caps.push(cObj);
          selectedCapId = cObj.id;
          selectedNodeId = null;
          syncSelectedSlider();
        }

        function removeCap() {
          mode = 'builder';
          if (caps.length <= 1) return;
          const rem = caps.pop();
          const kA = `c${rem.id}_a`, kB = `c${rem.id}_b`;
          wires = wires.filter(w => w.a !== kA && w.b !== kA && w.a !== kB && w.b !== kB);
          if (selectedCapId === rem.id) selectedCapId = caps[caps.length - 1].id;
          syncSelectedSlider();
        }

        function addFreeNode() {
          mode = 'builder';
          if (freeNodes.length >= 32) return;
          const idx = freeNodes.length;
          const nObj = {
            id: nextNodeId++,
            nx: clamp(0.28 + (idx % 5) * 0.14, 0.12, 0.90),
            ny: clamp(0.52 + (Math.floor(idx / 5) % 3) * 0.14 - 0.14, 0.14, 0.86)
          };
          freeNodes.push(nObj);
          selectedNodeId = nObj.id;
          selectedCapId = null;
        }

        function createNodeAt(px, py, geom) {
          if (freeNodes.length >= 40) return null;
          const nx = clamp((px - geom.bx) / geom.bw, 0.08, 0.95);
          const ny = clamp((py - geom.by) / geom.bh, 0.08, 0.93);
          const nObj = { id: nextNodeId++, nx, ny };
          freeNodes.push(nObj);
          return `n${nObj.id}`;
        }

        function removeFreeNode() {
          mode = 'builder';
          if (freeNodes.length === 0) return;
          let remIdx = selectedNodeId !== null ? freeNodes.findIndex(n => n.id === selectedNodeId) : -1;
          if (remIdx === -1) remIdx = freeNodes.length - 1;
          const rem = freeNodes.splice(remIdx, 1)[0];
          const key = `n${rem.id}`;
          wires = wires.filter(w => w.a !== key && w.b !== key);
          selectedNodeId = null;
          if (activeTerm === key) activeTerm = null;
          if (!selectedCapId && caps.length) { selectedCapId = caps[0].id; syncSelectedSlider(); }
        }

        function applyPreset(kind) {
          mode = 'builder';
          activeTerm = null;
          wires = [];
          freeNodes = [];
          nextNodeId = 1;
          selectedNodeId = null;
          const mkNode = (nx, ny) => {
            const n = { id: nextNodeId++, nx, ny };
            freeNodes.push(n);
            return `n${n.id}`;
          };

          const n = caps.length;
          if (kind === 'series') {
            const nBR = mkNode(0.86, 0.76);
            caps.forEach((c, i) => {
              const row = Math.floor(i / 3);
              const col = i % 3;
              const isOdd = row % 2 === 1;
              const cxCol = isOdd ? (Math.min(2, n - row * 3 - 1) - col) : col;
              c.rot = 0;
              c.nx = n <= 2 ? lerp(0.40, 0.70, i) : (n === 3 ? lerp(0.32, 0.74, i / 2) : lerp(0.32, 0.74, cxCol / 2));
              c.ny = n <= 3 ? 0.26 : lerp(0.24, 0.76, row);
            });
            wires.push({ a: 'bat+', b: `c${caps[0].id}_a`, bend: 'vh' });
            for (let i = 0; i < n - 1; i++) {
              wires.push({ a: `c${caps[i].id}_b`, b: `c${caps[i + 1].id}_a`, bend: 'hv' });
            }
            wires.push({ a: `c${caps[n - 1].id}_b`, b: nBR, bend: 'hv' });
            wires.push({ a: nBR, b: 'bat-', bend: 'hv' });
          } else if (kind === 'parallel') {
            const topY = 0.22, botY = 0.78;
            let prevT = 'bat+', prevB = 'bat-';
            caps.forEach((c, i) => {
              const cx = n === 1 ? 0.56 : lerp(0.34, 0.84, i / (n - 1));
              c.rot = 90;
              c.nx = cx;
              c.ny = 0.50;
              const nt = mkNode(cx, topY);
              const nb = mkNode(cx, botY);
              wires.push({ a: prevT, b: nt });
              wires.push({ a: prevB, b: nb });
              wires.push({ a: nt, b: `c${c.id}_a` });
              wires.push({ a: `c${c.id}_b`, b: nb });
              prevT = nt;
              prevB = nb;
            });
          } else if (kind === 'mixed') {
            if (caps.length < 3) addCap();
            const m = caps.length;
            const nL = mkNode(0.22, 0.50);
            const nM = mkNode(0.54, 0.50);
            const nR = mkNode(0.86, 0.76);
            caps[0].rot = 0; caps[0].nx = 0.38; caps[0].ny = 0.30;
            caps[1].rot = 0; caps[1].nx = 0.38; caps[1].ny = 0.70;
            caps[2].rot = 0; caps[2].nx = 0.70; caps[2].ny = 0.50;
            wires.push({ a: 'bat+', b: nL });
            wires.push({ a: nL, b: `c${caps[0].id}_a` });
            wires.push({ a: nL, b: `c${caps[1].id}_a` });
            wires.push({ a: `c${caps[0].id}_b`, b: nM });
            wires.push({ a: `c${caps[1].id}_b`, b: nM });
            wires.push({ a: nM, b: `c${caps[2].id}_a` });
            let prevB = `c${caps[2].id}_b`;
            for (let i = 3; i < m; i++) {
              caps[i].rot = 90;
              caps[i].nx = lerp(0.76, 0.86, (i - 2) / Math.max(1, m - 2));
              caps[i].ny = 0.50;
              wires.push({ a: prevB, b: `c${caps[i].id}_a` });
              prevB = `c${caps[i].id}_b`;
            }
            wires.push({ a: prevB, b: nR });
            wires.push({ a: nR, b: 'bat-' });
          }
          if (!selectedCapId && caps.length) selectedCapId = caps[0].id;
          syncSelectedSlider();
        }

        // General nodal circuit solver (Union-Find + Gaussian Elimination)
        function solveNetwork() {
          const termKeys = ['bat+', 'bat-'];
          caps.forEach(c => { termKeys.push(`c${c.id}_a`, `c${c.id}_b`); });
          freeNodes.forEach(n => { termKeys.push(`n${n.id}`); });
          const parent = {};
          termKeys.forEach(k => parent[k] = k);
          const find = k => {
            while (parent[k] !== k) { parent[k] = parent[parent[k]]; k = parent[k]; }
            return k;
          };
          const union = (a, b) => {
            const ra = find(a), rb = find(b);
            if (ra !== rb) parent[ra] = rb;
          };
          wires.forEach(w => {
            if (parent[w.a] !== undefined && parent[w.b] !== undefined) union(w.a, w.b);
          });

          const rPos = find('bat+');
          const rNeg = find('bat-');
          if (rPos === rNeg) return { short: true, closed: false, Cb: 0, Qb: 0, Wtot: 0, capRes: {} };

          const nodeSet = new Set();
          termKeys.forEach(k => nodeSet.add(find(k)));
          const adj = {};
          nodeSet.forEach(n => adj[n] = new Set());
          caps.forEach(c => {
            const na = find(`c${c.id}_a`), nb = find(`c${c.id}_b`);
            if (na !== nb) { adj[na].add(nb); adj[nb].add(na); }
          });

          const reachFrom = start => {
            const vis = new Set([start]);
            const q = [start];
            while (q.length) {
              const cur = q.shift();
              adj[cur].forEach(nx => { if (!vis.has(nx)) { vis.add(nx); q.push(nx); } });
            }
            return vis;
          };
          const visPos = reachFrom(rPos);
          const visNeg = reachFrom(rNeg);
          const activeNodes = Array.from(nodeSet).filter(n => n !== rPos && n !== rNeg && visPos.has(n) && visNeg.has(n));
          const idxMap = {};
          activeNodes.forEach((n, i) => idxMap[n] = i);

          const V = {};
          V[rPos] = U0;
          V[rNeg] = 0;

          const m = activeNodes.length;
          if (m > 0) {
            const A = Array.from({ length: m }, () => new Array(m).fill(0));
            const b = new Array(m).fill(0);
            caps.forEach(c => {
              const na = find(`c${c.id}_a`), nb = find(`c${c.id}_b`);
              if (na === nb) return;
              const ia = idxMap[na], ib = idxMap[nb];
              const aAct = ia !== undefined, bAct = ib !== undefined;
              const aFix = na === rPos || na === rNeg;
              const bFix = nb === rPos || nb === rNeg;
              if (!((aAct || aFix) && (bAct || bFix))) return;
              const cap = c.C;
              if (aAct) {
                A[ia][ia] += cap;
                if (bAct) A[ia][ib] -= cap;
                else if (bFix) b[ia] += cap * V[nb];
              }
              if (bAct) {
                A[ib][ib] += cap;
                if (aAct) A[ib][ia] -= cap;
                else if (aFix) b[ib] += cap * V[na];
              }
            });
            for (let i = 0; i < m; i++) {
              if (Math.abs(A[i][i]) < 1e-12) A[i][i] = 1e-12;
            }
            for (let i = 0; i < m; i++) {
              let maxR = i;
              for (let r = i + 1; r < m; r++) {
                if (Math.abs(A[r][i]) > Math.abs(A[maxR][i])) maxR = r;
              }
              [A[i], A[maxR]] = [A[maxR], A[i]];
              [b[i], b[maxR]] = [b[maxR], b[i]];
              const piv = A[i][i];
              if (Math.abs(piv) < 1e-12) continue;
              for (let r = i + 1; r < m; r++) {
                const f = A[r][i] / piv;
                for (let k = i; k < m; k++) A[r][k] -= f * A[i][k];
                b[r] -= f * b[i];
              }
            }
            const x = new Array(m).fill(0);
            for (let i = m - 1; i >= 0; i--) {
              let s = b[i];
              for (let k = i + 1; k < m; k++) s -= A[i][k] * x[k];
              x[i] = Math.abs(A[i][i]) > 1e-12 ? s / A[i][i] : 0;
              V[activeNodes[i]] = x[i];
            }
          }

          const capRes = {};
          let Wtot = 0, Qb = 0;
          const closedMain = visPos.has(rNeg);
          caps.forEach(c => {
            const na = find(`c${c.id}_a`), nb = find(`c${c.id}_b`);
            const va = V[na], vb = V[nb];
            const connected = closedMain && va !== undefined && vb !== undefined;
            const U = connected ? Math.abs(va - vb) : 0;
            const Q = c.C * U;
            const W = 0.5 * c.C * U * U;
            const sign = connected ? (va > vb ? 1 : (vb > va ? -1 : 0)) : 0;
            capRes[c.id] = { U, Q, W, connected, sign, shorted: na === nb };
            Wtot += W;
            if (connected) {
              if (na === rPos && nb !== rPos) Qb += c.C * (U0 - vb);
              else if (nb === rPos && na !== rPos) Qb += c.C * (U0 - va);
            }
          });
          const Cb = U0 > 0 ? Qb / U0 : 0;
          return { short: false, closed: closedMain, Cb, Qb, Wtot, capRes, V, find };
        }

        function getGeometry(w, h) {
          const padTop = 62, padBot = 24, padL = 26, padR = 26;
          const bx = padL, by = padTop, bw = Math.max(240, w - padL - padR), bh = Math.max(200, h - padTop - padBot);
          const batX = bx + 54;
          const batCY = by + bh * 0.50;
          const batPos = { x: batX, y: batCY - 46, key: 'bat+' };
          const batNeg = { x: batX, y: batCY + 46, key: 'bat-' };

          const termMap = {
            'bat+': { x: batPos.x, y: batPos.y, kind: 'bat+' },
            'bat-': { x: batNeg.x, y: batNeg.y, kind: 'bat-' }
          };
          const nodeGeom = freeNodes.map(n => {
            const px = bx + n.nx * bw, py = by + n.ny * bh;
            const key = `n${n.id}`;
            termMap[key] = { x: px, y: py, kind: 'node', nodeId: n.id };
            return { n, x: px, y: py, key };
          });
          const capGeom = caps.map(c => {
            const cx = bx + c.nx * bw, cy = by + c.ny * bh;
            const isVert = c.rot === 90;
            const a = isVert
              ? { x: cx, y: cy - 34, key: `c${c.id}_a`, capId: c.id }
              : { x: cx - 34, y: cy, key: `c${c.id}_a`, capId: c.id };
            const b = isVert
              ? { x: cx, y: cy + 34, key: `c${c.id}_b`, capId: c.id }
              : { x: cx + 34, y: cy, key: `c${c.id}_b`, capId: c.id };
            termMap[a.key] = a;
            termMap[b.key] = b;
            const rotBtn = isVert
              ? { x: cx - 40, y: cy - 28 }
              : { x: cx + 32, y: cy - 32 };
            return { c, cx, cy, isVert, a, b, rotBtn };
          });
          return { bx, by, bw, bh, batX, batCY, batPos, batNeg, nodeGeom, capGeom, termMap };
        }

        function computeSnap(x, y, geom) {
          let sx = x, sy = y, alignX = null, alignY = null;
          let bestDx = 14, bestDy = 14;
          Object.keys(geom.termMap).forEach(k => {
            const p = geom.termMap[k];
            const dx = Math.abs(x - p.x);
            const dy = Math.abs(y - p.y);
            if (dx < bestDx) { bestDx = dx; sx = p.x; alignX = p.x; }
            if (dy < bestDy) { bestDy = dy; sy = p.y; alignY = p.y; }
          });
          return {
            x: clamp(sx, geom.bx + 18, geom.bx + geom.bw - 18),
            y: clamp(sy, geom.by + 18, geom.by + geom.bh - 18),
            alignX, alignY
          };
        }

        function wirePoints(p1, p2, bend = null) {
          if (!orthoWire || Math.abs(p1.x - p2.x) < 4 || Math.abs(p1.y - p2.y) < 4) {
            return [p1, p2];
          }
          if (bend === 'hv') return [p1, { x: p2.x, y: p1.y }, p2];
          if (bend === 'vh') return [p1, { x: p1.x, y: p2.y }, p2];
          if (Math.abs(p2.x - p1.x) >= Math.abs(p2.y - p1.y)) {
            return [p1, { x: p2.x, y: p1.y }, p2];
          }
          return [p1, { x: p1.x, y: p2.y }, p2];
        }

        // Compute collinear overlap length between two orthogonal segments
        function segOverlapLen(a1, a2, b1, b2) {
          const ah = Math.abs(a1.y - a2.y) < 2;
          const bh = Math.abs(b1.y - b2.y) < 2;
          if (ah && bh && Math.abs(a1.y - b1.y) < 3) {
            return Math.max(0, Math.min(Math.max(a1.x, a2.x), Math.max(b1.x, b2.x)) - Math.max(Math.min(a1.x, a2.x), Math.min(b1.x, b2.x)));
          }
          const av = Math.abs(a1.x - a2.x) < 2;
          const bv = Math.abs(b1.x - b2.x) < 2;
          if (av && bv && Math.abs(a1.x - b1.x) < 3) {
            return Math.max(0, Math.min(Math.max(a1.y, a2.y), Math.max(b1.y, b2.y)) - Math.max(Math.min(a1.y, a2.y), Math.min(b1.y, b2.y)));
          }
          return 0;
        }

        function scoreBendOverlap(p1, p2, bend, geom, excludeIdx = -1) {
          const pts = wirePoints(p1, p2, bend);
          let ov = 0;
          for (let i = 0; i < wires.length; i++) {
            if (i === excludeIdx) continue;
            const wr = wires[i];
            const q1 = geom.termMap[wr.a], q2 = geom.termMap[wr.b];
            if (!q1 || !q2) continue;
            const qpts = wirePoints(q1, q2, wr.bend);
            for (let s = 0; s < pts.length - 1; s++) {
              for (let r = 0; r < qpts.length - 1; r++) {
                ov += segOverlapLen(pts[s], pts[s + 1], qpts[r], qpts[r + 1]);
              }
            }
          }
          return ov;
        }

        function resolveWireBend(p1, p2, preferredBend, geom, excludeIdx = -1) {
          if (!orthoWire || Math.abs(p1.x - p2.x) < 4 || Math.abs(p1.y - p2.y) < 4) return 'hv';
          const ovHV = scoreBendOverlap(p1, p2, 'hv', geom, excludeIdx);
          const ovVH = scoreBendOverlap(p1, p2, 'vh', geom, excludeIdx);
          if (preferredBend === 'hv' && ovHV <= ovVH + 8) return 'hv';
          if (preferredBend === 'vh' && ovVH <= ovHV + 8) return 'vh';
          if (ovHV < ovVH) return 'hv';
          if (ovVH < ovHV) return 'vh';
          return preferredBend === 'vh' ? 'vh' : (preferredBend === 'hv' ? 'hv' : (Math.abs(p2.x - p1.x) >= Math.abs(p2.y - p1.y) ? 'hv' : 'vh'));
        }

        function wireMidpoint(p1, p2, bend = null) {
          const pts = wirePoints(p1, p2, bend);
          if (pts.length === 2) return { x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5 };
          const l1 = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          const l2 = Math.hypot(pts[2].x - pts[1].x, pts[2].y - pts[1].y);
          if (l1 >= l2) return { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
          return { x: (pts[1].x + pts[2].x) * 0.5, y: (pts[1].y + pts[2].y) * 0.5 };
        }

        function closestPointOnSegment(px, py, a, b) {
          const dx = b.x - a.x, dy = b.y - a.y;
          const len2 = dx * dx + dy * dy;
          if (len2 < 1e-4) return { x: a.x, y: a.y, d: Math.hypot(px - a.x, py - a.y) };
          const t = clamp(((px - a.x) * dx + (py - a.y) * dy) / len2, 0, 1);
          const qx = a.x + t * dx, qy = a.y + t * dy;
          return { x: qx, y: qy, d: Math.hypot(px - qx, py - qy) };
        }

        function findHitWireLine(x, y, geom, excludeTerm) {
          let best = null;
          for (let i = 0; i < wires.length; i++) {
            const w = wires[i];
            if (excludeTerm && (w.a === excludeTerm || w.b === excludeTerm)) continue;
            const p1 = geom.termMap[w.a], p2 = geom.termMap[w.b];
            if (!p1 || !p2) continue;
            const pts = wirePoints(p1, p2, w.bend);
            for (let s = 0; s < pts.length - 1; s++) {
              const cp = closestPointOnSegment(x, y, pts[s], pts[s + 1]);
              if (cp.d <= 10 && (!best || cp.d < best.d)) {
                best = { wireIdx: i, x: cp.x, y: cp.y, d: cp.d };
              }
            }
          }
          return best;
        }

        function findHitTerm(x, y, geom) {
          for (const key in geom.termMap) {
            const t = geom.termMap[key];
            if (Math.hypot(x - t.x, y - t.y) <= (t.kind === 'node' ? 14 : 15)) return key;
          }
          return null;
        }

        function findHitCapBody(x, y, geom) {
          for (let i = geom.capGeom.length - 1; i >= 0; i--) {
            const cg = geom.capGeom[i];
            if (Math.abs(x - cg.cx) <= 24 && Math.abs(y - cg.cy) <= 26) return cg;
          }
          return null;
        }

        function findHitWireMid(x, y, geom) {
          for (let i = wires.length - 1; i >= 0; i--) {
            const w = wires[i];
            const p1 = geom.termMap[w.a];
            const p2 = geom.termMap[w.b];
            if (!p1 || !p2) continue;
            const mp = wireMidpoint(p1, p2, w.bend);
            if (Math.hypot(x - mp.x, y - mp.y) <= 13) return i;
          }
          return -1;
        }

        function toggleWire(a, b, preferredBend = null, geom = null) {
          if (!a || !b || a === b) return;
          const idx = wires.findIndex(w => (w.a === a && w.b === b) || (w.a === b && w.b === a));
          if (idx >= 0) {
            wires.splice(idx, 1);
          } else {
            let bend = preferredBend === 'hv' || preferredBend === 'vh' ? preferredBend : null;
            if (geom && geom.termMap[a] && geom.termMap[b]) {
              bend = resolveWireBend(geom.termMap[a], geom.termMap[b], bend, geom);
            }
            wires.push({ a, b, bend });
          }
        }

        // Escape key cancels active wire cleanly
        const onKey = e => {
          if (e.key === 'Escape' && activeTerm) {
            activeTerm = null;
          } else if ((e.key === 'r' || e.key === 'R') && mode === 'builder' && selectedCapId !== null) {
            rotateSelectedCap();
          }
        };
        window.addEventListener('keydown', onKey);

        return {
          reset() {
            uC = 0;
            orthoWire = true;
            nextCapId = 3;
            nextNodeId = 2;
            caps = [
              { id: 1, nx: 0.40, ny: 0.26, C: 4, color: palette[0], rot: 0 },
              { id: 2, nx: 0.70, ny: 0.26, C: 6, color: palette[1], rot: 0 }
            ];
            freeNodes = [
              { id: 1, nx: 0.84, ny: 0.76 }
            ];
            wires = [
              { a: 'bat+', b: 'c1_a', bend: 'vh' },
              { a: 'c1_b', b: 'c2_a', bend: 'hv' },
              { a: 'c2_b', b: 'n1', bend: 'hv' },
              { a: 'n1', b: 'bat-', bend: 'hv' }
            ];
            selectedCapId = 1;
            selectedNodeId = null;
            activeTerm = null;
            wireBendMode = 'auto';
            dragging = null;
            U0 = 12; sU.set(12);
            syncSelectedSlider();
          },
          onPointerDown(x, y, w, h) {
            if (mode !== 'builder') return;
            const geom = lastBoard || getGeometry(w, h);
            pointerPos = { x, y };
            snapPos = computeSnap(x, y, geom);

            // 1. Floating rotate button on selected capacitor
            if (selectedCapId !== null) {
              const scg = geom.capGeom.find(cg => cg.c.id === selectedCapId);
              if (scg && Math.hypot(x - scg.rotBtn.x, y - scg.rotBtn.y) <= 13) {
                scg.c.rot = scg.c.rot === 90 ? 0 : 90;
                return;
              }
            }

            // 2. Click on terminal or free junction node
            const hitT = findHitTerm(x, y, geom);
            if (hitT) {
              const info = geom.termMap[hitT];
              if (!activeTerm) {
                activeTerm = hitT;
                wireBendMode = 'auto';
                if (info.kind === 'node') {
                  selectedNodeId = info.nodeId;
                  selectedCapId = null;
                  dragging = { type: 'node', id: info.nodeId, startX: x, startY: y, moved: false };
                  dragOffset = { x: x - info.x, y: y - info.y };
                }
              } else if (activeTerm === hitT) {
                // Click starting terminal again finishes/cancels wire
                activeTerm = null;
                wireBendMode = 'auto';
              } else {
                // Complete wire onto target terminal keeping mouse-drawn bend direction
                toggleWire(activeTerm, hitT, wireBendMode, geom);
                activeTerm = null;
                wireBendMode = 'auto';
              }
              return;
            }

            // 3. Click capacitor body (select & drag)
            const hitC = findHitCapBody(x, y, geom);
            if (hitC) {
              activeTerm = null;
              wireBendMode = 'auto';
              selectedCapId = hitC.c.id;
              selectedNodeId = null;
              syncSelectedSlider();
              dragging = { type: 'cap', id: hitC.c.id, startX: x, startY: y, moved: false };
              dragOffset = { x: x - hitC.cx, y: y - hitC.cy };
              return;
            }

            // 4. Smart wiring while activeTerm is selected:
            if (activeTerm) {
              // 4a. Click directly on another wire line => SMART T-JUNCTION SPLIT & CONNECT!
              const split = findHitWireLine(x, y, geom, activeTerm);
              if (split) {
                const newNodeKey = createNodeAt(split.x, split.y, geom);
                if (newNodeKey) {
                  const origW = wires[split.wireIdx];
                  const pStart = geom.termMap[activeTerm];
                  const splitPt = { x: split.x, y: split.y };
                  const newBend = pStart ? resolveWireBend(pStart, splitPt, wireBendMode, geom, split.wireIdx) : 'hv';
                  wires.splice(split.wireIdx, 1,
                    { a: origW.a, b: newNodeKey, bend: origW.bend || null },
                    { a: newNodeKey, b: origW.b, bend: origW.bend || null },
                    { a: activeTerm, b: newNodeKey, bend: newBend }
                  );
                  activeTerm = null;
                  wireBendMode = 'auto';
                }
                return;
              }
              // 4b. Click empty space inside board => SMART WAYPOINT NODE & CONTINUE CHAIN!
              if (x > geom.bx + 12 && x < geom.bx + geom.bw - 12 && y > geom.by + 12 && y < geom.by + geom.bh - 12) {
                const newNodeKey = createNodeAt(snapPos.x, snapPos.y, geom);
                if (newNodeKey) {
                  const pStart = geom.termMap[activeTerm];
                  const bend = pStart ? resolveWireBend(pStart, snapPos, wireBendMode, geom) : 'hv';
                  wires.push({ a: activeTerm, b: newNodeKey, bend });
                  activeTerm = newNodeKey;
                  wireBendMode = bend === 'hv' ? 'vh' : 'hv';
                  const nId = parseInt(newNodeKey.slice(1), 10);
                  selectedNodeId = nId;
                  selectedCapId = null;
                }
                return;
              }
            }

            // 5. Not wiring: click wire midpoint cut badge to delete wire
            const hitW = findHitWireMid(x, y, geom);
            if (hitW >= 0) {
              wires.splice(hitW, 1);
              return;
            }

            activeTerm = null;
            wireBendMode = 'auto';
          },
          onPointerMove(x, y, w, h) {
            if (mode !== 'builder') return;
            const geom = lastBoard || getGeometry(w, h);
            pointerPos = { x, y };
            snapPos = computeSnap(x, y, geom);
            hoverTerm = findHitTerm(x, y, geom);
            hoverSplit = (activeTerm && !hoverTerm) ? findHitWireLine(x, y, geom, activeTerm) : null;
            hoverWireIdx = (!activeTerm && !hoverTerm) ? findHitWireMid(x, y, geom) : -1;

            // Track initial mouse exit direction so orthogonal corner follows user's hand
            if (activeTerm && geom.termMap[activeTerm] && !dragging) {
              const p1 = geom.termMap[activeTerm];
              const dx = Math.abs(x - p1.x);
              const dy = Math.abs(y - p1.y);
              if (Math.hypot(dx, dy) > 12) {
                if (wireBendMode === 'auto') {
                  wireBendMode = dx >= dy ? 'hv' : 'vh';
                } else if (dx < 16 && dy > 24) {
                  wireBendMode = 'vh';
                } else if (dy < 16 && dx > 24) {
                  wireBendMode = 'hv';
                }
              }
            }

            if (dragging) {
              const movedDist = Math.hypot(x - dragging.startX, y - dragging.startY);
              if (movedDist > 5) dragging.moved = true;
              if (dragging.moved) {
                const nx = (x - dragOffset.x - geom.bx) / geom.bw;
                const ny = (y - dragOffset.y - geom.by) / geom.bh;
                if (dragging.type === 'cap') {
                  const c = caps.find(item => item.id === dragging.id);
                  if (c) {
                    c.nx = clamp(Math.round(nx * 50) / 50, 0.21, 0.90);
                    c.ny = clamp(Math.round(ny * 50) / 50, 0.14, 0.88);
                  }
                } else if (dragging.type === 'node') {
                  activeTerm = null; // dragging node repositions instead of drawing wire
                  wireBendMode = 'auto';
                  const nd = freeNodes.find(item => item.id === dragging.id);
                  if (nd) {
                    nd.nx = clamp(Math.round(nx * 50) / 50, 0.08, 0.94);
                    nd.ny = clamp(Math.round(ny * 50) / 50, 0.08, 0.92);
                  }
                }
              }
            }
          },
          onPointerUp(x, y, w, h) {
            if (mode !== 'builder') return;
            const wasDrag = dragging;
            dragging = null;
            if (wasDrag && wasDrag.moved) return;
            if (activeTerm) {
              const geom = lastBoard || getGeometry(w, h);
              const hitT = findHitTerm(x, y, geom);
              if (hitT && hitT !== activeTerm) {
                toggleWire(activeTerm, hitT, wireBendMode, geom);
                activeTerm = null;
                wireBendMode = 'auto';
              }
            }
          },
          update(dt) {
            const cdt = Math.min(dt, 0.05);
            wireAnim += cdt;
            if (mode === 'single') {
              const tau = 1.2;
              if (sw === 'charge') uC += ((U0 - uC) / tau) * cdt;
              else if (sw === 'discharge') uC += (-uC / tau) * cdt;
              uC = clamp(uC, 0, Math.max(U0, 24));
            }
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            if (mode === 'single') {
              const cap = eps * eps0 * S / d;
              const Q = cap * uC, W = 0.5 * cap * uC * uC;
              const WcapFull = Math.max(1e-18, 0.5 * cap * U0 * U0);
              const chargeFrac = clamp(uC / Math.max(1, U0), 0, 1);
              const isCharging = sw === 'charge' && Math.abs(U0 - uC) > 0.08;
              const isDischarging = sw === 'discharge' && uC > 0.08;
              const currentRel = sw === 'charge'
                ? clamp((U0 - uC) / Math.max(1, U0), -1, 1)
                : sw === 'discharge'
                  ? -clamp(uC / Math.max(1, U0), 0, 1)
                  : 0;

              // Status badge at top
              const topMsg = sw === 'charge'
                ? (isCharging ? `ĐANG NẠP TỤ: uC = ${fmt(uC, 1)} / ${U0} V` : `ĐÃ NẠP ĐẦY: uC = ${fmt(uC, 1)} V (dòng nạp i ≈ 0)`)
                : sw === 'discharge'
                  ? (isDischarging ? `ĐANG XẢ TỤ QUA TẢI R: uC = ${fmt(uC, 1)} V` : `ĐÃ XẢ HẾT: uC ≈ 0 V`)
                  : `KHÓA K MỞ (HỞ MẠCH): giữ nguyên uC = ${fmt(uC, 1)} V`;
              const topCol = sw === 'charge' ? col.accent : sw === 'discharge' ? col.amber : col.dim;
              drawLabel(ctx, topMsg, w * 0.44, 28, topCol, true, 'center');

              // Geometry: Battery (left) — Switch K (top) — Parallel-plate Capacitor (center) — Discharge Bulb/R (right)
              const cx = w * 0.44, cy = h * 0.54;
              const pW = Math.min(200, 110 + S * 1500);
              const gap = clamp(36 + d * 3600, 40, 108);
              const topY = Math.max(76, cy - gap / 2 - 58);
              const botY = Math.min(h - 58, cy + gap / 2 + 58);
              const batX = Math.max(66, cx - pW / 2 - 125);
              const rX = Math.min(w * 0.72 - 30, cx + pW / 2 + 95);
              const swX = (batX + cx) * 0.5;

              // Helper to draw animated current dots along a polyline
              const drawCurrentDots = (pts, dir, mag, color) => {
                if (mag < 0.03) return;
                ctx.save();
                ctx.fillStyle = color;
                const speedPx = 90 * mag;
                const spacing = 26;
                for (let s = 0; s < pts.length - 1; s++) {
                  const [x1, y1] = pts[s], [x2, y2] = pts[s + 1];
                  const segLen = Math.hypot(x2 - x1, y2 - y1);
                  if (segLen < 6) continue;
                  const phase = ((wireAnim * speedPx * (dir >= 0 ? 1 : -1)) % spacing + spacing) % spacing;
                  for (let p = phase; p < segLen; p += spacing) {
                    const f = p / segLen;
                    ctx.beginPath();
                    ctx.arc(lerp(x1, x2, f), lerp(y1, y2, f), 3.3, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
                ctx.restore();
              };

              // Wires
              ctx.save();
              ctx.strokeStyle = col.axis; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
              // Bottom common wire (bat- -> cap- -> R-)
              ctx.beginPath();
              ctx.moveTo(batX, botY); ctx.lineTo(rX, botY);
              ctx.stroke();
              // Left battery vertical wires
              ctx.beginPath();
              ctx.moveTo(batX, botY); ctx.lineTo(batX, cy + 16);
              ctx.moveTo(batX, cy - 16); ctx.lineTo(batX, topY);
              ctx.lineTo(swX - 24, topY);
              ctx.stroke();
              // Right discharge resistor/bulb vertical wires
              ctx.beginPath();
              ctx.moveTo(rX, botY); ctx.lineTo(rX, cy + 20);
              ctx.moveTo(rX, cy - 20); ctx.lineTo(rX, topY);
              ctx.lineTo(cx, topY);
              ctx.stroke();
              // Capacitor vertical leads
              ctx.beginPath();
              ctx.moveTo(cx, cy - gap / 2 - 14); ctx.lineTo(cx, topY);
              ctx.moveTo(cx, cy + gap / 2 + 14); ctx.lineTo(cx, botY);
              ctx.stroke();

              // Switch K (between battery branch, open, and discharge branch)
              ctx.strokeStyle = topCol; ctx.lineWidth = 3.2;
              if (sw === 'charge') {
                ctx.beginPath(); ctx.moveTo(swX - 24, topY); ctx.lineTo(cx, topY); ctx.stroke();
              } else if (sw === 'discharge') {
                // Break battery side cleanly, connect cap to R (already drawn via topY)
                ctx.strokeStyle = col.dim; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
                ctx.beginPath(); ctx.moveTo(swX - 24, topY); ctx.lineTo(swX - 6, topY - 18); ctx.stroke();
                ctx.setLineDash([]);
              } else {
                ctx.strokeStyle = col.dim; ctx.lineWidth = 2.8;
                ctx.beginPath(); ctx.moveTo(swX - 24, topY); ctx.lineTo(swX - 2, topY - 22); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx + 12, topY); ctx.stroke();
              }
              // Switch contact dots
              ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
              ctx.beginPath(); ctx.arc(swX - 24, topY, 4, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(cx, topY, 4, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, 'K', swX - 8, topY - 26, topCol, true, 'center');
              ctx.restore();

              // Animated current dots when charging or discharging
              if (sw === 'charge') {
                drawCurrentDots([[batX, cy - 16], [batX, topY], [cx, topY], [cx, cy - gap / 2 - 14]], 1, Math.abs(currentRel), col.accent);
                drawCurrentDots([[cx, cy + gap / 2 + 14], [cx, botY], [batX, botY], [batX, cy + 16]], 1, Math.abs(currentRel), col.accent);
              } else if (sw === 'discharge') {
                drawCurrentDots([[cx, cy - gap / 2 - 14], [cx, topY], [rX, topY], [rX, cy - 20]], 1, Math.abs(currentRel), col.amber);
                drawCurrentDots([[rX, cy + 20], [rX, botY], [cx, botY], [cx, cy + gap / 2 + 14]], 1, Math.abs(currentRel), col.amber);
              }

              // Battery symbol (left)
              ctx.save();
              ctx.strokeStyle = col.coral; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(batX - 20, cy - 16); ctx.lineTo(batX + 20, cy - 16); ctx.stroke();
              ctx.strokeStyle = col.cyan; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(batX - 11, cy + 16); ctx.lineTo(batX + 11, cy + 16); ctx.stroke();
              drawLabel(ctx, '+', batX - 26, cy - 16, col.coral, true, 'right');
              drawLabel(ctx, '−', batX - 22, cy + 16, col.cyan, true, 'right');
              drawLabel(ctx, `U = ${U0} V`, batX, cy + 3, col.text, true, 'center');
              ctx.restore();

              // Discharge lamp/resistor (right) that glows during discharge!
              ctx.save();
              const glow = sw === 'discharge' ? clamp(uC / Math.max(1, U0), 0, 1) : 0;
              if (glow > 0.04) {
                const gr = ctx.createRadialGradient(rX, cy, 4, rX, cy, 38 * (0.6 + 0.5 * glow));
                gr.addColorStop(0, `rgba(250,204,21,${0.75 * glow})`);
                gr.addColorStop(1, 'rgba(250,204,21,0)');
                ctx.fillStyle = gr;
                ctx.beginPath(); ctx.arc(rX, cy, 38 * (0.6 + 0.5 * glow), 0, Math.PI * 2); ctx.fill();
              }
              ctx.fillStyle = glow > 0.04 ? `rgba(254,240,138,${0.4 + 0.6 * glow})` : (light ? '#f8fafc' : '#1e293b');
              ctx.strokeStyle = glow > 0.04 ? '#d97706' : col.axis;
              ctx.lineWidth = 2.2;
              ctx.beginPath(); ctx.arc(rX, cy, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              // X inside lamp
              ctx.beginPath();
              ctx.moveTo(rX - 9, cy - 9); ctx.lineTo(rX + 9, cy + 9);
              ctx.moveTo(rX + 9, cy - 9); ctx.lineTo(rX - 9, cy + 9);
              ctx.stroke();
              drawLabel(ctx, 'Đèn xả R', rX, cy + 32, col.dim, false, 'center');
              ctx.restore();

              // Dielectric slab
              if (eps > 1) {
                ctx.fillStyle = light ? 'rgba(124,58,237,0.16)' : 'rgba(192,132,252,0.22)';
                ctx.fillRect(cx - pW / 2, cy - gap / 2, pW, gap);
                drawLabel(ctx, `ε = ${fmt(eps, 1)}`, cx + pW / 2 + 8, cy, col.violet, false, 'left');
              }
              // Plates
              ctx.fillStyle = col.coral;
              drawRoundRect(ctx, cx - pW / 2, cy - gap / 2 - 14, pW, 14, 3); ctx.fill();
              ctx.fillStyle = col.cyan;
              drawRoundRect(ctx, cx - pW / 2, cy + gap / 2, pW, 14, 3); ctx.fill();

              // Proportional + / - charges on plates
              const nCharges = Math.round(chargeFrac * 6);
              if (nCharges > 0) {
                ctx.save();
                ctx.font = 'bold 12px monospace';
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                for (let i = 0; i < nCharges; i++) {
                  const pxC = cx - pW * 0.36 + (nCharges === 1 ? pW * 0.36 : (i / (nCharges - 1)) * (pW * 0.72));
                  ctx.fillStyle = '#fff';
                  ctx.fillText('+', pxC, cy - gap / 2 - 7);
                  ctx.fillText('−', pxC, cy + gap / 2 + 7);
                }
                ctx.restore();
              }

              // Electric field arrows E inside capacitor
              const nA = Math.max(3, Math.round(pW / 38));
              if (chargeFrac > 0.04) {
                ctx.save();
                ctx.globalAlpha = chargeFrac;
                for (let i = 0; i < nA; i++) {
                  const ax = cx - pW / 2 + (i + 0.5) * (pW / nA);
                  drawArrow(ctx, ax, cy - gap / 2 + 4, ax, cy + gap / 2 - 4, col.amber, 1.8, 6);
                }
                ctx.restore();
              }

              // Energy bar W (nJ) scaled to current capacitor's full charge energy ½CU₀²
              const bx = Math.min(w - 58, w * 0.86), by0 = h - 72, maxH = h - 160;
              drawBoxPanel(ctx, bx - 44, 42, 88, h - 84, 'W (nJ)');
              const bh = clamp((W / WcapFull) * maxH, 0, maxH);
              ctx.fillStyle = sw === 'discharge' ? col.amber : col.accent;
              drawRoundRect(ctx, bx - 24, by0 - bh, 48, bh, 5); ctx.fill();
              ctx.strokeStyle = col.border; ctx.lineWidth = 1;
              drawRoundRect(ctx, bx - 24, by0 - maxH, 48, maxH, 5); ctx.stroke();
              drawLabel(ctx, `${fmt(W * 1e9, 2)}`, bx, by0 + 16, col.text, true, 'center');
              drawLabel(ctx, `${Math.round(chargeFrac * 100)}%`, bx, by0 - maxH - 12, sw === 'discharge' ? col.amber : col.accent, true, 'center');

              api.setReadout('Cb', `${fmt(cap * 1e12, 1)} pF`, col.violet);
              api.setReadout('Qb', `${fmt(Q * 1e9, 2)} nC`, col.amber);
              api.setReadout('U12', `${fmt(uC, 2)} V`, col.cyan);
              api.setReadout('W', `${fmt(W * 1e9, 2)} nJ`, col.accent);
              api.setStatus(topMsg);
              return;
            }

            const geom = getGeometry(w, h);
            lastBoard = geom;
            const sol = solveNetwork();
            const degMap = {};
            wires.forEach(wr => {
              degMap[wr.a] = (degMap[wr.a] || 0) + 1;
              degMap[wr.b] = (degMap[wr.b] || 0) + 1;
            });
            const realNodeCount = freeNodes.filter(n => (degMap[`n${n.id}`] || 0) >= 3).length;

            // Board background
            ctx.save();
            drawRoundRect(ctx, geom.bx, geom.by, geom.bw, geom.bh, 12);
            ctx.fillStyle = light ? 'rgba(241,245,249,0.52)' : 'rgba(15,23,42,0.52)';
            ctx.fill();
            ctx.strokeStyle = col.border;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();

            // Summary header bar
            drawBoxPanel(ctx, 18, 12, w - 36, 42, '');
            if (sol.short) {
              drawLabel(ctx, __t('s.19d274dc'), w / 2, 33, col.coral, false, 'center');
            } else {
              drawLabel(
                ctx,
                __t('s.3c1b2b2e', fmt(sol.Cb, 2), fmt(sol.Qb, 1), fmt(sol.Wtot, 1), caps.length, realNodeCount, wires.length),
                w / 2, 33, col.text, false, 'center'
              );
            }

            // Alignment guide lines while drawing wire
            if (activeTerm && !hoverTerm && !hoverSplit) {
              ctx.save();
              ctx.strokeStyle = col.cyan;
              ctx.globalAlpha = 0.28;
              ctx.lineWidth = 1;
              ctx.setLineDash([4, 4]);
              if (snapPos.alignX !== null) {
                ctx.beginPath(); ctx.moveTo(snapPos.alignX, geom.by + 6); ctx.lineTo(snapPos.alignX, geom.by + geom.bh - 6); ctx.stroke();
              }
              if (snapPos.alignY !== null) {
                ctx.beginPath(); ctx.moveTo(geom.bx + 6, snapPos.alignY); ctx.lineTo(geom.bx + geom.bw - 6, snapPos.alignY); ctx.stroke();
              }
              ctx.restore();
            }

            // Draw wires
            ctx.save();
            wires.forEach((wr, idx) => {
              const p1 = geom.termMap[wr.a];
              const p2 = geom.termMap[wr.b];
              if (!p1 || !p2) return;
              const bend = wr.bend || resolveWireBend(p1, p2, null, geom, idx);
              const pts = wirePoints(p1, p2, bend);
              const isHoverCut = idx === hoverWireIdx;
              const isHoverSplit = hoverSplit && hoverSplit.wireIdx === idx;
              ctx.strokeStyle = sol.short ? col.coral : (isHoverCut ? col.coral : (isHoverSplit ? col.amber : (light ? '#334155' : '#94a3b8')));
              ctx.lineWidth = (isHoverCut || isHoverSplit) ? 3.8 : 2.6;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              pts.forEach((pt, pi) => pi === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
              ctx.stroke();

              if (isHoverCut) {
                const mp = wireMidpoint(p1, p2, bend);
                ctx.fillStyle = col.coral;
                ctx.beginPath(); ctx.arc(mp.x, mp.y, 8, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(mp.x - 3.2, mp.y - 3.2); ctx.lineTo(mp.x + 3.2, mp.y + 3.2);
                ctx.moveTo(mp.x + 3.2, mp.y - 3.2); ctx.lineTo(mp.x - 3.2, mp.y + 3.2);
                ctx.stroke();
              }
            });

            // Live smart wire preview following mouse cursor & avoiding overlaps
            if (activeTerm && geom.termMap[activeTerm]) {
              const p1 = geom.termMap[activeTerm];
              const target = hoverTerm && geom.termMap[hoverTerm]
                ? geom.termMap[hoverTerm]
                : (hoverSplit ? { x: hoverSplit.x, y: hoverSplit.y } : { x: snapPos.x, y: snapPos.y });
              const previewBend = resolveWireBend(p1, target, wireBendMode, geom);
              const pts = wirePoints(p1, target, previewBend);
              ctx.strokeStyle = hoverSplit ? col.amber : col.accent;
              ctx.lineWidth = 2.6;
              ctx.setLineDash([6, 5]);
              ctx.beginPath();
              pts.forEach((pt, pi) => pi === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
              ctx.stroke();
              ctx.setLineDash([]);

              // Ghost node preview at snapped point
              if (!hoverTerm) {
                ctx.beginPath();
                ctx.arc(target.x, target.y, hoverSplit ? 7.5 : 5.5, 0, Math.PI * 2);
                ctx.fillStyle = hoverSplit ? col.amber : col.accent;
                ctx.globalAlpha = 0.85;
                ctx.fill();
                ctx.strokeStyle = light ? '#ffffff' : '#0f172a';
                ctx.lineWidth = 1.6;
                ctx.stroke();
                ctx.globalAlpha = 1;
              }
            }
            ctx.restore();

            // Fixed DC Voltage Source
            ctx.save();
            const bxS = geom.batX, byC = geom.batCY;
            drawRoundRect(ctx, bxS - 28, byC - 32, 56, 64, 8);
            ctx.fillStyle = light ? '#e2e8f0' : '#1e293b';
            ctx.fill();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(bxS - 16, byC - 7); ctx.lineTo(bxS + 16, byC - 7); ctx.stroke();
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(bxS - 9, byC + 7); ctx.lineTo(bxS + 9, byC + 7); ctx.stroke();
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(bxS, byC - 32); ctx.lineTo(geom.batPos.x, geom.batPos.y);
            ctx.moveTo(bxS, byC + 32); ctx.lineTo(geom.batNeg.x, geom.batNeg.y);
            ctx.stroke();
            drawLabel(ctx, '+', bxS + 20, byC - 40, col.coral, false, 'left');
            drawLabel(ctx, '−', bxS + 20, byC + 40, col.cyan, false, 'left');
            drawLabel(ctx, `${U0} V`, bxS, byC + 68, col.accent, false, 'center');
            ctx.restore();

            // Capacitors (horizontal 0° & vertical 90°)
            geom.capGeom.forEach(cg => {
              const { c, cx, cy, isVert, a, b, rotBtn } = cg;
              const info = sol.capRes[c.id] || { U: 0, Q: 0, W: 0, connected: false, sign: 0, shorted: false };
              const isSel = c.id === selectedCapId;

              ctx.save();
              if (isSel) {
                drawRoundRect(ctx, cx - 28, cy - 30, 56, 60, 10);
                ctx.fillStyle = light ? 'rgba(2,132,199,0.08)' : 'rgba(56,189,248,0.12)';
                ctx.fill();
                ctx.strokeStyle = c.color; ctx.lineWidth = 1.6;
                ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
              }

              ctx.strokeStyle = col.axis; ctx.lineWidth = 2.6;
              ctx.beginPath();
              if (isVert) {
                ctx.moveTo(a.x, a.y); ctx.lineTo(cx, cy - 8);
                ctx.moveTo(b.x, b.y); ctx.lineTo(cx, cy + 8);
              } else {
                ctx.moveTo(a.x, a.y); ctx.lineTo(cx - 8, cy);
                ctx.moveTo(b.x, b.y); ctx.lineTo(cx + 8, cy);
              }
              ctx.stroke();

              const chargeAlpha = info.connected ? clamp(info.U / Math.max(1, U0), 0.12, 0.95) : 0;
              if (chargeAlpha > 0) {
                ctx.fillStyle = c.color;
                ctx.globalAlpha = chargeAlpha * 0.18;
                if (isVert) ctx.fillRect(cx - 22, cy - 7, 44, 14);
                else ctx.fillRect(cx - 7, cy - 22, 14, 44);
                ctx.globalAlpha = 1;
              }

              ctx.strokeStyle = c.color; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
              ctx.beginPath();
              if (isVert) {
                ctx.moveTo(cx - 22, cy - 8); ctx.lineTo(cx + 22, cy - 8);
                ctx.moveTo(cx - 22, cy + 8); ctx.lineTo(cx + 22, cy + 8);
              } else {
                ctx.moveTo(cx - 8, cy - 22); ctx.lineTo(cx - 8, cy + 22);
                ctx.moveTo(cx + 8, cy - 22); ctx.lineTo(cx + 8, cy + 22);
              }
              ctx.stroke();

              if (info.connected && info.U > 0.05) {
                const sA = info.sign > 0 ? '+' : '−';
                const sB = info.sign > 0 ? '−' : '+';
                const cA = info.sign > 0 ? col.coral : col.cyan;
                const cB = info.sign > 0 ? col.cyan : col.coral;
                if (isVert) {
                  drawLabel(ctx, sA, cx - 18, cy - 19, cA, false, 'center');
                  drawLabel(ctx, sB, cx - 18, cy + 19, cB, false, 'center');
                } else {
                  drawLabel(ctx, sA, cx - 18, cy - 16, cA, false, 'center');
                  drawLabel(ctx, sB, cx + 18, cy - 16, cB, false, 'center');
                }
              }

              if (isVert) {
                drawLabel(ctx, `C_${c.id}=${c.C}μF`, cx + 30, cy - 10, c.color, false, 'left');
                drawLabel(ctx, info.shorted && !sol.short ? __t('s.0c8b43a1') : (info.connected ? `U_${c.id}=${fmt(info.U, 1)}V` : __t('s.8ed78e0b')), cx + 30, cy + 7, info.connected ? col.text : col.dim, false, 'left');
                if (info.connected && !info.shorted) {
                  drawLabel(ctx, `Q_${c.id}=${fmt(info.Q, 1)}μC`, cx + 30, cy + 23, col.dim, false, 'left');
                }
              } else {
                drawLabel(ctx, `C_${c.id} = ${c.C} μF`, cx, cy - 39, c.color, false, 'center');
                drawLabel(
                  ctx,
                  info.shorted && !sol.short ? __t('s.c4cbebd0') : (info.connected ? `U_${c.id}=${fmt(info.U, 1)}V · Q_${c.id}=${fmt(info.Q, 1)}μC` : __t('s.c7a137db')),
                  cx, cy + 38, info.shorted && !sol.short ? col.coral : (info.connected ? col.text : col.dim), false, 'center'
                );
              }

              if (isSel) {
                ctx.beginPath();
                ctx.arc(rotBtn.x, rotBtn.y, 11, 0, Math.PI * 2);
                ctx.fillStyle = col.cyan;
                ctx.fill();
                ctx.strokeStyle = light ? '#ffffff' : '#0f172a';
                ctx.lineWidth = 1.6;
                ctx.stroke();
                if (window.DrawKit) {
                  DrawKit.icon(ctx, 'rotateCW', rotBtn.x, rotBtn.y, 13, '#ffffff');
                }
              }
              ctx.restore();
            });

            // Terminals & free junction nodes (nút điện chuẩn chỉ hiện chấm đậm khi có >= 3 nhánh)
            Object.keys(geom.termMap).forEach(key => {
              const p = geom.termMap[key];
              const isAct = key === activeTerm;
              const isHov = key === hoverTerm;
              const isNode = p.kind === 'node';
              const isSelNode = isNode && p.nodeId === selectedNodeId;
              const deg = degMap[key] || 0;
              const isJunction = isNode && deg >= 3;
              const isBatPos = key === 'bat+';
              const isBatNeg = key === 'bat-';

              // Corner bends (deg === 2) stay seamless unless hovered, selected, or actively wiring
              if (isNode && !isJunction && !isAct && !isHov && !isSelNode && deg === 2) {
                return;
              }

              const fill = isAct ? col.accent
                : (isBatPos ? col.coral
                : (isBatNeg ? col.cyan
                : (isJunction ? (isSelNode ? col.amber : (light ? '#1e293b' : '#f1f5f9'))
                : (isNode ? (light ? '#f8fafc' : '#0f172a')
                : (light ? '#f8fafc' : '#0f172a')))));
              const stroke = isAct || isHov ? col.accent
                : (isSelNode ? col.amber
                : (isBatPos ? col.coral
                : (isBatNeg ? col.cyan
                : (isJunction ? (light ? '#0f172a' : '#e2e8f0') : col.axis))));

              ctx.save();
              if (isAct || isHov) {
                const pulse = isAct ? (Math.sin(wireAnim * 8) * 2 + 4) : 3;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 7 + pulse, 0, Math.PI * 2);
                ctx.strokeStyle = col.accent;
                ctx.globalAlpha = 0.45;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.globalAlpha = 1;
              }
              const rDot = isBatPos || isBatNeg ? 7 : (isJunction ? 5.6 : (isNode ? 4.4 : 5.5));
              ctx.beginPath();
              ctx.arc(p.x, p.y, rDot, 0, Math.PI * 2);
              ctx.fillStyle = fill;
              ctx.fill();
              ctx.strokeStyle = stroke;
              ctx.lineWidth = isJunction ? 1.8 : (isNode ? 1.6 : 2.2);
              ctx.stroke();
              ctx.restore();
            });

            // Smart contextual hint at bottom
            const hintMsg = activeTerm
              ? (hoverSplit
                  ? __t('s.b0ce5b87')
                  : (hoverTerm
                      ? (hoverTerm === activeTerm ? __t('s.82ed2f52') : __t('s.8ff87257'))
                      : __t('s.64276256')))
              : __t('s.44b3ff00');
            drawLabel(ctx, hintMsg, geom.bx + geom.bw / 2, geom.by + geom.bh - 11, activeTerm ? (hoverSplit ? col.amber : col.accent) : col.muted, false, 'center');

            const selObj = caps.find(c => c.id === selectedCapId) || caps[0];
            const selInfo = selObj ? (sol.capRes[selObj.id] || { U: 0, Q: 0 }) : { U: 0, Q: 0 };
            api.setReadout('Cb', sol.short ? __t('s.c35db90c') : `${fmt(sol.Cb, 2)} μF`, sol.short ? col.coral : col.violet);
            api.setReadout('Qb', sol.short ? '—' : `${fmt(sol.Qb, 1)} μC`, col.amber);
            api.setReadout('U12', selObj ? `C<sub>${selObj.id}</sub>: ${fmt(selInfo.U, 1)}V / ${fmt(selInfo.Q, 1)}μC` : '—', col.cyan);
            api.setReadout('W', sol.short ? '—' : `${fmt(sol.Wtot, 1)} μJ`, col.accent);
            api.setStatus(
              sol.short
                ? __t('s.e556ce75')
                : !sol.closed
                  ? __t('s.3c07af4b')
                  : __t('s.43c01ffe', caps.length, realNodeCount, fmt(sol.Cb, 2), fmt(sol.Qb, 1), fmt(sol.Wtot, 1))
            );
          }
        };
      }
    },
    {
      id: 'dc_circuit', grade: '11', topic: __t('s.c9957f9c'),
      title: __t('s.ba7f9df4'),
      hint: __t('s.58b2b632'),
      formulas: [__t('s.cf75fac2'), __t('s.61ecb691'), __t('s.a1519bed'), __t('s.3bcad186')],
      guide: __t('s.4b8403c2'),
      create(api) {
        let closed = true, conn = 'series', E = 12, r = 1, R1 = 6, R2 = 6, phase = 0;
        let showElectron = true, showCurrent = true, dcStyle = 'schematic';

        api.addSelect({ label: __t('s.0597f934'), value: dcStyle, options: [
          { value: 'schematic', label: __t('s.d41d254e') },
          { value: 'realistic', label: __t('s.7ed6b634') }
        ], onChange: v => dcStyle = v });

        api.addToggle({ label: __t('s.e1ec182c'), checked: true, onChange: v => closed = v });
        api.addSelect({ label: __t('s.f9d048b9'), value: conn, options: [
          { value: 'series', label: __t('s.d9cdc54a') },
          { value: 'parallel', label: __t('s.30ef8f77') },
          { value: 'single', label: __t('s.7f659b9f') }
        ], onChange: v => conn = v });
        api.addSlider({ label: __t('s.252ee61d'), min: 3, max: 24, step: 1, value: E, unit: 'V', decimals: 0, onChange: v => E = v });
        api.addSlider({ label: __t('s.2082bbda'), min: 0.5, max: 5, step: 0.5, value: r, unit: 'Ω', onChange: v => r = v });
        api.addSlider({ label: __t('s.a038a3ea'), min: 2, max: 20, step: 1, value: R1, unit: 'Ω', decimals: 0, onChange: v => R1 = v });
        api.addSlider({ label: __t('s.e8cb119d'), min: 2, max: 20, step: 1, value: R2, unit: 'Ω', decimals: 0, onChange: v => R2 = v });
        api.addToggle({ label: __t('s.21523436'), checked: true, onChange: v => showElectron = v });
        api.addToggle({ label: __t('s.dce81398'), checked: true, onChange: v => showCurrent = v });

        api.addReadout('I', __t('s.3d0f7fd4'));
        api.addReadout('U', __t('s.d42793a9'));
        api.addReadout('P1', __t('s.5e6baa72'));
        api.addReadout('H', __t('s.ad1784c4'));

        function calc() {
          const Rext = conn === 'single' ? R1 : conn === 'series' ? R1 + R2 : (R1 * R2) / (R1 + R2);
          const I = closed ? E / (Rext + r) : 0;
          const U = closed ? I * Rext : E;
          let I1 = I, I2 = 0, U1 = U, U2 = 0, P1 = 0, P2 = 0;
          if (conn === 'series') {
            I1 = I; I2 = I; U1 = I * R1; U2 = I * R2;
            P1 = I * I * R1; P2 = I * I * R2;
          } else if (conn === 'parallel') {
            U1 = U; U2 = U; I1 = closed ? U / R1 : 0; I2 = closed ? U / R2 : 0;
            P1 = (U * U) / R1; P2 = (U * U) / R2;
          } else {
            I1 = I; U1 = U; P1 = I * I * R1;
          }
          const H = (Rext / (Rext + r)) * 100;
          return { Rext, I, U, I1, I2, U1, U2, P1, P2, H };
        }

        function drawBulb(ctx, cx, cy, P, lbl) {
          const col = C();
          const glow = clamp(P / 12, 0, 1);
          if (glow > 0.02) {
            const gRad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 26 + glow * 52);
            gRad.addColorStop(0, `rgba(253,224,71,${0.9 * glow})`);
            gRad.addColorStop(0.45, `rgba(251,191,36,${0.4 * glow})`);
            gRad.addColorStop(1, 'rgba(251,191,36,0)');
            ctx.fillStyle = gRad; ctx.beginPath(); ctx.arc(cx, cy, 26 + glow * 52, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = (dcStyle === 'realistic' && glow > 0.2) ? `rgba(254,240,138,${0.35 + glow * 0.5})` : col.panel;
          ctx.strokeStyle = glow > 0.1 ? '#f59e0b' : col.metal; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (dcStyle === 'schematic') {
            ctx.strokeStyle = glow > 0.1 ? '#f59e0b' : col.dim; ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(cx - 14, cy - 14); ctx.lineTo(cx + 14, cy + 14);
            ctx.moveTo(cx + 14, cy - 14); ctx.lineTo(cx - 14, cy + 14);
            ctx.stroke();
          } else {
            ctx.strokeStyle = glow > 0.1 ? '#fff7ed' : col.dim; ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(cx - 10, cy - 8); ctx.lineTo(cx - 5, cy + 5); ctx.lineTo(cx, cy - 4);
            ctx.lineTo(cx + 5, cy + 5); ctx.lineTo(cx + 10, cy - 8);
            ctx.stroke();
          }
          drawLabel(ctx, lbl, cx, cy - 34, col.amber, false, 'center');
        }

        function drawResistor(ctx, cx, cy, lbl, color) {
          const col = C();
          drawRoundRect(ctx, cx - 34, cy - 14, 68, 28, 4);
          ctx.fillStyle = col.panel; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.stroke();
          drawLabel(ctx, lbl, cx, cy, color, false, 'center');
        }

        function drawMeter(ctx, cx, cy, letter, valueText, color) {
          const col = C();
          ctx.fillStyle = col.panel; ctx.strokeStyle = color; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = color; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(letter, cx, cy - 6);
          ctx.fillStyle = col.text; ctx.font = 'bold 9.5px monospace';
          ctx.fillText(valueText, cx, cy + 9);
        }

        return {
          reset() { phase = 0; },
          update(dt) {
            const c = calc();
            phase = (phase + dt * c.I * 0.22) % 1;
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const c = calc();
            const lx = 84, rx = w - 84, ty = 92, midY = h * 0.50, by = h - 82;

            // Main outer loop
            ctx.strokeStyle = col.axis; ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(lx, ty); ctx.lineTo(rx, ty);
            ctx.lineTo(rx, by); ctx.lineTo(lx, by); ctx.closePath(); ctx.stroke();

            // Parallel branch line if needed
            if (conn === 'parallel') {
              ctx.beginPath(); ctx.moveTo(lx + 70, ty); ctx.lineTo(lx + 70, ty + 88); ctx.lineTo(rx - 70, ty + 88); ctx.lineTo(rx - 70, ty); ctx.stroke();
            }

            // Voltmeter parallel to battery (dashed thin wires)
            const vx = w / 2, vy = by - 58;
            ctx.save(); ctx.strokeStyle = col.violet; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(lx + 38, by); ctx.lineTo(lx + 38, vy); ctx.lineTo(vx - 24, vy);
            ctx.moveTo(vx + 24, vy); ctx.lineTo(rx - 38, vy); ctx.lineTo(rx - 38, by);
            ctx.stroke(); ctx.restore();
            drawMeter(ctx, vx, vy, 'V', `${fmt(c.U,1)}V`, col.violet);

            // Animated electron dots (- to +)
            if (showElectron && closed && c.I > 0.01) {
              ctx.fillStyle = col.cyan;
              for (let i = 0; i < 20; i++) {
                const u = (i / 20 + phase) % 1;
                let px, py;
                if (u < 0.25) { px = lerp(lx, rx, u * 4); py = ty; }
                else if (u < 0.5) { px = rx; py = lerp(ty, by, (u - 0.25) * 4); }
                else if (u < 0.75) { px = lerp(rx, lx, (u - 0.5) * 4); py = by; }
                else { px = lx; py = lerp(by, ty, (u - 0.75) * 4); }
                ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
              }
            }

            // Conventional current arrows (+ to -, opposite electrons)
            if (showCurrent && closed && c.I > 0.01) {
              drawArrow(ctx, rx - 46, ty, lx + 46, ty, col.amber, 2.2, 7, '', false);
              drawArrow(ctx, rx, by - 46, rx, ty + 46, col.amber, 2.2, 7, '', false);
              drawLabel(ctx, `I = ${fmt(c.I,2)}A`, w / 2, ty - 52, col.amber, false, 'center');
            }

            // Load elements
            if (conn === 'series') {
              drawBulb(ctx, w * 0.40, ty, c.P1, __t('s.a9df29ae', R1, fmt(c.U1,1)));
              drawResistor(ctx, w * 0.62, ty, `R₂=${R2}Ω`, col.violet);
              drawLabel(ctx, `U₂=${fmt(c.U2,1)}V`, w * 0.62, ty + 28, col.dim, false, 'center');
            } else if (conn === 'parallel') {
              drawBulb(ctx, w * 0.50, ty, c.P1, __t('s.bbce1390', R1, fmt(c.I1,2)));
              drawResistor(ctx, w * 0.50, ty + 88, `R₂=${R2}Ω`, col.violet);
              drawLabel(ctx, `I₂=${fmt(c.I2,2)}A`, w * 0.50, ty + 118, col.dim, false, 'center');
            } else {
              drawBulb(ctx, w * 0.50, ty, c.P1, __t('s.40c2a785', R1, fmt(c.P1,1)));
            }

            // Battery bottom
            const mx = w / 2;
            ctx.fillStyle = col.panel; ctx.fillRect(mx - 28, by - 20, 56, 40);
            ctx.strokeStyle = col.accent; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(mx - 10, by - 17); ctx.lineTo(mx - 10, by + 17); ctx.stroke();
            ctx.lineWidth = 5.5;
            ctx.beginPath(); ctx.moveTo(mx + 10, by - 10); ctx.lineTo(mx + 10, by + 10); ctx.stroke();
            drawLabel(ctx, '+', mx - 20, by - 14, col.coral, false, 'center');
            drawLabel(ctx, '−', mx + 20, by - 14, col.cyan, false, 'center');
            drawLabel(ctx, `ℰ = ${E}V, r = ${r}Ω`, mx, by + 30, col.accent, false, 'center');

            // Ammeter right
            drawMeter(ctx, rx, (ty + by) / 2, 'A', `${fmt(c.I,2)}A`, col.cyan);

            // Switch left
            const swY = (ty + by) / 2;
            ctx.fillStyle = col.panel; ctx.fillRect(lx - 14, swY - 24, 28, 48);
            ctx.strokeStyle = closed ? col.accent : col.coral; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(lx, swY - 20); ctx.lineTo(closed ? lx : lx + 20, swY + 20); ctx.stroke();
            ctx.fillStyle = col.text;
            ctx.beginPath(); ctx.arc(lx, swY - 20, 3.5, 0, Math.PI * 2); ctx.arc(lx, swY + 20, 3.5, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, closed ? __t('s.995e877e') : __t('s.8b522737'), lx - 18, swY, closed ? col.accent : col.coral, false, 'right');

            // Legend bottom-left
            drawLabel(ctx, __t('s.2d3774e4'), 24, h - 18, col.dim, false, 'left');

            api.setReadout('I', conn === 'parallel' ? `${fmt(c.I,2)}A (${fmt(c.I1,2)}/${fmt(c.I2,2)})` : `${fmt(c.I,2)} A`, col.cyan);
            api.setReadout('U', conn === 'series' ? `${fmt(c.U,1)}V (${fmt(c.U1,1)}/${fmt(c.U2,1)})` : `${fmt(c.U,2)} V`, col.violet);
            api.setReadout('P1', conn === 'single' ? `${fmt(c.P1,2)} W` : `${fmt(c.P1,1)} / ${fmt(c.P2,1)} W`, col.amber);
            api.setReadout('H', `${fmt(c.H,1)}%`, col.accent);
            api.setStatus(__t('s.1d3a999c', conn === 'series' ? __t('s.a325bffd') : conn === 'parallel' ? 'song song' : __t('s.1b0f2810'), fmt(c.Rext,2), fmt(E * c.I,2)));
          }
        };
      }
    }

    ,
    {
      id: 'phase_diff', grade: '11', topic: __t('s.32e669f4'),
      title: __t('s.87894bbc'),
      hint: __t('s.59211024'),
      formulas: ['x₁ = A₁cos(ωt + φ₁)', 'x₂ = A₂cos(ωt + φ₁ + Δφ)'],
      guide: __t('s.57f2ac58'),
      create(api) {
        let A1 = 4, A2 = 3, T = 3, dPhi = 90, t = 0;
        api.addSlider({ label: __t('s.7724d67a'), min: 1, max: 6, step: 0.5, value: A1, unit: 'cm', onChange: v => A1 = v });
        api.addSlider({ label: __t('s.f8210cd8'), min: 1, max: 6, step: 0.5, value: A2, unit: 'cm', onChange: v => A2 = v });
        api.addSlider({ label: __t('s.c2a0c661'), min: 1, max: 6, step: 0.5, value: T, unit: 's', onChange: v => T = v });
        const sP = api.addSlider({ label: __t('s.e21437e3'), min: -180, max: 180, step: 5, value: dPhi, unit: '°', decimals: 0, onChange: v => dPhi = v });
        api.addButtons([
          { label: __t('s.12daa928'), onClick: () => { dPhi = 0; sP.set(0); } },
          { label: __t('s.98281ac3'), onClick: () => { dPhi = 180; sP.set(180); } },
          { label: __t('s.b64770e1'), onClick: () => { dPhi = 90; sP.set(90); } },
          { label: __t('s.9444d6f6'), onClick: () => { dPhi = -90; sP.set(-90); } }
        ]);
        api.addReadout('x1', __t('s.26ca7bfd'));
        api.addReadout('x2', __t('s.438428bc'));
        api.addReadout('dp', __t('s.8e75b2cc'));
        return {
          reset() { t = 0; },
          update(dt) { t += dt; },
          draw(ctx, w, h) {
            const col = C();
            const om = (2 * Math.PI) / T;
            const th1 = om * t, th2 = om * t + deg2rad(dPhi);
            const leftW = Math.min(250, w * 0.36);
            drawBoxPanel(ctx, 18, 18, leftW, h - 36, __t('s.db91b6a4'));
            const cx = 18 + leftW / 2, cy = h / 2, sc = Math.min(leftW - 56, h - 100) / 14;
            ctx.strokeStyle = col.grid; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(cx, cy, A1 * sc, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, cy, A2 * sc, 0, Math.PI * 2); ctx.stroke();
            drawArrow(ctx, cx, cy, cx + Math.cos(th1) * A1 * sc, cy - Math.sin(th1) * A1 * sc, col.cyan, 2.8, 8, 'A₁', true);
            drawArrow(ctx, cx, cy, cx + Math.cos(th2) * A2 * sc, cy - Math.sin(th2) * A2 * sc, col.coral, 2.8, 8, 'A₂', true);

            const gx = 32 + leftW, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.2182edce'));
            const ox = gx + 36, oy = h / 2, pw = gw - 54, ph = h * 0.34;
            ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + pw, oy); ctx.stroke();
            const tSpan = 6;
            const drawWave = (amp, off, c) => {
              ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath();
              for (let i = 0; i <= 140; i++) {
                const τ = t - tSpan + (i / 140) * tSpan;
                const px = ox + (i / 140) * pw, py = oy - (amp / 6) * ph * Math.cos(om * τ + off);
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.fillStyle = c; ctx.beginPath(); ctx.arc(ox + pw, oy - (amp / 6) * ph * Math.cos(om * t + off), 5, 0, Math.PI * 2); ctx.fill();
            };
            drawWave(A1, 0, col.cyan);
            drawWave(A2, deg2rad(dPhi), col.coral);

            api.setReadout('x1', `${fmt(A1 * Math.cos(th1), 2)} cm`, col.cyan);
            api.setReadout('x2', `${fmt(A2 * Math.cos(th2), 2)} cm`, col.coral);
            api.setReadout('dp', `${dPhi}°`, col.amber);
            api.setStatus(dPhi === 0 ? __t('s.9c9daede') : Math.abs(dPhi) === 180 ? __t('s.dac7d978') : __t('s.3b5befc8', dPhi > 0 ? __t('s.b096a005') : __t('s.9490096a'), Math.abs(dPhi)));
          }
        };
      }
    },
    {
      id: 'em_wave', grade: '11', topic: __t('s.097f5e28'),
      title: __t('s.24b055ea'),
      hint: __t('s.9fe68dbf'),
      formulas: [__t('s.e1dce5e2'), __t('s.eaa9cf9e'), 'c = λ · f ≈ 3·10⁸ m/s'],
      guide: __t('s.eba383ff'),
      create(api) {
        let f = 1.2, amp = 1.0, t = 0;
        api.addSlider({ label: __t('s.407a22a2'), min: 0.5, max: 2.5, step: 0.1, value: f, unit: 'Hz', onChange: v => f = v });
        api.addSlider({ label: __t('s.bb1db48c'), min: 0.4, max: 1.3, step: 0.1, value: amp, onChange: v => amp = v });
        api.addReadout('rel', __t('s.b075d799'));
        api.addReadout('c', __t('s.b11df0c7'));
        return {
          reset() { t = 0; },
          update(dt) { t += dt; },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const ox = 78, oy = h * 0.52, len = w - 178;

            // 3D coordinate axes Oxyz aligned with E (y), B (z), and wave propagation v (x)
            ctx.save();
            // Subtle negative extensions (dashed) for y and z axes
            ctx.strokeStyle = col.dim;
            ctx.globalAlpha = 0.45;
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + 125);
            ctx.moveTo(ox, oy); ctx.lineTo(ox + 68 * 0.65, oy - 68 * 0.45);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.globalAlpha = 1;
            ctx.restore();

            // Positive x, y, z axes with clear arrows & labels
            drawArrow(ctx, ox, oy, ox + len + 20, oy, col.axis, 2, 8, `x (${__t('s.0a19fe16').replace(/^\s*|\s*$/g, '')})`, true);
            drawArrow(ctx, ox, oy, ox, oy - 138, col.coral, 2, 8, 'y (E)', true);
            const zLen = 84;
            drawArrow(ctx, ox, oy, ox - zLen * 0.65, oy + zLen * 0.45, col.cyan, 2, 8, 'z (B)', true);

            // Origin dot & label O
            ctx.save();
            ctx.fillStyle = col.axis;
            ctx.beginPath(); ctx.arc(ox, oy, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            drawLabel(ctx, 'O', ox - 10, oy - 10, col.axis, false, 'right');

            const N = 46;
            const k = 2 * Math.PI * 2.4 / len, om = 2 * Math.PI * f;
            // Translucent fill ribbon for E
            ctx.fillStyle = 'rgba(244,63,94,0.12)'; ctx.beginPath(); ctx.moveTo(ox, oy);
            for (let i = 0; i <= N; i++) {
              const u = i / N, px = ox + u * len;
              ctx.lineTo(px, oy - Math.sin(k * u * len - om * t) * 95 * amp);
            }
            ctx.lineTo(ox + len, oy); ctx.closePath(); ctx.fill();
            // Draw E vectors (vertical, coral) & envelope
            ctx.strokeStyle = col.coral; ctx.lineWidth = 2.6; ctx.beginPath();
            for (let i = 0; i <= N; i++) {
              const u = i / N, px = ox + u * len;
              const val = Math.sin(k * u * len - om * t) * 95 * amp;
              i === 0 ? ctx.moveTo(px, oy - val) : ctx.lineTo(px, oy - val);
            }
            ctx.stroke();
            for (let i = 0; i <= N; i += 2) {
              const u = i / N, px = ox + u * len;
              const val = Math.sin(k * u * len - om * t) * 95 * amp;
              if (Math.abs(val) > 8) drawArrow(ctx, px, oy, px, oy - val, 'rgba(244,63,94,0.65)', 1.5, 5);
            }
            // Draw B vectors (perspective horizontal into page, cyan)
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.4; ctx.beginPath();
            for (let i = 0; i <= N; i++) {
              const u = i / N, px = ox + u * len;
              const val = Math.sin(k * u * len - om * t) * 62 * amp;
              const bx = px - val * 0.65, by = oy + val * 0.45;
              i === 0 ? ctx.moveTo(bx, by) : ctx.lineTo(bx, by);
            }
            ctx.stroke();
            for (let i = 0; i <= N; i += 2) {
              const u = i / N, px = ox + u * len;
              const val = Math.sin(k * u * len - om * t) * 62 * amp;
              if (Math.abs(val) > 6) drawArrow(ctx, px, oy, px - val * 0.65, oy + val * 0.45, 'rgba(56,189,248,0.65)', 1.5, 5);
            }
            drawLabel(ctx, __t('s.68a0b2de'), 26, 26, col.coral, false, 'left');
            drawLabel(ctx, __t('s.26e9aae4'), 248, 26, col.cyan, false, 'left');
            api.setReadout('rel', __t('s.ebe56b57'), col.accent);
            api.setReadout('c', '3·10⁸ m/s', col.amber);
            api.setStatus(__t('s.ed06b7ab'));
          }
        };
      }
    },
    {
      id: 'coulomb', grade: '11', topic: __t('s.7e069776'),
      title: __t('s.72275ce2'),
      hint: __t('s.a072ef4b'),
      formulas: ['F = k · |q₁q₂| / (ε_r · r²)', 'k = 9·10⁹ N·m²/C²'],
      guide: __t('s.aacef903'),
      create(api) {
        let q1 = 2, q2 = -3, r = 0.25, eps = 1, dragQ = false;
        const k = 9e9;
        api.addSlider({ label: __t('s.89341f92'), min: -5, max: 5, step: 0.5, value: q1, unit: 'μC', onChange: v => q1 = v });
        api.addSlider({ label: __t('s.27cf90cc'), min: -5, max: 5, step: 0.5, value: q2, unit: 'μC', onChange: v => q2 = v });
        const sR = api.addSlider({ label: __t('s.8125f643'), min: 0.1, max: 0.6, step: 0.02, value: r, unit: 'm', onChange: v => r = v });
        api.addSlider({ label: __t('s.d96877b3'), min: 1, max: 10, step: 0.5, value: eps, onChange: v => eps = v });
        api.addButtons([
          { label: __t('s.e9621bf9'), onClick: () => { q1 = 2; q2 = -2; } },
          { label: __t('s.0dc574d6'), onClick: () => { q1 = 2; q2 = 2; } },
          { label: 'r = 0.15 m', onClick: () => { r = 0.15; sR.set(0.15); } },
          { label: 'r = 0.30 m', onClick: () => { r = 0.30; sR.set(0.30); } }
        ]);
        api.addReadout('F', __t('s.b716ccfc'));
        api.addReadout('type', __t('s.2dc5280e'));
        return {
          reset() { q1 = 2; q2 = -3; r = 0.25; eps = 1; sR.set(0.25); },
          update() {},
          onPointerDown(x, y) { if (y > 20 && y < 165) dragQ = true; },
          onPointerMove(x, y, w) {
            if (!dragQ) return;
            r = Math.round(clamp(Math.abs(x - w / 2) / 290, 0.1, 0.6) * 50) / 50;
            sR.set(r);
          },
          onPointerUp() { dragQ = false; },
          draw(ctx, w, h) {
            const col = C();
            const F = (k * Math.abs(q1 * q2) * 1e-12) / (eps * r * r);
            const attract = q1 * q2 < 0;
            drawBoxPanel(ctx, 18, 18, w - 36, 140, __t('s.7b07f3ad'));
            const cy = 92, half = clamp(r * 290, 42, w * 0.30);
            const x1 = w / 2 - half, x2 = w / 2 + half;
            ctx.strokeStyle = col.dim; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x1, cy); ctx.lineTo(x2, cy); ctx.stroke(); ctx.setLineDash([]);
            drawLabel(ctx, `r = ${fmt(r,2)} m`, w / 2, cy - 26, col.dim, false, 'center');
            const flen = clamp(F * 28, 22, 105);
            if (q1 * q2 !== 0) {
              drawArrow(ctx, x1, cy, x1 + (attract ? flen : -flen), cy, col.amber, 3, 9, 'F₂₁', true);
              drawArrow(ctx, x2, cy, x2 + (attract ? -flen : flen), cy, col.amber, 3, 9, 'F₁₂', true);
            }
            [[x1, q1, 'q₁'], [x2, q2, 'q₂']].forEach(([px, q, lbl]) => {
              const cG = ctx.createRadialGradient(px - 5, cy - 5, 2, px, cy, 18);
              if (q > 0) { cG.addColorStop(0, '#fda4af'); cG.addColorStop(1, '#e11d48'); }
              else if (q < 0) { cG.addColorStop(0, '#7dd3fc'); cG.addColorStop(1, '#0284c7'); }
              else { cG.addColorStop(0, '#cbd5e1'); cG.addColorStop(1, '#475569'); }
              ctx.fillStyle = cG;
              ctx.beginPath(); ctx.arc(px, cy, 18, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
              ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(q > 0 ? '+' : q < 0 ? '−' : '0', px, cy);
              drawLabel(ctx, `${lbl}=${q}μC`, px, cy + 32, col.text, false, 'center');
            });

            const gTop = 172, gH = h - gTop - 18;
            drawBoxPanel(ctx, 18, gTop, w - 36, gH, __t('s.07db7f1b'));
            const ox = 66, oy = gTop + gH - 36, pw = w - 104, ph = gH - 72;
            const fRef = (k * Math.max(1, Math.abs(q1 * q2)) * 1e-12) / (eps * 0.1 * 0.1);
            const mx = rr => ox + ((rr - 0.1) / 0.5) * (pw - 12);
            const my = ff => oy - (clamp(ff, 0, fRef) / fRef) * (ph - 12);
            ctx.save(); ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
            [0.2, 0.3, 0.4, 0.5, 0.6].forEach(rr => {
              const xx = mx(rr); ctx.beginPath(); ctx.moveTo(xx, oy); ctx.lineTo(xx, oy - ph + 10); ctx.stroke();
              ctx.font = '9.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center'; ctx.fillText(rr.toFixed(1), xx, oy + 13);
            });
            ctx.restore();
            drawAxes(ctx, ox, oy, pw, ph, 'r (m)', 'F (N)');
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6; ctx.beginPath();
            for (let i = 0; i <= 80; i++) {
              const rr = 0.1 + (i / 80) * 0.5;
              const ff = (k * Math.abs(q1 * q2) * 1e-12) / (eps * rr * rr);
              i === 0 ? ctx.moveTo(mx(rr), my(ff)) : ctx.lineTo(mx(rr), my(ff));
            }
            ctx.stroke();
            ctx.fillStyle = col.coral; ctx.beginPath(); ctx.arc(mx(r), my(F), 6, 0, Math.PI * 2); ctx.fill();

            api.setReadout('F', `${fmt(F, 2)} N`, col.amber);
            api.setReadout('type', q1 * q2 === 0 ? __t('s.e039989f') : attract ? __t('s.4baf9032') : __t('s.10cc5224'), attract ? col.cyan : col.coral);
            api.setStatus(__t('s.ad6c4495', fmt(F,2), attract ? __t('s.1b9ad63a') : q1 * q2 === 0 ? __t('s.04583dec') : __t('s.02eabaf8')));
          }
        };
      }
    },
    {
      id: 'vi_curve', grade: '11', topic: __t('s.c9957f9c'),
      title: __t('s.d2dfe235'),
      hint: __t('s.b9023860'),
      formulas: [__t('s.37a48fb7'), __t('s.8fcde64e'), __t('s.fbbe6245')],
      guide: __t('s.4ade024f'),
      create(api) {
        let dev = 'resistor', U = 1.8, R = 15, showAll = true, dragU = false;
        api.addSelect({ label: __t('s.4dfafd2a'), value: dev, options: [
          { value: 'resistor', label: __t('s.abfe7ccc') },
          { value: 'bulb', label: __t('s.0b8f64ef') },
          { value: 'diode', label: __t('s.112b45c8') }
        ], onChange: v => dev = v });
        const sU = api.addSlider({ label: __t('s.13f35e3b'), min: -3, max: 3, step: 0.1, value: U, unit: 'V', onChange: v => U = v });
        api.addToggle({ label: __t('s.6268a0f1'), checked: true, onChange: v => showAll = v });
        api.addReadout('I', __t('s.38747044'));
        api.addReadout('R', __t('s.5232605f'));
        function iOf(u, kind) {
          if (kind === 'resistor') return u / R;
          if (kind === 'bulb') return Math.sign(u) * 0.14 * Math.pow(Math.abs(u), 0.62);
          return u < 0.6 ? 0 : 0.08 * (Math.exp((u - 0.6) * 2.2) - 1);
        }
        return {
          reset() { U = 1.8; sU.set(1.8); },
          update() {},
          onPointerDown(x, y, w) {
            dragU = true;
            U = Math.round(clamp(((x - w / 2) / (w * 0.40)) * 3, -3, 3) * 10) / 10;
            sU.set(U);
          },
          onPointerMove(x, y, w) {
            if (!dragU) return;
            U = Math.round(clamp(((x - w / 2) / (w * 0.40)) * 3, -3, 3) * 10) / 10;
            sU.set(U);
          },
          onPointerUp() { dragU = false; },
          draw(ctx, w, h) {
            const col = C();
            drawBoxPanel(ctx, 18, 18, w - 36, h - 36, __t('s.fd88cc14'));
            const ox = w / 2, oy = h / 2 + 12, pw = w * 0.40, ph = h * 0.34;
            const iMax = 0.25;
            const mx = u => ox + (u / 3) * pw;
            const my = ii => oy - (clamp(ii, -iMax, iMax) / iMax) * ph;
            ctx.save(); ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
            [-3, -2, -1, 1, 2, 3].forEach(uu => {
              const xx = mx(uu); ctx.beginPath(); ctx.moveTo(xx, oy - ph); ctx.lineTo(xx, oy + ph); ctx.stroke();
              ctx.font = '9.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center'; ctx.fillText(uu + 'V', xx, oy + 13);
            });
            ctx.restore();
            drawArrow(ctx, ox - pw - 16, oy, ox + pw + 20, oy, col.axis, 1.5, 7, 'U (V)');
            drawArrow(ctx, ox, oy + ph + 16, ox, oy - ph - 20, col.axis, 1.5, 7, 'I (A)');

            const drawCurve = (kind, color, active) => {
              ctx.save();
              ctx.strokeStyle = color; ctx.lineWidth = active ? 3.2 : 1.8;
              ctx.globalAlpha = active ? 1 : 0.45;
              ctx.beginPath();
              for (let i = 0; i <= 120; i++) {
                const u = -3 + (i / 120) * 6;
                i === 0 ? ctx.moveTo(mx(u), my(iOf(u, kind))) : ctx.lineTo(mx(u), my(iOf(u, kind)));
              }
              ctx.stroke(); ctx.restore();
            };
            if (showAll || dev === 'resistor') drawCurve('resistor', col.accent, dev === 'resistor');
            if (showAll || dev === 'bulb') drawCurve('bulb', col.amber, dev === 'bulb');
            if (showAll || dev === 'diode') drawCurve('diode', col.coral, dev === 'diode');

            const Icur = clamp(iOf(U, dev), -iMax, iMax);
            ctx.fillStyle = dev === 'resistor' ? col.accent : dev === 'bulb' ? col.amber : col.coral;
            ctx.beginPath(); ctx.arc(mx(U), my(Icur), 7, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, __t('s.65d66c6c'), 34, 48, col.accent, false, 'left');
            drawLabel(ctx, __t('s.2a727dfa'), 134, 48, col.amber, false, 'left');
            drawLabel(ctx, '— Diode', 252, 48, col.coral, false, 'left');

            api.setReadout('I', `${fmt(Icur * 1000, 1)} mA`, col.cyan);
            api.setReadout('R', Math.abs(Icur) > 0.001 ? `${fmt(Math.abs(U / Icur), 1)} Ω` : '∞');
            api.setStatus(__t('s.60c9d862', fmt(U,1), fmt(Icur * 1000, 1)));
          }
        };
      }
    }


    ,
    {
      id: 'pendulum_grav', grade: '11', topic: __t('s.32e669f4'),
      title: __t('s.b7650dfb'),
      hint: __t('s.b644a616'),
      formulas: ['T = 2π·√(L / g)', 'T₂ / T₁ = √(g₁ / g₂)', 'ω = √(g / L)'],
      guide: __t('s.c70216cc'),
      create(api) {
        const PLANETS = {
          moon:    { name: __t('s.1c9bc170'),       g: 1.62,  sky: ['#0b1020', '#1e293b'], ground: '#475569', accent: '#cbd5e1' },
          mars:    { name: __t('s.70984c5c'),       g: 3.72,  sky: ['#2a1210', '#5c2618'], ground: '#9a3412', accent: '#fb923c' },
          venus:   { name: __t('sim.planet.venus'), g: 8.87,  sky: ['#2c2210', '#5c4318'], ground: '#a16207', accent: '#facc15' },
          neptune: { name: __t('s.5fe184b2'),       g: 11.15, sky: ['#091a3a', '#1d4ed8'], ground: '#1e3a8a', accent: '#60a5fa' },
          jupiter: { name: __t('s.12e205f0'),       g: 24.79, sky: ['#2e190f', '#78350f'], ground: '#92400e', accent: '#fbbf24' }
        };
        let L = 1.0, alpha0 = 24, planetKey = 'moon', t = 0;
        let showGraph = true;
        // Nonlinear RK4 state: [theta, omega]
        let s1 = { th: deg2rad(alpha0), w: 0, n: 0, prevTh: deg2rad(alpha0) };
        let s2 = { th: deg2rad(alpha0), w: 0, n: 0, prevTh: deg2rad(alpha0) };
        let hist = []; // [{ t, a1, a2 }]

        function resetState() {
          t = 0;
          const aRad = deg2rad(alpha0);
          s1 = { th: aRad, w: 0, n: 0, prevTh: aRad };
          s2 = { th: aRad, w: 0, n: 0, prevTh: aRad };
          hist = [{ t: 0, a1: alpha0, a2: alpha0 }];
        }

        function stepRK4(st, gVal, dt) {
          const f = (th, w) => -(gVal / L) * Math.sin(th);
          const k1t = st.w, k1w = f(st.th, st.w);
          const k2t = st.w + 0.5 * dt * k1w, k2w = f(st.th + 0.5 * dt * k1t, k2t);
          const k3t = st.w + 0.5 * dt * k2w, k3w = f(st.th + 0.5 * dt * k2t, k3t);
          const k4t = st.w + dt * k3w, k4w = f(st.th + dt * k3t, k4t);
          st.prevTh = st.th;
          st.th += (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t);
          st.w += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
          // Count full period crossing (negative -> positive through equilibrium with w > 0)
          if (st.prevTh < 0 && st.th >= 0 && st.w > 0) st.n += 1;
        }

        api.addSlider({ label: __t('s.1d3b519b'), min: 0.4, max: 2.0, step: 0.1, value: L, unit: 'm', onChange: v => { L = v; resetState(); } });
        api.addSlider({ label: __t('s.225a99f1'), min: 5, max: 65, step: 1, value: alpha0, unit: '°', decimals: 0, onChange: v => { alpha0 = v; resetState(); } });
        api.addSelect({ label: __t('s.1bf650cd'), value: planetKey, options: [
          { value: 'moon', label: __t('s.bd2b2643') },
          { value: 'mars', label: __t('s.a60d1109') },
          { value: 'venus', label: 'Sao Kim (g = 8.87 m/s²)' },
          { value: 'neptune', label: __t('s.f45fe0e7') },
          { value: 'jupiter', label: __t('s.b5b45e35') }
        ], onChange: v => { planetKey = v; resetState(); } });
        api.addToggle({ label: __t('s.88ec4485'), checked: true, onChange: v => showGraph = v });
        api.addButtons([{ label: __t('s.09ced448'), primary: true, onClick: resetState }]);
        api.addReadout('T1', __t('s.cfe33214'));
        api.addReadout('T2', __t('s.80e7e1ea'));
        api.addReadout('ratio', __t('s.5fe47f1a'));
        api.addReadout('osc', __t('s.02b2763b'));

        return {
          reset: resetState,
          update(dt) {
            const p2 = PLANETS[planetKey];
            const sub = 8, sdt = dt / sub;
            for (let i = 0; i < sub; i++) {
              stepRK4(s1, 9.81, sdt);
              stepRK4(s2, p2.g, sdt);
            }
            t += dt;
            hist.push({ t, a1: rad2deg(s1.th), a2: rad2deg(s2.th) });
            if (hist.length > 360) hist.shift();
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            const p2 = PLANETS[planetKey];
            const gH = showGraph ? Math.min(118, Math.max(82, h * 0.26)) : 0;
            const stageH = h - gH - (showGraph ? 14 : 0);
            const halfW = (w - 30) / 2;

            const drawChamber = (bx, by, bw, bh, st, title, gVal, skyCols, groundCol, bobCol, isEarth) => {
              ctx.save();
              drawRoundRect(ctx, bx, by, bw, bh, 14);
              ctx.clip();

              // Sky gradient
              const sg = ctx.createLinearGradient(0, by, 0, by + bh);
              sg.addColorStop(0, skyCols[0]);
              sg.addColorStop(1, skyCols[1]);
              ctx.fillStyle = sg;
              ctx.fillRect(bx, by, bw, bh);

              // Subtle stars or planet bands
              ctx.fillStyle = 'rgba(255,255,255,0.45)';
              for (let i = 0; i < 14; i++) {
                const sx = bx + ((i * 73 + (isEarth ? 11 : 29)) % Math.max(20, Math.floor(bw - 12))) + 6;
                const sy = by + 16 + ((i * 41) % Math.max(20, Math.floor(bh * 0.55)));
                ctx.beginPath(); ctx.arc(sx, sy, (i % 3 === 0) ? 1.5 : 1.0, 0, Math.PI * 2); ctx.fill();
              }

              // Horizon ridge
              ctx.fillStyle = groundCol;
              ctx.globalAlpha = 0.65;
              ctx.beginPath();
              ctx.moveTo(bx, by + bh);
              ctx.lineTo(bx, by + bh - 26);
              ctx.quadraticCurveTo(bx + bw * 0.35, by + bh - 42, bx + bw * 0.65, by + bh - 24);
              ctx.quadraticCurveTo(bx + bw * 0.85, by + bh - 14, bx + bw, by + bh - 30);
              ctx.lineTo(bx + bw, by + bh);
              ctx.closePath();
              ctx.fill();
              ctx.globalAlpha = 1;

              // Header badge
              ctx.font = 'bold 12px "Be Vietnam Pro", sans-serif';
              ctx.fillStyle = '#f8fafc';
              ctx.textAlign = 'center';
              ctx.fillText(`${title}  ·  g = ${fmt(gVal, 2)} m/s²`, bx + bw * 0.5, by + 22);

              // Pendulum mount & equilibrium dashed line
              const px = bx + bw * 0.5;
              const pivY = by + 50;
              const maxLen = Math.max(80, bh - 110);
              const lenPx = clamp(maxLen * (0.48 + (L / 2.0) * 0.48), 72, maxLen);

              ctx.fillStyle = '#475569';
              drawRoundRect(ctx, px - 38, pivY - 10, 76, 10, 3);
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.28)';
              ctx.setLineDash([4, 4]);
              ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(px, pivY); ctx.lineTo(px, pivY + lenPx + 12); ctx.stroke();
              ctx.setLineDash([]);

              // Sweep arc guide (±α0)
              const aRad0 = deg2rad(alpha0);
              ctx.strokeStyle = bobCol;
              ctx.globalAlpha = 0.25;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(px, pivY, lenPx, Math.PI * 0.5 - aRad0, Math.PI * 0.5 + aRad0);
              ctx.stroke();
              ctx.globalAlpha = 1;

              // Rod & 3D metallic bob
              const bobX = px + Math.sin(st.th) * lenPx;
              const bobY = pivY + Math.cos(st.th) * lenPx;
              ctx.strokeStyle = '#e2e8f0';
              ctx.lineWidth = 2.2;
              ctx.beginPath(); ctx.moveTo(px, pivY); ctx.lineTo(bobX, bobY); ctx.stroke();

              // Pivot bolt
              ctx.fillStyle = '#f8fafc';
              ctx.beginPath(); ctx.arc(px, pivY, 4.2, 0, Math.PI * 2); ctx.fill();

              // Metallic bob with specular glow
              ctx.save();
              ctx.shadowColor = bobCol;
              ctx.shadowBlur = 12;
              const bg = ctx.createRadialGradient(bobX - 5, bobY - 5, 2, bobX, bobY, 16);
              bg.addColorStop(0, '#ffffff');
              bg.addColorStop(0.35, bobCol);
              bg.addColorStop(1, '#0f172a');
              ctx.fillStyle = bg;
              ctx.beginPath(); ctx.arc(bobX, bobY, 15, 0, Math.PI * 2); ctx.fill();
              ctx.restore();

              // Angle label & period counter at bottom corners
              ctx.font = 'bold 10.5px monospace';
              ctx.fillStyle = '#e2e8f0';
              ctx.textAlign = 'left';
              ctx.fillText(`α = ${fmt(rad2deg(st.th), 1)}°`, bx + 12, by + bh - 12);
              ctx.textAlign = 'right';
              ctx.fillStyle = bobCol;
              ctx.fillText(__t('s.c108ff67', st.n), bx + bw - 12, by + bh - 12);

              ctx.restore();

              // Crisp outer border
              ctx.strokeStyle = isEarth ? 'rgba(56,189,248,0.45)' : 'rgba(251,191,36,0.45)';
              ctx.lineWidth = 1.8;
              drawRoundRect(ctx, bx, by, bw, bh, 14);
              ctx.stroke();
            };

            drawChamber(10, 10, halfW, stageH - 18, s1, __t('s.2a2a3a35'), 9.81, ['#07192f', '#0f3c5c'], '#065f46', '#38bdf8', true);
            drawChamber(20 + halfW, 10, halfW, stageH - 18, s2, p2.name, p2.g, p2.sky, p2.ground, p2.accent, false);

            // Synchronized α(t) comparison graph at bottom
            if (showGraph && hist.length > 1) {
              const gx = 10, gy = stageH, gw = w - 20, gh = gH + 4;
              drawBoxPanel(ctx, gx, gy, gw, gh, __t('s.d2e81641', p2.name.toUpperCase()));
              const ox = gx + 42, oy = gy + gh * 0.60, pw = gw - 58, ph = (gh - 42) * 0.48;
              const tMax = Math.max(6, hist[hist.length - 1].t);
              const tMin = Math.max(0, tMax - 8);
              const mx = tt => ox + ((tt - tMin) / Math.max(1, tMax - tMin)) * pw;
              const my = deg => oy - (deg / Math.max(10, alpha0 * 1.15)) * ph;

              ctx.strokeStyle = col.axis; ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + pw, oy); ctx.stroke();

              const plotLine = (key, color) => {
                ctx.strokeStyle = color; ctx.lineWidth = 2.1; ctx.beginPath();
                let started = false;
                for (let i = 0; i < hist.length; i++) {
                  if (hist[i].t < tMin) continue;
                  const xx = mx(hist[i].t), yy = my(hist[i][key]);
                  if (!started) { ctx.moveTo(xx, yy); started = true; } else ctx.lineTo(xx, yy);
                }
                ctx.stroke();
              };
              plotLine('a1', '#38bdf8');
              plotLine('a2', p2.accent);
              ctx.font = 'bold 9.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'right';
              ctx.fillText(`+${alpha0}°`, ox - 6, my(alpha0) + 3);
              ctx.fillText(`-${alpha0}°`, ox - 6, my(-alpha0) + 3);
            }

            const T1 = 2 * Math.PI * Math.sqrt(L / 9.81);
            const T2 = 2 * Math.PI * Math.sqrt(L / p2.g);
            api.setReadout('T1', `${fmt(T1, 2)} s`, '#38bdf8');
            api.setReadout('T2', `${fmt(T2, 2)} s`, p2.accent);
            api.setReadout('ratio', `${fmt(T2 / T1, 2)}×`, col.accent);
            api.setReadout('osc', `${s1.n} | ${s2.n}`, col.dim);
            api.setStatus(__t('s.f62b6d1e', fmt(L,1), alpha0, p2.name, fmt(T2/T1, 2), fmt(t,1)));
          }
        };
      }
    },
    {
      id: 'wave_phase', grade: '11', topic: __t('s.097f5e28'),
      title: __t('s.ef01eb3e'),
      hint: __t('s.9ac4817e'),
      formulas: ['Δφ = 2π · d / λ', __t('s.dc3283da'), __t('s.02acd790')],
      guide: __t('s.dcd4f7d7'),
      create(api) {
        let dLam = 0.5;   // distance MN in multiples of wavelength λ
        let ampM = 0.55;  // wave amplitude in meters (visual scale)
        let freq = 0.65;  // Hz
        let t = 0;
        let showGraph = true;
        let showGuides = true;
        let draggingN = false;
        let hoverN = false;
        let hist = [];    // [{ t, uM, uN }]

        const LAM_REF = 2.0; // reference physical wavelength (m) for d readout
        const MAX_HIST = 220;

        function resetHist() {
          hist = [];
        }

        function getLayout(w, h) {
          const padX = 48;
          const sceneH = showGraph ? Math.round(h * 0.60) : h - 10;
          const waterY = Math.round(sceneH * 0.54);
          const seabedY = sceneH - 6;
          // Show ~3.2 wavelengths across the tank so dLam up to 2.5 fits cleanly
          const waveLenPx = Math.max(96, (w - padX * 2) / 3.25);
          const xM = padX + waveLenPx * 0.38;
          const xN = xM + dLam * waveLenPx;
          const ampPx = clamp(ampM * Math.min(sceneH * 0.27, 52) / 0.55, 10, Math.max(20, sceneH * 0.25));
          return { padX, sceneH, waterY, seabedY, waveLenPx, xM, xN, ampPx };
        }

        function waveU(x, lay, time) {
          const omega = Math.PI * 2 * freq;
          const k = (Math.PI * 2) / lay.waveLenPx;
          return Math.sin(omega * time - k * (x - lay.xM));
        }

        function waveSlope(x, lay, time) {
          const omega = Math.PI * 2 * freq;
          const k = (Math.PI * 2) / lay.waveLenPx;
          // y = waterY - ampPx * sin(omega*t - k*(x - xM))
          // dy/dx = +ampPx * k * cos(omega*t - k*(x - xM))
          return lay.ampPx * k * Math.cos(omega * time - k * (x - lay.xM));
        }

        function classifyPhase(dL) {
          const rawDeg = (dL * 360) % 360;
          const deg = Math.round((rawDeg + 360) % 360) % 360;
          const tol = 4;
          if (deg <= tol || deg >= 360 - tol) return { deg: 0, label: __t('s.06027a5e'), colorKey: 'accent' };
          if (Math.abs(deg - 180) <= tol) return { deg: 180, label: __t('s.65c0d122'), colorKey: 'coral' };
          if (Math.abs(deg - 90) <= tol || Math.abs(deg - 270) <= tol) return { deg, label: __t('s.7d7756a3'), colorKey: 'amber' };
          return { deg, label: __t('s.675f40ba', deg), colorKey: 'cyan' };
        }

        const sD = api.addSlider({ label: __t('s.222e2966'), min: 0.05, max: 2.5, step: 0.05, value: dLam, unit: 'λ', decimals: 2, onChange: v => { dLam = v; } });
        api.addSlider({ label: __t('s.dc5f58ee'), min: 0.2, max: 1.0, step: 0.05, value: ampM, unit: 'm', decimals: 2, onChange: v => { ampM = v; } });
        api.addSlider({ label: __t('s.21dee059'), min: 0.2, max: 1.5, step: 0.05, value: freq, unit: 'Hz', decimals: 2, onChange: v => { freq = v; } });
        api.addButtons([
          { label: __t('s.4570c617'), onClick: () => { dLam = 0.25; sD.set(0.25); } },
          { label: __t('s.1c8f82a7'), onClick: () => { dLam = 0.5; sD.set(0.5); } },
          { label: __t('s.8b1146e2'), primary: true, onClick: () => { dLam = 1.0; sD.set(1.0); } },
          { label: '3λ/2', onClick: () => { dLam = 1.5; sD.set(1.5); } },
          { label: __t('s.dda61264'), onClick: () => { dLam = 2.0; sD.set(2.0); } }
        ]);
        api.addToggle({ label: __t('s.9875e092'), checked: true, onChange: v => showGraph = v });
        api.addToggle({ label: __t('s.0b34aed6'), checked: true, onChange: v => showGuides = v });

        api.addReadout('dp', __t('s.8e75b2cc'));
        api.addReadout('rel', __t('s.e03c1401'));
        api.addReadout('dval', __t('s.8d865730'));
        api.addReadout('diff', __t('s.74cdb3ad'));

        function drawBuoy(ctx, x, yWater, slope, label, bodyCol, stripeCol, uNorm, lay, col, isHovered, isDragging, time) {
          const light = col.light;
          const tilt = clamp(Math.atan(slope) * 0.42, -0.32, 0.32);

          // 1. Vertical equilibrium guide line + seabed anchor
          if (showGuides) {
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = light ? 'rgba(15,23,42,0.22)' : 'rgba(226,232,240,0.22)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x, lay.waterY - lay.ampPx - 14);
            ctx.lineTo(x, lay.seabedY - 6);
            ctx.stroke();
            ctx.setLineDash([]);

            // Anchor block at bottom
            ctx.fillStyle = light ? 'rgba(51,65,85,0.55)' : 'rgba(148,163,184,0.45)';
            ctx.beginPath();
            ctx.roundRect(x - 7, lay.seabedY - 10, 14, 7, 2);
            ctx.fill();
            // Small ring on anchor
            ctx.strokeStyle = light ? 'rgba(51,65,85,0.7)' : 'rgba(203,213,225,0.6)';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(x, lay.seabedY - 11, 2.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // 2. Vertical displacement arrow from equilibrium line to buoy waterline
          if (showGuides && Math.abs(lay.waterY - yWater) > 6) {
            ctx.save();
            ctx.strokeStyle = bodyCol;
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(x + (label === 'M' ? -20 : 20), lay.waterY);
            ctx.lineTo(x + (label === 'M' ? -20 : 20), yWater);
            ctx.stroke();
            const dir = yWater < lay.waterY ? -1 : 1;
            const ax = x + (label === 'M' ? -20 : 20);
            ctx.fillStyle = bodyCol;
            ctx.beginPath();
            ctx.moveTo(ax, yWater);
            ctx.lineTo(ax - 3.5, yWater - dir * 6);
            ctx.lineTo(ax + 3.5, yWater - dir * 6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // 3. Hover/Drag halo for buoy N
          if (isHovered || isDragging) {
            ctx.save();
            ctx.strokeStyle = isDragging ? '#fbbf24' : bodyCol;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(x, yWater - 12, 26, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }

          // 4. Waterline foam splash ellipses (stationary horizontally with buoy)
          ctx.save();
          const ripplePulse = 0.5 + 0.5 * Math.sin(time * 7 + (label === 'N' ? 1.5 : 0));
          ctx.strokeStyle = light ? 'rgba(255,255,255,0.75)' : 'rgba(186,230,253,0.55)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(x, yWater + 1, 17 + ripplePulse * 4, 3.6 + ripplePulse * 1.1, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // 5. Realistic marine buoy body (tilts smoothly with local wave slope)
          ctx.save();
          ctx.translate(x, yWater);
          ctx.rotate(tilt);

          // Submerged lower hull (slightly darker, translucent)
          ctx.fillStyle = light ? 'rgba(15,23,42,0.28)' : 'rgba(2,6,23,0.45)';
          ctx.beginPath();
          ctx.moveTo(-12, 0);
          ctx.quadraticCurveTo(-11, 11, 0, 13);
          ctx.quadraticCurveTo(11, 11, 12, 0);
          ctx.closePath();
          ctx.fill();

          // Buoy base collar ring
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.roundRect(-14, -2, 28, 4.5, 2);
          ctx.fill();

          // Main conical/rounded upper float body
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(-13, -1);
          ctx.bezierCurveTo(-13, -12, -8, -22, -4, -26);
          ctx.lineTo(4, -26);
          ctx.bezierCurveTo(8, -22, 13, -12, 13, -1);
          ctx.closePath();
          ctx.clip();

          // Solid base color
          const bodyGrad = ctx.createLinearGradient(-13, -24, 13, 0);
          bodyGrad.addColorStop(0, bodyCol);
          bodyGrad.addColorStop(0.55, bodyCol);
          bodyGrad.addColorStop(1, '#0f172a');
          ctx.fillStyle = bodyGrad;
          ctx.fillRect(-15, -28, 30, 30);

          // High-visibility white maritime stripe
          ctx.fillStyle = stripeCol;
          ctx.fillRect(-15, -14, 30, 6.2);

          // Glossy highlight strip on left
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath();
          ctx.ellipse(-5.5, -13, 3.2, 11, -0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Crisp outline on float body
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-13, -1);
          ctx.bezierCurveTo(-13, -12, -8, -22, -4, -26);
          ctx.lineTo(4, -26);
          ctx.bezierCurveTo(8, -22, 13, -12, 13, -1);
          ctx.closePath();
          ctx.stroke();

          // Top cap & mast pole
          ctx.fillStyle = '#334155';
          ctx.fillRect(-5, -28, 10, 3);
          ctx.strokeStyle = light ? '#334155' : '#cbd5e1';
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(0, -28);
          ctx.lineTo(0, -40);
          ctx.stroke();

          // Blinking lantern beacon
          const beacon = 0.55 + 0.45 * Math.sin(time * 5.2 + (label === 'N' ? Math.PI : 0));
          const glow = ctx.createRadialGradient(0, -42, 1, 0, -42, 10 + beacon * 5);
          glow.addColorStop(0, bodyCol);
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, -42, 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.arc(0, -42, 3.0, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();

          // 6. Floating label badge above buoy
          const badgeY = Math.max(20, yWater - 58);
          const uVal = (uNorm * ampM);
          const uStr = (uVal >= 0 ? '+' : '') + uVal.toFixed(2) + ' m';
          ctx.save();
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          const textW = ctx.measureText(`Phao ${label}`).width + 14;
          ctx.fillStyle = light ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)';
          ctx.strokeStyle = bodyCol;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(x - textW / 2, badgeY - 11, textW, 19, 9.5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = bodyCol;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`Phao ${label}`, x, badgeY - 1);

          // Tiny height tag underneath badge
          ctx.font = '10px system-ui, sans-serif';
          ctx.fillStyle = col.dim;
          ctx.fillText(uStr, x, badgeY + 14);
          ctx.restore();
        }

        function drawBottomPanels(ctx, w, h, lay, col, phiM, phiN, phaseInfo) {
          const light = col.light;
          const topY = lay.sceneH + 8;
          const panH = h - topY - 10;
          if (panH < 70) return;

          const gap = 12;
          const sideW = Math.min(200, Math.max(145, Math.round(w * 0.29)));
          const graphX = 14;
          const graphW = w - sideW - gap - 28;
          const circX = graphX + graphW + gap;
          const circW = sideW;

          // --- Panel A: Live u(t) waveform graph ---
          ctx.save();
          ctx.fillStyle = light ? 'rgba(248,250,252,0.96)' : 'rgba(15,23,42,0.72)';
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.12)' : 'rgba(148,163,184,0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(graphX, topY, graphW, panH, 10);
          ctx.fill();
          ctx.stroke();

          const gPadL = 38, gPadR = 16, gPadT = 24, gPadB = 18;
          const gx0 = graphX + gPadL, gx1 = graphX + graphW - gPadR;
          const gyMid = topY + gPadT + (panH - gPadT - gPadB) / 2;
          const gAmp = (panH - gPadT - gPadB) * 0.41;

          // Header
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.fillStyle = col.text;
          ctx.textAlign = 'left';
          ctx.fillText(__t('s.09ca7e03'), graphX + 12, topY + 15);

          // Legend right-aligned (hand-drawn vector dots, zero Unicode icons)
          ctx.font = '600 10.5px system-ui, sans-serif';
          ctx.textAlign = 'right';
          const lblN = __t('sim.wave.buoy_n');
          const lblM = __t('sim.wave.buoy_m');
          const wN = ctx.measureText(lblN).width;
          const xN = graphX + graphW - 14;
          ctx.fillStyle = col.coral;
          ctx.fillText(lblN, xN, topY + 15);
          if (window.DrawKit) DrawKit.icon(ctx, 'dot', xN - wN - 7, topY + 15, 9, col.coral);
          const xM = xN - wN - 22;
          const wM = ctx.measureText(lblM).width;
          ctx.fillStyle = col.accent;
          ctx.fillText(lblM, xM, topY + 15);
          if (window.DrawKit) DrawKit.icon(ctx, 'dot', xM - wM - 7, topY + 15, 9, col.accent);

          // Grid lines
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.12)';
          ctx.lineWidth = 1;
          [-1, 0, 1].forEach(s => {
            const gy = gyMid - s * gAmp;
            ctx.beginPath();
            if (s !== 0) ctx.setLineDash([3, 3]);
            else ctx.setLineDash([]);
            ctx.moveTo(gx0, gy);
            ctx.lineTo(gx1, gy);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // Y labels
          ctx.font = '9.5px system-ui, sans-serif';
          ctx.fillStyle = col.dim;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText('+A', gx0 - 6, gyMid - gAmp);
          ctx.fillText('0', gx0 - 6, gyMid);
          ctx.fillText('-A', gx0 - 6, gyMid + gAmp);

          // Plot time series
          if (hist.length > 1) {
            const span = Math.max(1, gx1 - gx0);
            const drawCurve = (key, color) => {
              ctx.strokeStyle = color;
              ctx.lineWidth = 2.1;
              ctx.beginPath();
              for (let i = 0; i < hist.length; i++) {
                const px = gx1 - ((hist.length - 1 - i) / (MAX_HIST - 1)) * span;
                const py = gyMid - hist[i][key] * gAmp;
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();
              const last = hist[hist.length - 1];
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.arc(gx1, gyMid - last[key] * gAmp, 3.6, 0, Math.PI * 2);
              ctx.fill();
            };
            drawCurve('uM', col.accent);
            drawCurve('uN', col.coral);
          }

          ctx.font = '9.5px system-ui, sans-serif';
          ctx.fillStyle = col.dim;
          ctx.textAlign = 'right';
          ctx.fillText('t (s)', gx1 - 14, topY + panH - 6);
          if (window.DrawKit) DrawKit.arrow(ctx, gx1 - 11, topY + panH - 6, gx1 + 1, topY + panH - 6, { color: col.dim, lineWidth: 1.2, headSize: 4.5 });
          ctx.restore();

          // --- Panel B: Rotating Phasor Circle (Vòng tròn pha) ---
          ctx.save();
          ctx.fillStyle = light ? 'rgba(248,250,252,0.96)' : 'rgba(15,23,42,0.72)';
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.12)' : 'rgba(148,163,184,0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(circX, topY, circW, panH, 10);
          ctx.fill();
          ctx.stroke();

          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.fillStyle = col.text;
          ctx.textAlign = 'center';
          ctx.fillText(__t('s.c12dea90'), circX + circW / 2, topY + 15);

          const cx = circX + circW / 2;
          const cy = topY + 24 + (panH - 30) / 2;
          const R = Math.max(22, Math.min(circW * 0.34, (panH - 42) * 0.44));

          // Axes
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.18)' : 'rgba(148,163,184,0.28)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - R - 10, cy); ctx.lineTo(cx + R + 10, cy);
          ctx.moveTo(cx, cy - R - 8); ctx.lineTo(cx, cy + R + 8);
          ctx.stroke();

          // Circle
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.28)' : 'rgba(203,213,225,0.3)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.stroke();

          // Normalize angles for arc wedge
          // In canvas coords, angle a draws at (cx + R*cos(a), cy - R*sin(a)) => canvas arc angle is -a
          const xVM = cx + R * Math.cos(phiM), yVM = cy - R * Math.sin(phiM);
          const xVN = cx + R * Math.cos(phiN), yVN = cy - R * Math.sin(phiN);

          // Shaded phase difference sector Δφ (capped to visible smallest/exact mod 2π)
          const dpMod = ((dLam * Math.PI * 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (dpMod > 0.04) {
            ctx.fillStyle = light ? 'rgba(245,158,11,0.18)' : 'rgba(251,191,36,0.22)';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            // phiN is behind phiM by dpMod, so sweep from -phiM to -phiN clockwise on canvas
            ctx.arc(cx, cy, R * 0.48, -phiM, -phiM + dpMod, false);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = col.amber;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(cx, cy, R * 0.48, -phiM, -phiM + dpMod, false);
            ctx.stroke();
          }

          // Projection dashed lines onto vertical u-axis
          ctx.setLineDash([2.5, 2.5]);
          ctx.strokeStyle = col.accent;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(xVM, yVM); ctx.lineTo(cx, yVM); ctx.stroke();
          ctx.strokeStyle = col.coral;
          ctx.beginPath(); ctx.moveTo(xVN, yVN); ctx.lineTo(cx, yVN); ctx.stroke();
          ctx.setLineDash([]);

          // Phasor vectors OM, ON
          ctx.strokeStyle = col.accent;
          ctx.lineWidth = 2.3;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(xVM, yVM); ctx.stroke();
          ctx.fillStyle = col.accent;
          ctx.beginPath(); ctx.arc(xVM, yVM, 4.2, 0, Math.PI * 2); ctx.fill();

          ctx.strokeStyle = col.coral;
          ctx.lineWidth = 2.3;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(xVN, yVN); ctx.stroke();
          ctx.fillStyle = col.coral;
          ctx.beginPath(); ctx.arc(xVN, yVN, 4.2, 0, Math.PI * 2); ctx.fill();

          // Vector labels
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillStyle = col.accent;
          ctx.fillText('M', cx + (R + 10) * Math.cos(phiM), cy - (R + 10) * Math.sin(phiM) + 3);
          ctx.fillStyle = col.coral;
          ctx.fillText('N', cx + (R + 10) * Math.cos(phiN), cy - (R + 10) * Math.sin(phiN) + 3);

          // Bottom phase badge
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillStyle = col[phaseInfo.colorKey] || col.amber;
          ctx.fillText(`Δφ = ${fmt(dLam * 2, 2)}π (${phaseInfo.deg}°)`, cx, topY + panH - 7);
          ctx.restore();
        }

        return {
          reset() { t = 0; resetHist(); },
          update(dt) {
            t += dt;
            const omega = Math.PI * 2 * freq;
            const uM = Math.sin(omega * t);
            const uN = Math.sin(omega * t - dLam * Math.PI * 2);
            hist.push({ t, uM, uN });
            if (hist.length > MAX_HIST) hist.shift();
          },
          onPointerDown(x, y, w, h) {
            const lay = getLayout(w, h);
            const uN = waveU(lay.xN, lay, t);
            const yN = lay.waterY - uN * lay.ampPx;
            if (Math.hypot(x - lay.xN, y - (yN - 14)) < 34 || (Math.abs(x - lay.xN) < 26 && y < lay.sceneH && y > 18)) {
              draggingN = true;
            }
          },
          onPointerMove(x, y, w, h) {
            const lay = getLayout(w, h);
            const uN = waveU(lay.xN, lay, t);
            const yN = lay.waterY - uN * lay.ampPx;
            hoverN = Math.hypot(x - lay.xN, y - (yN - 14)) < 34;
            if (draggingN) {
              const raw = (x - lay.xM) / lay.waveLenPx;
              const snapped = Math.round(clamp(raw, 0.05, 2.5) * 20) / 20;
              if (snapped !== dLam) {
                dLam = snapped;
                sD.set(dLam);
              }
            }
          },
          onPointerUp() { draggingN = false; },
          draw(ctx, w, h) {
            const col = C();
            const light = col.light;
            const lay = getLayout(w, h);
            const omega = Math.PI * 2 * freq;
            const k = (Math.PI * 2) / lay.waveLenPx;

            // Background clear
            ctx.fillStyle = col.bg;
            ctx.fillRect(0, 0, w, h);

            // --- Sky backdrop for ocean chamber ---
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(8, 6, w - 16, lay.sceneH - 6, 12);
            ctx.clip();

            const skyGrad = ctx.createLinearGradient(0, 6, 0, lay.waterY + 12);
            if (light) {
              skyGrad.addColorStop(0, '#bae6fd');
              skyGrad.addColorStop(0.65, '#e0f2fe');
              skyGrad.addColorStop(1, '#f0f9ff');
            } else {
              skyGrad.addColorStop(0, '#071324');
              skyGrad.addColorStop(0.6, '#0f2542');
              skyGrad.addColorStop(1, '#163557');
            }
            ctx.fillStyle = skyGrad;
            ctx.fillRect(8, 6, w - 16, lay.sceneH);

            // Subtle sky sun / moon glow
            const orbX = w - 82, orbY = 44;
            const orbGrad = ctx.createRadialGradient(orbX, orbY, 4, orbX, orbY, 38);
            if (light) {
              orbGrad.addColorStop(0, 'rgba(253,224,71,0.92)');
              orbGrad.addColorStop(0.45, 'rgba(253,224,71,0.28)');
              orbGrad.addColorStop(1, 'rgba(253,224,71,0)');
            } else {
              orbGrad.addColorStop(0, 'rgba(226,232,240,0.92)');
              orbGrad.addColorStop(0.4, 'rgba(148,163,184,0.22)');
              orbGrad.addColorStop(1, 'rgba(148,163,184,0)');
            }
            ctx.fillStyle = orbGrad;
            ctx.beginPath();
            ctx.arc(orbX, orbY, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = light ? '#fef08a' : '#e2e8f0';
            ctx.beginPath();
            ctx.arc(orbX, orbY, light ? 11 : 9, 0, Math.PI * 2);
            ctx.fill();

            // Distant secondary wave layer for ocean depth
            ctx.beginPath();
            ctx.moveTo(8, lay.sceneH + 4);
            for (let px = 8; px <= w - 8; px += 4) {
              const py = lay.waterY + 4 - Math.sin(omega * t * 0.85 - k * 0.82 * (px - lay.xM) + 1.1) * (lay.ampPx * 0.48);
              ctx.lineTo(px, py);
            }
            ctx.lineTo(w - 8, lay.sceneH + 4);
            ctx.closePath();
            ctx.fillStyle = light ? 'rgba(56,189,248,0.28)' : 'rgba(14,116,144,0.26)';
            ctx.fill();

            // Equilibrium dashed line across water
            if (showGuides) {
              ctx.save();
              ctx.setLineDash([6, 6]);
              ctx.strokeStyle = light ? 'rgba(15,23,42,0.24)' : 'rgba(226,232,240,0.26)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(8, lay.waterY);
              ctx.lineTo(w - 8, lay.waterY);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.font = '10px system-ui, sans-serif';
              ctx.fillStyle = light ? 'rgba(15,23,42,0.52)' : 'rgba(226,232,240,0.52)';
              ctx.textAlign = 'left';
              ctx.fillText(__t('s.402d5d5b'), 16, lay.waterY - 5);
              ctx.restore();
            }

            // Main propagating water wave body
            const waterGrad = ctx.createLinearGradient(0, lay.waterY - lay.ampPx, 0, lay.sceneH);
            if (light) {
              waterGrad.addColorStop(0, 'rgba(14,165,233,0.72)');
              waterGrad.addColorStop(0.45, 'rgba(2,132,199,0.82)');
              waterGrad.addColorStop(1, 'rgba(7,89,133,0.94)');
            } else {
              waterGrad.addColorStop(0, 'rgba(6,182,212,0.55)');
              waterGrad.addColorStop(0.45, 'rgba(8,145,178,0.68)');
              waterGrad.addColorStop(1, 'rgba(12,74,110,0.92)');
            }
            ctx.beginPath();
            ctx.moveTo(8, lay.sceneH + 4);
            for (let px = 8; px <= w - 8; px += 3) {
              const py = lay.waterY - waveU(px, lay, t) * lay.ampPx;
              ctx.lineTo(px, py);
            }
            ctx.lineTo(w - 8, lay.sceneH + 4);
            ctx.closePath();
            ctx.fillStyle = waterGrad;
            ctx.fill();

            // Specular water surface crest line (foam highlight)
            ctx.strokeStyle = light ? 'rgba(255,255,255,0.85)' : 'rgba(103,232,249,0.92)';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let px = 8; px <= w - 8; px += 3) {
              const py = lay.waterY - waveU(px, lay, t) * lay.ampPx;
              px === 8 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Sandy/rocky seabed strip
            ctx.fillStyle = light ? 'rgba(180,150,108,0.42)' : 'rgba(30,41,59,0.78)';
            ctx.fillRect(8, lay.seabedY - 4, w - 16, 12);

            // Wave propagation arrow in sky (top-left)
            ctx.save();
            const arrX = 22, arrY = 26;
            ctx.strokeStyle = light ? '#0369a1' : '#38bdf8';
            ctx.fillStyle = light ? '#0369a1' : '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(arrX, arrY); ctx.lineTo(arrX + 46, arrY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(arrX + 52, arrY);
            ctx.lineTo(arrX + 44, arrY - 4);
            ctx.lineTo(arrX + 44, arrY + 4);
            ctx.closePath();
            ctx.fill();
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(__t('s.b1baa2c2'), arrX + 58, arrY + 4);
            ctx.restore();

            // Compute buoy states
            const phiM = omega * t;
            const phiN = omega * t - dLam * Math.PI * 2;
            const uM = Math.sin(phiM);
            const uN = Math.sin(phiN);
            const yM = lay.waterY - uM * lay.ampPx;
            const yN = lay.waterY - uN * lay.ampPx;
            const slopeM = waveSlope(lay.xM, lay, t);
            const slopeN = waveSlope(lay.xN, lay, t);

            // Reference wavelength bracket λ (drawn faintly along seabed/lower water)
            const lamY = lay.seabedY - 19;
            const lamEnd = Math.min(w - 18, lay.xM + lay.waveLenPx);
            ctx.save();
            ctx.strokeStyle = light ? 'rgba(255,255,255,0.72)' : 'rgba(186,230,253,0.58)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(lay.xM, lamY - 5); ctx.lineTo(lay.xM, lamY + 5);
            ctx.moveTo(lamEnd, lamY - 5); ctx.lineTo(lamEnd, lamY + 5);
            ctx.moveTo(lay.xM, lamY); ctx.lineTo(lamEnd, lamY);
            ctx.stroke();
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(__t('s.3d6fee65'), (lay.xM + lamEnd) / 2, lamY - 5);
            ctx.restore();

            // Distance bracket d = MN at top of buoys
            const brY = 48;
            ctx.save();
            ctx.strokeStyle = col.amber;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(lay.xM, brY - 5); ctx.lineTo(lay.xM, brY + 5);
            ctx.moveTo(lay.xN, brY - 5); ctx.lineTo(lay.xN, brY + 5);
            ctx.moveTo(lay.xM, brY); ctx.lineTo(lay.xN, brY);
            ctx.stroke();
            const dText = `d = MN = ${fmt(dLam, 2)}λ`;
            ctx.font = 'bold 11px system-ui, sans-serif';
            const dtw = ctx.measureText(dText).width + 12;
            const dmx = (lay.xM + lay.xN) / 2;
            ctx.fillStyle = light ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)';
            ctx.strokeStyle = col.amber;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(dmx - dtw / 2, brY - 10, dtw, 20, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = col.amber;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(dText, dmx, brY);
            ctx.restore();

            // Connecting horizontal dashed guide line between buoy heights
            if (showGuides) {
              ctx.save();
              ctx.setLineDash([4, 4]);
              ctx.strokeStyle = light ? 'rgba(15,23,42,0.28)' : 'rgba(248,250,252,0.32)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(lay.xM, yM);
              ctx.lineTo(lay.xN, yM);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            }

            // Draw the 2 marine buoys!
            drawBuoy(ctx, lay.xM, yM, slopeM, 'M', col.accent, '#f8fafc', uM, lay, col, false, false, t);
            drawBuoy(ctx, lay.xN, yN, slopeN, 'N', col.coral, '#f8fafc', uN, lay, col, hoverN, draggingN, t);

            // Subtle drag hint near N
            if (!draggingN) {
              ctx.font = '10px system-ui, sans-serif';
              ctx.fillStyle = light ? 'rgba(15,23,42,0.45)' : 'rgba(226,232,240,0.48)';
              ctx.textAlign = 'right';
              ctx.fillText(__t('s.9e2c6aec'), w - 16, 26);
            }

            // Tank border
            ctx.restore();
            ctx.strokeStyle = light ? 'rgba(15,23,42,0.14)' : 'rgba(148,163,184,0.26)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(8, 6, w - 16, lay.sceneH - 6, 12);
            ctx.stroke();

            // --- Phase analysis & Readouts ---
            const phaseInfo = classifyPhase(dLam);
            const dMeters = dLam * LAM_REF;
            const duMeters = (uM - uN) * ampM;

            // --- Bottom synchronized panels ---
            if (showGraph) {
              drawBottomPanels(ctx, w, h, lay, col, phiM, phiN, phaseInfo);
            }

            api.setReadout('dp', `${fmt(dLam * 2, 2)}π rad (${phaseInfo.deg}°)`, col.amber);
            api.setReadout('rel', phaseInfo.label, col[phaseInfo.colorKey] || col.accent);
            api.setReadout('dval', `${fmt(dLam, 2)}λ (${fmt(dMeters, 2)} m)`, col.cyan);
            api.setReadout('diff', `${duMeters >= 0 ? '+' : ''}${fmt(duMeters, 2)} m`, col.text);
            api.setStatus(__t('s.7472332c', fmt(dLam, 2), fmt(dLam * 2, 2), phaseInfo.label));
          }
        };
      }
    },
    {
      id: 'charge_in_e', grade: '11', topic: __t('s.7e069776'),
      title: 'Chuyển động của điện tích trong điện trường đều',
      hint: 'Chỉnh điện tích q, hiệu điện thế U và vận tốc ban đầu v₀ rồi bấm Bắn lại. Bỏ qua trọng lực vì lực điện F = qE chiếm ưu thế.',
      formulas: ['E = U / d,   F = q · E', 'a = q · E / m', 'y = ½ · (qE / m) · (x / v₀)<sup>2</sup>'],
      guide: 'Hạt mang điện bay vào điện trường đều <b>vuông góc</b> với đường sức điện (bỏ qua trọng lực). Khi <b>q &gt; 0</b>, lực điện <b>F = qE</b> cùng chiều <b>E</b> nên hạt lệch về bản âm (−). Khi <b>q &lt; 0</b>, lực điện ngược chiều <b>E</b> nên hạt lệch về bản dương (+). Quỹ đạo trong tụ là một cung <b>parabol</b>; khi bay ra khỏi tụ hạt chuyển động thẳng đều theo phương tiếp tuyến.',
      create(api) {
        let q = 2, U = 120, v0 = 2.6;
        let t = 0, stopped = false, hitInfo = '';
        const dPlate = 0.08; // 8 cm plate spacing (display model)

        const restartShot = () => { t = 0; stopped = false; hitInfo = ''; window.__plabRestartTime?.(); };
        const sQ = api.addSlider({ label: 'Điện tích q', min: -4, max: 4, step: 1, value: q, unit: 'μC', decimals: 0, onChange: v => { q = v; restartShot(); } });
        const sU = api.addSlider({ label: 'Hiệu điện thế U', min: 40, max: 240, step: 20, value: U, unit: 'V', decimals: 0, onChange: v => { U = v; restartShot(); } });
        const sV0 = api.addSlider({ label: 'Vận tốc đầu v₀', min: 1.5, max: 4.5, step: 0.1, value: v0, unit: 'm/s', onChange: v => { v0 = v; restartShot(); } });
        api.addButtons([
          { label: 'Bắn lại', primary: true, onClick: restartShot },
          { label: 'q âm (−2 μC)', onClick: () => { q = -2; sQ.set(-2); restartShot(); } },
          { label: 'q dương (+2 μC)', onClick: () => { q = 2; sQ.set(2); restartShot(); } }
        ]);
        api.addReadout('dir', 'Hướng lệch');
        api.addReadout('E', 'Điện trường E');
        api.addReadout('a', 'Gia tốc a');
        api.addReadout('dy', 'Độ lệch Δy');

        return {
          reset() {
            q = 2; U = 120; v0 = 2.6; t = 0; stopped = false; hitInfo = '';
            sQ.set(2); sU.set(120); sV0.set(2.6);
          },
          update(dt) {
            if (stopped) return;
            const cdt = Math.min(dt, 0.05);
            t += cdt * 0.9;
            if (t > 6.0) { t = 6.0; stopped = true; }
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            const lx = Math.max(118, w * 0.18);
            const rx = Math.min(w - 92, w * 0.84);
            const plateW = Math.max(200, rx - lx);
            const topP = 92, botP = h - 92, cy = (topP + botP) / 2;
            const halfGapPx = (botP - topP) / 2;
            const pxPerM_X = 115;

            // Subtle electric field region backdrop
            ctx.save();
            ctx.fillStyle = light ? 'rgba(254,243,199,0.28)' : 'rgba(251,191,36,0.06)';
            ctx.fillRect(lx, topP, plateW, botP - topP);
            ctx.restore();

            // Uniform electric field lines E (top + -> bottom −)
            const nField = Math.max(5, Math.floor(plateW / 58));
            const eArrowCol = light ? 'rgba(217,119,6,0.52)' : 'rgba(251,191,36,0.45)';
            for (let i = 0; i < nField; i++) {
              const fx = lx + ((i + 0.5) / nField) * plateW;
              drawArrow(ctx, fx, topP + 10, fx, botP - 10, eArrowCol, 1.5, 6);
            }
            // Field label E on right edge of field region
            const E_val = U / dPlate; // V/m
            drawLabel(ctx, `E = ${fmt(E_val / 1000, 2)} kV/m`, rx + 10, cy, light ? '#b45309' : '#fbbf24', false, 'left');
            drawArrow(ctx, rx + 26, cy - 36, rx + 26, cy + 36, light ? '#d97706' : '#fbbf24', 2.2, 7);

            // Center reference axis (y = 0)
            ctx.save();
            ctx.strokeStyle = col.dim; ctx.globalAlpha = 0.45;
            ctx.lineWidth = 1.2; ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.moveTo(lx - 58, cy); ctx.lineTo(rx + 6, cy); ctx.stroke();
            ctx.restore();

            // Upper positive plate (+)
            ctx.save();
            const pTopG = ctx.createLinearGradient(0, topP - 18, 0, topP);
            pTopG.addColorStop(0, '#dc2626');
            pTopG.addColorStop(1, '#ef4444');
            ctx.fillStyle = pTopG;
            drawRoundRect(ctx, lx, topP - 16, plateW, 16, 4); ctx.fill();
            ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 1.4; ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            for (let i = 0; i < nField; i++) {
              ctx.fillText('+', lx + ((i + 0.5) / nField) * plateW, topP - 8);
            }
            drawLabel(ctx, `Bản dương (+)  •  U = +${U} V`, lx + plateW / 2, topP - 28, '#dc2626', false, 'center');
            ctx.restore();

            // Lower negative plate (−)
            ctx.save();
            const pBotG = ctx.createLinearGradient(0, botP, 0, botP + 16);
            pBotG.addColorStop(0, '#0284c7');
            pBotG.addColorStop(1, '#0369a1');
            ctx.fillStyle = pBotG;
            drawRoundRect(ctx, lx, botP, plateW, 16, 4); ctx.fill();
            ctx.strokeStyle = '#075985'; ctx.lineWidth = 1.4; ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            for (let i = 0; i < nField; i++) {
              ctx.fillText('−', lx + ((i + 0.5) / nField) * plateW, botP + 8);
            }
            drawLabel(ctx, 'Bản âm (−)  •  0 V', lx + plateW / 2, botP + 30, '#0284c7', false, 'center');
            ctx.restore();

            // Left emitter gun
            const gunX = lx - 66;
            ctx.save();
            ctx.fillStyle = light ? '#334155' : '#475569';
            drawRoundRect(ctx, gunX - 24, cy - 16, 36, 32, 5); ctx.fill();
            ctx.fillStyle = light ? '#475569' : '#64748b';
            ctx.fillRect(gunX + 12, cy - 8, 12, 16);
            ctx.fillStyle = q > 0 ? col.coral : q < 0 ? col.cyan : col.metal;
            ctx.beginPath(); ctx.arc(gunX - 6, cy, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Initial velocity vector v0 right outside emitter
            if (t < 0.35) {
              drawArrow(ctx, gunX + 28, cy, gunX + 64, cy, col.cyan, 2.2, 6.5, 'v_0', true);
            }

            // Compute exact smooth trajectory (straight before lx, parabola inside [lx, rx], tangent after rx)
            const vxPx = v0 * pxPerM_X;
            const accY_norm = (q * U) / 140; // visual acceleration scale: positive q -> downward (+y)
            const accY_px = accY_norm * 90;
            const startX = gunX + 24;
            const endScreenX = w - 24;
            const samplePoint = (tau) => {
              const xNow = startX + tau * vxPx;
              if (xNow <= lx) return { x: xNow, y: cy, vx: vxPx, vy: 0, inField: false, exited: false };
              const tInMax = (rx - lx) / vxPx;
              const tIn = (xNow - lx) / vxPx;
              if (tIn <= tInMax) {
                return {
                  x: xNow,
                  y: cy + 0.5 * accY_px * tIn * tIn,
                  vx: vxPx,
                  vy: accY_px * tIn,
                  inField: true,
                  exited: false
                };
              }
              const yExit = cy + 0.5 * accY_px * tInMax * tInMax;
              const vyExit = accY_px * tInMax;
              const tOut = tIn - tInMax;
              return {
                x: xNow,
                y: yExit + vyExit * tOut,
                vx: vxPx,
                vy: vyExit,
                inField: false,
                exited: true
              };
            };

            // Trace trajectory up to current t without stuttering
            const steps = 120;
            let px = startX, py = cy, vxNow = vxPx, vyNow = 0, inFieldNow = false, hit = false;
            ctx.save();
            ctx.strokeStyle = q > 0 ? '#dc2626' : q < 0 ? '#0284c7' : '#10b981';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
              const tau = (i / steps) * t;
              const pt = samplePoint(tau);
              if (pt.y <= topP + 9) {
                px = pt.x; py = topP + 9; vxNow = pt.vx; vyNow = pt.vy; inFieldNow = pt.inField;
                hit = true; stopped = true; hitInfo = 'Chạm bản dương (+)';
                ctx.lineTo(px, py);
                break;
              }
              if (pt.y >= botP - 9) {
                px = pt.x; py = botP - 9; vxNow = pt.vx; vyNow = pt.vy; inFieldNow = pt.inField;
                hit = true; stopped = true; hitInfo = 'Chạm bản âm (−)';
                ctx.lineTo(px, py);
                break;
              }
              if (pt.x >= endScreenX) {
                px = endScreenX; py = pt.y; vxNow = pt.vx; vyNow = pt.vy; inFieldNow = pt.inField;
                stopped = true; hitInfo = 'Bay ra khỏi tụ điện';
                ctx.lineTo(px, py);
                break;
              }
              px = pt.x; py = pt.y; vxNow = pt.vx; vyNow = pt.vy; inFieldNow = pt.inField;
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();

            // Impact ring if it hit a plate
            if (hit) {
              ctx.save();
              ctx.strokeStyle = q > 0 ? '#dc2626' : '#0284c7';
              ctx.lineWidth = 2;
              ctx.globalAlpha = 0.65;
              ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.stroke();
              ctx.restore();
            }

            // Deflection bracket Δy
            const dyPx = py - cy;
            if (Math.abs(dyPx) > 10 && px > lx) {
              ctx.save();
              ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1.4;
              ctx.setLineDash([3, 3]);
              ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, py); ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            }

            // Live force vector F = qE (only inside plates and when q != 0)
            if (inFieldNow && q !== 0 && !hit) {
              const fLen = clamp(Math.abs(q * U) / 14, 18, 56) * Math.sign(q);
              drawArrow(ctx, px, py, px, py + fLen, q > 0 ? '#dc2626' : '#0284c7', 2.2, 7, 'F = qE', true);
            }

            // Live velocity vector v
            if (!hit && t > 0.04) {
              const vMag = Math.hypot(vxNow, vyNow);
              const vLen = 38;
              drawArrow(ctx, px, py, px + (vxNow / vMag) * vLen, py + (vyNow / vMag) * vLen, '#059669', 2.0, 6.5, 'v', true);
            }

            // Glowing particle with charge sign (+, −, or 0)
            const pCol = q > 0 ? '#dc2626' : q < 0 ? '#0284c7' : '#64748b';
            ctx.save();
            const glowG = ctx.createRadialGradient(px, py, 2, px, py, 16);
            glowG.addColorStop(0, q > 0 ? 'rgba(220,38,38,0.45)' : q < 0 ? 'rgba(2,132,199,0.45)' : 'rgba(100,116,139,0.35)');
            glowG.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = glowG;
            ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = pCol;
            ctx.beginPath(); ctx.arc(px, py, 9.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(q > 0 ? '+' : q < 0 ? '−' : '0', px, py + 0.5);
            ctx.restore();

            // Top summary status
            const dirText = q > 0 ? 'Về bản âm (−)' : q < 0 ? 'Về bản dương (+)' : 'Đi thẳng (F = 0)';
            const topTitle = stopped && hitInfo
              ? `${hitInfo}  •  Hướng lệch: ${dirText}`
              : `q = ${q > 0 ? '+' : ''}${q} μC  •  ${dirText}  •  Bỏ qua trọng lực`;
            drawLabel(ctx, topTitle, w / 2, 26, pCol, false, 'center');

            // Quantitative readouts (using display mass scale m = 1 g = 1e-3 kg so numbers are meaningful)
            const aDisplay = (q * 1e-6 * E_val) / 1e-3; // m/s²
            const dyCm = (dyPx / halfGapPx) * (dPlate * 50); // scaled cm from centerline
            api.setReadout('dir', dirText, pCol);
            api.setReadout('E', `${fmt(E_val, 0)} V/m`, col.amber);
            api.setReadout('a', `${fmt(aDisplay, 2)} m/s²`, col.violet);
            api.setReadout('dy', `${fmt(dyCm, 2)} cm`, col.accent);
            api.setStatus(`q = ${q > 0 ? '+' : ''}${q} μC • E = ${fmt(E_val, 0)} V/m • ${hitInfo || (q === 0 ? 'Chuyển động thẳng đều.' : 'Quỹ đạo parabol trong điện trường đều.')}`);
          }
        };
      }
    },
    {
      id: 'emf_internal', grade: '11', topic: __t('s.c9957f9c'),
      title: __t('s.b3d91b8d'),
      hint: __t('s.bccbb01b'),
      formulas: ['U = ℰ − I · r,   I = ℰ / (R + r)', 'I<sub>nm</sub> = ℰ / r,   P<sub>max</sub> = ℰ² / (4r) khi R = r', 'H = U / ℰ = R / (R + r)'],
      guide: __t('s.8cfaa77e'),
      create(api) {
        let E = 12, r = 2.0, R = 6.0;
        let showPower = true, phase = 0, dragPt = false;
        let lastGraph = null;

        const sE = api.addSlider({ label: __t('s.252ee61d'), min: 6, max: 24, step: 1, value: E, unit: 'V', decimals: 0, onChange: v => E = v });
        const sRint = api.addSlider({ label: __t('s.2082bbda'), min: 0.5, max: 5, step: 0.5, value: r, unit: 'Ω', onChange: v => r = v });
        const sLoad = api.addSlider({ label: __t('s.f97a1e34'), min: 0.2, max: 30, step: 0.2, value: R, unit: 'Ω', onChange: v => R = v });
        api.addToggle({ label: __t('s.1f73baad'), checked: true, onChange: v => showPower = v });
        api.addButtons([
          { label: __t('s.b83cee31'), onClick: () => { R = clamp(+(r * 3).toFixed(1), 0.2, 30); sLoad.set(R); } },
          { label: __t('s.dad731f0'), primary: true, onClick: () => { R = clamp(r, 0.2, 30); sLoad.set(R); } },
          { label: __t('s.2d54ef9d'), onClick: () => { R = clamp(+(r * 0.5).toFixed(1), 0.2, 30); sLoad.set(R); } },
          { label: __t('s.d8fa69be'), onClick: () => { R = 30; sLoad.set(R); } }
        ]);

        api.addReadout('I', __t('s.38747044'));
        api.addReadout('U', __t('s.f663dce9'));
        api.addReadout('P', __t('s.40831bcb'));
        api.addReadout('H', __t('s.ad1784c4'));
        api.addReadout('Isc', __t('s.e4d1ac09'));

        function setRFromX(x) {
          if (!lastGraph) return;
          const { ox, pw, iMax } = lastGraph;
          const Isc = E / r;
          const iRaw = ((x - ox) / Math.max(1, pw - 12)) * iMax;
          const iClamped = clamp(iRaw, E / (30 + r), E / (0.2 + r));
          const newR = clamp(E / iClamped - r, 0.2, 30);
          R = Math.round(newR * 5) / 5;
          sLoad.set(R);
        }

        return {
          reset() { E = 12; r = 2.0; R = 6.0; showPower = true; sE.set(E); sRint.set(r); sLoad.set(R); },
          update(dt) {
            const I = E / (R + r);
            phase = (phase + Math.min(dt, 0.05) * (0.6 + I * 0.35)) % 1;
          },
          onPointerDown(x, y) {
            if (!lastGraph) return;
            const { ox, oy, pw, ph } = lastGraph;
            if (x >= ox - 10 && x <= ox + pw + 10 && y >= oy - ph - 10 && y <= oy + 14) {
              dragPt = true;
              setRFromX(x);
            }
          },
          onPointerMove(x) {
            if (dragPt) setRFromX(x);
          },
          onPointerUp() { dragPt = false; },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            const I = E / (R + r);
            const U = I * R;
            const dU = I * r;
            const P = U * I;
            const Pmax = (E * E) / (4 * r);
            const Isc = E / r;
            const H = (U / E) * 100;

            const wide = w >= 580;
            const gX = wide ? Math.max(252, w * 0.40) : 18;
            const gY = wide ? 18 : Math.min(h * 0.38, 175);
            const gW = w - gX - 18;
            const gH = h - gY - 18;

            // 1. Live Real-Source Circuit Diagram (left panel on wide screens, top strip on narrow)
            const cX = 18, cY = 18;
            const cW = wide ? gX - 30 : w - 36;
            const cH = wide ? h - 36 : gY - 26;
            drawBoxPanel(ctx, cX, cY, cW, cH, __t('s.c0b48798'));

            const lx = cX + 34, rx = cX + cW - 34;
            const ty = cY + (wide ? 66 : 44);
            const by = cY + cH - (wide ? 54 : 28);
            const midX = (lx + rx) / 2;

            // Main outer circuit loop
            ctx.save();
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(lx, ty); ctx.lineTo(rx, ty);
            ctx.lineTo(rx, by); ctx.lineTo(lx, by);
            ctx.closePath(); ctx.stroke();

            // Animated current pulses along circuit loop
            const segs = [
              { x1: lx, y1: ty, x2: rx, y2: ty },
              { x1: rx, y1: ty, x2: rx, y2: by },
              { x1: rx, y1: by, x2: lx, y2: by },
              { x1: lx, y1: by, x2: lx, y2: ty }
            ];
            segs.forEach(s => {
              const px = lerp(s.x1, s.x2, phase);
              const py = lerp(s.y1, s.y2, phase);
              ctx.fillStyle = col.amber;
              ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
            });

            // Real source dashed enclosure at top
            const boxW = Math.min(130, cW * 0.62);
            const boxH = 44;
            drawRoundRect(ctx, midX - boxW / 2, ty - boxH / 2, boxW, boxH, 7);
            ctx.fillStyle = light ? '#f8fafc' : '#0f172a';
            ctx.fill();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);

            // Battery inside source box
            const batCx = midX - boxW * 0.20;
            ctx.strokeStyle = col.accent; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(batCx - 6, ty - 14); ctx.lineTo(batCx - 6, ty + 14); ctx.stroke();
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(batCx + 6, ty - 8); ctx.lineTo(batCx + 6, ty + 8); ctx.stroke();
            // Internal resistor r inside source box
            const rCx = midX + boxW * 0.22;
            ctx.fillStyle = col.panel; ctx.fillRect(rCx - 16, ty - 8, 32, 16);
            ctx.strokeStyle = col.coral; ctx.lineWidth = 2;
            ctx.strokeRect(rCx - 16, ty - 7, 32, 14);
            drawLabel(ctx, `ℰ=${E}V`, batCx, ty - 31, col.accent, false, 'center');
            drawLabel(ctx, `r=${fmt(r, 1)}Ω`, rCx, ty - 31, col.coral, false, 'center');
            drawLabel(ctx, `Ir = ${fmt(dU, 2)} V`, midX, ty + 32, col.coral, false, 'center');

            // Variable load resistor R at bottom
            const rw = Math.min(92, cW * 0.44);
            drawRoundRect(ctx, midX - rw / 2, by - 11, rw, 22, 4);
            ctx.fillStyle = light ? '#e0f2fe' : '#0c4a6e';
            ctx.fill();
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2; ctx.stroke();
            // Rheostat wiper arrow
            const wFrac = clamp((R - 0.2) / 29.8, 0, 1);
            const wx = midX - rw / 2 + 8 + wFrac * (rw - 16);
            drawArrow(ctx, wx, by - 26, wx, by - 11, col.amber, 2, 6);
            drawLabel(ctx, `R = ${fmt(R, 1)} Ω`, midX, by + 23, col.cyan, false, 'center');

            // Ammeter (A) on right wire
            const amY = (ty + by) / 2;
            ctx.beginPath(); ctx.arc(rx, amY, 15, 0, Math.PI * 2);
            ctx.fillStyle = light ? '#f8fafc' : '#0f172a'; ctx.fill();
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2; ctx.stroke();
            drawLabel(ctx, 'A', rx, amY, col.cyan, false, 'center');
            drawLabel(ctx, `${fmt(I, 2)}A`, rx - 20, amY, col.text, false, 'right');

            // Voltmeter (V) across terminals on wide mode
            if (wide) {
              const vy = by - 58;
              ctx.strokeStyle = col.violet; ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(lx + 10, by); ctx.lineTo(lx + 10, vy); ctx.lineTo(rx - 10, vy); ctx.lineTo(rx - 10, by);
              ctx.stroke();
              ctx.beginPath(); ctx.arc(midX, vy, 15, 0, Math.PI * 2);
              ctx.fillStyle = light ? '#f8fafc' : '#0f172a'; ctx.fill();
              ctx.strokeStyle = col.violet; ctx.lineWidth = 2; ctx.stroke();
              drawLabel(ctx, 'V', midX, vy, col.violet, false, 'center');
              drawLabel(ctx, `U = ${fmt(U, 2)} V`, midX, vy - 22, col.violet, false, 'center');
            }
            ctx.restore();

            // 2. Main U–I & P–I Characteristic Graph
            drawBoxPanel(ctx, gX, gY, gW, gH, __t('s.dbb67f18'));
            const ox = gX + 52;
            const oy = gY + gH - 42;
            const pw = Math.max(140, gW - (showPower ? 98 : 74));
            const ph = Math.max(120, gH - 86);
            const iMax = Math.max(1, Isc * 1.12);
            const uMax = E * 1.14;
            const pAxisMax = Math.max(1, Pmax * 1.25);

            lastGraph = { ox, oy, pw, ph, iMax, uMax };

            const mx = ii => ox + (ii / iMax) * (pw - 12);
            const my = uu => oy - (uu / uMax) * (ph - 12);
            const mp = pp => oy - (pp / pAxisMax) * (ph - 12);

            // Numbered grid lines
            ctx.save();
            ctx.font = '600 10px -apple-system, BlinkMacSystemFont, sans-serif';
            const nGrid = 5;
            for (let i = 0; i <= nGrid; i++) {
              const frac = i / nGrid;
              const yy = oy - frac * (ph - 12);
              const xx = ox + frac * (pw - 12);
              ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(ox, yy); ctx.lineTo(ox + pw - 12, yy); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(xx, oy); ctx.lineTo(xx, oy - ph + 12); ctx.stroke();

              // Left Y tick label (U)
              ctx.fillStyle = col.dim;
              ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
              ctx.fillText(fmt(frac * uMax, 0), ox - 8, yy);

              // Right Y tick label (P)
              if (showPower) {
                ctx.fillStyle = col.amber;
                ctx.textAlign = 'left';
                ctx.fillText(fmt(frac * pAxisMax, 0), ox + pw - 6, yy);
              }

              // X tick label (I)
              ctx.fillStyle = col.dim;
              ctx.textAlign = 'center'; ctx.textBaseline = 'top';
              ctx.fillText(fmt(frac * iMax, 1), xx, oy + 7);
            }

            // Axes
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(ox, oy - ph + 4); ctx.lineTo(ox, oy); ctx.lineTo(ox + pw, oy);
            ctx.stroke();
            drawLabel(ctx, 'U (V)', ox - 6, oy - ph - 2, col.accent, false, 'right');
            drawLabel(ctx, 'I (A)', ox + pw + 2, oy + 20, col.text, false, 'right');
            if (showPower) {
              drawLabel(ctx, 'P (W)', ox + pw + 4, oy - ph - 2, col.amber, false, 'left');
            }

            // Power curve P(I) = E*I - r*I^2
            if (showPower) {
              ctx.strokeStyle = col.amber; ctx.lineWidth = 2.2;
              ctx.globalAlpha = 0.85;
              ctx.beginPath();
              const steps = 60;
              for (let k = 0; k <= steps; k++) {
                const ii = (k / steps) * Isc;
                const pp = Math.max(0, E * ii - r * ii * ii);
                const xk = mx(ii), yk = mp(pp);
                k === 0 ? ctx.moveTo(xk, yk) : ctx.lineTo(xk, yk);
              }
              ctx.stroke();
              ctx.globalAlpha = 1;

              // Pmax peak marker at I = Isc / 2
              const xPeak = mx(Isc / 2), yPeak = mp(Pmax);
              ctx.fillStyle = col.amber;
              ctx.beginPath(); ctx.arc(xPeak, yPeak, 4.5, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, `P_max=${fmt(Pmax, 1)}W`, xPeak, yPeak - 13, col.amber, false, 'center');
            }

            // Load line U = I * R (dashed cyan)
            const loadIend = Math.min(iMax, uMax / Math.max(0.05, R));
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(mx(0), my(0));
            ctx.lineTo(mx(loadIend), my(loadIend * R));
            ctx.stroke();
            ctx.setLineDash([]);

            // Characteristic line U = E - I * r
            ctx.strokeStyle = col.accent; ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(mx(0), my(E));
            ctx.lineTo(mx(Isc), my(0));
            ctx.stroke();

            // Internal drop bracket ΔU = I·r at operating point
            const px = mx(I), py = my(U), pyE = my(E);
            ctx.strokeStyle = col.coral; ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, py); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(ox, py); ctx.lineTo(px, py); ctx.stroke();
            ctx.setLineDash([]);
            if (py - pyE > 14) {
              drawArrow(ctx, px, pyE + 2, px, py - 2, col.coral, 1.8, 6);
              drawLabel(ctx, `Ir=${fmt(dU, 1)}V`, px + 8, (py + pyE) / 2, col.coral, false, 'left');
            }

            // Operating point dot on P(I) curve
            if (showPower) {
              ctx.fillStyle = col.amber;
              ctx.beginPath(); ctx.arc(px, mp(P), 5.5, 0, Math.PI * 2); ctx.fill();
            }

            // Draggable operating point dot on U(I)
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();

            drawLabel(ctx, `ℰ = ${E} V`, ox + 8, my(E) - 10, col.accent, false, 'left');
            drawLabel(ctx, `I_nm = ${fmt(Isc, 1)} A`, mx(Isc), oy - 14, col.accent, false, 'center');
            ctx.restore();

            api.setReadout('I', `${fmt(I, 2)} A`, col.cyan);
            api.setReadout('U', `${fmt(U, 2)} V`, col.accent);
            api.setReadout('P', `${fmt(P, 2)} W`, col.amber);
            api.setReadout('H', `${fmt(H, 1)}%`, col.violet);
            api.setReadout('Isc', `${fmt(Isc, 1)} A`, col.coral);
            api.setStatus(
              Math.abs(R - r) < 0.25
                ? __t('s.915468a9', fmt(Pmax, 2), fmt(H, 1))
                : __t('s.390329df', fmt(U, 2), fmt(dU, 2), fmt(H, 1))
            );
          }
        };
      }
    }
    ,
    // ---------- BÌNH ĐIỆN PHÂN & PIN ĐIỆN HÓA (GALVANI) ----------
    {
      id: 'electrolysis', grade: '11', topic: __t('s.390c6e1a'),
      title: __t('s.c8e3e7c8'),
      hint: __t('s.817c485b'),
      formulas: [
        __t('s.c6845bf4'),
        __t('s.c39560de'),
        __t('s.cf1600ac')
      ],
      guide: __t('s.982374a9'),
      freeTime: true,
      tlMax: 60,
      create(api) {
        const F_CONST = 96485;
        const VM_DKC = 24.79;

        const PRESETS = {
          cuso4_cu: {
            kind: 'electrolysis',
            label: __t('s.a3b9ce57'),
            solColor: [14, 165, 233], solAlphaBase: 0.36, solFade: false,
            anodeLabel: 'Cu (+)', cathodeLabel: 'Cu (−)',
            anodeType: 'cu', cathodeType: 'metal', plateType: 'cu',
            anodeDissolves: true, cathodePlates: true, plateName: 'Cu',
            A: 63.55, nPlate: 2,
            anodeGas: null, cathodeGas: null,
            membrane: false, gasTubes: false,
            cation: { sym: 'Cu²⁺', color: '#0284c7' },
            anion: { sym: 'SO₄²⁻', color: '#64748b' },
            eqAnode: __t('s.1918d5bc'),
            eqCathode: __t('s.3d80755f'),
            eqOverall: __t('s.811a744f')
          },
          cuso4_c: {
            kind: 'electrolysis',
            label: __t('s.d403642f'),
            solColor: [14, 165, 233], solAlphaBase: 0.40, solFade: true,
            anodeLabel: 'C (+)', cathodeLabel: 'C (−)',
            anodeType: 'graphite', cathodeType: 'graphite', plateType: 'cu',
            anodeDissolves: false, cathodePlates: true, plateName: 'Cu',
            A: 63.55, nPlate: 2,
            anodeGas: { sym: 'O₂', nE: 4, bFill: 'rgba(224,242,254,0.88)', bStroke: '#0284c7', plume: 'rgba(14,165,233,0.16)', textCol: '#0369a1' },
            cathodeGas: null,
            membrane: false, gasTubes: false,
            cation: { sym: 'Cu²⁺', color: '#0284c7' },
            anion: { sym: 'SO₄²⁻', color: '#64748b' },
            eqAnode: __t('s.ec6542eb'),
            eqCathode: __t('s.3d80755f'),
            eqOverall: __t('s.2d0410b7')
          },
          h2o_acid: {
            kind: 'electrolysis',
            label: __t('s.9afae965'),
            solColor: [186, 230, 253], solAlphaBase: 0.24, solFade: false,
            anodeLabel: 'Pt (+)', cathodeLabel: 'Pt (−)',
            anodeType: 'graphite', cathodeType: 'graphite', plateType: '',
            anodeDissolves: false, cathodePlates: false, plateName: '',
            A: 0, nPlate: 1,
            anodeGas: { sym: 'O₂', nE: 4, bFill: 'rgba(224,242,254,0.92)', bStroke: '#0284c7', plume: 'rgba(56,189,248,0.16)', textCol: '#0369a1' },
            cathodeGas: { sym: 'H₂', nE: 2, bFill: 'rgba(255,255,255,0.96)', bStroke: '#64748b', plume: 'rgba(148,163,184,0.22)', textCol: '#475569' },
            membrane: false, gasTubes: true,
            cation: { sym: 'H⁺', color: '#e11d48' },
            anion: { sym: 'SO₄²⁻', color: '#64748b' },
            eqAnode: __t('s.ec6542eb'),
            eqCathode: __t('s.f7582738'),
            eqOverall: __t('s.22c05834')
          },
          nacl_aq: {
            kind: 'electrolysis',
            label: __t('s.0df6dde4'),
            solColor: [203, 213, 225], solAlphaBase: 0.26, solFade: false,
            anodeLabel: 'C (+)', cathodeLabel: 'Fe (−)',
            anodeType: 'graphite', cathodeType: 'metal', plateType: '',
            anodeDissolves: false, cathodePlates: false, plateName: '',
            A: 0, nPlate: 1,
            anodeGas: { sym: 'Cl₂', nE: 2, bFill: 'rgba(217,249,157,0.90)', bStroke: '#65a30d', plume: 'rgba(163,230,53,0.24)', textCol: '#4d7c0f' },
            cathodeGas: { sym: 'H₂', nE: 2, bFill: 'rgba(255,255,255,0.96)', bStroke: '#64748b', plume: 'rgba(148,163,184,0.20)', textCol: '#475569' },
            membrane: true, gasTubes: false,
            cation: { sym: 'Na⁺', color: '#d97706' },
            anion: { sym: 'Cl⁻', color: '#16a34a' },
            eqAnode: __t('s.3fdc8685'),
            eqCathode: __t('s.007b9cad'),
            eqOverall: __t('s.ae47527e')
          },
          agno3_ag: {
            kind: 'electrolysis',
            label: __t('s.621777c9'),
            solColor: [226, 232, 240], solAlphaBase: 0.30, solFade: false,
            anodeLabel: 'Ag (+)', cathodeLabel: __t('s.2576944d'),
            anodeType: 'ag', cathodeType: 'metal', plateType: 'ag',
            anodeDissolves: true, cathodePlates: true, plateName: 'Ag',
            A: 107.87, nPlate: 1,
            anodeGas: null, cathodeGas: null,
            membrane: false, gasTubes: false,
            cation: { sym: 'Ag⁺', color: '#475569' },
            anion: { sym: 'NO₃⁻', color: '#7c3aed' },
            eqAnode: __t('s.85fcc801'),
            eqCathode: __t('s.f94e9eaf'),
            eqOverall: __t('s.4f406167')
          },
          galvani_daniell: {
            kind: 'galvanic',
            label: 'Pin Galvani: Zn – Cu (Daniell, 1,10 V)',
            emf: 1.10,
            leftSol: { name: 'ZnSO₄ 1M', color: [226, 232, 240], alpha: 0.34, ion: 'Zn²⁺', ionCol: '#475569' },
            rightSol: { name: 'CuSO₄ 1M', color: [14, 165, 233], alpha: 0.42, ion: 'Cu²⁺', ionCol: '#0284c7' },
            leftEl: { label: 'Zn (−)', type: 'zn', dissolves: true },
            rightEl: { label: 'Cu (+)', type: 'cu', plates: true, plateType: 'cu', plateName: 'Cu' },
            bridge: { cat: 'K⁺', an: 'Cl⁻', salt: __t('s.7d915b1c') },
            eqAnode: __t('s.d7a9ce42'),
            eqCathode: __t('s.ec9dc6a9'),
            eqOverall: 'Zn + Cu²⁺ → Zn²⁺ + Cu↓. E°ₚᵢₙ = +0,34 − (−0,76) = +1,10 V.'
          },
          galvani_cu_ag: {
            kind: 'galvanic',
            label: 'Pin Galvani: Cu – Ag (0,46 V)',
            emf: 0.46,
            leftSol: { name: 'CuSO₄ 1M', color: [14, 165, 233], alpha: 0.38, ion: 'Cu²⁺', ionCol: '#0284c7' },
            rightSol: { name: 'AgNO₃ 1M', color: [226, 232, 240], alpha: 0.32, ion: 'Ag⁺', ionCol: '#475569' },
            leftEl: { label: 'Cu (−)', type: 'cu', dissolves: true },
            rightEl: { label: 'Ag (+)', type: 'ag', plates: true, plateType: 'ag', plateName: 'Ag' },
            bridge: { cat: 'K⁺', an: 'NO₃⁻', salt: __t('s.1037a0c0') },
            eqAnode: __t('s.216bd362'),
            eqCathode: __t('s.cb98df97'),
            eqOverall: 'Cu + 2Ag⁺ → Cu²⁺ + 2Ag↓. E°ₚᵢₙ = +0,80 − (+0,34) = +0,46 V.'
          }
        };

        const st = {
          mode: 'nacl_aq',
          I: 1.8,
          timeScale: 15,
          switchOn: true,
          showElectrons: true,
          showIonsEq: true,
          simTime: 0,
          ePhase: 0,
          bubblesA: [],
          bubblesC: [],
          plumesA: [],
          plumesC: [],
          ripples: [],
          ions: [],
          bridgeIons: []
        };

        function seedIons() {
          st.ions = [];
          for (let i = 0; i < 7; i++) {
            st.ions.push({ kind: 'cat', u: 0.14 + Math.random() * 0.70, v: 0.22 + Math.random() * 0.64, speed: 0.08 + Math.random() * 0.05 });
            st.ions.push({ kind: 'an', u: 0.16 + Math.random() * 0.70, v: 0.22 + Math.random() * 0.64, speed: 0.08 + Math.random() * 0.05 });
          }
          st.bridgeIons = [];
          for (let i = 0; i < 4; i++) {
            st.bridgeIons.push({ kind: 'cat', t: i / 4 });
            st.bridgeIons.push({ kind: 'an', t: (i + 0.5) / 4 });
          }
        }
        seedIons();

        api.addSelect({
          label: __t('s.aef3abf4'),
          options: Object.entries(PRESETS).map(([value, p]) => ({ value, label: p.label })),
          value: st.mode,
          onChange: v => {
            st.mode = v;
            resetAll();
          }
        });
        api.addSlider({
          label: __t('s.6102a9c6'),
          min: 0.2, max: 5.0, step: 0.1, value: st.I, unit: 'A', decimals: 1,
          onChange: v => { st.I = v; syncReadouts(); }
        });
        api.addSlider({
          label: __t('s.24c3f2c1'),
          min: 1, max: 60, step: 1, value: st.timeScale, unit: '×', decimals: 0,
          onChange: v => { st.timeScale = v; }
        });
        api.addToggle({
          label: __t('s.d4f0e5f1'),
          checked: st.switchOn,
          onChange: v => { st.switchOn = v; syncReadouts(); }
        });
        api.addToggle({
          label: __t('s.f596e64f'),
          checked: st.showElectrons,
          onChange: v => { st.showElectrons = v; }
        });
        api.addToggle({
          label: __t('s.a7c0583f'),
          checked: st.showIonsEq,
          onChange: v => { st.showIonsEq = v; }
        });
        api.addButtons([
          { label: __t('s.4b283e59'), primary: true, onClick: () => resetAll() }
        ]);

        api.addReadout('q', __t('s.a78870bd'), '0 C');
        api.addReadout('ne', __t('s.2f8388d9'), '0 mol');
        api.addReadout('mass', __t('s.3b5af639'), '—');
        api.addReadout('gas', __t('s.4babbb26'), '—');

        function calcValues() {
          const p = PRESETS[st.mode];
          const isGalv = p.kind === 'galvanic';
          const effI = isGalv ? (p.emf * 0.9) : st.I;
          const q = effI * st.simTime;
          const ne = q / F_CONST;
          const m = (!isGalv && p.cathodePlates) ? (p.A * q) / (p.nPlate * F_CONST) : 0;
          const vA = (!isGalv && p.anodeGas) ? (ne / p.anodeGas.nE) * VM_DKC : 0;
          const vC = (!isGalv && p.cathodeGas) ? (ne / p.cathodeGas.nE) * VM_DKC : 0;
          const progGalv = isGalv ? clamp(st.simTime / 1800, 0, 1) : 0;
          return { p, isGalv, effI, q, ne, m, vA, vC, progGalv };
        }

        function formatGas(val, sym) {
          if (val < 0.0001) return `0 mL${sym ? ' ' + sym : ''}`;
          if (val < 1.0) return `${fmt(val * 1000, 1)} mL${sym ? ' ' + sym : ''}`;
          return `${fmt(val, 3)} L${sym ? ' ' + sym : ''}`;
        }

        function syncReadouts() {
          const { p, isGalv, q, ne, m, vA, vC } = calcValues();
          if (isGalv) {
            api.setReadout('q', `E°ₚᵢₙ = ${fmt(p.emf, 2)} V`, '#059669');
            api.setReadout('ne', `${fmt(ne, 5)} mol`);
            api.setReadout('mass', __t('s.01ec25f2', p.leftEl.label.split(' ')[0], p.rightEl.plateName));
            api.setReadout('gas', __t('s.4085785d'));
          } else {
            api.setReadout('q', `${fmt(q, 1)} C (${fmt(st.simTime, 0)} s)`);
            api.setReadout('ne', `${fmt(ne, 5)} mol`);
            api.setReadout('mass', p.cathodePlates ? `${fmt(m, 3)} g ${p.plateName}` : __t('s.b7ac076c'), p.plateName === 'Cu' ? '#ea580c' : undefined);
            if (p.anodeGas && p.cathodeGas) {
              api.setReadout('gas', `${formatGas(vC, p.cathodeGas.sym)} · ${formatGas(vA, p.anodeGas.sym)}`, '#0284c7');
            } else if (p.anodeGas) {
              api.setReadout('gas', formatGas(vA, p.anodeGas.sym), '#0284c7');
            } else {
              api.setReadout('gas', __t('s.4085785d'));
            }
          }
          if (!st.switchOn) {
            api.setStatus(__t('s.45d2f079'));
          } else {
            api.setStatus(`<strong>${p.label}</strong> · ${p.eqOverall}`);
          }
        }

        function resetAll() {
          st.simTime = 0;
          st.ePhase = 0;
          st.bubblesA = [];
          st.bubblesC = [];
          st.plumesA = [];
          st.plumesC = [];
          st.ripples = [];
          seedIons();
          syncReadouts();
        }

        function drawElectrode(ctx, x, top, wEl, hEl, type, light) {
          ctx.save();
          const g = ctx.createLinearGradient(x - wEl / 2, 0, x + wEl / 2, 0);
          if (type === 'cu') {
            g.addColorStop(0, '#9a3412'); g.addColorStop(0.35, '#fb923c'); g.addColorStop(0.7, '#ea580c'); g.addColorStop(1, '#7c2d12');
          } else if (type === 'ag') {
            g.addColorStop(0, '#94a3b8'); g.addColorStop(0.35, '#f8fafc'); g.addColorStop(0.7, '#cbd5e1'); g.addColorStop(1, '#64748b');
          } else if (type === 'zn') {
            g.addColorStop(0, '#64748b'); g.addColorStop(0.4, '#e2e8f0'); g.addColorStop(0.75, '#94a3b8'); g.addColorStop(1, '#475569');
          } else if (type === 'graphite') {
            g.addColorStop(0, '#1e293b'); g.addColorStop(0.4, '#475569'); g.addColorStop(0.75, '#334155'); g.addColorStop(1, '#0f172a');
          } else {
            g.addColorStop(0, '#475569'); g.addColorStop(0.4, '#cbd5e1'); g.addColorStop(1, '#334155');
          }
          ctx.fillStyle = g;
          drawRoundRect(ctx, x - wEl / 2, top, wEl, hEl, 3.5);
          ctx.fill();
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.45)' : 'rgba(226,232,240,0.45)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Subtle brass clip clamp at top
          drawRoundRect(ctx, x - wEl * 0.42, top - 7, wEl * 0.84, 9, 2);
          ctx.fillStyle = '#d97706';
          ctx.fill();
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        function drawPrettyBeaker(ctx, x, y, w, h, liqFrac, rgb, alpha, light, gradTicks) {
          const r = 14;
          const liqTop = y + h * (1 - liqFrac);
          ctx.save();
          // Ground bench shadow
          ctx.fillStyle = light ? 'rgba(15,23,42,0.10)' : 'rgba(0,0,0,0.42)';
          ctx.beginPath();
          ctx.ellipse(x + w / 2, y + h + 5, w * 0.48, 7, 0, 0, Math.PI * 2);
          ctx.fill();

          // Liquid body clipped to rounded beaker interior
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x + 2, y + 8);
          ctx.lineTo(x + 2, y + h - r);
          ctx.quadraticCurveTo(x + 2, y + h - 2, x + r, y + h - 2);
          ctx.lineTo(x + w - r, y + h - 2);
          ctx.quadraticCurveTo(x + w - 2, y + h - 2, x + w - 2, y + h - r);
          ctx.lineTo(x + w - 2, y + 8);
          ctx.closePath();
          ctx.clip();

          const lg = ctx.createLinearGradient(x, liqTop, x, y + h);
          lg.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.72).toFixed(3)})`);
          lg.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(0.85, alpha * 1.35).toFixed(3)})`);
          ctx.fillStyle = lg;
          ctx.fillRect(x, liqTop, w, y + h - liqTop);

          // Meniscus highlight
          ctx.fillStyle = `rgba(255,255,255,${light ? 0.45 : 0.22})`;
          ctx.beginPath();
          ctx.ellipse(x + w / 2, liqTop + 1, w / 2 - 2, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(0.9, alpha + 0.25).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x + 2, liqTop);
          ctx.quadraticCurveTo(x + w / 2, liqTop + 5, x + w - 2, liqTop);
          ctx.stroke();

          // Vertical glass caustic highlight
          const sg = ctx.createLinearGradient(x + 10, 0, x + 28, 0);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, light ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.12)');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sg;
          ctx.fillRect(x + 8, y + 6, 22, h - 14);
          ctx.restore();

          // Glass outline & flared rim
          ctx.strokeStyle = light ? '#475569' : '#94a3b8';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(x - 6, y);
          ctx.quadraticCurveTo(x, y + 3, x, y + 10);
          ctx.lineTo(x, y + h - r);
          ctx.quadraticCurveTo(x, y + h, x + r, y + h);
          ctx.lineTo(x + w - r, y + h);
          ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
          ctx.lineTo(x + w, y + 10);
          ctx.quadraticCurveTo(x + w, y + 3, x + w + 6, y);
          ctx.stroke();

          // Graduation ticks
          if (gradTicks) {
            ctx.strokeStyle = light ? 'rgba(71,85,105,0.38)' : 'rgba(203,213,225,0.35)';
            ctx.fillStyle = light ? 'rgba(71,85,105,0.58)' : 'rgba(203,213,225,0.58)';
            ctx.lineWidth = 1;
            ctx.font = '600 8.5px system-ui, sans-serif';
            ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            for (let i = 1; i <= 3; i++) {
              const ty = y + h - (h * 0.21 * i) - 10;
              ctx.beginPath(); ctx.moveTo(x + 5, ty); ctx.lineTo(x + 15, ty); ctx.stroke();
              ctx.fillText(`${i * 100}`, x + 18, ty);
            }
          }
          ctx.restore();
          return liqTop;
        }

        function spawnBubble(arr, side, gas) {
          if (arr.length > 48) return;
          arr.push({
            dx: (Math.random() - 0.5) * 24,
            y: 0.15 + Math.random() * 0.72,
            r: 1.8 + Math.random() * 2.9,
            vy: 0.34 + Math.random() * 0.24,
            wob: Math.random() * Math.PI * 2,
            side, gas
          });
        }

        function spawnPlume(arr, side, gas) {
          if (arr.length > 18) return;
          arr.push({
            dx: (Math.random() - 0.5) * 26,
            y: 0, // rises upward in px above meniscus
            r: 6 + Math.random() * 7,
            vy: 28 + Math.random() * 18,
            life: 1.0,
            wob: Math.random() * Math.PI * 2,
            side, gas
          });
        }

        function drawElectronDot(ctx, x, y) {
          ctx.save();
          ctx.fillStyle = '#0ea5e9';
          ctx.shadowColor = 'rgba(14,165,233,0.65)';
          ctx.shadowBlur = 5;
          ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 6.5px system-ui, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('−', x, y + 0.3);
          ctx.restore();
        }

        function samplePolyline(pts, t) {
          let total = 0;
          const lens = [];
          for (let i = 0; i < pts.length - 1; i++) {
            const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
            lens.push(d); total += d;
          }
          let rem = (((t % 1) + 1) % 1) * total;
          for (let i = 0; i < lens.length; i++) {
            if (rem <= lens[i] || i === lens.length - 1) {
              const f = lens[i] > 0 ? rem / lens[i] : 0;
              return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
            }
            rem -= lens[i];
          }
          return pts[0];
        }

        syncReadouts();

        return {
          reset() { resetAll(); },
          update(dt) {
            if (!st.switchOn || dt <= 0) return;
            const dts = Math.min(dt, 0.08);
            const { p, isGalv, effI } = calcValues();
            st.simTime += dts * st.timeScale;
            st.ePhase += dts * (0.48 + effI * 0.36);

            if (isGalv) {
              // Salt bridge ions migrate
              for (const bi of st.bridgeIons) {
                bi.t = (bi.t + dts * (0.20 + p.emf * 0.14)) % 1;
              }
            } else {
              // Electrolyte ions drift
              const drift = 0.45 + effI * 0.32;
              for (const ion of st.ions) {
                if (ion.kind === 'cat') {
                  ion.u += ion.speed * drift * dts;
                  if (ion.u > 0.80) { ion.u = 0.16 + Math.random() * 0.10; ion.v = 0.22 + Math.random() * 0.64; }
                } else {
                  ion.u -= ion.speed * drift * dts;
                  if (ion.u < 0.20) { ion.u = 0.74 + Math.random() * 0.10; ion.v = 0.22 + Math.random() * 0.64; }
                }
              }

              // Gas bubbles inside solution
              if (p.anodeGas) {
                const rateA = (effI / p.anodeGas.nE) * 5.2;
                if (Math.random() < rateA * dts) spawnBubble(st.bubblesA, 'A', p.anodeGas);
                if (!p.gasTubes && Math.random() < 2.2 * dts) spawnPlume(st.plumesA, 'A', p.anodeGas);
              }
              if (p.cathodeGas) {
                const rateC = (effI / p.cathodeGas.nE) * 5.2;
                if (Math.random() < rateC * dts) spawnBubble(st.bubblesC, 'C', p.cathodeGas);
                if (!p.gasTubes && Math.random() < 2.2 * dts) spawnPlume(st.plumesC, 'C', p.cathodeGas);
              }

              // Advance bubbles & create surface ripples on burst
              for (const arr of [st.bubblesA, st.bubblesC]) {
                for (let i = arr.length - 1; i >= 0; i--) {
                  const b = arr[i];
                  b.y -= b.vy * dts;
                  b.wob += dts * 6.5;
                  if (b.y < 0.02) {
                    if (st.ripples.length < 18) st.ripples.push({ side: b.side, dx: b.dx, life: 1.0, gas: b.gas });
                    arr.splice(i, 1);
                  }
                }
              }
              // Advance escaping gas plumes above liquid
              for (const arr of [st.plumesA, st.plumesC]) {
                for (let i = arr.length - 1; i >= 0; i--) {
                  const pl = arr[i];
                  pl.y += pl.vy * dts;
                  pl.r += dts * 11;
                  pl.wob += dts * 3.5;
                  pl.life -= dts * 0.62;
                  if (pl.life <= 0) arr.splice(i, 1);
                }
              }
              // Advance surface ripples
              for (let i = st.ripples.length - 1; i >= 0; i--) {
                st.ripples[i].life -= dts * 2.2;
                if (st.ripples[i].life <= 0) st.ripples.splice(i, 1);
              }
            }

            syncReadouts();
          },
          draw(ctx, w, h) {
            const col = C();
            const light = col.light;
            const { p, isGalv, q, ne, m, vA, vC, progGalv } = calcValues();

            ctx.fillStyle = col.bg;
            ctx.fillRect(0, 0, w, h);

            const wide = w >= 720;
            const pad = 18;
            const eqW = wide ? Math.min(315, Math.max(255, w * 0.34)) : (w - pad * 2);
            const labW = wide ? (w - eqW - pad * 3) : (w - pad * 2);
            const labH = wide ? (h - pad * 2) : Math.max(300, h * 0.60);
            const labX = pad, labY = pad;
            const labCx = labX + labW / 2;

            drawGrid(ctx, labX, labY, labW, labH, 40);

            // Lab bench line
            const benchY = labY + labH - 36;
            ctx.save();
            ctx.fillStyle = light ? 'rgba(226,232,240,0.55)' : 'rgba(30,41,59,0.55)';
            ctx.fillRect(labX + 10, benchY, labW - 20, 12);
            ctx.strokeStyle = col.border;
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(labX + 10, benchY); ctx.lineTo(labX + labW - 10, benchY); ctx.stroke();
            ctx.restore();

            if (!isGalv) {
              // ============ ELECTROLYTIC CELL ============
              const psW = Math.min(196, labW * 0.44);
              const psH = 56;
              const psX = labCx - psW / 2;
              const psY = labY + 22;

              const bW = Math.min(350, Math.max(230, labW * 0.72));
              const bH = Math.min(220, Math.max(150, benchY - (psY + psH + 86)));
              const bX = labCx - bW / 2;
              const bY = benchY - bH - 2;
              const liqFrac = 0.72;

              const elGap = bW * 0.56;
              const anX = labCx - elGap / 2;
              const caX = labCx + elGap / 2;
              const elTop = bY - 14;
              const elBot = bY + bH - 28;
              const elH = elBot - elTop;
              const baseElW = 20;

              const plateRatio = p.cathodePlates ? clamp(m / 0.85, 0, 1) : 0;
              const plateThick = plateRatio * 12;
              const dissolveThick = p.anodeDissolves ? clamp(m / 0.85, 0, 1) * 7 : 0;

              // Wires
              const termPosX = psX + 28;
              const termNegX = psX + psW - 28;
              const termY = psY + psH;
              const wireY = psY + psH + 26;
              const swX1 = termNegX + (caX - termNegX) * 0.25;
              const swX2 = swX1 + 26;
              const amX = (termPosX + anX) / 2;

              ctx.save();
              ctx.lineCap = 'round'; ctx.lineJoin = 'round';
              // Red + wire
              ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.2;
              ctx.beginPath(); ctx.moveTo(termPosX, termY); ctx.lineTo(termPosX, wireY); ctx.lineTo(anX, wireY); ctx.lineTo(anX, elTop - 7); ctx.stroke();
              // Blue - wire + switch
              ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3.2;
              ctx.beginPath(); ctx.moveTo(termNegX, termY); ctx.lineTo(termNegX, wireY); ctx.lineTo(swX1, wireY); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(swX2, wireY); ctx.lineTo(caX, wireY); ctx.lineTo(caX, elTop - 7); ctx.stroke();

              // Switch K
              ctx.strokeStyle = st.switchOn ? '#059669' : '#e11d48'; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(swX1, wireY);
              ctx.lineTo(st.switchOn ? swX2 : swX2 - 4, st.switchOn ? wireY : wireY - 15);
              ctx.stroke();
              ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
              ctx.beginPath(); ctx.arc(swX1, wireY, 3.2, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(swX2, wireY, 3.2, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, 'K', (swX1 + swX2) / 2, wireY - 16, st.switchOn ? '#059669' : '#e11d48', false, 'center');

              // Ammeter A
              ctx.beginPath(); ctx.arc(amX, wireY, 15, 0, Math.PI * 2);
              ctx.fillStyle = light ? '#ffffff' : '#0f172a'; ctx.fill();
              ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.2; ctx.stroke();
              drawLabel(ctx, 'A', amX, wireY, col.cyan, false, 'center');
              drawLabel(ctx, `${fmt(st.switchOn ? st.I : 0, 1)} A`, amX, wireY - 22, col.text, false, 'center');

              // Animated e- flow
              if (st.switchOn && st.showElectrons) {
                const lPts = [[anX, elTop - 7], [anX, wireY], [termPosX, wireY], [termPosX, termY]];
                const rPts = [[termNegX, termY], [termNegX, wireY], [caX, wireY], [caX, elTop - 7]];
                for (let i = 0; i < 4; i++) {
                  const t = (st.ePhase * 0.42 + i / 4) % 1;
                  const pL = samplePolyline(lPts, t);
                  const pR = samplePolyline(rPts, t);
                  drawElectronDot(ctx, pL[0], pL[1]);
                  drawElectronDot(ctx, pR[0], pR[1]);
                }
                const midIL = (termPosX + anX) / 2;
                const midER = (termNegX + caX) / 2;
                drawLabel(ctx, 'I', midIL - 8, wireY + 21, '#dc2626', false, 'center');
                if (window.DrawKit) {
                  DrawKit.arrow(ctx, midIL - 1, wireY + 21, midIL + 13, wireY + 21, { color: '#dc2626', lineWidth: 1.5, headSize: 5 });
                  DrawKit.subText(ctx, ['e', { sup: '−' }], midER - 8, wireY + 21, { color: '#0284c7', size: 11, align: 'center' });
                  DrawKit.arrow(ctx, midER + 2, wireY + 21, midER + 16, wireY + 21, { color: '#0284c7', lineWidth: 1.5, headSize: 5 });
                } else {
                  drawLabel(ctx, 'e⁻', midER - 8, wireY + 21, '#0284c7', false, 'center');
                }
              }
              ctx.restore();

              // Power supply box (DC)
              ctx.save();
              const psGrad = ctx.createLinearGradient(psX, psY, psX, psY + psH);
              psGrad.addColorStop(0, light ? '#ffffff' : '#334155');
              psGrad.addColorStop(1, light ? '#e2e8f0' : '#0f172a');
              drawRoundRect(ctx, psX, psY, psW, psH, 10);
              ctx.fillStyle = psGrad; ctx.fill();
              ctx.strokeStyle = col.border; ctx.lineWidth = 2; ctx.stroke();

              // Digital screen
              drawRoundRect(ctx, psX + 46, psY + 26, psW - 92, 22, 5);
              ctx.fillStyle = '#0f172a'; ctx.fill();
              ctx.fillStyle = st.switchOn ? '#34d399' : '#f43f5e';
              ctx.font = '700 11px monospace';
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(st.switchOn ? `${fmt(st.I, 1)} A · DC` : 'OPEN', psX + psW / 2, psY + 37);

              ctx.fillStyle = col.dim;
              ctx.font = '800 9.5px system-ui, sans-serif';
              ctx.fillText(__t('s.db9325c4'), psX + psW / 2, psY + 14);
              ctx.font = '800 13px system-ui, sans-serif';
              ctx.fillStyle = '#dc2626'; ctx.fillText('+', termPosX, psY + 38);
              ctx.fillStyle = '#0284c7'; ctx.fillText('−', termNegX, psY + 38);
              ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(termPosX, termY, 5, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.arc(termNegX, termY, 5, 0, Math.PI * 2); ctx.fill();
              ctx.restore();

              // Pretty beaker
              let solAlpha = p.solAlphaBase;
              if (p.solFade) solAlpha = Math.max(0.06, p.solAlphaBase * (1 - clamp(m / 1.2, 0, 0.85)));
              const liqTop = drawPrettyBeaker(ctx, bX, bY, bW, bH, liqFrac, p.solColor, solAlpha, light, true);
              const liqH = bY + bH - liqTop;

              // Membrane (NaCl)
              if (p.membrane) {
                ctx.save();
                ctx.strokeStyle = light ? '#64748b' : '#cbd5e1';
                ctx.lineWidth = 3;
                ctx.setLineDash([5, 4]);
                ctx.beginPath(); ctx.moveTo(labCx, liqTop + 2); ctx.lineTo(labCx, bY + bH - 4); ctx.stroke();
                ctx.setLineDash([]);
                drawLabel(ctx, __t('s.db435014'), labCx, benchY + 20, col.dim, false, 'center');
                ctx.restore();
              }

              // Inverted gas collection tubes (H2O electrolysis)
              if (p.gasTubes) {
                const tW = 40, tH = liqH * 0.68;
                const drawTube = (cx, gasVol, maxVol, sym, tint) => {
                  const tx = cx - tW / 2, ty = liqTop - 24;
                  ctx.save();
                  const gFrac = clamp(gasVol / Math.max(maxVol, 0.001), 0.06, 0.88);
                  ctx.fillStyle = tint;
                  ctx.fillRect(tx + 2, ty + 2, tW - 4, tH * gFrac);
                  ctx.strokeStyle = light ? '#475569' : '#94a3b8'; ctx.lineWidth = 1.8;
                  ctx.beginPath();
                  ctx.moveTo(tx, ty + tH); ctx.lineTo(tx, ty + 12);
                  ctx.arc(cx, ty + 12, tW / 2, Math.PI, 0);
                  ctx.lineTo(tx + tW, ty + tH);
                  ctx.stroke();
                  ctx.fillStyle = col.text;
                  ctx.font = '700 10px system-ui, sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillText(sym, cx, ty - 6);
                  ctx.restore();
                };
                const maxScale = Math.max(0.05, vC * 1.15);
                drawTube(anX, vA, maxScale, 'O₂ (1V)', 'rgba(186,230,253,0.62)');
                drawTube(caX, vC, maxScale, 'H₂ (2V)', 'rgba(241,245,249,0.82)');
              }

              // Electrodes
              const anW = Math.max(9, baseElW - dissolveThick);
              drawElectrode(ctx, anX, elTop, anW, elH, p.anodeType, light);
              drawElectrode(ctx, caX, elTop, baseElW, elH, p.cathodeType, light);

              // Plating layer on cathode
              if (plateThick > 0.3) {
                const plTop = liqTop + 3;
                const plH = elBot - plTop;
                ctx.save();
                ctx.fillStyle = p.plateType === 'cu' ? '#ea580c' : '#e2e8f0';
                drawRoundRect(ctx, caX - baseElW / 2 - plateThick / 2, plTop, baseElW + plateThick, plH + 1, 4);
                ctx.fill();
                ctx.strokeStyle = p.plateType === 'cu' ? '#9a3412' : '#94a3b8';
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.restore();
              }

              drawLabel(ctx, p.anodeLabel, anX, bY - 30, '#dc2626', false, 'center');
              drawLabel(ctx, 'Anode', anX, benchY + 20, '#dc2626', false, 'center');
              drawLabel(ctx, p.cathodeLabel, caX, bY - 30, '#0284c7', false, 'center');
              drawLabel(ctx, 'Cathode', caX, benchY + 20, '#0284c7', false, 'center');

              // Ions drifting
              if (st.showIonsEq) {
                ctx.save();
                for (const ion of st.ions) {
                  const ix = bX + ion.u * bW;
                  const iy = liqTop + ion.v * liqH;
                  const meta = ion.kind === 'cat' ? p.cation : p.anion;
                  ctx.beginPath(); ctx.arc(ix, iy, 11, 0, Math.PI * 2);
                  ctx.fillStyle = light ? 'rgba(255,255,255,0.90)' : 'rgba(15,23,42,0.90)'; ctx.fill();
                  ctx.strokeStyle = meta.color; ctx.lineWidth = 1.5; ctx.stroke();
                  ctx.fillStyle = meta.color;
                  ctx.font = '700 8.5px system-ui, sans-serif';
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                  ctx.fillText(meta.sym, ix, iy + 0.4);
                }
                ctx.restore();
              }

              // Gas bubbles inside solution
              ctx.save();
              for (const arr of [st.bubblesA, st.bubblesC]) {
                for (const b of arr) {
                  const baseX = b.side === 'A' ? anX : caX;
                  const bx = baseX + b.dx + Math.sin(b.wob) * 2.5;
                  const by = liqTop + b.y * liqH;
                  ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2);
                  ctx.fillStyle = b.gas.bFill; ctx.fill();
                  ctx.strokeStyle = b.gas.bStroke; ctx.lineWidth = 0.9; ctx.stroke();
                }
              }
              // Surface ripples
              for (const rp of st.ripples) {
                const baseX = rp.side === 'A' ? anX : caX;
                const rad = (1 - rp.life) * 14 + 3;
                ctx.strokeStyle = rp.gas.bStroke;
                ctx.globalAlpha = rp.life * 0.55;
                ctx.lineWidth = 1.1;
                ctx.beginPath(); ctx.ellipse(baseX + rp.dx, liqTop + 1, rad, rad * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
              }
              ctx.globalAlpha = 1;

              // Escaping gas plumes rising above the liquid surface!
              for (const arr of [st.plumesA, st.plumesC]) {
                for (const pl of arr) {
                  const baseX = pl.side === 'A' ? anX : caX;
                  const px = baseX + pl.dx + Math.sin(pl.wob) * 6;
                  const py = liqTop - 6 - pl.y;
                  ctx.globalAlpha = Math.max(0, pl.life);
                  ctx.fillStyle = pl.gas.plume;
                  ctx.beginPath(); ctx.arc(px, py, pl.r, 0, Math.PI * 2); ctx.fill();
                }
              }
              ctx.globalAlpha = 1;
              if (st.switchOn && p.anodeGas && !p.gasTubes) {
                drawLabel(ctx, `${p.anodeGas.sym}`, anX - 5, liqTop - 30, p.anodeGas.textCol, false, 'center');
                if (window.DrawKit) DrawKit.arrow(ctx, anX + 9, liqTop - 24, anX + 9, liqTop - 36, { color: p.anodeGas.textCol, lineWidth: 1.5, headSize: 5 });
              }
              if (st.switchOn && p.cathodeGas && !p.gasTubes) {
                drawLabel(ctx, `${p.cathodeGas.sym}`, caX - 5, liqTop - 30, p.cathodeGas.textCol, false, 'center');
                if (window.DrawKit) DrawKit.arrow(ctx, caX + 9, liqTop - 24, caX + 9, liqTop - 36, { color: p.cathodeGas.textCol, lineWidth: 1.5, headSize: 5 });
              }
              ctx.restore();
            } else {
              // ============ GALVANIC CELL (PIN ĐIỆN HÓA) ============
              const bkW = Math.min(165, Math.max(115, labW * 0.31));
              const bkH = Math.min(200, Math.max(145, benchY - (labY + 135)));
              const gap = Math.min(72, Math.max(36, labW * 0.11));
              const bLX = labCx - gap / 2 - bkW;
              const bRX = labCx + gap / 2;
              const bY = benchY - bkH - 2;
              const liqFrac = 0.72;

              const elLX = bLX + bkW * 0.36;
              const elRX = bRX + bkW * 0.64;
              const elTop = bY - 14;
              const elBot = bY + bkH - 26;
              const elH = elBot - elTop;

              // External wire arch with Voltmeter & glowing Bulb
              const wireY = labY + 52;
              const bulbX = labCx;
              const bulbY = wireY;

              ctx.save();
              ctx.lineCap = 'round'; ctx.lineJoin = 'round';
              // Left wire (Anode - -> bulb)
              ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3.2;
              ctx.beginPath(); ctx.moveTo(elLX, elTop - 7); ctx.lineTo(elLX, wireY); ctx.lineTo(bulbX - 24, wireY); ctx.stroke();
              // Right wire (bulb -> Cathode +)
              ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.2;
              ctx.beginPath(); ctx.moveTo(bulbX + 24, wireY); ctx.lineTo(elRX, wireY); ctx.lineTo(elRX, elTop - 7); ctx.stroke();

              // Light bulb (glows proportional to emf when switch closed)
              if (st.switchOn) {
                const glowR = 26 + p.emf * 16;
                const gg = ctx.createRadialGradient(bulbX, bulbY, 4, bulbX, bulbY, glowR);
                gg.addColorStop(0, `rgba(250,204,21,${0.55 + p.emf * 0.25})`);
                gg.addColorStop(1, 'rgba(250,204,21,0)');
                ctx.fillStyle = gg;
                ctx.beginPath(); ctx.arc(bulbX, bulbY, glowR, 0, Math.PI * 2); ctx.fill();
              }
              ctx.beginPath(); ctx.arc(bulbX, bulbY, 20, 0, Math.PI * 2);
              ctx.fillStyle = st.switchOn ? '#fef08a' : (light ? '#f1f5f9' : '#1e293b');
              ctx.fill();
              ctx.strokeStyle = st.switchOn ? '#eab308' : col.border; ctx.lineWidth = 2.2; ctx.stroke();
              ctx.fillStyle = st.switchOn ? '#854d0e' : col.dim;
              ctx.font = '800 10px system-ui, sans-serif';
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText('V', bulbX, bulbY - 5);
              ctx.font = '700 9px system-ui, sans-serif';
              ctx.fillText(st.switchOn ? `${fmt(p.emf, 2)}V` : '0V', bulbX, bulbY + 7);

              // Animated e- flow (from Anode - on LEFT to Cathode + on RIGHT!)
              if (st.switchOn && st.showElectrons) {
                const lPts = [[elLX, elTop - 7], [elLX, wireY], [bulbX - 20, wireY]];
                const rPts = [[bulbX + 20, wireY], [elRX, wireY], [elRX, elTop - 7]];
                for (let i = 0; i < 3; i++) {
                  const t = (st.ePhase * 0.45 + i / 3) % 1;
                  const p1 = samplePolyline(lPts, t);
                  const p2 = samplePolyline(rPts, t);
                  drawElectronDot(ctx, p1[0], p1[1]);
                  drawElectronDot(ctx, p2[0], p2[1]);
                }
                const midEL = (elLX + bulbX - 20) / 2;
                const midIR = (bulbX + 20 + elRX) / 2;
                if (window.DrawKit) {
                  DrawKit.subText(ctx, ['e', { sup: '−' }], midEL - 8, wireY - 16, { color: '#0284c7', size: 11, align: 'center' });
                  DrawKit.arrow(ctx, midEL + 2, wireY - 16, midEL + 16, wireY - 16, { color: '#0284c7', lineWidth: 1.5, headSize: 5 });
                  DrawKit.arrow(ctx, midIR + 1, wireY - 16, midIR - 13, wireY - 16, { color: '#dc2626', lineWidth: 1.5, headSize: 5 });
                } else {
                  drawLabel(ctx, 'e⁻', midEL - 8, wireY - 16, '#0284c7', false, 'center');
                }
                drawLabel(ctx, 'I', midIR + 8, wireY - 16, '#dc2626', false, 'center');
              }
              ctx.restore();

              // Salt bridge (U-shaped inverted glass tube)
              const brL = bLX + bkW * 0.74;
              const brR = bRX + bkW * 0.26;
              const brTopY = bY - 16;
              const brDipY = bY + bkH * 0.56;
              const brThick = 16;
              ctx.save();
              ctx.lineCap = 'round'; ctx.lineJoin = 'round';
              ctx.strokeStyle = light ? '#475569' : '#94a3b8';
              ctx.lineWidth = brThick + 4;
              ctx.beginPath(); ctx.moveTo(brL, brDipY); ctx.lineTo(brL, brTopY); ctx.lineTo(brR, brTopY); ctx.lineTo(brR, brDipY); ctx.stroke();
              ctx.strokeStyle = light ? '#f8fafc' : '#334155';
              ctx.lineWidth = brThick;
              ctx.beginPath(); ctx.moveTo(brL, brDipY); ctx.lineTo(brL, brTopY); ctx.lineTo(brR, brTopY); ctx.lineTo(brR, brDipY); ctx.stroke();
              // Cotton plugs
              ctx.fillStyle = '#fef3c7';
              ctx.beginPath(); ctx.arc(brL, brDipY, brThick / 2 - 1, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(brR, brDipY, brThick / 2 - 1, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, p.bridge.salt, labCx, brTopY - 18, col.violet, false, 'center');
              ctx.restore();

              // Two pretty beakers
              const liqTopL = drawPrettyBeaker(ctx, bLX, bY, bkW, bkH, liqFrac, p.leftSol.color, p.leftSol.alpha, light, false);
              const liqTopR = drawPrettyBeaker(ctx, bRX, bY, bkW, bkH, liqFrac, p.rightSol.color, p.rightSol.alpha, light, false);

              // Electrodes (left dissolves slightly, right plates slightly)
              const elWL = Math.max(10, 20 - progGalv * 6);
              drawElectrode(ctx, elLX, elTop, elWL, elH, p.leftEl.type, light);
              drawElectrode(ctx, elRX, elTop, 20, elH, p.rightEl.type, light);
              if (progGalv > 0.04) {
                const plT = progGalv * 8;
                ctx.save();
                ctx.fillStyle = p.rightEl.plateType === 'cu' ? '#ea580c' : '#e2e8f0';
                drawRoundRect(ctx, elRX - 10 - plT / 2, liqTopR + 3, 20 + plT, elBot - liqTopR - 2, 3);
                ctx.fill();
                ctx.restore();
              }

              // Salt bridge ion flow labels
              if (st.showIonsEq) {
                const brPts = [[brL, brDipY - 4], [brL, brTopY], [brR, brTopY], [brR, brDipY - 4]];
                for (const bi of st.bridgeIons) {
                  // Cations go to RIGHT (cathode), Anions go to LEFT (anode)
                  const pos = samplePolyline(brPts, bi.kind === 'cat' ? bi.t : (1 - bi.t));
                  ctx.save();
                  ctx.fillStyle = bi.kind === 'cat' ? '#7c3aed' : '#059669';
                  ctx.font = '700 8px system-ui, sans-serif';
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                  ctx.fillText(bi.kind === 'cat' ? p.bridge.cat : p.bridge.an, pos[0], pos[1]);
                  ctx.restore();
                }
                // Beaker ions
                drawLabel(ctx, p.leftSol.ion, bLX + bkW * 0.56, (liqTopL + bY + bkH) / 2, p.leftSol.ionCol, false, 'center');
                drawLabel(ctx, p.rightSol.ion, bRX + bkW * 0.44, (liqTopR + bY + bkH) / 2, p.rightSol.ionCol, false, 'center');
              }

              drawLabel(ctx, p.leftEl.label, elLX, bY - 30, '#0284c7', false, 'center');
              drawLabel(ctx, p.rightEl.label, elRX, bY - 30, '#dc2626', false, 'center');
              drawLabel(ctx, `Anode (−) · ${p.leftSol.name}`, bLX + bkW / 2, benchY + 20, '#0284c7', false, 'center');
              drawLabel(ctx, `Cathode (+) · ${p.rightSol.name}`, bRX + bkW / 2, benchY + 20, '#dc2626', false, 'center');
            }

            // ============ EQUATION & METRICS CARD ============
            const eqX = wide ? (labX + labW + pad) : pad;
            const eqY = wide ? pad : (labY + labH + 14);
            const eqH = wide ? (h - pad * 2) : Math.max(150, h - eqY - 12);

            drawBoxPanel(ctx, eqX, eqY, eqW, eqH, isGalv ? __t('s.ecf20070') : __t('s.adc98819'));
            ctx.save();
            let cy = eqY + 46;
            const tx = eqX + 14;
            const maxTW = eqW - 28;

            const writeWrap = (text, color, font, lh) => {
              ctx.fillStyle = color; ctx.font = font;
              ctx.textAlign = 'left'; ctx.textBaseline = 'top';
              const words = text.split(' ');
              let line = '';
              for (let i = 0; i < words.length; i++) {
                const test = line ? line + ' ' + words[i] : words[i];
                if (ctx.measureText(test).width > maxTW && line) {
                  ctx.fillText(line, tx, cy); cy += lh; line = words[i];
                } else { line = test; }
              }
              if (line) { ctx.fillText(line, tx, cy); cy += lh; }
            };

            writeWrap(p.eqAnode, isGalv ? '#0284c7' : '#dc2626', '700 11.3px system-ui, sans-serif', 16.5);
            cy += 4;
            writeWrap(p.eqCathode, isGalv ? '#dc2626' : '#0284c7', '700 11.3px system-ui, sans-serif', 16.5);
            cy += 6;
            writeWrap(p.eqOverall, col.dim, '500 10.4px system-ui, sans-serif', 14.5);
            cy += 10;

            ctx.strokeStyle = col.border; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(tx, cy); ctx.lineTo(eqX + eqW - 14, cy); ctx.stroke();
            cy += 10;

            const drawMetric = (label, value, color) => {
              ctx.fillStyle = col.dim; ctx.font = '600 10.4px system-ui, sans-serif';
              ctx.textAlign = 'left'; ctx.textBaseline = 'top';
              ctx.fillText(label, tx, cy);
              ctx.fillStyle = color || col.text; ctx.font = '700 11.3px system-ui, sans-serif';
              ctx.textAlign = 'right';
              ctx.fillText(value, eqX + eqW - 14, cy);
              cy += 19;
            };

            if (isGalv) {
              drawMetric(__t('s.c8009872'), `${fmt(p.emf, 2)} V`, '#059669');
              drawMetric(__t('s.e0788511'), 'Anode (−) → Cathode (+)', '#0284c7');
              drawMetric(__t('s.27fb0fe4'), 'Cathode (+) → Anode (−)', '#dc2626');
              drawMetric(__t('s.cbc72860'), `${p.bridge.cat} → (+) · ${p.bridge.an} → (−)`, '#7c3aed');
              drawMetric(__t('s.cd8f95b5'), `${fmt(st.simTime, 0)} s`);
              drawMetric(__t('s.f6f768d6'), `${fmt(ne, 5)} mol`);
            } else {
              drawMetric(__t('s.3c640425'), `${fmt(st.simTime, 0)} s`);
              drawMetric(__t('s.e6e87c06'), `${fmt(q, 1)} C`);
              drawMetric(__t('s.f6f768d6'), `${fmt(ne, 5)} mol`);
              if (p.cathodePlates) drawMetric(__t('s.b13ecb92', p.plateName), `${fmt(m, 3)} g`, p.plateName === 'Cu' ? '#ea580c' : col.text);
              if (p.anodeGas) drawMetric(__t('s.29793d6a', p.anodeGas.sym), formatGas(vA, ''), '#0284c7');
              if (p.cathodeGas) drawMetric(__t('s.cd9f881c', p.cathodeGas.sym), formatGas(vC, ''), '#059669');
              if (p.gasTubes && vA > 0.0001) drawMetric(__t('s.7be1cecf'), fmt(vC / vA, 2), '#7c3aed');
            }
            ctx.restore();
          }
        };
      }
    }
];

