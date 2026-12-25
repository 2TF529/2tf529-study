/* =========================================================
   js/sims/special_topics.js — 5 mô phỏng Chuyên đề học tập lựa chọn
   ========================================================= */
const SIMS_SPECIAL_TOPICS = [
    // ---------- 27. HỆ MẶT TRỜI – TRÁI ĐẤT – MẶT TRĂNG ----------
    {
      id: 'earth_moon', grade: 'CD', topic: __t('s.3f4055b2'),
      title: __t('s.415c8d1d'),
      hint: __t('s.49093865'),
      formulas: [__t('s.33dc21fc'), __t('s.1aae3453'), __t('s.e3cd8592')],
      guide: __t('s.6c1c633c'),
      create(api) {
        let phase = 0, auto = true;
        const stars = Array.from({ length: 85 }, (_, i) => ({
          x: ((i * 197) % 1000) / 1000,
          y: ((i * 353) % 1000) / 1000,
          r: (i % 3 === 0 ? 1.5 : 0.9),
          a: 0.35 + ((i * 29) % 60) / 100
        }));
        const sP = api.addSlider({ label: __t('s.e299960a'), min: 0, max: 360, step: 1, value: 0, unit: '°', decimals: 0, onChange: v => { phase = v; auto = false; } });
        api.addToggle({ label: __t('s.7206ae19'), checked: true, onChange: v => auto = v });
        api.addButtons([
          { label: __t('s.5a988589'), onClick: () => { phase = 0; auto = false; sP.set(0); } },
          { label: __t('s.dbc12b7f'), onClick: () => { phase = 180; auto = false; sP.set(180); } }
        ]);
        api.addReadout('name', __t('s.aff4f3a8'));
        api.addReadout('eclipse', __t('s.02f0e465'));

        return {
          reset() { phase = 0; auto = true; sP.set(0); },
          update(dt) { if (auto) { phase = (phase + dt * 22) % 360; sP.set(phase); } },
          draw(ctx, w, h) {
            const col = C();
            // Deep space gradient & twinkling stars
            const bg = ctx.createRadialGradient(36, h * 0.52, 10, w * 0.5, h * 0.5, w * 0.95);
            bg.addColorStop(0, '#1e1b2e'); bg.addColorStop(0.35, '#090d1a'); bg.addColorStop(1, '#03060c');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
            stars.forEach(s => {
              ctx.fillStyle = `rgba(241,245,249,${s.a})`;
              ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
            });

            const cx = w * 0.48, cy = h * 0.53, R = Math.min(w, h) * 0.30;

            // Sun with layered corona glow & parallel light rays
            ctx.save();
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.14)'; ctx.lineWidth = 1.5;
            for (let ry = -5; ry <= 5; ry++) {
              const yy = cy + ry * 24;
              ctx.beginPath(); ctx.moveTo(42, yy); ctx.lineTo(w * 0.72, yy); ctx.stroke();
            }
            const sunG = ctx.createRadialGradient(22, cy, 12, 22, cy, 98);
            sunG.addColorStop(0, '#fffbeb'); sunG.addColorStop(0.28, '#fde047');
            sunG.addColorStop(0.55, 'rgba(249,115,22,0.45)'); sunG.addColorStop(1, 'rgba(249,115,22,0)');
            ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(22, cy, 98, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(22, cy, 38, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, __t('s.5593c0c1'), 64, cy + 56, '#fde047', false, 'left');
            ctx.restore();

            // Earth's shadow cones (penumbra & umbra)
            const shG = ctx.createLinearGradient(cx, cy, cx + R * 1.45, cy);
            shG.addColorStop(0, 'rgba(2, 6, 23, 0.65)'); shG.addColorStop(1, 'rgba(2, 6, 23, 0)');
            ctx.fillStyle = shG;
            ctx.beginPath(); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + R * 1.5, cy - 42); ctx.lineTo(cx + R * 1.5, cy + 42); ctx.lineTo(cx, cy + 26); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
            ctx.beginPath(); ctx.moveTo(cx, cy - 23); ctx.lineTo(cx + R * 1.4, cy - 2); ctx.lineTo(cx + R * 1.4, cy + 2); ctx.lineTo(cx, cy + 23); ctx.closePath(); ctx.fill();

            // Orbit ellipse with subtle dashed ring
            ctx.strokeStyle = 'rgba(148,163,184,0.38)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);

            // 3D Earth with atmospheric blue halo, continents & night side
            ctx.save();
            const eAtmo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 34);
            eAtmo.addColorStop(0, 'rgba(56,189,248,0.45)'); eAtmo.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.fillStyle = eAtmo; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();

            const eG = ctx.createRadialGradient(cx - 10, cy - 8, 4, cx, cy, 24);
            eG.addColorStop(0, '#38bdf8'); eG.addColorStop(0.55, '#0284c7'); eG.addColorStop(1, '#0c4a6e');
            ctx.fillStyle = eG; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
            // Stylized green continents clipped to Earth
            ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.clip();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(cx - 8, cy - 7, 8, 5, 0.3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx - 3, cy + 8, 6, 8, -0.2, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx + 11, cy - 4, 7, 9, 0.4, 0, Math.PI * 2); ctx.fill();
            // Night shadow hemisphere
            ctx.fillStyle = 'rgba(2, 6, 23, 0.68)';
            ctx.fillRect(cx, cy - 26, 26, 52);
            ctx.restore();
            drawLabel(ctx, __t('s.2a2a3a35'), cx, cy + 40, '#7dd3fc', false, 'center');

            // Moon on orbit with craters & sunlit face
            const rad = deg2rad(phase);
            const mx = cx - R * Math.cos(rad), my = cy - R * Math.sin(rad);
            ctx.save();
            const mG = ctx.createRadialGradient(mx - 4, my - 3, 2, mx, my, 12.5);
            mG.addColorStop(0, '#f8fafc'); mG.addColorStop(0.65, '#cbd5e1'); mG.addColorStop(1, '#64748b');
            ctx.fillStyle = mG; ctx.beginPath(); ctx.arc(mx, my, 12.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(mx, my, 12.5, 0, Math.PI * 2); ctx.clip();
            ctx.fillStyle = 'rgba(100,116,139,0.35)';
            ctx.beginPath(); ctx.arc(mx - 4, my + 2, 2.5, 0, Math.PI * 2); ctx.arc(mx + 2, my - 4, 2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
            ctx.fillRect(mx, my - 14, 14, 28);
            ctx.restore();

            // Lunar Phase preview card (top-right)
            const cardW = 132, cardH = 136;
            ctx.save();
            drawRoundRect(ctx, w - cardW - 16, 16, cardW, cardH, 10);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.86)'; ctx.fill();
            ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
            ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = '#94a3b8'; ctx.textAlign = 'center';
            ctx.fillText(__t('s.9a9b74e9'), w - cardW / 2 - 16, 33);
            const vx = w - cardW / 2 - 16, vy = 84, vr = 30;
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(vx, vy, vr, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f8fafc';
            const illum = 0.5 * (1 - Math.cos(rad));
            ctx.beginPath(); ctx.arc(vx, vy, vr, -Math.PI / 2, Math.PI / 2);
            ctx.ellipse(vx, vy, Math.abs(vr * (1 - 2 * illum)), vr, 0, Math.PI / 2, -Math.PI / 2, illum < 0.5);
            ctx.fill();
            ctx.font = 'bold 10.5px monospace'; ctx.fillStyle = '#fde047';
            ctx.fillText(__t('s.cd880f4d', fmt(illum * 100, 0)), vx, 134);
            ctx.restore();

            const pName = phase < 20 || phase > 340 ? __t('s.87b81e10') : phase < 75 ? __t('s.29b62334') : phase < 105 ? __t('s.afdfe5d5') : phase < 160 ? __t('s.1f5e3343') : phase < 200 ? __t('s.912e8b80') : phase < 255 ? __t('s.24d87a48') : phase < 285 ? __t('s.11d4eb94') : __t('s.8f4051f8');
            const ecl = phase < 10 || phase > 350 ? __t('s.8f65d80e') : Math.abs(phase - 180) < 10 ? __t('s.bb5ee007') : __t('s.7a1fa869');
            api.setReadout('name', pName, col.cyan);
            api.setReadout('eclipse', ecl, ecl === __t('s.7a1fa869') ? '' : col.coral);
            api.setStatus(__t('s.0b6749c5', pName, fmt(illum * 100, 0), ecl));
          }
        };
      }
    },

    // ---------- 28. QUỸ ĐẠO VỆ TINH QUANH TRÁI ĐẤT ----------
    {
      id: 'satellite', grade: 'CD', topic: __t('s.9863fcfd'),
      title: __t('s.a193f7d1'),
      hint: __t('s.91cbe52c'),
      formulas: ['v₁ = √(GM / R) ≈ 7.9 km/s', 'v₂ = √(2GM / R) ≈ 11.2 km/s'],
      guide: __t('s.6093207a'),
      create(api) {
        let v0 = 7.9, x = 0, y = 1.25, vx = 0, vy = 0, trail = [], crashed = false;
        const stars = Array.from({ length: 90 }, (_, i) => ({
          x: ((i * 223) % 1000) / 1000,
          y: ((i * 419) % 1000) / 1000,
          r: (i % 4 === 0 ? 1.5 : 0.85),
          a: 0.3 + ((i * 37) % 65) / 100
        }));
        const r0 = 1.25;
        const GM = r0; // so circular speed at r0 is exactly 1.0 (maps to 7.9 km/s)
        function launch() { x = 0; y = r0; vx = v0 / 7.9; vy = 0; trail = [{ x, y }]; crashed = false; }
        api.addSlider({ label: __t('s.aa4e778a'), min: 4.0, max: 12.5, step: 0.1, value: v0, unit: 'km/s', onChange: v => { v0 = v; launch(); } });
        api.addButtons([
          { label: __t('s.d301d3aa'), primary: true, onClick: launch },
          { label: 'v₁ = 7.9 km/s', onClick: () => { v0 = 7.9; launch(); } },
          { label: 'Elip (9.6 km/s)', onClick: () => { v0 = 9.6; launch(); } },
          { label: 'v₂ = 11.2 km/s', onClick: () => { v0 = 11.2; launch(); } }
        ]);
        api.addReadout('type', __t('s.e68f9c68'));
        api.addReadout('r', __t('s.cf83e038'));
        api.addReadout('spd', __t('s.02ce773d'));
        launch();

        return {
          reset: launch,
          update(dt) {
            if (crashed) return;
            const sub = 6, hdt = dt * 1.15 / sub;
            for (let i = 0; i < sub; i++) {
              const r = Math.hypot(x, y);
              if (r < 1.0) { crashed = true; break; }
              const ax = -GM * x / (r * r * r), ay = -GM * y / (r * r * r);
              vx += ax * hdt; vy += ay * hdt; x += vx * hdt; y += vy * hdt;
            }
            const lastPt = trail[trail.length - 1];
            if (!lastPt || Math.hypot(x - lastPt.x, y - lastPt.y) > 0.012) {
              trail.push({ x, y });
              if (trail.length > 260) trail.shift();
            }
          },
          draw(ctx, w, h) {
            const col = C();
            ctx.fillStyle = '#040814'; ctx.fillRect(0, 0, w, h);
            stars.forEach(s => {
              ctx.fillStyle = `rgba(226,232,240,${s.a})`;
              ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
            });

            const cx = w / 2, cy = h / 2, sc = Math.min(w, h) * 0.16;

            // Concentric altitude reference rings
            ctx.save();
            ctx.strokeStyle = 'rgba(148,163,184,0.18)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1;
            ctx.font = '10px monospace'; ctx.fillStyle = 'rgba(148,163,184,0.55)'; ctx.textAlign = 'left';
            for (const mult of [1.5, 2.0, 2.6]) {
              ctx.beginPath(); ctx.arc(cx, cy, mult * sc, 0, Math.PI * 2); ctx.stroke();
              ctx.fillText(`${mult}R`, cx + mult * sc * 0.72, cy - mult * sc * 0.72);
            }
            ctx.restore();

            // Smooth rolling tapered orbital trail (always connected to satellite)
            if (trail.length > 1) {
              ctx.save();
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              const n = trail.length;
              for (let i = 1; i < n; i++) {
                const frac = i / n; // 0 (oldest, faded) -> 1 (newest, right at satellite)
                const alpha = frac * frac * 0.92;
                ctx.lineWidth = 0.8 + frac * 2.6;
                ctx.strokeStyle = `rgba(52, 211, 153, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(cx + trail[i - 1].x * sc, cy - trail[i - 1].y * sc);
                ctx.lineTo(cx + trail[i].x * sc, cy - trail[i].y * sc);
                ctx.stroke();
              }
              // Connect last sampled trail point smoothly to live satellite position
              const last = trail[n - 1];
              ctx.lineWidth = 3.4;
              ctx.strokeStyle = 'rgba(110, 231, 183, 0.95)';
              ctx.beginPath();
              ctx.moveTo(cx + last.x * sc, cy - last.y * sc);
              ctx.lineTo(cx + x * sc, cy - y * sc);
              ctx.stroke();
              ctx.restore();
            }

            // 3D Earth with atmospheric blue glow & continents
            ctx.save();
            const atmo = ctx.createRadialGradient(cx, cy, sc * 0.85, cx, cy, sc * 1.24);
            atmo.addColorStop(0, 'rgba(56,189,248,0.52)'); atmo.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.fillStyle = atmo; ctx.beginPath(); ctx.arc(cx, cy, sc * 1.24, 0, Math.PI * 2); ctx.fill();
            const eG = ctx.createRadialGradient(cx - sc * 0.3, cy - sc * 0.3, sc * 0.1, cx, cy, sc);
            eG.addColorStop(0, '#38bdf8'); eG.addColorStop(0.55, '#0284c7'); eG.addColorStop(1, '#0c4a6e');
            ctx.fillStyle = eG; ctx.beginPath(); ctx.arc(cx, cy, sc, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx, cy, sc, 0, Math.PI * 2); ctx.clip();
            ctx.fillStyle = 'rgba(34,197,94,0.8)';
            ctx.beginPath(); ctx.ellipse(cx - sc * 0.32, cy - sc * 0.25, sc * 0.32, sc * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx + sc * 0.28, cy + sc * 0.18, sc * 0.28, sc * 0.35, -0.35, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx - sc * 0.12, cy + sc * 0.42, sc * 0.22, sc * 0.16, 0.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Launch tower marker
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(cx, cy - 1.25 * sc, 3.5, 0, Math.PI * 2); ctx.fill();

            // Satellite with velocity v and gravity F_hd vectors
            const sx = cx + x * sc, sy = cy - y * sc;
            const vMag = Math.hypot(vx, vy);
            const rMag = Math.hypot(x, y);
            if (!crashed) {
              drawArrow(ctx, sx, sy, sx + (vx / vMag) * 34, sy - (vy / vMag) * 34, '#38bdf8', 2.2, 6, 'v', true);
              drawArrow(ctx, sx, sy, sx - (x / rMag) * 28, sy + (y / rMag) * 28, '#fb7185', 2.0, 6, 'F_hd', true);
            }
            drawSatelliteIcon(ctx, sx, sy, Math.atan2(-vy, vx));

            const kind = v0 < 7.3 ? __t('s.d5318744') : Math.abs(v0 - 7.9) < 0.25 ? __t('s.f9b5b964') : v0 < 11.2 ? 'Elip' : __t('s.88afb36d');
            api.setReadout('type', kind, crashed ? col.coral : col.accent);
            api.setReadout('r', `${fmt(rMag, 2)} R`);
            api.setReadout('spd', `${fmt(vMag * 7.9, 2)} km/s`, col.cyan);
            api.setStatus(crashed ? __t('s.779f0701') : __t('s.6b5d2fd1', fmt(v0,1), kind));
          }
        };
      }
    },

    // ---------- 29. MẠCH RLC & GIẢN ĐỒ FRESNEL ----------
    {
      id: 'rlc', grade: 'CD', topic: __t('s.4dc94cec'),
      title: __t('s.03e2eae7'),
      hint: __t('s.e6a0d8f8'),
      formulas: ['Z = √(R² + (Z<sub>L</sub> − Z<sub>C</sub>)²)', 'tanφ = (Z<sub>L</sub> − Z<sub>C</sub>) / R', __t('s.b980dfd3')],
      guide: __t('s.6cb6ee27'),
      create(api) {
        let R = 50, L = 0.2, Cap = 40, omega = 314, U = 100;
        api.addSlider({ label: __t('s.cae835e7'), min: 10, max: 150, step: 5, value: R, unit: 'Ω', decimals: 0, onChange: v => R = v });
        api.addSlider({ label: __t('s.d626c46f'), min: 0.05, max: 0.5, step: 0.01, value: L, unit: 'H', onChange: v => L = v });
        api.addSlider({ label: __t('s.541cfc85'), min: 10, max: 100, step: 2, value: Cap, unit: 'μF', decimals: 0, onChange: v => Cap = v });
        api.addSlider({ label: __t('s.bed6570d'), min: 100, max: 600, step: 5, value: omega, unit: 'rad/s', decimals: 0, onChange: v => omega = v });
        api.addReadout('Z', __t('s.d9f69a2f'));
        api.addReadout('I', __t('s.2517be7b'));
        api.addReadout('phi', __t('s.89d7ba3a'));
        api.addReadout('w0', __t('s.dd5b9165'));

        return {
          reset() {},
          update() {},
          draw(ctx, w, h) {
            const col = C();
            const cF = Cap * 1e-6, ZL = omega * L, ZC = 1 / (omega * cF);
            const Z = Math.hypot(R, ZL - ZC), I = U / Z, phi = Math.atan2(ZL - ZC, R);
            const w0 = 1 / Math.sqrt(L * cF);

            // Top mini RLC schematic strip
            drawBoxPanel(ctx, 18, 14, w - 36, 56, '');
            const sy = 42, sx0 = w * 0.20, sx1 = w * 0.80;
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(sx0, sy); ctx.lineTo(sx1, sy); ctx.stroke();
            const rX = lerp(sx0, sx1, 0.22), lX = lerp(sx0, sx1, 0.52), cX = lerp(sx0, sx1, 0.80);
            // R box
            ctx.fillStyle = col.panel; drawRoundRect(ctx, rX - 28, sy - 12, 56, 24, 4); ctx.fill();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.2; ctx.stroke();
            drawLabel(ctx, `R=${R}Ω`, rX, sy, col.accent, false, 'center');
            // L inductor coils
            ctx.fillStyle = col.panel; ctx.fillRect(lX - 30, sy - 14, 60, 28);
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.4; ctx.beginPath();
            for (let i = 0; i < 4; i++) ctx.arc(lX - 21 + i * 14, sy, 7, Math.PI, 0);
            ctx.stroke();
            drawLabel(ctx, `Z_L=${fmt(ZL,0)}Ω`, lX, sy - 18, col.cyan, false, 'center');
            // C capacitor plates
            ctx.fillStyle = col.panel; ctx.fillRect(cX - 10, sy - 16, 20, 32);
            ctx.strokeStyle = col.amber; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(cX - 6, sy - 14); ctx.lineTo(cX - 6, sy + 14); ctx.moveTo(cX + 6, sy - 14); ctx.lineTo(cX + 6, sy + 14); ctx.stroke();
            drawLabel(ctx, `Z_C=${fmt(ZC,0)}Ω`, cX, sy - 18, col.amber, false, 'center');

            // Bottom split: Left Fresnel diagram, Right Resonance Curve I(ω)
            const topY = 82, botH = h - topY - 18, fW = (w - 48) / 2;

            drawBoxPanel(ctx, 18, topY, fW, botH, __t('s.0904a054'));
            const ox = 18 + fW * 0.30, oy = topY + botH * 0.54;
            const UR = I * R, UL = I * ZL, UC = I * ZC, ULC = UL - UC;
            const maxU = Math.max(UR, UL, UC, U, 60);
            const sc = Math.min(fW * 0.56, botH * 0.38) / maxU;

            // Subtle reference axes
            ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(ox - 24, oy); ctx.lineTo(ox + UR * sc + 38, oy); ctx.moveTo(ox, topY + 34); ctx.lineTo(ox, topY + botH - 22); ctx.stroke();

            // Projection rectangle for U = UR + (UL - UC)
            ctx.save(); ctx.strokeStyle = col.dim; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(ox + UR * sc, oy - ULC * sc); ctx.lineTo(ox, oy - ULC * sc);
            ctx.stroke(); ctx.restore();

            // Vectors
            drawArrow(ctx, ox, oy, ox + UR * sc, oy, col.accent, 2.8, 8, 'U_R', true);
            drawArrow(ctx, ox + UR * sc, oy, ox + UR * sc, oy - UL * sc, col.cyan, 2.3, 7, 'U_L', true);
            drawArrow(ctx, ox + UR * sc, oy, ox + UR * sc, oy + UC * sc, col.amber, 2.3, 7, 'U_C', true);
            drawArrow(ctx, ox, oy, ox + UR * sc, oy - ULC * sc, col.coral, 3.0, 9, 'U', true);
            drawArrow(ctx, ox, oy, ox + 46, oy, col.dim, 1.8, 6, 'i', true);

            // Phase angle arc φ
            if (Math.abs(phi) > 0.05) {
              ctx.strokeStyle = col.coral; ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.arc(ox, oy, 26, 0, -phi, phi > 0); ctx.stroke();
              drawLabel(ctx, `φ=${fmt(rad2deg(phi),0)}°`, ox + 36, oy - Math.sin(phi / 2) * 32, col.coral, false, 'left');
            }

            // Right: Resonance curve I(ω)
            const gx = 30 + fW;
            drawBoxPanel(ctx, gx, topY, fW, botH, __t('s.7dd23cc6'));
            const ox2 = gx + 48, oy2 = topY + botH - 36, pw = fW - 68, ph = Math.max(60, botH - 78);
            const iMax = U / R;
            const mx = om => ox2 + ((om - 100) / 500) * (pw - 12);
            const my = ii => oy2 - (ii / (iMax * 1.15)) * (ph - 12);

            ctx.strokeStyle = col.grid; ctx.lineWidth = 0.9;
            for (const f of [0.25, 0.5, 0.75, 1.0]) {
              const yy = my(iMax * f);
              ctx.beginPath(); ctx.moveTo(ox2, yy); ctx.lineTo(ox2 + pw - 12, yy); ctx.stroke();
            }
            if (w0 >= 100 && w0 <= 600) {
              ctx.save(); ctx.strokeStyle = col.amber; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(mx(w0), oy2); ctx.lineTo(mx(w0), my(iMax)); ctx.stroke(); ctx.restore();
              drawLabel(ctx, `ω₀=${fmt(w0,0)}`, mx(w0), oy2 + 16, col.amber, false, 'center');
            }
            drawAxes(ctx, ox2, oy2, pw, ph, 'ω', 'I (A)');
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6; ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
              const om = 100 + i * (500 / 120);
              const ii = U / Math.hypot(R, om * L - 1 / (om * cF));
              i === 0 ? ctx.moveTo(mx(om), my(ii)) : ctx.lineTo(mx(om), my(ii));
            }
            ctx.stroke();
            ctx.fillStyle = col.coral; ctx.beginPath(); ctx.arc(mx(omega), my(I), 6.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = col.bg; ctx.lineWidth = 1.6; ctx.stroke();

            api.setReadout('Z', `${fmt(Z, 1)} Ω`);
            api.setReadout('I', `${fmt(I, 2)} A`, col.accent);
            api.setReadout('phi', `${fmt(rad2deg(phi), 1)}°`, Math.abs(phi) < 0.08 ? col.accent : col.coral);
            api.setReadout('w0', `${fmt(w0, 0)} rad/s`);
            api.setStatus(Math.abs(ZL - ZC) < 4 ? __t('s.a910599d') : __t('s.aa8d0d1e', fmt(ZL,0), fmt(ZC,0), fmt(w0,0)));
          }
        };
      }
    },

    // ---------- 30. HIỆU ỨNG QUANG ĐIỆN NGOÀI ----------
    {
      id: 'photoelectric', grade: 'CD', topic: __t('s.f56eb977'),
      title: __t('s.0d1ba95a'),
      hint: __t('s.b7a57753'),
      formulas: ['ε = hc/λ = A + ½mv<sub>max</sub>²', __t('s.31830c76'), 'e·|U<sub>h</sub>| = ½mv<sub>max</sub>²'],
      guide: __t('s.04bf9f2f'),
      create(api) {
        let lam = 380, I = 60, Uak = 2.0, A0 = 2.28, electrons = [], t = 0;
        api.addSelect({ label: __t('s.3603334d'), value: '2.28', options: [
          { value: '2.28', label: 'Natri (A = 2.28 eV)' },
          { value: '2.14', label: 'Kali (A = 2.14 eV)' },
          { value: '4.3', label: __t('s.4023acb6') }
        ], onChange: v => A0 = parseFloat(v) });
        api.addSlider({ label: __t('s.78dc7bac'), min: 200, max: 700, step: 5, value: lam, unit: 'nm', decimals: 0, onChange: v => lam = v });
        api.addSlider({ label: __t('s.7422b11e'), min: 10, max: 100, step: 5, value: I, unit: '%', decimals: 0, onChange: v => I = v });
        api.addSlider({ label: __t('s.b7999731'), min: -3, max: 5, step: 0.1, value: Uak, unit: 'V', onChange: v => Uak = v });
        api.addReadout('eps', __t('s.2ba9dd03'));
        api.addReadout('lam0', __t('s.a0954941'));
        api.addReadout('Uh', __t('s.1c4b4d48'));
        api.addReadout('Iqe', __t('s.22498056'));

        return {
          reset() { electrons = []; t = 0; },
          update(dt) {
            t += dt;
            const eps = 1240 / lam, Kmax = eps - A0;
            if (Kmax > 0 && Math.random() < (I / 100) * 0.42) {
              electrons.push({ x: 0, y: 0.36 + Math.random() * 0.28, v: Math.sqrt(Kmax) * 0.45 + 0.14 });
            }
            for (let i = electrons.length - 1; i >= 0; i--) {
              const e = electrons[i];
              e.v += Uak * 0.22 * dt;
              e.x += e.v * dt;
              if (e.x > 1 || e.x < -0.04) electrons.splice(i, 1);
            }
          },
          draw(ctx, w, h) {
            const col = C();
            const eps = 1240 / lam, lam0 = 1240 / A0, Kmax = Math.max(0, eps - A0);
            const Iqe = Kmax <= 0 || Uak < -Kmax ? 0 : (I / 100) * clamp((Uak + Kmax) / (Kmax + 1.5), 0, 1) * 5;
            const tw = (w - 48) / 2;

            // Left: Glass Quartz Phototube
            drawBoxPanel(ctx, 18, 18, tw, h - 36, __t('s.20f60667'));
            const tcX = 18 + tw / 2, tcY = h * 0.50;
            const cX = 18 + tw * 0.20, aX = 18 + tw * 0.80;

            // Quartz envelope bulb
            ctx.save();
            const tubeG = ctx.createRadialGradient(tcX - 24, tcY - 26, 12, tcX, tcY, tw * 0.44);
            tubeG.addColorStop(0, 'rgba(255,255,255,0.22)'); tubeG.addColorStop(1, 'rgba(148,163,184,0.08)');
            ctx.fillStyle = tubeG;
            drawRoundRect(ctx, 36, tcY - 82, tw - 36, 164, 62); ctx.fill();
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.2; ctx.stroke();
            ctx.restore();

            // Incoming glowing light beam + moving photons
            const lightCol = wavelengthToRGB(lam);
            ctx.save();
            const lg = ctx.createLinearGradient(tcX, 42, cX + 12, tcY);
            lg.addColorStop(0, lightCol); lg.addColorStop(1, 'rgba(255,255,255,0.08)');
            ctx.fillStyle = lg; ctx.globalAlpha = 0.22 + (I / 100) * 0.35;
            ctx.beginPath(); ctx.moveTo(tcX - 18, 46); ctx.lineTo(tcX + 26, 46); ctx.lineTo(cX + 10, tcY + 42); ctx.lineTo(cX - 4, tcY - 42); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 1;
            // Moving photon wavelets
            for (let i = 0; i < 4; i++) {
              const p = ((t * 0.9 + i * 0.25) % 1);
              const px = lerp(tcX + 4, cX + 8, p);
              const py = lerp(52, tcY + (i - 1.5) * 18, p);
              ctx.fillStyle = lightCol;
              ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            // Curved Cathode (K) & Anode (A)
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(cX + 28, tcY, 48, Math.PI * 0.68, Math.PI * 1.32); ctx.stroke();
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(cX + 28, tcY, 48, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
            ctx.fillStyle = '#d97706'; drawRoundRect(ctx, aX - 6, tcY - 42, 12, 84, 5); ctx.fill();
            drawLabel(ctx, 'K', cX - 12, tcY - 56, col.dim, false, 'center');
            drawLabel(ctx, 'A', aX, tcY - 56, col.amber, false, 'center');
            drawLabel(ctx, `λ = ${lam} nm`, tcX + 22, 46, lightCol, false, 'left');

            // Flying photoelectrons
            electrons.forEach(e => {
              const ex = lerp(cX + 2, aX - 10, e.x), ey = e.y * h;
              const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, 8);
              eg.addColorStop(0, '#fff'); eg.addColorStop(0.5, '#38bdf8'); eg.addColorStop(1, 'rgba(56,189,248,0)');
              ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 8, 0, Math.PI * 2); ctx.fill();
            });

            // Right: I–U_AK characteristic curve
            const gx = 30 + tw;
            drawBoxPanel(ctx, gx, 18, tw, h - 36, __t('s.49aabc4a'));
            const ox = gx + tw * 0.42, oy = h - 54, pw = tw - 62, ph = h - 108;
            ctx.strokeStyle = col.grid; ctx.lineWidth = 0.9;
            for (let i = 1; i <= 5; i++) {
              const yy = oy - (i / 6) * (ph - 12);
              ctx.beginPath(); ctx.moveTo(ox - pw * 0.32, yy); ctx.lineTo(ox + pw * 0.65, yy); ctx.stroke();
            }
            drawAxes(ctx, ox - pw * 0.32, oy, pw, ph, 'U_AK (V)', 'I (mA)');
            ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - ph); ctx.stroke();
            const mx = u => ox + (u / 5.5) * (pw * 0.62), my = ii => oy - (ii / 6) * (ph - 12);
            if (Kmax > 0) {
              ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6; ctx.beginPath();
              for (let i = 0; i <= 70; i++) {
                const u = -Kmax + (i / 70) * (5 + Kmax);
                const ii = (I / 100) * clamp((u + Kmax) / (Kmax + 1.5), 0, 1) * 5;
                i === 0 ? ctx.moveTo(mx(u), my(ii)) : ctx.lineTo(mx(u), my(ii));
              }
              ctx.stroke();
              ctx.fillStyle = col.coral; ctx.beginPath(); ctx.arc(mx(-Kmax), oy, 5, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, `−U_h`, mx(-Kmax), oy + 16, col.coral, false, 'center');
              ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(mx(Uak), my(Iqe), 6, 0, Math.PI * 2); ctx.fill();
            }
            api.setReadout('eps', `${fmt(eps, 2)} eV`, lightCol);
            api.setReadout('lam0', `${fmt(lam0, 0)} nm`);
            api.setReadout('Uh', Kmax > 0 ? `−${fmt(Kmax, 2)} V` : __t('s.8d5f260f'));
            api.setReadout('Iqe', `${fmt(Iqe, 2)} mA`, col.accent);
            api.setStatus(Kmax > 0 ? __t('s.c16c4e0e', lam, fmt(lam0,0)) : __t('s.6b082a3b', fmt(lam0,0)));
          }
        };
      }
    },

    // ---------- 31. MẪU NGUYÊN TỬ BOHR & VẠCH PHỔ HYDRO ----------
    {
      id: 'bohr', grade: 'CD', topic: __t('s.f56eb977'),
      title: __t('s.00afddea'),
      hint: __t('s.9d92170b'),
      formulas: ['E<sub>n</sub> = −13.6 / n² (eV)', __t('s.0570b447')],
      guide: __t('s.49483064'),
      create(api) {
        let ni = 3, nf = 2, pulse = 0;
        const shells = ['K', 'L', 'M', 'N', 'O', 'P'];
        api.addSelect({ label: __t('s.ab384903'), value: '3-2', options: [
          { value: '3-2', label: __t('s.5642fbed') },
          { value: '4-2', label: 'n=4 → n=2 (Hβ Lam - 486 nm)' },
          { value: '5-2', label: __t('s.5ad27840') },
          { value: '6-2', label: __t('s.35abfed3') },
          { value: '2-1', label: 'n=2 → n=1 (Lyman UV - 122 nm)' },
          { value: '4-3', label: 'n=4 → n=3 (Paschen IR - 1875 nm)' },
        ], onChange: v => { [ni, nf] = v.split('-').map(Number); pulse = 0; } });
        api.addButtons([{ label: __t('s.b75d47cf'), primary: true, onClick: () => { pulse = 0; } }]);
        api.addReadout('dE', __t('s.2583d09e'));
        api.addReadout('lam', __t('s.5245d092'));
        api.addReadout('series', __t('s.84422fd7'));

        return {
          reset() { pulse = 0; },
          update(dt) { pulse = (pulse + dt * 0.75) % 1; },
          draw(ctx, w, h) {
            const col = C();
            const E = n => -13.6 / (n * n);
            const dE = Math.abs(E(ni) - E(nf)), lamNm = 1240 / dE;
            const rgb = lamNm >= 380 && lamNm <= 750 ? wavelengthToRGB(lamNm) : (lamNm < 380 ? '#a855f7' : '#dc2626');
            const leftW = (w - 48) * 0.54;

            // Left: Luminous Bohr atom model
            drawBoxPanel(ctx, 18, 18, leftW, h - 36, __t('s.12ac9a3a'));
            const cx = 18 + leftW / 2, cy = h * 0.52, maxR = Math.min(leftW, h - 84) * 0.45, rStep = maxR / 6;

            for (let n = 1; n <= 6; n++) {
              const active = n === ni || n === nf;
              ctx.strokeStyle = active ? (n === ni ? col.amber : col.accent) : col.grid;
              ctx.lineWidth = active ? 2.2 : 1.1;
              ctx.beginPath(); ctx.arc(cx, cy, n * rStep, 0, Math.PI * 2); ctx.stroke();
              if (n <= 6) {
                ctx.font = 'bold 9.5px monospace'; ctx.fillStyle = active ? (n === ni ? col.amber : col.accent) : col.dim;
                ctx.textAlign = 'center'; ctx.fillText(`${shells[n - 1]}(${n})`, cx, cy - n * rStep + 9);
              }
            }

            // Glowing nucleus (+)
            const nG = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 13);
            nG.addColorStop(0, '#fecdd3'); nG.addColorStop(0.5, '#e11d48'); nG.addColorStop(1, '#881337');
            ctx.fillStyle = nG; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('+', cx, cy + 0.5);

            // Orbiting electron with smooth quantum jump
            const eN = pulse < 0.45 ? ni : nf;
            const ang = pulse * Math.PI * 4.2;
            const ex = cx + eN * rStep * Math.cos(ang), ey = cy + eN * rStep * Math.sin(ang);
            const eG = ctx.createRadialGradient(ex, ey, 1, ex, ey, 11);
            eG.addColorStop(0, '#e0f2fe'); eG.addColorStop(0.45, '#38bdf8'); eG.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.fillStyle = eG; ctx.beginPath(); ctx.arc(ex, ey, 11, 0, Math.PI * 2); ctx.fill();

            // Emitted photon wave packet
            if (pulse >= 0.45) {
              const pFrac = (pulse - 0.45) / 0.55;
              const px = cx + pFrac * (leftW * 0.48);
              ctx.save(); ctx.strokeStyle = rgb; ctx.lineWidth = 2.8; ctx.shadowColor = rgb; ctx.shadowBlur = 10;
              ctx.beginPath();
              for (let i = 0; i < 24; i++) {
                const wx = px - i * 2.5, wy = cy + Math.sin(i * 0.85 + pulse * 24) * 7.5;
                i === 0 ? ctx.moveTo(wx, wy) : ctx.lineTo(wx, wy);
              }
              ctx.stroke(); ctx.restore();
            }

            // Right Top: High-contrast Emission Spectrum Bar
            const gx = 30 + leftW, gw = w - gx - 18;
            const specH = Math.min(148, h * 0.36);
            drawBoxPanel(ctx, gx, 18, gw, specH, __t('s.2f905dff'));
            const sx = gx + 18, sw = gw - 36, sy = 18 + specH * 0.52;
            drawRoundRect(ctx, sx, sy - 28, sw, 56, 6);
            ctx.fillStyle = '#03060c'; ctx.fill();
            [
              { ln: 656, name: 'Hα' },
              { ln: 486, name: 'Hβ' },
              { ln: 434, name: 'Hγ' },
              { ln: 410, name: 'Hδ' }
            ].forEach(item => {
              const lx = sx + ((item.ln - 380) / 310) * sw;
              const active = Math.abs(item.ln - lamNm) < 12;
              const c = wavelengthToRGB(item.ln);
              ctx.save();
              if (active) { ctx.shadowColor = c; ctx.shadowBlur = 12; }
              ctx.fillStyle = c; ctx.globalAlpha = active ? 1 : 0.38;
              ctx.fillRect(lx - (active ? 3.5 : 1.5), sy - 26, active ? 7 : 3, 52);
              ctx.restore();
              drawLabel(ctx, item.name, lx, sy + 40, active ? c : col.dim, false, 'center');
            });

            // Right Bottom: Energy Level Diagram E_n = -13.6 / n²
            const ey0 = 18 + specH + 12, eh = h - ey0 - 18;
            drawBoxPanel(ctx, gx, ey0, gw, eh, __t('s.0efc310e'));
            const lx0 = gx + 54, lx1 = gx + gw - 24;
            const mapE = e => ey0 + 36 + ((-e) / 14.5) * (eh - 54);
            for (let n = 1; n <= 6; n++) {
              const eVal = E(n);
              const yy = mapE(eVal);
              const active = n === ni || n === nf;
              ctx.strokeStyle = active ? (n === ni ? col.amber : col.accent) : col.border;
              ctx.lineWidth = active ? 2.4 : 1.2;
              ctx.beginPath(); ctx.moveTo(lx0, yy); ctx.lineTo(lx1, yy); ctx.stroke();
              ctx.font = 'bold 9px monospace'; ctx.fillStyle = active ? col.text : col.dim; ctx.textAlign = 'right';
              ctx.fillText(`n=${n}`, lx0 - 6, yy + 3);
            }
            // Transition arrow
            const tx = (lx0 + lx1) / 2;
            drawArrow(ctx, tx, mapE(E(ni)), tx, mapE(E(nf)), rgb, 2.8, 8, `ΔE=${fmt(dE,2)}eV`);

            const series = nf === 1 ? __t('s.cfcdeb28') : nf === 2 ? __t('s.97c023f6') : __t('s.0062cb6d');
            api.setReadout('dE', `${fmt(dE, 2)} eV`, rgb);
            api.setReadout('lam', `${fmt(lamNm, 0)} nm`);
            api.setReadout('series', series, col.accent);
            api.setStatus(__t('s.c7058b11', ni, nf, fmt(lamNm, 0), series));
          }
        };
      }
    }
];

