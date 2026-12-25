/* =========================================================
   js/sims/foundations.js — 5 mô phỏng Nền tảng KHTN (GDPT 2018 · THCS)
   ========================================================= */
const SIMS_FOUNDATIONS = [
    // ---------- 1. THẤU KÍNH HỘI TỤ & PHÂN KỲ ----------
    {
      id: 'lens', grade: 'KHTN', topic: __t('s.851beeac'),
      title: __t('s.8d16126c'),
      hint: __t('s.ae95f57f'),
      formulas: ['1/f = 1/d + 1/d′', 'k = −d′/d = h′/h', __t('s.751910e2')],
      guide: __t('s.073100cf'),
      create(api) {
        let lensType = 'conv'; // 'conv' | 'div'
        let fAbs = 14, d = 26, hObj = 8; // cm
        let dragObj = false;

        const sLens = api.addSelect({ label: __t('s.f8d0c853'), value: lensType, options: [
          { value: 'conv', label: __t('s.f3524abc') },
          { value: 'div', label: __t('s.9d0a7405') }
        ], onChange: v => { lensType = v; } });
        const sF = api.addSlider({ label: __t('s.7a8a0feb'), min: 6, max: 24, step: 1, value: fAbs, unit: 'cm', decimals: 0, onChange: v => fAbs = v });
        const sD = api.addSlider({ label: __t('s.44808daf'), min: 3, max: 44, step: 0.5, value: d, unit: 'cm', onChange: v => d = v });
        api.addButtons([
          { label: 'd &lt; |f|', onClick: () => { d = clamp(Math.round(fAbs * 0.55 * 2) / 2, 3, 44); sD.set(d); } },
          { label: 'd = |f|', onClick: () => { d = clamp(fAbs, 3, 44); sD.set(d); } },
          { label: 'd = 2|f|', onClick: () => { d = clamp(fAbs * 2, 3, 44); sD.set(d); } }
        ]);
        const sH = api.addSlider({ label: __t('s.1e8e0e28'), min: 3, max: 14, step: 0.5, value: hObj, unit: 'cm', onChange: v => hObj = v });
        api.addReadout('dp', __t('s.2d766236'));
        api.addReadout('k', __t('s.c02fbf42'));
        api.addReadout('hp', __t('s.77bc9c92'));
        api.addReadout('kind', __t('s.8adc2f89'));

        const LENS_LEGEND = {
          vi_VN: { par: 'Tia ∥ Δ', cen: 'Tia qua O', ext: 'Đường kéo dài' },
          en_US: { par: 'Ray ∥ Δ', cen: 'Ray via O', ext: 'Virtual ext.' },
          de_DE: { par: 'Strahl ∥ Δ', cen: 'Durch O', ext: 'Verlängerung' },
          ru_RU: { par: 'Луч ∥ Δ', cen: 'Через O', ext: 'Продолжение' }
        };

        function pxScale(w) { return Math.min(11, (w - 80) / 86); }

        return {
          reset() { lensType = 'conv'; fAbs = 14; d = 26; hObj = 8; sLens.set(lensType); sF.set(fAbs); sD.set(d); sH.set(hObj); },
          update() {},
          onPointerDown(x, y, w, h) {
            const sc = pxScale(w), ox = w / 2, objX = ox - d * sc;
            if (Math.abs(x - objX) < 24 && Math.abs(y - h / 2) < hObj * sc + 30) dragObj = true;
          },
          onPointerMove(x, y, w) {
            if (!dragObj) return;
            const sc = pxScale(w), ox = w / 2;
            d = clamp((ox - x) / sc, 3, 44);
            sD.set(d);
          },
          onPointerUp() { dragObj = false; },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const sc = pxScale(w), ox = w / 2, oy = h / 2;
            const f = lensType === 'conv' ? fAbs : -fAbs;

            // Optical axis
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(20, oy); ctx.lineTo(w - 20, oy); ctx.stroke();
            drawLabel(ctx, 'Δ', w - 26, oy - 12, col.dim, false, 'right');

            // Draw realistic thin lens symbol + glass shading
            const lh = Math.min(150, h * 0.39);
            ctx.save();
            ctx.fillStyle = 'rgba(56,189,248,0.16)';
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6;
            if (lensType === 'conv') {
              ctx.beginPath();
              ctx.moveTo(ox, oy - lh);
              ctx.quadraticCurveTo(ox + 18, oy, ox, oy + lh);
              ctx.quadraticCurveTo(ox - 18, oy, ox, oy - lh);
              ctx.fill(); ctx.stroke();
              // Arrows at ends
              drawArrow(ctx, ox, oy - lh + 10, ox, oy - lh - 6, col.cyan, 2.4, 7);
              drawArrow(ctx, ox, oy + lh - 10, ox, oy + lh + 6, col.cyan, 2.4, 7);
            } else {
              ctx.beginPath();
              ctx.moveTo(ox - 13, oy - lh); ctx.lineTo(ox + 13, oy - lh);
              ctx.quadraticCurveTo(ox + 3, oy, ox + 13, oy + lh);
              ctx.lineTo(ox - 13, oy + lh);
              ctx.quadraticCurveTo(ox - 3, oy, ox - 13, oy - lh);
              ctx.fill(); ctx.stroke();
            }
            ctx.restore();
            drawLabel(ctx, 'O', ox + 8, oy + 14, col.cyan, false, 'left');

            // Focal points F, F', 2F, 2F'
            const f1X = ox - fAbs * sc, f2X = ox + fAbs * sc;
            [[f1X, lensType === 'conv' ? 'F' : 'F′'], [f2X, lensType === 'conv' ? 'F′' : 'F']].forEach(([px, lbl]) => {
              ctx.fillStyle = col.amber;
              ctx.beginPath(); ctx.arc(px, oy, 4.5, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, lbl, px, oy + 16, col.amber, false, 'center');
            });
            const f21X = ox - 2 * fAbs * sc, f22X = ox + 2 * fAbs * sc;
            [[f21X, lensType === 'conv' ? '2F' : '2F′'], [f22X, lensType === 'conv' ? '2F′' : '2F']].forEach(([px, lbl]) => {
              if (px < 28 || px > w - 28) return;
              ctx.strokeStyle = col.dim; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(px, oy - 4); ctx.lineTo(px, oy + 4); ctx.stroke();
              drawLabel(ctx, lbl, px, oy + 16, col.dim, false, 'center');
            });

            // Thin lens equation: 1/f = 1/d + 1/d'
            const denom = d - f;
            const atFocus = Math.abs(denom) < 0.25;
            const dp = atFocus ? Infinity : (d * f) / denom;
            const k = atFocus ? Infinity : -dp / d;
            const hImg = atFocus ? Infinity : k * hObj;

            const objX = ox - d * sc, objTopY = oy - hObj * sc;
            // Principal Rays
            ctx.save();
            // Ray 1: Parallel to axis -> through F' (conv) or appears from F (div)
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(objX, objTopY); ctx.lineTo(ox, objTopY); ctx.stroke();
            if (lensType === 'conv') {
              const slope = (oy - objTopY) / (f2X - ox);
              ctx.beginPath(); ctx.moveTo(ox, objTopY); ctx.lineTo(w - 20, objTopY + slope * (w - 20 - ox)); ctx.stroke();
              if (!atFocus && dp < 0) {
                ctx.setLineDash([5, 4]);
                ctx.beginPath(); ctx.moveTo(ox, objTopY); ctx.lineTo(ox + dp * sc, oy - hImg * sc); ctx.stroke();
                ctx.setLineDash([]);
              }
            } else {
              const slope = (objTopY - oy) / (ox - f1X);
              ctx.beginPath(); ctx.moveTo(ox, objTopY); ctx.lineTo(w - 20, objTopY + slope * (w - 20 - ox)); ctx.stroke();
              ctx.setLineDash([5, 4]);
              ctx.beginPath(); ctx.moveTo(f1X, oy); ctx.lineTo(ox, objTopY); ctx.stroke();
              ctx.setLineDash([]);
            }

            // Ray 2: Through optical center O -> straight line
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
            const slopeO = (oy - objTopY) / (ox - objX);
            ctx.beginPath(); ctx.moveTo(objX, objTopY); ctx.lineTo(w - 20, oy + slopeO * (w - 20 - ox)); ctx.stroke();
            if (!atFocus && dp < 0) {
              ctx.setLineDash([5, 4]);
              ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + dp * sc, oy - hImg * sc); ctx.stroke();
              ctx.setLineDash([]);
            }
            ctx.restore();

            const drawCandle = (xC, yBase, yTop, alpha = 1, isVirtual = false) => {
              const height = yBase - yTop; // positive = upright, negative = inverted
              const dir = height >= 0 ? 1 : -1;
              const absH = Math.max(12, Math.abs(height));
              const bodyW = clamp(absH * 0.22, 8, 22);
              const flameH = clamp(absH * 0.28, 7, 24);
              const bodyH = absH - flameH;
              ctx.save();
              ctx.globalAlpha = alpha;
              if (isVirtual) ctx.setLineDash([4, 3]);
              // Wax body
              const wTop = yBase - dir * bodyH;
              const wY = Math.min(yBase, wTop);
              const gWax = ctx.createLinearGradient(xC - bodyW / 2, wY, xC + bodyW / 2, wY);
              gWax.addColorStop(0, '#f59e0b'); gWax.addColorStop(0.35, '#fef3c7'); gWax.addColorStop(1, '#d97706');
              ctx.fillStyle = gWax;
              drawRoundRect(ctx, xC - bodyW / 2, wY, bodyW, Math.max(6, bodyH), 3);
              ctx.fill();
              ctx.strokeStyle = isVirtual ? col.violet : '#b45309'; ctx.lineWidth = 1.4; ctx.stroke();
              ctx.setLineDash([]);
              // Wick
              ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.moveTo(xC, wTop); ctx.lineTo(xC, wTop - dir * 4); ctx.stroke();
              // Glowing flame teardrop pointing toward yTop
              const fBase = wTop - dir * 3;
              const fTip = yTop;
              ctx.fillStyle = '#f97316';
              ctx.beginPath();
              ctx.moveTo(xC, fTip);
              ctx.quadraticCurveTo(xC + bodyW * 0.62, lerp(fTip, fBase, 0.55), xC, fBase);
              ctx.quadraticCurveTo(xC - bodyW * 0.62, lerp(fTip, fBase, 0.55), xC, fTip);
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.moveTo(xC, lerp(fTip, fBase, 0.35));
              ctx.quadraticCurveTo(xC + bodyW * 0.30, lerp(fTip, fBase, 0.7), xC, fBase);
              ctx.quadraticCurveTo(xC - bodyW * 0.30, lerp(fTip, fBase, 0.7), xC, lerp(fTip, fBase, 0.35));
              ctx.fill();
              ctx.restore();
            };

            // Draw Object Candle AB
            drawCandle(objX, oy, objTopY, 1, false);
            drawLabel(ctx, 'A', objX, oy + 15, col.accent, false, 'center');
            drawLabel(ctx, 'B', objX, objTopY - 12, col.accent, false, 'center');

            // Draw Image Candle A'B'
            let kindTxt = __t('s.181af7cd');
            if (!atFocus) {
              const imgX = ox + dp * sc, imgTopY = oy - hImg * sc;
              const isReal = dp > 0;
              drawCandle(imgX, oy, imgTopY, isReal ? 0.92 : 0.62, !isReal);
              drawLabel(ctx, 'A′', imgX, oy + (hImg >= 0 ? 15 : -15), isReal ? col.coral : col.violet, false, 'center');
              drawLabel(ctx, 'B′', imgX, imgTopY + (hImg >= 0 ? -12 : 12), isReal ? col.coral : col.violet, false, 'center');
              kindTxt = (isReal ? __t('s.98a4eb91') : __t('s.c1c9de29')) + (k > 0 ? __t('s.f808fbcd') : __t('s.e9a5bd45')) + (Math.abs(k) > 1.02 ? __t('s.96d0115c') : Math.abs(k) < 0.98 ? __t('s.f0490e38') : __t('s.bd10272c'));
            }

            // Subtle ray legend pill (bottom-left)
            const curLang = (window.__PLAB_I18N__ && window.__PLAB_I18N__.lang) || 'vi_VN';
            const lg = LENS_LEGEND[curLang] || LENS_LEGEND.vi_VN;
            const lgItems = [
              { c: '#f59e0b', dash: false, t: lg.par },
              { c: '#38bdf8', dash: false, t: lg.cen },
              { c: col.dim, dash: true, t: lg.ext }
            ];
            ctx.save();
            ctx.font = '600 11px system-ui, sans-serif';
            let lgW = 14;
            lgItems.forEach(it => { lgW += 22 + ctx.measureText(it.t).width + 12; });
            const lgX = 14, lgY = h - 34;
            ctx.fillStyle = col.light ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.82)';
            ctx.strokeStyle = col.light ? 'rgba(15,118,110,0.22)' : 'rgba(45,212,191,0.25)';
            ctx.lineWidth = 1;
            drawRoundRect(ctx, lgX, lgY, lgW, 24, 12);
            ctx.fill(); ctx.stroke();
            let lx = lgX + 10;
            lgItems.forEach(it => {
              ctx.strokeStyle = it.c; ctx.lineWidth = 2;
              ctx.setLineDash(it.dash ? [4, 3] : []);
              ctx.beginPath(); ctx.moveTo(lx, lgY + 12); ctx.lineTo(lx + 16, lgY + 12); ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = col.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
              ctx.fillText(it.t, lx + 21, lgY + 12.5);
              lx += 21 + ctx.measureText(it.t).width + 12;
            });
            ctx.restore();

            api.setReadout('dp', atFocus ? '∞' : `${fmt(dp, 1)} cm`, !atFocus && dp > 0 ? col.coral : col.violet);
            api.setReadout('k', atFocus ? '∞' : fmt(k, 2), col.cyan);
            api.setReadout('hp', atFocus ? '∞' : `${fmt(Math.abs(hImg), 1)} cm`);
            api.setReadout('kind', kindTxt, col.amber);
            api.setStatus(`<strong>${lensType === 'conv' ? __t('s.f870061a') : __t('s.c10befc3')}</strong> (f = ${f > 0 ? '+' : ''}${f} cm) · d = ${fmt(d,1)} cm → <strong>${kindTxt}</strong>`);
          }
        };
      }
    },

    // ---------- 2. HIỆN TƯỢNG KHÚC XẠ ÁNH SÁNG ----------
    {
      id: 'refraction', grade: 'KHTN', topic: __t('s.851beeac'),
      title: __t('s.9bc7e6fa'),
      hint: __t('s.a9331e7d'),
      formulas: ['n₁·sin(i) = n₂·sin(r)', __t('s.96c7d8eb'), 'sin(i_gh) = n₂ / n₁'],
      guide: __t('s.1d2ccde0'),
      create(api) {
        let n1 = 1.0, n2 = 1.33, incDeg = 42, dragLaser = false;
        const sN1 = api.addSelect({ label: __t('s.edf805fd'), value: '1.0', options: [
          { value: '1.0', label: __t('s.1e9b11c3') },
          { value: '1.33', label: __t('s.f80ac1f6') },
          { value: '1.5', label: __t('s.c977ef7b') },
          { value: '2.42', label: __t('s.60d2cdab') }
        ], onChange: v => n1 = parseFloat(v) });
        const sN2 = api.addSelect({ label: __t('s.17c6576a'), value: '1.33', options: [
          { value: '1.0', label: __t('s.1e9b11c3') },
          { value: '1.33', label: __t('s.f80ac1f6') },
          { value: '1.5', label: __t('s.c977ef7b') },
          { value: '2.42', label: __t('s.60d2cdab') }
        ], onChange: v => n2 = parseFloat(v) });
        const sI = api.addSlider({ label: __t('s.479aeb1b'), min: 0, max: 85, step: 0.5, value: incDeg, unit: '°', onChange: v => incDeg = v });
        api.addButtons([
          { label: '30°', onClick: () => { incDeg = 30; sI.set(30); } },
          { label: '45°', onClick: () => { incDeg = 45; sI.set(45); } },
          { label: 'i = i<sub>gh</sub>', onClick: () => {
            if (n1 <= n2) { n1 = 1.33; n2 = 1.0; sN1.set('1.33'); sN2.set('1.0'); }
            const igh = rad2deg(Math.asin(n2 / n1));
            incDeg = clamp(Math.round(igh * 2) / 2, 0, 85);
            sI.set(incDeg);
          } }
        ]);
        api.addButtons([
          { label: __t('s.62bf5420'), onClick: () => { n1 = 1.0; n2 = 1.33; sN1.set('1.0'); sN2.set('1.33'); } },
          { label: __t('s.a5408ae0'), onClick: () => { n1 = 1.33; n2 = 1.0; incDeg = 55; sN1.set('1.33'); sN2.set('1.0'); sI.set(55); } }
        ]);
        api.addReadout('i', __t('s.903655c5'));
        api.addReadout('r', __t('s.f18484d5'));
        api.addReadout('igh', __t('s.fc294fe2'));
        api.addReadout('mode', __t('s.02f0e465'));

        return {
          reset() { n1 = 1.0; n2 = 1.33; incDeg = 42; sN1.set('1.0'); sN2.set('1.33'); sI.set(42); },
          update() {},
          onPointerDown(x, y, w, h) {
            if (y < h / 2) {
              dragLaser = true;
              const ang = Math.atan2(w / 2 - x, h / 2 - y);
              incDeg = clamp(rad2deg(ang), 0, 85);
              sI.set(incDeg);
            }
          },
          onPointerMove(x, y, w, h) {
            if (!dragLaser) return;
            const ang = Math.atan2(w / 2 - x, Math.max(10, h / 2 - y));
            incDeg = clamp(rad2deg(ang), 0, 85);
            sI.set(incDeg);
          },
          onPointerUp() { dragLaser = false; },
          draw(ctx, w, h) {
            const col = C();
            const cx = w / 2, cy = h / 2;
            // Media fills shaded by refractive index
            ctx.fillStyle = n1 > 1.05 ? `rgba(56,189,248,${clamp((n1 - 1) * 0.25, 0.08, 0.34)})` : (col.light ? '#f8fafc' : '#0b1220');
            ctx.fillRect(0, 0, w, cy);
            ctx.fillStyle = n2 > 1.05 ? `rgba(56,189,248,${clamp((n2 - 1) * 0.25, 0.08, 0.34)})` : (col.light ? '#f8fafc' : '#0b1220');
            ctx.fillRect(0, cy, w, cy);

            // Interface boundary & Normal line
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
            ctx.save(); ctx.strokeStyle = col.dim; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(cx, 16); ctx.lineTo(cx, h - 16); ctx.stroke(); ctx.restore();
            drawLabel(ctx, 'N', cx + 10, 24, col.dim, false, 'left');
            drawLabel(ctx, `n₁ = ${fmt(n1, 2)}`, 24, 24, col.text, false, 'left');
            drawLabel(ctx, `n₂ = ${fmt(n2, 2)}`, 24, cy + 24, col.text, false, 'left');

            // Snell's law
            const iRad = deg2rad(incDeg);
            const sinR = (n1 / n2) * Math.sin(iRad);
            const isTIR = sinR >= 1.0;
            const rRad = isTIR ? 0 : Math.asin(sinR);
            const rayL = Math.min(w, h) * 0.45;

            // Incident ray SI
            const ix = cx - Math.sin(iRad) * rayL, iy = cy - Math.cos(iRad) * rayL;
            ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(cx, cy); ctx.stroke();
            drawArrow(ctx, lerp(ix, cx, 0.35), lerp(iy, cy, 0.35), lerp(ix, cx, 0.55), lerp(iy, cy, 0.55), '#ef4444', 3.2, 8);
            ctx.restore();

            // Detailed flashlight emitter
            ctx.save(); ctx.translate(ix, iy); ctx.rotate(Math.atan2(cy - iy, cx - ix));
            // Glow beam cone right at lens mouth
            const bG = ctx.createRadialGradient(10, 0, 2, 10, 0, 26);
            bG.addColorStop(0, 'rgba(254,240,138,0.85)'); bG.addColorStop(1, 'rgba(239,68,68,0)');
            ctx.fillStyle = bG; ctx.beginPath(); ctx.arc(10, 0, 26, 0, Math.PI * 2); ctx.fill();
            // Flashlight handle
            const hG = ctx.createLinearGradient(0, -10, 0, 10);
            hG.addColorStop(0, '#475569'); hG.addColorStop(0.45, '#94a3b8'); hG.addColorStop(1, '#1e293b');
            ctx.fillStyle = hG;
            drawRoundRect(ctx, -40, -8.5, 34, 17, 4); ctx.fill();
            // Power switch button
            ctx.fillStyle = '#ef4444'; drawRoundRect(ctx, -24, -11, 10, 4, 2); ctx.fill();
            // Flared lamp head
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.moveTo(-8, -9); ctx.lineTo(8, -14); ctx.lineTo(8, 14); ctx.lineTo(-8, 9); ctx.closePath();
            ctx.fill();
            // Bright glowing glass bulb
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.ellipse(8, 0, 3.5, 11, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Reflected ray (always faintly present, full bright during TIR)
            const rxRef = cx + Math.sin(iRad) * rayL, ryRef = cy - Math.cos(iRad) * rayL;
            ctx.save();
            ctx.strokeStyle = isTIR ? '#ef4444' : 'rgba(239,68,68,0.40)';
            ctx.lineWidth = isTIR ? 3.2 : 1.8;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(rxRef, ryRef); ctx.stroke();
            if (isTIR) drawArrow(ctx, lerp(cx, rxRef, 0.45), lerp(cy, ryRef, 0.45), lerp(cx, rxRef, 0.65), lerp(cy, ryRef, 0.65), '#ef4444', 3.2, 8);
            ctx.restore();

            // Angle arc i
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(cx, cy, 46, -Math.PI / 2 - iRad, -Math.PI / 2); ctx.stroke();
            drawLabel(ctx, `i=${fmt(incDeg,0)}°`, cx - Math.sin(iRad / 2) * 62, cy - Math.cos(iRad / 2) * 62, col.amber, false, 'center');

            // Refracted ray (when not TIR)
            if (!isTIR) {
              const rx = cx + Math.sin(rRad) * rayL, ry = cy + Math.cos(rRad) * rayL;
              ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.0;
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(rx, ry); ctx.stroke();
              drawArrow(ctx, lerp(cx, rx, 0.45), lerp(cy, ry, 0.45), lerp(cx, rx, 0.65), lerp(cy, ry, 0.65), '#ef4444', 3.0, 8);
              ctx.strokeStyle = col.cyan; ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.arc(cx, cy, 46, Math.PI / 2 - rRad, Math.PI / 2); ctx.stroke();
              drawLabel(ctx, `r=${fmt(rad2deg(rRad),1)}°`, cx + Math.sin(rRad / 2) * 64, cy + Math.cos(rRad / 2) * 64, col.cyan, false, 'center');
            } else {
              drawLabel(ctx, __t('s.a81514bb'), cx, cy + 56, col.coral, false, 'center');
            }

            const igh = n1 > n2 ? rad2deg(Math.asin(n2 / n1)) : null;
            api.setReadout('i', `${fmt(incDeg, 1)}°`, col.amber);
            api.setReadout('r', isTIR ? __t('s.8d5f260f') : `${fmt(rad2deg(rRad), 1)}°`, col.cyan);
            api.setReadout('igh', igh !== null ? `${fmt(igh, 1)}°` : __t('s.8d5f260f'));
            api.setReadout('mode', isTIR ? __t('s.c47379bc') : __t('s.bcc27995'), isTIR ? col.coral : col.accent);
            api.setStatus(isTIR ? __t('s.aeb8c6a8', fmt(igh,1)) : __t('s.83a813d3', fmt(n1,2), fmt(incDeg,1), fmt(n2,2), fmt(rad2deg(rRad),1)));
          }
        };
      }
    },

    // ---------- 3. KÉO VẬT KHI LỰC KÉO LỆCH GÓC α ----------
    {
      id: 'pull_angle', grade: 'KHTN', topic: __t('s.e885223f'),
      title: __t('s.108f8ac3'),
      hint: __t('s.3156d351'),
      formulas: ['F_x = F·cosα,   F_y = F·sinα', 'N = P − F_y,   F_ms = μ·N', 'a = (F_x − F_ms) / m,   A = F·s·cosα'],
      guide: __t('s.99a73ded'),
      create(api) {
        let m = 5, F = 35, alpha = 30, mu = 0.25, g = 9.8;
        let xPos = 0, vel = 0, dist = 0;

        api.addSlider({ label: __t('s.c7caea10'), min: 1, max: 15, step: 0.5, value: m, unit: 'kg', onChange: v => m = v });
        api.addSlider({ label: __t('s.1499454b'), min: 0, max: 90, step: 1, value: F, unit: 'N', decimals: 0, onChange: v => F = v });
        api.addSlider({ label: __t('s.ffa98d4c'), min: 0, max: 70, step: 1, value: alpha, unit: '°', decimals: 0, onChange: v => alpha = v });
        api.addSlider({ label: __t('s.3cb7521c'), min: 0, max: 0.8, step: 0.02, value: mu, onChange: v => mu = v });
        api.addButtons([{ label: __t('s.ef870d8c'), primary: true, onClick: () => { xPos = 0; vel = 0; dist = 0; } }]);
        api.addReadout('Fx', 'F<sub>x</sub> = F·cosα');
        api.addReadout('Fy', 'F<sub>y</sub> = F·sinα');
        api.addReadout('N', __t('s.942287f2'));
        api.addReadout('a', __t('s.45726813'));

        function calc() {
          const rad = deg2rad(alpha);
          const P = m * g;
          const Fx = F * Math.cos(rad), Fy = F * Math.sin(rad);
          const lifted = Fy > P;
          const N = Math.max(0, P - Fy);
          const FmsMax = mu * N;
          let Fms = 0, a = 0;
          if (vel > 0.02 || Fx > FmsMax) {
            Fms = FmsMax;
            a = Math.max(0, (Fx - Fms) / m);
          } else {
            Fms = Fx;
            a = 0;
          }
          return { P, Fx, Fy, N, Fms, a, lifted };
        }

        return {
          reset() { xPos = 0; vel = 0; dist = 0; },
          update(dt) {
            const c = calc();
            vel += c.a * dt;
            if (c.a === 0 && vel > 0) vel = Math.max(0, vel - 0.5 * dt);
            const dx = vel * dt;
            dist += dx;
            xPos += dx * 28;
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const c = calc();
            const rad = deg2rad(alpha);
            const floorY = h * 0.66;

            // Camera tracking: once block reaches center-left, floor scrolls continuously beneath it!
            const maxAnchor = w * 0.36;
            const camX = Math.max(0, 110 + xPos - maxAnchor);
            const scrollOff = camX % 28;
            const meterStep = 56; // 2m visual spacing

            // Floor with smooth scrolling hatch lines & distance markers
            ctx.fillStyle = col.light ? '#e2e8f0' : '#1e293b';
            ctx.fillRect(24, floorY, w - 48, 24);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(24, floorY); ctx.lineTo(w - 24, floorY); ctx.stroke();
            ctx.save();
            ctx.beginPath(); ctx.rect(24, floorY, w - 48, 38); ctx.clip();
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
            for (let hx = 24 - scrollOff; hx < w - 16; hx += 18) {
              ctx.beginPath(); ctx.moveTo(hx, floorY); ctx.lineTo(hx - 9, floorY + 12); ctx.stroke();
            }
            // Moving ruler ticks along floor
            ctx.globalAlpha = 0.8; ctx.font = '10px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center';
            const firstM = Math.floor(camX / meterStep);
            for (let mIdx = firstM; mIdx <= firstM + Math.ceil(w / meterStep) + 1; mIdx++) {
              const mx = 110 + mIdx * meterStep - camX;
              if (mx < 24 || mx > w - 24) continue;
              ctx.beginPath(); ctx.moveTo(mx, floorY); ctx.lineTo(mx, floorY + 8); ctx.stroke();
              ctx.fillText(`${mIdx * 2}m`, mx, floorY + 20);
            }
            ctx.restore();

            const bx = 110 + xPos - camX;
            const bw = 72, bh = 46;
            const by = floorY - bh - (c.lifted ? 16 : 0);
            const ox = bx + bw / 2, oy = by + bh / 2;

            drawMetallicBlock(ctx, bx, by, bw, bh, `${m} kg`, '#059669');

            const sc = 1.65;
            // Weight P & Normal N
            drawArrow(ctx, ox, oy, ox, oy + clamp(c.P * sc, 28, 95), col.coral, 2.5, 8, `P=${fmt(c.P,0)}N`, true);
            if (c.N > 0.2) drawArrow(ctx, ox, oy, ox, oy - clamp(c.N * sc, 22, 95), col.cyan, 2.5, 8, `N=${fmt(c.N,1)}N`, true);
            // Friction Fms
            if (c.Fms > 0.2) drawArrow(ctx, bx, floorY - 6, bx - clamp(c.Fms * sc, 22, 85), floorY - 6, col.amber, 2.5, 8, `F_ms=${fmt(c.Fms,1)}N`, true);

            // Force F at angle α + dashed projection rectangle onto Fx, Fy
            const fLen = clamp(F * sc, 0, 128);
            const fxEnd = ox + Math.cos(rad) * fLen, fyEnd = oy - Math.sin(rad) * fLen;
            if (F > 0) {
              ctx.save(); ctx.strokeStyle = col.violet; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(fxEnd, fyEnd); ctx.lineTo(fxEnd, oy); ctx.moveTo(fxEnd, fyEnd); ctx.lineTo(ox, fyEnd); ctx.stroke();
              ctx.restore();
              drawArrow(ctx, ox, oy, fxEnd, oy, '#0284c7', 2.2, 7, `F_x`, true);
              drawArrow(ctx, ox, oy, ox, fyEnd, '#a855f7', 2.2, 7, `F_y`, true);
              drawArrow(ctx, ox, oy, fxEnd, fyEnd, col.accent, 3.2, 9, `F=${F}N`, true);
              // Angle arc α
              ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.arc(ox, oy, 32, -rad, 0); ctx.stroke();
              drawLabel(ctx, `α=${alpha}°`, ox + 42, oy - 12, col.amber, false, 'left');
            }

            // Work readout banner
            drawBoxPanel(ctx, 18, 16, w - 36, 42, '');
            const Awork = F * dist * Math.cos(rad);
            drawLabel(ctx, __t('s.96be2c1d', fmt(dist, 1), fmt(Awork, 0), c.lifted ? __t('s.d00a3f91') : (c.a > 0 ? __t('s.871a8cec') : __t('s.c85c3522'))), w / 2, 37, col.text, false, 'center');

            api.setReadout('Fx', `${fmt(c.Fx, 1)} N`, '#0284c7');
            api.setReadout('Fy', `${fmt(c.Fy, 1)} N`, '#a855f7');
            api.setReadout('N', `${fmt(c.N, 1)} N`, col.cyan);
            api.setReadout('a', `${fmt(c.a, 2)} m/s²`, col.accent);
            api.setStatus(`F<sub>x</sub> = ${fmt(c.Fx,1)} N, F<sub>y</sub> = ${fmt(c.Fy,1)} N · N = P − F<sub>y</sub> = <strong>${fmt(c.N,1)} N</strong> · a = <strong>${fmt(c.a,2)} m/s²</strong>`);
          }
        };
      }
    },

    // ---------- 4. LỰC ĐẨY ARCHIMEDES (KHỐI GỖ ĐƠN GIẢN — 3 TRẠNG THÁI) ----------
    {
      id: 'archimedes', grade: 'KHTN', topic: __t('s.e6631213'),
      title: __t('s.dbec0dcc'),
      hint: 'Chọn 1 trong 3 trạng thái (Nổi / Lơ lửng / Chìm) hoặc chỉnh KLR và thể tích khối gỗ. Quan sát điểm đặt của F_A (tâm phần chìm) và P (tâm toàn khối gỗ).',
      formulas: [__t('s.46ba7d08'), __t('s.94b1b23d')],
      guide: 'Trọng lực <b>P</b> đặt tại tâm của <b>toàn bộ khối gỗ</b>. Lực đẩy Archimedes <b>F<sub>A</sub></b> chỉ do phần thể tích <b>bị chìm</b> tạo ra nên đặt tại tâm của <b>phần ngập nước</b>. Nổi khi D<sub>v</sub> &lt; D<sub>lỏng</sub> (cân bằng ở V<sub>chìm</sub>/V = D<sub>v</sub>/D<sub>lỏng</sub>), lơ lửng khi D<sub>v</sub> = D<sub>lỏng</sub>, và chìm khi D<sub>v</sub> &gt; D<sub>lỏng</sub>.',
      create(api) {
        let dLiq = 1000, dObj = 600, V = 0.001; // kg/m³, m³ (1.0 L -> cube 10 cm)
        const g = 9.8;
        const LIQ_LEVEL = 0.72; // liquid fills 72% of beaker height from bottom -> surface at 28% from top
        const BASE_BH = 420;    // reference beaker height for physics normalization
        // Scale: 1 m = 560 px (10 cm cube = 56 px, 17.1 cm cube (5 L) = 96 px)
        const sideFromV = (volM3) => Math.cbrt(volM3) * 560; // exact cube edge proportional to V^(1/3)
        // Normalized vertical center position yNorm in [0, 1] inside beaker (0 = top, 1 = bottom)
        const getSurfaceNorm = () => 1 - LIQ_LEVEL; // 0.28
        const getHalfNorm = (volM3, bh = BASE_BH) => (sideFromV(volM3) / 2) / bh;
        const calcSubFracFromY = (yCenterNorm, volM3, bh = BASE_BH) => {
          const halfN = getHalfNorm(volM3, bh);
          const botN = yCenterNorm + halfN;
          const topN = yCenterNorm - halfN;
          return clamp((botN - getSurfaceNorm()) / Math.max(1e-5, botN - topN), 0, 1);
        };
        const eqCenterNorm = () => {
          const surfN = getSurfaceNorm();
          const halfN = getHalfNorm(V);
          if (dObj < dLiq) {
            const eqSub = clamp(dObj / dLiq, 0.02, 1.0);
            return surfN + eqSub * (2 * halfN) - halfN;
          }
          if (Math.abs(dObj - dLiq) < 0.5) {
            // Neutrally buoyant: gently positioned at mid-depth of the liquid
            return clamp(0.62, surfN + halfN + 0.04, 1 - halfN - 0.04);
          }
          // Sinking: rests cleanly on the bottom of the beaker
          return 1 - halfN - 0.008;
        };

        let yCenterNorm = eqCenterNorm();
        let vy = 0;

        const sLiq = api.addSelect({ label: __t('s.ca738cc4'), value: '1000', options: [
          { value: '800', label: __t('s.27ffbfda') },
          { value: '1000', label: __t('s.70b91122') },
          { value: '1200', label: __t('s.560f6a8b') },
          { value: '1400', label: __t('s.99467d64') }
        ], onChange: v => { dLiq = parseFloat(v); } });
        const sDobj = api.addSlider({ label: __t('s.1583eb37'), min: 200, max: 2000, step: 50, value: dObj, unit: 'kg/m³', decimals: 0, onChange: v => { dObj = v; } });
        const sVol = api.addSlider({ label: __t('s.9b7cef9b'), min: 1, max: 5, step: 0.5, value: 1, unit: __t('s.57949174'), onChange: v => { V = v * 0.001; } });

        api.addButtons([
          { label: __t('s.ps_arch_float'), primary: true, onClick: () => { dObj = 600; sDobj.set(600); vy = 0; yCenterNorm = eqCenterNorm(); } },
          { label: __t('s.ps_arch_suspend'), onClick: () => { dObj = dLiq; sDobj.set(dLiq); vy = 0; yCenterNorm = eqCenterNorm(); } },
          { label: __t('s.ps_arch_sink'), onClick: () => { dObj = 1500; sDobj.set(1500); vy = 0; yCenterNorm = eqCenterNorm(); } }
        ]);

        api.addReadout('P', __t('s.6cc9a17e'));
        api.addReadout('FA', __t('s.3ef8d095'));
        api.addReadout('subPct', __t('s.ps_arch_sub_pct'));
        api.addReadout('state', __t('s.e03c1401'));

        return {
          reset() {
            dLiq = 1000; dObj = 600; V = 0.001; vy = 0;
            sLiq.set('1000'); sDobj.set(600); sVol.set(1);
            yCenterNorm = eqCenterNorm();
          },
          update(dt) {
            const cdt = Math.min(dt, 0.05);
            const targetNorm = eqCenterNorm();
            const halfN = getHalfNorm(V);
            const surfN = getSurfaceNorm();
            const isNeutral = Math.abs(dObj - dLiq) < 0.5;
            if (isNeutral) {
              // Smoothly drift to neutral buoyancy mid-depth
              const k = 4.2, damp = 4.0;
              vy += ((targetNorm - yCenterNorm) * k - vy * damp) * cdt;
              yCenterNorm += vy * cdt;
            } else {
              const subFrac = calcSubFracFromY(yCenterNorm, V);
              const P = dObj * V * g;
              const FA = dLiq * V * subFrac * g;
              const netAcc = (P - FA) / Math.max(1e-6, dObj * V);
              const drag = subFrac > 0.01 ? 5.2 : 1.0;
              vy += (netAcc * 0.22 - vy * drag) * cdt;
              yCenterNorm += vy * cdt;
            }
            const minC = Math.max(0.05, halfN * 0.35);
            const maxC = 1 - halfN - 0.008;
            if (yCenterNorm < minC) { yCenterNorm = minC; vy = 0; }
            if (yCenterNorm > maxC) { yCenterNorm = maxC; vy = 0; }
            // Snap tiny residual oscillation around neutral or bottom
            if (Math.abs(yCenterNorm - targetNorm) < 0.0015 && Math.abs(vy) < 0.005) {
              yCenterNorm = targetNorm;
              vy = 0;
            }
            // Keep surface reference used in case needed
            void surfN;
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const bw = Math.min(270, w * 0.45), bh = Math.max(260, h - 120);
            const bx = w / 2 - bw / 2, by = 60;
            const liqTop = by + bh * (1 - LIQ_LEVEL);
            const liqCol = dLiq <= 850 ? 'rgba(250,204,21,0.40)' : dLiq >= 1350 ? 'rgba(217,119,6,0.45)' : 'rgba(56,189,248,0.42)';
            drawBeaker(ctx, bx, by, bw, bh, LIQ_LEVEL, liqCol);

            // True geometric wooden cube edge scaled consistently with beaker
            const scaleFactor = bh / BASE_BH;
            const edgeCm = Math.cbrt(V) * 100; // 1 L = 10.0 cm, 2 L = 12.6 cm, 5 L = 17.1 cm
            const boxPx = sideFromV(V) * scaleFactor;
            const ox = w / 2;
            const centerY = by + clamp(yCenterNorm, 0.08, 0.96) * bh;
            const boxTop = centerY - boxPx / 2;
            const boxBot = Math.min(by + bh - 4, centerY + boxPx / 2);
            const actualTop = boxBot - boxPx;
            const actualCenterY = (actualTop + boxBot) / 2;
            const boxLeft = ox - boxPx / 2;

            // Exact submerged height & volume fraction from rendered geometry
            const subTop = Math.max(actualTop, liqTop);
            const subPx = Math.max(0, Math.min(boxPx, boxBot - liqTop));
            const subFrac = clamp(subPx / Math.max(1, boxPx), 0, 1);
            const subCenterY = (subTop + boxBot) / 2;

            // ---- SIMPLE WOODEN BLOCK ----
            ctx.save();
            // Above-water / base wood gradient
            const wg = ctx.createLinearGradient(boxLeft, actualTop, boxLeft + boxPx, boxBot);
            wg.addColorStop(0, '#deb887');
            wg.addColorStop(0.5, '#c69358');
            wg.addColorStop(1, '#a6743c');
            ctx.fillStyle = wg;
            drawRoundRect(ctx, boxLeft, actualTop, boxPx, boxPx, 3);
            ctx.fill();

            // Subtle wood grain lines
            ctx.save();
            drawRoundRect(ctx, boxLeft, actualTop, boxPx, boxPx, 3);
            ctx.clip();
            ctx.strokeStyle = 'rgba(92,58,24,0.22)';
            ctx.lineWidth = 1.2;
            for (let gy = actualTop + 7; gy < boxBot - 4; gy += 9) {
              ctx.beginPath();
              ctx.moveTo(boxLeft, gy);
              ctx.bezierCurveTo(
                boxLeft + boxPx * 0.35, gy + 2,
                boxLeft + boxPx * 0.65, gy - 2,
                boxLeft + boxPx, gy + 1
              );
              ctx.stroke();
            }

            // Visually darken & tint the SUBMERGED part of the wooden block
            if (subPx > 1) {
              ctx.fillStyle = 'rgba(30, 58, 138, 0.24)';
              ctx.fillRect(boxLeft, liqTop, boxPx, boxBot - liqTop);
              ctx.strokeStyle = '#0284c7';
              ctx.lineWidth = 1.8;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(boxLeft, liqTop);
              ctx.lineTo(boxLeft + boxPx, liqTop);
              ctx.stroke();
              ctx.setLineDash([]);
            }
            ctx.restore();

            // Crisp block outline
            ctx.strokeStyle = '#5c3a18';
            ctx.lineWidth = 2;
            drawRoundRect(ctx, boxLeft, actualTop, boxPx, boxPx, 3);
            ctx.stroke();

            // Center of mass dot for the ENTIRE wooden block (point of application of P)
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(ox, actualCenterY, 3.6, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();

            // Center of buoyancy dot for the SUBMERGED part (point of application of FA)
            if (subPx > 4) {
              ctx.fillStyle = '#0284c7';
              ctx.beginPath(); ctx.arc(ox, subCenterY, 3.6, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
            }
            ctx.restore();

            // ---- TRUE DIMENSION CALLOUTS (EDGE LENGTH & SUBMERGED DEPTH) ----
            ctx.save();
            ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.textAlign = 'center';
            // Top edge dimension
            const dimY = Math.max(by + 16, actualTop - 10);
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(boxLeft, dimY); ctx.lineTo(boxLeft + boxPx, dimY);
            ctx.moveTo(boxLeft, dimY - 3); ctx.lineTo(boxLeft, dimY + 3);
            ctx.moveTo(boxLeft + boxPx, dimY - 3); ctx.lineTo(boxLeft + boxPx, dimY + 3);
            ctx.stroke();
            ctx.fillStyle = col.dim;
            ctx.fillText(`a = ${fmt(edgeCm, 1)} cm`, ox, dimY - 6);

            // Left-side submerged depth bracket
            if (subPx > 8) {
              const subCm = edgeCm * subFrac;
              const brX = boxLeft - 12;
              ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(brX, subTop); ctx.lineTo(brX, boxBot);
              ctx.moveTo(brX - 3, subTop); ctx.lineTo(brX + 3, subTop);
              ctx.moveTo(brX - 3, boxBot); ctx.lineTo(brX + 3, boxBot);
              ctx.stroke();
              ctx.fillStyle = '#0369a1';
              ctx.textAlign = 'right';
              ctx.fillText(__t('s.ps_arch_h_sub', fmt(subCm, 1)), brX - 6, subCenterY + 3);
            }
            ctx.restore();

            // ---- FORCE VECTORS: P AT WHOLE-BLOCK CENTER, FA AT SUBMERGED-PART CENTER ----
            const P = dObj * V * g;
            const FA = dLiq * V * subFrac * g;
            const maxF = Math.max(P, FA, 1);
            const maxLen = 86;
            const pLen = clamp((P / maxF) * maxLen, 20, maxLen);
            const faLen = clamp((FA / maxF) * maxLen, 16, maxLen);

            // P acts downward from center of ENTIRE wooden block
            drawArrow(ctx, ox - 10, actualCenterY, ox - 10, Math.min(by + bh + 22, actualCenterY + pLen), col.coral, 2.8, 8, 'P', true);
            // FA acts upward from center of SUBMERGED portion
            if (FA > 0.05) {
              drawArrow(ctx, ox + 10, subCenterY, ox + 10, Math.max(18, subCenterY - faLen), '#0284c7', 2.8, 8, 'F_A', true);
            }

            // State label & real-time readouts
            const isNeutral = Math.abs(dObj - dLiq) < 0.5;
            const state = dObj < dLiq && !isNeutral ? __t('s.a35e5d53') : dObj > dLiq && !isNeutral ? __t('s.67bf7f17') : __t('s.f1039af9');
            const stColor = state === __t('s.a35e5d53') ? col.accent : state === __t('s.67bf7f17') ? col.coral : col.amber;
            drawLabel(ctx, __t('s.ps_arch_block_title', state, fmt(edgeCm, 1), fmt(V * 1000, 1)), w / 2, 26, stColor, false, 'center');
            drawLabel(ctx, __t('s.ps_arch_dots_legend'), w / 2, by + bh + 34, col.dim, false, 'center');

            api.setReadout('P', `${fmt(P, 2)} N`, col.coral);
            api.setReadout('FA', `${fmt(FA, 2)} N`, col.cyan);
            api.setReadout('subPct', `${fmt(subFrac * 100, 0)}% (${fmt(V * subFrac * 1000, 2)} L)`, '#0369a1');
            api.setReadout('state', state, stColor);
            api.setStatus(__t('s.ps_arch_status', state, dObj, dLiq, fmt(V * subFrac * 1000, 2), fmt(V * 1000, 1), fmt(subFrac * 100, 0)));
          }
        };
      }
    },

    // ---------- 5. PHẢN XẠ ÁNH SÁNG & GƯƠNG PHẲNG ----------
    {
      id: 'reflection', grade: 'KHTN', topic: __t('s.851beeac'),
      title: __t('s.5527ddc9'),
      hint: __t('s.0c50cc4a'),
      formulas: [__t('s.3318371a'), __t('s.cd58d904')],
      guide: __t('s.1e59404f'),
      create(api) {
        let incDeg = 40, dragS = false;
        const sI = api.addSlider({ label: __t('s.479aeb1b'), min: 0, max: 82, step: 0.5, value: incDeg, unit: '°', onChange: v => incDeg = v });
        api.addReadout('i', __t('s.903655c5'));
        api.addReadout('ip', __t('s.d2eca837'));
        return {
          reset() { incDeg = 40; sI.set(40); },
          update() {},
          onPointerDown(x, y, w, h) {
            if (y < h * 0.50) {
              dragS = true;
              incDeg = clamp(rad2deg(Math.atan2(w / 2 - x, Math.max(10, h * 0.50 - y))), 0, 82);
              sI.set(incDeg);
            }
          },
          onPointerMove(x, y, w, h) {
            if (!dragS) return;
            incDeg = clamp(rad2deg(Math.atan2(w / 2 - x, Math.max(10, h * 0.50 - y))), 0, 82);
            sI.set(incDeg);
          },
          onPointerUp() { dragS = false; },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w / 2, my = h * 0.50, mW = Math.min(500, w - 76);

            // Plane mirror with silvered hatched back
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(cx - mW / 2, my); ctx.lineTo(cx + mW / 2, my); ctx.stroke();
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1.2;
            for (let hx = cx - mW / 2 + 8; hx < cx + mW / 2; hx += 14) {
              ctx.beginPath(); ctx.moveTo(hx, my); ctx.lineTo(hx - 9, my + 12); ctx.stroke();
            }

            // Normal line IN
            ctx.save(); ctx.strokeStyle = col.dim; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(cx, my - 190); ctx.lineTo(cx, my); ctx.stroke(); ctx.restore();
            drawLabel(ctx, 'N', cx + 8, my - 186, col.dim, false, 'left');
            drawLabel(ctx, 'I', cx, my + 24, col.dim, false, 'center');

            const rad = deg2rad(incDeg), L = Math.min(168, h * 0.36);
            const sx = cx - Math.sin(rad) * L, sy = my - Math.cos(rad) * L;
            const rx = cx + Math.sin(rad) * L, ry = my - Math.cos(rad) * L;
            // Exact geometric mirror symmetry: S' has same distance behind the mirror as S in front
            const sPx = sx, sPy = my + (my - sy);

            // Incident & Reflected rays
            ctx.strokeStyle = col.amber; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(cx, my); ctx.stroke();
            drawArrow(ctx, lerp(sx, cx, 0.35), lerp(sy, my, 0.35), lerp(sx, cx, 0.58), lerp(sy, my, 0.58), col.amber, 3, 8);

            ctx.strokeStyle = col.accent; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(cx, my); ctx.lineTo(rx, ry); ctx.stroke();
            drawArrow(ctx, lerp(cx, rx, 0.42), lerp(my, ry, 0.42), lerp(cx, rx, 0.66), lerp(my, ry, 0.66), col.accent, 3, 8);

            // Perpendicular symmetry line S -> mirror -> S' + right-angle tick
            ctx.save(); ctx.strokeStyle = col.dim; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sPx, sPy); ctx.stroke();
            ctx.setLineDash([]);
            ctx.strokeRect(sx, my - 9, 9, 9);
            // Dashed backward extension of the reflected ray straight to virtual image S'
            ctx.strokeStyle = col.violet; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(cx, my); ctx.lineTo(sPx, sPy); ctx.stroke(); ctx.restore();
            const drawBeachBall = (bx, by, r, alpha = 1) => {
              ctx.save();
              ctx.globalAlpha = alpha;
              const segColors = ['#ef4444', '#facc15', '#3b82f6', '#ffffff', '#10b981', '#f97316'];
              for (let i = 0; i < 6; i++) {
                ctx.fillStyle = segColors[i];
                ctx.beginPath();
                ctx.moveTo(bx, by);
                ctx.arc(bx, by, r, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
                ctx.closePath();
                ctx.fill();
              }
              // Gloss highlight & rim
              const gl = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, 1, bx, by, r);
              gl.addColorStop(0, 'rgba(255,255,255,0.55)'); gl.addColorStop(0.55, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(15,23,42,0.25)');
              ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bx, by, r * 0.22, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            };
            drawBeachBall(sx, sy, 18, 1);
            drawLabel(ctx, __t('s.8d17067f'), sx - 26, sy, col.amber, false, 'right');
            drawBeachBall(sPx, sPy, 18, 0.45);
            ctx.save(); ctx.strokeStyle = col.violet; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(sPx, sPy, 20, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
            drawLabel(ctx, __t('s.92f9b4f2'), sPx - 28, sPy, col.violet, false, 'right');

            // Angle arcs
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(cx, my, 44, -Math.PI / 2 - rad, -Math.PI / 2); ctx.stroke();
            drawLabel(ctx, `i=${fmt(incDeg,0)}°`, cx - Math.sin(rad / 2) * 58, my - Math.cos(rad / 2) * 58, col.amber, false, 'center');
            ctx.strokeStyle = col.accent; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(cx, my, 44, -Math.PI / 2, -Math.PI / 2 + rad); ctx.stroke();
            drawLabel(ctx, `i′=${fmt(incDeg,0)}°`, cx + Math.sin(rad / 2) * 58, my - Math.cos(rad / 2) * 58, col.accent, false, 'center');

            api.setReadout('i', `${fmt(incDeg, 1)}°`, col.amber);
            api.setReadout('ip', `${fmt(incDeg, 1)}°`, col.accent);
            api.setStatus(__t('s.da8a4fbf', fmt(incDeg, 1)));
          }
        };
      }
    }

    ,
    {
      id: 'prism', grade: 'KHTN', topic: __t('s.ea1d6630'),
      title: __t('s.edb1d33d'),
      hint: __t('s.36221a2d'),
      formulas: ['n₁·sin(i) = n₂·sin(r)', 'D = i₁ + i₂ − A', __t('s.fadf15e4')],
      guide: __t('s.3eddc4a4'),
      create(api) {
        let mode = 'white', incDeg = 48, showScreen = true, showNormal = true, dragLamp = false;
        const sMode = api.addSelect({ label: __t('s.5876bd81'), value: mode, options: [
          { value: 'white', label: __t('s.bbda5e81') },
          { value: 'red', label: __t('s.46fdfd08') },
          { value: 'violet', label: __t('s.ceba29fe') }
        ], onChange: v => mode = v });
        const sI = api.addSlider({ label: __t('s.479aeb1b'), min: 28, max: 75, step: 1, value: incDeg, unit: '°', decimals: 0, onChange: v => incDeg = v });
        api.addButtons([
          { label: __t('s.b2d313b1'), onClick: () => { incDeg = 35; sI.set(35); } },
          { label: __t('s.a9494362'), primary: true, onClick: () => { incDeg = 49; sI.set(49); } },
          { label: __t('s.69afa6eb'), onClick: () => { incDeg = 68; sI.set(68); } }
        ]);
        api.addToggle({ label: __t('s.02122ad5'), checked: true, onChange: v => showNormal = v });
        api.addToggle({ label: __t('s.e948a1ec'), checked: true, onChange: v => showScreen = v });
        api.addReadout('dRed', __t('s.023ef5aa'));
        api.addReadout('dVio', __t('s.99aa35cc'));
        api.addReadout('spread', __t('s.784a431a'));

        const Adeg = 60, A = deg2rad(Adeg);
        // Slightly exaggerated dispersion for crisp classroom visibility while obeying exact Snell's law
        const spectrumAll = [
          { name: __t('s.2eb7503e'),   n: 1.500, c: '#ef4444' },
          { name: 'Cam',  n: 1.522, c: '#f97316' },
          { name: __t('s.27d57aed'), n: 1.545, c: '#facc15' },
          { name: __t('s.51b47fc9'),  n: 1.572, c: '#22c55e' },
          { name: 'Lam',  n: 1.602, c: '#3b82f6' },
          { name: __t('s.4090abfe'), n: 1.630, c: '#6366f1' },
          { name: __t('s.684e5966'),  n: 1.660, c: '#a855f7' }
        ];

        function traceRay(n) {
          const i1 = deg2rad(incDeg);
          const sinR1 = Math.sin(i1) / n;
          if (Math.abs(sinR1) >= 1) return null;
          const r1 = Math.asin(sinR1);
          const r2 = A - r1;
          const sinI2 = n * Math.sin(r2);
          if (Math.abs(sinI2) >= 1) return { r1, r2, tir: true };
          const i2 = Math.asin(sinI2);
          const dev = i1 + i2 - A;
          return { r1, r2, i2, dev, tir: false };
        }

        function drawFlashlight(ctx, x, y, ang, beamColor) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang);
          // Ambient bulb glow at lens mouth
          const gGlow = ctx.createRadialGradient(18, 0, 2, 18, 0, 38);
          gGlow.addColorStop(0, beamColor);
          gGlow.addColorStop(0.35, beamColor === '#f8fafc' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.18)');
          gGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gGlow;
          ctx.beginPath(); ctx.arc(18, 0, 38, 0, Math.PI * 2); ctx.fill();

          // End cap
          ctx.fillStyle = '#1e293b';
          drawRoundRect(ctx, -56, -9.5, 10, 19, 4); ctx.fill();
          // Metallic cylindrical body
          const bG = ctx.createLinearGradient(0, -10.5, 0, 10.5);
          bG.addColorStop(0, '#475569'); bG.addColorStop(0.32, '#cbd5e1'); bG.addColorStop(0.68, '#64748b'); bG.addColorStop(1, '#1e293b');
          ctx.fillStyle = bG;
          drawRoundRect(ctx, -48, -10, 44, 20, 3); ctx.fill();
          // Knurled grip rings
          ctx.strokeStyle = 'rgba(15,23,42,0.45)'; ctx.lineWidth = 1.6;
          for (const rx of [-38, -32, -26]) {
            ctx.beginPath(); ctx.moveTo(rx, -9.5); ctx.lineTo(rx, 9.5); ctx.stroke();
          }
          // Glowing red switch button
          ctx.fillStyle = '#ef4444';
          drawRoundRect(ctx, -20, -12.5, 11, 4.5, 2); ctx.fill();
          // Flared aluminum reflector head
          const hG = ctx.createLinearGradient(0, -16, 0, 16);
          hG.addColorStop(0, '#334155'); hG.addColorStop(0.35, '#94a3b8'); hG.addColorStop(1, '#0f172a');
          ctx.fillStyle = hG;
          ctx.beginPath();
          ctx.moveTo(-6, -10.5); ctx.lineTo(14, -17.5); ctx.lineTo(14, 17.5); ctx.lineTo(-6, 10.5);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.2; ctx.stroke();
          // Bright glass lens
          ctx.fillStyle = beamColor;
          ctx.beginPath(); ctx.ellipse(14, 0, 4.2, 14.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.restore();
        }

        return {
          reset() { mode = 'white'; incDeg = 48; sMode.set('white'); sI.set(48); },
          update() {},
          onPointerDown(x, y, w) { if (x < w * 0.44) dragLamp = true; },
          onPointerMove(x, y, w, h) {
            if (!dragLamp) return;
            const side = Math.min(w * 0.27, h * 0.56);
            const hTri = side * Math.sqrt(3) / 2;
            const cx = w * 0.44, cy = h * 0.53;
            const pTop = { x: cx, y: cy - hTri * 0.58 };
            const pL = { x: cx - side * 0.5, y: cy + hTri * 0.42 };
            const E1 = { x: lerp(pTop.x, pL.x, 0.52), y: lerp(pTop.y, pL.y, 0.52) };
            const angToLamp = Math.atan2(y - E1.y, x - E1.x);
            const nLeftOut = deg2rad(-150);
            let diff = rad2deg(nLeftOut - angToLamp);
            while (diff > 180) diff -= 360;
            while (diff < -180) diff += 360;
            incDeg = Math.round(clamp(diff, 28, 75));
            sI.set(incDeg);
          },
          onPointerUp() { dragLamp = false; },
          draw(ctx, w, h) {
            const col = C();
            // Dark optical bench backdrop for crisp glowing rainbow
            const bg = ctx.createRadialGradient(w * 0.45, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.72);
            bg.addColorStop(0, '#131c31'); bg.addColorStop(1, '#050811');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

            // Exact equilateral glass prism (A = 60°)
            const side = Math.min(w * 0.27, h * 0.56);
            const hTri = side * Math.sqrt(3) / 2;
            const cx = w * 0.44, cy = h * 0.53;
            const pTop = { x: cx, y: cy - hTri * 0.58 };
            const pL   = { x: cx - side * 0.5, y: cy + hTri * 0.42 };
            const pR   = { x: cx + side * 0.5, y: cy + hTri * 0.42 };

            // Exact normal angles in screen coordinates (+x right, +y down)
            const nLeftOut  = deg2rad(-150); // points up-left
            const nLeftIn   = deg2rad(30);   // points down-right (into glass)
            const nRightOut = deg2rad(-30);  // points up-right (out of glass)

            // Entry point on left face
            const tEntry = 0.52;
            const E1 = { x: lerp(pTop.x, pL.x, tEntry), y: lerp(pTop.y, pL.y, tEntry) };

            // Screen E stand
            const scrX = Math.min(w - 58, cx + side * 1.48);
            if (showScreen) {
              ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
              drawRoundRect(ctx, scrX, 34, 18, h - 68, 4); ctx.fill(); ctx.stroke();
              drawLabel(ctx, __t('s.164023ca'), scrX + 9, 20, '#cbd5e1', false, 'center');
            }

            // Glass prism body with crisp bevel & specular sheen
            const pG = ctx.createLinearGradient(pL.x, pTop.y, pR.x, pR.y);
            pG.addColorStop(0, 'rgba(186,230,253,0.22)');
            pG.addColorStop(0.45, 'rgba(224,242,254,0.08)');
            pG.addColorStop(1, 'rgba(56,189,248,0.24)');
            ctx.fillStyle = pG; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pR.x, pR.y); ctx.lineTo(pL.x, pL.y); ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Internal glass glint line
            ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(lerp(pTop.x, pL.x, 0.14) + 5, lerp(pTop.y, pL.y, 0.14) + 3);
            ctx.lineTo(lerp(pTop.x, pL.x, 0.72) + 5, lerp(pTop.y, pL.y, 0.72) + 3);
            ctx.stroke();
            drawLabel(ctx, 'A = 60°', pTop.x, pTop.y - 16, '#94a3b8', false, 'center');

            // Normal line at E1
            if (showNormal) {
              ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.5)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.25;
              ctx.beginPath();
              ctx.moveTo(E1.x + Math.cos(nLeftOut) * 68, E1.y + Math.sin(nLeftOut) * 68);
              ctx.lineTo(E1.x + Math.cos(nLeftIn) * 78, E1.y + Math.sin(nLeftIn) * 78);
              ctx.stroke(); ctx.restore();
            }

            // Incoming ray propagation angle: nLeftIn - incDeg (bends UP-RIGHT toward prism)
            const inPropAng = nLeftIn - deg2rad(incDeg);
            const srcDist = Math.min(205, E1.x - 68);
            const srcX = E1.x - Math.cos(inPropAng) * Math.max(95, srcDist);
            const srcY = E1.y - Math.sin(inPropAng) * Math.max(95, srcDist);
            const inColor = mode === 'white' ? '#f8fafc' : (mode === 'red' ? '#ef4444' : '#a855f7');

            // Glowing collimated incoming beam
            ctx.save();
            ctx.strokeStyle = inColor; ctx.lineWidth = mode === 'white' ? 4.8 : 3.2;
            ctx.shadowColor = inColor; ctx.shadowBlur = 12;
            ctx.beginPath(); ctx.moveTo(srcX + Math.cos(inPropAng) * 14, srcY + Math.sin(inPropAng) * 14); ctx.lineTo(E1.x, E1.y); ctx.stroke();
            ctx.restore();

            // Beautiful realistic flashlight!
            drawFlashlight(ctx, srcX, srcY, inPropAng, inColor);

            // Angle arc for i
            ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(E1.x, E1.y, 38, nLeftOut - deg2rad(incDeg), nLeftOut); ctx.stroke();
            drawLabel(ctx, `i=${incDeg}°`, E1.x + Math.cos(nLeftOut - deg2rad(incDeg) * 0.5) * 52, E1.y + Math.sin(nLeftOut - deg2rad(incDeg) * 0.5) * 52, '#fbbf24', false, 'center');

            // Intersection helper with right face (pTop -> pR)
            function intersectRight(ox, oy, dx, dy) {
              const rx = pR.x - pTop.x, ry = pR.y - pTop.y;
              const det = dx * ry - dy * rx;
              if (Math.abs(det) < 1e-6) return null;
              const t = ((pTop.x - ox) * ry - (pTop.y - oy) * rx) / det;
              return { x: ox + t * dx, y: oy + t * dy };
            }

            // Continuous Cauchy-like wavelength dispersion (700 nm Đỏ -> 380 nm Tím)
            const nFromLambda = (nm) => {
              const u = (700 - nm) / (700 - 380); // 0 = red, 1 = violet
              return 1.500 + 0.160 * Math.pow(u, 1.18);
            };
            const samples = mode === 'white'
              ? Array.from({ length: 48 }, (_, idx) => {
                  const nm = lerp(700, 380, idx / 47);
                  return { nm, n: nFromLambda(nm), c: wavelengthToRGB(nm) };
                })
              : (mode === 'red'
                  ? [{ nm: 680, n: nFromLambda(680), c: '#ef4444' }]
                  : [{ nm: 400, n: nFromLambda(400), c: '#a855f7' }]);

            // Collect exit rays to paint a truly continuous glowing rainbow fan & screen band
            const fanPts = [];
            samples.forEach((sp, idx) => {
              const res = traceRay(sp.n);
              if (!res) return;
              const insideAng = nLeftIn - res.r1;
              const E2 = intersectRight(E1.x, E1.y, Math.cos(insideAng), Math.sin(insideAng));
              if (!E2) return;

              // Draw continuous fan inside the glass prism
              ctx.save();
              ctx.strokeStyle = sp.c;
              ctx.lineWidth = mode === 'white' ? 2.6 : 3.4;
              ctx.globalAlpha = mode === 'white' ? 0.55 : 0.92;
              ctx.beginPath(); ctx.moveTo(E1.x, E1.y); ctx.lineTo(E2.x, E2.y); ctx.stroke();

              if (!res.tir) {
                const outAng = nRightOut + res.i2;
                const dX = Math.cos(outAng), dY = Math.sin(outAng);
                const tEnd = showScreen && dX > 0.05 ? (scrX - E2.x) / dX : 380;
                const endX = E2.x + dX * tEnd, endY = E2.y + dY * tEnd;
                fanPts.push({ E2, endX, endY, sp });

                ctx.lineWidth = mode === 'white' ? 3.8 : 3.4;
                ctx.globalAlpha = mode === 'white' ? 0.62 : 0.95;
                if (mode !== 'white' || idx === 0 || idx === samples.length - 1) {
                  ctx.shadowColor = sp.c; ctx.shadowBlur = 8;
                }
                ctx.beginPath(); ctx.moveTo(E2.x, E2.y); ctx.lineTo(endX, endY); ctx.stroke();
                ctx.shadowBlur = 0;

                // Continuous glowing spectrum band on screen E
                if (showScreen && endY > 38 && endY < h - 38) {
                  ctx.globalAlpha = mode === 'white' ? 0.95 : 1.0;
                  ctx.fillStyle = sp.c;
                  ctx.fillRect(scrX + 1, endY - (mode === 'white' ? 3.5 : 5), 16, mode === 'white' ? 7 : 10);
                }
              }
              ctx.restore();
            });

            // Smooth labels along the continuous spectrum on screen E
            if (showScreen && mode === 'white' && fanPts.length >= 2) {
              const first = fanPts[0], mid = fanPts[Math.floor(fanPts.length / 2)], last = fanPts[fanPts.length - 1];
              if (first.endY > 38 && first.endY < h - 38) drawLabel(ctx, __t('s.1b9a0def'), scrX + 26, first.endY, '#ef4444', false, 'left');
              if (mid.endY > 38 && mid.endY < h - 38) drawLabel(ctx, __t('s.3560316d'), scrX + 26, mid.endY, '#22c55e', false, 'left');
              if (last.endY > 38 && last.endY < h - 38) drawLabel(ctx, __t('s.73dbfef6'), scrX + 26, last.endY, '#a855f7', false, 'left');
            }

            // Right face normal line at first exit point
            if (showNormal && fanPts.length > 0) {
              const E2m = fanPts[Math.floor(fanPts.length / 2)].E2;
              ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(E2m.x - Math.cos(nRightOut) * 48, E2m.y - Math.sin(nRightOut) * 48);
              ctx.lineTo(E2m.x + Math.cos(nRightOut) * 68, E2m.y + Math.sin(nRightOut) * 68);
              ctx.stroke(); ctx.restore();
            }

            const tR = traceRay(1.500), tV = traceRay(1.660);
            const dR = tR && !tR.tir ? rad2deg(tR.dev) : null;
            const dV = tV && !tV.tir ? rad2deg(tV.dev) : null;
            api.setReadout('dRed', dR !== null ? `${fmt(dR, 1)}°` : 'PXTP', '#ef4444');
            api.setReadout('dVio', dV !== null ? `${fmt(dV, 1)}°` : 'PXTP', '#a855f7');
            api.setReadout('spread', (dR !== null && dV !== null) ? `${fmt(Math.abs(dV - dR), 2)}°` : '—', '#facc15');
            api.setStatus(mode === 'white'
              ? __t('s.8adf68fb')
              : __t('s.c9410b4b'));
          }
        };
      }
    },
    {
      id: 'ohm', grade: 'KHTN', topic: __t('s.e2620ad0'),
      title: __t('s.a6be0f32'),
      hint: __t('s.635fa68e'),
      formulas: ['I = U / R', 'R = ρ · ℓ / S', 'P = U · I = I²R'],
      guide: __t('s.a2d46f50'),
      create(api) {
        let mode = 'ohm', viewStyle = 'schematic', U = 6, R = 12, mat = 'cu', len = 4, area = 0.5, pts = [];
        let closed = true, animT = 0;
        const mats = {
          cu: { name: __t('s.d119c4a9'), rho: 1.7e-8, color: '#d97706' },
          al: { name: __t('s.7dbf3a1c'), rho: 2.8e-8, color: '#94a3b8' },
          ni: { name: 'Nicrom (NiCr)', rho: 1.1e-6, color: '#64748b' }
        };
        api.addSelect({ label: __t('s.cb96ca67'), value: mode, options: [
          { value: 'ohm', label: __t('s.96c5dea2') },
          { value: 'wire', label: __t('s.65fa11e4') }
        ], onChange: v => { mode = v; pts = []; } });
        api.addSelect({ label: __t('s.0597f934'), value: viewStyle, options: [
          { value: 'schematic', label: __t('s.d41d254e') },
          { value: 'realistic', label: __t('s.4d72b950') }
        ], onChange: v => viewStyle = v });
        api.addToggle({ label: __t('s.e1ec182c'), checked: true, onChange: v => closed = v });
        api.addSlider({ label: __t('s.13f35e3b'), min: 0, max: 12, step: 0.5, value: U, unit: 'V', onChange: v => U = v });
        api.addSlider({ label: __t('s.3f30bf85'), min: 3, max: 30, step: 1, value: R, unit: 'Ω', decimals: 0, onChange: v => { R = v; pts = []; } });
        api.addSelect({ label: __t('s.3a987f20'), value: mat, options: [
          { value: 'cu', label: __t('s.d8566910') },
          { value: 'al', label: __t('s.e20dba0b') },
          { value: 'ni', label: 'Nicrom (ρ = 1,1·10⁻⁶ Ω·m)' }
        ], onChange: v => mat = v });
        api.addSlider({ label: __t('s.5a907033'), min: 1, max: 10, step: 0.5, value: len, unit: 'm', onChange: v => len = v });
        api.addSlider({ label: __t('s.7c4ce914'), min: 0.1, max: 2.0, step: 0.1, value: area, unit: 'mm²', onChange: v => area = v });
        api.addButtons([
          { label: __t('s.3cc18cc4'), primary: true, onClick: () => {
            const curR = mode === 'ohm' ? R : (mats[mat].rho * len) / (area * 1e-6);
            if (closed) pts.push({ u: U, i: U / Math.max(0.05, curR) });
          }},
          { label: __t('s.cc8da338'), onClick: () => pts = [] }
        ]);
        api.addReadout('R', __t('s.53c26b8a'));
        api.addReadout('I', __t('s.d6008b52'));
        api.addReadout('P', __t('s.d7c0244f'));

        function drawAnalogDial(ctx, cx, cy, r, letter, val, maxVal, color, unit) {
          const col = C();
          ctx.save();
          ctx.fillStyle = col.panel; ctx.strokeStyle = color; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Scale arc & ticks
          const a0 = Math.PI * 0.80, a1 = Math.PI * 2.20;
          for (let i = 0; i <= 6; i++) {
            const a = lerp(a0, a1, i / 6);
            ctx.strokeStyle = col.dim; ctx.lineWidth = i % 2 === 0 ? 1.8 : 1;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
            ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
            ctx.stroke();
          }
          const frac = clamp(val / Math.max(0.1, maxVal), 0, 1);
          const ang = lerp(a0, a1, frac);
          drawArrow(ctx, cx, cy, cx + Math.cos(ang) * (r - 7), cy + Math.sin(ang) * (r - 7), col.coral, 2.2, 5.5);
          ctx.fillStyle = color; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(letter, cx, cy - r * 0.34);
          ctx.fillStyle = col.text; ctx.font = 'bold 9.5px monospace';
          ctx.fillText(`${fmt(val, val >= 10 ? 1 : 2)}${unit}`, cx, cy + r * 0.56);
          ctx.restore();
        }

        return {
          reset() { U = 6; R = 12; closed = true; pts = []; },
          update(dt) { animT += dt; },
          draw(ctx, w, h) {
            const col = C();
            const curR = mode === 'ohm' ? R : (mats[mat].rho * len) / (area * 1e-6);
            const curI = closed ? (U / Math.max(0.01, curR)) : 0;
            const leftW = Math.min(315, w * 0.45);

            drawBoxPanel(ctx, 18, 18, leftW, h - 36, mode === 'ohm' ? (viewStyle === 'schematic' ? __t('s.765068ba') : __t('s.e94b240a')) : __t('s.ef6d8043'));
            const cx = 18 + leftW / 2, cy = h * 0.52;

            if (mode === 'ohm') {
              const rx = Math.min(104, leftW * 0.35), ry = Math.min(102, h * 0.25);
              // Main copper loop
              ctx.strokeStyle = col.axis; ctx.lineWidth = 3;
              ctx.strokeRect(cx - rx, cy - ry, rx * 2, ry * 2);

              // Voltmeter wired in parallel above resistor R
              const vx = cx, vy = cy - ry - 48;
              ctx.save(); ctx.strokeStyle = col.violet; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(cx - 52, cy - ry); ctx.lineTo(cx - 52, vy); ctx.lineTo(vx - 24, vy);
              ctx.moveTo(vx + 24, vy); ctx.lineTo(cx + 52, vy); ctx.lineTo(cx + 52, cy - ry);
              ctx.stroke(); ctx.restore();
              drawAnalogDial(ctx, vx, vy, 24, 'V', closed ? U : 0, 12, col.violet, 'V');

              // Animated drifting electrons along loop
              if (closed && curI > 0.01) {
                const phase = (animT * curI * 0.35) % 1;
                ctx.fillStyle = col.cyan;
                for (let i = 0; i < 16; i++) {
                  const u = (i / 16 + phase) % 1;
                  let px, py;
                  if (u < 0.25) { px = lerp(cx - rx, cx + rx, u * 4); py = cy - ry; }
                  else if (u < 0.50) { px = cx + rx; py = lerp(cy - ry, cy + ry, (u - 0.25) * 4); }
                  else if (u < 0.75) { px = lerp(cx + rx, cx - rx, (u - 0.50) * 4); py = cy + ry; }
                  else { px = cx - rx; py = lerp(cy + ry, cy - ry, (u - 0.75) * 4); }
                  ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill();
                }
              }

              // Resistor at top (schematic IEC rectangle vs realistic color-banded ceramic)
              ctx.fillStyle = col.panel; ctx.fillRect(cx - 38, cy - ry - 15, 76, 30);
              if (viewStyle === 'schematic') {
                drawRoundRect(ctx, cx - 34, cy - ry - 13, 68, 26, 2);
                ctx.fillStyle = col.panel; ctx.fill();
                ctx.strokeStyle = col.accent; ctx.lineWidth = 2.4; ctx.stroke();
                drawLabel(ctx, `R = ${fmt(curR, 0)} Ω`, cx, cy - ry, col.accent, false, 'center');
              } else {
                const rG = ctx.createLinearGradient(0, cy - ry - 14, 0, cy - ry + 14);
                rG.addColorStop(0, '#fef3c7'); rG.addColorStop(0.5, '#d6b27a'); rG.addColorStop(1, '#785a2e');
                ctx.fillStyle = rG;
                drawRoundRect(ctx, cx - 36, cy - ry - 14, 72, 28, 7); ctx.fill();
                ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.6; ctx.stroke();
                ['#dc2626', '#7c3aed', '#f59e0b', '#ca8a04'].forEach((bc, bi) => {
                  ctx.fillStyle = bc; ctx.fillRect(cx - 22 + bi * 13, cy - ry - 13, 5, 26);
                });
                drawLabel(ctx, `R = ${fmt(curR, 0)} Ω`, cx, cy - ry + 26, col.accent, false, 'center');
              }

              // Ammeter on right branch (schematic circle A vs analog dial)
              if (viewStyle === 'schematic') {
                ctx.fillStyle = col.panel; ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.4;
                ctx.beginPath(); ctx.arc(cx + rx, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                drawLabel(ctx, 'A', cx + rx, cy - 6, col.cyan, false, 'center');
                ctx.fillStyle = col.text; ctx.font = 'bold 9.5px monospace'; ctx.textAlign = 'center';
                ctx.fillText(`${fmt(curI,2)}A`, cx + rx, cy + 9);
              } else {
                drawAnalogDial(ctx, cx + rx, cy, 26, 'A', curI, Math.max(1.5, 12 / Math.max(1, curR)), col.cyan, 'A');
              }

              // Switch K on left branch (seamless col.panel background — no white patch!)
              ctx.fillStyle = col.panel; ctx.fillRect(cx - rx - 14, cy - 22, 28, 44);
              ctx.strokeStyle = closed ? col.accent : col.coral; ctx.lineWidth = 3.2;
              ctx.beginPath(); ctx.moveTo(cx - rx, cy - 18); ctx.lineTo(closed ? cx - rx : cx - rx + 18, cy + 18); ctx.stroke();
              ctx.fillStyle = col.text;
              ctx.beginPath(); ctx.arc(cx - rx, cy - 18, 3.5, 0, Math.PI * 2); ctx.arc(cx - rx, cy + 18, 3.5, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, closed ? __t('s.995e877e') : __t('s.8b522737'), cx - rx - 12, cy, closed ? col.accent : col.coral, false, 'right');

              // Power Source at bottom (schematic long/short plates vs realistic DC box)
              if (viewStyle === 'schematic') {
                ctx.fillStyle = col.panel; ctx.fillRect(cx - 22, cy + ry - 18, 44, 36);
                ctx.strokeStyle = col.amber; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(cx - 8, cy + ry - 16); ctx.lineTo(cx - 8, cy + ry + 16); ctx.stroke();
                ctx.lineWidth = 5;
                ctx.beginPath(); ctx.moveTo(cx + 8, cy + ry - 9); ctx.lineTo(cx + 8, cy + ry + 9); ctx.stroke();
                drawLabel(ctx, '+', cx - 22, cy + ry - 14, col.coral, false, 'center');
                drawLabel(ctx, '−', cx + 22, cy + ry - 14, col.cyan, false, 'center');
                drawLabel(ctx, `U = ${fmt(U, 1)} V`, cx, cy + ry + 26, col.amber, false, 'center');
              } else {
                drawRoundRect(ctx, cx - 44, cy + ry - 18, 88, 36, 6);
                ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.strokeStyle = col.amber; ctx.lineWidth = 2; ctx.stroke();
                ctx.fillStyle = '#fef08a'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(`${fmt(U, 1)} V`, cx, cy + ry);
                drawLabel(ctx, '+', cx - 54, cy + ry - 10, col.coral, false, 'center');
                drawLabel(ctx, '−', cx + 54, cy + ry - 10, col.cyan, false, 'center');
              }
            } else {
              // 3D Metallic Conductor Cylinder with animated electrons
              const wPx = 64 + (len / 10) * (leftW - 108);
              const hPx = 18 + (area / 2.0) * 52;
              const wGrad = ctx.createLinearGradient(0, cy - hPx / 2, 0, cy + hPx / 2);
              wGrad.addColorStop(0, '#f8fafc'); wGrad.addColorStop(0.32, mats[mat].color); wGrad.addColorStop(1, '#1e293b');
              ctx.fillStyle = wGrad;
              drawRoundRect(ctx, cx - wPx / 2, cy - hPx / 2, wPx, hPx, 6); ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
              // Cross-section ellipse S on right end
              ctx.fillStyle = 'rgba(254,240,138,0.45)';
              ctx.beginPath(); ctx.ellipse(cx + wPx / 2 - 2, cy, 8, hPx / 2 - 1, 0, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6; ctx.stroke();
              // Animated electrons drifting inside cylinder
              if (closed && curI > 0.001) {
                const spd = clamp(curI * 0.6, 0.25, 2.5);
                ctx.fillStyle = '#38bdf8';
                for (let i = 0; i < 14; i++) {
                  const u = ((i / 14) + animT * spd * 0.35) % 1;
                  const ex = cx - wPx / 2 + 8 + u * (wPx - 16);
                  const ey = cy + ((i % 3) - 1) * (hPx * 0.22);
                  ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, Math.PI * 2); ctx.fill();
                }
              }
              // Length dimension caliper bar below wire
              const dimY = cy + hPx / 2 + 26;
              drawArrow(ctx, cx, dimY, cx - wPx / 2, dimY, col.cyan, 1.6, 6);
              drawArrow(ctx, cx, dimY, cx + wPx / 2, dimY, col.cyan, 1.6, 6);
              drawLabel(ctx, `ℓ = ${fmt(len, 1)} m`, cx, dimY + 18, col.cyan, false, 'center');
              drawLabel(ctx, mats[mat].name, cx, cy - hPx / 2 - 24, mats[mat].color, false, 'center');
              drawLabel(ctx, `S = ${fmt(area, 1)} mm²  •  R = ${fmt(curR, 2)} Ω`, cx, dimY + 38, col.text, false, 'center');
            }

            // RIGHT PANEL: FULLY NUMBERED, GRIDDED I-U GRAPH
            const gx = 32 + leftW, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.8719755a'));
            const ox = gx + 58, oy = h - 54, pw = gw - 80, ph = h - 108;
            const rawMaxI = 12 / Math.max(0.5, curR);
            const yStep = rawMaxI <= 1 ? 0.2 : rawMaxI <= 2.5 ? 0.5 : rawMaxI <= 5 ? 1 : 2;
            const iMax = Math.ceil((rawMaxI * 1.15) / yStep) * yStep;

            const mx = u => ox + (u / 12) * (pw - 12);
            const my = i => oy - (clamp(i, 0, iMax) / iMax) * (ph - 12);

            // Gridlines & explicit numeric axis ticks
            ctx.save();
            ctx.font = '10px ui-monospace, SFMono-Regular, monospace';
            ctx.fillStyle = col.dim;
            // X-axis grid & numbers: 0, 2, 4, 6, 8, 10, 12 V
            ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            for (let uTick = 0; uTick <= 12; uTick += 2) {
              const tx = mx(uTick);
              ctx.strokeStyle = col.grid; ctx.lineWidth = uTick === 0 ? 1.4 : 0.9;
              ctx.beginPath(); ctx.moveTo(tx, oy); ctx.lineTo(tx, oy - ph + 10); ctx.stroke();
              ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(tx, oy - 3); ctx.lineTo(tx, oy + 4); ctx.stroke();
              ctx.fillText(`${uTick}`, tx, oy + 7);
            }
            // Y-axis grid & numbers
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            for (let iVal = 0; iVal <= iMax + 1e-6; iVal += yStep) {
              const ty = my(iVal);
              ctx.strokeStyle = col.grid; ctx.lineWidth = iVal === 0 ? 1.4 : 0.9;
              ctx.beginPath(); ctx.moveTo(ox, ty); ctx.lineTo(ox + pw - 10, ty); ctx.stroke();
              ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(ox - 4, ty); ctx.lineTo(ox + 3, ty); ctx.stroke();
              ctx.fillText(yStep < 1 ? iVal.toFixed(1) : iVal.toFixed(0), ox - 8, ty);
            }
            ctx.restore();

            drawAxes(ctx, ox, oy, pw, ph, 'U (V)', 'I (A)');

            // Theoretical line I = U / R
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(mx(0), my(0)); ctx.lineTo(mx(12), my(12 / Math.max(0.5, curR))); ctx.stroke();

            // Projection dashed lines from live point (U, I) to axes
            if (closed && U > 0) {
              const px = mx(U), py = my(curI);
              ctx.save(); ctx.strokeStyle = col.amber; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, py); ctx.lineTo(ox, py); ctx.stroke();
              ctx.restore();
            }

            // Recorded measurement dots
            pts.forEach(p => {
              ctx.fillStyle = col.coral;
              ctx.beginPath(); ctx.arc(mx(p.u), my(p.i), 5.2, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = col.bg; ctx.lineWidth = 1.5; ctx.stroke();
            });

            // Live operating point
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(mx(closed ? U : 0), my(curI), 6.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6; ctx.stroke();
            drawLabel(ctx, `(${fmt(closed ? U : 0, 1)}V; ${fmt(curI, 2)}A)`, mx(closed ? U : 0) + 10, my(curI) - 12, col.amber, false, U > 9 ? 'right' : 'left');

            api.setReadout('R', `${fmt(curR, 2)} Ω`, col.accent);
            api.setReadout('I', `${fmt(curI, 2)} A`, col.cyan);
            api.setReadout('P', `${fmt((closed ? U : 0) * curI, 2)} W`, col.amber);
            api.setStatus(mode === 'ohm'
              ? __t('s.02e69c09', pts.length, fmt(1 / curR, 3))
              : __t('s.516432b3', mats[mat].name, fmt(curR, 2)));
          }
        };
      }
    },
    {
      id: 'renewables', grade: 'KHTN', topic: __t('s.f2c82118'),
      title: __t('s.c90346d1'),
      hint: __t('s.72b19a0c'),
      formulas: ['Pin MT: P ≈ η·I_bx·S·cosθ', __t('s.bd279fb9'), __t('s.7c2d0939')],
      guide: __t('s.b1ca8656'),
      create(api) {
        let src = 'solar', irr = 800, ang = 15, wind = 7, amp = 0.9, t = 0;
        api.addSelect({ label: __t('s.3416f5d5'), value: src, options: [
          { value: 'solar', label: __t('s.8a62174e') },
          { value: 'wind', label: __t('s.af3dfa94') },
          { value: 'wave', label: __t('s.ac72ce5a') }
        ], onChange: v => src = v });
        api.addSlider({ label: __t('s.90afe0f2'), min: 100, max: 1000, step: 50, value: irr, unit: 'W/m²', decimals: 0, onChange: v => irr = v });
        api.addSlider({ label: __t('s.fd009f80'), min: 0, max: 80, step: 5, value: ang, unit: '°', decimals: 0, onChange: v => ang = v });
        api.addSlider({ label: __t('s.490377f6'), min: 1, max: 12, step: 0.5, value: wind, unit: 'm/s', onChange: v => wind = v });
        api.addSlider({ label: __t('s.dc5f58ee'), min: 0.2, max: 1.5, step: 0.1, value: amp, unit: 'm', onChange: v => amp = v });
        api.addReadout('P', __t('s.6d7b99f0'));
        api.addReadout('eff', __t('s.61082282'));

        return {
          reset() { t = 0; },
          update(dt) { t += dt; },
          draw(ctx, w, h) {
            const col = C();
            const isDark = document.body.classList.contains('dark');
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w * 0.42, cy = h * 0.59;
            const groundY = h - 38;
            let P = 0, pMax = 1000;

            if (src === 'solar') {
              P = 0.22 * irr * 4.5 * Math.cos(deg2rad(ang));
              pMax = 0.22 * 1000 * 4.5;
              const rad = deg2rad(ang);
              const irrNorm = clamp((irr - 100) / 900, 0.12, 1);

              // Subtle ground shadow & base horizon
              ctx.save();
              ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,37,64,0.14)';
              ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.moveTo(cx - 175, groundY); ctx.lineTo(cx + 175, groundY); ctx.stroke();
              const shW = Math.max(28, 92 * Math.cos(rad));
              ctx.fillStyle = isDark ? 'rgba(0,0,0,0.35)' : 'rgba(15,37,64,0.08)';
              ctx.beginPath(); ctx.ellipse(cx, groundY + 1, shW, 6, 0, 0, Math.PI * 2); ctx.fill();
              ctx.restore();

              // Overhead Sun (strictly above panel center so rays are vertical / perpendicular at θ = 0°)
              const sx = cx, sy = 70;
              ctx.save();
              const sAura = ctx.createRadialGradient(sx, sy, 10, sx, sy, 76);
              sAura.addColorStop(0, `rgba(254,249,195,${0.85 * irrNorm + 0.15})`);
              sAura.addColorStop(0.35, `rgba(251,191,36,${0.48 * irrNorm + 0.12})`);
              sAura.addColorStop(0.7, `rgba(245,158,11,${0.14 * irrNorm})`);
              sAura.addColorStop(1, 'rgba(251,191,36,0)');
              ctx.fillStyle = sAura;
              ctx.beginPath(); ctx.arc(sx, sy, 76, 0, Math.PI * 2); ctx.fill();

              // Rotating subtle corona spokes
              ctx.translate(sx, sy);
              ctx.rotate(t * 0.25);
              ctx.strokeStyle = `rgba(251,191,36,${0.45 * irrNorm + 0.15})`;
              ctx.lineWidth = 2;
              ctx.lineCap = 'round';
              for (let i = 0; i < 12; i++) {
                ctx.rotate(Math.PI / 6);
                const rOut = (i % 2 === 0 ? 40 : 34);
                ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -rOut); ctx.stroke();
              }
              ctx.restore();

              // Sun core
              ctx.save();
              const sCore = ctx.createRadialGradient(sx - 5, sy - 5, 2, sx, sy, 23);
              sCore.addColorStop(0, '#fffef2');
              sCore.addColorStop(0.6, '#fde047');
              sCore.addColorStop(1, '#f59e0b');
              ctx.fillStyle = sCore;
              ctx.beginPath(); ctx.arc(sx, sy, 22, 0, Math.PI * 2); ctx.fill();
              ctx.restore();

              // Parallel vertical sunlight rays hitting the tilted panel (exact projection geometry)
              const halfL = 94;
              const projHalfW = halfL * Math.cos(rad);
              const sinR = Math.sin(rad), cosR = Math.cos(rad);
              ctx.save();
              for (let i = -3; i <= 3; i++) {
                const rx = cx + i * 27;
                const rayStartY = sy + 28 + Math.abs(i) * 4;
                const hits = Math.abs(rx - cx) <= projHalfW + 1;
                const hitY = hits ? (cy + (rx - cx) * Math.tan(rad) - 10 / Math.max(0.18, cosR)) : (cy + 58);

                const rGrad = ctx.createLinearGradient(rx, rayStartY, rx, hitY);
                if (hits) {
                  rGrad.addColorStop(0, `rgba(253,224,71,${0.12 + 0.35 * irrNorm})`);
                  rGrad.addColorStop(0.6, `rgba(251,191,36,${0.42 + 0.42 * irrNorm})`);
                  rGrad.addColorStop(1, `rgba(245,158,11,${0.55 + 0.4 * irrNorm})`);
                } else {
                  rGrad.addColorStop(0, `rgba(251,191,36,${0.08 * irrNorm})`);
                  rGrad.addColorStop(1, `rgba(251,191,36,0.02)`);
                }
                ctx.strokeStyle = rGrad;
                ctx.lineWidth = hits ? 2.2 : 1.3;
                ctx.setLineDash(hits ? [] : [4, 5]);
                ctx.beginPath(); ctx.moveTo(rx, rayStartY); ctx.lineTo(rx, hitY); ctx.stroke();

                // Animated photon pulse along rays that hit the panel
                if (hits) {
                  ctx.setLineDash([]);
                  const phase = ((t * (0.95 + irrNorm * 0.9) + i * 0.17) % 1 + 1) % 1;
                  const py = rayStartY + (hitY - rayStartY) * phase;
                  ctx.fillStyle = '#fef08a';
                  ctx.beginPath(); ctx.arc(rx, py, 2.8, 0, Math.PI * 2); ctx.fill();
                  // Small arrowhead near panel surface
                  const ay = hitY - 4;
                  ctx.fillStyle = `rgba(245,158,11,${0.55 + 0.4 * irrNorm})`;
                  ctx.beginPath();
                  ctx.moveTo(rx, ay + 4);
                  ctx.lineTo(rx - 3.6, ay - 3);
                  ctx.lineTo(rx + 3.6, ay - 3);
                  ctx.closePath();
                  ctx.fill();
                  // Impact sparkle
                  const spAlpha = (0.25 + 0.45 * irrNorm) * (0.7 + 0.3 * Math.sin(t * 7 + i * 1.4));
                  ctx.fillStyle = `rgba(254,240,138,${spAlpha})`;
                  ctx.beginPath(); ctx.arc(rx, hitY, 3.6, 0, Math.PI * 2); ctx.fill();
                }
              }
              ctx.setLineDash([]);
              ctx.restore();

              // Normal vector n to panel & angle θ indicator
              ctx.save();
              const nLen = 58;
              const nx = cx + nLen * sinR;
              const ny = cy - nLen * cosR;
              ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
              ctx.lineWidth = 1.6;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
              ctx.setLineDash([]);
              // Arrowhead on normal
              ctx.beginPath();
              ctx.moveTo(nx, ny);
              ctx.lineTo(nx - 6 * sinR - 3.5 * cosR, ny + 6 * cosR - 3.5 * sinR);
              ctx.lineTo(nx - 6 * sinR + 3.5 * cosR, ny + 6 * cosR + 3.5 * sinR);
              ctx.closePath();
              ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
              ctx.fill();
              drawLabel(ctx, 'n', nx + 10 * sinR + 7, ny - 6 * cosR - 4, isDark ? '#38bdf8' : '#0284c7', true, 'center');

              if (ang === 0) {
                // Crisp right-angle symbol (90°) showing rays are perpendicular to panel
                ctx.strokeStyle = isDark ? '#fbbf24' : '#d97706';
                ctx.lineWidth = 1.6;
                ctx.strokeRect(cx, cy - 22, 12, 12);
                drawLabel(ctx, '90°', cx + 28, cy - 18, isDark ? '#fbbf24' : '#b45309', false, 'left');
              } else {
                // Vertical reference line & arc for θ
                ctx.strokeStyle = isDark ? 'rgba(251,191,36,0.55)' : 'rgba(217,119,6,0.55)';
                ctx.lineWidth = 1.2;
                ctx.setLineDash([3, 3]);
                ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy - nLen - 8); ctx.stroke();
                ctx.setLineDash([]);
                const arcR = 38;
                ctx.strokeStyle = '#f43f5e';
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.arc(cx, cy, arcR, -Math.PI / 2, -Math.PI / 2 + rad);
                ctx.stroke();
                const midA = -Math.PI / 2 + rad * 0.5;
                drawLabel(ctx, `θ=${fmt(ang, 0)}°`, cx + (arcR + 22) * Math.cos(midA), cy + (arcR + 14) * Math.sin(midA), '#f43f5e', false, 'center');
              }
              ctx.restore();

              // Steel pedestal mast & power cable
              ctx.save();
              const mastGrad = ctx.createLinearGradient(cx - 9, 0, cx + 9, 0);
              mastGrad.addColorStop(0, isDark ? '#475569' : '#64748b');
              mastGrad.addColorStop(0.45, isDark ? '#94a3b8' : '#cbd5e1');
              mastGrad.addColorStop(1, isDark ? '#334155' : '#475569');
              ctx.fillStyle = mastGrad;
              drawRoundRect(ctx, cx - 8, cy + 6, 16, groundY - cy - 14, 3);
              ctx.fill();
              // Concrete foundation pad
              ctx.fillStyle = isDark ? '#334155' : '#94a3b8';
              drawRoundRect(ctx, cx - 32, groundY - 12, 64, 12, 4);
              ctx.fill();
              ctx.fillStyle = isDark ? '#1e293b' : '#cbd5e1';
              drawRoundRect(ctx, cx - 22, groundY - 17, 44, 6, 2);
              ctx.fill();
              // Subtle live energy wire glow at base
              if (P > 40) {
                const wireFlow = (t * 2.2) % 1;
                const pyWire = cy + 16 + (groundY - cy - 34) * wireFlow;
                ctx.strokeStyle = isDark ? 'rgba(52,211,153,0.45)' : 'rgba(16,185,129,0.5)';
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(cx + 10, cy + 14); ctx.lineTo(cx + 10, groundY - 18); ctx.stroke();
                ctx.fillStyle = '#34d399';
                ctx.beginPath(); ctx.arc(cx + 10, pyWire, 2.5, 0, Math.PI * 2); ctx.fill();
              }
              ctx.restore();

              // 3D Solar panel (rotates by exact θ)
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(rad);
              // Under-panel frame & hinge support
              ctx.fillStyle = isDark ? '#1e293b' : '#334155';
              drawRoundRect(ctx, -halfL - 3, -2, (halfL + 3) * 2, 14, 4);
              ctx.fill();
              // Main brushed aluminum frame
              const frameGrad = ctx.createLinearGradient(0, -13, 0, 11);
              frameGrad.addColorStop(0, isDark ? '#cbd5e1' : '#e2e8f0');
              frameGrad.addColorStop(1, isDark ? '#475569' : '#64748b');
              ctx.fillStyle = frameGrad;
              drawRoundRect(ctx, -halfL, -13, halfL * 2, 22, 5);
              ctx.fill();
              // Silicon cell array background
              const cellGrad = ctx.createLinearGradient(-halfL, -11, halfL, 7);
              cellGrad.addColorStop(0, '#0f172a');
              cellGrad.addColorStop(0.5, '#1d4ed8');
              cellGrad.addColorStop(1, '#1e3a8a');
              ctx.fillStyle = cellGrad;
              drawRoundRect(ctx, -halfL + 4, -10, (halfL - 4) * 2, 16, 3);
              ctx.fill();
              // Individual solar cell grid + silver busbars
              ctx.strokeStyle = 'rgba(147,197,253,0.75)';
              ctx.lineWidth = 1.2;
              for (let x = -halfL + 30; x < halfL - 8; x += 26) {
                ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, 6); ctx.stroke();
              }
              ctx.strokeStyle = 'rgba(191,219,254,0.45)';
              ctx.lineWidth = 0.9;
              ctx.beginPath(); ctx.moveTo(-halfL + 4, -2); ctx.lineTo(halfL - 4, -2); ctx.stroke();
              // Glass specular sheen
              const sheen = ctx.createLinearGradient(-halfL, -10, halfL * 0.4, 6);
              sheen.addColorStop(0, 'rgba(255,255,255,0.26)');
              sheen.addColorStop(0.45, 'rgba(255,255,255,0.06)');
              sheen.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.fillStyle = sheen;
              drawRoundRect(ctx, -halfL + 4, -10, (halfL - 4) * 2, 8, 2);
              ctx.fill();
              // Center tilt pivot joint
              ctx.fillStyle = isDark ? '#94a3b8' : '#e2e8f0';
              ctx.strokeStyle = isDark ? '#0f172a' : '#475569';
              ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.arc(0, 7, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.restore();
            } else if (src === 'wind') {
              P = Math.min(1800, 1.04 * wind * wind * wind);
              pMax = 1800;
              // Flowing curved wind streamlines
              ctx.save();
              for (let i = 0; i < 6; i++) {
                const wx = ((t * (22 + wind * 26) + i * 108) % (w * 0.64)) + 16;
                const wy = 78 + i * 44;
                const wLen = 58 + wind * 4;
                const wGrad = ctx.createLinearGradient(wx, wy, wx + wLen, wy);
                wGrad.addColorStop(0, 'rgba(56,189,248,0)');
                wGrad.addColorStop(0.4, isDark ? 'rgba(56,189,248,0.55)' : 'rgba(2,132,199,0.45)');
                wGrad.addColorStop(1, 'rgba(56,189,248,0)');
                ctx.strokeStyle = wGrad;
                ctx.lineWidth = 2.2;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(wx, wy);
                ctx.bezierCurveTo(wx + wLen * 0.35, wy - 7, wx + wLen * 0.65, wy + 7, wx + wLen, wy);
                ctx.stroke();
              }
              ctx.restore();

              // Tapered turbine tower & base
              ctx.save();
              const hubY = cy - 52;
              const twGrad = ctx.createLinearGradient(cx - 12, 0, cx + 12, 0);
              twGrad.addColorStop(0, isDark ? '#64748b' : '#cbd5e1');
              twGrad.addColorStop(0.45, '#f8fafc');
              twGrad.addColorStop(1, isDark ? '#334155' : '#94a3b8');
              ctx.fillStyle = twGrad;
              ctx.beginPath();
              ctx.moveTo(cx - 6, hubY);
              ctx.lineTo(cx + 6, hubY);
              ctx.lineTo(cx + 13, groundY - 8);
              ctx.lineTo(cx - 13, groundY - 8);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = isDark ? '#334155' : '#94a3b8';
              drawRoundRect(ctx, cx - 28, groundY - 10, 56, 10, 4);
              ctx.fill();

              // Spinning sculpted airfoil blades
              ctx.translate(cx, hubY);
              ctx.rotate(t * wind * 0.52);
              for (let i = 0; i < 3; i++) {
                ctx.rotate((2 * Math.PI) / 3);
                const bGrad = ctx.createLinearGradient(-8, -96, 8, 0);
                bGrad.addColorStop(0, '#e2e8f0');
                bGrad.addColorStop(0.5, '#ffffff');
                bGrad.addColorStop(1, '#94a3b8');
                ctx.fillStyle = bGrad;
                ctx.strokeStyle = isDark ? '#475569' : '#64748b';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(-10, -24, -8, -72, -1.5, -96);
                ctx.bezierCurveTo(2, -97, 5, -72, 6, -24);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
              }
              const hubG = ctx.createRadialGradient(-3, -3, 1, 0, 0, 12);
              hubG.addColorStop(0, '#34d399');
              hubG.addColorStop(1, '#047857');
              ctx.fillStyle = hubG;
              ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            } else {
              P = 380 * amp * amp;
              pMax = 380 * 1.5 * 1.5;
              const waterEnd = w * 0.67;
              // Secondary distant wave layer
              ctx.save();
              ctx.fillStyle = isDark ? 'rgba(14,116,144,0.34)' : 'rgba(56,189,248,0.28)';
              ctx.beginPath(); ctx.moveTo(20, groundY);
              for (let x = 20; x <= waterEnd; x += 6) {
                const wy = cy - 6 + Math.sin(x * 0.028 - t * 2.5 + 1.2) * amp * 26;
                ctx.lineTo(x, wy);
              }
              ctx.lineTo(waterEnd, groundY); ctx.closePath(); ctx.fill();
              // Foreground ocean gradient wave
              const oGrad = ctx.createLinearGradient(0, cy - 30, 0, groundY);
              oGrad.addColorStop(0, isDark ? 'rgba(56,189,248,0.72)' : 'rgba(14,165,233,0.68)');
              oGrad.addColorStop(0.55, isDark ? 'rgba(3,105,161,0.76)' : 'rgba(2,132,199,0.62)');
              oGrad.addColorStop(1, isDark ? 'rgba(12,74,110,0.85)' : 'rgba(7,89,133,0.72)');
              ctx.fillStyle = oGrad;
              ctx.beginPath(); ctx.moveTo(20, groundY);
              for (let x = 20; x <= waterEnd; x += 6) {
                const wy = cy + Math.sin(x * 0.032 - t * 3.2) * amp * 32;
                ctx.lineTo(x, wy);
              }
              ctx.lineTo(waterEnd, groundY); ctx.closePath(); ctx.fill();
              // Crest foam highlight
              ctx.strokeStyle = 'rgba(224,242,254,0.85)';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              for (let x = 20; x <= waterEnd; x += 6) {
                const wy = cy + Math.sin(x * 0.032 - t * 3.2) * amp * 32;
                if (x === 20) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
              }
              ctx.stroke();

              // Buoy generator + anchor tether
              const by = cy + Math.sin(cx * 0.032 - t * 3.2) * amp * 32;
              ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.5)' : 'rgba(15,23,42,0.35)';
              ctx.lineWidth = 2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(cx, by + 10); ctx.lineTo(cx, groundY - 4); ctx.stroke();
              ctx.setLineDash([]);
              const buoyG = ctx.createLinearGradient(cx - 24, by - 28, cx + 24, by + 10);
              buoyG.addColorStop(0, '#fb923c');
              buoyG.addColorStop(1, '#ea580c');
              ctx.fillStyle = buoyG;
              drawRoundRect(ctx, cx - 24, by - 26, 48, 36, 10);
              ctx.fill();
              ctx.fillStyle = '#f8fafc';
              drawRoundRect(ctx, cx - 18, by - 14, 36, 10, 4);
              ctx.fill();
              // Beacon light on buoy
              const bPulse = 0.5 + 0.5 * Math.sin(t * 5.2);
              ctx.fillStyle = `rgba(250,204,21,${0.6 + 0.4 * bPulse})`;
              ctx.beginPath(); ctx.arc(cx, by - 32, 4.5, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(cx, by - 26); ctx.lineTo(cx, by - 30); ctx.stroke();
              drawLabel(ctx, __t('s.64864330'), cx, by - 46, col.amber, false, 'center');
              ctx.restore();
            }

            // Right power output gauge (modern segmented meter with gradient fill)
            const bx = w * 0.79, barH = h - 134, by0 = h - 54;
            drawBoxPanel(ctx, bx - 54, 28, 108, h - 56, __t('s.c3d68ad4'));
            const trackX = bx - 22, trackW = 44;
            ctx.fillStyle = isDark ? 'rgba(15,23,42,0.72)' : 'rgba(15,37,64,0.06)';
            drawRoundRect(ctx, trackX, by0 - barH, trackW, barH, 10);
            ctx.fill();
            // Scale ticks
            ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.28)' : 'rgba(15,37,64,0.16)';
            ctx.lineWidth = 1;
            for (let k = 1; k <= 3; k++) {
              const ty = by0 - (barH * k) / 4;
              ctx.beginPath(); ctx.moveTo(trackX - 6, ty); ctx.lineTo(trackX, ty); ctx.stroke();
            }
            const ratio = clamp(P / pMax, 0, 1);
            const fh = Math.max(4, ratio * barH);
            const pGrad = ctx.createLinearGradient(0, by0, 0, by0 - barH);
            pGrad.addColorStop(0, '#059669');
            pGrad.addColorStop(0.55, '#10b981');
            pGrad.addColorStop(1, '#34d399');
            ctx.fillStyle = pGrad;
            drawRoundRect(ctx, trackX + 2, by0 - fh, trackW - 4, fh, 8);
            ctx.fill();
            // Glossy vertical sheen on bar
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            drawRoundRect(ctx, trackX + 7, by0 - fh + 4, 8, Math.max(0, fh - 8), 4);
            ctx.fill();
            drawLabel(ctx, `${fmt(P, 0)} W`, bx, by0 - fh - 12, col.accent, false, 'center');

            api.setReadout('P', `${fmt(P, 0)} W`, col.accent);
            api.setReadout('eff', `${fmt(ratio * 100, 0)}%`, col.cyan);
            api.setStatus(__t('s.083d90fa', src === 'solar' ? __t('s.64de3340') : src === 'wind' ? __t('s.0e853fb3') : __t('s.56f4ea79'), fmt(P, 0)));
          }
        };
      }
    }


    ,
    {
      id: 'magnifier', grade: 'KHTN', topic: __t('s.851beeac'),
      title: __t('s.2ff40410'),
      hint: __t('s.b2ce2aee'),
      formulas: [__t('s.5f9c4726'), '1/f = 1/d + 1/d′', 'k = −d′ / d'],
      guide: __t('s.147efd01'),
      create(api) {
        let f = 6.0, d = 4.2, hObj = 1.8, showRay3 = true, animT = 0;
        let dragging = false, hoverObj = false;
        let geom = { ox: 400, oy: 200, sc: 22 };

        const sF = api.addSlider({ label: __t('s.ead0f458'), min: 3, max: 12, step: 0.5, value: f, unit: 'cm', onChange: v => f = v });
        const sD = api.addSlider({ label: __t('s.44808daf'), min: 1.0, max: 14, step: 0.2, value: d, unit: 'cm', onChange: v => d = v });
        api.addToggle({ label: __t('s.e4f816dd'), checked: true, onChange: v => showRay3 = v });
        api.addButtons([
          { label: __t('s.41ebf599'), primary: true, onClick: () => { d = +(f * 0.7).toFixed(1); sD.set(d); } },
          { label: __t('s.e1771e8b'), onClick: () => { d = f; sD.set(d); } },
          { label: __t('s.f50297fb'), onClick: () => { d = Math.min(14, +(f * 1.6).toFixed(1)); sD.set(d); } }
        ]);
        api.addReadout('G', __t('s.aa90d7d7'));
        api.addReadout('k', __t('s.c02fbf42'));
        api.addReadout('dp', __t('s.2d766236'));

        function drawCandle(ctx, x, baseY, heightPx, alpha, isInverted, flick) {
          if (Math.abs(heightPx) < 6) return;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(x, baseY);
          if (isInverted) ctx.scale(1, -1);
          const H = Math.abs(heightPx);
          const bodyW = clamp(H * 0.24, 7, 26);
          const flameH = clamp(H * 0.34, 8, 42);
          const bodyH = Math.max(4, H - flameH);

          // Candle wax body
          const waxG = ctx.createLinearGradient(-bodyW / 2, 0, bodyW / 2, 0);
          waxG.addColorStop(0, '#cbd5e1');
          waxG.addColorStop(0.35, '#fef3c7');
          waxG.addColorStop(1, '#d97706');
          ctx.fillStyle = waxG;
          ctx.strokeStyle = 'rgba(120,53,15,0.45)';
          ctx.lineWidth = 1.1;
          drawRoundRect(ctx, -bodyW / 2, -bodyH, bodyW, bodyH, 2.5);
          ctx.fill(); ctx.stroke();

          // Wick
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = Math.max(1, bodyW * 0.12);
          ctx.beginPath(); ctx.moveTo(0, -bodyH); ctx.lineTo(0, -bodyH - flameH * 0.18); ctx.stroke();

          // Flickering flame glow + outer/inner teardrop
          const fx = Math.sin(flick * 5.2) * (bodyW * 0.09);
          const fyTop = -bodyH - flameH;
          const glow = ctx.createRadialGradient(fx * 0.5, -bodyH - flameH * 0.55, 1, fx * 0.5, -bodyH - flameH * 0.55, flameH * 1.1);
          glow.addColorStop(0, 'rgba(254,240,138,0.65)');
          glow.addColorStop(0.5, 'rgba(251,146,60,0.22)');
          glow.addColorStop(1, 'rgba(251,146,60,0)');
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(fx * 0.5, -bodyH - flameH * 0.55, flameH * 1.1, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(0, -bodyH - flameH * 0.14);
          ctx.quadraticCurveTo(-bodyW * 0.52, -bodyH - flameH * 0.45, fx, fyTop);
          ctx.quadraticCurveTo(bodyW * 0.52, -bodyH - flameH * 0.45, 0, -bodyH - flameH * 0.14);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.moveTo(0, -bodyH - flameH * 0.18);
          ctx.quadraticCurveTo(-bodyW * 0.24, -bodyH - flameH * 0.42, fx * 0.5, -bodyH - flameH * 0.72);
          ctx.quadraticCurveTo(bodyW * 0.24, -bodyH - flameH * 0.42, 0, -bodyH - flameH * 0.18);
          ctx.closePath();
          ctx.fill();

          ctx.restore();
        }

        function drawEye(ctx, ex, ey, light) {
          ctx.save();
          ctx.translate(ex, ey);
          // Sclera arc facing left toward the lens
          ctx.fillStyle = light ? '#ffffff' : '#e2e8f0';
          ctx.strokeStyle = light ? '#1e293b' : '#94a3b8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-24, 0);
          ctx.quadraticCurveTo(0, -18, 22, -4);
          ctx.quadraticCurveTo(0, 18, -24, 0);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Iris & pupil
          ctx.fillStyle = '#0284c7';
          ctx.beginPath(); ctx.ellipse(-10, 0, 5.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.ellipse(-11.5, 0, 2.8, 4.8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(-12.5, -2.5, 1.4, 0, Math.PI * 2); ctx.fill();
          // Subtle label
          drawLabel(ctx, __t('s.5e87cc74'), 2, 24, light ? '#334155' : '#cbd5e1', false, 'center');
          ctx.restore();
        }

        function drawArrowhead(ctx, x1, y1, x2, y2, color, size) {
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
          ctx.save();
          ctx.fillStyle = color;
          ctx.translate(mx, my);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(size * 0.6, 0);
          ctx.lineTo(-size * 0.55, -size * 0.42);
          ctx.lineTo(-size * 0.55, size * 0.42);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        return {
          reset() { f = 6.0; d = 4.2; sF.set(6.0); sD.set(4.2); },
          update(dt) { animT += dt; },
          onPointerDown(x, y) {
            const objX = geom.ox - d * geom.sc;
            const objTop = geom.oy - hObj * geom.sc;
            if (Math.abs(x - objX) <= 22 && y >= Math.min(objTop, geom.oy) - 20 && y <= Math.max(objTop, geom.oy) + 20) {
              dragging = true;
            }
          },
          onPointerMove(x, y) {
            const objX = geom.ox - d * geom.sc;
            const objTop = geom.oy - hObj * geom.sc;
            hoverObj = Math.abs(x - objX) <= 22 && y >= Math.min(objTop, geom.oy) - 20 && y <= Math.max(objTop, geom.oy) + 20;
            if (!dragging) return;
            const newD = clamp((geom.ox - x) / geom.sc, 1.0, 14.0);
            d = Math.round(newD * 5) / 5;
            sD.set(d);
          },
          onPointerUp() { dragging = false; },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            const ox = w * 0.58, oy = h * 0.52;
            const sc = clamp(Math.min(24, (w - 120) / 28), 14, 24);
            geom = { ox, oy, sc };
            const lh = Math.min(138, h * 0.37);

            // Optical axis
            ctx.save();
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(18, oy); ctx.lineTo(w - 18, oy); ctx.stroke();
            ctx.strokeStyle = col.dim; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.moveTo(ox, oy - lh - 18); ctx.lineTo(ox, oy + lh + 18); ctx.stroke();
            ctx.restore();

            // Biconvex glass lens with glossy sheen
            ctx.save();
            const lGrad = ctx.createLinearGradient(ox - 18, oy - lh, ox + 18, oy + lh);
            lGrad.addColorStop(0, 'rgba(186,230,253,0.42)');
            lGrad.addColorStop(0.5, 'rgba(56,189,248,0.16)');
            lGrad.addColorStop(1, 'rgba(14,165,233,0.36)');
            ctx.fillStyle = lGrad;
            ctx.strokeStyle = col.cyan;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(ox, oy - lh);
            ctx.quadraticCurveTo(ox + 22, oy, ox, oy + lh);
            ctx.quadraticCurveTo(ox - 22, oy, ox, oy - lh);
            ctx.fill(); ctx.stroke();
            // Lens rim specular reflection
            ctx.strokeStyle = 'rgba(255,255,255,0.48)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(ox - 3, oy - lh * 0.72);
            ctx.quadraticCurveTo(ox - 12, oy - lh * 0.3, ox - 9, oy + lh * 0.05);
            ctx.stroke();
            // Optical center O
            ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
            ctx.beginPath(); ctx.arc(ox, oy, 3.6, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, 'O', ox + 10, oy + 15, col.dim, false, 'left');
            ctx.restore();

            // Foci F and F'
            const xFL = ox - f * sc, xFR = ox + f * sc;
            [[xFL, 'F'], [xFR, 'F′']].forEach(([px, lbl]) => {
              ctx.fillStyle = col.amber;
              ctx.beginPath(); ctx.arc(px, oy, 4.8, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, lbl, px, oy + 18, col.amber, false, 'center');
            });

            // Eye positioned cleanly on the right side
            const ex = Math.min(w - 46, Math.max(ox + 120, xFR + 68));
            drawEye(ctx, ex, oy, light);

            // Candle object AB (draggable)
            const objX = ox - d * sc;
            const objTop = oy - hObj * sc;
            ctx.save();
            if (dragging || hoverObj) {
              ctx.shadowColor = 'rgba(251,191,36,0.75)';
              ctx.shadowBlur = dragging ? 14 : 8;
            }
            drawCandle(ctx, objX, oy, hObj * sc, 1.0, false, animT);
            ctx.restore();
            drawLabel(ctx, 'B', objX, objTop - 10, col.amber, false, 'center');
            drawLabel(ctx, 'A', objX, oy + 17, col.accent, false, 'center');

            // Exact thin-lens ray tracing!
            const atF = Math.abs(d - f) < 0.12;
            const ray1Color = '#f59e0b'; // amber: parallel -> through F'
            const ray2Color = '#38bdf8'; // cyan: straight through O
            const ray3Color = '#10b981'; // emerald: from F -> parallel after lens
            const rayEndX = w - 20;

            // Clip rays vertically to stay clean inside canvas
            ctx.save();
            ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();

            // --- Ray 1: B -> (ox, objTop) -> through F' (exact slope = hObj / f downward) ---
            const m1 = (oy - objTop) / (xFR - ox); // positive = downward in canvas coords
            const r1EndY = objTop + m1 * (rayEndX - ox);
            ctx.strokeStyle = ray1Color; ctx.lineWidth = 2.1;
            ctx.beginPath(); ctx.moveTo(objX, objTop); ctx.lineTo(ox, objTop); ctx.lineTo(rayEndX, r1EndY); ctx.stroke();
            drawArrowhead(ctx, objX, objTop, ox, objTop, ray1Color, 7);
            drawArrowhead(ctx, ox, objTop, xFR, oy, ray1Color, 7);

            // --- Ray 2: B -> O -> straight through (exact slope = (oy - objTop) / (ox - objX)) ---
            const m2 = (oy - objTop) / (ox - objX);
            const r2EndY = oy + m2 * (rayEndX - ox);
            ctx.strokeStyle = ray2Color; ctx.lineWidth = 2.1;
            ctx.beginPath(); ctx.moveTo(objX, objTop); ctx.lineTo(rayEndX, r2EndY); ctx.stroke();
            drawArrowhead(ctx, objX, objTop, ox, oy, ray2Color, 7);

            // --- Ray 3 (optional): through F -> lens -> leaves parallel to optical axis ---
            if (showRay3 && Math.abs(d - f) > 0.25) {
              const m3 = (objTop - oy) / (objX - xFL);
              const yLens3 = objTop + m3 * (ox - objX);
              if (Math.abs(yLens3 - oy) <= lh * 1.15) {
                ctx.strokeStyle = ray3Color; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.85;
                ctx.beginPath(); ctx.moveTo(objX, objTop); ctx.lineTo(ox, yLens3); ctx.lineTo(rayEndX, yLens3); ctx.stroke();
                ctx.globalAlpha = 1;
              }
            }

            // Image & backward virtual extensions
            if (atF) {
              // Parallel rays to infinity (backward dashed extensions showing parallelism)
              ctx.save(); ctx.setLineDash([5, 4]); ctx.globalAlpha = 0.55;
              ctx.strokeStyle = ray1Color; ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.moveTo(ox, objTop); ctx.lineTo(24, objTop - m1 * (ox - 24)); ctx.stroke();
              ctx.strokeStyle = ray2Color;
              ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(24, oy - m2 * (ox - 24)); ctx.stroke();
              ctx.restore();

              drawLabel(ctx, __t('s.f996c976'), ox + 12, 34, col.amber, false, 'left');
              api.setReadout('k', '∞', col.amber);
              api.setReadout('dp', '∞', col.amber);
            } else {
              const dp = (d * f) / (d - f); // negative for virtual image (d < f), positive for real image (d > f)
              const k = -dp / d;
              const imgX = ox + dp * sc;
              const imgTop = oy - k * hObj * sc;
              const inView = imgX >= 12 && imgX <= w - 12 && imgTop >= -40 && imgTop <= h + 40;

              if (dp < 0) {
                // Virtual image A'B' on left side + exact dashed backward extensions!
                ctx.save();
                ctx.setLineDash([5, 4]); ctx.lineWidth = 1.7;
                ctx.strokeStyle = ray1Color;
                ctx.beginPath(); ctx.moveTo(ox, objTop); ctx.lineTo(Math.max(12, imgX), objTop + m1 * (Math.max(12, imgX) - ox)); ctx.stroke();
                ctx.strokeStyle = ray2Color;
                ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(Math.max(12, imgX), oy + m2 * (Math.max(12, imgX) - ox)); ctx.stroke();
                ctx.restore();

                if (inView) {
                  drawCandle(ctx, imgX, oy, k * hObj * sc, 0.56, false, animT);
                  drawLabel(ctx, __t('s.92b85635'), imgX, imgTop - 10, col.violet, false, 'center');
                  drawLabel(ctx, 'A′', imgX, oy + 17, col.violet, false, 'center');
                } else {
                  drawLabel(ctx, __t('s.b25abe74', fmt(dp, 1), fmt(k, 1)), 24, 34, col.violet, false, 'left');
                }
                api.setReadout('k', __t('s.9babef44', fmt(k, 2)), col.cyan);
                api.setReadout('dp', __t('s.9f736ae4', fmt(dp, 1)), col.violet);
              } else {
                // Real inverted image A'B' on right side where rays actually meet!
                if (inView) {
                  drawCandle(ctx, imgX, oy, Math.abs(k) * hObj * sc, 0.88, true, animT);
                  drawLabel(ctx, __t('s.9d9a98c2'), imgX, imgTop + 14, col.coral, false, 'center');
                  drawLabel(ctx, 'A′', imgX, oy - 16, col.coral, false, 'center');
                } else {
                  drawLabel(ctx, __t('s.9fc16c22', fmt(dp, 1)), w - 24, 34, col.coral, false, 'right');
                }
                api.setReadout('k', __t('s.2ba1e445', fmt(k, 2)), col.coral);
                api.setReadout('dp', __t('s.806e7b1a', fmt(dp, 1)), col.coral);
              }
            }
            ctx.restore();

            // Distance badge for d
            const by = oy + lh + 22;
            ctx.save();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(objX, by); ctx.lineTo(ox, by);
            ctx.moveTo(objX, by - 5); ctx.lineTo(objX, by + 5);
            ctx.moveTo(ox, by - 5); ctx.lineTo(ox, by + 5);
            ctx.stroke();
            drawLabel(ctx, `d = ${fmt(d, 1)} cm`, (objX + ox) * 0.5, by + 15, col.accent, false, 'center');
            ctx.restore();

            const G = 25 / f;
            api.setReadout('G', `${fmt(G, 1)}×`, col.accent);
            api.setStatus(
              atF ? __t('s.ebfc824f', fmt(f,1), fmt(G,1))
              : (d < f ? __t('s.a7df2b07', fmt(G,1))
              : __t('s.24390888'))
            );
          }
        };
      }
    },
    {
      id: 'fiber', grade: 'KHTN', topic: __t('s.ea1d6630'),
      title: __t('s.eb469e33'),
      hint: __t('s.f5a6315b'),
      formulas: [__t('s.e305e692'), __t('s.ede531b2'), __t('s.e00613f9')],
      guide: __t('s.84a20f07'),
      create(api) {
        let angDeg = 20, nCore = 1.52, nClad = 1.38, animT = 0;
        let showNormal = true, dragging = false;
        let geom = { x0: 108, cy: 200 };

        const sA = api.addSlider({ label: __t('s.9a545621'), min: 4, max: 52, step: 0.5, value: angDeg, unit: '°', onChange: v => angDeg = v });
        const sNc = api.addSlider({ label: __t('s.3d848b52'), min: 1.44, max: 1.72, step: 0.01, value: nCore, onChange: v => nCore = Math.max(v, nClad + 0.02) });
        const sNv = api.addSlider({ label: __t('s.28a39909'), min: 1.25, max: 1.48, step: 0.01, value: nClad, onChange: v => nClad = Math.min(v, nCore - 0.02) });
        api.addToggle({ label: __t('s.10a56452'), checked: true, onChange: v => showNormal = v });
        api.addButtons([
          { label: __t('s.30be36f6'), primary: true, onClick: () => { angDeg = 18; sA.set(18); } },
          { label: __t('s.dd42c837'), onClick: () => { const igh = rad2deg(Math.asin(Math.min(1, nClad / nCore))); angDeg = clamp(+(90 - igh - 0.5).toFixed(1), 4, 52); sA.set(angDeg); } },
          { label: __t('s.d62e74e5'), onClick: () => { angDeg = 38; sA.set(38); } }
        ]);
        api.addReadout('igh', __t('s.fc294fe2'));
        api.addReadout('inc', __t('s.0a63c1b2'));
        api.addReadout('bounces', __t('s.41599fd2'));
        api.addReadout('state', __t('s.3cb4c412'));

        return {
          reset() { angDeg = 20; nCore = 1.52; nClad = 1.38; sA.set(20); sNc.set(1.52); sNv.set(1.38); },
          update(dt) { animT += dt; },
          onPointerDown(x, y) {
            if (x <= geom.x0 + 180) { dragging = true; this.onPointerMove(x, y); }
          },
          onPointerMove(x, y) {
            if (!dragging) return;
            const dx = Math.max(20, x - (geom.x0 - 44));
            const dy = geom.cy - y;
            angDeg = clamp(Math.round(Math.abs(rad2deg(Math.atan2(dy, dx))) * 2) / 2, 4, 52);
            sA.set(angDeg);
          },
          onPointerUp() { dragging = false; },
          draw(ctx, w, h) {
            const col = C();
            // Sleek dark optics bench backdrop so glowing laser pops crisply in both modes
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#040814');
            bg.addColorStop(0.5, '#071124');
            bg.addColorStop(1, '#040814');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            // Faint optical grid
            ctx.save();
            ctx.strokeStyle = 'rgba(56,189,248,0.06)';
            ctx.lineWidth = 1;
            for (let gx = 40; gx < w; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
            for (let gy = 40; gy < h; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
            ctx.restore();

            const cy = h * 0.50;
            const coreH = Math.min(104, Math.max(76, h * 0.25));
            const cladH = Math.min(44, Math.max(28, h * 0.10));
            const jacketH = 12;
            const x0 = 108, x1 = w - 68;
            geom = { x0, cy };
            const yCoreTop = cy - coreH / 2, yCoreBot = cy + coreH / 2;
            const yCladTop = yCoreTop - cladH, yCladBot = yCoreBot + cladH;

            // 1. Protective outer polymer jacket
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(x0, yCladTop - jacketH, x1 - x0, jacketH);
            ctx.fillRect(x0, yCladBot, x1 - x0, jacketH);
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.2;
            ctx.strokeRect(x0, yCladTop - jacketH, x1 - x0, jacketH);
            ctx.strokeRect(x0, yCladBot, x1 - x0, jacketH);

            // 2. Glass cladding (lower index n_clad)
            const cGradTop = ctx.createLinearGradient(0, yCladTop, 0, yCoreTop);
            cGradTop.addColorStop(0, 'rgba(71,85,105,0.52)');
            cGradTop.addColorStop(1, 'rgba(51,65,85,0.34)');
            ctx.fillStyle = cGradTop;
            ctx.fillRect(x0, yCladTop, x1 - x0, cladH);
            const cGradBot = ctx.createLinearGradient(0, yCoreBot, 0, yCladBot);
            cGradBot.addColorStop(0, 'rgba(51,65,85,0.34)');
            cGradBot.addColorStop(1, 'rgba(71,85,105,0.52)');
            ctx.fillStyle = cGradBot;
            ctx.fillRect(x0, yCoreBot, x1 - x0, cladH);

            // 3. High-index glass core (n_core) with subtle 3D cylinder sheen
            const coreG = ctx.createLinearGradient(0, yCoreTop, 0, yCoreBot);
            coreG.addColorStop(0, 'rgba(56,189,248,0.28)');
            coreG.addColorStop(0.22, 'rgba(186,230,253,0.18)');
            coreG.addColorStop(0.55, 'rgba(14,165,233,0.10)');
            coreG.addColorStop(1, 'rgba(12,74,110,0.30)');
            ctx.fillStyle = coreG;
            ctx.fillRect(x0, yCoreTop, x1 - x0, coreH);

            // Specular fiber glare stripe
            ctx.fillStyle = 'rgba(255,255,255,0.10)';
            ctx.fillRect(x0 + 8, yCoreTop + 6, x1 - x0 - 16, 6);

            // Crisp core-cladding interface lines
            ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x0, yCoreTop); ctx.lineTo(x1, yCoreTop);
            ctx.moveTo(x0, yCoreBot); ctx.lineTo(x1, yCoreBot);
            ctx.stroke();

            // Layer labels
            drawLabel(ctx, __t('s.1abbd324'), x1 - 12, yCladTop - jacketH - 8, '#94a3b8', false, 'right');
            drawLabel(ctx, __t('s.6faf55a6', fmt(nClad, 2)), x1 - 12, yCladTop + cladH * 0.5, '#cbd5e1', false, 'right');
            drawLabel(ctx, __t('s.59bb8ebc', fmt(nCore, 2)), x1 - 12, cy + coreH * 0.34, '#bae6fd', false, 'right');

            // 4. Trace exact light ray path inside fiber using Snell's law!
            const ratio = Math.min(1, nClad / nCore);
            const igh = rad2deg(Math.asin(ratio));
            const wallInc = 90 - angDeg;
            const guided = wallInc >= igh - 0.01;

            const pathPts = [{ x: x0, y: cy }];
            let px = x0, py = cy;
            let slope = -Math.tan(deg2rad(angDeg)); // negative = upward in canvas coords
            let bounces = 0;
            let firstBounce = null;
            let refractedEnd = null;
            let weakReflectEnd = null;

            for (let step = 0; step < 18 && px < x1; step++) {
              const targetY = slope < 0 ? yCoreTop : yCoreBot;
              const stepX = (targetY - py) / slope;
              if (px + stepX >= x1) {
                pathPts.push({ x: x1, y: py + (x1 - px) * slope });
                break;
              }
              px += stepX;
              py = targetY;
              pathPts.push({ x: px, y: py });
              if (!firstBounce) firstBounce = { x: px, y: py, dirY: slope < 0 ? -1 : 1 };

              if (!guided) {
                // Exact Snell refraction into cladding!
                const sinR = (nCore / nClad) * Math.sin(deg2rad(wallInc));
                const rRad = Math.asin(Math.min(1, sinR));
                const exitDirY = slope < 0 ? -1 : 1;
                const lenExit = 96;
                refractedEnd = {
                  x: Math.min(w - 14, px + Math.sin(rRad) * lenExit),
                  y: py + exitDirY * Math.cos(rRad) * lenExit
                };
                // Weak partial internal reflection inside core
                const sRef = -slope;
                const rxEnd = Math.min(x1, px + 95);
                weakReflectEnd = { x: rxEnd, y: py + (rxEnd - px) * sRef };
                break;
              }
              bounces++;
              slope = -slope;
            }

            // Laser emitter on the left (tilts physically with angDeg)
            ctx.save();
            ctx.translate(x0, cy);
            ctx.rotate(-deg2rad(angDeg));
            const lGrad = ctx.createLinearGradient(-56, -12, 0, 12);
            lGrad.addColorStop(0, '#334155');
            lGrad.addColorStop(0.5, '#94a3b8');
            lGrad.addColorStop(1, '#1e293b');
            ctx.fillStyle = lGrad;
            ctx.strokeStyle = guided ? '#38bdf8' : '#fb7185';
            ctx.lineWidth = 1.6;
            drawRoundRect(ctx, -56, -12, 48, 24, 5);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = guided ? '#22d3ee' : '#fb7185';
            ctx.fillRect(-10, -5, 10, 10);
            ctx.restore();
            drawLabel(ctx, `Laser  α=${fmt(angDeg, 1)}°`, x0 - 30, cy + 38, guided ? '#67e8f9' : '#fda4af', false, 'center');

            // 5. Render glowing laser ray + animated traveling photons!
            const beamCol = guided ? '#22d3ee' : '#fb7185';
            ctx.save();
            ctx.strokeStyle = beamCol;
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowColor = beamCol;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            pathPts.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
            ctx.stroke();

            // Inner bright white laser core
            ctx.shadowBlur = 0;
            ctx.strokeStyle = 'rgba(255,255,255,0.78)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Refracted leaked beam into cladding + weak partial reflection when !guided
            if (!guided && refractedEnd && firstBounce) {
              ctx.save();
              ctx.strokeStyle = '#fb7185';
              ctx.lineWidth = 2.8;
              ctx.shadowColor = '#fb7185';
              ctx.shadowBlur = 10;
              ctx.beginPath(); ctx.moveTo(firstBounce.x, firstBounce.y); ctx.lineTo(refractedEnd.x, refractedEnd.y); ctx.stroke();
              drawLabel(ctx, __t('s.358c617e'), Math.min(w - 110, refractedEnd.x + 8), refractedEnd.y - 6, '#fda4af', false, 'left');
              ctx.restore();

              if (weakReflectEnd) {
                ctx.save();
                ctx.strokeStyle = 'rgba(251,113,133,0.42)';
                ctx.lineWidth = 1.8;
                ctx.setLineDash([5, 4]);
                ctx.beginPath(); ctx.moveTo(firstBounce.x, firstBounce.y); ctx.lineTo(weakReflectEnd.x, weakReflectEnd.y); ctx.stroke();
                ctx.restore();
              }
            }

            // Traveling light pulse beads along path
            if (pathPts.length >= 2) {
              let totalLen = 0;
              const segLens = [];
              for (let i = 0; i < pathPts.length - 1; i++) {
                const l = Math.hypot(pathPts[i + 1].x - pathPts[i].x, pathPts[i + 1].y - pathPts[i].y);
                segLens.push(l); totalLen += l;
              }
              const speedPx = 220;
              for (let k = 0; k < 4; k++) {
                let d = ((animT * speedPx) + k * (totalLen / 4)) % totalLen;
                for (let i = 0; i < segLens.length; i++) {
                  if (d <= segLens[i]) {
                    const u = d / Math.max(0.001, segLens[i]);
                    const pxP = lerp(pathPts[i].x, pathPts[i + 1].x, u);
                    const pyP = lerp(pathPts[i].y, pathPts[i + 1].y, u);
                    ctx.fillStyle = '#ffffff';
                    ctx.shadowColor = beamCol;
                    ctx.shadowBlur = 10;
                    ctx.beginPath(); ctx.arc(pxP, pyP, 3.8, 0, Math.PI * 2); ctx.fill();
                    break;
                  }
                  d -= segLens[i];
                }
              }
            }
            ctx.restore();

            // 6. Normal line & incidence angle arc i at first reflection point
            if (showNormal && firstBounce) {
              ctx.save();
              ctx.strokeStyle = 'rgba(250,204,21,0.75)';
              ctx.lineWidth = 1.3;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(firstBounce.x, firstBounce.y - 34);
              ctx.lineTo(firstBounce.x, firstBounce.y + 34);
              ctx.stroke();
              ctx.setLineDash([]);
              drawLabel(ctx, `i = ${fmt(wallInc, 1)}°`, firstBounce.x - 10, firstBounce.y - firstBounce.dirY * 26, '#fde047', false, 'right');
              ctx.restore();
            }

            // 7. Optical Receiver / Photodetector on the right end
            ctx.save();
            const recColor = guided ? '#10b981' : '#334155';
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = guided ? '#34d399' : '#475569';
            ctx.lineWidth = 2;
            drawRoundRect(ctx, x1, yCoreTop + 8, 28, coreH - 16, 6);
            ctx.fill(); ctx.stroke();
            if (guided) {
              ctx.shadowColor = '#34d399';
              ctx.shadowBlur = 16;
            }
            ctx.fillStyle = recColor;
            ctx.beginPath(); ctx.arc(x1 + 14, cy, 8, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
            drawLabel(ctx, guided ? __t('s.de96b83a') : __t('s.8a213017'), x1 + 14, yCoreBot + 24, guided ? '#34d399' : '#94a3b8', false, 'center');
            ctx.restore();

            api.setReadout('igh', `${fmt(igh, 1)}°`, '#fbbf24');
            api.setReadout('inc', `${fmt(wallInc, 1)}°`, guided ? '#38bdf8' : '#fb7185');
            api.setReadout('bounces', guided ? __t('s.2f8b96d1', bounces) : __t('s.7c1948b8'), guided ? '#34d399' : '#fb7185');
            api.setReadout('state', guided ? __t('s.987e2631') : __t('s.f4b2d526'), guided ? '#34d399' : '#fb7185');
            api.setStatus(
              guided
                ? __t('s.d83606f0', fmt(wallInc,1), fmt(igh,1), bounces)
                : __t('s.9ce74ece', fmt(wallInc,1), fmt(igh,1))
            );
          }
        };
      }
    },
    {
      id: 'ac_effects', grade: 'KHTN', topic: __t('s.f75248f2'),
      title: __t('s.7ac955c1'),
      hint: __t('s.ca4d8f8b'),
      formulas: [__t('s.179ad340'), __t('s.7f0d6cbc')],
      guide: __t('s.917759e9'),
      create(api) {
        let mode = 'heat', amp = 2.0, freq = 1.0, t = 0;
        api.addSelect({ label: __t('s.56a49df5'), value: mode, options: [
          { value: 'heat', label: __t('s.92e7cf12') },
          { value: 'light', label: __t('s.9f1c9670') },
          { value: 'mag', label: __t('s.bd1e0d19') }
        ], onChange: v => mode = v });
        api.addSlider({ label: __t('s.c29218e4'), min: 0.4, max: 3.0, step: 0.2, value: amp, unit: 'A', onChange: v => amp = v });
        api.addSlider({ label: __t('s.7831f67e'), min: 0.4, max: 2.2, step: 0.2, value: freq, unit: 'Hz', onChange: v => freq = v });
        api.addReadout('i', __t('s.502552b6'));
        api.addReadout('Irms', __t('s.d6592c7c'));
        return {
          reset() { t = 0; },
          update(dt) { t += dt; },
          draw(ctx, w, h) {
            const col = C();
            const iNow = amp * Math.sin(2 * Math.PI * freq * t);
            const leftW = w * 0.48;
            drawBoxPanel(ctx, 18, 18, leftW - 24, h - 36, mode === 'heat' ? __t('s.3a40e5b8') : mode === 'light' ? __t('s.2393b4f7') : __t('s.859fee1a'));
            const cx = 18 + (leftW - 24) / 2, cy = h / 2;
            const mag = Math.abs(iNow) / 3.0;
            if (mode === 'heat') {
              const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 90);
              g.addColorStop(0, `rgba(249,115,22,${0.65 * mag})`); g.addColorStop(1, 'rgba(249,115,22,0)');
              ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 90, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = `rgb(${160 + Math.round(95 * mag)}, ${80 - Math.round(20 * mag)}, 30)`; ctx.lineWidth = 5;
              ctx.beginPath(); ctx.moveTo(cx - 80, cy);
              for (let x = -70; x <= 70; x += 14) ctx.lineTo(cx + x, cy + (Math.abs(x / 14) % 2 === 0 ? -18 : 18));
              ctx.lineTo(cx + 80, cy); ctx.stroke();
            } else if (mode === 'light') {
              const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 36 + mag * 72);
              g.addColorStop(0, `rgba(253,224,71,${0.95 * mag})`); g.addColorStop(1, 'rgba(253,224,71,0)');
              ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 36 + mag * 72, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
            } else {
              drawBarMagnet3D(ctx, cx, cy - 28, 120, 34);
              drawCompassNeedle(ctx, cx, cy + 46, iNow >= 0 ? 0 : Math.PI, 26);
              drawLabel(ctx, iNow >= 0 ? __t('s.b05d0335') : __t('s.0e7c6eb3'), cx, cy + 84, col.cyan, false, 'center');
            }
            const gx = leftW + 8, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.9d837b0b'));
            const ox = gx + 36, oy = h / 2, pw = gw - 52, ph = h * 0.30;
            ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + pw, oy); ctx.stroke();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.5; ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
              const τ = t - 4 + (i / 120) * 4;
              const px = ox + (i / 120) * pw, py = oy - (amp / 3.2) * ph * Math.sin(2 * Math.PI * freq * τ);
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.fillStyle = col.coral; ctx.beginPath(); ctx.arc(ox + pw, oy - (iNow / 3.2) * ph, 5.5, 0, Math.PI * 2); ctx.fill();
            api.setReadout('i', `${fmt(iNow, 2)} A`, col.coral);
            api.setReadout('Irms', `${fmt(amp / Math.SQRT2, 2)} A`, col.accent);
            api.setStatus(__t('s.e999ae2a', freq));
          }
        };
      }
    }


    ,
    {
      id: 'focal_lab', grade: 'KHTN', topic: __t('s.ea1d6630'),
      title: __t('s.b92b02ef'),
      hint: __t('s.2489a485'),
      formulas: [__t('s.ef995be2'), __t('s.fe9ceef2'), __t('s.eabc7912')],
      guide: __t('s.b6450bc1'),
      create(api) {
        const lenses = {
          A: { name: __t('s.53a593a1'), f: 10 },
          B: { name: __t('s.31b14190'), f: 12 },
          C: { name: __t('s.95b61fc6'), f: 15 }
        };
        let lensKey = 'B';
        let d = 24;
        let records = [];
        let revealF = false;
        let dragging = false;

        api.addSelect({ label: __t('s.980cf735'), value: lensKey, options: [
          { value: 'A', label: __t('s.34975681') },
          { value: 'B', label: __t('s.266946cd') },
          { value: 'C', label: __t('s.13ab96b8') }
        ], onChange: v => { lensKey = v; revealF = false; } });
        const sD = api.addSlider({ label: __t('s.005ef42d'), min: 13, max: 36, step: 0.25, value: d, unit: 'cm', onChange: v => d = v });
        api.addToggle({ label: __t('s.ced1c480'), checked: false, onChange: v => revealF = v });
        api.addButtons([
          { label: __t('s.4113ce1e'), primary: true, onClick: () => {
            const fReal = lenses[lensKey].f;
            const sharp = clamp(1 - Math.abs(d - 2 * fReal) / 8, 0, 1);
            records.push({ k: lensKey, L: d * 2, f: d / 2, sharp });
          }},
          { label: __t('s.09ed619f'), onClick: () => { d = lenses[lensKey].f * 2; sD.set(d); } },
          { label: __t('s.cc8da338'), onClick: () => records = [] }
        ]);
        api.addReadout('L', __t('s.63b85f6c'));
        api.addReadout('fCalc', __t('s.edd400fd'));
        api.addReadout('sharp', __t('s.92a7de44'));
        api.addReadout('fAvg', __t('s.487bb714'));

        return {
          reset() { d = 24; records = []; sD.set(24); revealF = false; },
          update() {},
          onPointerDown(x, y, w) {
            if (x < w * 0.68) dragging = true;
          },
          onPointerMove(x, y, w) {
            if (!dragging) return;
            const benchW = w * 0.66 - 24;
            const ox = 18 + benchW / 2;
            const sc = Math.min(8.2, (benchW - 76) / 76);
            d = Math.round(clamp(Math.abs(x - ox) / sc, 13, 36) * 4) / 4;
            sD.set(d);
          },
          onPointerUp() { dragging = false; },
          draw(ctx, w, h) {
            const col = C();
            const fReal = lenses[lensKey].f;
            // Real geometric circle-of-confusion blur at screen d' = d
            const imgDist = (d * fReal) / (d - fReal); // real image distance
            const blurCm = Math.abs(imgDist - d);
            const sharpness = clamp(1 - blurCm / 18, 0, 1);
            const focused = sharpness >= 0.94;

            // Layout: Left 66% optical bench, Right 34% live screen preview & table
            const leftW = Math.floor(w * 0.66) - 24;
            drawBoxPanel(ctx, 18, 18, leftW, h - 36, __t('s.156f7b75'));
            const ox = 18 + leftW / 2;
            const axisY = h * 0.48;
            const benchY = h * 0.72;
            const sc = Math.min(8.2, (leftW - 76) / 76);

            const objX = ox - d * sc;
            const scrX = ox + d * sc;
            const imgX = ox + clamp(imgDist, 6, 42) * sc;

            // 1. Graduated Aluminum Optical Bench & Ruler
            const bLeft = 36, bRight = 18 + leftW - 18;
            const railG = ctx.createLinearGradient(0, benchY, 0, benchY + 22);
            railG.addColorStop(0, '#cbd5e1'); railG.addColorStop(0.45, '#64748b'); railG.addColorStop(1, '#334155');
            ctx.fillStyle = railG;
            drawRoundRect(ctx, bLeft, benchY, bRight - bLeft, 20, 4); ctx.fill();
            ctx.font = '9.5px monospace'; ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            for (let cm = -35; cm <= 35; cm += 5) {
              const rx = ox + cm * sc;
              if (rx < bLeft + 8 || rx > bRight - 8) continue;
              const major = cm % 10 === 0;
              ctx.strokeStyle = major ? '#f8fafc' : 'rgba(248,250,252,0.5)';
              ctx.lineWidth = major ? 1.5 : 1;
              ctx.beginPath(); ctx.moveTo(rx, benchY); ctx.lineTo(rx, benchY + (major ? 8 : 5)); ctx.stroke();
              if (major) ctx.fillText(`${Math.abs(cm)}`, rx, benchY + 24);
            }
            // Optical axis dashed line
            ctx.save(); ctx.strokeStyle = col.dim; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(bLeft + 8, axisY); ctx.lineTo(bRight - 8, axisY); ctx.stroke(); ctx.restore();

            // 2. Converging light cone rays from E lamp through lens to focus & screen
            const hObjPx = 30;
            const coneTopStart = axisY - hObjPx, coneBotStart = axisY + hObjPx;
            const gRay = ctx.createLinearGradient(objX, axisY, scrX, axisY);
            gRay.addColorStop(0, 'rgba(253,224,71,0.34)');
            gRay.addColorStop(0.5, 'rgba(253,224,71,0.16)');
            gRay.addColorStop(1, focused ? 'rgba(52,211,153,0.30)' : 'rgba(251,191,36,0.14)');
            ctx.save(); ctx.fillStyle = gRay;
            ctx.beginPath();
            ctx.moveTo(objX + 8, coneTopStart); ctx.lineTo(ox, axisY - 56);
            ctx.lineTo(ox, axisY + 56); ctx.lineTo(objX + 8, coneBotStart);
            ctx.closePath(); ctx.fill();
            // After lens rays converging at actual image plane imgX
            ctx.beginPath();
            ctx.moveTo(ox, axisY - 56); ctx.lineTo(scrX, axisY + (56 * (scrX - imgX)) / Math.max(10, imgX - ox));
            ctx.lineTo(scrX, axisY - (56 * (scrX - imgX)) / Math.max(10, imgX - ox));
            ctx.lineTo(ox, axisY + 56);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = focused ? '#34d399' : '#fbbf24'; ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.moveTo(objX + 8, axisY - 22); ctx.lineTo(ox, axisY - 22); ctx.lineTo(imgX, axisY + 22);
            ctx.moveTo(objX + 8, axisY - 22); ctx.lineTo(imgX, axisY + 22);
            ctx.stroke();
            ctx.restore();

            // 3. Illuminated Lamp Box ("Vật sáng E") + stand
            ctx.fillStyle = '#475569'; ctx.fillRect(objX - 4, axisY + 34, 8, benchY - (axisY + 34));
            drawRoundRect(ctx, objX - 24, axisY - 36, 32, 72, 6);
            ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('E', objX - 8, axisY);
            drawLabel(ctx, __t('s.0ec5dd05'), objX - 8, axisY - 50, col.amber, false, 'center');

            // 4. Center Converging Lens + holder
            ctx.fillStyle = '#475569'; ctx.fillRect(ox - 4, axisY + 62, 8, benchY - (axisY + 62));
            ctx.fillStyle = 'rgba(56,189,248,0.25)'; ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(ox, axisY - 62); ctx.quadraticCurveTo(ox + 16, axisY, ox, axisY + 62); ctx.quadraticCurveTo(ox - 16, axisY, ox, axisY - 62); ctx.fill(); ctx.stroke();
            drawLabel(ctx, revealF ? `O (f=${fReal}cm)` : `TK ${lensKey}`, ox, axisY - 76, col.cyan, false, 'center');

            // 5. Screen Board + stand
            ctx.fillStyle = '#475569'; ctx.fillRect(scrX - 4, axisY + 56, 8, benchY - (axisY + 56));
            drawRoundRect(ctx, scrX - 6, axisY - 58, 12, 116, 3);
            ctx.fillStyle = focused ? '#059669' : '#1e293b'; ctx.fill();
            ctx.strokeStyle = focused ? '#34d399' : '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
            drawLabel(ctx, __t('s.d60b1788'), scrX, axisY - 72, focused ? col.accent : col.dim, false, 'center');

            // Distance caliper dimension bars
            const dimY = benchY + 46;
            drawArrow(ctx, ox, dimY, objX, dimY, col.cyan, 1.5, 5);
            drawArrow(ctx, objX, dimY, ox, dimY, col.cyan, 1.5, 5);
            drawLabel(ctx, `d = ${fmt(d,1)} cm`, (ox + objX) / 2, dimY + 14, col.cyan, false, 'center');
            drawArrow(ctx, ox, dimY, scrX, dimY, col.amber, 1.5, 5);
            drawArrow(ctx, scrX, dimY, ox, dimY, col.amber, 1.5, 5);
            drawLabel(ctx, `d′ = ${fmt(d,1)} cm`, (ox + scrX) / 2, dimY + 14, col.amber, false, 'center');

            // RIGHT PANEL: Live Screen Image Preview + Sharpness Bar + Records
            const rx = 30 + leftW, rw = w - rx - 18;
            drawBoxPanel(ctx, rx, 18, rw, h - 36, __t('s.40899d12'));
            const scrBoxX = rx + 18, scrBoxY = 50, scrBoxW = rw - 36, scrBoxH = Math.min(180, h * 0.42);
            drawRoundRect(ctx, scrBoxX, scrBoxY, scrBoxW, scrBoxH, 10);
            ctx.fillStyle = '#060a14'; ctx.fill();
            ctx.strokeStyle = focused ? '#34d399' : '#475569'; ctx.lineWidth = focused ? 2.6 : 1.5; ctx.stroke();

            // Inverted glowing letter E with physically scaled blur
            ctx.save();
            ctx.translate(scrBoxX + scrBoxW / 2, scrBoxY + scrBoxH / 2);
            ctx.scale(-1, -1); // real image is inverted!
            ctx.filter = `blur(${((1 - sharpness) * 11).toFixed(1)}px)`;
            ctx.fillStyle = focused ? '#fef08a' : '#fbbf24';
            ctx.globalAlpha = 0.28 + sharpness * 0.72;
            ctx.font = 'bold 88px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('E', 0, 0);
            ctx.restore();

            // Sharpness bar
            const barY = scrBoxY + scrBoxH + 18;
            drawLabel(ctx, __t('s.22817631', fmt(sharpness * 100, 0)), scrBoxX, barY, focused ? col.accent : col.amber, false, 'left');
            drawRoundRect(ctx, scrBoxX, barY + 12, scrBoxW, 10, 5);
            ctx.fillStyle = col.light ? '#e2e8f0' : '#1e293b'; ctx.fill();
            drawRoundRect(ctx, scrBoxX, barY + 12, Math.max(4, scrBoxW * sharpness), 10, 5);
            ctx.fillStyle = focused ? '#10b981' : '#f59e0b'; ctx.fill();

            // Mini measurement log table
            const tY = barY + 42;
            ctx.font = 'bold 10.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'left';
            ctx.fillText(__t('s.cbaabdda'), scrBoxX, tY);
            const shown = records.slice(-5);
            shown.forEach((rec, i) => {
              const yy = tY + 18 + i * 18;
              ctx.fillStyle = rec.sharp > 0.9 ? col.accent : col.text;
              ctx.fillText(`#${records.length - shown.length + i + 1}    ${fmt(rec.L,1)}     ${fmt(rec.f,2)} cm`, scrBoxX, yy);
            });

            const fAvg = records.length ? records.reduce((a, r) => a + r.f, 0) / records.length : null;
            api.setReadout('L', `${fmt(d * 2, 1)} cm`);
            api.setReadout('fCalc', `${fmt(d / 2, 2)} cm`, col.cyan);
            api.setReadout('sharp', `${fmt(sharpness * 100, 0)}%`, focused ? col.accent : col.amber);
            api.setReadout('fAvg', fAvg !== null ? `${fmt(fAvg, 2)} cm` : __t('s.e7940337'), col.accent);
            api.setStatus(focused
              ? __t('s.3d4b2122', fmt(d*2,1), fmt(d/2,2))
              : __t('s.28a580c0'));
          }
        };
      }
    },
    {
      id: 'energy_cycle', grade: 'KHTN', topic: __t('s.f2c82118'),
      title: __t('s.f7626737'),
      hint: __t('s.8277f0b9'),
      formulas: [__t('s.f702e6f8')],
      guide: __t('s.55098ae9'),
      create(api) {
        let mode = 'bio', t = 0, power = 1.0;
        const sMode = api.addSelect({ label: __t('s.755e98ee'), value: mode, options: [
          { value: 'bio', label: __t('s.9fdddb5b') },
          { value: 'wind', label: __t('s.0920dfea') },
          { value: 'fossil', label: __t('s.52973578') }
        ], onChange: v => { mode = v; } });
        api.addButtons([
          { label: __t('s.9fdddb5b'), onClick: () => { mode = 'bio'; sMode.set('bio'); } },
          { label: __t('s.0920dfea'), onClick: () => { mode = 'wind'; sMode.set('wind'); } },
          { label: __t('s.52973578'), onClick: () => { mode = 'fossil'; sMode.set('fossil'); } }
        ]);
        api.addReadout('src', __t('s.b071d309'));
        api.addReadout('type', __t('s.2a4d0b54'));

        // Helper: point & tangent on quadratic Bezier curve
        const qPt = (p0, p1, p2, u) => {
          const m = 1 - u;
          return {
            x: m * m * p0.x + 2 * m * u * p1.x + u * u * p2.x,
            y: m * m * p0.y + 2 * m * u * p1.y + u * u * p2.y
          };
        };
        const qTan = (p0, p1, p2, u) => ({
          x: 2 * (1 - u) * (p1.x - p0.x) + 2 * u * (p2.x - p1.x),
          y: 2 * (1 - u) * (p1.y - p0.y) + 2 * u * (p2.y - p1.y)
        });

        const drawEnergyArc = (ctx, p0, cp, p2, colorA, colorB, phase, count = 4) => {
          // Soft outer glow track
          ctx.save();
          const g = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
          g.addColorStop(0, colorA);
          g.addColorStop(1, colorB);
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.20;
          ctx.strokeStyle = g;
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(cp.x, cp.y, p2.x, p2.y); ctx.stroke();

          // Dashed flow line
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = 2.6;
          ctx.setLineDash([7, 7]);
          ctx.lineDashOffset = -phase * 48;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(cp.x, cp.y, p2.x, p2.y); ctx.stroke();
          ctx.setLineDash([]);

          // Arrow head near end
          const ahPt = qPt(p0, cp, p2, 0.94);
          const ahT = qTan(p0, cp, p2, 0.94);
          const ang = Math.atan2(ahT.y, ahT.x);
          ctx.translate(ahPt.x, ahPt.y);
          ctx.rotate(ang);
          ctx.fillStyle = colorB;
          ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -5.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5.5); ctx.closePath(); ctx.fill();
          ctx.restore();

          // Flowing glowing energy pulses
          for (let i = 0; i < count; i++) {
            const u = (phase * 0.42 + i / count) % 1;
            const pt = qPt(p0, cp, p2, u);
            const alpha = Math.sin(u * Math.PI);
            ctx.save();
            const pg = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, 11);
            pg.addColorStop(0, `rgba(255,255,255,${0.95 * alpha})`);
            pg.addColorStop(0.35, colorA);
            pg.addColorStop(1, 'rgba(251,191,36,0)');
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pg;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fffbeb';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        };

        const drawCard = (ctx, x, y, cw, ch, accent, col) => {
          ctx.save();
          ctx.shadowColor = 'rgba(15,23,42,0.14)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 8;
          ctx.fillStyle = col.panel;
          drawRoundRect(ctx, x, y, cw, ch, 16);
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.72;
          drawRoundRect(ctx, x, y, cw, ch, 16);
          ctx.stroke();

          // Accent top strip
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = accent;
          drawRoundRect(ctx, x + 18, y - 1, cw - 36, 4.5, 2.5);
          ctx.fill();
          ctx.restore();
        };

        const drawSun = (ctx, sx, sy, r, time, label, col) => {
          ctx.save();
          // Outer soft corona
          const halo = ctx.createRadialGradient(sx, sy, r * 0.4, sx, sy, r * 2.35);
          halo.addColorStop(0, 'rgba(254,240,138,0.85)');
          halo.addColorStop(0.42, 'rgba(251,191,36,0.34)');
          halo.addColorStop(1, 'rgba(251,191,36,0)');
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(sx, sy, r * 2.35, 0, Math.PI * 2); ctx.fill();

          // Rotating stylized rays
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(time * 0.28);
          const rayCount = 12;
          for (let i = 0; i < rayCount; i++) {
            const a = (i / rayCount) * Math.PI * 2;
            const pulse = 1 + 0.14 * Math.sin(time * 3.2 + i * 1.3);
            const r1 = r * 1.12;
            const r2 = r * (i % 2 === 0 ? 1.56 : 1.38) * pulse;
            ctx.strokeStyle = i % 2 === 0 ? '#f59e0b' : '#fbbf24';
            ctx.lineWidth = i % 2 === 0 ? 3.5 : 2.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
            ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
            ctx.stroke();
          }
          ctx.restore();

          // Core solar sphere
          const core = ctx.createRadialGradient(sx - r * 0.28, sy - r * 0.28, r * 0.12, sx, sy, r);
          core.addColorStop(0, '#fefce8');
          core.addColorStop(0.48, '#fde047');
          core.addColorStop(0.92, '#f59e0b');
          core.addColorStop(1, '#d97706');
          ctx.fillStyle = core;
          ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(217,119,6,0.45)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.restore();

          // Label pill under sun
          drawLabel(ctx, label, sx, sy + r + 26, col.amber, false, 'center');
        };

        const drawStageArt = (ctx, cx, cy, kind, stage, time) => {
          ctx.save();
          ctx.translate(cx, cy);
          const sway = Math.sin(time * 2.1) * 3.5;

          if (kind === 'bio' && stage === 1) {
            // Animated lush tree + rising O2/photosynthesis sparkles
            ctx.fillStyle = '#92400e';
            ctx.beginPath();
            ctx.moveTo(-8, 34); ctx.quadraticCurveTo(-5, 10, -4, -4);
            ctx.lineTo(4, -4); ctx.quadraticCurveTo(5, 10, 8, 34);
            ctx.closePath(); ctx.fill();
            // Ground patch
            ctx.fillStyle = '#16a34a';
            ctx.beginPath(); ctx.ellipse(0, 34, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
            // Canopy puffs
            const puffs = [
              { x: -16 + sway * 0.7, y: -2, r: 17, c: '#16a34a' },
              { x: 16 + sway * 0.7, y: -2, r: 17, c: '#15803d' },
              { x: -6 + sway, y: -15, r: 18, c: '#22c55e' },
              { x: 9 + sway, y: -12, r: 15, c: '#4ade80' }
            ];
            for (const p of puffs) {
              ctx.fillStyle = p.c;
              ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
            }
            // Rising oxygen / glucose shimmer dots
            for (let i = 0; i < 4; i++) {
              const f = (time * 0.55 + i * 0.25) % 1;
              const px = Math.sin(time * 2 + i * 1.9) * 20;
              const py = -12 - f * 28;
              ctx.globalAlpha = Math.sin(f * Math.PI);
              ctx.fillStyle = i % 2 === 0 ? '#86efac' : '#38bdf8';
              ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
            }
          } else if (kind === 'bio' && stage === 2) {
            // Golden leaf / biomass / food emblem
            ctx.fillStyle = 'rgba(34,197,94,0.14)';
            ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
            // Red apple / fruit
            const ag = ctx.createRadialGradient(-8, -4, 3, -4, 4, 20);
            ag.addColorStop(0, '#fca5a5'); ag.addColorStop(0.55, '#ef4444'); ag.addColorStop(1, '#b91c1c');
            ctx.fillStyle = ag;
            ctx.beginPath(); ctx.arc(-7, 8, 15, 0, Math.PI * 2); ctx.fill();
            // Stem & leaf
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(-7, -7); ctx.quadraticCurveTo(-5, -16, 1, -18); ctx.stroke();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(4, -12, 9, 4.5, -0.45, 0, Math.PI * 2); ctx.fill();
            // Golden wheat stalk on right
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(12, 26); ctx.quadraticCurveTo(18 + sway * 0.4, 2, 22 + sway * 0.7, -20); ctx.stroke();
            for (let i = 0; i < 4; i++) {
              const wy = -14 + i * 7;
              const wx = 19 - i * 1.4 + sway * (0.6 - i * 0.12);
              ctx.fillStyle = '#f59e0b';
              ctx.beginPath(); ctx.ellipse(wx - 4, wy, 4.5, 2.6, -0.6, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.ellipse(wx + 4, wy + 1, 4.5, 2.6, 0.6, 0, Math.PI * 2); ctx.fill();
            }
          } else if (kind === 'wind' && stage === 1) {
            // Animated ocean + evaporation wisps + puffy cloud
            ctx.fillStyle = '#0ea5e9';
            ctx.beginPath();
            ctx.moveTo(-36, 18);
            for (let x = -36; x <= 36; x += 6) {
              ctx.lineTo(x, 18 + Math.sin(x * 0.16 + time * 3.5) * 3.5);
            }
            ctx.lineTo(36, 34); ctx.lineTo(-36, 34); ctx.closePath(); ctx.fill();
            // Rising evaporation waves
            ctx.strokeStyle = 'rgba(56,189,248,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
            for (let i = -1; i <= 1; i++) {
              const off = (time * 18 + (i + 1) * 9) % 24;
              ctx.globalAlpha = Math.sin((off / 24) * Math.PI);
              ctx.beginPath();
              ctx.moveTo(i * 15, 12 - off);
              ctx.quadraticCurveTo(i * 15 + 4, 6 - off, i * 15, -off);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
            // Drifting cloud
            const cxOff = Math.sin(time * 0.9) * 5;
            ctx.fillStyle = '#e0f2fe';
            ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(-12 + cxOff, -16, 11, 0, Math.PI * 2);
            ctx.arc(0 + cxOff, -20, 14, 0, Math.PI * 2);
            ctx.arc(14 + cxOff, -15, 10, 0, Math.PI * 2);
            ctx.fill();
            // Wind streak lines
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8;
            for (let i = 0; i < 2; i++) {
              const wx = -26 + ((time * 36 + i * 24) % 52);
              ctx.globalAlpha = 0.7;
              ctx.beginPath(); ctx.moveTo(wx, -2 + i * 7); ctx.lineTo(wx + 16, -2 + i * 7); ctx.stroke();
            }
          } else if (kind === 'wind' && stage === 2) {
            // Spinning wind turbine + mini hydro waterfall
            // Tower
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath(); ctx.moveTo(-14, 34); ctx.lineTo(-11, -12); ctx.lineTo(-7, -12); ctx.lineTo(-4, 34); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.stroke();
            // Blades
            ctx.save();
            ctx.translate(-9, -12);
            ctx.rotate(time * 3.1);
            for (let i = 0; i < 3; i++) {
              ctx.rotate((Math.PI * 2) / 3);
              ctx.fillStyle = '#f8fafc';
              ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3, -18); ctx.lineTo(0, -25); ctx.lineTo(2.5, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            ctx.fillStyle = '#0284c7';
            ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            // Hydro dam block on right
            ctx.fillStyle = '#64748b';
            ctx.beginPath(); ctx.moveTo(14, 34); ctx.lineTo(14, -4); ctx.lineTo(28, 34); ctx.closePath(); ctx.fill();
            // Falling water streaks
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
            for (let i = 0; i < 3; i++) {
              const fy = -2 + ((time * 42 + i * 11) % 30);
              ctx.beginPath(); ctx.moveTo(22 + i * 4, fy); ctx.lineTo(24 + i * 4, Math.min(34, fy + 8)); ctx.stroke();
            }
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(10, 29, 26, 5);
          } else if (kind === 'fossil' && stage === 1) {
            // Stratified geological layers pressing down over organic seam
            const layers = [
              { y: -22, h: 12, c: '#a16207' },
              { y: -10, h: 13, c: '#92400e' },
              { y: 3, h: 13, c: '#78350f' },
              { y: 16, h: 16, c: '#1e293b' }
            ];
            for (const l of layers) {
              ctx.fillStyle = l.c;
              drawRoundRect(ctx, -34, l.y, 68, l.h, 2);
              ctx.fill();
            }
            // Buried glowing organic fossil flecks in deep layer
            for (let i = -2; i <= 2; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#475569' : '#f59e0b';
              ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 2.5 + i);
              ctx.beginPath(); ctx.ellipse(i * 11, 24, 4.5, 2.5, 0.2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
            // Animated downward pressure arrows
            const pOff = Math.sin(time * 3) * 3;
            ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.2;
            for (const px of [-16, 0, 16]) {
              ctx.beginPath(); ctx.moveTo(px, -33 + pOff); ctx.lineTo(px, -21 + pOff); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(px - 3.5, -24 + pOff); ctx.lineTo(px, -19 + pOff); ctx.lineTo(px + 3.5, -24 + pOff); ctx.stroke();
            }
          } else {
            // Coal chunk + oil drop + gas flame
            // Coal rocks
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(-30, 30); ctx.lineTo(-24, 14); ctx.lineTo(-8, 12); ctx.lineTo(-4, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Oil drop
            const og = ctx.createLinearGradient(0, -10, 0, 30);
            og.addColorStop(0, '#334155'); og.addColorStop(1, '#09090b');
            ctx.fillStyle = og;
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.bezierCurveTo(22, 14, 22, 30, 10, 30);
            ctx.bezierCurveTo(-2, 30, -2, 14, 10, 0);
            ctx.fill();
            // Dancing flame above
            const fH = Math.sin(time * 9) * 3;
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(10, -24 + fH);
            ctx.quadraticCurveTo(24, -8, 10, 6);
            ctx.quadraticCurveTo(-4, -8, 10, -24 + fH);
            ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.moveTo(10, -15 + fH * 0.6);
            ctx.quadraticCurveTo(17, -6, 10, 3);
            ctx.quadraticCurveTo(3, -6, 10, -15 + fH * 0.6);
            ctx.fill();
          }
          ctx.restore();
        };

        return {
          reset() { t = 0; power = 1.0; },
          update(dt) { t += dt * power; },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);

            // Soft thematic horizon/landscape band at bottom
            ctx.save();
            const bandY = h * 0.72;
            const bgG = ctx.createLinearGradient(0, bandY, 0, h);
            if (mode === 'bio') {
              bgG.addColorStop(0, 'rgba(34,197,94,0.12)');
              bgG.addColorStop(1, 'rgba(21,128,61,0.20)');
            } else if (mode === 'wind') {
              bgG.addColorStop(0, 'rgba(14,165,233,0.13)');
              bgG.addColorStop(1, 'rgba(2,132,199,0.22)');
            } else {
              bgG.addColorStop(0, 'rgba(180,83,9,0.12)');
              bgG.addColorStop(1, 'rgba(30,41,59,0.24)');
            }
            ctx.fillStyle = bgG;
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let x = 0; x <= w; x += 24) {
              const wave = Math.sin(x * 0.008 + (mode === 'wind' ? t * 1.4 : 0)) * 16 + Math.cos(x * 0.017) * 8;
              ctx.lineTo(x, bandY + wave);
            }
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            const midTxt = mode === 'bio' ? __t('s.7a1b43d4') : mode === 'wind' ? __t('s.48647069') : __t('s.755174c2');
            const endTxt = mode === 'bio' ? __t('s.d471341a') : mode === 'wind' ? __t('s.cf0cbf39') : __t('s.8d3fc716');
            const accentMid = mode === 'bio' ? '#16a34a' : mode === 'wind' ? '#0284c7' : '#b45309';
            const accentEnd = mode === 'bio' ? '#059669' : mode === 'wind' ? '#0ea5e9' : '#ea580c';

            // Stage coordinates
            const cw = Math.min(182, Math.max(146, w * 0.23));
            const ch = Math.min(158, Math.max(134, h * 0.34));
            const sun = { x: w * 0.17, y: h * 0.36 };
            const mid = { x: w * 0.50, y: h * 0.54 };
            const end = { x: w * 0.83, y: h * 0.39 };
            const sunR = Math.min(40, Math.max(30, w * 0.048));

            // Top chain header strip (hand-drawn step badges & arrows, zero Unicode icons)
            ctx.save();
            ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
            const s1 = __t('s.5593c0c1');
            const s2 = midTxt;
            const s3 = endTxt;
            const ws1 = ctx.measureText(s1).width;
            const ws2 = ctx.measureText(s2).width;
            const ws3 = ctx.measureText(s3).width;
            const badgeGap = 20, arrowGap = 34;
            const totalW = badgeGap + ws1 + arrowGap + badgeGap + ws2 + arrowGap + badgeGap + ws3;
            let hx = w / 2 - totalW / 2;
            const hy = 30;
            ctx.fillStyle = col.dim;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            if (window.DrawKit) {
              DrawKit.stepBadge(ctx, 1, hx + 7, hy, 8, '#f59e0b', '#ffffff');
              ctx.fillText(s1, hx + badgeGap, hy);
              hx += badgeGap + ws1;
              DrawKit.arrow(ctx, hx + 8, hy, hx + arrowGap - 8, hy, { color: col.dim, lineWidth: 1.4, headSize: 5 });
              hx += arrowGap;
              DrawKit.stepBadge(ctx, 2, hx + 7, hy, 8, accentMid, '#ffffff');
              ctx.fillText(s2, hx + badgeGap, hy);
              hx += badgeGap + ws2;
              DrawKit.arrow(ctx, hx + 8, hy, hx + arrowGap - 8, hy, { color: col.dim, lineWidth: 1.4, headSize: 5 });
              hx += arrowGap;
              DrawKit.stepBadge(ctx, 3, hx + 7, hy, 8, accentEnd, '#ffffff');
              ctx.fillText(s3, hx + badgeGap, hy);
            } else {
              drawLabel(ctx, `1 ${s1}  -  2 ${s2}  -  3 ${s3}`, w / 2, hy, col.dim, false, 'center');
            }
            ctx.restore();

            // Curved flowing energy paths behind cards
            const a1Start = { x: sun.x + sunR + 12, y: sun.y + 8 };
            const a1End = { x: mid.x - cw / 2 - 6, y: mid.y - 6 };
            const a1Cp = { x: (a1Start.x + a1End.x) / 2, y: Math.min(a1Start.y, a1End.y) - 48 };

            const a2Start = { x: mid.x + cw / 2 + 6, y: mid.y - 10 };
            const a2End = { x: end.x - cw / 2 - 6, y: end.y + 10 };
            const a2Cp = { x: (a2Start.x + a2End.x) / 2, y: Math.min(a2Start.y, a2End.y) - 44 };

            drawEnergyArc(ctx, a1Start, a1Cp, a1End, '#f59e0b', accentMid, t, 4);
            drawEnergyArc(ctx, a2Start, a2Cp, a2End, accentMid, accentEnd, t + 0.5, 4);

            // Stage 1: Animated Sun
            drawSun(ctx, sun.x, sun.y, sunR, t, __t('s.5593c0c1'), col);

            // Stage 2: Transformation card
            drawCard(ctx, mid.x - cw / 2, mid.y - ch / 2, cw, ch, accentMid, col);
            drawStageArt(ctx, mid.x, mid.y - 16, mode, 1, t);
            drawLabel(ctx, midTxt, mid.x, mid.y + ch / 2 - 20, accentMid, false, 'center');

            // Stage 3: Final usable energy card
            drawCard(ctx, end.x - cw / 2, end.y - ch / 2, cw, ch, accentEnd, col);
            drawStageArt(ctx, end.x, end.y - 16, mode, 2, t);
            drawLabel(ctx, endTxt, end.x, end.y + ch / 2 - 20, accentEnd, false, 'center');

            api.setReadout('src', __t('s.90afe0f2'), col.amber);
            api.setReadout('type', endTxt, col.accent);
            api.setStatus(__t('s.fb2f3a80', midTxt, endTxt));
          }
        };
      }
    },
    {
      id: 'hydraulic_car', grade: 'KHTN', topic: __t('s.e6631213'),
      title: __t('s.86a7a158'),
      hint: __t('s.923c2c03'),
      formulas: ['p = F<sub>1</sub> / S<sub>1</sub> = F<sub>2</sub> / S<sub>2</sub>', __t('s.3b7209b6'), __t('s.33f22fa0')],
      guide: __t('s.4ffe29a6'),
      create(api) {
        let mode = 'lift'; // 'lift' | 'press'
        let S1 = 10, S2 = 200, carMass = 1200, F1 = 700;
        let h1 = 0, pressAmount = 0;
        const g = 9.8, H1_MAX_CM = 40;

        // Fixed population of persistent particles (NEVER created, NEVER destroyed)
        // Region tags: 'L' (left cylinder), 'P' (connecting pipe), 'R' (right cylinder)
        // Stored in normalized local coords (u in 0..1, v in 0..1) inside each region
        const TOTAL_PARTS = 72;
        let parts = [];
        let lastModeInit = null;

        function initParts() {
          parts = [];
          const jitter = (seed) => {
            const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
            return s - Math.floor(s);
          };
          let idx = 0;
          const pushCell = (reg, u, v, speedScale) => {
            const isBubble = idx % 3 === 0;
            const r = isBubble ? (2.2 + (idx % 3) * 0.75) : (1.35 + (idx % 2) * 0.4);
            const ang = jitter(idx * 3.1) * Math.PI * 2;
            const spd = (0.06 + jitter(idx * 5.7) * 0.09) * speedScale;
            parts.push({
              reg,
              u: clamp(u, 0.08, 0.92),
              v: clamp(v, 0.09, 0.91),
              vu: Math.cos(ang) * spd,
              vv: Math.sin(ang) * spd,
              r,
              isBubble
            });
            idx++;
          };
          // Stratified grid for Left cylinder L (4 x 6 = 24)
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 4; c++) {
              pushCell('L', (c + 0.25 + jitter(idx * 1.7) * 0.5) / 4, (r + 0.2 + jitter(idx * 2.3) * 0.6) / 6, 1.0);
            }
          }
          // Evenly spaced along connecting pipe P (8 x 2 = 16)
          for (let i = 0; i < 16; i++) {
            const row = i % 2;
            const colI = Math.floor(i / 2);
            pushCell('P', (colI + 0.25 + jitter(idx * 2.9) * 0.5) / 8, (row + 0.3 + jitter(idx * 4.1) * 0.4) / 2, 0.55);
          }
          // Stratified grid for Right cylinder R (8 x 4 = 32)
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 8; c++) {
              pushCell('R', (c + 0.22 + jitter(idx * 3.7) * 0.56) / 8, (r + 0.22 + jitter(idx * 6.1) * 0.56) / 4, 0.9);
            }
          }
          lastModeInit = mode;
        }
        initParts();

        api.addSelect({
          label: __t('s.323c211d'), value: mode,
          options: [
            { value: 'lift', label: __t('s.80523e4a') },
            { value: 'press', label: __t('s.e315d8b6') }
          ],
          onChange: v => { mode = v; h1 = 0; pressAmount = 0; initParts(); }
        });
        const sS1 = api.addSlider({ label: __t('s.d9420819'), min: 5, max: 50, step: 1, value: S1, unit: 'cm²', decimals: 0, onChange: v => S1 = v });
        const sS2 = api.addSlider({ label: __t('s.cc0e31be'), min: 50, max: 500, step: 10, value: S2, unit: 'cm²', decimals: 0, onChange: v => S2 = v });
        const sM = api.addSlider({ label: __t('s.2be69f52'), min: 500, max: 2500, step: 100, value: carMass, unit: 'kg', decimals: 0, onChange: v => carMass = v });
        const sF1 = api.addSlider({ label: __t('s.80bcd4ae'), min: 50, max: 2500, step: 10, value: F1, unit: 'N', decimals: 0, onChange: v => F1 = v });

        api.addButtons([
          { label: __t('s.1054e756'), primary: true, onClick: () => { h1 = 0; pressAmount = 0; initParts(); } },
          { label: __t('s.020bf4b5'), onClick: () => {
            const need = (carMass * g) * (S1 / S2);
            F1 = clamp(Math.round(need / 10) * 10, 50, 2500);
            sF1.set(F1);
          }},
          { label: __t('s.8e980fa9'), onClick: () => {
            const need = (carMass * g) * (S1 / S2);
            F1 = clamp(Math.round((need * 1.5) / 10) * 10, 50, 2500);
            sF1.set(F1);
            h1 = 0; pressAmount = 0;
          }}
        ]);

        api.addReadout('p', __t('s.049ecf1a'));
        api.addReadout('F2', __t('s.9fba7a55'));
        api.addReadout('gain', __t('s.65be429d'));
        api.addReadout('hRatio', __t('s.0419a13f'));

        function drawCar(ctx, cx, yBottom, wCar, crush, light) {
          ctx.save();
          ctx.translate(cx, yBottom);
          const sq = clamp(1 - crush * 0.42, 0.54, 1.0);
          ctx.scale(1 + crush * 0.14, sq);

          const wheelR = wCar * 0.105;
          const bodyH = wCar * 0.22;
          const roofH = wCar * 0.17;
          const bodyY = -wheelR - bodyH;

          const cGrad = ctx.createLinearGradient(0, bodyY - roofH, 0, -wheelR);
          cGrad.addColorStop(0, light ? '#fb7185' : '#f43f5e');
          cGrad.addColorStop(1, light ? '#be123c' : '#9f1239');

          ctx.beginPath();
          ctx.moveTo(-wCar * 0.30, bodyY + 2);
          ctx.lineTo(-wCar * 0.18, bodyY - roofH);
          ctx.lineTo(wCar * 0.22, bodyY - roofH);
          ctx.lineTo(wCar * 0.34, bodyY + 2);
          ctx.closePath();
          ctx.fillStyle = cGrad; ctx.fill();
          ctx.strokeStyle = light ? '#881337' : '#fecdd3'; ctx.lineWidth = 1.6; ctx.stroke();

          ctx.fillStyle = light ? '#bae6fd' : '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(-wCar * 0.23, bodyY);
          ctx.lineTo(-wCar * 0.15, bodyY - roofH + 4);
          ctx.lineTo(-wCar * 0.01, bodyY - roofH + 4);
          ctx.lineTo(-wCar * 0.01, bodyY);
          ctx.closePath(); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(wCar * 0.03, bodyY);
          ctx.lineTo(wCar * 0.03, bodyY - roofH + 4);
          ctx.lineTo(wCar * 0.19, bodyY - roofH + 4);
          ctx.lineTo(wCar * 0.28, bodyY);
          ctx.closePath(); ctx.fill();

          drawRoundRect(ctx, -wCar * 0.48, bodyY, wCar * 0.96, bodyH, 8);
          ctx.fillStyle = cGrad; ctx.fill();
          ctx.strokeStyle = light ? '#881337' : '#fecdd3'; ctx.lineWidth = 1.6; ctx.stroke();

          ctx.fillStyle = '#fef08a'; ctx.fillRect(wCar * 0.42, bodyY + 6, 7, 7);
          ctx.fillStyle = '#fecaca'; ctx.fillRect(-wCar * 0.48, bodyY + 6, 5, 7);

          [-wCar * 0.28, wCar * 0.28].forEach(wx => {
            ctx.beginPath(); ctx.arc(wx, -wheelR, wheelR, 0, Math.PI * 2);
            ctx.fillStyle = '#0f172a'; ctx.fill();
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.stroke();
            ctx.beginPath(); ctx.arc(wx, -wheelR, wheelR * 0.48, 0, Math.PI * 2);
            ctx.fillStyle = '#cbd5e1'; ctx.fill();
          });
          ctx.restore();
        }

        function drawGauge(ctx, gx, gy, pKPa, light, col) {
          ctx.save();
          ctx.beginPath(); ctx.arc(gx, gy, 22, 0, Math.PI * 2);
          ctx.fillStyle = light ? '#f8fafc' : '#0f172a'; ctx.fill();
          ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.strokeStyle = col.muted; ctx.lineWidth = 1.2;
          for (let i = 0; i <= 6; i++) {
            const a = lerp(Math.PI * 0.80, Math.PI * 2.20, i / 6);
            ctx.beginPath();
            ctx.moveTo(gx + Math.cos(a) * 15, gy + Math.sin(a) * 15);
            ctx.lineTo(gx + Math.cos(a) * 18.5, gy + Math.sin(a) * 18.5);
            ctx.stroke();
          }
          const ang = lerp(Math.PI * 0.80, Math.PI * 2.20, clamp(pKPa / 1500, 0, 1));
          ctx.strokeStyle = col.coral; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(ang) * 14, gy + Math.sin(ang) * 14); ctx.stroke();
          ctx.fillStyle = col.text; ctx.beginPath(); ctx.arc(gx, gy, 2.5, 0, Math.PI * 2); ctx.fill();
          drawLabel(ctx, `${fmt(pKPa, 0)} kPa`, gx, gy - 31, col.cyan, false, 'center');
          ctx.restore();
        }

        // Update fixed particle population: keep bubbles evenly distributed,
        // applying local suction ONLY near the active pipe opening when fluid moves.
        function stepParticles(dt, dh) {
          // dh > 0: left compresses, fluid flows L -> P -> R
          // dh < 0: right returns, fluid flows R -> P -> L
          const flow = dh * 2.2;
          const moving = Math.abs(flow) > 0.0004;
          const openRV = mode === 'press' ? 0.22 : 0.78;
          const openLV = 0.80;

          parts.forEach(pt => {
            // Keep gentle uniform drift inside its chamber
            pt.u += pt.vu * dt;
            pt.v += pt.vv * dt;

            // Gentle damping back to calm speed so particles never clump or shoot off
            const spd = Math.hypot(pt.vu, pt.vv);
            if (spd > 0.20) {
              const s = 0.20 + (spd - 0.20) * Math.exp(-dt * 2.6);
              pt.vu *= s / spd;
              pt.vv *= s / spd;
            } else if (spd < 0.04) {
              const ang = Math.atan2(pt.vv || 0.01, pt.vu || 0.01);
              pt.vu = Math.cos(ang) * 0.05;
              pt.vv = Math.sin(ang) * 0.05;
            }

            if (pt.reg === 'L') {
              // ONLY particles close to the bottom-right opening feel local suction when L -> P
              if (moving && flow > 0) {
                const dist = Math.hypot(1.0 - pt.u, openLV - pt.v);
                if (dist < 0.36) {
                  const pull = (1 - dist / 0.36) * flow * 2.6;
                  pt.u += ((1.0 - pt.u) / Math.max(0.05, dist)) * pull * 0.55;
                  pt.v += ((openLV - pt.v) / Math.max(0.05, dist)) * pull * 0.32;
                }
              }
              if (pt.u < 0.08) { pt.u = 0.08; pt.vu = Math.abs(pt.vu); }
              if (pt.v < 0.08) { pt.v = 0.08; pt.vv = Math.abs(pt.vv); }
              if (pt.v > 0.92) { pt.v = 0.92; pt.vv = -Math.abs(pt.vv); }
              if (pt.u > 0.92) {
                const nearOpen = Math.abs(pt.v - openLV) < 0.18;
                if (nearOpen && flow > 0.0004) {
                  pt.reg = 'P';
                  pt.u = 0.04;
                  pt.v = 0.25 + Math.random() * 0.50;
                  pt.vu = Math.abs(pt.vu);
                } else {
                  pt.u = 0.92;
                  pt.vu = -Math.abs(pt.vu);
                }
              }
            } else if (pt.reg === 'P') {
              // Move smoothly along connecting pipe when fluid moves
              pt.u += flow * 1.45;
              if (pt.v < 0.20) { pt.v = 0.20; pt.vv = Math.abs(pt.vv); }
              if (pt.v > 0.80) { pt.v = 0.80; pt.vv = -Math.abs(pt.vv); }
              if (pt.u >= 0.98) {
                pt.reg = 'R';
                pt.u = 0.07;
                pt.v = clamp(openRV + (Math.random() - 0.5) * 0.16, 0.14, 0.86);
                // Fan smoothly outward into R instead of piling up at the corner
                const spreadAng = (Math.random() - 0.5) * (mode === 'press' ? 0.9 : 1.1);
                const dirV = mode === 'press' ? 0.35 : -0.35;
                pt.vu = 0.15 + Math.random() * 0.09;
                pt.vv = dirV * (0.4 + Math.random() * 0.6) + Math.sin(spreadAng) * 0.08;
              } else if (pt.u <= 0.02) {
                pt.reg = 'L';
                pt.u = 0.89;
                pt.v = clamp(openLV + (Math.random() - 0.5) * 0.18, 0.14, 0.86);
                pt.vu = -(0.14 + Math.random() * 0.09);
                pt.vv = -(0.10 + Math.random() * 0.12);
              }
            } else {
              // Right chamber R: stays evenly spread; ONLY particles close to the pipe opening
              // are pulled back in when flow < 0 (returning).
              if (moving && flow < 0) {
                const dist = Math.hypot(pt.u - 0.0, pt.v - openRV);
                if (dist < 0.28) {
                  const pull = (1 - dist / 0.28) * Math.abs(flow) * 2.4;
                  pt.u -= (pt.u / Math.max(0.05, dist)) * pull * 0.55;
                  pt.v += ((openRV - pt.v) / Math.max(0.05, dist)) * pull * 0.32;
                }
              }
              if (pt.u > 0.93) { pt.u = 0.93; pt.vu = -Math.abs(pt.vu); }
              if (pt.v < 0.09) { pt.v = 0.09; pt.vv = Math.abs(pt.vv); }
              if (pt.v > 0.91) { pt.v = 0.91; pt.vv = -Math.abs(pt.vv); }
              if (pt.u < 0.06) {
                const nearOpen = Math.abs(pt.v - openRV) < 0.20;
                if (nearOpen && flow < -0.0004) {
                  pt.reg = 'P';
                  pt.u = 0.95;
                  pt.v = 0.25 + Math.random() * 0.50;
                } else {
                  pt.u = 0.06;
                  pt.vu = Math.abs(pt.vu);
                }
              }
            }
          });
        }

        function drawParticle(ctx, px, py, pt) {
          ctx.save();
          if (pt.isBubble) {
            ctx.beginPath(); ctx.arc(px, py, pt.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(224,242,254,0.28)'; ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 0.95; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.92)';
            ctx.beginPath(); ctx.arc(px - pt.r * 0.32, py - pt.r * 0.32, pt.r * 0.28, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.beginPath(); ctx.arc(px, py, pt.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fill();
          }
          ctx.restore();
        }

        function mapPipePoint(u, v, pts, pipeThick) {
          let total = 0;
          const lens = [];
          for (let i = 0; i < pts.length - 1; i++) {
            const L = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
            lens.push(L);
            total += L;
          }
          const d = clamp(u, 0, 1) * total;
          let acc = 0;
          for (let i = 0; i < lens.length; i++) {
            if (d <= acc + lens[i] || i === lens.length - 1) {
              const f = lens[i] > 0 ? (d - acc) / lens[i] : 0;
              const bx = lerp(pts[i].x, pts[i + 1].x, f);
              const by = lerp(pts[i].y, pts[i + 1].y, f);
              const ang = Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x);
              const nx = -Math.sin(ang), ny = Math.cos(ang);
              const off = (v - 0.5) * (pipeThick * 0.72);
              return { x: bx + nx * off, y: by + ny * off };
            }
            acc += lens[i];
          }
          return pts[0];
        }

        return {
          reset() { mode = 'lift'; S1 = 10; S2 = 200; carMass = 1200; F1 = 700; h1 = 0; pressAmount = 0; initParts(); sS1.set(10); sS2.set(200); sM.set(1200); sF1.set(700); },
          onPointerDown() { h1 = 0; pressAmount = 0; initParts(); },
          update(dt) {
            const cdt = Math.min(dt, 0.04);
            if (lastModeInit !== mode) initParts();
            const ratio = S2 / S1;
            const F2 = F1 * ratio;
            const Pcar = carMass * g;
            let dh = 0;

            if (F2 > Pcar + 20 && h1 < 1) {
              const excess = clamp((F2 - Pcar) / Math.max(1000, Pcar), 0.12, 1.3);
              const oldH = h1;
              h1 = clamp(h1 + cdt * (0.26 + excess * 0.34), 0, 1);
              dh = h1 - oldH;
            } else if (F2 < Pcar - 20 && h1 > 0) {
              const oldH = h1;
              h1 = clamp(h1 - cdt * 0.28, 0, 1);
              dh = h1 - oldH;
            }
            stepParticles(cdt, dh);
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            const ratio = S2 / S1;
            const F2 = F1 * ratio;
            const Pcar = carMass * g;
            const pKPa = (F1 / (S1 * 1e-4)) / 1000;
            const h1Cm = h1 * H1_MAX_CM;
            const h2Cm = h1Cm / ratio;
            const dVCm3 = S1 * h1Cm;

            const floorY = h - 46;
            const pLen = clamp(28 + (Pcar / 24500) * 32, 28, 52);

            if (mode === 'press') {
              const pW = clamp(44 + S1 * 0.72, 48, 80);
              const pX = Math.max(66, w * 0.14);
              const pumpTop = floorY - 208;
              const pumpStroke = h1 * 136;
              const pisLY = pumpTop + 16 + pumpStroke;

              const ramW = clamp(128 + S2 * 0.20, 148, Math.min(242, w * 0.40));
              const ramX = Math.min(w - ramW - 86, w * 0.50);
              const anvilTop = floorY - 18;
              const carW = Math.min(ramW * 0.82, 148);
              const uncrushedCarH = carW * 0.495;

              // Compact, sturdy H-frame (no overly tall piston shaft!)
              const maxRamDrop = 136 * (pW / ramW);
              const baseWaterH = 30;
              const ramCylH = baseWaterH + maxRamDrop + 22;
              const frameTop = Math.max(68, anvilTop - uncrushedCarH - ramCylH - 68);
              const ramCylTop = frameTop + 18;
              const pipeThick = 18;
              const pipeMidX = (pX + pW + ramX) * 0.5 + 8;
              const pipeLowY = floorY - 20;
              const pipeHighY = ramCylTop + 15;

              // EXACT 2D visual volume conservation
              const ramDropPx = pumpStroke * (pW / ramW);
              const pisRY = ramCylTop + baseWaterH + ramDropPx;
              const plateStartY = anvilTop - uncrushedCarH - maxRamDrop * 0.42 - 16;
              const plateY = plateStartY + ramDropPx;
              const contactDepth = Math.max(0, (plateY + 14) - (anvilTop - uncrushedCarH));
              pressAmount = clamp(contactDepth / Math.max(12, uncrushedCarH * 0.45), 0, 1);
              const curCarH = uncrushedCarH * clamp(1 - pressAmount * 0.42, 0.54, 1.0);

              ctx.strokeStyle = col.axis; ctx.lineWidth = 2.4;
              ctx.beginPath(); ctx.moveTo(20, floorY); ctx.lineTo(w - 20, floorY); ctx.stroke();

              // ONE unified continuous water body & outer pipe casing (zero conflicting stripes/seams!)
              const pipePts = [
                { x: pX + pW * 0.5, y: pipeLowY },
                { x: pipeMidX, y: pipeLowY },
                { x: pipeMidX, y: pipeHighY },
                { x: ramX + ramW * 0.5, y: pipeHighY }
              ];
              const tracePipePath = () => {
                ctx.beginPath();
                pipePts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
              };
              const unifiedWater = ctx.createLinearGradient(0, ramCylTop, 0, floorY);
              unifiedWater.addColorStop(0, '#7dd3fc');
              unifiedWater.addColorStop(0.24, '#38bdf8');
              unifiedWater.addColorStop(0.65, '#0ea5e9');
              unifiedWater.addColorStop(1, '#0369a1');

              // 1) Outer steel casing for connecting pipe
              ctx.save();
              ctx.lineCap = 'round'; ctx.lineJoin = 'round';
              tracePipePath();
              ctx.strokeStyle = light ? '#334155' : '#94a3b8';
              ctx.lineWidth = pipeThick + 6;
              ctx.stroke();

              // 2) Unified continuous water inside connecting pipe
              tracePipePath();
              ctx.strokeStyle = unifiedWater;
              ctx.lineWidth = pipeThick;
              ctx.stroke();
              ctx.restore();

              // 3) Gauge on side branch left of vertical riser
              const gaugeY = (pipeLowY + pipeHighY) * 0.5;
              const gaugeX = pipeMidX - 54;
              ctx.save();
              ctx.strokeStyle = light ? '#475569' : '#94a3b8'; ctx.lineWidth = 5.5;
              ctx.lineCap = 'round';
              ctx.beginPath(); ctx.moveTo(pipeMidX - pipeThick * 0.42, gaugeY); ctx.lineTo(gaugeX + 20, gaugeY); ctx.stroke();
              ctx.restore();
              drawGauge(ctx, gaugeX, gaugeY, pKPa, light, col);

              // 4) Same unified water gradient inside left pump & right upper ram cylinder
              // (drawn AFTER H-frame pillar below so pipe visibly connects straight into cylinder!)
              ctx.save();
              ctx.fillStyle = unifiedWater;
              ctx.fillRect(pX + 1.5, pisLY + 12, pW - 3, Math.max(0, floorY - (pisLY + 12) - 1.5));
              ctx.restore();

              // 5) Open-top left pump cylinder wall
              ctx.save();
              ctx.strokeStyle = light ? '#334155' : '#94a3b8'; ctx.lineWidth = 3;
              ctx.lineCap = 'round'; ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(pX, pumpTop); ctx.lineTo(pX, floorY); ctx.lineTo(pX + pW, floorY); ctx.lineTo(pX + pW, pipeLowY + pipeThick / 2 + 1);
              ctx.moveTo(pX + pW, pipeLowY - pipeThick / 2 - 1); ctx.lineTo(pX + pW, pumpTop);
              ctx.stroke();
              ctx.restore();

              // 6) Sturdy compact H-frame
              ctx.save();
              ctx.fillStyle = light ? '#475569' : '#334155';
              ctx.strokeStyle = light ? '#1e293b' : '#94a3b8'; ctx.lineWidth = 1.8;
              drawRoundRect(ctx, ramX - 22, frameTop, 16, floorY - frameTop, 3); ctx.fill(); ctx.stroke();
              drawRoundRect(ctx, ramX + ramW + 6, frameTop, 16, floorY - frameTop, 3); ctx.fill(); ctx.stroke();
              drawRoundRect(ctx, ramX - 26, frameTop - 4, ramW + 52, 22, 4); ctx.fill(); ctx.stroke();
              drawRoundRect(ctx, ramX - 8, anvilTop, ramW + 16, 18, 3); ctx.fill(); ctx.stroke();
              ctx.restore();

              // Draw seamless water passage THROUGH the left pillar right into the upper ram cylinder (ZERO gap, ZERO blocking line!)
              ctx.save();
              // Outer pipe casing bridging straight across the pillar to cylinder wall
              ctx.fillStyle = light ? '#334155' : '#94a3b8';
              ctx.fillRect(pipeMidX, pipeHighY - pipeThick / 2 - 3, (ramX + 2) - pipeMidX, pipeThick + 6);
              // Unified water fill inside left pump entrance, horizontal upper pipe, bridge across pillar, & right cylinder
              ctx.fillStyle = unifiedWater;
              ctx.fillRect(pX + pW - 10, pipeLowY - pipeThick / 2, 16, pipeThick);
              ctx.fillRect(pipeMidX, pipeHighY - pipeThick / 2, (ramX + 6) - pipeMidX, pipeThick);
              ctx.fillRect(ramX + 1.5, ramCylTop + 1.5, ramW - 3, Math.max(0, pisRY - ramCylTop - 1));
              // Subtle meniscus highlight under left piston
              ctx.fillStyle = 'rgba(224,242,254,0.52)';
              ctx.fillRect(pX + 1.5, pisLY + 12, pW - 3, 2.5);
              ctx.restore();

              // Right ram cylinder walls (clean opening strictly where pipe enters!)
              ctx.save();
              ctx.strokeStyle = light ? '#334155' : '#94a3b8'; ctx.lineWidth = 3;
              ctx.lineCap = 'round';
              const rWallBot = Math.max(ramCylTop + 68, pisRY + 16);
              ctx.beginPath();
              ctx.moveTo(ramX, ramCylTop); ctx.lineTo(ramX, pipeHighY - pipeThick / 2 - 1);
              ctx.moveTo(ramX, pipeHighY + pipeThick / 2 + 1); ctx.lineTo(ramX, rWallBot);
              ctx.moveTo(ramX + ramW, ramCylTop); ctx.lineTo(ramX + ramW, rWallBot);
              ctx.stroke();
              ctx.restore();

              // Small piston + F1
              const pg1 = ctx.createLinearGradient(pX, 0, pX + pW, 0);
              pg1.addColorStop(0, '#475569'); pg1.addColorStop(0.5, '#cbd5e1'); pg1.addColorStop(1, '#334155');
              drawRoundRect(ctx, pX + 2, pisLY, pW - 4, 14, 3);
              ctx.fillStyle = pg1; ctx.fill(); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4; ctx.stroke();
              ctx.fillStyle = '#94a3b8'; ctx.fillRect(pX + pW / 2 - 5, pisLY - 24, 10, 24);
              drawRoundRect(ctx, pX + pW / 2 - 19, pisLY - 30, 38, 7, 3);
              ctx.fillStyle = '#64748b'; ctx.fill();
              const f1Len = clamp(24 + (F1 / 2000) * 38, 24, 62);
              drawArrow(ctx, pX + pW / 2, pisLY - 32 - f1Len, pX + pW / 2, pisLY - 32, col.amber, 3.2, 8.5);
              drawLabel(ctx, 'F_1', pX + pW / 2 + 16, pisLY - 32 - f1Len * 0.55, col.amber, true, 'left');
              drawLabel(ctx, `S_1 = ${S1} cm²`, pX + pW / 2, floorY + 20, col.dim, false, 'center');
              if (h1 > 0.04) drawLabel(ctx, `h_1 = ${fmt(h1Cm, 1)} cm`, pX - 10, (pumpTop + 16 + pisLY) / 2, col.amber, false, 'right');

              // Large top piston + compact ram shaft + pressing head
              const pg2 = ctx.createLinearGradient(ramX, 0, ramX + ramW, 0);
              pg2.addColorStop(0, '#475569'); pg2.addColorStop(0.5, '#cbd5e1'); pg2.addColorStop(1, '#334155');
              drawRoundRect(ctx, ramX + 2, pisRY, ramW - 4, 15, 3);
              ctx.fillStyle = pg2; ctx.fill(); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4; ctx.stroke();
              const shaftGrad = ctx.createLinearGradient(ramX + ramW / 2 - 12, 0, ramX + ramW / 2 + 12, 0);
              shaftGrad.addColorStop(0, '#64748b'); shaftGrad.addColorStop(0.45, '#cbd5e1'); shaftGrad.addColorStop(1, '#475569');
              ctx.fillStyle = shaftGrad;
              ctx.fillRect(ramX + ramW / 2 - 12, pisRY + 15, 24, Math.max(4, plateY - (pisRY + 15)));
              drawRoundRect(ctx, ramX + 4, plateY, ramW - 8, 14, 4);
              ctx.fillStyle = light ? '#334155' : '#475569'; ctx.fill();
              ctx.strokeStyle = col.accent; ctx.lineWidth = 1.6; ctx.stroke();

              drawLabel(ctx, `S_2 = ${S2} cm²`, ramX + ramW / 2, frameTop - 16, col.text, false, 'center');
              const f2Len = clamp(pLen * (F2 / Math.max(1, Pcar)), 24, 58);
              const f2X = ramX + ramW + 36;
              drawArrow(ctx, f2X, plateY - 4, f2X, plateY - 4 + f2Len, col.accent, 3.2, 8.5);
              drawLabel(ctx, 'F_2', f2X + 10, plateY + f2Len * 0.48, col.accent, true, 'left');
              drawLabel(ctx, `h_2 = ${fmt(h2Cm, 2)} cm`, f2X - 4, ramCylTop + 20, col.cyan, false, 'left');

              const carMidX = ramX + ramW / 2;
              drawCar(ctx, carMidX, anvilTop, carW, pressAmount, light);
              const carMidY = anvilTop - curCarH * 0.62;
              drawArrow(ctx, carMidX, carMidY - 12, carMidX, carMidY + Math.min(28, curCarH * 0.55), col.coral, 2.8, 7.5);
              drawLabel(ctx, `P_xe = ${fmt(Pcar, 0)} N`, carMidX, floorY + 20, col.coral, false, 'center');
            } else {
              // U-SHAPED HYDRAULIC CAR LIFT (Seamless glass/steel vessel & unified fluid)
              const pipeThick = 26;
              const wallW = 5;
              const pipeBottomY = floorY - 6;
              const pipeTopY = pipeBottomY - pipeThick;
              const pipeY = (pipeTopY + pipeBottomY) * 0.5;
              const leftW = clamp(44 + S1 * 0.80, 48, 82);
              const rightW = clamp(120 + S2 * 0.22, 145, Math.min(260, w * 0.42));
              const leftX = Math.max(66, w * 0.14);
              const rightX = Math.min(w - rightW - 58, w * 0.50);
              const cylTopL = h * 0.34;
              const cylTopR = h * 0.46;

              const strokeL = h1 * Math.max(60, (pipeTopY - 6) - cylTopL - 22);
              const pisLY = cylTopL + 16 + strokeL;
              const riseR = strokeL * (leftW / rightW); // EXACT 2D visual volume conservation
              const pisRY = (pipeTopY - 26) - riseR;
              const fluidTopL = pisLY + 12;
              const fluidTopR = pisRY + 12;

              // Lab bench / floor line + soft grounded shadow under vessel
              ctx.save();
              ctx.strokeStyle = col.axis; ctx.lineWidth = 2.4;
              ctx.beginPath(); ctx.moveTo(20, floorY); ctx.lineTo(w - 20, floorY); ctx.stroke();
              const shG = ctx.createLinearGradient(0, floorY - 2, 0, floorY + 7);
              shG.addColorStop(0, light ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.45)');
              shG.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = shG;
              ctx.fillRect(leftX - 8, floorY - 1, (rightX + rightW) - leftX + 16, 7);
              ctx.restore();

              // Helper to trace the inner hydraulic cavity as ONE continuous U-shape
              const traceInnerU = () => {
                ctx.beginPath();
                ctx.moveTo(leftX, cylTopL);
                ctx.lineTo(leftX, pipeBottomY - 6);
                ctx.quadraticCurveTo(leftX, pipeBottomY, leftX + 6, pipeBottomY);
                ctx.lineTo(rightX + rightW - 6, pipeBottomY);
                ctx.quadraticCurveTo(rightX + rightW, pipeBottomY, rightX + rightW, pipeBottomY - 6);
                ctx.lineTo(rightX + rightW, cylTopR);
                ctx.lineTo(rightX, cylTopR);
                ctx.lineTo(rightX, pipeTopY + 6);
                ctx.quadraticCurveTo(rightX, pipeTopY, rightX - 6, pipeTopY);
                ctx.lineTo(leftX + leftW + 6, pipeTopY);
                ctx.quadraticCurveTo(leftX + leftW, pipeTopY, leftX + leftW, pipeTopY + 6);
                ctx.lineTo(leftX + leftW, cylTopL);
                ctx.closePath();
              };

              // Helper to stroke ONLY the open-top U-tube walls (NO closing line across top mouths!)
              const strokeOpenUWalls = () => {
                // Outer left -> bottom -> right
                ctx.beginPath();
                ctx.moveTo(leftX, cylTopL);
                ctx.lineTo(leftX, pipeBottomY - 6);
                ctx.quadraticCurveTo(leftX, pipeBottomY, leftX + 6, pipeBottomY);
                ctx.lineTo(rightX + rightW - 6, pipeBottomY);
                ctx.quadraticCurveTo(rightX + rightW, pipeBottomY, rightX + rightW, pipeBottomY - 6);
                ctx.lineTo(rightX + rightW, cylTopR);
                ctx.stroke();
                // Inner left -> pipe top -> right
                ctx.beginPath();
                ctx.moveTo(leftX + leftW, cylTopL);
                ctx.lineTo(leftX + leftW, pipeTopY - 6);
                ctx.quadraticCurveTo(leftX + leftW, pipeTopY, leftX + leftW + 6, pipeTopY);
                ctx.lineTo(rightX - 6, pipeTopY);
                ctx.quadraticCurveTo(rightX, pipeTopY, rightX, pipeTopY - 6);
                ctx.lineTo(rightX, cylTopR);
                ctx.stroke();
              };

              // 1) Empty upper chamber interior glass tint + open-top outer steel casing
              ctx.save();
              traceInnerU();
              ctx.fillStyle = light ? 'rgba(241,245,249,0.75)' : 'rgba(15,23,42,0.58)';
              ctx.fill();
              ctx.lineWidth = wallW * 2;
              ctx.lineJoin = 'round';
              ctx.lineCap = 'round';
              ctx.strokeStyle = light ? '#334155' : '#94a3b8';
              strokeOpenUWalls();
              ctx.restore();

              // 2) ONE unified continuous water body (single gradient across entire U-tube, zero conflicting seams!)
              ctx.save();
              traceInnerU();
              ctx.clip();

              const fluidTop = Math.min(fluidTopL, fluidTopR);
              const unifiedWater = ctx.createLinearGradient(0, fluidTop, 0, pipeBottomY);
              unifiedWater.addColorStop(0, '#7dd3fc');
              unifiedWater.addColorStop(0.22, '#38bdf8');
              unifiedWater.addColorStop(0.62, '#0ea5e9');
              unifiedWater.addColorStop(1, '#0369a1');
              ctx.fillStyle = unifiedWater;
              // Fill left column, connecting channel, and right column using the SAME unified coordinate-space gradient
              ctx.fillRect(leftX - 2, fluidTopL, leftW + 4, pipeBottomY - fluidTopL + 2);
              ctx.fillRect(leftX, pipeTopY, (rightX + rightW) - leftX, pipeThick + 2);
              ctx.fillRect(rightX - 2, fluidTopR, rightW + 4, pipeBottomY - fluidTopR + 2);

              // Subtle meniscus highlight on the two free water surfaces under the pistons
              ctx.fillStyle = 'rgba(224,242,254,0.55)';
              ctx.fillRect(leftX, fluidTopL, leftW, 3);
              ctx.fillRect(rightX, fluidTopR, rightW, 3);

              // Subtle unified outer-edge depth vignette along the very bottom so the whole body curves gently as one tank
              const botShade = ctx.createLinearGradient(0, pipeBottomY - 12, 0, pipeBottomY);
              botShade.addColorStop(0, 'rgba(7,89,133,0)');
              botShade.addColorStop(1, 'rgba(7,89,133,0.38)');
              ctx.fillStyle = botShade;
              ctx.fillRect(leftX, pipeBottomY - 12, (rightX + rightW) - leftX, 12);
              ctx.restore();

              // 3) Open-top continuous cylinder & pipe walls (NO blocking steel bars, NO closed top lids!)
              ctx.save();
              ctx.strokeStyle = light ? '#334155' : '#94a3b8';
              ctx.lineWidth = 3.2;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              // Outer left-bottom-right U-wall
              ctx.beginPath();
              ctx.moveTo(leftX, cylTopL);
              ctx.lineTo(leftX, pipeBottomY - 6);
              ctx.quadraticCurveTo(leftX, pipeBottomY, leftX + 6, pipeBottomY);
              ctx.lineTo(rightX + rightW - 6, pipeBottomY);
              ctx.quadraticCurveTo(rightX + rightW, pipeBottomY, rightX + rightW, pipeBottomY - 6);
              ctx.lineTo(rightX + rightW, cylTopR);
              ctx.stroke();
              // Inner left-pipe-right wall
              ctx.beginPath();
              ctx.moveTo(leftX + leftW, cylTopL);
              ctx.lineTo(leftX + leftW, pipeTopY - 6);
              ctx.quadraticCurveTo(leftX + leftW, pipeTopY, leftX + leftW + 6, pipeTopY);
              ctx.lineTo(rightX - 6, pipeTopY);
              ctx.quadraticCurveTo(rightX, pipeTopY, rightX, pipeTopY - 6);
              ctx.lineTo(rightX, cylTopR);
              ctx.stroke();
              ctx.restore();

              // 4) Pressure gauge with sleek cylindrical metallic stem
              const gx = (leftX + leftW + rightX) / 2, gy = pipeTopY - 46;
              ctx.save();
              const stemGrad = ctx.createLinearGradient(gx - 4, 0, gx + 4, 0);
              stemGrad.addColorStop(0, '#475569'); stemGrad.addColorStop(0.45, '#e2e8f0'); stemGrad.addColorStop(1, '#334155');
              ctx.fillStyle = stemGrad;
              ctx.fillRect(gx - 4, gy + 20, 8, (pipeTopY - 2) - (gy + 20));
              // Subtle collar under gauge
              ctx.fillStyle = light ? '#64748b' : '#475569';
              ctx.strokeStyle = light ? '#1e293b' : '#cbd5e1';
              ctx.lineWidth = 1.1;
              drawRoundRect(ctx, gx - 7, pipeTopY - 8, 14, 6, 2);
              ctx.fill(); ctx.stroke();
              // Upper collar under gauge
              drawRoundRect(ctx, gx - 7, gy + 19, 14, 5, 2);
              ctx.fill(); ctx.stroke();
              ctx.restore();
              drawGauge(ctx, gx, gy, pKPa, light, col);

              // Left piston & F1
              const pg1 = ctx.createLinearGradient(leftX, 0, leftX + leftW, 0);
              pg1.addColorStop(0, '#475569'); pg1.addColorStop(0.5, '#cbd5e1'); pg1.addColorStop(1, '#334155');
              drawRoundRect(ctx, leftX + 2, pisLY, leftW - 4, 14, 3);
              ctx.fillStyle = pg1; ctx.fill(); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4; ctx.stroke();
              ctx.fillStyle = '#94a3b8'; ctx.fillRect(leftX + leftW / 2 - 5, pisLY - 34, 10, 34);
              drawRoundRect(ctx, leftX + leftW / 2 - 19, pisLY - 40, 38, 7, 3);
              ctx.fillStyle = '#64748b'; ctx.fill();
              const f1Len = clamp(24 + (F1 / 2000) * 38, 24, 62);
              drawArrow(ctx, leftX + leftW / 2, pisLY - 42 - f1Len, leftX + leftW / 2, pisLY - 42, col.amber, 3.2, 8.5);
              drawLabel(ctx, 'F_1', leftX + leftW / 2 + 16, pisLY - 42 - f1Len * 0.55, col.amber, true, 'left');
              drawLabel(ctx, `S_1 = ${S1} cm²`, leftX + leftW / 2, floorY + 20, col.dim, false, 'center');
              if (h1 > 0.04) drawLabel(ctx, `h_1 = ${fmt(h1Cm, 1)} cm`, leftX - 10, (cylTopL + 16 + pisLY) / 2, col.amber, false, 'right');

              // Right piston, platform & car
              const pg2 = ctx.createLinearGradient(rightX, 0, rightX + rightW, 0);
              pg2.addColorStop(0, '#475569'); pg2.addColorStop(0.5, '#cbd5e1'); pg2.addColorStop(1, '#334155');
              drawRoundRect(ctx, rightX + 2, pisRY, rightW - 4, 14, 3);
              ctx.fillStyle = pg2; ctx.fill(); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4; ctx.stroke();
              const platY = pisRY - 26;
              ctx.fillStyle = '#94a3b8'; ctx.fillRect(rightX + rightW / 2 - 12, platY + 8, 24, 18);
              drawRoundRect(ctx, rightX - 6, platY, rightW + 12, 10, 3);
              ctx.fillStyle = '#475569'; ctx.fill();

              const carW = Math.min(rightW * 0.86, 152);
              const carMidX = rightX + rightW / 2;
              drawCar(ctx, carMidX, platY, carW, 0, light);

              const carMidY = platY - carW * 0.24;
              drawArrow(ctx, carMidX, carMidY, carMidX, carMidY + pLen, col.coral, 3.0, 8.5);
              drawLabel(ctx, 'P_xe', carMidX + 12, carMidY + pLen * 0.45, col.coral, true, 'left');
              drawLabel(ctx, `S_2 = ${S2} cm²`, carMidX, floorY + 20, col.dim, false, 'center');

              const f2Len = clamp(pLen * (F2 / Math.max(1, Pcar)), 22, 74);
              drawArrow(ctx, rightX + rightW + 20, pisRY + 10, rightX + rightW + 20, pisRY + 10 - f2Len, col.accent, 3.0, 8.5, 'F_2', true);
              drawLabel(ctx, `h_2 = ${fmt(h2Cm, 2)} cm`, rightX + rightW + 18, pisRY + 28, col.cyan, false, 'left');
            }

            drawLabel(ctx, `p = ${fmt(pKPa, 1)} kPa  •  ΔV_1 = ΔV_2 = ${fmt(dVCm3, 0)} cm³  •  F_2 = ${fmt(F2, 0)} N ${F2 >= Pcar ? '≥' : '<'} P_xe = ${fmt(Pcar, 0)} N`, w / 2, 24, F2 >= Pcar ? col.accent : col.coral, false, 'center');

            api.setReadout('p', `${fmt(pKPa, 1)} kPa`, col.cyan);
            api.setReadout('F2', `${fmt(F2, 0)} N`, F2 >= Pcar ? col.accent : col.coral);
            api.setReadout('gain', `${fmt(ratio, 1)}×`, col.amber);
            api.setReadout('hRatio', `${fmt(h1Cm, 1)} / ${fmt(h2Cm, 2)} cm`, col.violet);
            api.setStatus(
              F2 >= Pcar + 20
                ? __t('s.80e518b5', mode === 'press' ? __t('s.91473e95') : __t('s.54a90633'), TOTAL_PARTS)
                : F2 >= Pcar - 20
                  ? __t('s.9b4f10dd', fmt(Pcar, 0))
                  : __t('s.762380b2', fmt(Pcar / ratio, 0), mode === 'press' ? __t('s.91473e95') : __t('s.54a90633'), carMass)
            );
          }
        };
      }
    },

    // ---------- 15. THÍ NGHIỆM VƯƠNG MIỆN & CÁI CÂN CỦA ARCHIMEDES ----------
    {
      id: 'archimedes_crown', grade: 'KHTN', topic: __t('s.e6631213'),
      title: __t('sim.archimedes_crown.title'),
      hint: __t('ac.hint'),
      formulas: [__t('s.46ba7d08'), __t('ac.f_rho'), __t('ac.f_apparent')],
      guide: __t('ac.guide'),
      create(api) {
        const RHO_AU = 19300; // kg/m3
        const RHO_AG = 10500; // kg/m3
        const g = 9.8;

        let mass = 1.0;        // kg
        let silverPct = 35;    // % silver by mass
        let dLiq = 1000;       // kg/m3
        let targetSub = 1.0;   // 0 (in air) .. 1 (fully submerged)
        let subAnim = 1.0;     // smoothed submersion 0..1
        let tiltAngle = 0;     // radians (positive = right/gold goes down, left/crown goes up)
        let tiltVel = 0;

        const sSub = api.addSlider({ label: __t('ac.sub'), min: 0, max: 100, step: 1, value: 100, unit: '%', decimals: 0, onChange: v => { targetSub = v / 100; } });
        const sSil = api.addSlider({ label: __t('ac.silver'), min: 0, max: 100, step: 1, value: 35, unit: '%', decimals: 0, onChange: v => { silverPct = v; } });
        const sMass = api.addSlider({ label: __t('ac.mass'), min: 0.5, max: 3.0, step: 0.1, value: 1.0, unit: 'kg', decimals: 1, onChange: v => { mass = v; } });
        const sLiq = api.addSelect({ label: __t('s.ca738cc4'), value: '1000', options: [
          { value: '800', label: __t('s.27ffbfda') },
          { value: '1000', label: __t('s.70b91122') },
          { value: '1200', label: __t('s.560f6a8b') },
          { value: '1400', label: __t('s.99467d64') }
        ], onChange: v => { dLiq = parseFloat(v); } });
        api.addButtons([
          { label: __t('ac.btn_air'), onClick: () => { targetSub = 0; sSub.set(0); } },
          { label: __t('ac.btn_water'), onClick: () => { targetSub = 1; sSub.set(100); } },
          { label: __t('ac.btn_pure'), onClick: () => { silverPct = 0; sSil.set(0); } }
        ]);

        api.addReadout('tCrown', __t('ac.r_tcrown'));
        api.addReadout('tGold', __t('ac.r_tgold'));
        api.addReadout('dV', __t('ac.r_dv'));
        api.addReadout('rho', __t('ac.r_rho'));

        let lastBkH = 176;

        const calcPhysics = (subCrown, subGold = subCrown) => {
          const fAg = clamp(silverPct / 100, 0, 1);
          const Vgold = mass / RHO_AU; // m3
          const Vcrown = mass * ((1 - fAg) / RHO_AU + fAg / RHO_AG); // m3
          const rhoCrown = mass / Vcrown;
          const P = mass * g;
          const FA_gold = dLiq * Vgold * subGold * g;
          const FA_crown = dLiq * Vcrown * subCrown * g;
          const Tgold = P - FA_gold;
          const Tcrown = P - FA_crown;
          const dV_mL = (Vcrown - Vgold) * 1e6; // 1 m3 = 1e6 mL (cm3)
          return { Vgold, Vcrown, rhoCrown, P, FA_gold, FA_crown, Tgold, Tcrown, dV_mL };
        };

        const getGeomSub = (subVal, tiltVal, bkH = lastBkH) => {
          const baseLiqFrac = 0.56;
          const airY = -20;
          const subY = bkH * 0.72;
          const initWaterY = bkH * (1 - baseLiqFrac);
          const objYBase = lerp(airY, subY, clamp(subVal, 0, 1));
          const objSize = 26 + (mass / 3.0) * 14;
          const crownSize = objSize * (1 + (silverPct / 100) * 0.14);
          const crownY = objYBase - Math.sin(tiltVal) * 78;
          const goldY = objYBase + Math.sin(tiltVal) * 78;
          const fSubCrown = clamp((crownY + crownSize * 0.35 - initWaterY) / Math.max(1, crownSize * 0.93), 0, 1);
          const fSubGold = clamp((goldY + objSize * 0.34 - initWaterY) / Math.max(1, objSize * 0.70), 0, 1);
          return { baseLiqFrac, airY, subY, initWaterY, objYBase, objSize, crownSize, crownY, goldY, fSubCrown, fSubGold };
        };

        const drawCrownShape = (ctx, cx, cy, sz, silFrac) => {
          ctx.save();
          ctx.translate(cx, cy);
          // Interpolate gleaming gold (#facc15/#eab308) toward silver (#e2e8f0/#94a3b8)
          const r1 = Math.round(lerp(253, 241, silFrac));
          const g1 = Math.round(lerp(224, 245, silFrac));
          const b1 = Math.round(lerp(71, 249, silFrac));
          const r2 = Math.round(lerp(202, 148, silFrac));
          const g2 = Math.round(lerp(138, 163, silFrac));
          const b2 = Math.round(lerp(4, 184, silFrac));
          const grad = ctx.createLinearGradient(-sz, -sz * 0.6, sz, sz * 0.5);
          grad.addColorStop(0, `rgb(${r1},${g1},${b1})`);
          grad.addColorStop(0.55, `rgb(${Math.round((r1 + r2) / 2)},${Math.round((g1 + g2) / 2)},${Math.round((b1 + b2) / 2)})`);
          grad.addColorStop(1, `rgb(${r2},${g2},${b2})`);

          // Top suspension ring
          ctx.strokeStyle = `rgb(${r2},${g2},${b2})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, -sz * 0.68, 5, 0, Math.PI * 2);
          ctx.stroke();

          // Crown body path
          ctx.beginPath();
          ctx.moveTo(-sz * 0.85, sz * 0.35);
          ctx.lineTo(-sz * 0.98, -sz * 0.38);
          ctx.lineTo(-sz * 0.48, -sz * 0.04);
          ctx.lineTo(0, -sz * 0.58);
          ctx.lineTo(sz * 0.48, -sz * 0.04);
          ctx.lineTo(sz * 0.98, -sz * 0.38);
          ctx.lineTo(sz * 0.85, sz * 0.35);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = silFrac > 0.5 ? '#475569' : '#854d0e';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Base rim band
          ctx.fillStyle = silFrac > 0.5 ? '#cbd5e1' : '#f59e0b';
          drawRoundRect(ctx, -sz * 0.88, sz * 0.16, sz * 1.76, sz * 0.22, 4);
          ctx.fill();
          ctx.stroke();

          // Decorative gems
          const gems = [
            { x: -sz * 0.46, y: sz * 0.27, c: '#ef4444' },
            { x: 0, y: sz * 0.27, c: '#0ea5e9' },
            { x: sz * 0.46, y: sz * 0.27, c: '#10b981' }
          ];
          for (const gem of gems) {
            ctx.fillStyle = gem.c;
            ctx.beginPath(); ctx.arc(gem.x, gem.y, 3.2, 0, Math.PI * 2); ctx.fill();
          }
          // Crown tip pearls
          for (const tx of [-sz * 0.98, 0, sz * 0.98]) {
            const ty = tx === 0 ? -sz * 0.58 : -sz * 0.38;
            ctx.fillStyle = '#fffbeb';
            ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1; ctx.stroke();
          }
          ctx.restore();
        };

        const drawGoldIngot = (ctx, cx, cy, sz) => {
          ctx.save();
          ctx.translate(cx, cy);
          // Top suspension ring
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, -sz * 0.52, 5, 0, Math.PI * 2);
          ctx.stroke();

          // Trapezoid gold bar
          const grad = ctx.createLinearGradient(-sz * 0.7, -sz * 0.4, sz * 0.7, sz * 0.4);
          grad.addColorStop(0, '#fef08a');
          grad.addColorStop(0.5, '#facc15');
          grad.addColorStop(1, '#ca8a04');
          ctx.beginPath();
          ctx.moveTo(-sz * 0.48, -sz * 0.36);
          ctx.lineTo(sz * 0.48, -sz * 0.36);
          ctx.lineTo(sz * 0.74, sz * 0.34);
          ctx.lineTo(-sz * 0.74, sz * 0.34);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = '#854d0e';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Shine highlight
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.moveTo(-sz * 0.36, -sz * 0.28);
          ctx.lineTo(sz * 0.12, -sz * 0.28);
          ctx.lineTo(-sz * 0.06, sz * 0.26);
          ctx.lineTo(-sz * 0.52, sz * 0.26);
          ctx.closePath();
          ctx.fill();

          // Au stamp
          ctx.fillStyle = '#713f12';
          ctx.font = 'bold 12px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('Au', 0, sz * 0.02);
          ctx.restore();
        };

        return {
          reset() {
            mass = 1.0; silverPct = 35; dLiq = 1000;
            targetSub = 1.0; subAnim = 1.0;
            tiltAngle = 0; tiltVel = 0;
            sSub.set(100); sSil.set(35); sMass.set(1.0); sLiq.set('1000');
          },
          update(dt) {
            subAnim += (targetSub - subAnim) * Math.min(1, dt * 6);
            const gm = getGeomSub(subAnim, tiltAngle, lastBkH);
            const ph = calcPhysics(gm.fSubCrown, gm.fSubGold);
            // Positive diff => gold (right) is heavier than crown (left) => tilt clockwise (+angle)
            const relDiff = (ph.Tgold - ph.Tcrown) / Math.max(0.01, ph.P);
            const maxTilt = 0.24; // ~13.7 deg visual exaggeration for clarity
            const desiredTilt = clamp(relDiff * 6.5 * (dLiq / 1000), -maxTilt, maxTilt);
            const acc = (desiredTilt - tiltAngle) * 32 - tiltVel * 7.5;
            tiltVel += acc * dt;
            tiltAngle += tiltVel * dt;
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);

            const cx = w / 2;
            const pivotY = Math.max(88, h * 0.20);
            const armLen = Math.min(185, w * 0.29);
            const baseY = h - 32;

            // Beaker geometry first so physics & drawing share the exact same water surface
            const bkW = Math.min(148, armLen * 0.88);
            const bkH = Math.min(176, h * 0.38);
            lastBkH = bkH;
            const bkY = baseY - bkH - 2;

            const gm = getGeomSub(subAnim, tiltAngle, bkH);
            const ph = calcPhysics(gm.fSubCrown, gm.fSubGold);
            const anySub = Math.max(gm.fSubCrown, gm.fSubGold);
            const crownY = bkY + gm.crownY;
            const goldY = bkY + gm.goldY;

            // Stand base & central pillar
            const standGrad = ctx.createLinearGradient(cx - 12, pivotY, cx + 12, pivotY);
            standGrad.addColorStop(0, '#475569');
            standGrad.addColorStop(0.5, '#94a3b8');
            standGrad.addColorStop(1, '#334155');
            ctx.fillStyle = standGrad;
            ctx.fillRect(cx - 6, pivotY, 12, baseY - pivotY);
            drawRoundRect(ctx, cx - 72, baseY - 14, 144, 16, 6);
            ctx.fillStyle = '#334155';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Pivoting balance beam
            const leftX = cx - Math.cos(tiltAngle) * armLen;
            const leftY = pivotY - Math.sin(tiltAngle) * armLen;
            const rightX = cx + Math.cos(tiltAngle) * armLen;
            const rightY = pivotY + Math.sin(tiltAngle) * armLen;

            // Angle reference line behind pivot
            ctx.save();
            ctx.strokeStyle = col.dim;
            ctx.globalAlpha = 0.45;
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(cx - armLen * 0.6, pivotY);
            ctx.lineTo(cx + armLen * 0.6, pivotY);
            ctx.stroke();
            ctx.restore();

            // Graduated difference gauge arc (thang đo góc / độ lệch) below fulcrum
            const rArc = 58;
            const maxDeg = 16;
            const arcHalf = deg2rad(maxDeg);
            ctx.save();
            ctx.translate(cx, pivotY);
            // Soft backing plate so ticks pop clearly over pillar & grid
            ctx.beginPath();
            ctx.arc(0, 0, rArc + 12, Math.PI / 2 - arcHalf - 0.14, Math.PI / 2 + arcHalf + 0.14);
            ctx.lineTo(Math.cos(Math.PI / 2 + arcHalf + 0.14) * (rArc - 10), Math.sin(Math.PI / 2 + arcHalf + 0.14) * (rArc - 10));
            ctx.arc(0, 0, rArc - 10, Math.PI / 2 + arcHalf + 0.14, Math.PI / 2 - arcHalf - 0.14, true);
            ctx.closePath();
            ctx.fillStyle = 'rgba(255,255,255,0.88)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(100,116,139,0.35)';
            ctx.lineWidth = 1.1;
            ctx.stroke();

            // Main arc
            ctx.beginPath();
            ctx.arc(0, 0, rArc, Math.PI / 2 - arcHalf, Math.PI / 2 + arcHalf);
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Tick marks every 2°, major ticks every 4°
            for (let d = -maxDeg; d <= maxDeg; d += 2) {
              const a = Math.PI / 2 + deg2rad(d);
              const isZero = d === 0;
              const isMajor = d % 4 === 0;
              const rIn = isZero ? rArc - 8 : (isMajor ? rArc - 6 : rArc - 3.5);
              const rOut = isZero ? rArc + 4 : rArc + 1.5;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
              ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
              ctx.strokeStyle = isZero ? col.accent : (isMajor ? '#334155' : '#94a3b8');
              ctx.lineWidth = isZero ? 2.2 : (isMajor ? 1.5 : 1);
              ctx.stroke();
            }

            // Side labels & center 0 label on gauge
            ctx.font = 'bold 9px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = col.accent;
            ctx.fillText('0°', 0, rArc + 10);
            ctx.fillStyle = col.dim;
            ctx.textAlign = 'right';
            ctx.fillText('Au', -Math.sin(arcHalf) * (rArc + 12) - 4, Math.cos(arcHalf) * (rArc + 12) - 2);
            ctx.textAlign = 'left';
            ctx.fillText('Ag', Math.sin(arcHalf) * (rArc + 12) + 4, Math.cos(arcHalf) * (rArc + 12) - 2);
            ctx.restore();

            ctx.save();
            ctx.translate(cx, pivotY);
            ctx.rotate(tiltAngle);
            // Brass beam
            const beamG = ctx.createLinearGradient(-armLen, -8, -armLen, 8);
            beamG.addColorStop(0, '#fde047');
            beamG.addColorStop(0.5, '#d97706');
            beamG.addColorStop(1, '#92400e');
            ctx.fillStyle = beamG;
            drawRoundRect(ctx, -armLen - 8, -7, (armLen + 8) * 2, 14, 7);
            ctx.fill();
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 1.4;
            ctx.stroke();

            // Pointer needle pointing down onto graduated difference gauge
            const isBalanced = Math.abs(tiltAngle) < 0.008;
            ctx.beginPath();
            ctx.moveTo(-4.5, 6);
            ctx.lineTo(4.5, 6);
            ctx.lineTo(0, rArc - 1);
            ctx.closePath();
            ctx.fillStyle = isBalanced ? col.accent : col.coral;
            ctx.fill();
            ctx.strokeStyle = isBalanced ? '#065f46' : '#991b1b';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();

            // Live difference readout badge directly under the gauge
            const diffN = Math.abs(ph.Tgold - ph.Tcrown);
            const degStr = `${fmt(Math.abs(rad2deg(tiltAngle)), 1)}°`;
            const badgeText = isBalanced ? `Δ = 0.0° (0.000 N)` : `Δθ = ${degStr}  •  ΔT = ${fmt(diffN, 3)} N`;
            drawLabel(ctx, badgeText, cx, pivotY + rArc + 27, isBalanced ? col.accent : col.coral, false, 'center');

            // Fulcrum hub
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath(); ctx.arc(cx, pivotY, 9, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2; ctx.stroke();

            // Liquid color
            const liqCol = dLiq <= 850 ? 'rgba(250,204,21,0.38)' : dLiq >= 1350 ? 'rgba(217,119,6,0.44)' : 'rgba(56,189,248,0.40)';

            // Water level rises strictly proportional to ACTUAL submerged fraction!
            const vScale = 2200; // visual boost so volume difference between crown & gold is unmistakable
            const liqFracCrown = clamp(gm.baseLiqFrac + gm.fSubCrown * ph.Vcrown * vScale * 0.9, 0.25, 0.88);
            const liqFracGold = clamp(gm.baseLiqFrac + gm.fSubGold * ph.Vgold * vScale * 0.9, 0.25, 0.88);

            // Suspension cords
            ctx.save();
            ctx.strokeStyle = col.dim;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(leftX, leftY);
            ctx.lineTo(leftX, crownY - 22);
            ctx.moveTo(rightX, rightY);
            ctx.lineTo(rightX, goldY - 18);
            ctx.stroke();
            ctx.restore();

            // Draw objects BEFORE liquid tint for true underwater refraction feel
            drawCrownShape(ctx, leftX, crownY, gm.crownSize, silverPct / 100);
            drawGoldIngot(ctx, rightX, goldY, gm.objSize);

            // Draw translucent beakers on top at fixed horizontal positions so they stay steady
            const leftBeakerX = cx - armLen;
            const rightBeakerX = cx + armLen;
            drawBeaker(ctx, leftBeakerX - bkW / 2, bkY, bkW, bkH, liqFracCrown, liqCol);
            drawBeaker(ctx, rightBeakerX - bkW / 2, bkY, bkW, bkH, liqFracGold, liqCol);

            // Initial water level dashed mark on both beakers so ΔV rise pops out
            const initWaterY = bkY + gm.initWaterY;
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.55)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(leftBeakerX - bkW / 2 + 6, initWaterY);
            ctx.lineTo(leftBeakerX + bkW / 2 - 6, initWaterY);
            ctx.moveTo(rightBeakerX - bkW / 2 + 6, initWaterY);
            ctx.lineTo(rightBeakerX + bkW / 2 - 6, initWaterY);
            ctx.stroke();
            ctx.restore();

            // Side labels above beakers
            const silStr = silverPct > 0 ? `${fmt(silverPct, 0)}% Ag` : `100% Au`;
            drawLabel(ctx, `${__t('ac.lbl_crown')} (${silStr})`, leftBeakerX, bkY - 12, silverPct > 0 ? col.amber : col.accent, false, 'center');
            drawLabel(ctx, `${__t('ac.lbl_gold')} (100% Au)`, rightBeakerX, bkY - 12, col.amber, false, 'center');

            // Displaced volume indicators (only once object actually touches water!)
            const vC_mL = ph.Vcrown * 1e6 * gm.fSubCrown;
            const vG_mL = ph.Vgold * 1e6 * gm.fSubGold;
            if (gm.fSubCrown > 0.01) {
              drawLabel(ctx, `ΔV = ${fmt(vC_mL, 1)} mL`, leftBeakerX, bkY + bkH - 14, col.cyan, false, 'center');
            }
            if (gm.fSubGold > 0.01) {
              drawLabel(ctx, `ΔV = ${fmt(vG_mL, 1)} mL`, rightBeakerX, bkY + bkH - 14, col.cyan, false, 'center');
            }

            // Force vectors (P downward, FA upward only when object actually touches water)
            const pArrowLen = clamp(ph.P * 2.2, 26, 62);
            drawArrow(ctx, leftX - 18, crownY, leftX - 18, crownY + pArrowLen, col.coral, 2.5, 7, 'P', true);
            drawArrow(ctx, rightX - 18, goldY, rightX - 18, goldY + pArrowLen, col.coral, 2.5, 7, 'P', true);
            if (gm.fSubCrown > 0.01) {
              const faC_len = clamp(ph.FA_crown * 18, 14, 58);
              drawArrow(ctx, leftX + 18, crownY, leftX + 18, crownY - faC_len, col.cyan, 2.5, 7, 'F_A', true);
            }
            if (gm.fSubGold > 0.01) {
              const faG_len = clamp(ph.FA_gold * 18, 14, 58);
              drawArrow(ctx, rightX + 18, goldY, rightX + 18, goldY - faG_len, col.cyan, 2.5, 7, 'F_A', true);
            }

            // Top verdict banner
            const verdict = anySub < 0.02
              ? __t('ac.v_air')
              : (silverPct < 0.5 ? __t('ac.v_pure') : __t('ac.v_fake', fmt(silverPct, 0)));
            const vCol = anySub < 0.02 ? col.amber : (silverPct < 0.5 ? col.accent : col.coral);
            drawLabel(ctx, verdict, cx, 26, vCol, false, 'center');
            drawLabel(ctx, `θ = ${fmt(rad2deg(tiltAngle), 1)}°  •  m = ${fmt(mass, 1)} kg  •  ρ_Au = 19 300 kg/m³`, cx, 48, col.dim, false, 'center');

            api.setReadout('tCrown', `${fmt(ph.Tcrown, 3)} N`, col.cyan);
            api.setReadout('tGold', `${fmt(ph.Tgold, 3)} N`, col.amber);
            api.setReadout('dV', `${fmt(ph.dV_mL, 2)} mL`, silverPct > 0 ? col.coral : col.accent);
            api.setReadout('rho', `${fmt(ph.rhoCrown, 0)} kg/m³`, silverPct > 0 ? col.coral : col.accent);
            api.setStatus(
              anySub < 0.02
                ? __t('ac.st_air')
                : (silverPct < 0.5
                    ? __t('ac.st_pure')
                    : __t('ac.st_fake', fmt(ph.dV_mL, 2), fmt(ph.rhoCrown, 0)))
            );
          }
        };
      }
    },

    // ---------- 16. TẠI SAO TÀU THÉP NỔI ĐƯỢC TRÊN MẶT NƯỚC (TẬP TRUNG VÀO TÀU VỎ THÉP RỖNG) ----------
    {
      id: 'ship_buoyancy', grade: 'KHTN', topic: __t('s.e6631213'),
      title: __t('ship.title'),
      hint: __t('ship.hint'),
      formulas: ['FA = ρlỏng · g · Vchìm', 'Vchìm = Vvỏ,chìm + Vrỗng,chìm', 'ρtb = (mvỏ + mhàng + mkk) / (Vvỏ + Vrỗng)'],
      guide: __t('ship.guide'),
      create(api) {
        const RHO_STEEL = 7800; // kg/m³
        const RHO_AIR = 1.29;   // kg/m³
        const G = 9.8;          // m/s²

        let mSteelT = 500;      // tấn
        let mCargoT = 300;      // tấn
        let vAir = 1800;        // m³
        let dLiq = 1000;        // kg/m³
        let showForces = true;
        let showPress = true;
        let t = 0;

        // Smooth vertical physics state (0 = waterline at hull bottom, 1 = fully submerged at waterline, >1 = sinking to tank bottom)
        let shipDepthNorm = 0.48;
        let shipVel = 0;

        const fmtIntSp = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

        // Exact depth fraction for a trapezoidal hull (bottom width = ratio * top width)
        // Given submerged area/volume fraction f in [0, 1], solve for height fraction h in [0, 1]
        const KEEL_RATIO = 0.66;
        const heightFracFromVolFrac = (f) => {
          const fc = clamp(f, 0, 1);
          const r = KEEL_RATIO;
          // Area(h) / Area(1) = h * (2r + (1 - r) * h) / (1 + r) = fc
          const a = 1 - r;
          const b = 2 * r;
          const c = -fc * (1 + r);
          const disc = Math.max(0, b * b - 4 * a * c);
          return clamp((-b + Math.sqrt(disc)) / (2 * a), 0, 1);
        };
        const volFracFromHeightFrac = (h) => {
          const hc = clamp(h, 0, 1);
          const r = KEEL_RATIO;
          return clamp(hc * (2 * r + (1 - r) * hc) / (1 + r), 0, 1);
        };

        const sSteel = api.addSlider({ label: __t('ship.ctrl.mSteel'), min: 200, max: 1200, step: 50, value: mSteelT, unit: __t('ship.unit.ton'), decimals: 0, onChange: v => { mSteelT = v; } });
        const sCargo = api.addSlider({ label: __t('ship.ctrl.mCargo'), min: 0, max: 1500, step: 50, value: mCargoT, unit: __t('ship.unit.ton'), decimals: 0, onChange: v => { mCargoT = v; } });
        const sVair = api.addSlider({ label: __t('ship.ctrl.vAir'), min: 200, max: 3200, step: 100, value: vAir, unit: 'm³', decimals: 0, onChange: v => { vAir = v; } });
        const sLiq = api.addSelect({ label: __t('ship.ctrl.liq'), value: '1000', options: [
          { value: '800', label: __t('ship.liq.oil') },
          { value: '1000', label: __t('ship.liq.water') },
          { value: '1030', label: __t('ship.liq.sea') }
        ], onChange: v => { dLiq = parseFloat(v); } });
        api.addToggle({ label: __t('ship.ctrl.forces'), checked: true, onChange: v => { showForces = v; } });
        api.addToggle({ label: __t('ship.ctrl.press'), checked: true, onChange: v => { showPress = v; } });

        api.addButtons([
          { label: __t('ship.btn.empty'), onClick: () => { mCargoT = 0; sCargo.set(0); } },
          { label: __t('ship.btn.balanced'), primary: true, onClick: () => { mSteelT = 500; mCargoT = 400; vAir = 1800; dLiq = 1000; sSteel.set(500); sCargo.set(400); sVair.set(1800); sLiq.set('1000'); } },
          { label: __t('ship.btn.overload'), onClick: () => { mCargoT = 1500; vAir = 1000; sCargo.set(1500); sVair.set(1000); } }
        ]);

        api.addReadout('rhoShip', __t('ship.ro.rho'));
        api.addReadout('vSteelSplit', __t('ship.ro.vSteel'));
        api.addReadout('vSub', __t('ship.ro.vSub'));
        api.addReadout('faShip', __t('ship.ro.fa'));

        const calc = () => {
          const mSteel = mSteelT * 1000;
          const mCargo = mCargoT * 1000;
          const mAir = vAir * RHO_AIR;
          const mShipTot = mSteel + mCargo + mAir;
          const vSteel = mSteel / RHO_STEEL;
          const vShipTot = vSteel + vAir;
          const rhoShip = mShipTot / Math.max(1, vShipTot);

          const pSteel = mSteel * G;
          const pCargo = mCargo * G;
          const pAir = mAir * G;
          const pShip = mShipTot * G;

          const vSubEq = mShipTot / dLiq;
          const shipSinks = rhoShip > dLiq;
          const subFracEq = shipSinks ? 1.0 : clamp(vSubEq / Math.max(1, vShipTot), 0.05, 1.0);
          const vSubActual = shipSinks ? vShipTot : vSubEq;
          const faShip = dLiq * vSubActual * G;

          // Split submerged vs above-water volumes explicitly for BOTH steel hull and hollow hold
          const vSteelSub = vSteel * subFracEq;
          const vSteelAbove = Math.max(0, vSteel - vSteelSub);
          const vAirSub = vAir * subFracEq;
          const vAirAbove = Math.max(0, vAir - vAirSub);

          // Buoyant force contribution from submerged steel shell vs submerged hollow cavity
          const faSteel = dLiq * vSteelSub * G;
          const faAir = dLiq * vAirSub * G;

          // Trapezoidal height fraction corresponding to exact submerged volume fraction
          const hFracEq = shipSinks ? 1.0 : heightFracFromVolFrac(subFracEq);

          return {
            mSteel, mCargo, mAir, mShipTot, vSteel, vShipTot, rhoShip,
            pSteel, pCargo, pAir, pShip, faShip, shipSinks, subFracEq, hFracEq, vSubActual,
            vSteelSub, vSteelAbove, vAirSub, vAirAbove, faSteel, faAir
          };
        };

        const drawPill = (ctx, text, x, y, bg, border, fg, align = 'center') => {
          ctx.save();
          ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
          const tw = ctx.measureText(text).width;
          const pw = tw + 12, ph = 18;
          let bx = x - pw / 2;
          if (align === 'left') bx = x;
          else if (align === 'right') bx = x - pw;
          ctx.fillStyle = bg;
          drawRoundRect(ctx, bx, y - ph / 2, pw, ph, 9);
          ctx.fill();
          if (border) {
            ctx.strokeStyle = border;
            ctx.lineWidth = 1.15;
            ctx.stroke();
          }
          ctx.fillStyle = fg;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, bx + pw / 2, y + 0.5);
          ctx.restore();
        };

        const drawVec = (ctx, x1, y1, x2, y2, color, lw = 2.8) => {
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const head = 7.5;
          ctx.save();
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = lw;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2 - head * 0.55 * Math.cos(ang), y2 - head * 0.55 * Math.sin(ang));
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45));
          ctx.lineTo(x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        return {
          reset() {
            mSteelT = 500; mCargoT = 300; vAir = 1800; dLiq = 1000;
            shipDepthNorm = calc().hFracEq; shipVel = 0; t = 0;
            sSteel.set(500); sCargo.set(300); sVair.set(1800); sLiq.set('1000');
          },
          update(dt) {
            const cdt = Math.min(dt, 0.05);
            t += cdt;
            const st = calc();

            if (st.shipSinks) {
              const sinkAccel = clamp((st.pShip - st.faShip) / Math.max(1, st.pShip), 0.15, 0.85) * 2.1;
              shipVel += sinkAccel * cdt;
              shipVel *= Math.pow(0.28, cdt);
              shipDepthNorm += shipVel * cdt;
              if (shipDepthNorm > 1.85) {
                shipDepthNorm = 1.85;
                shipVel = 0;
              }
            } else {
              const kSpring = 11.0;
              const damping = 4.6;
              const force = (st.hFracEq - shipDepthNorm) * kSpring - shipVel * damping;
              shipVel += force * cdt;
              shipDepthNorm += shipVel * cdt;
              shipDepthNorm = clamp(shipDepthNorm, 0.05, 1.85);
            }
          },
          draw(ctx, w, h) {
            const col = C();
            const isLight = col.light;
            const st = calc();
            drawGrid(ctx, 0, 0, w, h, 40);

            const midX = w / 2;
            const padX = Math.max(22, w * 0.045);
            const tankW = w - padX * 2;
            const tankTop = 78;
            const tankBot = h - 38;
            const tankH = Math.max(220, tankBot - tankTop);
            const waterY = tankTop + tankH * 0.45;
            const liqTop = dLiq <= 850 ? 'rgba(253,224,71,0.34)' : dLiq >= 1020 ? 'rgba(14,165,233,0.34)' : 'rgba(56,189,248,0.30)';
            const liqMid = dLiq <= 850 ? 'rgba(234,179,8,0.40)' : dLiq >= 1020 ? 'rgba(2,132,199,0.48)' : 'rgba(14,165,233,0.42)';
            const liqDeep = dLiq <= 850 ? 'rgba(180,83,9,0.46)' : dLiq >= 1020 ? 'rgba(3,105,161,0.62)' : 'rgba(2,132,199,0.56)';
            const dLiqTxt = fmtIntSp(dLiq);

            const airPct = Math.round((vAir / Math.max(1, st.vShipTot)) * 100);
            const statusText = st.shipSinks
              ? __t('ship.st.sinkTop', fmtIntSp(st.rhoShip), dLiqTxt)
              : __t('ship.st.floatTop', airPct, fmtIntSp(st.rhoShip), dLiqTxt);
            drawLabel(ctx, statusText, midX, 24, st.shipSinks ? col.coral : col.accent, false, 'center');
            drawLabel(ctx, __t('ship.st.vSubLine', fmt(st.vSteelSub, 1), fmtIntSp(st.vAirSub), fmtIntSp(st.vSubActual)), midX, 44, col.dim, false, 'center');

            // Single full-width tank panel
            const tx = padX;
            const accent = st.shipSinks ? col.coral : col.accent;
            ctx.save();
            drawRoundRect(ctx, tx, tankTop, tankW, tankH, 14);
            ctx.clip();

            // Sky gradient
            const skyG = ctx.createLinearGradient(0, tankTop, 0, waterY);
            skyG.addColorStop(0, isLight ? 'rgba(224,242,254,0.68)' : 'rgba(30,41,59,0.45)');
            skyG.addColorStop(1, isLight ? 'rgba(240,249,255,0.28)' : 'rgba(15,23,42,0.2)');
            ctx.fillStyle = skyG;
            ctx.fillRect(tx, tankTop, tankW, waterY - tankTop);

            // Liquid gradient with wave
            const wg = ctx.createLinearGradient(0, waterY, 0, tankBot);
            wg.addColorStop(0, liqTop);
            wg.addColorStop(0.45, liqMid);
            wg.addColorStop(1, liqDeep);
            ctx.fillStyle = wg;
            ctx.beginPath();
            ctx.moveTo(tx, tankBot);
            for (let x = tx; x <= tx + tankW; x += 12) {
              ctx.lineTo(x, waterY + Math.sin(x * 0.036 + t * 2.1) * 2.4);
            }
            ctx.lineTo(tx + tankW, tankBot);
            ctx.closePath();
            ctx.fill();

            // Tank floor
            ctx.fillStyle = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
            ctx.fillRect(tx, tankBot - 8, tankW, 8);

            // Waterline highlight
            ctx.strokeStyle = dLiq <= 850 ? 'rgba(234,179,8,0.85)' : 'rgba(224,242,254,0.92)';
            ctx.lineWidth = 2.3;
            ctx.beginPath();
            for (let x = tx; x <= tx + tankW; x += 10) {
              const wy = waterY + Math.sin(x * 0.036 + t * 2.1) * 2.4;
              if (x === tx) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
            }
            ctx.stroke();

            // Underwater caustic lines
            ctx.strokeStyle = 'rgba(255,255,255,0.14)';
            ctx.lineWidth = 1.4;
            for (let i = 0; i < 7; i++) {
              const cxC = tx + tankW * (0.10 + i * 0.13) + Math.sin(t * 1.1 + i * 1.7) * 9;
              ctx.beginPath(); ctx.moveTo(cxC, waterY + 6); ctx.lineTo(cxC - 12, waterY + 52); ctx.stroke();
            }

            // Corner labels
            ctx.font = '600 10px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillStyle = col.dim;
            ctx.textAlign = 'left';
            ctx.fillText(__t('ship.lbl.airOut'), tx + 14, tankTop + 17);
            ctx.fillStyle = isLight ? (dLiq <= 850 ? '#92400e' : '#0c4a6e') : '#e0f2fe';
            ctx.fillText(__t('ship.lbl.liq', dLiqTxt), tx + 14, tankBot - 15);
            ctx.restore();

            // Panel border
            ctx.save();
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.78;
            drawRoundRect(ctx, tx, tankTop, tankW, tankH, 14);
            ctx.stroke();
            ctx.restore();

            drawLabel(ctx, __t('ship.lbl.section'), midX, tankTop - 12, accent, false, 'center');
            drawLabel(
              ctx,
              __t('ship.lbl.summary', fmtIntSp(st.mShipTot / 1000), fmt(st.vSteel, 1), fmtIntSp(vAir), fmtIntSp(st.vShipTot), fmtIntSp(st.rhoShip)),
              midX, tankBot + 18, col.dim, false, 'center'
            );

            // ========== SHIP CROSS-SECTION (CENTERED, LARGER) ==========
            const rcx = midX;
            const hullW = Math.min(360, tankW * 0.48);
            const hullH = Math.min(116, tankH * 0.31);
            const waveBob = st.shipSinks ? 0 : Math.sin(t * 2.0) * 1.6;

            const maxSinkDrop = Math.max(12, tankBot - 10 - (waterY + hullH));
            const rawBotY = shipDepthNorm <= 1.0
              ? waterY + hullH * shipDepthNorm + waveBob
              : waterY + hullH + ((shipDepthNorm - 1.0) / 0.85) * maxSinkDrop;
            const hullBotY = clamp(rawBotY, waterY + 14, tankBot - 10);
            const hullTopY = hullBotY - hullH;
            const keelW = hullW * KEEL_RATIO;
            const wallT = 11;
            const submergedPx = Math.max(0, Math.min(hullH, hullBotY - waterY));
            const liveVolPct = st.shipSinks
              ? 100
              : Math.round(volFracFromHeightFrac(submergedPx / hullH) * 100);

            // Hydrostatic pressure arrows around submerged outer hull
            if (showPress && submergedPx > 4) {
              ctx.save();
              ctx.strokeStyle = 'rgba(2,132,199,0.75)';
              ctx.fillStyle = 'rgba(2,132,199,0.75)';
              ctx.lineWidth = 1.8;
              const aLen = clamp(submergedPx * 0.28, 10, 22);
              for (let i = -3; i <= 3; i++) {
                const ax = rcx + i * (keelW * 0.14);
                const ay = Math.min(tankBot - 9, hullBotY + 3 + aLen);
                if (ay > hullBotY + 6) {
                  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax, hullBotY + 3); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(ax - 3.2, hullBotY + 8.5); ctx.lineTo(ax, hullBotY + 2.5); ctx.lineTo(ax + 3.2, hullBotY + 8.5); ctx.closePath(); ctx.fill();
                }
              }
              const midSubY = (Math.max(waterY, hullTopY) + hullBotY) * 0.52;
              if (hullBotY - Math.max(waterY, hullTopY) > 18) {
                for (const sgn of [-1, 1]) {
                  const f = clamp((midSubY - hullTopY) / hullH, 0, 1);
                  const sideX = rcx + sgn * lerp(hullW / 2, keelW / 2, f);
                  const ox = sideX + sgn * 18;
                  ctx.beginPath(); ctx.moveTo(ox, midSubY); ctx.lineTo(sideX + sgn * 3, midSubY); ctx.stroke();
                  ctx.beginPath();
                  ctx.moveTo(sideX + sgn * 8.5, midSubY - 3.2);
                  ctx.lineTo(sideX + sgn * 2.5, midSubY);
                  ctx.lineTo(sideX + sgn * 8.5, midSubY + 3.2);
                  ctx.closePath(); ctx.fill();
                }
              }
              ctx.restore();
            }

            // ---- UPPER DECK: BRIDGE / WHEELHOUSE + CARGO CRATES ON TOP ----
            const deckY = hullTopY;
            const cabW = 68, cabH = 32;
            const cabX = rcx + hullW * 0.16;
            const cabY = deckY - cabH;
            ctx.save();
            // Mast
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cabX + 14, cabY); ctx.lineTo(cabX + 14, cabY - 22);
            ctx.moveTo(cabX + 7, cabY - 14); ctx.lineTo(cabX + 21, cabY - 14);
            ctx.stroke();
            // Funnel
            ctx.fillStyle = '#dc2626';
            drawRoundRect(ctx, cabX + 43, cabY - 22, 15, 24, 2); ctx.fill();
            ctx.fillStyle = '#0f172a'; ctx.fillRect(cabX + 43, cabY - 22, 15, 5);
            // Smoke puffs
            for (let pIdx = 0; pIdx < 2; pIdx++) {
              const sp = (t * 0.55 + pIdx * 0.5) % 1;
              ctx.globalAlpha = (1 - sp) * 0.45;
              ctx.fillStyle = '#94a3b8';
              ctx.beginPath();
              ctx.arc(cabX + 50 + sp * 16, cabY - 26 - sp * 16, 3.6 + sp * 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
            // Cabin body
            ctx.fillStyle = '#f8fafc';
            drawRoundRect(ctx, cabX, cabY, cabW, cabH + 2, 3); ctx.fill();
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = '#0284c7'; ctx.fillRect(cabX + 2, cabY + 1, cabW - 4, 4);
            ctx.fillStyle = '#38bdf8';
            for (let i = 0; i < 3; i++) {
              drawRoundRect(ctx, cabX + 8 + i * 18, cabY + 10, 12, 9, 1.5); ctx.fill();
            }
            ctx.restore();

            // CARGO CRATES STACKED ON THE LEFT/CENTER UPPER DECK
            const cargoAreaX = rcx - hullW / 2 + 16;
            const cargoAreaW = cabX - cargoAreaX - 14;
            const cargoCount = Math.round((mCargoT / 1500) * 9);
            if (cargoCount > 0) {
              const colsC = 3;
              const crateW = Math.min(38, (cargoAreaW - 8) / colsC);
              const crateH = 18;
              const cColors = ['#f59e0b', '#ea580c', '#d97706', '#0284c7', '#059669'];
              for (let k = 0; k < cargoCount; k++) {
                const c = k % colsC;
                const r = Math.floor(k / colsC);
                const bx = cargoAreaX + c * (crateW + 4);
                const by = deckY - (r + 1) * (crateH + 1.5);
                ctx.fillStyle = cColors[k % cColors.length];
                drawRoundRect(ctx, bx, by, crateW, crateH, 2.5); ctx.fill();
                ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.2; ctx.stroke();
                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.beginPath(); ctx.moveTo(bx + 3, by + 3); ctx.lineTo(bx + crateW - 3, by + crateH - 3); ctx.stroke();
              }
              if (showForces) {
                const topCrateY = deckY - Math.ceil(cargoCount / colsC) * (crateH + 1.5);
                const cxCargo = cargoAreaX + (Math.min(cargoCount, colsC) * (crateW + 4)) / 2 - 2;
                const pCLen = clamp((st.pCargo / Math.max(st.pShip, 1)) * 46, 18, 46);
                drawVec(ctx, cxCargo, Math.max(tankTop + 26, topCrateY - pCLen), cxCargo, topCrateY - 3, '#d97706', 2.6);
                drawPill(ctx, __t('ship.lbl.pCargo', fmt(st.pCargo / 1e6, 2)), cxCargo, Math.max(tankTop + 18, topCrateY - pCLen - 12), 'rgba(255,251,235,0.95)', '#d97706', '#b45309', 'center');
              }
            }

            // ---- OUTER STEEL HULL (DISTINCT ABOVE-WATER vs SUBMERGED STEEL) ----
            const hullPath = () => {
              ctx.beginPath();
              ctx.moveTo(rcx - hullW / 2, hullTopY);
              ctx.lineTo(rcx + hullW / 2, hullTopY);
              ctx.lineTo(rcx + keelW / 2, hullBotY);
              ctx.lineTo(rcx - keelW / 2, hullBotY);
              ctx.closePath();
            };
            ctx.save();
            hullPath();
            // Above-water steel hull
            const hg = ctx.createLinearGradient(rcx - hullW / 2, hullTopY, rcx + hullW / 2, hullBotY);
            hg.addColorStop(0, '#475569');
            hg.addColorStop(1, '#1e293b');
            ctx.fillStyle = hg;
            ctx.fill();

            // Submerged steel hull portion highlighted clearly in dark crimson/rust-red
            if (submergedPx > 1) {
              ctx.save();
              hullPath();
              ctx.clip();
              ctx.fillStyle = '#991b1b';
              ctx.fillRect(rcx - hullW, waterY, hullW * 2, tankBot - waterY);
              ctx.restore();
            }

            hullPath();
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4; ctx.stroke();

            // ---- HOLLOW AIR CAVITY (EXPLICITLY SPLIT ABOVE / BELOW WATERLINE) ----
            const cavPath = () => {
              ctx.beginPath();
              ctx.moveTo(rcx - hullW / 2 + wallT, hullTopY + wallT * 0.72);
              ctx.lineTo(rcx + hullW / 2 - wallT, hullTopY + wallT * 0.72);
              ctx.lineTo(rcx + keelW / 2 - wallT, hullBotY - wallT);
              ctx.lineTo(rcx - keelW / 2 + wallT, hullBotY - wallT);
              ctx.closePath();
            };
            cavPath();
            ctx.fillStyle = '#fefce8';
            ctx.fill();

            // Submerged part of hollow hold (Vrỗng,chìm)
            if (submergedPx > 4) {
              ctx.save();
              cavPath();
              ctx.clip();
              ctx.fillStyle = st.shipSinks ? 'rgba(56,189,248,0.48)' : 'rgba(14,165,233,0.22)';
              ctx.fillRect(rcx - hullW, waterY, hullW * 2, hullBotY - waterY);
              ctx.strokeStyle = '#0284c7';
              ctx.lineWidth = 1.8;
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              ctx.moveTo(rcx - hullW, waterY);
              ctx.lineTo(rcx + hullW, waterY);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            }
            cavPath();
            ctx.strokeStyle = 'rgba(15,23,42,0.38)'; ctx.lineWidth = 1.3; ctx.stroke();

            // Inside cavity labels: clearly separate above-water air vs submerged volume
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            if (st.shipSinks) {
              ctx.fillStyle = '#0c4a6e';
              ctx.font = '800 10.5px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.fillText(__t('ship.lbl.sunkAll', fmtIntSp(st.vSubActual)), rcx, (hullTopY + hullBotY) / 2 - 8);
              ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.fillText(__t('ship.lbl.sunkMix', fmt(st.vSteel, 1), fmtIntSp(vAir)), rcx, (hullTopY + hullBotY) / 2 + 10);
            } else {
              const airSpaceH = waterY - (hullTopY + wallT * 0.72);
              if (airSpaceH > 18) {
                const airMidY = hullTopY + wallT * 0.72 + airSpaceH / 2;
                ctx.fillStyle = '#334155';
                ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
                ctx.fillText(__t('ship.lbl.airAbove', fmtIntSp(st.vAirAbove), fmt(st.pAir / 1e6, 3)), rcx, airMidY);
              }
              const subSpaceH = (hullBotY - wallT) - waterY;
              if (subSpaceH > 20) {
                const subMidY = waterY + subSpaceH / 2;
                ctx.fillStyle = '#0369a1';
                ctx.font = '800 10px "Be Vietnam Pro", system-ui, sans-serif';
                ctx.fillText(__t('ship.lbl.vSub', fmtIntSp(st.vSubActual)), rcx, subMidY - (subSpaceH > 38 ? 7 : 0));
                if (subSpaceH > 38) {
                  ctx.font = '600 9px "Be Vietnam Pro", system-ui, sans-serif';
                  ctx.fillStyle = '#0c4a6e';
                  ctx.fillText(__t('ship.lbl.vSubMix', fmt(st.vSteelSub, 1), fmtIntSp(st.vAirSub)), rcx, subMidY + 8);
                }
              }
            }
            ctx.restore();

            // ---- RIGHT SIDE: DRAFT BRACKET & STEEL HULL SPLIT BREAKDOWN ----
            const infoX = rcx + hullW / 2 + 24;
            if (!st.shipSinks) {
              ctx.save();
              ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(infoX - 8, waterY); ctx.lineTo(infoX - 8, hullBotY);
              ctx.moveTo(infoX - 13, waterY); ctx.lineTo(infoX - 3, waterY);
              ctx.moveTo(infoX - 13, hullBotY); ctx.lineTo(infoX - 3, hullBotY);
              ctx.stroke();
              ctx.restore();
              drawPill(ctx, __t('ship.lbl.subPct', liveVolPct), infoX + 2, (waterY + hullBotY) / 2, 'rgba(240,249,255,0.95)', '#0284c7', '#0369a1', 'left');
            }
            // Explicit callout badges for steel hull above vs below waterline
            if (infoX + 185 < tx + tankW) {
              const hullTopLabelY = Math.max(tankTop + 34, hullTopY + 12);
              const hullBotLabelY = Math.min(tankBot - 34, hullBotY - 12);
              if (!st.shipSinks && waterY - hullTopY > 14) {
                drawPill(ctx, __t('ship.lbl.hullAbove', fmt(st.vSteelAbove, 1)), infoX + 2, Math.min(waterY - 14, hullTopLabelY), 'rgba(241,245,249,0.94)', '#475569', '#1e293b', 'left');
              }
              drawPill(
                ctx,
                __t('ship.lbl.hullSub', fmt(st.vSteelSub, 1), fmt(st.faSteel / 1e6, 2)),
                infoX + 2, Math.max(waterY + 28, hullBotLabelY + 10),
                'rgba(254,242,242,0.94)', '#991b1b', '#7f1d1d', 'left'
              );
            }

            // ---- LEFT SIDE: ACCURATELY SCALED FORCE VECTORS (P tổng vs FA, plus P vỏ) ----
            if (showForces) {
              const maxF = Math.max(st.pShip, st.faShip, 1);
              const baseLen = 78;
              const pTotLen = (st.pShip / maxF) * baseLen;
              const faLen = (st.faShip / maxF) * baseLen;
              const pSteelLen = Math.max(12, (st.pSteel / maxF) * baseLen);
              const shipMidY = (hullTopY + hullBotY) * 0.52;
              const fX = Math.max(tx + 96, rcx - hullW / 2 - 42);

              // Total weight P tổng (downward, red)
              const pStartY = Math.max(tankTop + 34, shipMidY - pTotLen * 0.45);
              const pEndY = Math.min(tankBot - 32, pStartY + pTotLen);
              drawVec(ctx, fX - 18, pStartY, fX - 18, pEndY, '#dc2626', 3.2);
              drawPill(ctx, __t('ship.lbl.pTot', fmt(st.pShip / 1e6, 2)), fX - 24, (pStartY + pEndY) / 2, 'rgba(255,255,255,0.95)', '#dc2626', '#b91c1c', 'right');

              // Steel shell weight P vỏ (downward, scaled honestly)
              const psStartY = pStartY;
              const psEndY = Math.min(tankBot - 32, psStartY + pSteelLen);
              drawVec(ctx, fX, psStartY, fX, psEndY, '#64748b', 2.4);
              drawPill(ctx, __t('ship.lbl.pSteel', fmt(st.pSteel / 1e6, 2)), fX, psEndY + 13, 'rgba(248,250,252,0.95)', '#64748b', '#334155', 'center');

              // Buoyant force FA (upward, blue)
              const faStartY = pEndY;
              const faEndY = Math.max(tankTop + 34, faStartY - faLen);
              drawVec(ctx, fX + 18, faStartY, fX + 18, faEndY, '#0284c7', 3.2);
              drawPill(ctx, `FA = ${fmt(st.faShip / 1e6, 2)} MN`, fX + 18, faEndY - 13, 'rgba(240,249,255,0.95)', '#0284c7', '#0369a1', 'center');
            }

            // Readouts & status bar
            api.setReadout('rhoShip', `${fmtIntSp(st.rhoShip)} kg/m³`, st.shipSinks ? col.coral : col.accent);
            api.setReadout('vSteelSplit', `${fmt(st.vSteelSub, 1)} / ${fmt(st.vSteelAbove, 1)} m³`, '#991b1b');
            api.setReadout('vSub', `${fmtIntSp(st.vSubActual)} / ${fmtIntSp(st.vShipTot)} m³`, col.cyan);
            api.setReadout('faShip', `${fmt(st.faShip / 1e6, 2)} / ${fmt(st.pShip / 1e6, 2)} MN`, st.shipSinks ? col.coral : col.accent);
            api.setStatus(
              st.shipSinks
                ? __t('ship.status.sink', fmtIntSp(st.rhoShip), dLiqTxt, fmt(st.faShip / 1e6, 2), fmt(st.pShip / 1e6, 2))
                : __t('ship.status.float', fmt(st.pShip / 1e6, 2), fmt(st.vSteelSub, 1), fmt(st.faSteel / 1e6, 2), fmtIntSp(st.vAirSub), fmt(st.faAir / 1e6, 2))
            );
          }
        };
      }
    }
];

