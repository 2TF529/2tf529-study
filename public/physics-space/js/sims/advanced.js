/* =========================================================
   js/sims/advanced.js — Chương trình Đại học (Cơ – Nhiệt – Điện – Quang)
   Bao gồm: Chu trình Carnot · Quá trình đoạn nhiệt · Hiệu ứng Doppler âm thanh
   ========================================================= */
const SIMS_ADVANCED = [
  // ---------- 1. CHU TRÌNH CARNOT ----------
  {
    id: 'carnot', grade: 'DH', topic: __t('s.b428632c'),
    title: __t('s.7f9bcbf3'),
    hint: __t('s.ae6588e9'),
    formulas: ['η = 1 − T₂/T₁ = A/Q₁', 'Q₁ = nRT₁·ln(V₂/V₁)', 'Q₂ = nRT₂·ln(V₃/V₄)', 'A = Q₁ − Q₂'],
    guide: __t('s.213c0f56'),
    freeTime: false, tlMax: 16,
    create(api) {
      let T1 = 650, T2 = 300, V1 = 1.2, rIso = 2.4, gamma = 1.4;
      let phase = 0; // 0..4 continuous along the 4 stages
      const n = 0.08, R = 8.314;
      const mols = Array.from({ length: 42 }, () => ({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 2.1, vy: (Math.random() - 0.5) * 2.1
      }));

      api.addSlider({ label: __t('s.3cf7a856'), min: 450, max: 900, step: 10, value: T1, unit: 'K', decimals: 0, onChange: v => { T1 = Math.max(v, T2 + 60); } });
      api.addSlider({ label: __t('s.4dc6374d'), min: 200, max: 450, step: 10, value: T2, unit: 'K', decimals: 0, onChange: v => { T2 = Math.min(v, T1 - 60); } });
      api.addSlider({ label: __t('s.8566d926'), min: 1.4, max: 3.5, step: 0.1, value: rIso, unit: __t('s.a5b7c392'), onChange: v => rIso = v });
      api.addSelect({
        label: __t('s.05ade574'),
        value: '1.4',
        options: [
          { value: '1.4', label: __t('s.0b53614f') },
          { value: '1.667', label: __t('s.12c0e392') },
          { value: '1.333', label: __t('s.fe95e0bd') }
        ],
        onChange: v => gamma = parseFloat(v)
      });
      api.addButtons([
        { label: __t('s.05191c9f'), onClick: () => phase = 0.5 },
        { label: __t('s.704c6010'), onClick: () => phase = 1.5 },
        { label: __t('s.a2a2628b'), onClick: () => phase = 2.5 },
        { label: __t('s.b4bb08bd'), onClick: () => phase = 3.5 }
      ]);
      api.addReadout('eta', __t('s.1a8d3f42'));
      api.addReadout('Q1', __t('s.8cb66536'));
      api.addReadout('Q2', __t('s.a816b131'));
      api.addReadout('A', __t('s.4bcdbfb5'));

      function computeCycle() {
        const V2 = V1 * rIso;
        const p1 = (n * R * T1) / V1;
        const p2 = (n * R * T1) / V2;
        const tr = Math.pow(T1 / T2, 1 / (gamma - 1));
        const V3 = V2 * tr;
        const V4 = V1 * tr;
        const p3 = (n * R * T2) / V3;
        const p4 = (n * R * T2) / V4;
        const Q1 = n * R * T1 * Math.log(rIso); // kJ? No, J since V in L and p in kPa -> p*V in J
        const Q2 = n * R * T2 * Math.log(rIso);
        const A = Q1 - Q2;
        const eta = (1 - T2 / T1) * 100;
        return { V1, V2, V3, V4, p1, p2, p3, p4, Q1, Q2, A, eta };
      }

      function pointAt(ph, c) {
        const s = Math.floor(ph) % 4;
        const u = ph - Math.floor(ph);
        if (s === 0) {
          const V = lerp(c.V1, c.V2, u);
          return { V, p: (n * R * T1) / V, T: T1, name: __t('s.315b7cbb'), color: '#ef4444' };
        } else if (s === 1) {
          const V = lerp(c.V2, c.V3, u);
          const p = c.p2 * Math.pow(c.V2 / V, gamma);
          const T = T1 * Math.pow(c.V2 / V, gamma - 1);
          return { V, p, T, name: __t('s.439fafaf'), color: '#f59e0b' };
        } else if (s === 2) {
          const V = lerp(c.V3, c.V4, u);
          return { V, p: (n * R * T2) / V, T: T2, name: __t('s.0013b708'), color: '#38bdf8' };
        } else {
          const V = lerp(c.V4, c.V1, u);
          const p = c.p4 * Math.pow(c.V4 / V, gamma);
          const T = T2 * Math.pow(c.V4 / V, gamma - 1);
          return { V, p, T, name: __t('s.52382911'), color: '#a78bfa' };
        }
      }

      return {
        reset() { phase = 0; },
        update(dt) {
          const sdt = Math.min(dt, 0.04);
          phase = (phase + sdt * 0.45) % 4;
          const cNow = computeCycle();
          const curNow = pointAt(phase, cNow);
          const spd = Math.sqrt(curNow.T / 300) * 1.1;
          mols.forEach(m => {
            m.x += m.vx * sdt * spd; m.y += m.vy * sdt * spd;
            if (m.x < 0) { m.x = 0; m.vx *= -1; }
            if (m.x > 1) { m.x = 1; m.vx *= -1; }
            if (m.y < 0) { m.y = 0; m.vy *= -1; }
            if (m.y > 1) { m.y = 1; m.vy *= -1; }
          });
        },
        draw(ctx, w, h) {
          const col = C();
          const c = computeCycle();
          const cur = pointAt(phase, c);

          // Left 62%: Carnot p-V Diagram
          const gW = Math.floor(w * 0.62) - 24;
          drawBoxPanel(ctx, 18, 18, gW, h - 36, __t('s.c64de0cf'));
          const ox = 72, oy = h - 56, pw = gW - 86, ph = h - 112;
          const vMax = c.V3 * 1.12;
          const pMax = c.p1 * 1.12;
          const mx = V => ox + (V / vMax) * (pw - 12);
          const my = p => oy - (p / pMax) * (ph - 12);

          // Subtle grid
          ctx.save();
          ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
          for (let i = 1; i <= 5; i++) {
            const gx = ox + (i / 5) * (pw - 12);
            const gy = oy - (i / 5) * (ph - 12);
            ctx.beginPath(); ctx.moveTo(gx, oy); ctx.lineTo(gx, oy - ph + 10); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(ox + pw - 10, gy); ctx.stroke();
          }
          ctx.restore();
          drawAxes(ctx, ox, oy, pw, ph, 'V (L)', 'p (kPa)');

          // Build exact loop points for shaded net work area
          const pts12 = [], pts23 = [], pts34 = [], pts41 = [];
          const N = 36;
          for (let i = 0; i <= N; i++) {
            const u = i / N;
            const v12 = lerp(c.V1, c.V2, u); pts12.push([mx(v12), my((n * R * T1) / v12)]);
            const v23 = lerp(c.V2, c.V3, u); pts23.push([mx(v23), my(c.p2 * Math.pow(c.V2 / v23, gamma))]);
            const v34 = lerp(c.V3, c.V4, u); pts34.push([mx(v34), my((n * R * T2) / v34)]);
            const v41 = lerp(c.V4, c.V1, u); pts41.push([mx(v41), my(c.p4 * Math.pow(c.V4 / v41, gamma))]);
          }

          ctx.save();
          ctx.fillStyle = col.light ? 'rgba(16, 185, 129, 0.16)' : 'rgba(52, 211, 153, 0.18)';
          ctx.beginPath();
          pts12.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
          pts23.forEach(([x, y]) => ctx.lineTo(x, y));
          pts34.forEach(([x, y]) => ctx.lineTo(x, y));
          pts41.forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.closePath(); ctx.fill();
          ctx.restore();

          // Work label at centroid
          const centX = (mx(c.V1) + mx(c.V2) + mx(c.V3) + mx(c.V4)) / 4;
          const centY = (my(c.p1) + my(c.p2) + my(c.p3) + my(c.p4)) / 4;
          drawLabel(ctx, `A = ${fmt(c.A, 1)} J`, centX, centY, col.emerald || col.accent, false, 'center');

          const strokeSeg = (pts, color, active) => {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = active ? 4.0 : 2.6;
            ctx.beginPath();
            pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
            ctx.stroke();
            // Direction chevron at midpoint
            const m = Math.floor(pts.length * 0.52);
            const pA = pts[m - 1], pB = pts[m + 1];
            if (pA && pB) drawArrow(ctx, pA[0], pA[1], pB[0], pB[1], color, 2.2, 7.5);
            ctx.restore();
          };
          const sAct = Math.floor(phase) % 4;
          strokeSeg(pts12, '#ef4444', sAct === 0);
          strokeSeg(pts23, '#f59e0b', sAct === 1);
          strokeSeg(pts34, '#38bdf8', sAct === 2);
          strokeSeg(pts41, '#a78bfa', sAct === 3);

          // Vertices 1, 2, 3, 4
          [[c.V1, c.p1, '1', '#ef4444', -14], [c.V2, c.p2, '2', '#f59e0b', -14], [c.V3, c.p3, '3', '#38bdf8', 16], [c.V4, c.p4, '4', '#a78bfa', 16]].forEach(([vv, pp, lbl, clr, dy]) => {
            ctx.fillStyle = clr;
            ctx.beginPath(); ctx.arc(mx(vv), my(pp), 4.5, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, lbl, mx(vv), my(pp) + dy, clr, false, 'center');
          });

          // Live animated state dot
          ctx.save();
          ctx.fillStyle = cur.color;
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(mx(cur.V), my(cur.p), 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Right 38%: Real Animated Carnot Piston-Cylinder + Thermal Reservoir Base
          const rx = 30 + gW, rw = w - rx - 18;
          drawBoxPanel(ctx, rx, 18, rw, h - 36, __t('s.199e397a'));
          const rcx = rx + rw / 2;
          const cylW = Math.min(132, rw - 92);
          const cylX = rcx - cylW / 2 - 8;
          const cylBot = h - 98;
          const maxH = Math.min(h - 210, 200);
          const pFrac = clamp((cur.V - c.V1) / Math.max(0.1, c.V3 - c.V1), 0, 1);
          const curH = 34 + pFrac * (maxH - 34);
          const lidY = cylBot - curH - 16;

          // Stage label badge at top of right panel
          drawLabel(ctx, sAct === 0 ? __t('s.63b35e89') : sAct === 2 ? __t('s.273936fa') : __t('s.1b3fd0f6'), rcx, 50, cur.color, false, 'center');

          // Thermal cylinder interior glow tinted by live T
          const tFrac = clamp((cur.T - 200) / 700, 0, 1);
          ctx.fillStyle = tFrac > 0.55
            ? `rgba(239,68,68,${0.12 + tFrac * 0.22})`
            : tFrac < 0.35
              ? `rgba(56,189,248,${0.16 + (1 - tFrac) * 0.16})`
              : 'rgba(245,158,11,0.14)';
          ctx.fillRect(cylX, cylBot - curH, cylW, curH);

          // Moving gas molecules inside Carnot cylinder
          const molCol = cur.T > 520 ? '#ef4444' : cur.T < 360 ? '#38bdf8' : '#f59e0b';
          ctx.fillStyle = molCol;
          mols.forEach(m => {
            const mxP = cylX + 7 + m.x * (cylW - 14);
            const myP = cylBot - 6 - m.y * Math.max(10, curH - 12);
            ctx.beginPath(); ctx.arc(mxP, myP, 2.8, 0, Math.PI * 2); ctx.fill();
          });

          // Cylinder glass walls
          ctx.strokeStyle = (sAct === 1 || sAct === 3) ? '#64748b' : cur.color;
          ctx.lineWidth = (sAct === 1 || sAct === 3) ? 4.5 : 3.0;
          ctx.beginPath();
          ctx.moveTo(cylX, cylBot - maxH - 8);
          ctx.lineTo(cylX, cylBot);
          ctx.lineTo(cylX + cylW, cylBot);
          ctx.lineTo(cylX + cylW, cylBot - maxH - 8);
          ctx.stroke();

          // 3D Metallic Piston Head + rubber gaskets + rod
          const pg = ctx.createLinearGradient(cylX, lidY, cylX + cylW, lidY);
          pg.addColorStop(0, '#475569'); pg.addColorStop(0.35, '#cbd5e1');
          pg.addColorStop(0.72, '#64748b'); pg.addColorStop(1, '#1e293b');
          ctx.fillStyle = pg;
          drawRoundRect(ctx, cylX + 2, lidY, cylW - 4, 16, 2); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(cylX + 1, lidY + 3, 5, 10);
          ctx.fillRect(cylX + cylW - 6, lidY + 3, 5, 10);
          // Piston rod & knob
          const rodX = cylX + cylW / 2;
          const rodTop = Math.max(66, lidY - 34);
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(rodX - 5, rodTop + 8, 10, lidY - rodTop - 8);
          ctx.fillStyle = '#475569'; drawRoundRect(ctx, rodX - 22, rodTop, 44, 10, 4); ctx.fill();

          // Work arrow A beside rod (up on expansion, down on compression)
          const expanding = (sAct === 0 || sAct === 1);
          drawArrow(
            ctx,
            cylX + cylW + 18,
            expanding ? cylBot - curH + 8 : cylBot - curH - 28,
            cylX + cylW + 18,
            expanding ? cylBot - curH - 28 : cylBot - curH + 8,
            col.emerald || col.accent,
            2.8, 7,
            expanding ? 'A > 0' : 'A < 0',
            false
          );

          // Live base plate beneath cylinder (Hot source / Insulated pad / Cold sink)
          const baseY = cylBot + 4;
          const baseH = 38;
          drawRoundRect(ctx, cylX - 10, baseY, cylW + 20, baseH, 8);
          if (sAct === 0) {
            ctx.fillStyle = 'rgba(239,68,68,0.28)'; ctx.fill();
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.2; ctx.stroke();
            drawLabel(ctx, __t('s.53d85c95', T1), rodX, baseY + baseH / 2, '#ef4444', false, 'center');
            // Heat flow arrows Q1 UP into cylinder
            for (const oxQ of [-24, 0, 24]) drawArrow(ctx, rodX + oxQ, baseY + 2, rodX + oxQ, cylBot - 6, '#ef4444', 2.2, 6);
            drawLabel(ctx, `Q₁ = ${fmt(c.Q1,0)} J`, rodX, baseY + baseH + 16, '#ef4444', false, 'center');
          } else if (sAct === 2) {
            ctx.fillStyle = 'rgba(56,189,248,0.25)'; ctx.fill();
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2; ctx.stroke();
            drawLabel(ctx, __t('s.f979d51e', T2), rodX, baseY + baseH / 2, '#38bdf8', false, 'center');
            // Heat flow arrows Q2 DOWN out of cylinder
            for (const oxQ of [-24, 0, 24]) drawArrow(ctx, rodX + oxQ, cylBot - 6, rodX + oxQ, baseY + 2, '#38bdf8', 2.2, 6);
            drawLabel(ctx, `Q₂ = ${fmt(c.Q2,0)} J`, rodX, baseY + baseH + 16, '#38bdf8', false, 'center');
          } else {
            ctx.fillStyle = col.light ? '#cbd5e1' : '#334155'; ctx.fill();
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
            drawLabel(ctx, __t('s.10b595d3'), rodX, baseY + baseH / 2, col.text, false, 'center');
            drawLabel(ctx, `T = ${fmt(cur.T,0)} K · V = ${fmt(cur.V,2)} L`, rodX, baseY + baseH + 16, cur.color, false, 'center');
          }

          api.setReadout('eta', `${fmt(c.eta, 1)}%`, col.emerald || col.accent);
          api.setReadout('Q1', `${fmt(c.Q1, 1)} J`, '#ef4444');
          api.setReadout('Q2', `${fmt(c.Q2, 1)} J`, '#38bdf8');
          api.setReadout('A', `${fmt(c.A, 1)} J`, col.amber);
          api.setStatus(`<strong>${cur.name}</strong> · p = ${fmt(cur.p,1)} kPa, V = ${fmt(cur.V,2)} L, T = ${fmt(cur.T,0)} K · η = 1 − T₂/T₁ = <strong>${fmt(c.eta,1)}%</strong>`);
        }
      };
    }
  },

  // ---------- 2. QUÁ TRÌNH ĐOẠN NHIỆT ----------
  {
    id: 'adiabatic', grade: 'DH', topic: __t('s.b428632c'),
    title: __t('s.5f0f70ec'),
    hint: __t('s.a94429f9'),
    formulas: ['p·V^γ = const', 'T·V^(γ−1) = const', 'Q = 0 ⇒ ΔU = −A', 'A = (p₁V₁ − p₂V₂)/(γ−1)'],
    guide: __t('s.767a62f7'),
    create(api) {
      let gamma = 1.4, ratio = 0.4, T1 = 350, V1 = 1.5;
      let animT = 0; // Drives synchronized smooth ping-pong compression/expansion
      const n = 0.08, R = 8.314;
      const molsAd = Array.from({ length: 28 }, () => ({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 2.0, vy: (Math.random() - 0.5) * 2.0
      }));
      const molsIso = Array.from({ length: 28 }, () => ({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 2.0, vy: (Math.random() - 0.5) * 2.0
      }));
      const sRatio = api.addSlider({ label: __t('s.9942b140'), min: 0.35, max: 3.5, step: 0.05, value: ratio, unit: __t('s.a5b7c392'), onChange: v => { ratio = v; } });
      api.addSlider({ label: __t('s.3fe7309b'), min: 250, max: 600, step: 10, value: T1, unit: 'K', decimals: 0, onChange: v => T1 = v });
      const selG = api.addSelect({
        label: __t('s.b88866f0'),
        value: '1.4',
        options: [
          { value: '1.667', label: __t('s.3381cd4c') },
          { value: '1.4', label: __t('s.37465c16') },
          { value: '1.333', label: __t('s.8ce26b22') }
        ],
        onChange: v => gamma = parseFloat(v)
      });
      api.addButtons([
        { label: __t('s.3dcb9cef'), primary: true, onClick: () => { ratio = 0.4; animT = 0; sRatio.set(0.4); } },
        { label: __t('s.d3bcd794'), onClick: () => { ratio = 2.5; animT = 0; sRatio.set(2.5); } },
        { label: __t('s.2a1afef9'), onClick: () => { gamma = 1.667; selG.set('1.667'); } },
        { label: __t('s.6e7299f4'), onClick: () => { gamma = 1.4; selG.set('1.4'); } }
      ]);
      api.addReadout('p2', __t('s.7beb2213'));
      api.addReadout('T2', __t('s.6bb31f9a'));
      api.addReadout('A', __t('s.25a10348'));
      api.addReadout('dU', __t('s.a7c8d29e'));

      const getProgress = () => 0.5 - 0.5 * Math.cos(animT * 1.15); // Smooth 0 → 1 → 0

      return {
        reset() { gamma = 1.4; ratio = 0.4; T1 = 350; animT = 0; sRatio.set(0.4); selG.set('1.4'); },
        update(dt) {
          const sdt = Math.min(dt, 0.04);
          animT += sdt;
          const prog = getProgress();
          const vNow = lerp(V1, V1 * ratio, prog);
          const TNowAd = T1 * Math.pow(V1 / vNow, gamma - 1);
          const spdAd = Math.sqrt(TNowAd / 300) * 1.1;
          const spdIso = Math.sqrt(T1 / 300) * 1.1;
          const stepMols = (arr, spd) => {
            arr.forEach(m => {
              m.x += m.vx * sdt * spd; m.y += m.vy * sdt * spd;
              if (m.x < 0) { m.x = 0; m.vx *= -1; }
              if (m.x > 1) { m.x = 1; m.vx *= -1; }
              if (m.y < 0) { m.y = 0; m.vy *= -1; }
              if (m.y > 1) { m.y = 1; m.vy *= -1; }
            });
          };
          stepMols(molsAd, spdAd);
          stepMols(molsIso, spdIso);
        },
        draw(ctx, w, h) {
          const col = C();
          const prog = getProgress();
          const V2 = V1 * ratio;
          const Vnow = lerp(V1, V2, prog);
          const p1 = (n * R * T1) / V1;
          const p2Ad = p1 * Math.pow(V1 / V2, gamma);
          const T2Ad = T1 * Math.pow(V1 / V2, gamma - 1);
          const p2Iso = p1 * (V1 / V2);
          const pNowAd = p1 * Math.pow(V1 / Vnow, gamma);
          const TNowAd = T1 * Math.pow(V1 / Vnow, gamma - 1);
          const pNowIso = p1 * (V1 / Vnow);
          const A = (p1 * V1 - p2Ad * V2) / (gamma - 1);
          const dU = -A;

          // Left panel: TWO side-by-side animated cylinders (Adiabatic vs Isothermal)
          const leftW = Math.min(310, Math.floor(w * 0.40));
          drawBoxPanel(ctx, 18, 18, leftW, h - 36, 'SO SÁNH TRỰC TIẾP: ĐOẠN NHIỆT vs ĐẲNG NHIỆT');

          const cylBot = h - 76, maxH = Math.min(h - 178, 224);
          const vDisplayMax = Math.max(V1, V2, 3.0) * 1.15;
          const curH = clamp((Vnow / vDisplayMax) * maxH, 22, maxH);
          const cylW = Math.min(96, Math.floor((leftW - 64) / 2));
          const cxAd = 18 + leftW * 0.28;
          const cxIso = 18 + leftW * 0.72;

          // Dynamic temperature color for Adiabatic gas
          const tempFrac = clamp((TNowAd - 180) / 520, 0, 1);
          const adCol = tempFrac > 0.56 ? '#ef4444' : tempFrac < 0.30 ? '#0ea5e9' : '#10b981';
          const adFill = tempFrac > 0.56
            ? `rgba(239,68,68,${0.18 + tempFrac * 0.26})`
            : tempFrac < 0.30 ? 'rgba(56,189,248,0.28)' : 'rgba(16,185,129,0.20)';

          const drawCyl = (cx, labelTop, subTop, fillCol, dotCol, wallCol, wallW, mols, tText, pText) => {
            // Outer cylinder wall (thick for adiabatic insulated, thin cyan-tinted for isothermal thermal bath)
            ctx.fillStyle = wallCol;
            drawRoundRect(ctx, cx - cylW / 2 - wallW, cylBot - maxH - wallW, cylW + wallW * 2, maxH + wallW * 2, 7);
            ctx.fill();
            ctx.fillStyle = col.bg;
            ctx.fillRect(cx - cylW / 2, cylBot - maxH, cylW, maxH);

            // Gas region + molecules
            ctx.fillStyle = fillCol;
            ctx.fillRect(cx - cylW / 2, cylBot - curH, cylW, curH);
            ctx.fillStyle = dotCol;
            mols.forEach(m => {
              const mxP = (cx - cylW / 2) + 6 + m.x * (cylW - 12);
              const myP = cylBot - 5 - m.y * Math.max(8, curH - 10);
              ctx.beginPath(); ctx.arc(mxP, myP, 2.4, 0, Math.PI * 2); ctx.fill();
            });

            // Piston head & rod
            ctx.fillStyle = '#64748b';
            ctx.fillRect(cx - cylW / 2, cylBot - curH - 12, cylW, 12);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(cx - 4, cylBot - maxH - 22, 8, maxH - curH + 10);

            drawLabel(ctx, labelTop, cx, 48, dotCol, false, 'center');
            drawLabel(ctx, subTop, cx, 64, col.dim, false, 'center');
            drawLabel(ctx, tText, cx, cylBot + 22, dotCol, false, 'center');
            drawLabel(ctx, pText, cx, cylBot + 38, col.dim, false, 'center');
          };

          drawCyl(
            cxAd, 'Đoạn nhiệt', 'Cách nhiệt (Q=0)',
            adFill, adCol, col.light ? '#cbd5e1' : '#334155', 10,
            molsAd, `T = ${fmt(TNowAd, 0)} K`, `p = ${fmt(pNowAd, 0)} kPa`
          );
          drawCyl(
            cxIso, 'Đẳng nhiệt', 'Giữ T₁ const',
            'rgba(14,165,233,0.16)', col.cyan, col.light ? 'rgba(14,165,233,0.40)' : 'rgba(56,189,248,0.45)', 4,
            molsIso, `T = ${fmt(T1, 0)} K`, `p = ${fmt(pNowIso, 0)} kPa`
          );

          // Right panel: synchronized p-V comparison graph
          const gx = 30 + leftW, gw = w - gx - 18;
          drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.18ab184c'));
          const ox = gx + 54, oy = h - 56, pw = gw - 74, ph = h - 112;
          const vMinP = Math.min(V1, V2) * 0.85, vMaxP = Math.max(V1, V2, 4.2) * 1.1;
          const pMaxP = Math.max(p1, p2Ad, p2Iso) * 1.15;
          const mx = v => ox + (v / vMaxP) * (pw - 12);
          const my = p => oy - (clamp(p, 0, pMaxP) / pMaxP) * (ph - 12);

          // Subtle grid
          ctx.save(); ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
          for (let i = 1; i <= 5; i++) {
            const xL = ox + (i / 5) * (pw - 12);
            const yL = oy - (i / 5) * (ph - 12);
            ctx.beginPath(); ctx.moveTo(xL, oy); ctx.lineTo(xL, oy - ph + 10); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(ox, yL); ctx.lineTo(ox + pw - 10, yL); ctx.stroke();
          }
          ctx.restore();
          drawAxes(ctx, ox, oy, pw, ph, 'V (L)', 'p (kPa)');

          const vStart = Math.min(V1, V2), vEnd = Math.max(V1, V2);
          // Shaded adiabatic work area
          ctx.save();
          ctx.fillStyle = ratio < 1 ? 'rgba(244,63,94,0.14)' : 'rgba(16,185,129,0.14)';
          ctx.beginPath(); ctx.moveTo(mx(vStart), oy);
          for (let i = 0; i <= 50; i++) {
            const vv = lerp(vStart, vEnd, i / 50);
            ctx.lineTo(mx(vv), my(p1 * Math.pow(V1 / vv, gamma)));
          }
          ctx.lineTo(mx(vEnd), oy); ctx.closePath(); ctx.fill();
          ctx.restore();

          // Isothermal curve (dashed cyan)
          ctx.save(); ctx.strokeStyle = col.cyan; ctx.setLineDash([6, 4]); ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let i = 0; i <= 80; i++) {
            const vv = lerp(Math.max(0.35, vMinP), vMaxP * 0.96, i / 80);
            const py = my(p1 * (V1 / vv));
            i === 0 ? ctx.moveTo(mx(vv), py) : ctx.lineTo(mx(vv), py);
          }
          ctx.stroke(); ctx.restore();

          // Adiabatic curve (solid coral)
          ctx.strokeStyle = col.coral; ctx.lineWidth = 3.0; ctx.beginPath();
          for (let i = 0; i <= 80; i++) {
            const vv = lerp(Math.max(0.35, vMinP), vMaxP * 0.96, i / 80);
            const py = my(p1 * Math.pow(V1 / vv, gamma));
            i === 0 ? ctx.moveTo(mx(vv), py) : ctx.lineTo(mx(vv), py);
          }
          ctx.stroke();

          // Vertical dashed comparison line at current V(t)
          ctx.save();
          ctx.strokeStyle = col.dim; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(mx(Vnow), oy);
          ctx.lineTo(mx(Vnow), Math.min(my(pNowAd), my(pNowIso)));
          ctx.stroke();
          ctx.restore();

          // Start point 1
          ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(mx(V1), my(p1), 5.5, 0, Math.PI * 2); ctx.fill();
          drawLabel(ctx, __t('s.e2a65e82'), mx(V1) + 8, my(p1) - 10, col.accent, false, 'left');

          // Live synchronized moving dots on BOTH curves
          ctx.fillStyle = col.cyan;
          ctx.beginPath(); ctx.arc(mx(Vnow), my(pNowIso), 6.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = col.bg; ctx.lineWidth = 1.6; ctx.stroke();

          ctx.fillStyle = col.coral;
          ctx.beginPath(); ctx.arc(mx(Vnow), my(pNowAd), 6.8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = col.bg; ctx.lineWidth = 1.6; ctx.stroke();

          // Legend
          drawLabel(ctx, __t('s.693f84d5'), gx + gw - 18, 46, col.coral, false, 'right');
          drawLabel(ctx, __t('s.35055f41'), gx + gw - 18, 64, col.cyan, false, 'right');

          api.setReadout('p2', `${fmt(p2Ad, 1)} kPa`, col.coral);
          api.setReadout('T2', `${fmt(T2Ad, 0)} K`, adCol);
          api.setReadout('A', `${fmt(A, 1)} J`, col.emerald || col.accent);
          api.setReadout('dU', `${fmt(dU, 1)} J`, col.amber);
          api.setStatus(`T₂ = T₁·(V₁/V₂)<sup>γ−1</sup> = <strong>${fmt(T2Ad, 0)} K</strong> · ${ratio < 1 ? __t('s.a15573b0') : __t('s.02852662')} (Q = 0).`);
        }
      };
    }
  },

  // ---------- 3. HIỆU ỨNG DOPPLER ÂM THANH ----------
  {
    id: 'doppler', grade: 'DH', topic: __t('s.af513b82'),
    title: __t('s.a89113f7'),
    hint: __t('s.62f25b4a'),
    formulas: ['f′ = f₀·(v ± vₒ)/(v ∓ vₛ)', __t('s.75c5c7fe'), 'λ′ sau = (v + vₛ)/f₀', 'M = vₛ / v'],
    guide: __t('s.98e84868'),
    freeTime: true, tlMax: 16,
    create(api) {
      const vSound = 340; // m/s
      let vs = 140, vo = 0, f0 = 440, audioOn = false;
      let srcX = 0.16, obsNorm = 0.72, t = 0, emitAcc = 0, rings = [], hasHeard = false;
      let dCtx = null, dOsc = null, dGain = null;

      function stopAudio() {
        try { dOsc?.stop(); dOsc?.disconnect(); dGain?.disconnect(); } catch (_) {}
        dOsc = null; dGain = null;
      }
      function updateAudio(freqNow) {
        if (!audioOn) { stopAudio(); return; }
        try {
          if (!dCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            dCtx = new AC();
          }
          if (dCtx.state === 'suspended') dCtx.resume().catch(() => {});
          if (!dOsc) {
            dOsc = dCtx.createOscillator();
            dGain = dCtx.createGain();
            dOsc.type = 'sine';
            dGain.gain.value = 0.05;
            dOsc.connect(dGain); dGain.connect(dCtx.destination);
            dOsc.start();
          }
          dOsc.frequency.setTargetAtTime(clamp(freqNow, 80, 2200), dCtx.currentTime, 0.04);
        } catch (_) {}
      }

      const sVs = api.addSlider({ label: __t('s.688c918a'), min: 0, max: 420, step: 10, value: vs, unit: 'm/s', decimals: 0, onChange: v => vs = v });
      api.addSlider({ label: __t('s.b698a12d'), min: -120, max: 120, step: 10, value: vo, unit: 'm/s', decimals: 0, onChange: v => vo = v });
      api.addSlider({ label: __t('s.8a91d2f3'), min: 220, max: 880, step: 20, value: f0, unit: 'Hz', decimals: 0, onChange: v => f0 = v });
      api.addToggle({ label: __t('s.e449a32e'), checked: false, onChange: v => { audioOn = v; if (!v) stopAudio(); } });
      api.addButtons([
        { label: __t('s.abfb5145'), onClick: () => { vs = 0; sVs.set(0); } },
        { label: __t('s.9cf413eb'), primary: true, onClick: () => { vs = 160; sVs.set(160); } },
        { label: __t('s.616d2dbb'), onClick: () => { vs = 340; sVs.set(340); } },
        { label: __t('s.3332ee13'), onClick: () => { vs = 400; sVs.set(400); } }
      ]);
      api.addReadout('fApp', __t('s.99f92d8b'));
      api.addReadout('fRec', 'f′ khi ra xa');
      api.addReadout('lamF', __t('s.070963f6'));
      api.addReadout('mach', __t('s.adc30700'));

      function reset() { srcX = 0.14; obsNorm = 0.72; t = 0; emitAcc = 0; rings = []; hasHeard = false; stopAudio(); }

      function drawListener(ctx, x, groundY, facing, isWalking, phase, hearing, col) {
        ctx.save();
        ctx.translate(x, groundY);
        // Subtle ground shadow
        ctx.fillStyle = col.light ? 'rgba(15,23,42,0.14)' : 'rgba(0,0,0,0.38)';
        ctx.beginPath(); ctx.ellipse(0, 0, 13, 3.2, 0, 0, Math.PI * 2); ctx.fill();

        ctx.scale(facing, 1);
        const legSwing = isWalking ? Math.sin(phase) * 7 : 0;
        const armSwing = isWalking ? -Math.sin(phase) * 6 : 0;
        const bob = isWalking ? Math.abs(Math.cos(phase)) * 2 : 0;

        // Legs (animated walking stride)
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4.6;
        ctx.beginPath(); ctx.moveTo(-2, -16 - bob); ctx.lineTo(-2 - legSwing, -2); ctx.stroke();
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath(); ctx.moveTo(2, -16 - bob); ctx.lineTo(2 + legSwing, -2); ctx.stroke();
        // Shoes
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.ellipse(-1 - legSwing, -1.5, 4.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(3 + legSwing, -1.5, 4.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();

        // Back arm
        ctx.strokeStyle = '#047857';
        ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.moveTo(0, -30 - bob); ctx.lineTo(-3 - armSwing, -19 - bob); ctx.stroke();

        // Torso (emerald jacket)
        ctx.fillStyle = '#10b981';
        drawRoundRect(ctx, -7.5, -34 - bob, 15, 20, 6);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        drawRoundRect(ctx, -5.5, -32 - bob, 5, 16, 3);
        ctx.fill();
        // Collar / shirt
        ctx.fillStyle = '#ecfdf5';
        ctx.beginPath(); ctx.moveTo(-3.5, -34 - bob); ctx.lineTo(3.5, -34 - bob); ctx.lineTo(0, -29 - bob); ctx.closePath(); ctx.fill();

        // Front arm
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.moveTo(1, -30 - bob); ctx.lineTo(4 + armSwing, -19 - bob); ctx.stroke();
        ctx.fillStyle = '#f8c9a4';
        ctx.beginPath(); ctx.arc(4 + armSwing, -18 - bob, 2.3, 0, Math.PI * 2); ctx.fill();

        // Head
        const headY = -43 - bob;
        ctx.fillStyle = '#f8c9a4';
        ctx.beginPath(); ctx.arc(0, headY, 8.2, 0, Math.PI * 2); ctx.fill();
        // Hair cap
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(-0.5, headY - 1.5, 8.4, Math.PI * 0.95, Math.PI * 2.02);
        ctx.closePath(); ctx.fill();
        // Eye
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(4, headY - 0.5, 1.15, 0, Math.PI * 2); ctx.fill();
        // Small smile
        ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(3.5, headY + 2.2, 2.0, 0.2, 1.2); ctx.stroke();

        // Headphones (accent cyan, glowing slightly when receiving sound)
        ctx.strokeStyle = hearing ? '#06b6d4' : '#475569';
        ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.arc(0, headY - 1, 9.2, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.fillStyle = hearing ? '#06b6d4' : '#64748b';
        drawRoundRect(ctx, -3.2, headY - 3, 5.2, 7, 2.5); ctx.fill();

        // Subtle sound reception arcs near ear when soundArrived
        if (hearing) {
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.65 + 0.3 * Math.sin(phase * 2.5);
          ctx.beginPath(); ctx.arc(-9.5, headY, 5, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
          ctx.beginPath(); ctx.arc(-11.5, headY, 8.5, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
        }
        ctx.restore();
      }

      return {
        reset,
        cleanup() { stopAudio(); },
        update(dt) {
          const sdt = Math.min(dt, 0.04);
          t += sdt;
          const pxScale = 0.00055; // normalized canvas width per meter-second
          const vWaveN = vSound * pxScale;
          srcX += vs * pxScale * sdt;
          // Move listener according to vo (+vo = left toward incoming source; -vo = right away from incoming source)
          obsNorm += (-vo) * pxScale * sdt;
          if (obsNorm > 0.94) obsNorm = 0.08;
          else if (obsNorm < 0.06) obsNorm = 0.92;
          if (srcX > 1.06) { srcX = -0.06; rings = []; hasHeard = false; }
          emitAcc += sdt;
          const emitInterval = clamp(0.20 * (440 / f0), 0.11, 0.28);
          if (emitAcc >= emitInterval) {
            emitAcc = 0;
            rings.push({ x: srcX, r: 0 });
          }
          for (let i = rings.length - 1; i >= 0; i--) {
            rings[i].r += vWaveN * sdt;
            if (rings[i].r > 0.72) rings.splice(i, 1);
          }
        },
        draw(ctx, w, h) {
          const col = C();
          const stageH = Math.floor(h * 0.58);
          const obsX = w * obsNorm;
          const sPx = srcX * w;
          const approaching = sPx < obsX;

          // Check whether any emitted wavefront ring has actually reached the listener
          const waveReachedNow = rings.some(rg => Math.abs(obsNorm - rg.x) <= rg.r);
          if (waveReachedNow) hasHeard = true;
          const soundArrived = hasHeard || waveReachedNow;

          // Exact Doppler frequency calculations
          const fApp = vs < vSound ? f0 * (vSound + vo) / Math.max(1, vSound - vs) : Infinity;
          const fRec = f0 * (vSound - vo) / (vSound + vs);
          const fLive = approaching ? fApp : fRec;
          if (soundArrived && Number.isFinite(fLive)) updateAudio(fLive);
          else stopAudio();
          const lamF = (vSound - vs) / f0;
          const lamB = (vSound + vs) / f0;
          const mach = vs / vSound;

          // ===== TOP STAGE: MOVING SOURCE & WAVEFRONTS =====
          ctx.save();
          drawRoundRect(ctx, 14, 12, w - 28, stageH - 18, 12);
          ctx.clip();
          ctx.fillStyle = col.bg;
          ctx.fillRect(14, 12, w - 28, stageH - 18);
          drawGrid(ctx, 14, 12, w - 28, stageH - 18, 40);

          const cy = Math.floor(stageH * 0.50);

          // Sound wavefront rings
          rings.forEach(rg => {
            const alpha = clamp(1 - rg.r / 0.72, 0.05, 0.85);
            ctx.save();
            ctx.strokeStyle = `rgba(56, 189, 248, ${(alpha * 0.85).toFixed(3)})`;
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.arc(rg.x * w, cy, rg.r * w, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          });

          // Mach Shockwave Cone when vs >= vSound
          if (vs >= vSound && rings.length > 1) {
            const sinM = Math.min(1, vSound / vs);
            const angM = Math.asin(sinM);
            const coneLen = Math.min(w * 0.48, 280);
            ctx.save();
            ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.6; ctx.setLineDash([7, 4]);
            ctx.beginPath();
            ctx.moveTo(sPx, cy); ctx.lineTo(sPx - Math.cos(angM) * coneLen, cy - Math.sin(angM) * coneLen);
            ctx.moveTo(sPx, cy); ctx.lineTo(sPx - Math.cos(angM) * coneLen, cy + Math.sin(angM) * coneLen);
            ctx.stroke(); ctx.restore();
            drawLabel(ctx, __t('s.cb37c69f'), sPx - 18, Math.max(32, cy - 62), '#fb7185', false, 'right');
          }

          // Road axis
          ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(16, cy + 26); ctx.lineTo(w - 16, cy + 26); ctx.stroke();

          // Source vehicle (car/ambulance)
          drawRealisticCar(ctx, sPx, cy + 26, '#e11d48');
          if (vs > 0) drawArrow(ctx, sPx, cy - 16, sPx + clamp(vs * 0.22, 22, 72), cy - 16, '#fbbf24', 2.2, 7, `vₛ=${vs}`, true);
          drawLabel(ctx, `f₀=${f0}Hz`, sPx, cy + 44, '#fb7185', false, 'center');

          // Illustrated animated listener marker
          const obsFacing = vo === 0 ? (approaching ? -1 : 1) : (vo > 0 ? -1 : 1);
          const walkPhase = t * Math.max(4, Math.abs(vo) * 0.12);
          drawListener(ctx, obsX, cy + 26, obsFacing, vo !== 0, walkPhase, soundArrived, col);
          drawLabel(ctx, __t('s.4dfe62b6'), obsX, cy + 44, col.emerald || '#10b981', false, 'center');
          if (vo !== 0) {
            const arrowDx = clamp(-vo * 0.34, -52, 52);
            drawArrow(ctx, obsX, cy - 32, obsX + arrowDx, cy - 32, col.cyan, 2.2, 6.5, `vₒ=${vo}`, true);
          }
          ctx.restore();

          ctx.strokeStyle = col.border; ctx.lineWidth = 1.2;
          drawRoundRect(ctx, 14, 12, w - 28, stageH - 18, 12); ctx.stroke();

          // ===== BOTTOM GRAPHS: f'(x) STEP GRAPH + LIVE RECEIVED WAVEFORM =====
          const gTop = stageH + 4;
          const gH = h - gTop - 12;
          const leftGW = Math.floor((w - 40) * 0.58);
          const rightGW = (w - 40) - leftGW;

          // --- Left Graph: Observed Frequency f' vs Source Position ---
          drawBoxPanel(ctx, 14, gTop, leftGW, gH, __t('s.0591a565'));
          const ox = 62, oy = gTop + gH - 26, pw = leftGW - 68, ph = Math.max(46, gH - 58);
          const fPlotApp = Number.isFinite(fApp) ? fApp : f0 * 2.4;
          const fMax = Math.max(f0 * 1.4, fPlotApp * 1.15, 600);
          const mx = nx => ox + clamp(nx, 0, 1) * (pw - 8);
          const my = f => oy - (clamp(f, 0, fMax) / fMax) * (ph - 6);

          // Grid & f0 baseline
          ctx.save();
          ctx.strokeStyle = col.dim; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(ox, my(f0)); ctx.lineTo(ox + pw - 8, my(f0)); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(mx(obsNorm), oy); ctx.lineTo(mx(obsNorm), oy - ph + 4); ctx.stroke();
          ctx.restore();
          drawAxes(ctx, ox, oy, pw, ph, __t('s.a157a0d2'), 'f′ (Hz)');
          drawLabel(ctx, `f₀=${f0}`, ox - 6, my(f0), col.dim, false, 'right');

          // High plateau (approaching) & low plateau (receding)
          ctx.save();
          if (!soundArrived) ctx.globalAlpha = 0.45;
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(mx(0), my(fPlotApp)); ctx.lineTo(mx(obsNorm), my(fPlotApp)); ctx.stroke();
          ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(mx(obsNorm), my(fRec)); ctx.lineTo(mx(1.0), my(fRec)); ctx.stroke();
          ctx.restore();
          ctx.save(); ctx.strokeStyle = col.amber; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(mx(obsNorm), my(fPlotApp)); ctx.lineTo(mx(obsNorm), my(fRec)); ctx.stroke(); ctx.restore();

          // Live tracking dot (only measure frequency after wavefront reaches listener)
          if (soundArrived) {
            const livePlotF = approaching ? fPlotApp : fRec;
            ctx.fillStyle = approaching ? '#ef4444' : col.cyan;
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(mx(srcX), my(livePlotF), 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawLabel(ctx, `${Number.isFinite(fLive) ? fmt(fLive,0) : '∞'} Hz`, mx(srcX), my(livePlotF) - 12, approaching ? '#ef4444' : col.cyan, false, 'center');
          } else {
            ctx.fillStyle = col.dim;
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(mx(srcX), oy, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawLabel(ctx, 'Chưa tới tai', mx(srcX), oy - 14, col.dim, false, 'center');
          }

          // --- Right Graph: Received Sound Waveform u(t) ---
          const rx = 26 + leftGW;
          drawBoxPanel(ctx, rx, gTop, rightGW, gH, __t('s.10806fb9'));
          const wx0 = rx + 16, wyMid = gTop + gH * 0.57, wpw = rightGW - 32, wAmp = Math.max(18, (gH - 54) * 0.42);
          ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(wx0, wyMid); ctx.lineTo(wx0 + wpw, wyMid); ctx.stroke();
          if (soundArrived) {
            const fRatio = Number.isFinite(fLive) ? clamp(fLive / 440, 0.45, 3.2) : 3.2;
            ctx.strokeStyle = approaching ? '#ef4444' : col.cyan;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
              const u = i / 120;
              const px = wx0 + u * wpw;
              const py = wyMid - Math.sin(u * Math.PI * 6 * fRatio - t * 10 * fRatio) * wAmp;
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();
          } else {
            ctx.save();
            ctx.strokeStyle = col.dim; ctx.lineWidth = 2.0; ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.moveTo(wx0, wyMid); ctx.lineTo(wx0 + wpw, wyMid); ctx.stroke();
            ctx.restore();
            drawLabel(ctx, 'Chưa có âm tới tai người nghe', wx0 + wpw / 2, wyMid - 14, col.dim, false, 'center');
          }

          api.setReadout('fApp', Number.isFinite(fApp) ? `${fmt(fApp, 0)} Hz` : __t('s.88dba1d3'), '#ef4444');
          api.setReadout('fRec', `${fmt(fRec, 0)} Hz`, col.cyan);
          api.setReadout('lamF', `${lamF > 0 ? fmt(lamF, 2) : '≤0'} / ${fmt(lamB, 2)} m`, col.amber);
          api.setReadout('mach', `${fmt(mach, 2)}`, mach >= 1 ? '#fb7185' : col.accent);
          api.setStatus(
            !soundArrived
              ? 'Sóng âm chưa tới người nghe · chưa đo được tần số f′'
              : (vs >= vSound
                  ? __t('s.de4542bd', fmt(mach,2))
                  : __t('s.8cbd934c', approaching ? __t('s.1c089c9a') : __t('s.faf3d40a'), fmt(fLive, 0)))
          );
        }
      };
    }
  },
  // ------------------------------------------------------------------
  // 77. Ống Venturi & Phương trình Bernoulli
  // ------------------------------------------------------------------
  {
    id: 'bernoulli', grade: 'DH', topic: __t('s.50859bb5'),
    title: __t('s.c2c444b6'),
    hint: __t('s.c76a6b68'),
    formulas: ['p₁ + ½ρv₁² = p₂ + ½ρv₂²', 'Q = A₁v₁ = A₂v₂'],
    guide: __t('s.dd6e9b65'),
    create(api) {
      let Q = 18, d1 = 16, d2 = 8, rho = 1000, tt = 0;
      const NUM_PARTS = 54;
      const lanes = [-0.80, -0.53, -0.27, 0, 0.27, 0.53, 0.80];
      const parts = Array.from({ length: NUM_PARTS }, (_, i) => ({
        u: (i / NUM_PARTS + (i % 7) * 0.013) % 1,
        lane: lanes[i % lanes.length],
        size: 1.8 + (i % 3) * 0.45
      }));

      api.addSlider({ label: __t('s.6434743f'), min: 6, max: 36, step: 1, value: Q, unit: 'L/s', decimals: 0, onChange: v => { Q = v; } });
      api.addSlider({ label: __t('s.91571217'), min: 5, max: 14, step: 0.5, value: d2, unit: 'cm', decimals: 1, onChange: v => { d2 = v; } });
      api.addSlider({ label: __t('s.32100008'), min: 700, max: 1400, step: 50, value: rho, unit: 'kg/m³', decimals: 0, onChange: v => { rho = v; } });
      api.addReadout('v1', __t('s.ea6151f4'), '0 m/s');
      api.addReadout('v2', __t('s.b8d06b52'), '0 m/s');
      api.addReadout('dp', __t('s.bb275a46'), '0 kPa');

      function throatFactor(u) {
        return Math.exp(-Math.pow((u - 0.52) / 0.145, 2));
      }

      function halfHeightAt(u, hWide, hNarrow) {
        return hWide - (hWide - hNarrow) * throatFactor(u);
      }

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

      function drawVertArrow(ctx, x, y1, y2, color) {
        const dir = y2 > y1 ? 1 : -1;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();
        // Top & bottom heads
        [[y1, -dir], [y2, dir]].forEach(([yy, s]) => {
          ctx.beginPath();
          ctx.moveTo(x, yy);
          ctx.lineTo(x - 4.2, yy - s * 6.5);
          ctx.lineTo(x + 4.2, yy - s * 6.5);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      }

      return {
        reset() { tt = 0; },
        update(dt) {
          tt += dt;
          const A1 = Math.PI * Math.pow(d1 / 200, 2);
          const A2 = Math.PI * Math.pow(d2 / 200, 2);
          const v1 = (Q / 1000) / A1;
          const v2 = (Q / 1000) / A2;
          parts.forEach(p => {
            const c = throatFactor(p.u);
            // Physically accurate continuity: v(u) = Q / A(u) ∝ 1 / (d(u)/d1)^2
            const rRatio = 1 - (1 - d2 / d1) * c;
            const vLoc = v1 / Math.max(0.18, rRatio * rRatio);
            const prof = 1 - 0.14 * p.lane * p.lane; // laminar velocity profile
            p.u += dt * Math.min(1.6, 0.08 + vLoc * 0.085) * prof;
            if (p.u > 1.03) p.u -= 1.06;
          });
        },
        draw(ctx, W, H) {
          const dark = document.body.classList.contains('dark');
          const fg = dark ? '#f1f5f9' : '#0f172a';
          const mut = dark ? '#94a3b8' : '#475569';

          // Studio gradient backdrop
          const bg = ctx.createLinearGradient(0, 0, 0, H);
          if (dark) {
            bg.addColorStop(0, '#07101f');
            bg.addColorStop(1, '#0f1a2e');
          } else {
            bg.addColorStop(0, '#f8fafc');
            bg.addColorStop(1, '#ebf1f7');
          }
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          // Subtle drafting grid
          ctx.save();
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.05)' : 'rgba(15,23,42,0.04)';
          ctx.lineWidth = 1;
          const gStep = 36;
          for (let x = gStep; x < W; x += gStep) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
          }
          for (let y = gStep; y < H; y += gStep) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          }
          ctx.restore();

          // Geometry
          const xL = Math.max(44, W * 0.075);
          const xR = W - Math.max(44, W * 0.075);
          const pipeW = Math.max(260, xR - xL);
          const yMid = H * 0.60;
          const hWide = Math.min(H * 0.165, 76);
          const hNarrow = Math.max(18, hWide * (d2 / d1));

          // Physics calculations
          const A1 = Math.PI * Math.pow(d1 / 200, 2);
          const A2 = Math.PI * Math.pow(d2 / 200, 2);
          const v1 = (Q / 1000) / A1;
          const v2 = (Q / 1000) / A2;
          const dyn1 = 0.5 * rho * v1 * v1;
          const dyn2 = 0.5 * rho * v2 * v2;
          const dp = Math.max(0, dyn2 - dyn1);

          const pMaxH = Math.min(H * 0.34, 170);
          const hCol1 = pMaxH * 0.88;
          const dropPx = Math.min(pMaxH * 0.76, (dp / 28000) * pMaxH * 0.86);
          const hCol2 = Math.max(16, hCol1 - dropPx);

          const u1 = 0.20, u2 = 0.52;
          const px1 = xL + u1 * pipeW;
          const px2 = xL + u2 * pipeW;
          const hh1 = halfHeightAt(u1, hWide, hNarrow);
          const hh2 = halfHeightAt(u2, hWide, hNarrow);
          const yTop1 = yMid - hh1;
          const yTop2 = yMid - hh2;
          const colTop1 = yTop1 - hCol1;
          const colTop2 = yTop2 - hCol2;
          const tubeTopY = Math.min(yTop1, yTop2) - pMaxH - 6;

          // --- Trace Venturi outer shape ---
          const tracePipe = () => {
            ctx.beginPath();
            for (let i = 0; i <= 90; i++) {
              const u = i / 90;
              const x = xL + u * pipeW;
              const y = yMid - halfHeightAt(u, hWide, hNarrow);
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            for (let i = 90; i >= 0; i--) {
              const u = i / 90;
              ctx.lineTo(xL + u * pipeW, yMid + halfHeightAt(u, hWide, hNarrow));
            }
            ctx.closePath();
          };

          // --- Soft ground shadow beneath pipe ---
          ctx.save();
          const shGrad = ctx.createRadialGradient(xL + pipeW / 2, yMid + hWide + 24, 10, xL + pipeW / 2, yMid + hWide + 24, pipeW * 0.48);
          shGrad.addColorStop(0, dark ? 'rgba(0,0,0,0.42)' : 'rgba(15,23,42,0.12)');
          shGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = shGrad;
          ctx.beginPath();
          ctx.ellipse(xL + pipeW / 2, yMid + hWide + 22, pipeW * 0.48, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // --- Piezometer glass columns (drawn behind pipe lip for seamless junction) ---
          const colW = 30;
          const drawPiezometer = (px, yPipeTop, colH, label, colHex, valLabel) => {
            const tx = px - colW / 2;
            const totalH = yPipeTop - tubeTopY;
            const liqTop = yPipeTop - colH;

            // Glass backing
            const gg = ctx.createLinearGradient(tx, 0, tx + colW, 0);
            gg.addColorStop(0, dark ? 'rgba(30,41,59,0.88)' : 'rgba(255,255,255,0.95)');
            gg.addColorStop(0.5, dark ? 'rgba(15,23,42,0.72)' : 'rgba(241,245,249,0.88)');
            gg.addColorStop(1, dark ? 'rgba(30,41,59,0.88)' : 'rgba(226,232,240,0.92)');
            ctx.fillStyle = gg;
            ctx.fillRect(tx, tubeTopY, colW, totalH + 6);

            // Fluid fill inside piezometer
            const lg = ctx.createLinearGradient(tx, liqTop, tx + colW, liqTop);
            lg.addColorStop(0, colHex + 'bb');
            lg.addColorStop(0.35, colHex + 'ee');
            lg.addColorStop(0.75, colHex + 'cc');
            lg.addColorStop(1, colHex + '99');
            ctx.fillStyle = lg;
            ctx.fillRect(tx + 2, liqTop, colW - 4, colH + 8);

            // Curved liquid meniscus
            ctx.save();
            ctx.strokeStyle = dark ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.92)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(tx + 2.5, liqTop);
            ctx.quadraticCurveTo(px, liqTop + 4, tx + colW - 2.5, liqTop);
            ctx.stroke();
            ctx.restore();

            // Subtle graduation ticks
            ctx.save();
            ctx.strokeStyle = dark ? 'rgba(203,213,225,0.28)' : 'rgba(15,23,42,0.22)';
            ctx.lineWidth = 1;
            const nTicks = 8;
            for (let t = 1; t < nTicks; t++) {
              const ty = yPipeTop - (t / nTicks) * (totalH - 6);
              const tLen = t % 2 === 0 ? 7 : 4;
              ctx.beginPath();
              ctx.moveTo(tx + 2, ty);
              ctx.lineTo(tx + 2 + tLen, ty);
              ctx.stroke();
            }
            ctx.restore();

            // Glass side walls & open top rim
            ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.moveTo(tx, yPipeTop + 2);
            ctx.lineTo(tx, tubeTopY);
            ctx.moveTo(tx + colW, yPipeTop + 2);
            ctx.lineTo(tx + colW, tubeTopY);
            ctx.stroke();
            ctx.fillStyle = dark ? '#475569' : '#cbd5e1';
            rrect(ctx, tx - 3, tubeTopY - 3, colW + 6, 5, 2.5);
            ctx.fill();
            ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Top pill label
            ctx.save();
            rrect(ctx, px - 22, tubeTopY - 32, 44, 22, 11);
            ctx.fillStyle = colHex + (dark ? '33' : '1f');
            ctx.fill();
            ctx.strokeStyle = colHex;
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.fillStyle = dark ? '#f8fafc' : colHex;
            ctx.font = '800 12.5px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, px, tubeTopY - 21);
            ctx.restore();

            // Tiny static value next to meniscus
            if (valLabel) {
              ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
              ctx.font = '700 10.5px system-ui, sans-serif';
              ctx.textAlign = 'right';
              ctx.textBaseline = 'middle';
              ctx.fillText(valLabel, tx - 7, liqTop + 1);
            }
          };

          drawPiezometer(px1, yTop1, hCol1, 'p₁', '#0284c7', 'cao');
          drawPiezometer(px2, yTop2, hCol2, 'p₂', '#e11d48', dp > 800 ? 'thấp' : '');

          // --- Δp Reference dashed lines & callout badge ---
          const dpX = px2 + colW / 2 + 18;
          ctx.save();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(px1 + colW / 2, colTop1);
          ctx.lineTo(dpX + 10, colTop1);
          ctx.moveTo(px2 + colW / 2, colTop2);
          ctx.lineTo(dpX + 10, colTop2);
          ctx.stroke();
          ctx.setLineDash([]);
          if (Math.abs(colTop2 - colTop1) > 16) {
            drawVertArrow(ctx, dpX, colTop1, colTop2, '#f59e0b');
          }
          const badgeY = (colTop1 + colTop2) / 2;
          const dpText = `Δp = ${(dp / 1000).toFixed(2)} kPa`;
          ctx.font = '800 12px system-ui, sans-serif';
          const tw = ctx.measureText(dpText).width;
          rrect(ctx, dpX + 12, badgeY - 13, tw + 20, 26, 8);
          ctx.fillStyle = dark ? 'rgba(245,158,11,0.18)' : 'rgba(254,243,199,0.96)';
          ctx.fill();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = dark ? '#fde68a' : '#b45309';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(dpText, dpX + 22, badgeY + 0.5);
          ctx.restore();

          // --- Fluid body inside Venturi pipe with dynamic velocity gradient ---
          ctx.save();
          tracePipe();
          ctx.clip();

          // Horizontal speed-mapped base gradient (blue -> cyan/amber in throat -> blue)
          const speedBoost = Math.min(1, (v2 - v1) / 10);
          const fGradH = ctx.createLinearGradient(xL, 0, xR, 0);
          fGradH.addColorStop(0.0, dark ? '#0c4a6e' : '#7dd3fc');
          fGradH.addColorStop(0.30, dark ? '#0369a1' : '#38bdf8');
          fGradH.addColorStop(0.52, speedBoost > 0.35 ? (dark ? '#d97706' : '#fbbf24') : (dark ? '#0284c7' : '#0ea5e9'));
          fGradH.addColorStop(0.74, dark ? '#0369a1' : '#38bdf8');
          fGradH.addColorStop(1.0, dark ? '#0c4a6e' : '#7dd3fc');
          ctx.fillStyle = fGradH;
          ctx.fillRect(xL, yMid - hWide - 4, pipeW, hWide * 2 + 8);

          // Vertical cylindrical shading (bright center, deeper edges)
          const fGradV = ctx.createLinearGradient(0, yMid - hWide, 0, yMid + hWide);
          fGradV.addColorStop(0, dark ? 'rgba(2,6,23,0.42)' : 'rgba(15,23,42,0.12)');
          fGradV.addColorStop(0.28, 'rgba(255,255,255,0.16)');
          fGradV.addColorStop(0.52, 'rgba(255,255,255,0.06)');
          fGradV.addColorStop(1, dark ? 'rgba(2,6,23,0.52)' : 'rgba(15,23,42,0.22)');
          ctx.fillStyle = fGradV;
          ctx.fillRect(xL, yMid - hWide - 4, pipeW, hWide * 2 + 8);

          // Continuous curved streamlines with animated flowing dashes
          ctx.save();
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = dark ? 'rgba(224,242,254,0.24)' : 'rgba(255,255,255,0.52)';
          ctx.setLineDash([14, 14]);
          ctx.lineDashOffset = -(tt * (24 + v1 * 20));
          lanes.forEach(ln => {
            ctx.beginPath();
            for (let i = 0; i <= 60; i++) {
              const u = i / 60;
              const x = xL + u * pipeW;
              const y = yMid + ln * halfHeightAt(u, hWide, hNarrow) * 0.88;
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
          });
          ctx.setLineDash([]);
          ctx.restore();

          // Velocity-mapped animated flowing water streaks & realistic translucent air bubbles
          parts.forEach((p, idx) => {
            if (p.u < 0 || p.u > 1) return;
            const c = throatFactor(p.u);
            const rRatio = 1 - (1 - d2 / d1) * c;
            const stretch = 1 + Math.min(1.8, (1 / Math.max(0.28, rRatio * rRatio) - 1) * 0.35);
            const x = xL + p.u * pipeW;
            const y = yMid + p.lane * halfHeightAt(p.u, hWide, hNarrow) * 0.86;
            const len = 10 + c * 32;
            ctx.save();

            if (idx % 2 === 0) {
              // Realistic translucent air bubble that accelerates & elongates in the narrow throat
              const br = p.size * 1.95;
              const rx = br * (0.95 + c * 0.65 * Math.min(1.6, stretch));
              const ry = br * Math.max(0.68, 1 - c * 0.22);
              const bg = ctx.createRadialGradient(x - rx * 0.28, y - ry * 0.3, br * 0.1, x, y, rx);
              bg.addColorStop(0, 'rgba(255,255,255,0.88)');
              bg.addColorStop(0.55, c > 0.42 ? 'rgba(254,243,199,0.34)' : 'rgba(224,242,254,0.32)');
              bg.addColorStop(1, c > 0.42 ? 'rgba(251,191,36,0.65)' : 'rgba(186,230,253,0.72)');
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = c > 0.42 ? 'rgba(254,240,138,0.92)' : 'rgba(255,255,255,0.86)';
              ctx.lineWidth = 1.1;
              ctx.stroke();
              // Specular highlight dot
              ctx.fillStyle = 'rgba(255,255,255,0.95)';
              ctx.beginPath();
              ctx.arc(x - rx * 0.32, y - ry * 0.32, Math.max(1.0, br * 0.24), 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Fast-moving water flow streak
              ctx.strokeStyle = c > 0.42 ? '#fef08a' : (dark ? '#e0f2fe' : '#0369a1');
              ctx.lineWidth = p.size + c * 0.65;
              ctx.lineCap = 'round';
              ctx.globalAlpha = 0.58 + c * 0.36;
              ctx.beginPath();
              ctx.moveTo(x - len / 2, y);
              ctx.lineTo(x + len / 2, y);
              ctx.stroke();
            }
            ctx.restore();
          });
          ctx.globalAlpha = 1;

          // Subtle moving wave caustics along the flowing water body
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,0.20)';
          ctx.lineWidth = 2;
          for (let w = 0; w < 2; w++) {
            const laneShift = (w === 0 ? -0.38 : 0.36);
            ctx.beginPath();
            for (let i = 0; i <= 70; i++) {
              const u = i / 70;
              const x = xL + u * pipeW;
              const hh = halfHeightAt(u, hWide, hNarrow);
              const wave = Math.sin(u * 26 - tt * (6 + v1 * 1.4) + w * 2.4) * (hh * 0.06);
              const y = yMid + laneShift * hh + wave;
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          ctx.restore();

          // Centerline dashed axis
          ctx.strokeStyle = dark ? 'rgba(248,250,252,0.22)' : 'rgba(15,23,42,0.18)';
          ctx.lineWidth = 1;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(xL, yMid);
          ctx.lineTo(xR, yMid);
          ctx.stroke();
          ctx.setLineDash([]);

          // Section indicator dashed vertical lines inside pipe
          [[px1, hh1, '#0284c7'], [px2, hh2, '#e11d48']].forEach(([sx, sh, scol]) => {
            ctx.strokeStyle = scol;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(sx, yMid - sh + 2);
            ctx.lineTo(sx, yMid + sh - 2);
            ctx.stroke();
            ctx.setLineDash([]);
          });

          // Top specular glass highlight
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= 80; i++) {
            const u = i / 80;
            const x = xL + u * pipeW;
            const y = yMid - halfHeightAt(u, hWide, hNarrow) + 5;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();

          // --- Pipe crisp glass wall outline ---
          tracePipe();
          ctx.strokeStyle = dark ? '#cbd5e1' : '#1e293b';
          ctx.lineWidth = 2.8;
          ctx.stroke();

          // --- Metallic Inlet & Outlet Flanges ---
          [xL, xR].forEach(fx => {
            const fgGrad = ctx.createLinearGradient(0, yMid - hWide - 10, 0, yMid + hWide + 10);
            fgGrad.addColorStop(0, dark ? '#475569' : '#cbd5e1');
            fgGrad.addColorStop(0.5, dark ? '#94a3b8' : '#e2e8f0');
            fgGrad.addColorStop(1, dark ? '#334155' : '#94a3b8');
            ctx.fillStyle = fgGrad;
            rrect(ctx, fx - 7, yMid - hWide - 9, 14, (hWide + 9) * 2, 4);
            ctx.fill();
            ctx.strokeStyle = dark ? '#cbd5e1' : '#334155';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          });

          // --- Compact Section Callout Cards underneath ---
          const cardY = yMid + hWide + 26;
          const cardW = Math.min(182, pipeW * 0.34);
          const cardH = 54;
          const drawSecCard = (cx, accent, vTxt, dTxt, aCm2) => {
            ctx.save();
            // Connector line to pipe
            ctx.strokeStyle = accent + '88';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx, yMid + (cx === px1 ? hh1 : hh2) + 2);
            ctx.lineTo(cx, cardY - 2);
            ctx.stroke();

            rrect(ctx, cx - cardW / 2, cardY, cardW, cardH, 10);
            ctx.fillStyle = dark ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.92)';
            ctx.fill();
            ctx.strokeStyle = accent + '99';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = accent;
            ctx.font = '800 13px system-ui, sans-serif';
            ctx.fillText(vTxt, cx, cardY + 19);
            ctx.fillStyle = mut;
            ctx.font = '600 11px system-ui, sans-serif';
            ctx.fillText(`${dTxt}  ·  A = ${aCm2.toFixed(1)} cm²`, cx, cardY + 38);
            ctx.restore();
          };
          drawSecCard(px1, '#0284c7', `v₁ = ${v1.toFixed(2)} m/s`, `d₁ = ${d1} cm`, A1 * 1e4);
          drawSecCard(px2, '#e11d48', `v₂ = ${v2.toFixed(2)} m/s`, `d₂ = ${d2.toFixed(1)} cm`, A2 * 1e4);

          // --- Bernoulli Energy Balance Mini-Bar (right side) ---
          const ebW = Math.min(200, pipeW * 0.30);
          const ebX = xR - ebW;
          const ebY = cardY;
          if (ebX > px2 + cardW / 2 + 12) {
            ctx.save();
            rrect(ctx, ebX, ebY, ebW, cardH, 10);
            ctx.fillStyle = dark ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.92)';
            ctx.fill();
            ctx.strokeStyle = dark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.10)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.fillStyle = fg;
            ctx.font = '700 10.5px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('p + ½ρv² = hằng số', ebX + 12, ebY + 13);

            const totalE = Math.max(dyn2 * 1.18, 1200);
            const barW = ebW - 44;
            const drawBar = (yRow, stepNum, dyn, colStatic) => {
              const pPart = Math.max(0, totalE - dyn) / totalE;
              const kPart = Math.min(1, dyn / totalE);
              if (window.DrawKit && typeof window.DrawKit.stepBadge === 'function') {
                window.DrawKit.stepBadge(ctx, ebX + 18, yRow + 4.5, stepNum, colStatic, '#ffffff', 6.5);
              } else {
                ctx.fillStyle = colStatic;
                ctx.beginPath();
                ctx.arc(ebX + 18, yRow + 4.5, 6.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = '700 9px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(String(stepNum), ebX + 18, yRow + 5);
              }
              // Static pressure segment
              ctx.fillStyle = colStatic;
              ctx.fillRect(ebX + 30, yRow, Math.max(2, barW * pPart), 9);
              // Kinetic ½ρv² segment
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(ebX + 30 + barW * pPart, yRow, Math.max(2, barW * kPart), 9);
            };
            drawBar(ebY + 23, 1, dyn1, '#0284c7');
            drawBar(ebY + 37, 2, dyn2, '#e11d48');
            ctx.restore();
          }

          api.setReadout('v1', `${v1.toFixed(2)} m/s`, '#0284c7');
          api.setReadout('v2', `${v2.toFixed(2)} m/s`, '#d97706');
          api.setReadout('dp', `${(dp / 1000).toFixed(2)} kPa`, '#e11d48');
          api.setStatus(__t('s.eef3c614', v1.toFixed(2), v2.toFixed(2), (dp / 1000).toFixed(2)));
        }
      };
    }
  },

  // ------------------------------------------------------------------
  // 78. Định luật II Kepler (Quét diện tích bằng nhau) — ĐÃ SỬA CHÍNH XÁC
  // ------------------------------------------------------------------
  {
    id: 'kepler', grade: 'DH', topic: __t('s.c9e499a7'),
    title: __t('s.2370243a'),
    hint: __t('s.4e76f054'),
    formulas: ['dS/dt = L/(2m) = const', 'T²/a³ = 4π²/(GM)', 'r(θ) = a(1 − e²)/(1 + e·cosθ)'],
    guide: __t('s.af677f9d'),
    create(api) {
      let e = 0.52;
      let speed = 1.0;
      let theta = 0.0;
      let starTime = 0.0;
      let trail = [];

      // Deterministic starfield with varied tints & twinkle phase
      const STARS = Array.from({ length: 78 }, (_, i) => ({
        x: ((i * 197.31 + 0.13) % 1),
        y: ((i * 311.73 + 0.29) % 1),
        r: (i % 5 === 0) ? 1.75 : (i % 3 === 0 ? 1.25 : 0.85),
        ph: i * 1.37,
        tint: i % 7 === 0 ? '#bae6fd' : (i % 11 === 0 ? '#fef3c7' : '#e2e8f0')
      }));

      api.addSlider({ label: __t('s.e9e6c443'), min: 0.0, max: 0.72, step: 0.02, value: e, decimals: 2, onChange: v => { e = v; trail = []; } });
      api.addSlider({ label: __t('s.fba411b2'), min: 0.3, max: 2.2, step: 0.1, value: speed, unit: '×', decimals: 1, onChange: v => { speed = v; } });
      api.addReadout('r', __t('s.88c039ac'), '1.00 a');
      api.addReadout('v', __t('s.0e4ca1f9'), '1.00 v₀');
      api.addReadout('ratio', __t('s.dabd787d'), '3.17×');
      api.addReadout('ds', __t('s.0dcfdfe4'), 'const');

      // Integrate forward (+1) or backward (-1) in angle until exact target area is swept
      function integrateAngle(t0, targetArea, dir = 1) {
        const dth = 0.004 * dir;
        let th = t0, area = 0;
        const p = 1 - e * e;
        let steps = 0;
        while (area < targetArea && steps < 900) {
          const r = p / (1 + e * Math.cos(th));
          area += 0.5 * r * r * Math.abs(dth);
          th += dth;
          steps++;
        }
        return { th, area };
      }

      function omegaAt(th) {
        const p = 1 - e * e;
        const r = p / (1 + e * Math.cos(th));
        const h = Math.sqrt(Math.max(0.05, p));
        return 0.72 * speed * h / (r * r);
      }

      function drawVecLabel(ctx, text, x, y, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = 'italic 700 12.5px "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
        const axY = y - 8.5;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - 5, axY);
        ctx.lineTo(x + 5, axY);
        ctx.lineTo(x + 2.5, axY - 2.2);
        ctx.moveTo(x + 5, axY);
        ctx.lineTo(x + 2.5, axY + 2.2);
        ctx.stroke();
        ctx.restore();
      }

      return {
        reset() { theta = 0; trail = []; starTime = 0; },
        update(dt) {
          const sdt = Math.min(dt, 0.04);
          starTime += sdt;
          // Sub-stepped RK4 integration for perfectly smooth constant-angular-momentum motion
          const SUB = 8;
          const hStep = sdt / SUB;
          for (let i = 0; i < SUB; i++) {
            const k1 = omegaAt(theta);
            const k2 = omegaAt(theta + 0.5 * hStep * k1);
            const k3 = omegaAt(theta + 0.5 * hStep * k2);
            const k4 = omegaAt(theta + hStep * k3);
            theta = (theta + (hStep / 6) * (k1 + 2 * k2 + 2 * k3 + k4)) % (Math.PI * 2);
            if (theta < 0) theta += Math.PI * 2;
          }

          const p = 1 - e * e;
          const rNow = p / (1 + e * Math.cos(theta));
          trail.push({ th: theta, r: rNow });
          if (trail.length > 160) trail.shift();
        },
        draw(ctx, W, H) {
          // Deep space radial backdrop
          const bgGrad = ctx.createRadialGradient(W * 0.54, H * 0.52, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
          bgGrad.addColorStop(0, '#0f1c38');
          bgGrad.addColorStop(0.55, '#070e20');
          bgGrad.addColorStop(1, '#030612');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          // Subtle twinkling starfield
          for (let i = 0; i < STARS.length; i++) {
            const st = STARS[i];
            const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(starTime * 1.4 + st.ph));
            ctx.save();
            ctx.globalAlpha = tw;
            ctx.fillStyle = st.tint;
            ctx.beginPath();
            ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          const a = Math.min(W * 0.34, H * 0.37);
          const p = 1 - e * e;
          const b = a * Math.sqrt(p);
          const c = a * e;
          const cx = W * 0.5, cy = H * 0.52;
          const sunX = cx + c, sunY = cy;
          const f2X = cx - c, f2Y = cy;

          const targetArea = 0.14;
          const halfPeri = integrateAngle(0, targetArea / 2, 1).th;
          const halfAph = integrateAngle(Math.PI, targetArea / 2, 1).th - Math.PI;

          function drawWedge(t0, t1, fillInner, fillOuter, stroke, lbl) {
            const steps = 48;
            ctx.save();
            ctx.beginPath(); ctx.moveTo(sunX, sunY);
            for (let i = 0; i <= steps; i++) {
              const ang = t0 + (t1 - t0) * (i / steps);
              const r = a * p / (1 + e * Math.cos(ang));
              ctx.lineTo(sunX + r * Math.cos(ang), sunY - r * Math.sin(ang));
            }
            ctx.closePath();
            const wg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, a * (1 + e));
            wg.addColorStop(0, fillInner);
            wg.addColorStop(1, fillOuter);
            ctx.fillStyle = wg;
            ctx.fill();
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.6;
            ctx.stroke();

            if (lbl) {
              const mAng = (t0 + t1) / 2;
              const mr = a * p / (1 + e * Math.cos(mAng)) * 0.62;
              ctx.fillStyle = '#f8fafc';
              ctx.font = '700 11.5px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(lbl, sunX + mr * Math.cos(mAng), sunY - mr * Math.sin(mAng));
            }
            ctx.restore();
          }

          // Equal-area reference wedges ΔS₁ (perihelion) and ΔS₂ (aphelion)
          drawWedge(-halfPeri, halfPeri, 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.34)', '#34d399', 'ΔS₁');
          drawWedge(Math.PI - halfAph, Math.PI + halfAph, 'rgba(56,189,248,0.12)', 'rgba(56,189,248,0.30)', '#38bdf8', 'ΔS₂');

          // Continuous sliding equal-area trailing fan behind planet (ΔS quét = ΔS₁ = ΔS₂)
          const liveStart = integrateAngle(theta, targetArea, -1).th;
          const liveSteps = 36;
          ctx.save();
          for (let s = 0; s < liveSteps; s++) {
            const f0 = s / liveSteps;
            const f1 = (s + 1) / liveSteps;
            const ang0 = liveStart + (theta - liveStart) * f0;
            const ang1 = liveStart + (theta - liveStart) * f1;
            const r0 = a * p / (1 + e * Math.cos(ang0));
            const r1 = a * p / (1 + e * Math.cos(ang1));
            ctx.beginPath();
            ctx.moveTo(sunX, sunY);
            ctx.lineTo(sunX + r0 * Math.cos(ang0), sunY - r0 * Math.sin(ang0));
            ctx.lineTo(sunX + r1 * Math.cos(ang1), sunY - r1 * Math.sin(ang1));
            ctx.closePath();
            ctx.fillStyle = `rgba(250,204,21,${(0.08 + 0.22 * Math.pow(f1, 1.2)).toFixed(3)})`;
            ctx.fill();
          }

          // Crisp 2 boundary rays + outer arc for easy comparison with ΔS₁ and ΔS₂
          const rLiveStart = a * p / (1 + e * Math.cos(liveStart));
          const rLiveEnd = a * p / (1 + e * Math.cos(theta));
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          ctx.lineTo(sunX + rLiveStart * Math.cos(liveStart), sunY - rLiveStart * Math.sin(liveStart));
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          ctx.lineTo(sunX + rLiveEnd * Math.cos(theta), sunY - rLiveEnd * Math.sin(theta));
          ctx.stroke();

          ctx.beginPath();
          for (let s = 0; s <= liveSteps; s++) {
            const ang = liveStart + (theta - liveStart) * (s / liveSteps);
            const rr = a * p / (1 + e * Math.cos(ang));
            const wx = sunX + rr * Math.cos(ang), wy = sunY - rr * Math.sin(ang);
            if (s === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
          }
          ctx.strokeStyle = 'rgba(250,204,21,0.9)';
          ctx.lineWidth = 1.9;
          ctx.stroke();

          // Label ΔS quét centered inside the trailing fan
          const midLive = (liveStart + theta) / 2;
          const mrLive = (a * p / (1 + e * Math.cos(midLive))) * 0.62;
          ctx.fillStyle = '#fef08a';
          ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(__t('s.ps_kepler_ds_swept'), sunX + mrLive * Math.cos(midLive), sunY - mrLive * Math.sin(midLive));
          ctx.restore();

          // Faint major axis line
          ctx.save();
          ctx.strokeStyle = 'rgba(148,163,184,0.18)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.moveTo(cx - a - 12, cy);
          ctx.lineTo(cx + a + 12, cy);
          ctx.stroke();
          ctx.restore();

          // Elliptical orbit
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(148,163,184,0.52)';
          ctx.lineWidth = 1.7;
          ctx.setLineDash([6, 5]);
          ctx.stroke();
          ctx.restore();

          // Focus F₂ marker & clean non-overlapping labels
          ctx.fillStyle = 'rgba(203,213,225,0.75)';
          ctx.beginPath(); ctx.arc(f2X, f2Y, 3.2, 0, Math.PI * 2); ctx.fill();
          const f2WedgeHalfY = e > 0.05 ? Math.max(18, (a * p / (1 + e * Math.cos(Math.PI + halfAph))) * Math.sin(halfAph) + 12) : 16;
          ctx.font = '600 10.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText('F₂', f2X, f2Y + f2WedgeHalfY);
          ctx.fillStyle = '#6ee7b7';
          ctx.fillText(__t('s.12eb9e21'), cx + a + 6, cy + 20);
          ctx.fillStyle = '#7dd3fc';
          ctx.fillText(__t('s.edfecdab'), cx - a - 6, cy + 20);

          // Continuous glowing orbital trail (skip huge jumps on wrap)
          if (trail.length > 2) {
            ctx.save();
            ctx.lineCap = 'round';
            for (let i = 1; i < trail.length; i++) {
              const p0 = trail[i - 1], p1 = trail[i];
              const dA = Math.abs(p1.th - p0.th);
              if (dA > 0.6 && dA < Math.PI * 2 - 0.6) continue;
              const frac = i / trail.length;
              ctx.strokeStyle = `rgba(56,189,248,${(frac * 0.85).toFixed(3)})`;
              ctx.lineWidth = 1.0 + frac * 3.0;
              ctx.beginPath();
              ctx.moveTo(sunX + a * p0.r * Math.cos(p0.th), sunY - a * p0.r * Math.sin(p0.th));
              ctx.lineTo(sunX + a * p1.r * Math.cos(p1.th), sunY - a * p1.r * Math.sin(p1.th));
              ctx.stroke();
            }
            ctx.restore();
          }

          // Sun (F₁) with soft pulsing corona
          const pulse = 1 + 0.045 * Math.sin(starTime * 2.2);
          const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 48 * pulse);
          sg.addColorStop(0, '#fef9c3');
          sg.addColorStop(0.28, '#fbbf24');
          sg.addColorStop(0.58, 'rgba(245,158,11,0.32)');
          sg.addColorStop(1, 'rgba(245,158,11,0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.arc(sunX, sunY, 48 * pulse, 0, Math.PI * 2); ctx.fill();
          const sunCore = ctx.createRadialGradient(sunX - 4, sunY - 4, 2, sunX, sunY, 15);
          sunCore.addColorStop(0, '#ffffff');
          sunCore.addColorStop(0.45, '#fde047');
          sunCore.addColorStop(1, '#f59e0b');
          ctx.fillStyle = sunCore;
          ctx.beginPath(); ctx.arc(sunX, sunY, 15, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde68a';
          ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(__t('s.35e1a939'), sunX, sunY + 30);

          // Planet position & radius vector
          const rNorm = p / (1 + e * Math.cos(theta));
          const px = sunX + a * rNorm * Math.cos(theta);
          const py = sunY - a * rNorm * Math.sin(theta);

          ctx.strokeStyle = 'rgba(250,204,21,0.82)';
          ctx.lineWidth = 1.9;
          ctx.beginPath(); ctx.moveTo(sunX, sunY); ctx.lineTo(px, py); ctx.stroke();

          // Velocity vector tangent to ellipse (with clean drawn arrow above italic v)
          const vNorm = Math.sqrt(Math.max(0.05, 2 / rNorm - 1));
          const drdth = p * e * Math.sin(theta) / Math.pow(1 + e * Math.cos(theta), 2);
          let vx = (drdth * Math.cos(theta) - rNorm * Math.sin(theta));
          let vy = -(drdth * Math.sin(theta) + rNorm * Math.cos(theta));
          const vLen = Math.hypot(vx, vy) || 1;
          const drawLen = 24 + vNorm * 28;
          vx = (vx / vLen) * drawLen;
          vy = (vy / vLen) * drawLen;
          const ax = px + vx, ay = py + vy;
          const vAng = Math.atan2(vy, vx);
          ctx.save();
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ax, ay); ctx.stroke();
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - 9.5 * Math.cos(vAng - 0.42), ay - 9.5 * Math.sin(vAng - 0.42));
          ctx.lineTo(ax - 9.5 * Math.cos(vAng + 0.42), ay - 9.5 * Math.sin(vAng + 0.42));
          ctx.closePath(); ctx.fill();
          ctx.restore();
          drawVecLabel(ctx, 'v', ax + 14 * Math.cos(vAng), ay + 14 * Math.sin(vAng), '#6ee7b7');

          // Planet with atmosphere glow + Sun-lit shading
          const toSunAng = Math.atan2(sunY - py, sunX - px);
          const atm = ctx.createRadialGradient(px, py, 6, px, py, 19);
          atm.addColorStop(0, 'rgba(56,189,248,0.45)');
          atm.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = atm;
          ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2); ctx.fill();

          const pg = ctx.createRadialGradient(
            px + Math.cos(toSunAng) * 4, py + Math.sin(toSunAng) * 4, 1.5,
            px, py, 10.5
          );
          pg.addColorStop(0, '#e0f2fe');
          pg.addColorStop(0.45, '#38bdf8');
          pg.addColorStop(1, '#0369a1');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(224,242,254,0.65)';
          ctx.lineWidth = 1.1;
          ctx.stroke();

          // Top status header inside canvas
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '700 12.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(__t('s.ps_kepler_header', targetArea.toFixed(2), e.toFixed(2)), 18, 28);

          const vRatio = (1 + e) / Math.max(0.01, 1 - e);
          api.setReadout('r', `${rNorm.toFixed(2)} a`, '#38bdf8');
          api.setReadout('v', `${vNorm.toFixed(2)} v₀`, '#10b981');
          api.setReadout('ratio', `${vRatio.toFixed(2)}×`, '#f59e0b');
          api.setReadout('ds', `${(0.5 * Math.sqrt(p)).toFixed(3)} a²ω`, '#a78bfa');
          api.setStatus(__t('s.d2042f82', vRatio.toFixed(2), targetArea.toFixed(2)));
        }
      };
    }
  },

  // ------------------------------------------------------------------
  // 79. Nhiễu xạ qua 1 khe hẹp (Fraunhofer)
  // ------------------------------------------------------------------
  {
    id: 'diffraction', grade: 'DH', topic: __t('s.fb795f25'),
    title: __t('s.0054c761'),
    hint: __t('s.00308d36'),
    formulas: ['I(θ) = I₀·(sinβ/β)²', 'β = πa·sinθ/λ', 'a·sinθ = kλ'],
    guide: __t('s.13b277c1'),
    create(api) {
      let lam = 550, slitA = 0.25, distD = 1.6;
      api.addSlider({ label: __t('s.5245d092'), min: 400, max: 700, step: 5, value: lam, unit: 'nm', decimals: 0, onChange: v => { lam = v; } });
      api.addSlider({ label: __t('s.6ea937b1'), min: 0.1, max: 0.8, step: 0.02, value: slitA, unit: 'mm', decimals: 2, onChange: v => { slitA = v; } });
      api.addSlider({ label: __t('s.da87165e'), min: 0.8, max: 3.0, step: 0.1, value: distD, unit: 'm', decimals: 1, onChange: v => { distD = v; } });
      api.addReadout('dx0', __t('s.c8b3f459'), '0 mm');
      api.addReadout('lam', __t('s.5245d092'), '550 nm');
      api.addReadout('th1', __t('s.31e7be2e'), '0 mrad');

      function wlToHex(nm) {
        if (nm < 440) return '#7c3aed';
        if (nm < 490) return '#2563eb';
        if (nm < 515) return '#06b6d4';
        if (nm < 565) return '#22c55e';
        if (nm < 595) return '#eab308';
        if (nm < 625) return '#f97316';
        return '#ef4444';
      }

      return {
        reset() {},
        step() {},
        draw(ctx, W, H) {
          const dark = document.body.classList.contains('dark');
          ctx.fillStyle = dark ? '#0b1220' : '#f8fafc';
          ctx.fillRect(0, 0, W, H);
          const col = wlToHex(lam);

          const sx = W * 0.08, sw = W * 0.84;
          const bandY = H * 0.14, bandH = H * 0.20;
          ctx.fillStyle = '#020617';
          ctx.fillRect(sx, bandY, sw, bandH);

          const xRangeMm = 22;
          for (let px = 0; px < sw; px += 2) {
            const xmm = ((px / sw) * 2 - 1) * xRangeMm;
            const sinT = (xmm * 1e-3) / distD;
            const beta = Math.PI * (slitA * 1e-3) * sinT / (lam * 1e-9);
            const inten = Math.abs(beta) < 1e-4 ? 1 : Math.pow(Math.sin(beta) / beta, 2);
            ctx.fillStyle = col;
            ctx.globalAlpha = Math.max(0, Math.min(1, Math.pow(inten, 0.55)));
            ctx.fillRect(sx + px, bandY + 2, 2.2, bandH - 4);
          }
          ctx.globalAlpha = 1;
          ctx.strokeStyle = dark ? '#64748b' : '#334155'; ctx.lineWidth = 2;
          ctx.strokeRect(sx, bandY, sw, bandH);

          ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
          ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'left';
          ctx.fillText(__t('s.6faea741'), sx, bandY - 8);

          const gy0 = H * 0.84, gh = H * 0.36;
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, gy0); ctx.lineTo(sx + sw, gy0);
          ctx.moveTo(sx + sw / 2, gy0); ctx.lineTo(sx + sw / 2, gy0 - gh);
          ctx.stroke();

          ctx.beginPath();
          for (let px = 0; px <= sw; px += 2) {
            const xmm = ((px / sw) * 2 - 1) * xRangeMm;
            const sinT = (xmm * 1e-3) / distD;
            const beta = Math.PI * (slitA * 1e-3) * sinT / (lam * 1e-9);
            const inten = Math.abs(beta) < 1e-4 ? 1 : Math.pow(Math.sin(beta) / beta, 2);
            const x = sx + px, y = gy0 - inten * gh * 0.92;
            if (px === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke();

          ctx.fillStyle = dark ? '#94a3b8' : '#475569';
          ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'center';
          [-20, -10, 0, 10, 20].forEach(mm => {
            ctx.fillText(`${mm} mm`, sx + ((mm / xRangeMm) * 0.5 + 0.5) * sw, gy0 + 18);
          });

          const dx0Mm = 2 * (lam * 1e-9) * distD / (slitA * 1e-3) * 1e3;
          const th1Mrad = (lam * 1e-9) / (slitA * 1e-3) * 1e3;
          api.setReadout('dx0', `${dx0Mm.toFixed(2)} mm`, '#10b981');
          api.setReadout('lam', `${lam} nm`, col);
          api.setReadout('th1', `${th1Mrad.toFixed(2)} mrad`, '#f59e0b');
          api.setStatus(__t('s.e3dbc389', dx0Mm.toFixed(2)));
        }
      };
    }
  },

  // ------------------------------------------------------------------
  // 84. Phân cực ánh sáng & Định luật Malus (2.5D Optical Bench)
  // ------------------------------------------------------------------
  {
    id: 'polarization', grade: 'DH', topic: __t('s.fb795f25'),
    title: __t('s.cdc75553'),
    hint: __t('s.8bbbd1b7'),
    formulas: ['I = I₀·cos²θ', __t('s.96c4c147')],
    guide: __t('s.ff864052'),
    create(api) {
      let thetaDeg = 35, tt = 0;
      let autoRotate = false;
      let useP3 = false;
      let showVectors = true;

      const sTheta = api.addSlider({
        label: __t('s.b43b77ad'), min: 0, max: 180, step: 1, value: thetaDeg, unit: '°', decimals: 0,
        onChange: v => { thetaDeg = v; }
      });
      api.addToggle({ label: 'Tự động quay kính P₂', checked: false, onChange: v => { autoRotate = v; } });
      api.addToggle({ label: 'Thêm kính P₃ xen giữa (45°)', checked: false, onChange: v => { useP3 = v; } });
      api.addToggle({ label: 'Hiện vectơ điện trường E', checked: true, onChange: v => { showVectors = v; } });
      api.addButtons([
        { label: '0° (100%)', onClick: () => { thetaDeg = 0; sTheta.set(0); autoRotate = false; } },
        { label: '45° (50%)', onClick: () => { thetaDeg = 45; sTheta.set(45); autoRotate = false; } },
        { label: '60° (25%)', onClick: () => { thetaDeg = 60; sTheta.set(60); autoRotate = false; } },
        { label: '90° (Tắt)', onClick: () => { thetaDeg = 90; sTheta.set(90); autoRotate = false; } },
        { label: '180° (100%)', onClick: () => { thetaDeg = 180; sTheta.set(180); autoRotate = false; } }
      ]);
      api.addReadout('i', __t('s.70286370'), '67.1%');
      api.addReadout('th', __t('s.dcf72473'), '35°');
      api.addReadout('st', __t('s.e03c1401'), __t('s.92d270bc'));

      function calcRatio(deg) {
        const th = deg * Math.PI / 180;
        if (useP3) {
          const p3 = 45 * Math.PI / 180;
          return Math.pow(Math.cos(p3), 2) * Math.pow(Math.cos(th - p3), 2);
        }
        return Math.pow(Math.cos(th), 2);
      }

      function calcAmp(deg) {
        const th = deg * Math.PI / 180;
        if (useP3) {
          const p3 = 45 * Math.PI / 180;
          return Math.cos(p3) * Math.cos(th - p3);
        }
        return Math.cos(th);
      }

      // Unified 2.5D oblique projection:
      // +x = propagation (right), +y = vertical (up), +z = depth (toward viewer-right)
      const Z_X = 0.56;
      const Z_Y = 0.24;
      const Y_SCALE = 0.92;
      function makeProj(ox, oy) {
        return (x, y, z) => [ox + x + z * Z_X, oy - y * Y_SCALE + z * Z_Y];
      }

      function traceDiscPath(ctx, proj, xPos, r, steps = 48) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const [px, py] = proj(xPos, r * Math.cos(a), r * Math.sin(a));
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }

      // Draw a 2.5D extruded circular polarizer disc with exact perspective grid & axis
      function drawPolarizer25D(ctx, proj, xPos, ang, label, accent, light, railY, showRefArc = false) {
        const R = 50;
        const thick = 7;
        const halfT = thick * 0.5;
        const [cx, cy] = proj(xPos, 0, 0);
        const [botX, botY] = proj(xPos, -R, 0);

        // Stand post down to 2.5D rail
        ctx.save();
        ctx.fillStyle = light ? '#64748b' : '#475569';
        ctx.fillRect(botX - 3.5, botY - 2, 7, Math.max(8, railY - botY + 2));
        // 3D base block on rail
        ctx.fillStyle = light ? '#334155' : '#1e293b';
        drawRoundRect(ctx, botX - 15, railY - 4, 30, 9, 3);
        ctx.fill();
        ctx.fillStyle = light ? '#475569' : '#334155';
        drawRoundRect(ctx, botX - 15, railY - 6, 30, 4, 2);
        ctx.fill();
        ctx.restore();

        // Subtle shadow directly on the bench rail
        ctx.save();
        ctx.fillStyle = light ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.ellipse(botX, railY + 7, 19, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 1) Extruded rim thickness (side wall connecting xPos - halfT and xPos + halfT)
        ctx.save();
        const segs = 40;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const [x0L, y0L] = proj(xPos - halfT, R * Math.cos(a0), R * Math.sin(a0));
          const [x1L, y1L] = proj(xPos - halfT, R * Math.cos(a1), R * Math.sin(a1));
          const [x1R, y1R] = proj(xPos + halfT, R * Math.cos(a1), R * Math.sin(a1));
          const [x0R, y0R] = proj(xPos + halfT, R * Math.cos(a0), R * Math.sin(a0));
          const shade = 0.55 + 0.45 * Math.cos(a0 - 0.8);
          ctx.fillStyle = shade > 0.72 ? accent : (light ? '#475569' : '#1e293b');
          ctx.globalAlpha = shade > 0.72 ? 0.55 : 0.45;
          ctx.beginPath();
          ctx.moveTo(x0L, y0L);
          ctx.lineTo(x1L, y1L);
          ctx.lineTo(x1R, y1R);
          ctx.lineTo(x0R, y0R);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 2) Translucent glass face at xPos
        ctx.save();
        traceDiscPath(ctx, proj, xPos, R);
        const glassG = ctx.createLinearGradient(cx - 32, cy - 48, cx + 32, cy + 48);
        glassG.addColorStop(0, accent + '30');
        glassG.addColorStop(0.5, accent + '1c');
        glassG.addColorStop(1, accent + '38');
        ctx.fillStyle = glassG;
        ctx.fill();

        // 3) True 2.5D parallel polarizing transmission grid clipped to the disc
        ctx.save();
        traceDiscPath(ctx, proj, xPos, R - 2);
        ctx.clip();
        const uy = Math.cos(ang), uz = Math.sin(ang);
        const ny = -uz, nz = uy;
        ctx.strokeStyle = accent + '5c';
        ctx.lineWidth = 1.05;
        for (let k = -R; k <= R; k += 8) {
          const [px1, py1] = proj(xPos, ny * k - uy * R * 1.2, nz * k - uz * R * 1.2);
          const [px2, py2] = proj(xPos, ny * k + uy * R * 1.2, nz * k + uz * R * 1.2);
          ctx.beginPath();
          ctx.moveTo(px1, py1);
          ctx.lineTo(px2, py2);
          ctx.stroke();
        }

        // Subtle dashed 0° vertical reference & angle sector arc on P₂
        if (showRefArc) {
          const [ry0, ryy0] = proj(xPos, R * 0.88, 0);
          const [ry1, ryy1] = proj(xPos, -R * 0.88, 0);
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.32)' : 'rgba(226,232,240,0.35)';
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(ry0, ryy0); ctx.lineTo(ry1, ryy1); ctx.stroke();
          ctx.setLineDash([]);

          // Angle sector from 0° to ang
          const arcR = R * 0.44;
          const arcSteps = Math.max(8, Math.round(Math.abs(ang) * 18 / Math.PI));
          ctx.fillStyle = accent + '2e';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          for (let i = 0; i <= arcSteps; i++) {
            const a = (i / arcSteps) * ang;
            const [ax, ay] = proj(xPos, arcR * Math.cos(a), arcR * Math.sin(a));
            ctx.lineTo(ax, ay);
          }
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i <= arcSteps; i++) {
            const a = (i / arcSteps) * ang;
            const [ax, ay] = proj(xPos, arcR * Math.cos(a), arcR * Math.sin(a));
            if (i === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
          }
          ctx.stroke();
        }
        ctx.restore();

        // 4) Glossy frame rim around the front face
        traceDiscPath(ctx, proj, xPos, R);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Specular highlight arc on upper-left rim
        ctx.strokeStyle = 'rgba(255,255,255,0.48)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const a = -0.9 + (i / 10) * 1.1;
          const [hx, hy] = proj(xPos, (R - 2.5) * Math.cos(a), (R - 2.5) * Math.sin(a));
          if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.stroke();

        // 5) Bold double-arrow transmission axis (exact 2.5D projection!)
        const axR = R * 0.80;
        const [p1x, p1y] = proj(xPos, -uy * axR, -uz * axR);
        const [p2x, p2y] = proj(xPos,  uy * axR,  uz * axR);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p2x, p2y);
        ctx.stroke();
        const aDir = Math.atan2(p2y - p1y, p2x - p1x);
        for (const [ex, ey, dA] of [[p2x, p2y, aDir], [p1x, p1y, aDir + Math.PI]]) {
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex - 7.5 * Math.cos(dA - 0.5), ey - 7.5 * Math.sin(dA - 0.5));
          ctx.lineTo(ex - 7.5 * Math.cos(dA + 0.5), ey - 7.5 * Math.sin(dA + 0.5));
          ctx.closePath();
          ctx.fill();
        }

        // Crisp label pill below optical rail
        ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
        const tw = ctx.measureText(label).width + 14;
        const ly = railY + 21;
        ctx.fillStyle = light ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.92)';
        drawRoundRect(ctx, botX - tw / 2, ly - 10, tw, 20, 6);
        ctx.fill();
        ctx.strokeStyle = accent + '70';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, botX, ly + 0.5);
        ctx.restore();
      }

      // Draw a 2.5D linearly polarized transverse wave along x ∈ [xStart, xEnd]
      function drawPolWave25D(ctx, proj, xStart, xEnd, ampPx, planeAng, phaseOffset, color, alpha, showVec) {
        if (xEnd <= xStart + 2 || ampPx < 0.8) return;
        const k = 0.072;
        const uy = Math.cos(planeAng), uz = Math.sin(planeAng);
        ctx.save();
        ctx.globalAlpha = alpha;

        // Soft shaded fill ribbon between wave and propagation axis
        ctx.fillStyle = color + '22';
        ctx.beginPath();
        const [sx0, sy0] = proj(xStart, 0, 0);
        ctx.moveTo(sx0, sy0);
        for (let x = xStart; x <= xEnd; x += 3) {
          const val = Math.sin((x - phaseOffset) * k - tt * 6.2) * ampPx;
          const [wx, wy] = proj(x, val * uy, val * uz);
          ctx.lineTo(wx, wy);
        }
        const [ex0, ey0] = proj(xEnd, 0, 0);
        ctx.lineTo(ex0, ey0);
        ctx.closePath();
        ctx.fill();

        // Electric field vector arrows inside wave
        if (showVec && ampPx > 4) {
          ctx.strokeStyle = color + 'aa';
          ctx.lineWidth = 1.25;
          for (let x = xStart + 10; x < xEnd - 6; x += 14) {
            const val = Math.sin((x - phaseOffset) * k - tt * 6.2) * ampPx;
            if (Math.abs(val) < 5) continue;
            const [bx, by] = proj(x, 0, 0);
            const [tx, ty] = proj(x, val * uy, val * uz);
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(tx, ty);
            ctx.stroke();
          }
        }

        // Bold crisp wave crest curve
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let x = xStart; x <= xEnd; x += 2.5) {
          const val = Math.sin((x - phaseOffset) * k - tt * 6.2) * ampPx;
          const [wx, wy] = proj(x, val * uy, val * uz);
          if (x === xStart) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw a subtle 2.5D translucent disc back-half so waves appear to enter through the plane cleanly
      function drawDiscBackHalf(ctx, proj, xPos, accent, light) {
        const R = 50;
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const a = Math.PI + (i / 24) * Math.PI; // back half (z <= 0)
          const [px, py] = proj(xPos, R * Math.cos(a), R * Math.sin(a));
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = light ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.32)';
        ctx.fill();
        ctx.strokeStyle = accent + '88';
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.restore();
      }

      // Draw a 2.5D tilted detector screen with glowing elliptical spot
      function drawScreen25D(ctx, proj, xPos, ratio, light, railY, col) {
        const hy = 46, hz = 42, thick = 8;
        const [bx, by] = proj(xPos, -hy, 0);
        // Stand post
        ctx.save();
        ctx.fillStyle = light ? '#64748b' : '#475569';
        ctx.fillRect(bx - 3.5, by - 2, 7, Math.max(8, railY - by + 2));
        ctx.fillStyle = light ? '#334155' : '#1e293b';
        drawRoundRect(ctx, bx - 14, railY - 4, 28, 8, 3);
        ctx.fill();

        const corners = [
          proj(xPos,  hy, -hz),
          proj(xPos,  hy,  hz),
          proj(xPos, -hy,  hz),
          proj(xPos, -hy, -hz)
        ];
        const sideRight = [
          proj(xPos,         hy, hz),
          proj(xPos + thick, hy, hz),
          proj(xPos + thick,-hy, hz),
          proj(xPos,        -hy, hz)
        ];
        const topFace = [
          proj(xPos,         hy, -hz),
          proj(xPos + thick, hy, -hz),
          proj(xPos + thick, hy,  hz),
          proj(xPos,         hy,  hz)
        ];

        // Extruded top & side faces
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        sideRight.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        topFace.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath(); ctx.fill();

        // Main dark matte screen face
        ctx.fillStyle = '#0b1220';
        ctx.beginPath();
        corners.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Elliptical laser intensity glow projected onto screen plane
        const [scx, scy] = proj(xPos, 0, 0);
        if (ratio > 0.005) {
          ctx.save();
          ctx.beginPath();
          corners.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
          ctx.closePath();
          ctx.clip();
          const spotR = 14 + 26 * Math.sqrt(ratio);
          const sg = ctx.createRadialGradient(scx, scy, 1.5, scx, scy, spotR);
          sg.addColorStop(0, `rgba(167,243,208,${Math.min(1, ratio * 1.25).toFixed(3)})`);
          sg.addColorStop(0.4, `rgba(16,185,129,${(ratio * 0.85).toFixed(3)})`);
          sg.addColorStop(1, 'rgba(16,185,129,0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.ellipse(scx, scy, spotR * 0.72, spotR, -0.25, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Crosshair dot
        ctx.fillStyle = ratio > 0.02 ? 'rgba(167,243,208,0.85)' : 'rgba(148,163,184,0.35)';
        ctx.beginPath(); ctx.arc(scx, scy, 2.2, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = ratio < 0.02 ? col.dim : '#059669';
        ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Màn quan sát', bx, railY + 20);
        ctx.fillText(`${(ratio * 100).toFixed(1)}% I₀`, bx, railY + 33);
        ctx.restore();
      }

      return {
        reset() { tt = 0; thetaDeg = 35; sTheta.set(35); autoRotate = false; },
        update(dt) {
          const sdt = Math.min(dt, 0.05);
          tt += sdt;
          if (autoRotate) {
            thetaDeg = (thetaDeg + sdt * 28) % 180;
            sTheta.set(Math.round(thetaDeg));
          }
        },
        draw(ctx, W, H) {
          const col = C(), light = col.light;
          const dispDeg = Math.round(thetaDeg);
          const th = thetaDeg * Math.PI / 180;
          const p3Ang = 45 * Math.PI / 180;
          const ratio = calcRatio(thetaDeg);
          const ampFactor = calcAmp(thetaDeg);

          ctx.fillStyle = light ? '#f8fafc' : '#0b1220';
          ctx.fillRect(0, 0, W, H);

          const padX = 14, padY = 12, gap = 10;
          const topH = Math.max(204, Math.round((H - padY * 2 - gap) * 0.56));
          const botY = padY + topH + gap;
          const botH = Math.max(134, H - botY - padY);
          const boxW = W - padX * 2;

          // ===== TOP PANEL: 2.5D OPTICAL BENCH =====
          drawBoxPanel(ctx, padX, padY, boxW, topH, 'Bàn quang học 2.5D — Ánh sáng truyền qua các kính phân cực');
          const yAxis = padY + topH * 0.45;
          const railY = yAxis + 64;
          const proj = makeProj(padX, yAxis);

          const xSrc = Math.max(46, boxW * 0.075);
          const xP1 = boxW * 0.285;
          const xP3 = boxW * 0.485;
          const xP2 = boxW * (useP3 ? 0.68 : 0.60);
          const xSc = boxW * 0.895;

          // Subtle 2.5D tabletop plane behind the rail
          ctx.save();
          const deckG = ctx.createLinearGradient(0, railY - 14, 0, railY + 14);
          deckG.addColorStop(0, light ? 'rgba(226,232,240,0.45)' : 'rgba(30,41,59,0.55)');
          deckG.addColorStop(1, light ? 'rgba(203,213,225,0.22)' : 'rgba(15,23,42,0.25)');
          ctx.fillStyle = deckG;
          ctx.beginPath();
          ctx.moveTo(padX + xSrc - 30, railY - 10);
          ctx.lineTo(padX + xSc + 46, railY - 10);
          ctx.lineTo(padX + xSc + 60, railY + 12);
          ctx.lineTo(padX + xSrc - 42, railY + 12);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // 3D Optical bench rail bar with highlight bevel
          const railG = ctx.createLinearGradient(0, railY - 2, 0, railY + 8);
          railG.addColorStop(0, light ? '#e2e8f0' : '#475569');
          railG.addColorStop(0.45, light ? '#94a3b8' : '#334155');
          railG.addColorStop(1, light ? '#64748b' : '#1e293b');
          ctx.fillStyle = railG;
          drawRoundRect(ctx, padX + xSrc - 22, railY, xSc - xSrc + 48, 8, 3.5);
          ctx.fill();

          // Dashed optical propagation axis
          ctx.save();
          ctx.strokeStyle = light ? 'rgba(15,23,42,0.20)' : 'rgba(148,163,184,0.28)';
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.3;
          const [axS0, ayS0] = proj(xSrc + 12, 0, 0);
          const [axS1, ayS1] = proj(xSc, 0, 0);
          ctx.beginPath(); ctx.moveTo(axS0, ayS0); ctx.lineTo(axS1, ayS1); ctx.stroke();
          ctx.restore();

          // Light source lamp (2.5D cylindrical housing + glowing amber aperture)
          const [lx, ly] = proj(xSrc, 0, 0);
          ctx.save();
          ctx.fillStyle = light ? '#64748b' : '#475569';
          ctx.fillRect(lx - 7, ly + 12, 7, Math.max(8, railY - ly - 12));
          ctx.fillStyle = light ? '#334155' : '#1e293b';
          drawRoundRect(ctx, lx - 17, railY - 4, 27, 8, 3); ctx.fill();

          const lampGlow = ctx.createRadialGradient(lx + 6, ly, 3, lx + 6, ly, 34);
          lampGlow.addColorStop(0, 'rgba(253,224,71,0.92)');
          lampGlow.addColorStop(0.5, 'rgba(245,158,11,0.34)');
          lampGlow.addColorStop(1, 'rgba(245,158,11,0)');
          ctx.fillStyle = lampGlow;
          ctx.beginPath(); ctx.arc(lx + 6, ly, 34, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = light ? '#334155' : '#1e293b';
          drawRoundRect(ctx, lx - 18, ly - 16, 24, 32, 6); ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.ellipse(lx + 6, ly, 7, 13, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.4; ctx.stroke();

          ctx.fillStyle = col.dim;
          ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Nguồn sáng', lx - 4, railY + 20);
          ctx.fillText('không phân cực', lx - 4, railY + 32);
          ctx.restore();

          // Unpolarized light: multi-plane oscillating vectors in 2.5D between lamp and P₁
          const nUnpol = 7;
          for (let i = 0; i < nUnpol; i++) {
            const xx = xSrc + 22 + i * ((xP1 - xSrc - 38) / Math.max(1, nUnpol - 1));
            const baseR = 26;
            ctx.save();
            for (let p = 0; p < 3; p++) {
              const ang = (p * Math.PI / 3) + tt * 1.1 + i * 0.5;
              const osc = Math.sin((xx - xSrc) * 0.065 - tt * 5.8 + p * 2.1);
              const len = baseR * (0.45 + 0.55 * Math.abs(osc));
              ctx.strokeStyle = p === 0 ? '#f59e0b' : (p === 1 ? '#fb923c' : '#fbbf24');
              ctx.globalAlpha = 0.45 + 0.45 * Math.abs(osc);
              ctx.lineWidth = p === 0 ? 1.85 : 1.3;
              const [pA, pAy] = proj(xx, -len * Math.cos(ang), -len * Math.sin(ang));
              const [pB, pBy] = proj(xx,  len * Math.cos(ang),  len * Math.sin(ang));
              ctx.beginPath(); ctx.moveTo(pA, pAy); ctx.lineTo(pB, pBy); ctx.stroke();
            }
            ctx.restore();
          }

          // Proper painter's order (left -> right) so waves enter and exit cleanly through each glass plane
          const wAmp = 34;

          // P₁ back rim -> P₁ disc -> wave from P₁
          drawDiscBackHalf(ctx, proj, xP1, '#0284c7', light);
          drawPolarizer25D(ctx, proj, xP1, 0, 'P₁ (0°)', '#0284c7', light, railY, false);

          if (useP3) {
            drawPolWave25D(ctx, proj, xP1, xP3, wAmp, 0, xP1, '#0284c7', 1.0, showVectors);
            drawPolarizer25D(ctx, proj, xP3, p3Ang, 'P₃ (45°)', '#ec4899', light, railY, true);
            drawPolWave25D(ctx, proj, xP3, xP2, wAmp * Math.cos(p3Ang), p3Ang, xP1, '#ec4899', 0.94, showVectors);
            drawPolarizer25D(ctx, proj, xP2, th, `P₂ (${dispDeg}°)`, '#7c3aed', light, railY, true);
            drawPolWave25D(ctx, proj, xP2, xSc, wAmp * Math.abs(ampFactor), th, xP1, '#10b981', Math.max(0.24, Math.abs(ampFactor)), showVectors);
          } else {
            drawPolWave25D(ctx, proj, xP1, xP2, wAmp, 0, xP1, '#0284c7', 1.0, showVectors);
            drawPolarizer25D(ctx, proj, xP2, th, `P₂ (${dispDeg}°)`, '#7c3aed', light, railY, true);
            drawPolWave25D(ctx, proj, xP2, xSc, wAmp * Math.abs(ampFactor), th, xP1, '#10b981', Math.max(0.24, Math.abs(ampFactor)), showVectors);
          }

          // Subtle I₁ = ½ Iₜ badge cleanly above the first polarized wave
          ctx.save();
          ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.fillStyle = '#0284c7';
          ctx.textAlign = 'center';
          const [midX, midY] = proj((xP1 + (useP3 ? xP3 : xP2)) / 2, 48, 0);
          ctx.fillText('I₁ = ½ Iₜ', midX, midY);
          ctx.restore();

          // 2.5D detector screen
          drawScreen25D(ctx, proj, xSc, ratio, light, railY, col);

          // ===== BOTTOM PANEL: MALUS LAW GRAPH I(θ) / I₀ =====
          const gTitle = useP3
            ? 'Đồ thị Định luật Malus: Có thêm kính P₃ (45°) — I = I₀·cos²(45°)·cos²(θ−45°)'
            : 'Đồ thị Định luật Malus: I(θ) / I₀ = cos²θ';
          drawBoxPanel(ctx, padX, botY, boxW, botH, gTitle);

          const gx = padX + 56;
          const gw = boxW - 116;
          const gy0 = botY + botH - 26;
          const gh = Math.max(50, botH - 72);

          // Grid lines
          ctx.save();
          ctx.strokeStyle = col.grid;
          ctx.lineWidth = 1;
          for (const yf of [0.25, 0.5, 0.75, 1.0]) {
            const yy = gy0 - yf * gh;
            ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy); ctx.stroke();
          }
          for (const d of [45, 90, 135, 180]) {
            const xx = gx + (d / 180) * gw;
            ctx.beginPath(); ctx.moveTo(xx, gy0); ctx.lineTo(xx, gy0 - gh); ctx.stroke();
          }
          ctx.restore();

          drawAxes(ctx, gx, gy0, gw, gh, '', '');
          ctx.save();
          ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.fillStyle = col.dim;
          ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
          ctx.fillText('I / I₀', gx, gy0 - gh - 12);
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('θ (°)', gx + gw + 14, gy0);

          ctx.font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          ctx.fillText('100%', gx - 7, gy0 - gh);
          ctx.fillText('50%', gx - 7, gy0 - 0.5 * gh);
          ctx.fillText('0%', gx - 7, gy0);
          ctx.textAlign = 'center'; ctx.textBaseline = 'top';
          [0, 45, 90, 135, 180].forEach(d => ctx.fillText(`${d}°`, gx + (d / 180) * gw, gy0 + 6));
          ctx.restore();

          if (useP3) {
            ctx.save();
            ctx.strokeStyle = light ? 'rgba(100,116,139,0.45)' : 'rgba(148,163,184,0.4)';
            ctx.setLineDash([5, 4]);
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let d = 0; d <= 180; d += 2) {
              const xx = gx + (d / 180) * gw;
              const yy = gy0 - Math.pow(Math.cos(d * Math.PI / 180), 2) * gh;
              if (d === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
            }
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(gx, gy0);
          for (let d = 0; d <= 180; d += 2) {
            const xx = gx + (d / 180) * gw;
            const yy = gy0 - calcRatio(d) * gh;
            ctx.lineTo(xx, yy);
          }
          ctx.lineTo(gx + gw, gy0);
          ctx.closePath();
          ctx.fillStyle = useP3 ? 'rgba(236,72,153,0.11)' : 'rgba(16,185,129,0.11)';
          ctx.fill();

          ctx.strokeStyle = useP3 ? '#ec4899' : '#10b981';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let d = 0; d <= 180; d += 2) {
            const xx = gx + (d / 180) * gw;
            const yy = gy0 - calcRatio(d) * gh;
            if (d === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
          }
          ctx.stroke();
          ctx.restore();

          const mx = gx + (thetaDeg / 180) * gw;
          const my = gy0 - ratio * gh;
          ctx.save();
          ctx.strokeStyle = '#f43f5e';
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(mx, gy0); ctx.lineTo(mx, my);
          ctx.moveTo(gx, my); ctx.lineTo(mx, my);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.arc(mx, my, 6.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();

          ctx.save();
          const ptTxt = `(${dispDeg}°, ${(ratio * 100).toFixed(1)}% I₀)`;
          ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
          const ptw = ctx.measureText(ptTxt).width + 12;
          const pth = 19;
          let pbx = clamp(mx - ptw / 2, gx + 4, gx + gw - ptw - 4);
          let pby = my - pth - 10;
          if (pby < botY + 26) pby = my + 10;
          ctx.fillStyle = light ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.92)';
          drawRoundRect(ctx, pbx, pby, ptw, pth, 5.5);
          ctx.fill();
          ctx.strokeStyle = 'rgba(244,63,94,0.42)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.fillStyle = '#e11d48';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(ptTxt, pbx + ptw / 2, pby + pth / 2 + 0.5);
          ctx.restore();

          api.setReadout('i', `${(ratio * 100).toFixed(1)}%`, useP3 ? '#ec4899' : '#10b981');
          api.setReadout('th', `${dispDeg}°`, '#0284c7');
          api.setReadout('st', ratio < 0.01 ? __t('s.6ed49607') : ratio > 0.99 ? __t('s.b716acc0') : __t('s.92d270bc'), '#f59e0b');
          api.setStatus(
            useP3
              ? `Có thêm kính P₃ (45°): I = I₀·cos²(45°)·cos²(${dispDeg}°−45°) = <strong>${(ratio * 100).toFixed(1)}% I₀</strong>`
              : __t('s.a9d1fe6a', dispDeg, (ratio * 100).toFixed(1))
          );
        }
      };
    }
  },

  // ------------------------------------------------------------------
  // 85. Nhiễu xạ tia X & Định luật Bragg
  // ------------------------------------------------------------------
  {
    id: 'bragg', grade: 'DH', topic: __t('s.54b0499a'),
    title: __t('s.4003b7f9'),
    hint: __t('s.279a07ae'),
    formulas: ['2d·sinθ = kλ', 'ΔL = 2d·sinθ'],
    guide: __t('s.a358ea31'),
    create(api) {
      let thetaDeg = 28, dPm = 220, lamPm = 154, tt = 0;
      const thSlider = api.addSlider({ label: __t('s.32347597'), min: 8, max: 70, step: 0.5, value: thetaDeg, unit: '°', decimals: 1, onChange: v => { thetaDeg = v; } });
      api.addSlider({ label: __t('s.a26a9365'), min: 140, max: 340, step: 5, value: dPm, unit: 'pm', decimals: 0, onChange: v => { dPm = v; } });
      api.addSlider({ label: __t('s.592bea63'), min: 90, max: 240, step: 2, value: lamPm, unit: 'pm', decimals: 0, onChange: v => { lamPm = v; } });

      const setOrder = (kVal) => {
        const s = (kVal * lamPm) / (2 * dPm);
        if (s > 0 && s <= 0.94) {
          const deg = Math.round(Math.asin(s) * 180 / Math.PI * 2) / 2;
          thetaDeg = Math.max(8, Math.min(70, deg));
          if (thSlider && typeof thSlider.set === 'function') thSlider.set(thetaDeg);
        }
      };
      api.addButtons([
        { label: 'Bậc 1 (k = 1)', onClick: () => setOrder(1) },
        { label: 'Bậc 2 (k = 2)', onClick: () => setOrder(2) },
        { label: 'Lệch pha (1,5λ)', onClick: () => setOrder(1.5) }
      ]);

      api.addReadout('dl', __t('s.9b6ba175'), '0 pm');
      api.addReadout('k', __t('s.d061cdfb'), '0.00');
      api.addReadout('st', 'Giao thoa', __t('s.910b8fe5'));

      const drawArrow = (ctx, x, y, ang, size, col) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(size, 0);
        ctx.lineTo(-size * 0.75, -size * 0.52);
        ctx.lineTo(-size * 0.45, 0);
        ctx.lineTo(-size * 0.75, size * 0.52);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      const drawPill = (ctx, text, x, y, bg, fg, borderCol, font = '700 11.5px system-ui, sans-serif') => {
        ctx.save();
        ctx.font = font;
        const m = ctx.measureText(text);
        const padX = 7, h = 20, w = m.width + padX * 2;
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(x - w / 2, y - h / 2, w, h, 10);
        ctx.fill();
        if (borderCol) {
          ctx.strokeStyle = borderCol;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y + 0.5);
        ctx.restore();
      };

      const drawWave = (ctx, x1, y1, x2, y2, lamPx, phase, amp, col, alpha) => {
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 6) return;
        const ux = dx / len, uy = dy / len;
        const nx = -uy, ny = ux;
        const steps = Math.max(16, Math.floor(len / 3));
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const s = (i / steps) * len;
          const off = Math.sin((2 * Math.PI * s) / lamPx - phase) * amp;
          const px = x1 + ux * s + nx * off;
          const py = y1 + uy * s + ny * off;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      };

      return {
        reset() { tt = 0; },
        update(dt) { tt += dt; },
        draw(ctx, W, H) {
          const dark = document.body.classList.contains('dark');
          const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
          if (dark) {
            bgGrad.addColorStop(0, '#0a1222');
            bgGrad.addColorStop(1, '#0f172a');
          } else {
            bgGrad.addColorStop(0, '#f8fafc');
            bgGrad.addColorStop(1, '#f1f5f9');
          }
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          const th = thetaDeg * Math.PI / 180;
          const dL = 2 * dPm * Math.sin(th);
          const order = dL / lamPm;
          const err = Math.abs(order - Math.round(order));
          const isPeak = order >= 0.5 && err < 0.08;
          const rayCol = isPeak ? '#10b981' : '#f43f5e';
          const textMain = dark ? '#e2e8f0' : '#0f172a';
          const textMuted = dark ? '#94a3b8' : '#475569';
          const pillBg = dark ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.92)';

          // Layout split: top crystal diagram, bottom compact I(θ) Bragg profile
          const graphH = Math.min(112, Math.max(82, H * 0.23));
          const diagBottom = H - graphH - 18;

          const cx = W * 0.52;
          const y1 = Math.max(108, diagBottom * 0.44);
          const maxDpx = Math.max(52, Math.min(92, (diagBottom - y1 - 24) * 0.55));
          const dPx = (dPm / 220) * maxDpx;
          const y2 = y1 + dPx;
          const y3 = y2 + dPx * 0.88;

          // Subtle crystal slab tint
          const slabL = W * 0.11, slabR = W * 0.91;
          ctx.fillStyle = dark ? 'rgba(56,189,248,0.045)' : 'rgba(14,165,233,0.045)';
          const slabBot = Math.min(diagBottom - 8, y3 + 16);
          ctx.beginPath();
          ctx.roundRect(slabL, y1 - 14, slabR - slabL, slabBot - (y1 - 14), 12);
          ctx.fill();

          // Lattice planes & shaded atoms
          const planeYs = [y1, y2];
          if (y3 < diagBottom - 14) planeYs.push(y3);
          const spacingX = Math.max(44, Math.min(62, (slabR - slabL - 40) / 10));
          const atomStart = cx - Math.floor((cx - slabL - 28) / spacingX) * spacingX;

          planeYs.forEach((yy, idx) => {
            ctx.strokeStyle = dark ? 'rgba(148,163,184,0.34)' : 'rgba(15,23,42,0.22)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([7, 5]);
            ctx.beginPath(); ctx.moveTo(slabL + 8, yy); ctx.lineTo(slabR - 8, yy); ctx.stroke();
            ctx.setLineDash([]);

            for (let x = atomStart; x <= slabR - 22; x += spacingX) {
              const isScatter = Math.abs(x - cx) < 2 && idx < 2;
              const r = isScatter ? 8.2 : 6.4;
              if (isScatter) {
                const halo = ctx.createRadialGradient(x, yy, 2, x, yy, 18);
                halo.addColorStop(0, isPeak ? 'rgba(16,185,129,0.45)' : 'rgba(56,189,248,0.42)');
                halo.addColorStop(1, 'rgba(56,189,248,0)');
                ctx.fillStyle = halo;
                ctx.beginPath(); ctx.arc(x, yy, 18, 0, Math.PI * 2); ctx.fill();
              }
              const ag = ctx.createRadialGradient(x - r * 0.3, yy - r * 0.3, r * 0.15, x, yy, r);
              if (idx < 2) {
                ag.addColorStop(0, isScatter ? '#e0f2fe' : '#bae6fd');
                ag.addColorStop(0.55, isScatter ? '#0ea5e9' : '#38bdf8');
                ag.addColorStop(1, '#0369a1');
              } else {
                ag.addColorStop(0, 'rgba(186,230,253,0.6)');
                ag.addColorStop(1, 'rgba(2,132,199,0.35)');
              }
              ctx.fillStyle = ag;
              ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = idx < 2 ? '#0284c7' : 'rgba(2,132,199,0.45)';
              ctx.lineWidth = isScatter ? 1.8 : 1.1;
              ctx.stroke();
            }
          });

          // Ray geometry
          const maxRay = Math.min(W * 0.36, 250);
          const Lray = Math.max(120, maxRay);
          const ux = Math.cos(th), uy = Math.sin(th);
          const topX1 = cx - Lray * ux, topY1 = y1 - Lray * uy;
          const topX2 = cx + Lray * ux, topY2 = y1 - Lray * uy;
          const botX1 = cx - (Lray + dPx * uy) * ux, botY1 = y2 - (Lray + dPx * uy) * uy;
          const botX2 = cx + (Lray + dPx * uy) * ux, botY2 = y2 - (Lray + dPx * uy) * uy;

          // Perpendicular drop feet H and K from A(cx, y1) onto lower rays
          const pOff = dPx * uy;
          const hx = cx - pOff * ux, hy = y2 - pOff * uy;
          const kx = cx + pOff * ux, ky = y2 - pOff * uy;

          // Animated X-ray wave along both rays (phase matched to physical optical path)
          const lamPx = Math.max(18, Math.min(48, (lamPm / 154) * 32));
          const phase = tt * 7.5;
          const dPhase = 2 * Math.PI * (dL / lamPm);

          // Ray 1 (upper) incident & reflected waves
          drawWave(ctx, topX1, topY1, cx, y1, lamPx, phase, 4.5, rayCol, 0.55);
          drawWave(ctx, cx, y1, topX2, topY2, lamPx, phase - 2 * Math.PI * (Lray / lamPx), 4.5, rayCol, 0.72);
          // Ray 2 (lower) incident & reflected waves (shifted by exact path diff ΔL)
          drawWave(ctx, botX1, botY1, cx, y2, lamPx, phase, 4.5, rayCol, 0.55);
          drawWave(ctx, cx, y2, botX2, botY2, lamPx, phase - 2 * Math.PI * (Lray / lamPx) - dPhase, 4.5, rayCol, 0.72);

          // Main ray lines
          ctx.save();
          ctx.strokeStyle = rayCol;
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(topX1, topY1); ctx.lineTo(cx, y1); ctx.lineTo(topX2, topY2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(botX1, botY1); ctx.lineTo(cx, y2); ctx.lineTo(botX2, botY2); ctx.stroke();
          ctx.restore();

          // Arrowheads on rays
          const incAng = Math.atan2(uy, ux);
          const refAng = Math.atan2(-uy, ux);
          drawArrow(ctx, cx - Lray * 0.56 * ux, y1 - Lray * 0.56 * uy, incAng, 8, rayCol);
          drawArrow(ctx, cx + Lray * 0.56 * ux, y1 - Lray * 0.56 * uy, refAng, 8, rayCol);
          drawArrow(ctx, cx - Lray * 0.62 * ux, y2 - Lray * 0.62 * uy, incAng, 8, rayCol);
          drawArrow(ctx, cx + Lray * 0.62 * ux, y2 - Lray * 0.62 * uy, refAng, 8, rayCol);

          // Highlight extra path HB + BK = 2d·sinθ in amber
          ctx.save();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 5.4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = 'rgba(245,158,11,0.45)';
          ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(cx, y2); ctx.lineTo(kx, ky); ctx.stroke();
          ctx.restore();

          // Perpendicular drop lines AH and AK (dashed) + right-angle markers
          ctx.save();
          ctx.strokeStyle = dark ? '#fbbf24' : '#d97706';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.moveTo(cx, y1); ctx.lineTo(hx, hy); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx, y1); ctx.lineTo(kx, ky); ctx.stroke();
          ctx.setLineDash([]);

          const sq = 7;
          const drawRightSq = (fx, fy, vx1, vy1, vx2, vy2) => {
            ctx.beginPath();
            ctx.moveTo(fx + vx1 * sq, fy + vy1 * sq);
            ctx.lineTo(fx + (vx1 + vx2) * sq, fy + (vy1 + vy2) * sq);
            ctx.lineTo(fx + vx2 * sq, fy + vy2 * sq);
            ctx.stroke();
          };
          // At H: towards A is (cx-hx, y1-hy)/|HA|, towards B is (ux, uy)
          const lenHA = Math.hypot(cx - hx, y1 - hy) || 1;
          drawRightSq(hx, hy, (cx - hx) / lenHA, (y1 - hy) / lenHA, ux, uy);
          // At K: towards A is (cx-kx, y1-ky)/|KA|, towards B is (-ux, uy)
          const lenKA = Math.hypot(cx - kx, y1 - ky) || 1;
          drawRightSq(kx, ky, (cx - kx) / lenKA, (y1 - ky) / lenKA, -ux, uy);
          ctx.restore();

          // Labels for A, B, H, K
          ctx.font = '700 11px system-ui, sans-serif';
          ctx.fillStyle = textMain;
          ctx.textAlign = 'center';
          drawPill(ctx, 'A', cx, y1 - 18, pillBg, textMain, 'rgba(14,165,233,0.55)', '700 11px system-ui, sans-serif');
          drawPill(ctx, 'B', cx, y2 + 18, pillBg, textMain, 'rgba(14,165,233,0.55)', '700 11px system-ui, sans-serif');

          // d·sinθ pill labels on each amber segment when wide enough
          if (pOff > 26) {
            drawPill(ctx, 'd·sinθ', (hx + cx) / 2 - 12 * uy, (hy + y2) / 2 + 15 * ux, pillBg, '#d97706', 'rgba(245,158,11,0.55)', '700 10.5px system-ui, sans-serif');
            drawPill(ctx, 'd·sinθ', (kx + cx) / 2 + 12 * uy, (ky + y2) / 2 + 15 * ux, pillBg, '#d97706', 'rgba(245,158,11,0.55)', '700 10.5px system-ui, sans-serif');
          }

          // Angle arcs θ on both sides of A with clean non-overlapping pill labels
          const arcR = Math.min(54, Lray * 0.32);
          ctx.save();
          ctx.fillStyle = isPeak ? 'rgba(16,185,129,0.14)' : 'rgba(244,63,94,0.13)';
          // Left glancing angle arc
          ctx.beginPath(); ctx.moveTo(cx, y1); ctx.arc(cx, y1, arcR, Math.PI, Math.PI + th, false); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = rayCol; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(cx, y1, arcR, Math.PI, Math.PI + th, false); ctx.stroke();
          // Right glancing angle arc
          ctx.beginPath(); ctx.moveTo(cx, y1); ctx.arc(cx, y1, arcR, -th, 0, false); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.arc(cx, y1, arcR, -th, 0, false); ctx.stroke();
          ctx.restore();

          // Non-overlapping θ label pill positioned cleanly to the left of the arc
          const lblDist = arcR + 40;
          drawPill(ctx, `θ = ${thetaDeg.toFixed(1)}°`, cx - lblDist, y1 - Math.max(12, lblDist * Math.tan(th * 0.48)), pillBg, rayCol, rayCol, '700 11.5px system-ui, sans-serif');
          drawPill(ctx, 'θ', cx + arcR + 18, y1 - Math.max(10, (arcR + 16) * Math.tan(th * 0.48)), pillBg, rayCol, rayCol, '700 11.5px system-ui, sans-serif');

          // Plane spacing dimension bar d = ... pm on the left
          const dimX = slabL + 22;
          ctx.save();
          ctx.strokeStyle = textMain;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(dimX, y1); ctx.lineTo(dimX, y2); ctx.stroke();
          drawArrow(ctx, dimX, y1 + 2, -Math.PI / 2, 6, textMain);
          drawArrow(ctx, dimX, y2 - 2, Math.PI / 2, 6, textMain);
          ctx.restore();
          drawPill(ctx, `d = ${dPm} pm`, dimX + 52, (y1 + y2) / 2, pillBg, textMain, dark ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.18)', '700 11.5px system-ui, sans-serif');

          // Top status pill badge
          ctx.save();
          ctx.fillStyle = isPeak ? 'rgba(16,185,129,0.16)' : 'rgba(244,63,94,0.14)';
          ctx.strokeStyle = rayCol;
          ctx.lineWidth = 1.8;
          const badgeW = Math.min(340, W - 40);
          ctx.beginPath(); ctx.roundRect(W * 0.5 - badgeW / 2, 16, badgeW, 34, 17); ctx.fill(); ctx.stroke();
          ctx.fillStyle = rayCol;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '800 12.5px system-ui, sans-serif';
          ctx.fillText(isPeak ? __t('s.0e0fccde', Math.round(order)) : __t('s.19f54fc3', order.toFixed(2)), W * 0.5, 33.5);
          ctx.restore();

          // ── Bottom compact Bragg Intensity Profile I(θ) ──
          const gL = 56, gR = W - 26, gW = gR - gL;
          const gT = diagBottom + 10, gB = H - 24, gH = gB - gT;

          ctx.save();
          ctx.fillStyle = dark ? 'rgba(15,23,42,0.68)' : 'rgba(255,255,255,0.82)';
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.1)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(gL - 36, gT - 8, gW + 52, gH + 28, 10); ctx.fill(); ctx.stroke();

          // Horizontal axis
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(gL, gB); ctx.lineTo(gR, gB); ctx.stroke();

          // Multi-plane diffraction intensity (N = 6 planes)
          const Np = 6;
          const braggI = (deg) => {
            const psi = Math.PI * (2 * dPm * Math.sin(deg * Math.PI / 180)) / lamPm;
            const s = Math.sin(psi);
            if (Math.abs(s) < 1e-4) return 1;
            const val = Math.sin(Np * psi) / (Np * s);
            return val * val;
          };

          const minDeg = 8, maxDeg = 70;
          ctx.beginPath();
          ctx.moveTo(gL, gB);
          for (let i = 0; i <= 240; i++) {
            const deg = minDeg + (i / 240) * (maxDeg - minDeg);
            const x = gL + (i / 240) * gW;
            const y = gB - braggI(deg) * (gH - 12);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(gR, gB);
          ctx.closePath();
          ctx.fillStyle = dark ? 'rgba(16,185,129,0.14)' : 'rgba(16,185,129,0.12)';
          ctx.fill();

          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i <= 240; i++) {
            const deg = minDeg + (i / 240) * (maxDeg - minDeg);
            const x = gL + (i / 240) * gW;
            const y = gB - braggI(deg) * (gH - 12);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Axis ticks & labels
          ctx.fillStyle = textMuted;
          ctx.font = '600 10px system-ui, sans-serif';
          ctx.textAlign = 'center';
          [10, 20, 30, 40, 50, 60, 70].forEach(deg => {
            const tx = gL + ((deg - minDeg) / (maxDeg - minDeg)) * gW;
            ctx.fillText(`${deg}°`, tx, gB + 12);
          });
          ctx.textAlign = 'left';
          ctx.font = '700 10.5px system-ui, sans-serif';
          ctx.fillText('I(θ)', gL - 28, gT + 6);

          // Live marker dot on I(θ)
          const mx = gL + ((thetaDeg - minDeg) / (maxDeg - minDeg)) * gW;
          const my = gB - braggI(thetaDeg) * (gH - 12);
          ctx.strokeStyle = rayCol;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.moveTo(mx, gB); ctx.lineTo(mx, my); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = rayCol;
          ctx.beginPath(); ctx.arc(mx, my, 4.8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.restore();

          api.setReadout('dl', `${dL.toFixed(1)} pm`, '#f59e0b');
          api.setReadout('k', `${order.toFixed(2)}`, '#0284c7');
          api.setReadout('st', isPeak ? __t('s.f8dcdb1d', Math.round(order)) : __t('s.1a048053'), rayCol);
          api.setStatus(`ΔL = 2d·sin(${thetaDeg.toFixed(1)}°) = <strong>${dL.toFixed(1)} pm</strong> (${order.toFixed(2)}λ).`);
        }
      };
    }
  },

  // ------------------------------------------------------------------
  // 82. Chuyển tiếp p–n & Diode bán dẫn
  // ------------------------------------------------------------------
  {
    id: 'pn_junction', grade: 'DH', topic: __t('s.3866faa7'),
    title: __t('s.b5e615c7'),
    hint: __t('s.94cc55eb'),
    formulas: ['I = Iₛ·(e^(U/nUₜ) − 1)'],
    guide: __t('s.b940775a'),
    create(api) {
      let bias = 0.55, tt = 0;
      api.addSlider({ label: __t('s.c96477ed'), min: -2.0, max: 0.95, step: 0.05, value: bias, unit: 'V', decimals: 2, onChange: v => { bias = v; } });
      api.addReadout('u', __t('s.6e183d9a'), '+0.55 V');
      api.addReadout('i', __t('s.38747044'), '0.0 mA');
      api.addReadout('m', __t('s.4a32ca6c'), __t('s.81d007fd'));

      function shockley(u) {
        if (u <= 0) return -0.02 * (1 - Math.exp(u / 0.15));
        return Math.min(80, 0.002 * (Math.exp(u / 0.095) - 1));
      }

      // Deterministic pseudo-random helper for stable carrier layout
      const hash = (n) => {
        const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return s - Math.floor(s);
      };

      const NUM_CARRIERS = 18;
      const holes = [];
      const electrons = [];
      for (let i = 0; i < NUM_CARRIERS; i++) {
        holes.push({
          lane: ((i % 6) + 0.55) / 6.3,
          base: 0.08 + 0.84 * hash(i * 1.9 + 0.3),
          phase: hash(i * 3.7) * Math.PI * 2,
          speed: 0.85 + 0.3 * hash(i * 5.1)
        });
        electrons.push({
          lane: ((i % 6) + 0.88) / 6.5,
          base: 0.08 + 0.84 * hash(i * 2.3 + 4.1),
          phase: hash(i * 4.3 + 1.2) * Math.PI * 2,
          speed: 0.85 + 0.3 * hash(i * 6.7)
        });
      }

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

      function drawArrow(ctx, x1, y1, x2, y2, color, lw = 2, head = 7) {
        const dx = x2 - x1, dy = y2 - y1;
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45));
        ctx.lineTo(x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      return {
        reset() { tt = 0; },
        update(dt) { tt += dt; },
        draw(ctx, W, H) {
          const dark = document.body.classList.contains('dark');
          // Subtle studio background
          const bg = ctx.createLinearGradient(0, 0, 0, H);
          if (dark) {
            bg.addColorStop(0, '#09101f');
            bg.addColorStop(1, '#0f172a');
          } else {
            bg.addColorStop(0, '#f8fafc');
            bg.addColorStop(1, '#eef2f7');
          }
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          const I = shockley(bias);
          const isForward = bias > 0.05;
          const isReverse = bias < -0.05;
          const isStrong = bias > 0.55;

          // Layout: Left panel = p-n junction + potential barrier, Right panel = I-U curve
          const pad = Math.max(16, Math.min(28, W * 0.025));
          const rightW = Math.min(Math.max(210, W * 0.31), 340);
          const leftW = W - rightW - pad * 3;
          const cardY = Math.max(46, H * 0.11);
          const cardH = H - cardY - pad * 1.1;

          // Draw left card
          ctx.save();
          rrect(ctx, pad, cardY, leftW, cardH, 14);
          ctx.fillStyle = dark ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.88)';
          ctx.fill();
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.08)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();

          // Junction geometry inside left card
          const elecW = 14;
          const wirePad = Math.max(28, leftW * 0.075);
          const xL = pad + wirePad + elecW;
          const xR = pad + leftW - wirePad - elecW;
          const jW = Math.max(160, xR - xL);
          const xMid = (xL + xR) / 2;
          const yT = cardY + Math.max(48, cardH * 0.14);
          const jH = Math.max(120, cardH * 0.48);

          // Physically smooth depletion width ratio (shrinks with +U, widens with -U)
          const Vbi = 0.70;
          const effBarrier = Math.max(0.06, Vbi - bias);
          const depRatio = Math.max(0.06, Math.min(0.46, 0.22 * Math.sqrt(effBarrier / Vbi)));
          const depW = jW * depRatio;
          const depL = xMid - depW / 2;
          const depR = xMid + depW / 2;

          // --- Top external bias wire & current arrow ---
          const wireY = cardY + 22;
          const wireColor = isStrong ? '#10b981' : isReverse ? '#f43f5e' : (dark ? '#64748b' : '#94a3b8');
          ctx.save();
          ctx.strokeStyle = wireColor;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          // Left lead
          ctx.beginPath();
          ctx.moveTo(xL - elecW, yT + jH * 0.5);
          ctx.lineTo(pad + 14, yT + jH * 0.5);
          ctx.lineTo(pad + 14, wireY);
          ctx.lineTo(xMid - 46, wireY);
          ctx.stroke();
          // Right lead
          ctx.beginPath();
          ctx.moveTo(xR + elecW, yT + jH * 0.5);
          ctx.lineTo(pad + leftW - 14, yT + jH * 0.5);
          ctx.lineTo(pad + leftW - 14, wireY);
          ctx.lineTo(xMid + 46, wireY);
          ctx.stroke();
          ctx.restore();

          // Bias voltage pill on top wire
          ctx.save();
          rrect(ctx, xMid - 46, wireY - 12, 92, 24, 12);
          ctx.fillStyle = isStrong ? 'rgba(16,185,129,0.18)' : isReverse ? 'rgba(244,63,94,0.16)' : (dark ? 'rgba(245,158,11,0.16)' : 'rgba(245,158,11,0.14)');
          ctx.fill();
          ctx.strokeStyle = isStrong ? '#10b981' : isReverse ? '#f43f5e' : '#f59e0b';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
          ctx.font = '700 11.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`U = ${bias >= 0 ? '+' : ''}${bias.toFixed(2)} V`, xMid, wireY + 0.5);
          ctx.restore();

          // Animated current pulses when forward current flows
          if (I > 0.25) {
            const pSpeed = 40 + Math.min(180, I * 2.2);
            const alpha = Math.min(0.95, 0.28 + Math.log10(I + 1) * 0.35);
            for (let k = 0; k < 3; k++) {
              const frac = ((tt * pSpeed * 0.008 + k / 3) % 1);
              const px = (pad + 18) + frac * (leftW - 36);
              if (Math.abs(px - xMid) > 50) {
                ctx.save();
                ctx.fillStyle = `rgba(16,185,129,${alpha.toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(px, wireY, 3.6, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            }
          }

          // --- Metallic electrodes (Anode / Cathode) ---
          const anodePos = bias >= 0;
          const drawElec = (ex, sign, tint) => {
            const eg = ctx.createLinearGradient(ex, yT, ex + elecW, yT);
            eg.addColorStop(0, dark ? '#334155' : '#94a3b8');
            eg.addColorStop(0.5, dark ? '#64748b' : '#cbd5e1');
            eg.addColorStop(1, dark ? '#1e293b' : '#64748b');
            ctx.fillStyle = eg;
            rrect(ctx, ex, yT + 4, elecW, jH - 8, 4);
            ctx.fill();
            ctx.strokeStyle = tint;
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.fillStyle = tint;
            ctx.font = '800 14px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sign, ex + elecW / 2, yT + jH / 2);
          };
          drawElec(xL - elecW, anodePos ? '+' : '−', anodePos ? '#f43f5e' : '#0ea5e9');
          drawElec(xR, anodePos ? '−' : '+', anodePos ? '#0ea5e9' : '#f43f5e');

          // --- Semiconductor P & N Body ---
          ctx.save();
          rrect(ctx, xL, yT, jW, jH, 8);
          ctx.clip();

          // P-type gradient (left)
          const pGrad = ctx.createLinearGradient(xL, yT, xMid, yT);
          if (dark) {
            pGrad.addColorStop(0, 'rgba(244,63,94,0.28)');
            pGrad.addColorStop(1, 'rgba(244,63,94,0.10)');
          } else {
            pGrad.addColorStop(0, 'rgba(244,63,94,0.22)');
            pGrad.addColorStop(1, 'rgba(244,63,94,0.08)');
          }
          ctx.fillStyle = pGrad;
          ctx.fillRect(xL, yT, jW / 2, jH);

          // N-type gradient (right)
          const nGrad = ctx.createLinearGradient(xMid, yT, xR, yT);
          if (dark) {
            nGrad.addColorStop(0, 'rgba(14,165,233,0.10)');
            nGrad.addColorStop(1, 'rgba(14,165,233,0.28)');
          } else {
            nGrad.addColorStop(0, 'rgba(14,165,233,0.08)');
            nGrad.addColorStop(1, 'rgba(14,165,233,0.22)');
          }
          ctx.fillStyle = nGrad;
          ctx.fillRect(xMid, yT, jW / 2, jH);

          // Depletion zone gradient
          const dGrad = ctx.createLinearGradient(depL, yT, depR, yT);
          if (dark) {
            dGrad.addColorStop(0, 'rgba(245,158,11,0.20)');
            dGrad.addColorStop(0.5, 'rgba(250,204,21,0.12)');
            dGrad.addColorStop(1, 'rgba(245,158,11,0.20)');
          } else {
            dGrad.addColorStop(0, 'rgba(245,158,11,0.28)');
            dGrad.addColorStop(0.5, 'rgba(253,224,71,0.18)');
            dGrad.addColorStop(1, 'rgba(245,158,11,0.28)');
          }
          ctx.fillStyle = dGrad;
          ctx.fillRect(depL, yT, depW, jH);

          // Fixed lattice ions inside depletion zone (acceptor − on P-side, donor + on N-side)
          const ionRows = 4;
          const ionStepX = Math.max(20, jW * 0.068);
          const halfDepCols = Math.max(1, Math.floor((depW / 2 - 4) / ionStepX));
          for (let c = 0; c < halfDepCols; c++) {
            const offset = 10 + c * ionStepX;
            if (offset > depW / 2 - 6) break;
            for (let r = 0; r < ionRows; r++) {
              const iy = yT + ((r + 0.55) / ionRows) * jH;
              // Acceptor (−) in P-side depletion
              const ax = xMid - offset;
              ctx.fillStyle = dark ? 'rgba(244,63,94,0.20)' : 'rgba(244,63,94,0.18)';
              ctx.strokeStyle = 'rgba(244,63,94,0.65)';
              ctx.lineWidth = 1.2;
              rrect(ctx, ax - 7, iy - 7, 14, 14, 3);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = dark ? '#fda4af' : '#be123c';
              ctx.font = '800 11px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('−', ax, iy + 0.5);

              // Donor (+) in N-side depletion
              const dx = xMid + offset;
              ctx.fillStyle = dark ? 'rgba(14,165,233,0.20)' : 'rgba(14,165,233,0.18)';
              ctx.strokeStyle = 'rgba(14,165,233,0.65)';
              ctx.lineWidth = 1.2;
              rrect(ctx, dx - 7, iy - 7, 14, 14, 3);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = dark ? '#7dd3fc' : '#0369a1';
              ctx.fillText('+', dx, iy + 0.5);
            }
          }

          // Center junction seam
          ctx.strokeStyle = dark ? 'rgba(248,250,252,0.22)' : 'rgba(15,23,42,0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(xMid, yT);
          ctx.lineTo(xMid, yT + jH);
          ctx.stroke();

          // Depletion zone boundaries
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(depL, yT); ctx.lineTo(depL, yT + jH);
          ctx.moveTo(depR, yT); ctx.lineTo(depR, yT + jH);
          ctx.stroke();
          ctx.setLineDash([]);

          // Built-in Electric Field arrow (N -> P, leftward)
          if (depW > 26) {
            const efLen = Math.min(depW * 0.68, 86);
            const efY = yT + jH * 0.5;
            drawArrow(ctx, xMid + efLen / 2, efY, xMid - efLen / 2, efY, '#f59e0b', 2.2, 7);
            ctx.fillStyle = dark ? '#fde68a' : '#b45309';
            ctx.font = '800 10.5px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('E₀', xMid, efY - 12);
          }

          // --- Mobile Carriers (holes + electrons) without unnatural overlapping ---
          const pSafeW = Math.max(18, depL - xL - 18);
          const nSafeW = Math.max(18, xR - depR - 18);
          const driftFrac = bias > 0.35 ? Math.min(1, (bias - 0.35) / 0.55) : 0;

          // Subtle recombination glow at junction when forward bias drives carriers across
          if (driftFrac > 0.08) {
            const rg = ctx.createRadialGradient(xMid, yT + jH / 2, 4, xMid, yT + jH / 2, Math.max(36, jH * 0.38));
            rg.addColorStop(0, `rgba(251,191,36,${(0.28 * driftFrac).toFixed(2)})`);
            rg.addColorStop(1, 'rgba(251,191,36,0)');
            ctx.fillStyle = rg;
            ctx.fillRect(depL - 28, yT, depW + 56, jH);
          }

          // Draw holes (P-side majority, drifting right & recombining past junction under forward bias)
          for (let i = 0; i < NUM_CARRIERS; i++) {
            const h = holes[i];
            const jx = Math.sin(tt * 2.4 * h.speed + h.phase) * 3.5;
            const jy = Math.cos(tt * 2.0 * h.speed + h.phase * 1.3) * 3.0;
            let hx, hy = yT + h.lane * jH + jy, alpha = 0.95;

            if (driftFrac > 0.02) {
              // Continuous stream from left electrode across narrowed depletion zone, fading as it recombines
              const travelW = (xMid - xL) + jW * 0.14;
              const u = ((h.base + tt * (0.14 + driftFrac * 0.42) * h.speed) % 1);
              hx = xL + 10 + u * travelW + jx * 0.4;
              const pastJ = (hx - xMid) / (jW * 0.14);
              if (pastJ > 0) alpha = Math.max(0, 1 - pastJ * 1.05);
            } else {
              // Stay strictly inside P-side (never invade depletion zone!)
              const pullLeft = isReverse ? Math.min(0.25, Math.abs(bias) * 0.12) : 0;
              const bx = Math.max(0.04, h.base - pullLeft);
              hx = xL + 10 + bx * pSafeW + jx;
              hx = Math.min(depL - 9, Math.max(xL + 9, hx));
            }

            if (alpha > 0.04) {
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.strokeStyle = dark ? '#fb7185' : '#e11d48';
              ctx.fillStyle = dark ? 'rgba(244,63,94,0.16)' : 'rgba(244,63,94,0.10)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(hx, hy, 5.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          }

          // Draw electrons (N-side majority, drifting left & recombining past junction under forward bias)
          for (let i = 0; i < NUM_CARRIERS; i++) {
            const e = electrons[i];
            const jx = Math.sin(tt * 2.6 * e.speed + e.phase) * 3.5;
            const jy = Math.cos(tt * 2.2 * e.speed + e.phase * 1.1) * 3.0;
            let ex, ey = yT + e.lane * jH + jy, alpha = 0.95;

            if (driftFrac > 0.02) {
              const travelW = (xR - xMid) + jW * 0.14;
              const u = ((e.base + tt * (0.14 + driftFrac * 0.42) * e.speed) % 1);
              ex = xR - 10 - u * travelW + jx * 0.4;
              const pastJ = (xMid - ex) / (jW * 0.14);
              if (pastJ > 0) alpha = Math.max(0, 1 - pastJ * 1.05);
            } else {
              // Stay strictly inside N-side (never invade depletion zone!)
              const pullRight = isReverse ? Math.min(0.25, Math.abs(bias) * 0.12) : 0;
              const bx = Math.max(0.04, e.base - pullRight);
              ex = xR - 10 - bx * nSafeW + jx;
              ex = Math.max(depR + 9, Math.min(xR - 9, ex));
            }

            if (alpha > 0.04) {
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.fillStyle = dark ? '#38bdf8' : '#0284c7';
              ctx.beginPath();
              ctx.arc(ex, ey, 4.9, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,0.65)';
              ctx.beginPath();
              ctx.arc(ex - 1.5, ey - 1.5, 1.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          ctx.restore(); // end clip

          // Crisp outer frame of semiconductor bar
          ctx.strokeStyle = dark ? '#64748b' : '#334155';
          ctx.lineWidth = 2;
          rrect(ctx, xL, yT, jW, jH, 8);
          ctx.stroke();

          // Region titles
          ctx.textBaseline = 'alphabetic';
          ctx.textAlign = 'center';
          ctx.font = '800 12.5px system-ui, sans-serif';
          ctx.fillStyle = dark ? '#fda4af' : '#be123c';
          ctx.fillText(__t('s.e275e7ed'), xL + jW * 0.24, yT - 8);
          ctx.fillStyle = dark ? '#7dd3fc' : '#0369a1';
          ctx.fillText(__t('s.71b06728'), xR - jW * 0.24, yT - 8);

          // Depletion width callout bracket
          const brY = yT + jH + 14;
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(depL, brY - 4); ctx.lineTo(depL, brY + 3);
          ctx.lineTo(depR, brY + 3); ctx.lineTo(depR, brY - 4);
          ctx.stroke();
          ctx.fillStyle = dark ? '#fbbf24' : '#b45309';
          ctx.font = '700 11px system-ui, sans-serif';
          ctx.fillText(__t('s.1902441f', (depRatio * 100).toFixed(0)), xMid, brY + 17);

          // --- Bottom Potential Barrier V(x) mini-diagram ---
          const potT = brY + 28;
          const potB = cardY + cardH - 18;
          const potH = potB - potT;
          if (potH >= 48) {
            // Subtle baseline box
            ctx.save();
            ctx.fillStyle = dark ? 'rgba(2,6,23,0.35)' : 'rgba(241,245,249,0.75)';
            rrect(ctx, xL, potT, jW, potH, 8);
            ctx.fill();
            ctx.strokeStyle = dark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.08)';
            ctx.lineWidth = 1;
            ctx.stroke();

            const potCurve = (x, barrierScale) => {
              const width = Math.max(12, depW * 0.42);
              const t = (x - xMid) / width;
              const sig = 1 / (1 + Math.exp(-t * 2.2));
              const maxAmp = (potH - 22) * Math.min(1, barrierScale);
              return (potB - 10) - sig * maxAmp;
            };

            // Reference equilibrium barrier (U = 0)
            ctx.strokeStyle = dark ? 'rgba(148,163,184,0.35)' : 'rgba(100,116,139,0.35)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            for (let px = xL + 8; px <= xR - 8; px += 4) {
              const py = potCurve(px, 0.55);
              if (px === xL + 8) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            // Active barrier (Vbi - U)
            const activeScale = Math.max(0.08, Math.min(0.96, (effBarrier / Vbi) * 0.55));
            ctx.strokeStyle = isStrong ? '#10b981' : isReverse ? '#f43f5e' : '#f59e0b';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let px = xL + 8; px <= xR - 8; px += 4) {
              const py = potCurve(px, activeScale);
              if (px === xL + 8) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();

            ctx.fillStyle = dark ? '#94a3b8' : '#475569';
            ctx.font = '700 10.5px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('Rào thế φ(x)', xL + 10, potT + 14);
            ctx.textAlign = 'right';
            ctx.fillStyle = isStrong ? '#10b981' : isReverse ? '#f43f5e' : '#d97706';
            ctx.fillText(`Δφ ≈ ${Math.max(0, Vbi - bias).toFixed(2)} V`, xR - 10, potT + 14);
            ctx.restore();
          }

          // --- Right Card: Polished Shockley I-U Characteristic ---
          const rx = pad * 2 + leftW;
          ctx.save();
          rrect(ctx, rx, cardY, rightW, cardH, 14);
          ctx.fillStyle = dark ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.88)';
          ctx.fill();
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.08)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = dark ? '#f1f5f9' : '#0f172a';
          ctx.font = '800 12.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(__t('s.89be8f63'), rx + rightW / 2, cardY + 26);

          const gx0 = rx + 36;
          const gw = rightW - 54;
          const gyTop = cardY + 48;
          const gy0 = cardY + cardH - 52;
          const gh = Math.max(100, gy0 - gyTop);
          const xU = (u) => gx0 + ((u + 2.0) / 2.95) * gw;
          const yI = (iv) => gy0 - (Math.max(-2, iv) / 80) * gh;

          // Subtle gridlines
          ctx.save();
          ctx.strokeStyle = dark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.07)';
          ctx.lineWidth = 1;
          for (const iv of [20, 40, 60, 80]) {
            const yy = yI(iv);
            ctx.beginPath(); ctx.moveTo(gx0, yy); ctx.lineTo(gx0 + gw, yy); ctx.stroke();
            ctx.fillStyle = dark ? '#64748b' : '#94a3b8';
            ctx.font = '600 9.5px system-ui, sans-serif';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(iv), gx0 - 5, yy);
          }
          for (const uv of [-2, -1, 0, 0.7]) {
            const xx = xU(uv);
            ctx.beginPath(); ctx.moveTo(xx, gyTop); ctx.lineTo(xx, gy0 + 12); ctx.stroke();
            ctx.fillStyle = uv === 0.7 ? '#d97706' : (dark ? '#64748b' : '#94a3b8');
            ctx.font = '600 9.5px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(uv === 0.7 ? '0.7' : String(uv), xx, gy0 + 15);
          }

          // Threshold line U ≈ 0.65 V
          ctx.strokeStyle = 'rgba(245,158,11,0.45)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(xU(0.65), gyTop);
          ctx.lineTo(xU(0.65), gy0);
          ctx.stroke();
          ctx.setLineDash([]);

          // Main Axes
          ctx.strokeStyle = dark ? 'rgba(203,213,225,0.45)' : 'rgba(15,23,42,0.32)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gx0, gy0); ctx.lineTo(gx0 + gw, gy0);
          ctx.moveTo(xU(0), gy0 + 12); ctx.lineTo(xU(0), gyTop);
          ctx.stroke();

          // Area fill under Shockley curve
          ctx.beginPath();
          ctx.moveTo(xU(-2.0), gy0);
          for (let u = -2.0; u <= 0.95; u += 0.03) {
            ctx.lineTo(xU(u), yI(shockley(u)));
          }
          ctx.lineTo(xU(0.95), gy0);
          ctx.closePath();
          const areaG = ctx.createLinearGradient(0, gyTop, 0, gy0);
          areaG.addColorStop(0, 'rgba(16,185,129,0.28)');
          areaG.addColorStop(1, 'rgba(16,185,129,0.02)');
          ctx.fillStyle = areaG;
          ctx.fill();

          // Shockley curve stroke
          ctx.beginPath();
          for (let u = -2.0; u <= 0.95; u += 0.03) {
            const px = xU(u), py = yI(shockley(u));
            if (u === -2.0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2.6;
          ctx.stroke();

          // Live crosshair
          const opX = xU(bias), opY = yI(I);
          ctx.strokeStyle = 'rgba(244,63,94,0.45)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(opX, gy0); ctx.lineTo(opX, opY);
          ctx.moveTo(xU(0), opY); ctx.lineTo(opX, opY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Glowing operating point dot
          ctx.fillStyle = 'rgba(244,63,94,0.22)';
          ctx.beginPath(); ctx.arc(opX, opY, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.arc(opX, opY, 5.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Axis labels
          ctx.fillStyle = dark ? '#94a3b8' : '#475569';
          ctx.font = '700 10.5px system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText('U (V)', gx0 + gw, gy0 + 38);
          ctx.textAlign = 'left';
          ctx.fillText('I (mA)', xU(0) + 6, gyTop + 10);

          // Live compact badge at bottom-left of graph card
          ctx.textAlign = 'center';
          ctx.fillStyle = isStrong ? '#10b981' : isReverse ? '#f43f5e' : '#d97706';
          ctx.font = '700 11px system-ui, sans-serif';
          ctx.fillText(`${bias >= 0 ? '+' : ''}${bias.toFixed(2)} V  ·  ${I.toFixed(2)} mA`, rx + rightW / 2, cardY + cardH - 12);
          ctx.restore();

          api.setReadout('u', `${bias >= 0 ? '+' : ''}${bias.toFixed(2)} V`, '#0284c7');
          api.setReadout('i', `${I.toFixed(2)} mA`, '#10b981');
          api.setReadout('m', bias < -0.05 ? __t('s.96a18022') : bias > 0.55 ? __t('s.298a4a88') : __t('s.81d007fd'), '#f59e0b');
          api.setStatus(bias > 0.55 ? __t('s.15dcc45e', I.toFixed(1)) : bias < -0.05 ? __t('s.ced4e5d4') : __t('s.3647170e'));
        }
      };
    }
  },
    {
      id: 'bar_rollers', grade: 'DH', topic: __t('s.06f5e2c3'),
      title: __t('s.45d91e2b'),
      hint: __t('s.b4ae4e28'),
      formulas: ['N<sub>A</sub> = ½mg(1 − x/L),   N<sub>B</sub> = ½mg(1 + x/L)', 'F<sub>x</sub> = μ<sub>k</sub>(N<sub>A</sub> − N<sub>B</sub>) = −(μ<sub>k</sub>mg/L)·x', 'ω = √(μ<sub>k</sub>g / L),   T = 2π√(L / (μ<sub>k</sub>g))'],
      guide: __t('s.c070b3d5'),
      proof: __t('s.b32e0d2f'),
      create(api) {
        let m = 3.0, L = 0.020, mu = 0.40, A = 0.005, g = 9.8, speed = 0.15;
        let showVec = true, showGraph = true;
        let time = 0, history = [], dragging = false, lastSys = null;

        const sM = api.addSlider({ label: __t('s.34014413'), min: 0.1, max: 10, step: 0.1, value: m, unit: 'kg', onChange: v => { m = v; history = []; } });
        const sL = api.addSlider({ label: __t('s.8dd5e6b6'), min: 1.0, max: 10.0, step: 0.1, value: L * 100, unit: 'cm', onChange: v => { L = v / 100; enforceA(); history = []; } });
        const sMu = api.addSlider({ label: __t('s.188d2f8f'), min: 0.05, max: 1.00, step: 0.01, value: mu, onChange: v => { mu = v; history = []; } });
        const sA = api.addSlider({ label: __t('s.884d955e'), min: 0.1, max: 1.9, step: 0.05, value: A * 100, unit: 'cm', onChange: v => { A = Math.min(v / 100, L * 0.95); history = []; } });
        const sG = api.addSlider({ label: __t('s.7f293ab0'), min: 1.0, max: 20.0, step: 0.1, value: g, unit: 'm/s²', onChange: v => { g = v; history = []; } });
        const sSp = api.addSlider({ label: __t('s.fba411b2'), min: 0.05, max: 1.5, step: 0.05, value: speed, unit: '×', onChange: v => speed = v });
        api.addToggle({ label: __t('s.f9f4bc89'), checked: true, onChange: v => showVec = v });
        if (window.TimeSeriesPlot && window.TimeSeriesPlot.addGraphToggle) {
          window.TimeSeriesPlot.addGraphToggle(api, (v) => { showGraph = v; });
        } else {
          api.addToggle({ label: 'Hiện đồ thị', checked: true, onChange: v => showGraph = v });
        }
        api.addButtons([
          { label: __t('s.b90bc055'), primary: true, onClick: () => { time = 0; history = []; } },
          { label: __t('s.d279e87c'), onClick: () => {
            m = 3.0; L = 0.020; mu = 0.40; A = 0.005; g = 9.8; speed = 0.15;
            sM.set(3.0); sL.set(2.0); sMu.set(0.40); sA.set(0.5); sG.set(9.8); sSp.set(0.15);
            time = 0; history = [];
          }}
        ]);

        api.addReadout('omega', __t('s.5ec0bdca'));
        api.addReadout('T', __t('s.daf7f0a3'));
        api.addReadout('x', __t('s.5de1cf53'));
        api.addReadout('v', __t('s.97c4a721'));
        api.addReadout('a', __t('s.45726813'));
        api.addReadout('Fx', __t('s.ea7c35b9'));

        function enforceA() {
          const maxA = L * 0.95;
          if (A > maxA) {
            A = maxA;
            sA.set(+(A * 100).toFixed(2));
          }
        }
        const omega = () => Math.sqrt((mu * g) / L);
        const period = () => (2 * Math.PI) / omega();
        function calc(t) {
          const om = omega();
          const x = A * Math.cos(om * t);
          const v = -A * om * Math.sin(om * t);
          const a = -om * om * x;
          const NA = (m * g / 2) * (1 - x / L);
          const NB = (m * g / 2) * (1 + x / L);
          const fA = mu * NA;
          const fB = -mu * NB;
          const Fx = fA + fB;
          return { x, v, a, NA, NB, fA, fB, Fx, om };
        }

        function drawRotArrow(ctx, cx, cy, r, cw, color) {
          const start = cw ? -Math.PI * 0.78 : Math.PI * 0.78;
          const sweep = cw ? Math.PI * 1.1 : -Math.PI * 1.1;
          const end = start + sweep;
          ctx.save();
          ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(cx, cy, r, start, end, !cw); ctx.stroke();
          const tx = cw ? -Math.sin(end) : Math.sin(end);
          const ty = cw ? Math.cos(end) : -Math.cos(end);
          const ang = Math.atan2(ty, tx);
          const tipX = cx + Math.cos(end) * r, tipY = cy + Math.sin(end) * r;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(tipX - 7 * Math.cos(ang - 0.52), tipY - 7 * Math.sin(ang - 0.52));
          ctx.lineTo(tipX - 7 * Math.cos(ang + 0.52), tipY - 7 * Math.sin(ang + 0.52));
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }

        function drawRoller(ctx, x, y, r, rot, cw, name, light) {
          ctx.save();
          const gW = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
          gW.addColorStop(0, '#fef08a');
          gW.addColorStop(0.55, '#d97706');
          gW.addColorStop(1, '#78350f');
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = gW; ctx.fill();
          ctx.strokeStyle = light ? '#451a03' : '#fde68a'; ctx.lineWidth = 2; ctx.stroke();

          ctx.save();
          ctx.translate(x, y); ctx.rotate(rot);
          ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.4;
          for (let i = 0; i < 8; i++) {
            ctx.rotate(Math.PI / 4);
            ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(r - 3, 0); ctx.stroke();
          }
          ctx.restore();

          ctx.fillStyle = light ? '#1e293b' : '#f8fafc';
          ctx.beginPath(); ctx.arc(x, y, 3.8, 0, Math.PI * 2); ctx.fill();
          drawRotArrow(ctx, x, y, r + 8, cw, light ? '#334155' : '#e2e8f0');
          drawLabel(ctx, name, x, y + r + 19, light ? '#0f172a' : '#f8fafc', false, 'center');
          ctx.restore();
        }

        return {
          reset() {
            m = 3.0; L = 0.020; mu = 0.40; A = 0.005; g = 9.8; speed = 0.15;
            sM.set(3.0); sL.set(2.0); sMu.set(0.40); sA.set(0.5); sG.set(9.8); sSp.set(0.15);
            time = 0; history = []; dragging = false;
          },
          onPointerDown(x, y) {
            if (!lastSys) return;
            if (Math.abs(y - lastSys.barMidY) < 34 && x < lastSys.sceneW) {
              dragging = true;
              const newA = clamp(Math.abs(x - lastSys.O) / lastSys.scale, 0.001, L * 0.95);
              A = newA; sA.set(+(A * 100).toFixed(2));
              time = 0; history = [];
            }
          },
          onPointerMove(x) {
            if (!dragging || !lastSys) return;
            const newA = clamp(Math.abs(x - lastSys.O) / lastSys.scale, 0.001, L * 0.95);
            A = newA; sA.set(+(A * 100).toFixed(2));
            time = 0; history = [];
          },
          onPointerUp() { dragging = false; },
          update(dt) {
            if (dragging) return;
            const cdt = Math.min(dt, 0.05);
            time += cdt * speed;
            const p = calc(time);
            history.push({ t: time, x: p.x, v: p.v, a: p.a, F: p.Fx });
            const keep = Math.max(2.5 * period(), 1.2);
            while (history.length > 0 && history[0].t < time - keep) history.shift();
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            const wide = w >= 620;
            const showRightGraph = wide && showGraph;
            const sceneW = showRightGraph ? w * 0.60 : w;
            const O = sceneW * 0.50;
            const axisY = h * 0.43;
            const physHalf = Math.max(L * 2.2, A * 3.6, 0.04);
            const scale = (sceneW * 0.40) / physHalf;

            const wr = Math.min(25, Math.max(18, sceneW * 0.042));
            const distAB = 2 * L * scale;
            const xA = O - distAB / 2;
            const xB = O + distAB / 2;
            const wheelY = axisY + 94;
            const contactY = wheelY - wr;
            const barH = 22;
            const barY = contactY - barH;
            const barMidY = barY + barH / 2;
            lastSys = { O, scale, barMidY, sceneW };

            const p = calc(time);
            const om = p.om;
            const T = period();
            const barCx = O + p.x * scale;
            const barLen = Math.min(sceneW - 36, (2 * L + A) * scale + 128);

            // Origin & Ox axis
            ctx.save();
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(20, axisY); ctx.lineTo(sceneW - 22, axisY); ctx.stroke();
            drawArrow(ctx, sceneW - 44, axisY, sceneW - 18, axisY, col.axis, 2, 7);
            drawLabel(ctx, 'Ox', sceneW - 14, axisY - 14, col.dim, false, 'right');

            // Equilibrium vertical dashed line at O
            ctx.setLineDash([6, 5]); ctx.strokeStyle = col.amber; ctx.globalAlpha = 0.55;
            ctx.beginPath(); ctx.moveTo(O, 36); ctx.lineTo(O, h - 38); ctx.stroke();
            ctx.globalAlpha = 1; ctx.setLineDash([]);
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(O, axisY, 4.5, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, 'O', O, axisY - 15, col.amber, false, 'center');

            // ±A dashed bounds
            const Apx = A * scale;
            ctx.strokeStyle = col.cyan; ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(O - Apx, axisY - 18); ctx.lineTo(O - Apx, axisY + 18);
            ctx.moveTo(O + Apx, axisY - 18); ctx.lineTo(O + Apx, axisY + 18);
            ctx.stroke(); ctx.setLineDash([]);
            drawLabel(ctx, '-A', O - Apx, axisY + 28, col.cyan, false, 'center');
            drawLabel(ctx, '+A', O + Apx, axisY + 28, col.cyan, false, 'center');
            ctx.restore();

            // Dimension L lines (A->O and O->B)
            const dimY = barY - 48;
            ctx.save();
            ctx.strokeStyle = '#f97316'; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(xA, dimY); ctx.lineTo(xB, dimY);
            ctx.moveTo(xA, dimY - 6); ctx.lineTo(xA, dimY + 6);
            ctx.moveTo(O, dimY - 6); ctx.lineTo(O, dimY + 6);
            ctx.moveTo(xB, dimY - 6); ctx.lineTo(xB, dimY + 6);
            ctx.stroke();
            drawLabel(ctx, 'L', (xA + O) / 2, dimY - 12, '#f97316', false, 'center');
            drawLabel(ctx, 'L', (O + xB) / 2, dimY - 12, '#f97316', false, 'center');
            ctx.restore();

            // Two counter-rotating rollers A (CW) & B (CCW)
            drawRoller(ctx, xA, wheelY, wr, om * time, true, 'A', light);
            drawRoller(ctx, xB, wheelY, wr, -om * time, false, 'B', light);

            // Oscillating uniform bar
            ctx.save();
            const bGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
            bGrad.addColorStop(0, light ? '#7dd3fc' : '#38bdf8');
            bGrad.addColorStop(1, light ? '#0284c7' : '#0369a1');
            drawRoundRect(ctx, barCx - barLen / 2, barY, barLen, barH, 6);
            ctx.fillStyle = bGrad; ctx.fill();
            ctx.strokeStyle = light ? '#0c4a6e' : '#bae6fd'; ctx.lineWidth = 1.8; ctx.stroke();

            // Contact points & center of mass G
            ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
            ctx.beginPath(); ctx.arc(xA, contactY, 3.6, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(xB, contactY, 3.6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(barCx, barMidY, 4, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, 'G', barCx, barY - 12, col.text, false, 'center');
            ctx.restore();

            // Displacement x double arrow
            const dispY = wheelY + wr + 34;
            if (Math.abs(barCx - O) > 4) {
              drawArrow(ctx, O, dispY, barCx, dispY, col.cyan, 2.2, 7);
              drawArrow(ctx, barCx, dispY, O, dispY, col.cyan, 2.2, 7);
            }
            drawLabel(ctx, `x = ${fmt(p.x * 100, 2)} cm`, (O + barCx) / 2, dispY + 15, col.cyan, false, 'center');

            // Force vectors
            if (showVec) {
              const fScale = Math.min(82, Math.max(46, h * 0.16)) / Math.max(10, m * g);
              const lMg = m * g * fScale;
              const lNA = Math.max(0, p.NA * fScale);
              const lNB = Math.max(0, p.NB * fScale);
              const lfA = Math.abs(p.fA) * fScale;
              const lfB = Math.abs(p.fB) * fScale;

              drawArrow(ctx, barCx, barMidY, barCx, barMidY + lMg, col.coral, 2.8, 8, 'mg', true);
              drawArrow(ctx, xA, contactY, xA, contactY - lNA, col.accent, 2.6, 7.5, 'N_A', true);
              drawArrow(ctx, xB, contactY, xB, contactY - lNB, col.accent, 2.6, 7.5, 'N_B', true);
              drawArrow(ctx, xA, contactY, xA + lfA, contactY, col.violet, 2.4, 7, 'f_A', true);
              drawArrow(ctx, xB, contactY, xB - lfB, contactY, col.violet, 2.4, 7, 'f_B', true);

              // Resultant restoring force F_x = ma above bar
              const fMax = Math.max(0.1, m * om * om * A);
              const lFx = (Math.abs(p.Fx) / fMax) * 56;
              if (lFx > 4) {
                const dir = p.Fx > 0 ? 1 : -1;
                drawArrow(ctx, barCx, barY - 26, barCx + dir * lFx, barY - 26, col.amber, 2.8, 8, 'F_x', true);
              }
            }

            // Right-side synchronized live graphs: x(t), v(t), a(t), F_x(t)
            if (showRightGraph && window.drawTimeSeriesPanel) {
              const gx = sceneW + 8, gw = w - gx - 16;
              const gy = 18, gh = h - 36;
              const winT = Math.max(0.4, 2 * T);

              window.drawTimeSeriesPanel(ctx, {
                x: gx, y: gy, w: gw, h: gh,
                title: __t('s.5427dedb'),
                history,
                time,
                winT,
                footer: __t('s.1b886b40', fmt(winT, 2)),
                plots: [
                  { key: 'x', label: 'x(t)', unit: 'cm', mul: 100, amp: A * 100, color: col.cyan },
                  { key: 'v', label: 'v(t)', unit: 'm/s', mul: 1, amp: A * om, color: col.accent },
                  { key: 'a', label: 'a(t)', unit: 'm/s²', mul: 1, amp: A * om * om, color: col.amber },
                  { key: 'F', label: 'F_x(t)', unit: 'N', mul: 1, amp: m * A * om * om, color: col.coral }
                ]
              });
            }

            api.setReadout('omega', `${fmt(om, 2)} rad/s`, col.accent);
            api.setReadout('T', `${fmt(T, 3)} s`, col.cyan);
            api.setReadout('x', `${fmt(p.x * 100, 2)} cm`, col.cyan);
            api.setReadout('v', `${fmt(p.v, 3)} m/s`, col.accent);
            api.setReadout('a', `${fmt(p.a, 2)} m/s²`, col.amber);
            api.setReadout('Fx', `${fmt(p.Fx, 2)} N`, col.coral);
            api.setStatus(
              __t('s.a73401b5', fmt(om, 2), fmt(T, 3), fmt(p.NA, 1), fmt(p.NB, 1))
            );
          }
        };
      }
    },
    {
      id: 'disk_monkey', grade: 'DH', topic: __t('s.06f5e2c3'),
      title: __t('s.fab0b20c'),
      hint: __t('s.4e18b804'),
      formulas: ['T<sub>1</sub> = m<sub>1</sub>[g·cos(φ + Δφ) + r·ω²]', 'T<sub>2</sub> = m<sub>2</sub>(g − R·α)', __t('s.2403c018')],
      guide: __t('s.f995e3a9'),
      proof: __t('s.9bbb9979'),
      create(api) {
        const g = 9.81;
        let R = 0.20, m1 = 4.0, m2 = 1.0, phiDeg = 30, deltaDeg0 = 15, b = 0.02;
        let deltaPhi = deltaDeg0 * Math.PI / 180;
        let omega = 0, alpha = 0, running = true;
        let historyY = [];
        const maxHistory = 200;

        const sPhi = api.addSlider({ label: __t('s.c0b46ab0'), min: 5, max: 75, step: 1, value: phiDeg, unit: '°', decimals: 0, onChange: v => { phiDeg = v; if (!running) historyY = []; } });
        const sDelta = api.addSlider({ label: __t('s.2831d731'), min: 3, max: 35, step: 1, value: deltaDeg0, unit: '°', decimals: 0, onChange: v => { deltaDeg0 = v; if (!running) deltaPhi = deg2rad(v); } });
        const sM1 = api.addSlider({ label: __t('s.4a1085b0'), min: 1.0, max: 10.0, step: 0.2, value: m1, unit: 'kg', onChange: v => m1 = v });
        const sM2 = api.addSlider({ label: __t('s.cc114cf9'), min: 0.5, max: 5.0, step: 0.1, value: m2, unit: 'kg', onChange: v => m2 = v });
        const sR = api.addSlider({ label: __t('s.d33eb734'), min: 0.10, max: 0.30, step: 0.01, value: R, unit: 'm', decimals: 2, onChange: v => R = v });
        const sB = api.addSlider({ label: __t('s.9548f892'), min: 0.00, max: 0.10, step: 0.005, value: b, decimals: 3, onChange: v => b = v });

        api.addButtons([
          { label: __t('s.cd528cf6'), primary: true, onClick: () => { deltaPhi = deg2rad(deltaDeg0); omega = 0; alpha = 0; historyY = []; running = true; } },
          { label: __t('s.2d3968e9'), onClick: () => { deltaPhi = deg2rad(deltaDeg0); omega = 0; alpha = 0; running = false; } },
          { label: __t('s.4136d54d'), onClick: () => { deltaPhi = 0; omega = 0; alpha = 0; historyY = []; running = false; } }
        ]);

        api.addReadout('dphi', __t('s.afc60a14'));
        api.addReadout('T1', __t('s.cd1a700f'));
        api.addReadout('T2', __t('s.34e0f5ed'));
        api.addReadout('w0', __t('s.94889b6d'));

        function calcI() {
          const r = R / 2;
          const M = 8 * m2;
          return { r, M, I: 0.5 * M * R * R + m1 * r * r };
        }

        function drawMonkey(ctx, x, y, sz, light) {
          ctx.save();
          ctx.translate(x, y);
          // Ears
          ctx.fillStyle = '#a0522d';
          ctx.strokeStyle = light ? '#059669' : '#4ade80';
          ctx.lineWidth = 1.6;
          [-0.46, 0.46].forEach(s => {
            ctx.beginPath(); ctx.arc(s * sz, -0.08 * sz, sz * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#deb887';
            ctx.beginPath(); ctx.arc(s * sz, -0.08 * sz, sz * 0.10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#a0522d';
          });
          // Head
          ctx.fillStyle = '#8b4513';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, sz * 0.48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Face mask
          ctx.fillStyle = '#ffe4c4';
          ctx.beginPath(); ctx.ellipse(-sz * 0.14, -sz * 0.08, sz * 0.19, sz * 0.21, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(sz * 0.14, -sz * 0.08, sz * 0.19, sz * 0.21, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(0, sz * 0.11, sz * 0.28, sz * 0.20, 0, 0, Math.PI * 2); ctx.fill();
          // Eyes
          ctx.fillStyle = '#0f172a';
          [-0.14, 0.14].forEach(s => {
            ctx.beginPath(); ctx.ellipse(s * sz, -sz * 0.10, sz * 0.05, sz * 0.07, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc((s - 0.015) * sz, -sz * 0.12, sz * 0.02, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#0f172a';
          });
          // Nose & smile
          ctx.fillStyle = '#50280a';
          ctx.beginPath(); ctx.ellipse(0, sz * 0.02, sz * 0.06, sz * 0.04, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#50280a'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, sz * 0.08, sz * 0.12, 0.15, Math.PI - 0.15); ctx.stroke();
          ctx.restore();
        }

        return {
          reset() {
            R = 0.20; m1 = 4.0; m2 = 1.0; phiDeg = 30; deltaDeg0 = 15; b = 0.02;
            sPhi.set(30); sDelta.set(15); sM1.set(4.0); sM2.set(1.0); sR.set(0.20); sB.set(0.02);
            deltaPhi = deg2rad(15); omega = 0; alpha = 0; historyY = []; running = true;
          },
          onPointerDown() {
            deltaPhi = deg2rad(deltaDeg0); omega = 0; alpha = 0; historyY = []; running = true;
          },
          update(dt) {
            if (!running) return;
            const cdt = Math.min(dt, 0.03);
            const phi = deg2rad(phiDeg);
            const { r, I } = calcI();
            const w2 = (m1 * g * r * Math.cos(phi)) / I;
            const steps = 4, sub = cdt / steps;
            for (let i = 0; i < steps; i++) {
              alpha = -w2 * deltaPhi - b * omega;
              omega += alpha * sub;
              deltaPhi += omega * sub;
            }
            const curAng = phi + deltaPhi;
            historyY.push(r * Math.cos(curAng));
            if (historyY.length > maxHistory) historyY.shift();
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            const phi = deg2rad(phiDeg);
            const { r, I } = calcI();
            const w0 = Math.sqrt((m1 * g * r * Math.cos(phi)) / I);
            const curAng = phi + deltaPhi;
            const T1 = m1 * (g * Math.cos(curAng) + r * omega * omega);
            const T2 = Math.max(0, m2 * (g - R * alpha));

            const scale = Math.min(w * 0.25, h * 0.30) / Math.max(0.18, R);
            const Rpx = R * scale;
            const rpx = r * scale;
            const ox = w * 0.50;
            const oy = Math.max(125, h * 0.34);

            // 1. Rotating Disk & m1
            ctx.save();
            ctx.translate(ox, oy);
            ctx.rotate(-curAng);

            const dGrad = ctx.createRadialGradient(-Rpx * 0.25, -Rpx * 0.25, 4, 0, 0, Rpx);
            dGrad.addColorStop(0, light ? '#f8fafc' : '#1e293b');
            dGrad.addColorStop(1, light ? '#cbd5e1' : '#0f172a');
            ctx.beginPath(); ctx.arc(0, 0, Rpx, 0, Math.PI * 2);
            ctx.fillStyle = dGrad; ctx.fill();
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.8; ctx.stroke();

            ctx.strokeStyle = light ? 'rgba(71,85,105,0.28)' : 'rgba(148,163,184,0.25)';
            ctx.lineWidth = 1.1;
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Rpx * Math.cos(a), Rpx * Math.sin(a)); ctx.stroke();
            }

            // Solid radial line O -> m1
            ctx.strokeStyle = col.coral; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, rpx); ctx.stroke();

            // Mass m1
            const m1R = clamp(8 + m1 * 0.9, 9, 17);
            ctx.fillStyle = col.coral; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(0, rpx, m1R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawLabel(ctx, 'm_1', 0, rpx, '#ffffff', false, 'center');

            // T1 tension vector toward O
            const t1Len = clamp((T1 / 60) * 58, 12, Math.max(20, rpx - 8));
            drawArrow(ctx, 0, rpx, 0, rpx - t1Len, '#f97316', 2.6, 7, 'T_1', true);

            // P1 weight vector (vertical downward in world frame)
            ctx.save();
            ctx.translate(0, rpx);
            ctx.rotate(curAng);
            drawArrow(ctx, 0, 0, 0, 50, col.coral, 2.5, 7, 'P_1', true);
            ctx.restore();
            ctx.restore();

            // 2. Vertical dashed reference line & equilibrium φ line
            ctx.save();
            ctx.translate(ox, oy);
            ctx.strokeStyle = col.muted; ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, Rpx + 42); ctx.stroke();
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rpx * 1.45 * Math.sin(phi), rpx * 1.45 * Math.cos(phi)); ctx.stroke();
            ctx.setLineDash([]);

            // Angle arc φ
            ctx.strokeStyle = col.amber; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(0, 0, 42, Math.PI / 2 - phi, Math.PI / 2); ctx.stroke();
            const lp = Math.PI / 2 - phi / 2;
            drawLabel(ctx, `φ=${phiDeg}°`, 58 * Math.cos(lp), 58 * Math.sin(lp), col.amber, false, 'center');

            // Angle arc Δφ
            if (Math.abs(deltaPhi) > 0.005) {
              ctx.strokeStyle = col.accent; ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(0, 0, 62, Math.PI / 2 - Math.max(phi, curAng), Math.PI / 2 - Math.min(phi, curAng));
              ctx.stroke();
              const ld = Math.PI / 2 - (phi + deltaPhi / 2);
              drawLabel(ctx, 'Δφ', 75 * Math.cos(ld), 75 * Math.sin(ld), col.accent, false, 'center');
            }

            // Radius R marker to left tangent
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-Rpx, 0); ctx.stroke();
            drawLabel(ctx, `R=${fmt(R, 2)}m`, -Rpx / 2, -10, col.accent, false, 'center');

            // Pivot O
            ctx.fillStyle = col.amber; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawLabel(ctx, 'O', 14, -12, col.text, false, 'left');

            // Hanging cord & monkey m2
            const ropeLen = clamp(Rpx * 0.72 + deltaPhi * Rpx * 0.9, 28, h - oy - 125);
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(-Rpx, 0); ctx.lineTo(-Rpx, ropeLen); ctx.stroke();

            const mSz = clamp(26 + m2 * 5, 28, 48);
            const my = ropeLen + mSz * 0.48;
            drawMonkey(ctx, -Rpx, my, mSz, light);
            drawLabel(ctx, 'm_2', -Rpx, my + mSz * 0.62, col.accent, false, 'center');

            // T2 & P2 arrows on monkey
            const t2Len = clamp((T2 / 25) * 48, 16, 62);
            drawArrow(ctx, -Rpx, my - mSz * 0.48, -Rpx, my - mSz * 0.48 - t2Len, col.cyan, 2.4, 6.5, 'T_2', true);
            drawArrow(ctx, -Rpx, my + mSz * 0.48, -Rpx, my + mSz * 0.48 + 38, col.accent, 2.4, 6.5, 'P_2', true);
            ctx.restore();

            // 3. Bottom live graph of y(t) = r·cos(φ + Δφ)
            const gx = 24, gw = w - 48, gh = 78, gy = h - gh - 14;
            drawBoxPanel(ctx, gx, gy, gw, gh, __t('s.437ac3e2'));
            const midY = gy + gh * 0.56;
            ctx.save();
            ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(gx + 14, midY); ctx.lineTo(gx + gw - 14, midY); ctx.stroke();
            if (historyY.length > 1) {
              const yMid = r * Math.cos(phi);
              const span = Math.max(0.015, r * 0.55);
              ctx.strokeStyle = col.coral; ctx.lineWidth = 2.2;
              ctx.beginPath();
              for (let i = 0; i < historyY.length; i++) {
                const px = gx + 14 + (i / maxHistory) * (gw - 28);
                const py = midY - clamp((historyY[i] - yMid) / span, -1, 1) * (gh * 0.30);
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();
            }
            ctx.restore();

            api.setReadout('dphi', `${fmt(deltaPhi * 180 / Math.PI, 1)}°`, col.accent);
            api.setReadout('T1', `${fmt(T1, 2)} N`, '#f97316');
            api.setReadout('T2', `${fmt(T2, 2)} N`, col.cyan);
            api.setReadout('w0', `${fmt(w0, 2)} rad/s`, col.violet);
            api.setStatus(__t('s.4c0dfea1', phiDeg, fmt(deltaPhi * 180 / Math.PI, 1), fmt(T1, 2), fmt(T2, 2)));
          }
        };
      }
    },
    {
      id: 'roly_poly', grade: 'DH', topic: __t('s.06f5e2c3'),
      title: __t('s.3f9c6838'),
      hint: __t('s.b85bb415'),
      formulas: ['[I<sub>G</sub> + m(R² − 2Ra·cosθ + a²)]θ̈ + mRa·sinθ·θ̇² + mga·sinθ = 0', __t('s.480b0baa')],
      guide: __t('s.1142a9d7'),
      proof: __t('s.cf3a5239'),
      create(api) {
        const cases = {
          gen: { name: __t('s.bc720e90'), m: 1.0, R: 0.50, a: 0.30, IG: 0.10, g: 9.8, c: 0.0 },
          c1:  { name: __t('s.adc5c4ee'), m: 0.80, R: 0.10, a: 0.0375, IG: 0.002075, g: 9.8, c: 0.0 },
          c2:  { name: __t('s.ba071962'), m: 0.90, R: 0.10, a: 0.03125, IG: 0.002421, g: 9.8, c: 0.0 },
          c3:  { name: __t('s.72e8c015'), m: 0.37, R: 0.08, a: 0.04216, IG: 0.000993, g: 9.8, c: 0.0 }
        };
        let caseKey = 'gen';
        let th0 = 0.80, th = 0.80, om = 0, t = 0, speed = 1.0, damp = 0.0, aCustom = 0.30;
        let showGeom = true, history = [], dragging = false, lastGeom = null;

        const sCase = api.addSelect({
          label: __t('s.6ec9da8f'), value: caseKey,
          options: [
            { value: 'gen', label: __t('s.5742681b') },
            { value: 'c1', label: __t('s.517e2639') },
            { value: 'c2', label: __t('s.0548f2d3') },
            { value: 'c3', label: __t('s.bfbc4e97') }
          ],
          onChange: v => {
            caseKey = v;
            aCustom = cases[v].a;
            sA.set(+(aCustom / cases[v].R).toFixed(2));
            restart();
          }
        });
        const sTh0 = api.addSlider({ label: __t('s.0f76669a'), min: -1.15, max: 1.15, step: 0.05, value: th0, unit: 'rad', onChange: v => { th0 = v; restart(); } });
        const sA = api.addSlider({ label: __t('s.bf5f4f0e'), min: 0.15, max: 0.85, step: 0.05, value: 0.60, onChange: v => {
          if (caseKey === 'gen') { aCustom = v * cases.gen.R; restart(); }
        }});
        const sC = api.addSlider({ label: __t('s.9e6df97c'), min: 0, max: 0.40, step: 0.01, value: damp, onChange: v => damp = v });
        const sSp = api.addSlider({ label: __t('s.8f493398'), min: 0.2, max: 2.5, step: 0.1, value: speed, unit: '×', onChange: v => speed = v });
        api.addToggle({ label: __t('s.fcc1d49a'), checked: true, onChange: v => showGeom = v });
        api.addButtons([
          { label: __t('s.b90bc055'), primary: true, onClick: () => restart() },
          { label: __t('s.0687e9a0'), onClick: () => { th0 = 0.20; sTh0.set(0.20); restart(); } }
        ]);

        api.addReadout('th', __t('s.7913783e'));
        api.addReadout('s', __t('s.b1a1a9f1'));
        api.addReadout('Tlin', __t('s.dddf6e99'));
        api.addReadout('w0', __t('s.94889b6d'));

        function getParams() {
          const base = cases[caseKey];
          return {
            m: base.m, R: base.R,
            a: caseKey === 'gen' ? aCustom : base.a,
            IG: base.IG, g: base.g, c: damp
          };
        }

        function restart() {
          th = th0; om = 0; t = 0;
          history = [{ t: 0, th }];
        }

        function rk4Step(dt, p) {
          const accel = (ang, w) => {
            const IC = Math.max(1e-5, p.IG + p.m * (p.R * p.R - 2 * p.R * p.a * Math.cos(ang) + p.a * p.a));
            const num = -p.m * p.R * p.a * Math.sin(ang) * w * w - p.m * p.g * p.a * Math.sin(ang) - p.c * w;
            return num / IC;
          };
          const k1t = om, k1o = accel(th, om);
          const k2t = om + 0.5 * dt * k1o, k2o = accel(th + 0.5 * dt * k1t, om + 0.5 * dt * k1o);
          const k3t = om + 0.5 * dt * k2o, k3o = accel(th + 0.5 * dt * k2t, om + 0.5 * dt * k2o);
          const k4t = om + dt * k3o, k4o = accel(th + dt * k3t, om + dt * k3o);
          th += (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t);
          om += (dt / 6) * (k1o + 2 * k2o + 2 * k3o + k4o);
          t += dt;
        }

        function drawRolyBody(ctx, Rpx, apx, light) {
          ctx.save();
          if (caseKey === 'gen' || caseKey === 'c1') {
            // Glossy hemisphere base
            const bGrad = ctx.createRadialGradient(-Rpx * 0.28, Rpx * 0.22, 4, 0, Rpx * 0.2, Rpx * 1.1);
            if (caseKey === 'c1') {
              bGrad.addColorStop(0, '#fecaca'); bGrad.addColorStop(0.55, '#f87171'); bGrad.addColorStop(1, '#b91c1c');
            } else {
              bGrad.addColorStop(0, '#e0f2fe'); bGrad.addColorStop(0.55, '#38bdf8'); bGrad.addColorStop(1, '#0369a1');
            }
            ctx.beginPath(); ctx.arc(0, 0, Rpx, 0, Math.PI, false); ctx.closePath();
            ctx.fillStyle = bGrad; ctx.fill();
            ctx.strokeStyle = light ? '#1e293b' : '#e2e8f0'; ctx.lineWidth = 2; ctx.stroke();

            if (caseKey === 'gen') {
              // Upper dome seated flush at y = 0 (no floating gap)
              const hR = Rpx * 0.58;
              const hGrad = ctx.createRadialGradient(-hR * 0.28, -hR * 0.42, 2, 0, -hR * 0.12, hR * 1.18);
              hGrad.addColorStop(0, '#fef9c3'); hGrad.addColorStop(0.68, '#fde047'); hGrad.addColorStop(1, '#ca8a04');
              ctx.beginPath(); ctx.arc(0, 0, hR, Math.PI, 0, false); ctx.closePath();
              ctx.fillStyle = hGrad; ctx.fill();
              ctx.strokeStyle = light ? '#713f12' : '#fef08a'; ctx.lineWidth = 1.7; ctx.stroke();
              // Subtle collar seam line between head and base
              ctx.strokeStyle = light ? 'rgba(30,41,59,0.55)' : 'rgba(226,232,240,0.5)';
              ctx.lineWidth = 2.0;
              ctx.beginPath(); ctx.moveTo(-hR, 0); ctx.lineTo(hR, 0); ctx.stroke();
              // Friendly centered face details + rosy cheeks
              ctx.fillStyle = 'rgba(244,63,94,0.32)';
              ctx.beginPath(); ctx.arc(-hR * 0.44, -hR * 0.22, 4.2, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(hR * 0.44, -hR * 0.22, 4.2, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#0f172a';
              ctx.beginPath(); ctx.arc(-hR * 0.26, -hR * 0.36, 3.0, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(hR * 0.26, -hR * 0.36, 3.0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(-hR * 0.29, -hR * 0.39, 1.0, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(hR * 0.23, -hR * 0.39, 1.0, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.arc(0, -hR * 0.22, hR * 0.18, 0.2, Math.PI - 0.2); ctx.stroke();
            }
          } else if (caseKey === 'c2') {
            // Two solid hemispheres joined at E
            const g1 = ctx.createRadialGradient(-Rpx * 0.25, Rpx * 0.25, 4, 0, Rpx * 0.2, Rpx);
            g1.addColorStop(0, '#a7f3d0'); g1.addColorStop(0.6, '#10b981'); g1.addColorStop(1, '#047857');
            ctx.beginPath(); ctx.arc(0, 0, Rpx, 0, Math.PI, false); ctx.closePath();
            ctx.fillStyle = g1; ctx.fill(); ctx.strokeStyle = light ? '#064e3b' : '#a7f3d0'; ctx.lineWidth = 2; ctx.stroke();

            const g2 = ctx.createRadialGradient(-Rpx * 0.12, -Rpx * 0.2, 2, 0, 0, Rpx * 0.55);
            g2.addColorStop(0, '#fef08a'); g2.addColorStop(1, '#059669');
            ctx.beginPath(); ctx.arc(0, 0, Rpx * 0.5, Math.PI, 0, false); ctx.closePath();
            ctx.fillStyle = g2; ctx.fill(); ctx.stroke();
          } else {
            // 3-part roly-poly: hollow belly sphere + heavy bottom counterweight + top head shell
            ctx.beginPath(); ctx.arc(0, 0, Rpx, 0, Math.PI * 2);
            ctx.fillStyle = light ? 'rgba(192,132,252,0.22)' : 'rgba(192,132,252,0.28)';
            ctx.fill(); ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.6; ctx.stroke();
            // Heavy solid weight at bottom (r_i = R/4)
            const wiR = Rpx * 0.25;
            const wGrad = ctx.createRadialGradient(-wiR * 0.3, Rpx - wiR - wiR * 0.3, 1, 0, Rpx - wiR, wiR);
            wGrad.addColorStop(0, '#94a3b8'); wGrad.addColorStop(1, '#0f172a');
            ctx.beginPath(); ctx.arc(0, Rpx - wiR, wiR, 0, Math.PI * 2);
            ctx.fillStyle = wGrad; ctx.fill(); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.4; ctx.stroke();
            // Top hollow head sphere (r = R/2)
            const hR = Rpx * 0.5;
            ctx.beginPath(); ctx.arc(0, -Rpx - hR, hR, 0, Math.PI * 2);
            ctx.fillStyle = light ? 'rgba(216,180,254,0.35)' : 'rgba(168,85,247,0.35)';
            ctx.fill(); ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.2; ctx.stroke();
          }

          // Symmetry axis E -> G
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, apx); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#10b981'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(0, apx, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        return {
          reset() { caseKey = 'gen'; sCase.set('gen'); th0 = 0.8; sTh0.set(0.8); aCustom = 0.3; sA.set(0.6); damp = 0; sC.set(0); speed = 1; sSp.set(1); restart(); },
          onPointerDown(x, y) {
            if (!lastGeom) return;
            if (x < lastGeom.sceneW) {
              dragging = true;
              const newTh = clamp((x - lastGeom.startX) / Math.max(40, lastGeom.Rpx * 1.4), -1.15, 1.15);
              th0 = newTh; th = newTh; om = 0; t = 0; history = [{ t: 0, th }];
              sTh0.set(+newTh.toFixed(2));
            }
          },
          onPointerMove(x) {
            if (!dragging || !lastGeom) return;
            const newTh = clamp((x - lastGeom.startX) / Math.max(40, lastGeom.Rpx * 1.4), -1.15, 1.15);
            th0 = newTh; th = newTh; om = 0; t = 0; history = [{ t: 0, th }];
            sTh0.set(+newTh.toFixed(2));
          },
          onPointerUp() { dragging = false; },
          update(dt) {
            if (dragging) return;
            const p = getParams();
            const cdt = Math.min(dt, 0.04) * speed;
            const steps = 6;
            for (let i = 0; i < steps; i++) rk4Step(cdt / steps, p);
            history.push({ t, th });
            while (history.length > 0 && history[0].t < t - 10) history.shift();
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const p = getParams();
            const IC0 = p.IG + p.m * (p.R - p.a) * (p.R - p.a);
            const w0 = Math.sqrt((p.m * p.g * p.a) / IC0);
            const T0 = (2 * Math.PI) / w0;

            const wide = w >= 600;
            const sceneW = wide ? w * 0.60 : w;
            const startX = sceneW * 0.50;
            const groundY = h - 78;
            const Rpx = Math.min(82, Math.max(54, sceneW * 0.16, h * 0.19));
            const apx = (p.a / p.R) * Rpx;
            const xC = startX + Rpx * th;
            const eY = groundY - Rpx;
            lastGeom = { startX, sceneW, Rpx };

            // Ground floor hatching
            ctx.save();
            ctx.strokeStyle = light ? '#334155' : '#94a3b8'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(20, groundY); ctx.lineTo(sceneW - 20, groundY); ctx.stroke();
            ctx.strokeStyle = light ? 'rgba(71,85,105,0.22)' : 'rgba(148,163,184,0.18)'; ctx.lineWidth = 1.1;
            for (let gx = 24; gx < sceneW - 20; gx += 16) {
              ctx.beginPath(); ctx.moveTo(gx, groundY); ctx.lineTo(gx - 8, groundY + 10); ctx.stroke();
            }

            // Rolling distance segment s = OC = R·θ
            ctx.strokeStyle = col.violet; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(startX, groundY - 1); ctx.lineTo(xC, groundY - 1); ctx.stroke();
            const sDimY = groundY + 38;
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(startX, sDimY); ctx.lineTo(xC, sDimY); ctx.stroke();
            ctx.fillStyle = col.coral; ctx.beginPath(); ctx.arc(startX, groundY, 5, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, 'O', startX, groundY + 18, col.coral, false, 'center');
            drawLabel(ctx, `s = Rθ = ${fmt(Math.abs(p.R * th), 3)} m`, (startX + xC) / 2, sDimY + 15, col.violet, false, 'center');
            ctx.restore();

            // Draw rotated roly-poly body
            ctx.save();
            ctx.translate(xC, eY);
            ctx.rotate(th);
            drawRolyBody(ctx, Rpx, apx, light);
            ctx.restore();

            // World coordinates of G
            const gX = xC - apx * Math.sin(th);
            const gY = eY + apx * Math.cos(th);

            // Geometry & force overlays
            if (showGeom) {
              ctx.save();
              ctx.strokeStyle = col.muted; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
              ctx.beginPath(); ctx.moveTo(xC, Math.max(24, eY - Rpx - 34)); ctx.lineTo(xC, groundY); ctx.stroke();
              // Tilted symmetry ray upward
              ctx.strokeStyle = col.cyan;
              ctx.beginPath(); ctx.moveTo(xC, eY); ctx.lineTo(xC + Math.sin(th) * (Rpx + 28), eY - Math.cos(th) * (Rpx + 28)); ctx.stroke();
              ctx.setLineDash([]);

              // Right-triangle projection of EG: a·cosθ & a·sinθ
              if (Math.abs(th) > 0.08) {
                ctx.strokeStyle = col.coral; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(xC, eY); ctx.lineTo(xC, gY); ctx.stroke();
                ctx.strokeStyle = col.cyan;
                ctx.beginPath(); ctx.moveTo(xC, gY); ctx.lineTo(gX, gY); ctx.stroke();
              }

              // Angle θ arc at E
              if (Math.abs(th) > 0.03) {
                const aR = Math.min(48, Rpx * 0.65);
                const startA = -Math.PI / 2;
                ctx.strokeStyle = col.amber; ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.arc(xC, eY, aR, Math.min(startA, startA + th), Math.max(startA, startA + th));
                ctx.stroke();
                const ta = startA + th / 2;
                drawLabel(ctx, 'θ', xC + (aR + 14) * Math.cos(ta), eY + (aR + 14) * Math.sin(ta), col.amber, false, 'center');
              }

              // Gravity mg at G and Normal N at C
              drawArrow(ctx, gX, gY, gX, Math.min(groundY - 4, gY + 46), col.coral, 2.4, 7, 'mg', true);
              drawArrow(ctx, xC, groundY, xC, groundY - 42, col.accent, 2.2, 6.5, 'N', true);

              // Labels E, G, C
              ctx.fillStyle = col.cyan; ctx.beginPath(); ctx.arc(xC, eY, 5, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, 'E', xC - 14, eY - 6, col.cyan, false, 'right');
              drawLabel(ctx, 'G', gX - 14, gY + 4, col.accent, false, 'right');
              ctx.fillStyle = col.violet; ctx.beginPath(); ctx.arc(xC, groundY, 5, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, 'C', xC + 12, groundY - 12, col.violet, false, 'left');
              ctx.restore();
            }

            // Right-side live RK4 graph θ(t)
            if (wide) {
              const gx = sceneW + 8, gw = w - gx - 16, gy = 18, gh = h - 36;
              drawBoxPanel(ctx, gx, gy, gw, gh, __t('s.7f94141f'));
              const pl = gx + 42, pr = gx + gw - 14, pt = gy + 36, pb = gy + gh - 34;
              const pw = pr - pl, ph = pb - pt, cyP = (pt + pb) / 2;
              const tMax = Math.max(6, t), tMin = Math.max(0, tMax - 10);
              const thMax = Math.max(0.5, Math.abs(th0) * 1.25);

              ctx.save();
              ctx.font = '600 9.5px -apple-system, sans-serif';
              [-1, -0.5, 0, 0.5, 1].forEach(f => {
                const yy = cyP - f * (ph * 0.44);
                ctx.strokeStyle = f === 0 ? col.axis : col.grid;
                ctx.lineWidth = f === 0 ? 1.4 : 1;
                ctx.beginPath(); ctx.moveTo(pl, yy); ctx.lineTo(pr, yy); ctx.stroke();
                ctx.fillStyle = col.dim; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
                ctx.fillText(fmt(f * thMax, 1), pl - 6, yy);
              });
              ctx.strokeStyle = col.axis; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(pl, pt); ctx.lineTo(pl, pb); ctx.stroke();

              if (history.length > 1) {
                ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.4;
                ctx.beginPath();
                let started = false;
                for (let i = 0; i < history.length; i++) {
                  const ptH = history[i];
                  if (ptH.t < tMin) continue;
                  const pxPt = pl + ((ptH.t - tMin) / Math.max(0.01, tMax - tMin)) * pw;
                  const pyPt = cyP - clamp(ptH.th / thMax, -1.1, 1.1) * (ph * 0.44);
                  if (!started) { ctx.moveTo(pxPt, pyPt); started = true; }
                  else ctx.lineTo(pxPt, pyPt);
                }
                ctx.stroke();
              }
              drawLabel(ctx, 'θ (rad)', pl + 4, pt + 10, col.cyan, false, 'left');
              drawLabel(ctx, `t = ${fmt(t, 1)} s`, (pl + pr) / 2, pb + 18, col.dim, false, 'center');
              ctx.restore();
            }

            api.setReadout('th', `${fmt(th, 3)} rad`, col.cyan);
            api.setReadout('s', `${fmt(Math.abs(p.R * th), 3)} m`, col.violet);
            api.setReadout('Tlin', `${fmt(T0, 3)} s`, col.accent);
            api.setReadout('w0', `${fmt(w0, 2)} rad/s`, col.amber);
            api.setStatus(
              __t('s.db4a6948', cases[caseKey].name, fmt(T0, 3), fmt(th * 180 / Math.PI, 1), damp > 0 ? __t('s.03009cd2', fmt(damp, 2)) : __t('s.1770f093'))
            );
          }
        };
      }
    },
    {
      id: 'lc_oscillation', grade: 'DH', topic: __t('lc.topic'),
      title: __t('lc.title'),
      hint: __t('lc.hint'),
      formulas: [
        'ω₀ = 1 / √(LC),  T = 2π / ω₀,  f = 1 / T',
        'q₁(t) = q₀·cos(ω₀t) − (i₀/ω₀)·sin(ω₀t),  q₂(t) = −q₁(t)',
        'i(t) = −dq₁/dt = q₀·ω₀·sin(ω₀t) + i₀·cos(ω₀t),  u_AB(t) = q₁(t) / C',
        __t('lc.formula.const')
      ],
      guide: __t('lc.guide'),
      proof: __t('lc.proof'),
      create(api) {
        const CASES = {
          e: { qSign: 1, iSign: 0, title: __t('lc.case.e.title'), desc: __t('lc.case.e.desc') },
          f: { qSign: -1, iSign: 0, title: __t('lc.case.f.title'), desc: __t('lc.case.f.desc') },
          g: { qSign: 0, iSign: 1, title: __t('lc.case.g.title'), desc: __t('lc.case.g.desc') },
          h: { qSign: 0, iSign: -1, title: __t('lc.case.h.title'), desc: __t('lc.case.h.desc') },
          i: { qSign: 1, iSign: 1, title: __t('lc.case.i.title'), desc: __t('lc.case.i.desc') },
          j: { qSign: 1, iSign: -1, title: __t('lc.case.j.title'), desc: __t('lc.case.j.desc') },
          k: { qSign: -1, iSign: 1, title: __t('lc.case.k.title'), desc: __t('lc.case.k.desc') },
          l: { qSign: -1, iSign: -1, title: __t('lc.case.l.title'), desc: __t('lc.case.l.desc') }
        };

        let selectedCase = 'e';
        let L = 1.0, Cval = 1.0, Q0 = 1.0, I0 = 1.0, speed = 1.0;
        let showQ1 = true, showQ2 = true, showI = true, showU = true;
        let t = 0, flowProgress = 0, history = [];

        function getParams() {
          const Ls = Math.max(1e-9, L);
          const Cs = Math.max(1e-9, Cval);
          const Qs = Math.abs(Q0);
          const Is = Math.abs(I0);
          const c = CASES[selectedCase];
          const q0 = c.qSign * Qs;
          const i0 = c.iSign * Is;
          const omega = 1 / Math.sqrt(Ls * Cs);
          const T = (2 * Math.PI) / omega;
          const f = 1 / T;
          const Qm = Math.sqrt(q0 * q0 + (i0 / omega) * (i0 / omega));
          const Im = omega * Qm;
          return { L: Ls, C: Cs, Q0: Qs, I0: Is, q0, i0, omega, T, f, Qm, Im, c };
        }

        function stateAt(tt) {
          const p = getParams();
          const q = p.q0 * Math.cos(p.omega * tt) - (p.i0 / p.omega) * Math.sin(p.omega * tt);
          const i = p.q0 * p.omega * Math.sin(p.omega * tt) + p.i0 * Math.cos(p.omega * tt);
          const u = q / p.C;
          const W = (q * q) / (2 * p.C) + 0.5 * p.L * i * i;
          return { q, q2: -q, i, u, W };
        }

        function signed(x) {
          const v = Math.abs(x) < 1e-10 ? 0 : x;
          return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(3);
        }

        function resetSim() {
          t = 0;
          flowProgress = 0;
          const s = stateAt(0);
          history = [{ t: 0, q: s.q, q2: s.q2, i: s.i, u: s.u }];
        }

        // Controls
        const sCase = api.addSelect({
          label: __t('lc.ctrl.case'),
          value: selectedCase,
          options: [
            { value: 'e', label: 'e: q₁(0) = +Q₀, i(0) = 0' },
            { value: 'f', label: 'f: q₁(0) = −Q₀, i(0) = 0' },
            { value: 'g', label: 'g: q₁(0) = 0, i(0) = +I₀' },
            { value: 'h', label: 'h: q₁(0) = 0, i(0) = −I₀' },
            { value: 'i', label: 'i: q₁(0) = +Q₀, i(0) = +I₀' },
            { value: 'j', label: 'j: q₁(0) = +Q₀, i(0) = −I₀' },
            { value: 'k', label: 'k: q₁(0) = −Q₀, i(0) = +I₀' },
            { value: 'l', label: 'l: q₁(0) = −Q₀, i(0) = −I₀' }
          ],
          onChange: v => { selectedCase = v; resetSim(); }
        });
        const sL = api.addSlider({ label: __t('lc.ctrl.L'), min: 0.1, max: 5.0, step: 0.1, value: L, unit: 'H', onChange: v => { L = v; resetSim(); } });
        const sC = api.addSlider({ label: __t('lc.ctrl.C'), min: 0.1, max: 5.0, step: 0.1, value: Cval, unit: 'F', onChange: v => { Cval = v; resetSim(); } });
        const sQ0 = api.addSlider({ label: __t('lc.ctrl.Q0'), min: 0.0, max: 5.0, step: 0.1, value: Q0, unit: 'C', onChange: v => { Q0 = v; resetSim(); } });
        const sI0 = api.addSlider({ label: __t('lc.ctrl.I0'), min: 0.0, max: 5.0, step: 0.1, value: I0, unit: 'A', onChange: v => { I0 = v; resetSim(); } });
        const sSp = api.addSlider({ label: __t('lc.ctrl.speed'), min: 0.25, max: 5.0, step: 0.25, value: speed, unit: '×', onChange: v => { speed = v; } });

        api.addToggle({ label: __t('lc.ctrl.q1'), checked: true, onChange: v => { showQ1 = v; } });
        api.addToggle({ label: __t('lc.ctrl.q2'), checked: true, onChange: v => { showQ2 = v; } });
        api.addToggle({ label: __t('lc.ctrl.i'), checked: true, onChange: v => { showI = v; } });
        api.addToggle({ label: __t('lc.ctrl.u'), checked: true, onChange: v => { showU = v; } });

        api.addButtons([
          { label: __t('lc.ctrl.default'), onClick: () => {
            L = 1.0; Cval = 1.0; Q0 = 1.0; I0 = 1.0; speed = 1.0; selectedCase = 'e';
            sL.set(1.0); sC.set(1.0); sQ0.set(1.0); sI0.set(1.0); sSp.set(1.0); sCase.set('e');
            resetSim();
          }}
        ]);

        // Readouts (nhãn ngắn gọn để không bị cắt "...")
        api.addReadout('q1', __t('lc.ro.q1'));
        api.addReadout('q2', __t('lc.ro.q2'));
        api.addReadout('i', __t('lc.ro.i'));
        api.addReadout('uAB', __t('lc.ro.uAB'));
        api.addReadout('w0', __t('lc.ro.w0'));
        api.addReadout('T', __t('lc.ro.T'));
        api.addReadout('Im', __t('lc.ro.Im'));
        api.addReadout('W', __t('lc.ro.W'));

        // Arc-length table for moving current particles along the OPEN conductive wire ONLY
        // Starts at capacitor plate (1) (150, 195), goes through A -> L -> B, ends at plate (2) (150, 217).
        // NO particles ever pass across the gap or through the capacitor plates!
        function cubicPt(p0, p1, p2, p3, u) {
          const m = 1 - u;
          return {
            x: m * m * m * p0.x + 3 * m * m * u * p1.x + 3 * m * u * u * p2.x + u * u * u * p3.x,
            y: m * m * m * p0.y + 3 * m * m * u * p1.y + 3 * m * u * u * p2.y + u * u * u * p3.y
          };
        }

        const loopPts = [];
        const loopCum = [0];
        function pushPt(x, y) {
          if (loopPts.length > 0) {
            const prev = loopPts[loopPts.length - 1];
            const dist = Math.hypot(x - prev.x, y - prev.y);
            if (dist < 1e-6) return;
            loopCum.push(loopCum[loopCum.length - 1] + dist);
          }
          loopPts.push({ x, y });
        }
        function addLine(x1, y1, x2, y2, steps) {
          for (let k = 0; k <= steps; k++) {
            const u = k / steps;
            pushPt(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u);
          }
        }
        function addCoil(yStart, yEnd, steps) {
          const p0 = { x: 550, y: yStart };
          const p1 = { x: 582, y: yStart };
          const p2 = { x: 582, y: yEnd };
          const p3 = { x: 550, y: yEnd };
          for (let k = 0; k <= steps; k++) {
            const pt = cubicPt(p0, p1, p2, p3, k / steps);
            pushPt(pt.x, pt.y);
          }
        }

        // Open wire path: plate (1) -> top wire -> inductor L coils -> bottom wire -> plate (2)
        addLine(150, 185, 150, 108, 10);
        addLine(150, 108, 550, 108, 24);
        addLine(550, 108, 550, 140, 6);
        for (let k = 0; k < 6; k++) addCoil(140 + k * 25, 165 + k * 25, 12);
        addLine(550, 290, 550, 330, 6);
        addLine(550, 330, 150, 330, 24);
        addLine(150, 330, 150, 227, 12);
        const loopTotalLen = loopCum[loopCum.length - 1];

        function pointOnLoop(progress) {
          const norm = ((progress % 1) + 1) % 1;
          const s = norm * loopTotalLen;
          let lo = 0, hi = loopCum.length - 1;
          while (lo < hi - 1) {
            const mid = (lo + hi) >> 1;
            if (loopCum[mid] <= s) lo = mid; else hi = mid;
          }
          const seg = Math.max(1e-6, loopCum[hi] - loopCum[lo]);
          const u = (s - loopCum[lo]) / seg;
          return {
            x: loopPts[lo].x + (loopPts[hi].x - loopPts[lo].x) * u,
            y: loopPts[lo].y + (loopPts[hi].y - loopPts[lo].y) * u,
            norm
          };
        }

        function drawArrowHead(ctx, x1, y1, x2, y2, size, color) {
          const ang = Math.atan2(y2 - y1, x2 - x1);
          ctx.save();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - size * Math.cos(ang - 0.45), y2 - size * Math.sin(ang - 0.45));
          ctx.lineTo(x2 - size * Math.cos(ang + 0.45), y2 - size * Math.sin(ang + 0.45));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        resetSim();

        return {
          reset() { resetSim(); },
          update(dt) {
            const stepDt = Math.min(0.05, Math.max(0, dt));
            const p = getParams();
            t += stepDt * speed;

            const s = stateAt(t);
            const graphWindow = Math.max(12, Math.min(50.265, 8 * p.T));
            history.push({ t, q: s.q, q2: s.q2, i: s.i, u: s.u });
            if (history.length > 6000) history.shift();
            while (history.length > 2 && history[0].t < t - graphWindow * 1.05) {
              history.shift();
            }

            const ratio = p.Im > 1e-12 ? Math.min(1, Math.abs(s.i) / p.Im) : 0;
            if (ratio > 1e-5) {
              const dir = s.i >= 0 ? 1 : -1;
              flowProgress += dir * ratio * stepDt * 0.28 * Math.min(2.2, Math.sqrt(speed));
            }
          },
          draw(ctx, w, h) {
            const col = C();
            const isLight = col.light;
            const p = getParams();
            const s = stateAt(t);

            // Layout: top box = LC Circuit, bottom box = Time Graphs
            const padX = 14, padY = 12, gap = 10;
            const topH = Math.max(200, Math.round((h - padY * 2 - gap) * 0.54));
            const botY = padY + topH + gap;
            const botH = Math.max(150, h - botY - padY);
            const boxW = w - padX * 2;

            // --- TOP PANEL: SƠ ĐỒ MẠCH LC ---
            drawBoxPanel(ctx, padX, padY, boxW, topH, __t('lc.panel.circuit'));

            // Coordinate mapping from 700x420 logical space into the top panel
            const innerX = padX + 12, innerY = padY + 26;
            const innerW = boxW - 24, innerH = topH - 36;
            const scale = Math.min(innerW / 660, innerH / 320);
            const ox = innerX + (innerW - 700 * scale) / 2;
            const oy = innerY + (innerH - 410 * scale) / 2;
            const tx = x => ox + x * scale;
            const ty = y => oy + y * scale;

            const wireCol = isLight ? '#101820' : '#e2e8f0';
            const redCol = '#ef3030';
            const purpleCol = '#9333ea';
            const blueCol = '#1769e0';
            const greenCol = '#13a45b';

            // Main loop wires (capacitor gap between y=195 and y=217 stays OPEN!)
            ctx.save();
            ctx.strokeStyle = wireCol;
            ctx.lineWidth = Math.max(2.2, 3.2 * scale);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            ctx.moveTo(tx(150), ty(108)); ctx.lineTo(tx(550), ty(108)); ctx.lineTo(tx(550), ty(140));
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(tx(550), ty(290)); ctx.lineTo(tx(550), ty(330)); ctx.lineTo(tx(150), ty(330));
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(tx(150), ty(108)); ctx.lineTo(tx(150), ty(195));
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(tx(150), ty(217)); ctx.lineTo(tx(150), ty(330));
            ctx.stroke();

            // Nodes A and B
            ctx.fillStyle = wireCol;
            ctx.beginPath(); ctx.arc(tx(350), ty(108), Math.max(3.5, 5 * scale), 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(tx(350), ty(330), Math.max(3.5, 5 * scale), 0, Math.PI * 2); ctx.fill();

            ctx.font = `800 ${Math.max(13, Math.round(21 * scale))}px -apple-system, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = wireCol;
            ctx.fillText('A', tx(350), ty(80));
            ctx.fillText('B', tx(350), ty(358));

            // Vertical inductor L (6 half-loops = 3 clear coils matching reference)
            ctx.strokeStyle = wireCol;
            ctx.lineWidth = Math.max(3, 4.4 * scale);
            ctx.beginPath();
            ctx.moveTo(tx(550), ty(140));
            for (let k = 0; k < 6; k++) {
              const ys = 140 + k * 25;
              const ye = ys + 25;
              ctx.bezierCurveTo(tx(582), ty(ys), tx(582), ty(ye), tx(550), ty(ye));
            }
            ctx.stroke();
            ctx.fillStyle = wireCol;
            ctx.textAlign = 'left';
            ctx.fillText('L', tx(596), ty(216));

            // Moving current particles along the OPEN wire ONLY (never across capacitor gap!)
            const iRatio = p.Im > 1e-12 ? Math.min(1, Math.abs(s.i) / p.Im) : 0;
            const pAlpha = 0.25 + 0.75 * iRatio;
            ctx.save();
            for (let k = 0; k < 24; k++) {
              const pt = pointOnLoop(flowProgress + k / 24);
              // Fade out cleanly near both capacitor plate endpoints (norm near 0 or 1)
              const edgeDist = Math.min(pt.norm, 1 - pt.norm);
              if (edgeDist < 0.015) continue;
              const edgeFade = Math.min(1, edgeDist / 0.045);
              ctx.globalAlpha = pAlpha * edgeFade;

              const px = tx(pt.x), py = ty(pt.y);
              const rScale = 0.72 + 0.28 * iRatio;
              const rOuter = Math.max(2.6, (k % 2 === 0 ? 7.2 : 5.8) * scale * rScale);
              const rInner = Math.max(1.0, (k % 2 === 0 ? 2.3 : 1.8) * scale * rScale);

              ctx.fillStyle = 'rgba(239, 48, 48, 0.25)';
              ctx.beginPath(); ctx.arc(px, py, rOuter * 1.35, 0, Math.PI * 2); ctx.fill();

              ctx.fillStyle = redCol;
              ctx.beginPath(); ctx.arc(px, py, rOuter, 0, Math.PI * 2); ctx.fill();

              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(px, py, rInner, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            // Capacitor plates (1) and (2)
            ctx.strokeStyle = wireCol;
            ctx.lineWidth = Math.max(4, 6 * scale);
            ctx.lineCap = 'butt';
            ctx.beginPath();
            ctx.moveTo(tx(117), ty(195)); ctx.lineTo(tx(183), ty(195));
            ctx.moveTo(tx(117), ty(217)); ctx.lineTo(tx(183), ty(217));
            ctx.stroke();

            ctx.font = `800 ${Math.max(11, Math.round(16 * scale))}px -apple-system, sans-serif`;
            ctx.fillStyle = col.dim;
            ctx.textAlign = 'right';
            ctx.fillText('(1)', tx(106), ty(188));
            ctx.fillText('(2)', tx(106), ty(236));
            ctx.font = `800 ${Math.max(13, Math.round(21 * scale))}px -apple-system, sans-serif`;
            ctx.fillStyle = wireCol;
            ctx.textAlign = 'left';
            ctx.fillText('C', tx(196), ty(210));

            // Dynamic charges on plates (1) and (2)
            const qRatio = Math.min(1, Math.abs(s.q) / Math.max(1e-9, p.Qm));
            const chargeCount = Math.round(qRatio * 7);
            const signTop = s.q >= 0 ? '+' : '−';
            const signBot = s.q >= 0 ? '−' : '+';
            const colTop = s.q >= 0 ? redCol : blueCol;
            const colBot = s.q >= 0 ? blueCol : redCol;
            ctx.font = `800 ${Math.max(10, Math.round(14.5 * scale))}px -apple-system, sans-serif`;
            ctx.textAlign = 'center';
            for (let k = 0; k < chargeCount; k++) {
              const cx = 150 + (k - (chargeCount - 1) / 2) * 9.5;
              ctx.fillStyle = colTop;
              ctx.fillText(signTop, tx(cx), ty(182));
              ctx.fillStyle = colBot;
              ctx.fillText(signBot, tx(cx), ty(233));
            }

            // Dynamic current direction arrows (top wire & beside inductor)
            const ax1 = s.i >= 0 ? 185 : 275;
            const ax2 = s.i >= 0 ? 275 : 185;
            ctx.strokeStyle = redCol;
            ctx.lineWidth = Math.max(2.6, 3.8 * scale);
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(tx(ax1), ty(108)); ctx.lineTo(tx(ax2), ty(108)); ctx.stroke();
            drawArrowHead(ctx, tx(ax1), ty(108), tx(ax2), ty(108), Math.max(7, 10 * scale), redCol);
            ctx.fillStyle = redCol;
            ctx.font = `800 ${Math.max(13, Math.round(21 * scale))}px -apple-system, sans-serif`;
            ctx.fillText('i', tx(230), ty(83));

            if (s.i >= 0) {
              ctx.beginPath(); ctx.moveTo(tx(585), ty(136)); ctx.lineTo(tx(585), ty(168)); ctx.stroke();
              drawArrowHead(ctx, tx(585), ty(136), tx(585), ty(168), Math.max(6, 9 * scale), redCol);
            } else {
              ctx.beginPath(); ctx.moveTo(tx(524), ty(290)); ctx.lineTo(tx(524), ty(258)); ctx.stroke();
              drawArrowHead(ctx, tx(524), ty(290), tx(524), ty(258), Math.max(6, 9 * scale), redCol);
            }

            // Corner legend badge & physics check pill
            ctx.textAlign = 'right';
            ctx.font = '700 11px -apple-system, sans-serif';
            ctx.fillStyle = redCol;
            ctx.fillText(__t('lc.legend.flow'), padX + boxW - 14, padY + 20);

            if (boxW >= 420) {
              const items = [
                ['q', { sub: '1' }, '+q', { sub: '2' }, '=0'],
                ['u', { sub: 'AB' }, '=q', { sub: '1' }, '/C'],
                ['dq', { sub: '1' }, '/dt=−i'],
                ['W=const']
              ];
              let cxCheck = padX + 14;
              const cyCheck = padY + topH - 12;
              items.forEach(toks => {
                if (window.DrawKit) {
                  const tw = DrawKit.subText(ctx, toks, cxCheck, cyCheck, { color: col.dim, size: 10.5, weight: '600' });
                  DrawKit.icon(ctx, 'check', cxCheck + tw + 8, cyCheck, 9.5, '#10b981');
                  cxCheck += tw + 22;
                } else {
                  ctx.textAlign = 'left';
                  ctx.font = '600 11px -apple-system, sans-serif';
                  ctx.fillStyle = col.dim;
                  ctx.fillText('q1+q2=0  uAB=q1/C  dq1/dt=-i  W=const', cxCheck, cyCheck);
                }
              });

              ctx.textAlign = 'right';
              ctx.fillStyle = isLight ? '#1e3a5f' : '#cbd5e1';
              ctx.fillText(`${p.c.title}: ${p.c.desc}`, padX + boxW - 14, padY + topH - 12);
            }
            ctx.restore();

            // --- BOTTOM PANEL: ĐỒ THỊ ĐA ĐẠI LƯỢNG ---
            drawBoxPanel(ctx, padX, botY, boxW, botH, __t('lc.panel.graph'));

            const gLeft = padX + 86;
            const gRight = padX + boxW - 18;
            const gTop = botY + 34;
            const gBot = botY + botH - 24;
            const gW = Math.max(60, gRight - gLeft);
            const gH = Math.max(40, gBot - gTop);
            const y0 = gTop + gH / 2;

            const graphWindow = Math.max(12, Math.min(50.265, 8 * p.T));
            const tMax = Math.max(graphWindow, t);
            const tMin = tMax - graphWindow;

            const scales = {
              q: Math.max(p.Qm, 1e-9),
              q2: Math.max(p.Qm, 1e-9),
              i: Math.max(p.Im, 1e-9),
              u: Math.max(p.Qm / p.C, 1e-9)
            };

            ctx.save();
            // Grid
            ctx.strokeStyle = col.grid;
            ctx.lineWidth = 1;
            for (let k = 0; k <= 4; k++) {
              const yy = gTop + (gH * k) / 4;
              ctx.beginPath(); ctx.moveTo(gLeft, yy); ctx.lineTo(gRight, yy); ctx.stroke();
            }
            for (let k = 0; k <= 8; k++) {
              const xx = gLeft + (gW * k) / 8;
              ctx.beginPath(); ctx.moveTo(xx, gTop); ctx.lineTo(xx, gBot); ctx.stroke();
            }

            // Zero line
            ctx.strokeStyle = col.axis;
            ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.moveTo(gLeft, y0); ctx.lineTo(gRight, y0); ctx.stroke();
            ctx.setLineDash([]);

            // Clip curves to plot area
            ctx.save();
            ctx.beginPath(); ctx.rect(gLeft, gTop - 4, gW, gH + 8); ctx.clip();

            const drawCurve = (key, color, lw) => {
              if (history.length < 2) return;
              ctx.strokeStyle = color;
              ctx.lineWidth = lw;
              ctx.beginPath();
              let started = false;
              for (let k = 0; k < history.length; k++) {
                const d = history[k];
                if (d.t < tMin - 0.1) continue;
                const x = gLeft + ((d.t - tMin) / graphWindow) * gW;
                const y = y0 - (d[key] / scales[key]) * (gH * 0.43);
                if (!started) { ctx.moveTo(x, y); started = true; }
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
            };

            if (showQ1) drawCurve('q', redCol, 2.7);
            if (showQ2) drawCurve('q2', purpleCol, 2.4);
            if (showI) drawCurve('i', blueCol, 2.2);
            if (showU) drawCurve('u', greenCol, 2.0);
            ctx.restore();

            // Current-time cursor & live dots
            const cursorX = gLeft + clamp((t - tMin) / graphWindow, 0, 1) * gW;
            ctx.strokeStyle = isLight ? '#475569' : '#94a3b8';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 4]);
            ctx.beginPath(); ctx.moveTo(cursorX, gTop); ctx.lineTo(cursorX, gBot); ctx.stroke();
            ctx.setLineDash([]);

            const dots = [
              { show: showQ1, key: 'q', color: redCol },
              { show: showQ2, key: 'q2', color: purpleCol },
              { show: showI, key: 'i', color: blueCol },
              { show: showU, key: 'u', color: greenCol }
            ];
            dots.forEach(d => {
              if (!d.show) return;
              const y = y0 - (s[d.key] / scales[d.key]) * (gH * 0.43);
              ctx.fillStyle = d.color;
              ctx.beginPath(); ctx.arc(cursorX, y, 4.2, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
            });

            // Left amplitude labels
            ctx.font = '600 9.5px -apple-system, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = redCol;
            ctx.fillText(`q₁,q₂: ±${scales.q.toPrecision(3)}C`, padX + 10, gTop + 9);
            ctx.fillStyle = blueCol;
            ctx.fillText(`i: ±${scales.i.toPrecision(3)}A`, padX + 10, gTop + 23);
            ctx.fillStyle = greenCol;
            ctx.fillText(`u: ±${scales.u.toPrecision(3)}V`, padX + 10, gTop + 37);

            ctx.fillStyle = col.dim;
            ctx.textAlign = 'right';
            ctx.fillText('0', gLeft - 6, y0);

            // Top-right legend items
            const legItems = [
              { show: showQ1, label: 'q₁(t)', color: redCol },
              { show: showQ2, label: 'q₂(t)', color: purpleCol },
              { show: showI, label: 'i(t)', color: blueCol },
              { show: showU, label: 'uAB(t)', color: greenCol }
            ];
            let lx = padX + boxW - 14;
            ctx.font = '700 10.5px -apple-system, sans-serif';
            ctx.textAlign = 'right';
            for (let k = legItems.length - 1; k >= 0; k--) {
              const item = legItems[k];
              ctx.save();
              ctx.globalAlpha = item.show ? 1 : 0.35;
              ctx.fillStyle = item.color;
              ctx.fillText(item.label, lx, botY + 18);
              const tw = ctx.measureText(item.label).width;
              ctx.fillRect(lx - tw - 16, botY + 16.5, 12, 3);
              lx -= tw + 26;
              ctx.restore();
            }

            // Bottom time axis label
            ctx.fillStyle = col.dim;
            ctx.font = '600 10px -apple-system, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`t = ${fmt(t, 2)} s  (${__t('lc.window')} ${fmt(tMin, 1)}–${fmt(tMax, 1)} s)`, (gLeft + gRight) / 2, botY + botH - 10);
            ctx.restore();

            // Readouts & status
            api.setReadout('q1', `${signed(s.q)} C`, redCol);
            api.setReadout('q2', `${signed(s.q2)} C`, purpleCol);
            api.setReadout('i', `${signed(s.i)} A`, blueCol);
            api.setReadout('uAB', `${signed(s.u)} V`, greenCol);
            api.setReadout('w0', `${fmt(p.omega, 3)} rad/s`, col.amber);
            api.setReadout('T', `${fmt(p.T, 3)} s`, col.accent);
            api.setReadout('Im', `${fmt(p.Im, 3)} A`, blueCol);
            api.setReadout('W', `${fmt(s.W, 3)} J`, greenCol);

            const plateState = Math.abs(s.q) < 1e-6 ? __t('lc.st.neutral') : (s.q > 0 ? __t('lc.st.pos') : __t('lc.st.neg'));
            const iState = Math.abs(s.i) < 1e-6 ? __t('lc.st.i0') : (s.i > 0 ? __t('lc.st.iAB') : __t('lc.st.iBA'));
            api.setStatus(`${p.c.title} · ${plateState} · ${iState} · f = ${fmt(p.f, 3)} Hz`);
          }
        };
      }
    },
    {
      id: 'phase_group_vel', grade: 'DH', topic: __t('pgv.topic'),
      title: __t('pgv.title'),
      freeTime: true, tlMax: 60,
      hint: __t('pgv.hint'),
      formulas: [
        'vₚ = ω_tb / k_tb = λ·f',
        'v_g = dω/dk ≈ Δω/Δk = vₚ − λ·(dvₚ/dλ)',
        'u(x,t) = 2A·cos[½(Δω·t − Δk·x)]·cos(ω_tb·t − k_tb·x)'
      ],
      guide: __t('pgv.guide'),
      proof: __t('pgv.proof'),
      create(api) {
        const TWO_PI = Math.PI * 2;
        const WAVE_COLORS = [
          '#2563eb', '#e11d48', '#059669', '#d97706', '#7c3aed',
          '#0891b2', '#db2777', '#4f46e5', '#65a30d', '#ea580c'
        ];

        let mode = 'two'; // 'two' | 'multi' | 'pulse'
        let N = 2;
        let A = 1.5;
        let t = 0;
        let simSpeed = 1.0;
        let xSpan = 55;
        let followCam = false;
        let showCarrier = true;
        let showEnvelope = true;
        let showPointA = true;
        let showPointB = true;
        let baseX0 = 0;

        let waves = [];

        function setWaveFromKW(o, k, w) {
          const safeK = Math.max(0.05, k);
          const safeW = Math.max(0.15, w);
          o.k = safeK;
          o.w = safeW;
          o.v = safeW / safeK;
          o.f = safeW / TWO_PI;
          o.lambda = TWO_PI / safeK;
          o.dir = 1;
        }

        function setupPresetWaves(presetType) {
          waves = [];
          const k0 = 1.10, dk = 0.22, v0 = 4.50;
          const w0 = k0 * v0;
          let vg = 0.6 * v0;
          if (presetType === 'non') vg = v0;
          else if (presetType === 'anomalous') vg = 1.3 * v0;
          for (let i = 0; i < 10; i++) {
            const ki = k0 + i * dk;
            const wi = w0 + vg * (ki - k0);
            const obj = { k: ki, w: wi, v: wi / ki, f: wi / TWO_PI, lambda: TWO_PI / ki, dir: 1 };
            waves.push(obj);
          }
        }

        function analyzePhysics() {
          const activeCount = mode === 'pulse' ? 8 : N;
          const active = waves.slice(0, activeCount);
          const w1 = active[0].w, k1 = active[0].k;
          const w2 = active[1].w, k2 = active[1].k;
          let wAvg = 0.5 * (w1 + w2), kAvg = 0.5 * (k1 + k2);
          if (activeCount > 2) {
            let sw = 0, sk = 0;
            for (let i = 0; i < activeCount; i++) { sw += active[i].w; sk += active[i].k; }
            wAvg = sw / activeCount; kAvg = sk / activeCount;
          }
          const vp = Math.abs(kAvg) > 1e-5 ? wAvg / kAvg : active[0].v;
          const dw = w2 - w1;
          const dk = k2 - k1;
          const vg = Math.abs(dk) > 1e-4 ? dw / dk : 0;
          const xA = baseX0 + vp * t;
          const xB = baseX0 + vg * t;
          return { activeCount, active, wAvg, kAvg, dw, dk, vp, vg, xA, xB };
        }

        function syncCoupledSliders() {
          const info = analyzePhysics();
          sVp.set(clamp(+info.vp.toFixed(2), 0.5, 15.0));
          sVg.set(clamp(+info.vg.toFixed(2), -5.0, 15.0));
          sDk.set(clamp(+info.dk.toFixed(2), 0.05, 0.8));
          sDw.set(clamp(+info.dw.toFixed(2), -2.0, 4.0));
        }

        function applyCompositeVp(vpNew) {
          const n = mode === 'pulse' ? 8 : N;
          const info = analyzePhysics();
          const vgCur = Number.isFinite(info.vg) ? info.vg : vpNew;
          const k1 = waves[0].k;
          let dk = (waves[n - 1].k - k1) / Math.max(1, n - 1);
          if (Math.abs(dk) < 1e-4) dk = 0.22;
          let sumK = 0;
          for (let i = 0; i < n; i++) sumK += waves[i].k;
          const kAvg = sumK / n;
          const wAvgNew = Math.max(0.25, vpNew * kAvg);
          for (let j = 0; j < 10; j++) {
            const kj = j < n ? waves[j].k : Math.max(0.05, k1 + j * dk);
            const wj = Math.max(0.2, wAvgNew + vgCur * (kj - kAvg));
            setWaveFromKW(waves[j], kj, wj);
          }
        }

        function applyCompositeVg(vgNew) {
          const n = mode === 'pulse' ? 8 : N;
          const info = analyzePhysics();
          const vpCur = Number.isFinite(info.vp) && Math.abs(info.vp) > 0.1 ? Math.abs(info.vp) : 4.0;
          const k1 = waves[0].k;
          let dk = (waves[n - 1].k - k1) / Math.max(1, n - 1);
          if (Math.abs(dk) < 1e-4) dk = 0.22;
          let sumK = 0;
          for (let i = 0; i < n; i++) sumK += waves[i].k;
          const kAvg = sumK / n;
          const wAvg = Math.max(0.25, vpCur * kAvg);
          for (let j = 0; j < 10; j++) {
            const kj = j < n ? waves[j].k : Math.max(0.05, k1 + j * dk);
            const wj = Math.max(0.2, wAvg + vgNew * (kj - kAvg));
            setWaveFromKW(waves[j], kj, wj);
          }
        }

        function applySpacing(newDk, newDw) {
          const n = mode === 'pulse' ? 8 : N;
          let sumK = 0, sumW = 0;
          for (let i = 0; i < n; i++) { sumK += waves[i].k; sumW += waves[i].w; }
          const kAvg = sumK / n, wAvg = sumW / n, half = (n - 1) / 2;
          const dkMax = Math.max(0.05, Math.min(0.8, (kAvg - 0.1) / Math.max(0.5, half)));
          const dwLim = Math.max(0, (wAvg - 0.3) / Math.max(0.5, half));
          const dk = clamp(newDk, 0.05, dkMax);
          const dw = clamp(newDw, Math.max(-2, -dwLim), Math.min(4, dwLim));
          const k0 = kAvg - half * dk, w0 = wAvg - half * dw;
          for (let j = 0; j < 10; j++) {
            setWaveFromKW(waves[j], k0 + j * dk, w0 + j * dw);
          }
        }

        // Helper: measure & draw text containing real lowered subscripts (`[text, sub]`)
        function measureSubTokens(ctx, tokens, basePx, weight, family) {
          const subPx = Math.max(7.5, basePx * 0.72);
          let total = 0;
          for (const tk of tokens) {
            if (typeof tk === 'string') {
              ctx.font = `${weight} ${basePx}px ${family}`;
              total += ctx.measureText(tk).width;
            } else {
              ctx.font = `${weight} ${subPx}px ${family}`;
              total += ctx.measureText(tk.sub).width;
            }
          }
          return total;
        }
        function drawSubTokens(ctx, tokens, x, y, basePx, weight, family, color, align = 'left') {
          const subPx = Math.max(7.5, basePx * 0.72);
          const total = measureSubTokens(ctx, tokens, basePx, weight, family);
          let cx = align === 'center' ? x - total / 2 : (align === 'right' ? x - total : x);
          ctx.fillStyle = color;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          for (const tk of tokens) {
            if (typeof tk === 'string') {
              ctx.font = `${weight} ${basePx}px ${family}`;
              ctx.fillText(tk, cx, y);
              cx += ctx.measureText(tk).width;
            } else {
              ctx.font = `${weight} ${subPx}px ${family}`;
              ctx.fillText(tk.sub, cx, y + basePx * 0.28);
              cx += ctx.measureText(tk.sub).width;
            }
          }
          return total;
        }

        function drawPillText(ctx, text, x, y, color, bgFill, align = 'center', font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif') {
          ctx.save();
          ctx.font = font;
          const tw = ctx.measureText(text).width;
          const px = 4, ph = 13;
          const bx = align === 'center' ? x - tw / 2 - px : (align === 'right' ? x - tw - px : x - px);
          const by = y - ph / 2;
          ctx.fillStyle = bgFill;
          drawRoundRect(ctx, bx, by, tw + px * 2, ph, 3.5);
          ctx.fill();
          ctx.fillStyle = color;
          ctx.textAlign = align;
          ctx.textBaseline = 'middle';
          ctx.fillText(text, x, y + 0.5);
          ctx.restore();
        }

        setupPresetWaves('normal');

        // Controls
        const sMode = api.addSelect({
          label: __t('pgv.ctrl.mode'),
          value: mode,
          options: [
            { value: 'two', label: __t('pgv.mode.two') },
            { value: 'multi', label: __t('pgv.mode.multi') },
            { value: 'pulse', label: __t('pgv.mode.pulse') }
          ],
          onChange: v => {
            mode = v;
            if (v === 'two') { N = 2; sN.set(2); }
            else if (v === 'multi' && N < 3) { N = 4; sN.set(4); }
            syncCoupledSliders();
          }
        });
        const sN = api.addSlider({
          label: __t('pgv.ctrl.N'), min: 2, max: 10, step: 1, value: N,
          onChange: v => {
            N = Math.round(v);
            mode = N === 2 ? 'two' : 'multi';
            sMode.set(mode);
            syncCoupledSliders();
          }
        });
        api.addSlider({ label: __t('pgv.ctrl.A'), min: 0.5, max: 3.0, step: 0.1, value: A, onChange: v => { A = v; } });
        const sVp = api.addSlider({ label: __t('pgv.ctrl.vp'), min: 0.5, max: 15.0, step: 0.05, value: 4.09, unit: 'm/s', onChange: v => { applyCompositeVp(v); } });
        const sVg = api.addSlider({ label: __t('pgv.ctrl.vg'), min: -5.0, max: 15.0, step: 0.05, value: 2.70, unit: 'm/s', onChange: v => { applyCompositeVg(v); } });
        const sDk = api.addSlider({ label: __t('pgv.ctrl.dk'), min: 0.05, max: 0.80, step: 0.01, value: 0.22, unit: 'rad/m', onChange: v => { applySpacing(v, analyzePhysics().dw); } });
        const sDw = api.addSlider({ label: __t('pgv.ctrl.dw'), min: -2.0, max: 4.0, step: 0.01, value: 0.59, unit: 'rad/s', onChange: v => { applySpacing(analyzePhysics().dk, v); } });
        api.addSlider({ label: __t('pgv.ctrl.xspan'), min: 20, max: 130, step: 5, value: xSpan, unit: 'm', onChange: v => { xSpan = v; } });
        api.addSlider({ label: __t('pgv.ctrl.speed'), min: 0.1, max: 3.0, step: 0.1, value: simSpeed, unit: '×', onChange: v => { simSpeed = v; } });

        api.addToggle({ label: __t('pgv.ctrl.carrier'), checked: true, onChange: v => { showCarrier = v; } });
        api.addToggle({ label: __t('pgv.ctrl.env'), checked: true, onChange: v => { showEnvelope = v; } });
        api.addToggle({ label: __t('pgv.ctrl.ptA'), checked: true, onChange: v => { showPointA = v; } });
        api.addToggle({ label: __t('pgv.ctrl.ptB'), checked: true, onChange: v => { showPointB = v; } });
        api.addToggle({ label: __t('pgv.ctrl.follow'), checked: false, onChange: v => { followCam = v; } });

        api.addButtons([
          { label: __t('pgv.btn.sync'), primary: true, onClick: () => { t = 0; baseX0 = 0; } },
          { label: __t('pgv.btn.non'), onClick: () => { setupPresetWaves('non'); t = 0; baseX0 = 0; syncCoupledSliders(); } },
          { label: __t('pgv.btn.normal'), onClick: () => { setupPresetWaves('normal'); t = 0; baseX0 = 0; syncCoupledSliders(); } },
          { label: __t('pgv.btn.anomalous'), onClick: () => { setupPresetWaves('anomalous'); t = 0; baseX0 = 0; syncCoupledSliders(); } }
        ]);

        // Readouts with true HTML subscripts
        api.addReadout('vp', __t('pgv.ro.vp'));
        api.addReadout('vg', __t('pgv.ro.vg'));
        api.addReadout('xA', __t('pgv.ro.xA'));
        api.addReadout('xB', __t('pgv.ro.xB'));
        api.addReadout('wavg', 'ω<sub>tb</sub>');
        api.addReadout('kavg', 'k<sub>tb</sub>');
        api.addReadout('dw', 'Δω');
        api.addReadout('dk', 'Δk');

        syncCoupledSliders();

        function drawGrid(ctx, gx, gy, gw, gh, xMin, xMax, yMax, isLight, col, yTickVal) {
          const toX = x => gx + ((x - xMin) / (xMax - xMin)) * gw;
          const midY = gy + gh * 0.54;
          const usableH = gh * 0.36;
          const toY = y => midY - (y / yMax) * usableH;

          const span = xMax - xMin;
          const stepX = span > 70 ? 10 : (span < 30 ? 2 : 5);
          const firstMaj = Math.floor(xMin / stepX) * stepX;

          ctx.save();
          ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();

          // Subtle grid lines
          ctx.strokeStyle = col.grid;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let mx = firstMaj; mx <= xMax; mx += stepX) {
            const px = toX(mx);
            ctx.moveTo(px, gy); ctx.lineTo(px, gy + gh);
          }
          const yStep = yMax / 2;
          for (let n = -2; n <= 2; n++) {
            if (n === 0) continue;
            const py = toY(n * yStep);
            ctx.moveTo(gx, py); ctx.lineTo(gx + gw, py);
          }
          ctx.stroke();

          // Main X axis
          ctx.strokeStyle = col.axis;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(gx, midY); ctx.lineTo(gx + gw, midY); ctx.stroke();

          // Y axis at x = 0 if visible
          const x0px = toX(0);
          if (x0px >= gx - 1 && x0px <= gx + gw + 1) {
            ctx.strokeStyle = isLight ? '#475569' : '#94a3b8';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x0px, gy); ctx.lineTo(x0px, gy + gh); ctx.stroke();
          }

          ctx.restore();
          return { toX, toY, midY, firstMaj, stepX, x0px, yTickVal };
        }

        function drawGridLabels(ctx, gx, gy, gw, gh, xMin, xMax, grid, isLight, col) {
          const pillBg = isLight ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.82)';
          const x0px = grid.x0px;
          const midY = grid.midY;

          // Y-axis header & O
          if (x0px >= gx + 2 && x0px <= gx + gw - 16) {
            drawPillText(ctx, 'y', x0px + 10, gy + 10, col.dim, pillBg, 'center', 'italic 700 10.5px "Times New Roman", serif');
            drawPillText(ctx, 'O', x0px - 10, midY + 11, col.dim, pillBg, 'center', 'italic 700 10px "Times New Roman", serif');
            // Amplitude reference ticks on Y axis
            if (grid.yTickVal > 0) {
              const yPos = grid.toY(grid.yTickVal);
              const yNeg = grid.toY(-grid.yTickVal);
              const tLbl = grid.yTickVal === A ? 'A' : (grid.yTickVal === 2 * A ? '2A' : fmt(grid.yTickVal, 1));
              drawPillText(ctx, `+${tLbl}`, x0px - 14, yPos, col.dim, pillBg, 'right', '600 9px "Be Vietnam Pro", system-ui, sans-serif');
              drawPillText(ctx, `−${tLbl}`, x0px - 14, yNeg, col.dim, pillBg, 'right', '600 9px "Be Vietnam Pro", system-ui, sans-serif');
            }
          }

          // X ticks (skip 0 to avoid overlapping O, keep clear of right arrow)
          for (let lx = grid.firstMaj; lx <= xMax; lx += grid.stepX) {
            if (Math.abs(lx) < 1e-4) continue;
            const lpx = grid.toX(lx);
            if (lpx > gx + 22 && lpx < gx + gw - 44) {
              drawPillText(ctx, `${lx.toFixed(0)}m`, lpx, midY + 13, col.dim, pillBg, 'center', '600 9px "Be Vietnam Pro", system-ui, sans-serif');
            }
          }
          drawPillText(ctx, 'x (m)', gx + gw - 20, midY - 11, col.dim, pillBg, 'right', '600 9.5px "Be Vietnam Pro", system-ui, sans-serif');
          if (window.DrawKit) DrawKit.arrow(ctx, gx + gw - 17, midY - 11, gx + gw - 5, midY - 11, { color: col.dim, lineWidth: 1.2, headSize: 4.5 });
        }

        function computeMarkerBox(ctx, sx, sy, tokens, gx, gw, gy, placeBelow) {
          const family = '"Be Vietnam Pro", system-ui, sans-serif';
          const tw = measureSubTokens(ctx, tokens, 10.5, '700', family);
          const bw = tw + 16;
          const bh = 21;
          const bx = clamp(sx - bw / 2, gx + 4, gx + gw - bw - 4);
          let by = placeBelow ? sy + 14 : sy - 31;
          if (!placeBelow && by < gy + 4) by = sy + 14;
          return { bx, by, bw, bh };
        }

        function drawMarker(ctx, sx, sy, color, tokens, vel, box, isLight, isSecondary) {
          ctx.save();
          if (isSecondary) {
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.36;
            ctx.beginPath(); ctx.arc(sx, sy, 3.8, 0, TWO_PI); ctx.fill();
            ctx.restore();
            return;
          }

          // Halo
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.22;
          ctx.beginPath(); ctx.arc(sx, sy, 12.5, 0, TWO_PI); ctx.fill();
          ctx.globalAlpha = 1;

          // Velocity arrow
          if (Math.abs(vel) > 0.05) {
            const dir = vel >= 0 ? 1 : -1;
            const arrowLen = Math.min(54, Math.max(20, Math.abs(vel) * 6.5)) * dir;
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + arrowLen, sy); ctx.stroke();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(sx + arrowLen, sy);
            ctx.lineTo(sx + arrowLen - 7 * dir, sy - 4.2);
            ctx.lineTo(sx + arrowLen - 7 * dir, sy + 4.2);
            ctx.closePath(); ctx.fill();
          }

          // Core circle
          ctx.fillStyle = color;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(sx, sy, 6.2, 0, TWO_PI); ctx.fill(); ctx.stroke();

          if (tokens && box) {
            ctx.shadowColor = isLight ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.45)';
            ctx.shadowBlur = 6;
            ctx.shadowOffsetY = 2;
            ctx.fillStyle = isLight ? 'rgba(255,255,255,0.96)' : 'rgba(15,23,42,0.92)';
            drawRoundRect(ctx, box.bx, box.by, box.bw, box.bh, 6);
            ctx.fill();
            ctx.shadowColor = 'transparent';
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.4;
            ctx.stroke();

            const family = '"Be Vietnam Pro", system-ui, sans-serif';
            drawSubTokens(ctx, tokens, box.bx + box.bw / 2, box.by + box.bh / 2, 10.5, '700', family, color, 'center');
          }
          ctx.restore();
        }

        return {
          reset() { t = 0; baseX0 = 0; },
          update(dt) {
            const stepDt = Math.min(0.05, Math.max(0, dt));
            t += stepDt * simSpeed;
          },
          draw(ctx, w, h) {
            const col = C();
            const isLight = col.light;
            const info = analyzePhysics();
            const family = '"Be Vietnam Pro", system-ui, sans-serif';

            const xMin = followCam ? info.xB - xSpan * 0.45 : -xSpan * 0.08;
            const xMax = followCam ? info.xB + xSpan * 0.55 : xSpan * 0.92;
            const spanV = xMax - xMin;

            // Displayed periodic positions
            const lamC = Math.abs(info.kAvg) > 1e-4 ? TWO_PI / Math.abs(info.kAvg) : spanV;
            const SA = Math.max(1, Math.floor(spanV / lamC)) * lamC;
            const dispXA = followCam ? info.xA : (xMin + (((info.xA - xMin) % SA) + SA) % SA);

            let Lenv = Math.abs(info.dk) > 1e-4 ? TWO_PI / Math.abs(info.dk) : Infinity;
            if (mode === 'pulse') Lenv = xSpan;

            let dispXB = info.xB;
            const peaksB = [];
            if (Number.isFinite(Lenv) && Lenv > 1e-3) {
              const SB = Math.max(1, Math.floor(spanV / Lenv)) * Lenv;
              dispXB = followCam ? info.xB : (xMin + (((info.xB - xMin) % SB) + SB) % SB);
              const p0 = xMin + (((info.xB - xMin) % Lenv) + Lenv) % Lenv;
              for (let pp = p0; pp <= xMax + 1e-9; pp += Lenv) peaksB.push(pp);
              if (peaksB.length > 10) { peaksB.length = 0; peaksB.push(dispXB); }
            } else {
              peaksB.push(dispXB);
            }

            // Panel layout
            const padX = 14, padY = 12, gap = 10;
            const topH = Math.max(152, Math.round((h - padY * 2 - gap) * 0.44));
            const botY = padY + topH + gap;
            const botH = Math.max(182, h - botY - padY);
            const boxW = w - padX * 2;

            // --- TOP PANEL: COMPONENT WAVES ---
            drawBoxPanel(ctx, padX, padY, boxW, topH, __t('pgv.panel.comp'));
            const g1x = padX + 10, g1y = padY + 28, g1w = boxW - 20, g1h = topH - 36;
            const yMaxTop = Math.max(1.8, A * 1.48);
            const grid1 = drawGrid(ctx, g1x, g1y, g1w, g1h, xMin, xMax, yMaxTop, isLight, col, A);

            ctx.save();
            ctx.beginPath(); ctx.rect(g1x, g1y, g1w, g1h); ctx.clip();
            for (let i = 0; i < info.activeCount; i++) {
              const wv = info.active[i];
              ctx.strokeStyle = WAVE_COLORS[i % WAVE_COLORS.length];
              ctx.lineWidth = info.activeCount <= 3 ? 2.1 : 1.45;
              ctx.beginPath();
              for (let px = 0; px <= g1w; px += 1.5) {
                const xv = xMin + (px / g1w) * spanV;
                const yv = A * Math.cos(wv.w * t - wv.k * xv);
                const sy = grid1.toY(yv);
                if (px === 0) ctx.moveTo(g1x + px, sy);
                else ctx.lineTo(g1x + px, sy);
              }
              ctx.stroke();
            }
            ctx.restore();

            drawGridLabels(ctx, g1x, g1y, g1w, g1h, xMin, xMax, grid1, isLight, col);

            // Top right legend with colored dots & true subscripts
            let lx = padX + boxW - 14;
            ctx.save();
            const maxLeg = Math.min(info.activeCount, 4);
            for (let i = maxLeg - 1; i >= 0; i--) {
              const wv = info.active[i];
              const tk = ['u', { sub: String(i + 1) }, ': v', { sub: String(i + 1) }, ` = ${wv.v.toFixed(2)} m/s`];
              const tw = measureSubTokens(ctx, tk, 10, '700', family);
              drawSubTokens(ctx, tk, lx, padY + 17, 10, '700', family, WAVE_COLORS[i % WAVE_COLORS.length], 'right');
              ctx.fillStyle = WAVE_COLORS[i % WAVE_COLORS.length];
              ctx.beginPath(); ctx.arc(lx - tw - 7, padY + 17, 3.3, 0, TWO_PI); ctx.fill();
              lx -= tw + 24;
            }
            if (info.activeCount > 4) {
              ctx.font = `600 9.5px ${family}`;
              ctx.fillStyle = col.dim;
              ctx.textAlign = 'right';
              ctx.textBaseline = 'middle';
              ctx.fillText(`+${info.activeCount - 4} ${__t('pgv.moreWaves')}`, padX + boxW - 14, padY + topH - 12);
            }
            ctx.restore();

            // --- BOTTOM PANEL: SUPERPOSITION, ENVELOPE & MARKERS A/B ---
            drawBoxPanel(ctx, padX, botY, boxW, botH, __t('pgv.panel.super'));
            const g2x = padX + 10, g2y = botY + 28, g2w = boxW - 20, g2h = botH - 36;
            const maxEnvAmp = mode === 'pulse' ? A * 2.4 : A * info.activeCount;
            const yMaxBot = Math.max(2.5, maxEnvAmp * 1.32);
            const grid2 = drawGrid(ctx, g2x, g2y, g2w, g2h, xMin, xMax, yMaxBot, isLight, col, info.activeCount === 2 && mode !== 'pulse' ? 2 * A : 0);

            const evalEnvelope = x => {
              if (mode === 'pulse') {
                const dkPulse = clamp(Math.abs(info.dk) * 1.45, 0.22, 0.65);
                const dd = ((((x - info.xB + xSpan / 2) % xSpan) + xSpan) % xSpan) - xSpan / 2;
                const arg = dd * dkPulse;
                const sinc = Math.abs(arg) < 1e-5 ? 1.0 : Math.sin(arg) / arg;
                return 2.0 * A * sinc;
              }
              if (info.activeCount === 2) {
                return 2.0 * A * Math.cos(0.5 * (info.dw * t - info.dk * x));
              }
              let re = 0, im = 0;
              for (let c = 0; c < info.activeCount; c++) {
                const wc = info.active[c];
                const ph = wc.w * t - wc.k * x;
                re += A * Math.cos(ph);
                im += A * Math.sin(ph);
              }
              return Math.hypot(re, im);
            };

            const evalSuper = x => {
              if (mode === 'pulse') {
                return evalEnvelope(x) * Math.cos(info.wAvg * t - info.kAvg * x);
              }
              let sum = 0;
              for (let c = 0; c < info.activeCount; c++) {
                const wc = info.active[c];
                sum += A * Math.cos(wc.w * t - wc.k * x);
              }
              return sum;
            };

            ctx.save();
            ctx.beginPath(); ctx.rect(g2x, g2y, g2w, g2h); ctx.clip();

            // Upper & lower envelope ±B(x,t) with soft translucent fill
            if (showEnvelope) {
              const ptsTop = [];
              const ptsBot = [];
              for (let ex = 0; ex <= g2w; ex += 2) {
                const xv = xMin + (ex / g2w) * spanV;
                const ampEnv = Math.abs(evalEnvelope(xv));
                ptsTop.push([g2x + ex, grid2.toY(ampEnv)]);
                ptsBot.push([g2x + ex, grid2.toY(-ampEnv)]);
              }

              // Soft fill inside wave packet
              ctx.save();
              ctx.fillStyle = isLight ? 'rgba(249,115,22,0.065)' : 'rgba(251,146,60,0.09)';
              ctx.beginPath();
              ptsTop.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
              for (let idx = ptsBot.length - 1; idx >= 0; idx--) ctx.lineTo(ptsBot[idx][0], ptsBot[idx][1]);
              ctx.closePath();
              ctx.fill();

              // Dashed orange boundary curves
              ctx.strokeStyle = '#f97316';
              ctx.lineWidth = 2.0;
              ctx.setLineDash([7, 5]);
              ctx.beginPath();
              ptsTop.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
              ctx.stroke();
              ctx.beginPath();
              ptsBot.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
              ctx.stroke();
              ctx.restore();
            }

            // Carrier superposition wave u(x,t)
            if (showCarrier) {
              ctx.strokeStyle = isLight ? '#1d4ed8' : '#60a5fa';
              ctx.lineWidth = 2.0;
              ctx.beginPath();
              for (let sp = 0; sp <= g2w; sp += 1.5) {
                const xv = xMin + (sp / g2w) * spanV;
                const py = grid2.toY(evalSuper(xv));
                if (sp === 0) ctx.moveTo(g2x + sp, py);
                else ctx.lineTo(g2x + sp, py);
              }
              ctx.stroke();
            }
            ctx.restore();

            // Crisp grid labels ON TOP of waves (with pills)
            drawGridLabels(ctx, g2x, g2y, g2w, g2h, xMin, xMax, grid2, isLight, col);

            // Markers A & B (with automatic box collision avoidance)
            ctx.save();
            ctx.beginPath(); ctx.rect(g2x, g2y, g2w, g2h); ctx.clip();

            const hasB = showPointB && (Math.abs(info.dk) > 1e-4 || mode === 'pulse');
            const sxB = grid2.toX(dispXB);
            const syB = grid2.toY(Math.abs(evalEnvelope(dispXB)));
            const sxA = grid2.toX(dispXA);
            const syA = grid2.toY(evalSuper(dispXA));
            const tokB = ['B (v', { sub: 'g' }, ` = ${info.vg.toFixed(2)} m/s)`];
            const tokA = ['A (v', { sub: 'p' }, ` = ${info.vp.toFixed(2)} m/s)`];

            const boxB = hasB ? computeMarkerBox(ctx, sxB, syB, tokB, g2x, g2w, g2y, false) : null;
            let placeABelow = syA > grid2.midY;
            let boxA = showPointA ? computeMarkerBox(ctx, sxA, syA, tokA, g2x, g2w, g2y, placeABelow) : null;
            if (boxA && boxB) {
              const overlapX = boxA.bx < boxB.bx + boxB.bw + 6 && boxA.bx + boxA.bw + 6 > boxB.bx;
              const overlapY = boxA.by < boxB.by + boxB.bh + 4 && boxA.by + boxA.bh + 4 > boxB.by;
              if (overlapX && overlapY) {
                placeABelow = true;
                boxA = computeMarkerBox(ctx, sxA, syA, tokA, g2x, g2w, g2y, true);
              }
            }

            if (hasB) {
              peaksB.forEach(pxSub => {
                if (Math.abs(pxSub - dispXB) < 0.25) return;
                const sx = grid2.toX(pxSub);
                const sy = grid2.toY(Math.abs(evalEnvelope(pxSub)));
                if (sx >= g2x - 10 && sx <= g2x + g2w + 10) {
                  drawMarker(ctx, sx, sy, '#e11d48', null, info.vg, null, isLight, true);
                }
              });
              if (sxB >= g2x - 15 && sxB <= g2x + g2w + 15) {
                drawMarker(ctx, sxB, syB, '#e11d48', tokB, info.vg, boxB, isLight, false);
              }
            }
            if (showPointA && sxA >= g2x - 15 && sxA <= g2x + g2w + 15) {
              drawMarker(ctx, sxA, syA, '#0891b2', tokA, info.vp, boxA, isLight, false);
            }
            ctx.restore();

            // Dispersion regime pill badge (top right of Đồ thị 2)
            let regTokens, regText, badgeBg, badgeStroke, badgeFg;
            if (Math.abs(info.vg - info.vp) < 0.05) {
              regTokens = [`${__t('pgv.reg.non')} (v`, { sub: 'g' }, ' = v', { sub: 'p' }, ')'];
              regText = `${__t('pgv.reg.non')} (v<sub>g</sub> = v<sub>p</sub>)`;
              badgeBg = isLight ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.18)';
              badgeStroke = isLight ? 'rgba(5,150,105,0.35)' : 'rgba(52,211,153,0.4)';
              badgeFg = isLight ? '#047857' : '#6ee7b7';
            } else if (info.vg < 0) {
              regTokens = [`${__t('pgv.reg.neg')} (v`, { sub: 'g' }, ' < 0)'];
              regText = `${__t('pgv.reg.neg')} (v<sub>g</sub> < 0)`;
              badgeBg = isLight ? 'rgba(225,29,72,0.10)' : 'rgba(244,63,94,0.20)';
              badgeStroke = isLight ? 'rgba(225,29,72,0.35)' : 'rgba(251,113,133,0.4)';
              badgeFg = isLight ? '#be123c' : '#fda4af';
            } else if (info.vg < info.vp) {
              regTokens = [`${__t('pgv.reg.normal')} (v`, { sub: 'g' }, ' < v', { sub: 'p' }, ')'];
              regText = `${__t('pgv.reg.normal')} (v<sub>g</sub> < v<sub>p</sub>)`;
              badgeBg = isLight ? 'rgba(37,99,235,0.10)' : 'rgba(96,165,250,0.18)';
              badgeStroke = isLight ? 'rgba(37,99,235,0.30)' : 'rgba(96,165,250,0.4)';
              badgeFg = isLight ? '#1d4ed8' : '#93c5fd';
            } else {
              regTokens = [`${__t('pgv.reg.anomalous')} (v`, { sub: 'g' }, ' > v', { sub: 'p' }, ')'];
              regText = `${__t('pgv.reg.anomalous')} (v<sub>g</sub> > v<sub>p</sub>)`;
              badgeBg = isLight ? 'rgba(217,119,6,0.12)' : 'rgba(251,191,36,0.18)';
              badgeStroke = isLight ? 'rgba(217,119,6,0.35)' : 'rgba(251,191,36,0.4)';
              badgeFg = isLight ? '#b45309' : '#fcd34d';
            }
            ctx.save();
            const rtw = measureSubTokens(ctx, regTokens, 10, '700', family);
            const rbw = rtw + 16, rbh = 19;
            const rbx = padX + boxW - 12 - rbw, rby = botY + 8;
            ctx.fillStyle = badgeBg;
            drawRoundRect(ctx, rbx, rby, rbw, rbh, 9.5);
            ctx.fill();
            ctx.strokeStyle = badgeStroke;
            ctx.lineWidth = 1.1;
            ctx.stroke();
            drawSubTokens(ctx, regTokens, rbx + rbw / 2, rby + rbh / 2, 10, '700', family, badgeFg, 'center');
            ctx.restore();

            // Readouts & status
            api.setReadout('vp', `${fmt(info.vp, 2)} m/s`, '#0891b2');
            api.setReadout('vg', `${fmt(info.vg, 2)} m/s`, '#e11d48');
            api.setReadout('xA', `${fmt(dispXA, 2)} m`, '#0891b2');
            api.setReadout('xB', `${fmt(dispXB, 2)} m`, '#e11d48');
            api.setReadout('wavg', `${fmt(info.wAvg, 2)} rad/s`, col.accent);
            api.setReadout('kavg', `${fmt(info.kAvg, 2)} rad/m`, col.violet);
            api.setReadout('dw', `${fmt(info.dw, 2)} rad/s`, '#7c3aed');
            api.setReadout('dk', `${fmt(info.dk, 2)} rad/m`, '#d97706');

            api.setStatus(`${regText} · t = ${fmt(t, 2)} s · v<sub>p</sub> = ${fmt(info.vp, 2)} m/s · v<sub>g</sub> = ${fmt(info.vg, 2)} m/s`);
          }
        };
      }
    },
    {
      id: 'physical_pendulum', grade: 'DH', topic: 'Đại học · Cơ học & Dao động',
      title: 'Con lắc vật lý (Miếng bìa hình vuông)',
      hint: 'Kéo thả miếng bìa để chọn góc lệch ban đầu α₀, hoặc bật phân tích trọng lực P = Pₓ + Pᵧ để quan sát mô-men khôi phục quanh trục A.',
      formulas: [
        'M = −Pₓ·d = −mgd·sinα  ⇒  I·α̈ + mgd·sinα = 0',
        'Góc nhỏ (sinα ≈ α):  α̈ + ω₀²α = 0,   ω₀ = √(mgd / I),   T₀ = 2π√(I / mgd)',
        'Miếng bìa vuông treo tại đỉnh A:  I = I₀ + md² = ⅙ma² + m(a/√2)² = ⅔ma²',
        'ω₀ = √(3g / (2√2·a)),   L_eff = I / (md) = (2√2 / 3)·a ≈ 0.943·a'
      ],
      guide: '<b>1. Thiết lập tổng quát:</b> Xét vật rắn khối lượng <i>m</i> quay quanh trục nằm ngang qua <i>A</i>, cách trọng tâm <i>O</i> một đoạn <i>d</i>. Khi lệch góc <i>α</i>, thành phần tiếp tuyến <i>P<sub>x</sub> = mg sinα</i> gây mô-men khôi phục <i>M = −mgd sinα</i>. Theo phương trình quay <i>Iα̈ = M</i>, với góc nhỏ (<i>sinα ≈ α</i>) ta thu được dao động điều hòa <i>α(t) = A cos(ω<sub>0</sub>t + φ<sub>0</sub>)</i> có tần số góc <i>ω<sub>0</sub> = √(mgd/I)</i>.<br><b>2. Áp dụng cho miếng bìa vuông (cạnh <i>a</i>, treo tại đỉnh <i>A</i>):</b> Khoảng cách <i>d = AO = a/√2</i>. Mô-men quán tính qua trọng tâm <i>O</i> là <i>I<sub>0</sub> = ma²/6</i>; áp dụng định lý Steiner: <i>I = I<sub>0</sub> + md² = ⅔ma²</i>. Thay vào phương trình (*) cho <i>ω<sub>0</sub> = √(3g / (2√2·a))</i> và <i>T<sub>0</sub> = 2π√(2√2·a / (3g))</i>.',
      proof: '<div class="p-step"><b>1. Phương trình chuyển động quay quanh trục A:</b><br>Trọng lực $\\vec{P}$ đặt tại trọng tâm $O$, phân tích thành $P_y = mg\\cos\\alpha$ (đi qua trục $A$, không gây mô-men) và $P_x = mg\\sin\\alpha$ (vuông góc với $AO$).<span class="p-eq">$$M = -P_x \\cdot d = -mgd\\sin\\alpha = I\\ddot{\\alpha}$$</span>Khi góc lệch nhỏ ($\\sin\\alpha \\approx \\alpha$):<span class="p-eq">$$\\ddot{\\alpha} + \\frac{mgd}{I}\\alpha = 0 \\quad (*) \\implies \\omega_0 = \\sqrt{\\frac{mgd}{I}}, \\quad T_0 = 2\\pi\\sqrt{\\frac{I}{mgd}}$$</span>Nghiệm tổng quát của (*) là $\\alpha(t) = A\\cos(\\omega_0 t + \\varphi_0)$.</div><div class="p-step"><b>2. Áp dụng cho miếng bìa hình vuông khối lượng $m$, cạnh $a$, treo tại đỉnh $A$:</b><br>Khoảng cách từ đỉnh $A$ đến trọng tâm $O$ là nửa đường chéo:<span class="p-eq">$$d = AO = \\frac{a}{\\sqrt{2}}$$</span>Mô-men quán tính của hình vuông đồng chất đối với trục vuông góc đi qua trọng tâm $O$ là $I_0 = \\frac{1}{6}ma^2$. Theo định lý Steiner (trục song song):<span class="p-eq">$$I = I_0 + md^2 = \\frac{1}{6}ma^2 + m\\left(\\frac{a}{\\sqrt{2}}\\right)^2 = \\frac{1}{6}ma^2 + \\frac{1}{2}ma^2 = \\frac{2}{3}ma^2$$</span></div><div class="p-step"><b>3. Tần số góc, chu kỳ &amp; chiều dài con lắc đơn tương đương:</b><br>Thay $d$ và $I$ vào phương trình (*):<span class="p-eq">$$\\frac{mgd}{I} = \\frac{mg \\cdot \\frac{a}{\\sqrt{2}}}{\\frac{2}{3}ma^2} = \\frac{3g}{2\\sqrt{2}\\,a} = \\frac{3\\sqrt{2}\\,g}{4a}$$</span><span class="p-eq">$$\\ddot{\\alpha} + \\frac{3g}{2\\sqrt{2}\\,a}\\alpha = 0 \\implies \\omega_0 = \\sqrt{\\frac{3g}{2\\sqrt{2}\\,a}}, \\quad T_0 = 2\\pi\\sqrt{\\frac{2\\sqrt{2}\\,a}{3g}}$$</span>Chiều dài con lắc đơn tương đương: $L_{\\text{eff}} = \\frac{I}{md} = \\frac{2\\sqrt{2}}{3}a = \\frac{4}{3}d \\approx 0.943\\,a$. (Lưu ý: khối lượng $m$ tự triệt tiêu khỏi chu kỳ dao động.)</div>',
      create(api) {
        let mode = 'square'; // 'square' | 'general'
        let a = 0.60;        // cạnh hình vuông (m)
        let dGen = 0.42;     // khoảng cách AO trong chế độ tổng quát (m)
        let IGen = 0.24;     // mô-men quán tính I trong chế độ tổng quát (kg·m²)
        let m = 1.00;        // khối lượng (kg)
        let g = 9.81;        // gia tốc trọng trường (m/s²)
        let cDamp = 0.0;     // hệ số cản nhớt (N·m·s/rad)
        let alpha0 = 0.45;   // góc lệch ban đầu (rad)
        let alpha = 0.45;
        let omega = 0;
        let t = 0;
        let speed = 1.0;

        let showVectors = true;
        let showSmallApprox = true;
        let showLeff = true;
        let dragging = false;
        let lastGeom = null;
        let history = [];

        const sMode = api.addSelect({
          label: 'Mô hình vật rắn',
          value: mode,
          options: [
            { value: 'square', label: 'Miếng bìa hình vuông (treo tại đỉnh A — cổ điển)' },
            { value: 'rod', label: 'Thanh mảnh đồng chất (treo tại đầu A)' },
            { value: 'disk', label: 'Đĩa tròn đồng chất (treo tại mép A)' },
            { value: 'ring', label: 'Vành tròn mảnh (treo tại mép A)' },
            { value: 'triangle', label: 'Tam giác đều đồng chất (treo tại đỉnh A)' },
            { value: 'rect', label: 'Tấm chữ nhật 2:1 (treo trung điểm cạnh ngắn)' },
            { value: 'hexagon', label: 'Lục giác đều đồng chất (treo tại đỉnh A)' },
            { value: 'general', label: 'Con lắc vật lý tổng quát (d, I)' }
          ],
          onChange: v => {
            mode = v;
            restart();
          }
        });
        const sA0 = api.addSlider({ label: 'Góc lệch ban đầu α₀', min: -1.35, max: 1.35, step: 0.01, value: alpha0, unit: 'rad', onChange: v => { alpha0 = v; restart(); } });
        const sA = api.addSlider({ label: 'Kích thước vật a (cạnh / L / D)', min: 0.20, max: 1.50, step: 0.02, value: a, unit: 'm', onChange: v => { a = v; restart(); } });
        const sM = api.addSlider({ label: 'Khối lượng m', min: 0.20, max: 5.00, step: 0.10, value: m, unit: 'kg', onChange: v => { m = v; restart(); } });
        const sD = api.addSlider({ label: 'Khoảng cách d = AO (Tổng quát)', min: 0.10, max: 1.20, step: 0.02, value: dGen, unit: 'm', onChange: v => { dGen = v; restart(); } });
        const sI = api.addSlider({ label: 'Mô-men quán tính I (Tổng quát)', min: 0.02, max: 2.00, step: 0.02, value: IGen, unit: 'kg·m²', onChange: v => { IGen = v; restart(); } });
        const sG = api.addSlider({ label: 'Gia tốc trọng trường g', min: 1.60, max: 20.0, step: 0.05, value: g, unit: 'm/s²', onChange: v => { g = v; restart(); } });
        const sC = api.addSlider({ label: 'Cản nhớt c', min: 0, max: 0.50, step: 0.01, value: cDamp, unit: 'N·m·s', onChange: v => { cDamp = v; } });
        const sSp = api.addSlider({ label: 'Tốc độ mô phỏng', min: 0.2, max: 2.5, step: 0.1, value: speed, unit: '×', onChange: v => { speed = v; } });

        api.addToggle({ label: 'Phân tích trọng lực (P, Pₓ, Pᵧ)', checked: true, onChange: v => { showVectors = v; } });
        api.addToggle({ label: 'So sánh xấp xỉ góc nhỏ', checked: true, onChange: v => { showSmallApprox = v; } });
        api.addToggle({ label: 'Hiện chiều dài tương đương L_eff', checked: true, onChange: v => { showLeff = v; } });

        api.addButtons([
          { label: 'Thả lại', primary: true, onClick: () => restart() },
          { label: 'Góc nhỏ (10°)', onClick: () => { alpha0 = +(10 * Math.PI / 180).toFixed(2); sA0.set(alpha0); restart(); } },
          { label: 'Góc lớn (65°)', onClick: () => { alpha0 = +(65 * Math.PI / 180).toFixed(2); sA0.set(alpha0); restart(); } }
        ]);

        api.addReadout('alpha', 'Góc α');
        api.addReadout('torque', 'Mô-men M');
        api.addReadout('Ival', 'Mô-men I');
        api.addReadout('omega0', 'Tần số góc ω₀');
        api.addReadout('T0', 'Chu kỳ T₀');
        api.addReadout('Leff', 'L_eff');

        function getParams() {
          if (mode === 'square') {
            const d = a / Math.SQRT2;
            const I0 = (m * a * a) / 6;
            return { m, g, d, I0, I: I0 + m * d * d, c: cDamp, formula: 'I = ⅔ma²' };
          }
          if (mode === 'rod') {
            const d = a / 2;
            const I0 = (m * a * a) / 12;
            return { m, g, d, I0, I: I0 + m * d * d, c: cDamp, formula: 'I = ⅓mL²' };
          }
          if (mode === 'disk') {
            const R = a / 2;
            const I0 = 0.5 * m * R * R;
            return { m, g, d: R, I0, I: I0 + m * R * R, c: cDamp, formula: 'I = (3/2)mR²' };
          }
          if (mode === 'ring') {
            const R = a / 2;
            const I0 = m * R * R;
            return { m, g, d: R, I0, I: I0 + m * R * R, c: cDamp, formula: 'I = 2mR²' };
          }
          if (mode === 'triangle') {
            const d = a / Math.sqrt(3);
            const I0 = (m * a * a) / 12;
            return { m, g, d, I0, I: I0 + m * d * d, c: cDamp, formula: 'I = (5/12)ma²' };
          }
          if (mode === 'rect') {
            const b = a / 2;
            const d = a / 2;
            const I0 = (m * (a * a + b * b)) / 12;
            return { m, g, d, I0, I: I0 + m * d * d, c: cDamp, formula: 'I = (17/48)ma²' };
          }
          if (mode === 'hexagon') {
            const R = a / 2;
            const I0 = (5 / 12) * m * R * R;
            return { m, g, d: R, I0, I: I0 + m * R * R, c: cDamp, formula: 'I = (17/12)mR²' };
          }
          const IMin = m * dGen * dGen * 0.25;
          const I = Math.max(IGen, IMin, 0.005);
          return { m, g, d: dGen, I0: Math.max(0, I - m * dGen * dGen), I, c: cDamp, formula: 'I = I₀ + md²' };
        }

        function restart() {
          alpha = alpha0;
          omega = 0;
          t = 0;
          history = [{ t: 0, alpha }];
        }

        function rk4Step(dt, p) {
          const acc = (ang, w) => (-(p.m * p.g * p.d * Math.sin(ang)) - p.c * w) / p.I;
          const k1a = omega, k1w = acc(alpha, omega);
          const k2a = omega + 0.5 * dt * k1w, k2w = acc(alpha + 0.5 * dt * k1a, omega + 0.5 * dt * k1w);
          const k3a = omega + 0.5 * dt * k2w, k3w = acc(alpha + 0.5 * dt * k2a, omega + 0.5 * dt * k2w);
          const k4a = omega + dt * k3w, k4w = acc(alpha + dt * k3a, omega + dt * k3w);
          alpha += (dt / 6) * (k1a + 2 * k2a + 2 * k3a + k4a);
          omega += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
          t += dt;
        }

        function pointerToAngle(x, y) {
          if (!lastGeom) return alpha0;
          const dx = x - lastGeom.px;
          const dy = y - lastGeom.py;
          return clamp(Math.atan2(dx, dy), -1.35, 1.35);
        }

        return {
          reset() {
            mode = 'square'; sMode.set('square');
            a = 0.60; sA.set(0.60);
            m = 1.00; sM.set(1.00);
            dGen = 0.42; sD.set(0.42);
            IGen = 0.24; sI.set(0.24);
            g = 9.81; sG.set(9.81);
            cDamp = 0; sC.set(0);
            alpha0 = 0.45; sA0.set(0.45);
            speed = 1.0; sSp.set(1.0);
            restart();
          },
          onPointerDown(x, y) {
            if (!lastGeom || x > lastGeom.sceneW) return;
            dragging = true;
            alpha0 = pointerToAngle(x, y);
            alpha = alpha0;
            omega = 0;
            t = 0;
            history = [{ t: 0, alpha }];
            sA0.set(+alpha0.toFixed(2));
          },
          onPointerMove(x, y) {
            if (!dragging || !lastGeom) return;
            alpha0 = pointerToAngle(x, y);
            alpha = alpha0;
            omega = 0;
            t = 0;
            history = [{ t: 0, alpha }];
            sA0.set(+alpha0.toFixed(2));
          },
          onPointerUp() { dragging = false; },
          update(dt) {
            if (dragging) return;
            const p = getParams();
            const cdt = Math.min(dt, 0.04) * speed;
            const steps = 8;
            for (let i = 0; i < steps; i++) rk4Step(cdt / steps, p);
            history.push({ t, alpha });
            while (history.length > 0 && history[0].t < t - 9) history.shift();
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const p = getParams();
            const w0 = Math.sqrt((p.m * p.g * p.d) / p.I);
            const T0 = (2 * Math.PI) / w0;
            const Leff = p.I / (p.m * p.d);
            const torque = -p.m * p.g * p.d * Math.sin(alpha);

            const wide = w >= 620;
            const sceneW = wide ? w * 0.54 : w;
            const px = sceneW * 0.50;
            const py = Math.max(54, h * 0.12);
            const maxReach = Math.min(sceneW * 0.42, h * 0.72);
            const scale = mode === 'square'
              ? maxReach / (a * Math.SQRT2)
              : mode === 'general'
                ? Math.min(maxReach / Math.max(0.35, Leff * 1.05, p.d * 1.45), 260)
                : mode === 'triangle'
                  ? maxReach / Math.max(0.2, a * Math.sqrt(3) / 2)
                  : maxReach / Math.max(0.2, a);
            const dpx = p.d * scale;
            const leffPx = Math.min(h - py - 24, Leff * scale);
            lastGeom = { px, py, sceneW };

            ctx.save();
            const barL = Math.max(24, px - 140);
            const barR = Math.min(sceneW - 24, px + 140);
            ctx.strokeStyle = light ? '#475569' : '#94a3b8';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(barL, py); ctx.lineTo(barR, py); ctx.stroke();
            ctx.strokeStyle = light ? 'rgba(71,85,105,0.35)' : 'rgba(148,163,184,0.35)';
            ctx.lineWidth = 1.4;
            for (let hx = barL + 8; hx < barR; hx += 14) {
              ctx.beginPath(); ctx.moveTo(hx, py); ctx.lineTo(hx + 7, py - 9); ctx.stroke();
            }

            ctx.strokeStyle = light ? 'rgba(15,23,42,0.28)' : 'rgba(226,232,240,0.28)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, Math.min(h - 28, py + Math.max(dpx * 2.1, leffPx + 18))); ctx.stroke();
            ctx.setLineDash([]);

            if (Math.abs(alpha) > 0.03) {
              const arcR = Math.min(62, Math.max(34, dpx * 0.45));
              const startA = Math.PI / 2;
              const endA = Math.PI / 2 - alpha;
              ctx.strokeStyle = col.amber;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(px, py, arcR, startA, endA, alpha > 0);
              ctx.stroke();
              const midA = (startA + endA) / 2;
              drawLabel(ctx, 'α', px + Math.cos(midA) * (arcR + 14), py + Math.sin(midA) * (arcR + 14), col.amber, false, 'center');
            }

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(-alpha);

            if (mode === 'square') {
              const diagPx = a * Math.SQRT2 * scale;
              const halfDiag = diagPx / 2;
              const grad = ctx.createLinearGradient(-halfDiag, 0, halfDiag, diagPx);
              if (light) {
                grad.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
                grad.addColorStop(1, 'rgba(6, 182, 212, 0.30)');
              } else {
                grad.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
                grad.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
              }
              ctx.fillStyle = grad;
              ctx.strokeStyle = light ? '#059669' : '#34d399';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(halfDiag, halfDiag);
              ctx.lineTo(0, diagPx);
              ctx.lineTo(-halfDiag, halfDiag);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              ctx.strokeStyle = light ? 'rgba(5,150,105,0.45)' : 'rgba(52,211,153,0.45)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([5, 4]);
              ctx.beginPath();
              ctx.moveTo(0, 0); ctx.lineTo(0, diagPx);
              ctx.moveTo(-halfDiag, halfDiag); ctx.lineTo(halfDiag, halfDiag);
              ctx.stroke();
              ctx.setLineDash([]);

              drawLabel(ctx, `a = ${fmt(a, 2)} m`, -halfDiag * 0.56 - 10, halfDiag * 0.42, light ? '#047857' : '#6ee7b7', false, 'right');
            } else if (mode === 'rod') {
              const Lpx = a * scale;
              const rw = 12;
              const grad = ctx.createLinearGradient(-rw / 2, 0, rw / 2, Lpx);
              grad.addColorStop(0, light ? 'rgba(245, 158, 11, 0.42)' : 'rgba(251, 191, 36, 0.36)');
              grad.addColorStop(1, light ? 'rgba(234, 88, 12, 0.32)' : 'rgba(249, 115, 22, 0.28)');
              ctx.fillStyle = grad;
              ctx.strokeStyle = light ? '#d97706' : '#fbbf24';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.roundRect(-rw / 2, -4, rw, Lpx + 4, 6);
              ctx.fill(); ctx.stroke();
              drawLabel(ctx, `L = ${fmt(a, 2)} m`, -14, Lpx * 0.5, light ? '#b45309' : '#fcd34d', false, 'right');
            } else if (mode === 'disk') {
              const rPx = (a / 2) * scale;
              const grad = ctx.createRadialGradient(-rPx * 0.25, rPx * 0.7, rPx * 0.1, 0, rPx, rPx);
              grad.addColorStop(0, light ? 'rgba(14, 165, 233, 0.36)' : 'rgba(56, 189, 248, 0.34)');
              grad.addColorStop(1, light ? 'rgba(37, 99, 235, 0.18)' : 'rgba(59, 130, 246, 0.16)');
              ctx.fillStyle = grad;
              ctx.strokeStyle = light ? '#0284c7' : '#38bdf8';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.arc(0, rPx, rPx, 0, Math.PI * 2);
              ctx.fill(); ctx.stroke();
              ctx.strokeStyle = light ? 'rgba(2,132,199,0.45)' : 'rgba(56,189,248,0.45)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, rPx); ctx.stroke();
              ctx.setLineDash([]);
              drawLabel(ctx, `R = ${fmt(a / 2, 2)} m`, -rPx - 8, rPx, light ? '#0369a1' : '#7dd3fc', false, 'right');
            } else if (mode === 'ring') {
              const rPx = (a / 2) * scale;
              ctx.strokeStyle = light ? '#7c3aed' : '#a78bfa';
              ctx.lineWidth = 8;
              ctx.beginPath();
              ctx.arc(0, rPx, rPx, 0, Math.PI * 2);
              ctx.stroke();
              ctx.strokeStyle = light ? 'rgba(124,58,237,0.45)' : 'rgba(167,139,250,0.45)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, rPx); ctx.stroke();
              ctx.setLineDash([]);
              drawLabel(ctx, `R = ${fmt(a / 2, 2)} m`, -rPx - 10, rPx, light ? '#6d28d9' : '#c4b5fd', false, 'right');
            } else if (mode === 'triangle') {
              const hPx = (a * Math.sqrt(3) / 2) * scale;
              const halfBase = (a / 2) * scale;
              const grad = ctx.createLinearGradient(0, 0, 0, hPx);
              grad.addColorStop(0, light ? 'rgba(244, 63, 94, 0.24)' : 'rgba(251, 113, 133, 0.26)');
              grad.addColorStop(1, light ? 'rgba(249, 115, 22, 0.22)' : 'rgba(251, 146, 60, 0.20)');
              ctx.fillStyle = grad;
              ctx.strokeStyle = light ? '#e11d48' : '#fb7185';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(halfBase, hPx);
              ctx.lineTo(-halfBase, hPx);
              ctx.closePath();
              ctx.fill(); ctx.stroke();
              ctx.strokeStyle = light ? 'rgba(225,29,72,0.45)' : 'rgba(251,113,133,0.45)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, hPx); ctx.stroke();
              ctx.setLineDash([]);
              drawLabel(ctx, `a = ${fmt(a, 2)} m`, -halfBase * 0.56 - 8, hPx * 0.48, light ? '#be123c' : '#fda4af', false, 'right');
            } else if (mode === 'rect') {
              const Lpx = a * scale;
              const bpx = (a / 2) * scale;
              const grad = ctx.createLinearGradient(-bpx / 2, 0, bpx / 2, Lpx);
              grad.addColorStop(0, light ? 'rgba(20, 184, 166, 0.26)' : 'rgba(45, 212, 191, 0.26)');
              grad.addColorStop(1, light ? 'rgba(14, 165, 233, 0.24)' : 'rgba(56, 189, 248, 0.22)');
              ctx.fillStyle = grad;
              ctx.strokeStyle = light ? '#0d9488' : '#2dd4bf';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.rect(-bpx / 2, 0, bpx, Lpx);
              ctx.fill(); ctx.stroke();
              ctx.strokeStyle = light ? 'rgba(13,148,136,0.45)' : 'rgba(45,212,191,0.45)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, Lpx); ctx.stroke();
              ctx.setLineDash([]);
              drawLabel(ctx, `a = ${fmt(a, 2)} m`, -bpx / 2 - 8, Lpx * 0.5, light ? '#0f766e' : '#5eead4', false, 'right');
            } else if (mode === 'hexagon') {
              const rPx = (a / 2) * scale;
              const grad = ctx.createLinearGradient(-rPx, 0, rPx, rPx * 2);
              grad.addColorStop(0, light ? 'rgba(99, 102, 241, 0.26)' : 'rgba(129, 140, 248, 0.28)');
              grad.addColorStop(1, light ? 'rgba(168, 85, 247, 0.22)' : 'rgba(192, 132, 252, 0.20)');
              ctx.fillStyle = grad;
              ctx.strokeStyle = light ? '#4f46e5' : '#818cf8';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              for (let k = 0; k < 6; k++) {
                const ang = -Math.PI / 2 + k * (Math.PI / 3);
                const vx = Math.cos(ang) * rPx;
                const vy = rPx + Math.sin(ang) * rPx;
                if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
              }
              ctx.closePath();
              ctx.fill(); ctx.stroke();
              ctx.strokeStyle = light ? 'rgba(79,70,229,0.45)' : 'rgba(129,140,248,0.45)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, rPx); ctx.stroke();
              ctx.setLineDash([]);
              drawLabel(ctx, `R = ${fmt(a / 2, 2)} m`, -rPx - 8, rPx, light ? '#4338ca' : '#a5b4fc', false, 'right');
            } else {
              ctx.fillStyle = light ? 'rgba(59, 130, 246, 0.18)' : 'rgba(96, 165, 250, 0.20)';
              ctx.strokeStyle = light ? '#2563eb' : '#60a5fa';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(0, -14);
              ctx.bezierCurveTo(44, -6, 70, dpx * 0.55, 48, dpx * 1.18);
              ctx.bezierCurveTo(26, dpx * 1.52, -36, dpx * 1.46, -52, dpx * 1.05);
              ctx.bezierCurveTo(-64, dpx * 0.55, -38, -8, 0, -14);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              ctx.strokeStyle = light ? 'rgba(37,99,235,0.55)' : 'rgba(96,165,250,0.65)';
              ctx.lineWidth = 1.6;
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, dpx); ctx.stroke();
              ctx.setLineDash([]);
            }

            drawLabel(ctx, `d = ${fmt(p.d, 2)} m`, 12, dpx * 0.5, col.dim, false, 'left');

            ctx.fillStyle = '#ef4444';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(0, dpx, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            if (showLeff && leffPx > 12) {
              ctx.fillStyle = '#8b5cf6';
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.arc(0, leffPx, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              drawLabel(ctx, 'L_eff', 10, leffPx + 4, light ? '#6d28d9' : '#c4b5fd', false, 'left');
            }
            ctx.restore();

            ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
            ctx.beginPath(); ctx.arc(px, py, 5.4, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, 'A', px, py - 14, col.text, false, 'center');

            const ox = px + dpx * Math.sin(alpha);
            const oy = py + dpx * Math.cos(alpha);
            drawLabel(ctx, 'O', ox + (alpha >= 0 ? 12 : -12), oy - 8, light ? '#b91c1c' : '#fca5a5', false, alpha >= 0 ? 'left' : 'right');

            if (showVectors) {
              const pLen = clamp(58 + p.m * 10 + p.g * 1.6, 62, 110);
              const pxComp = -pLen * Math.sin(alpha);
              const pyComp = pLen * Math.cos(alpha);
              const erx = Math.sin(alpha), ery = Math.cos(alpha);
              const etx = Math.cos(alpha), ety = -Math.sin(alpha);
              const vxPy = ox + pyComp * erx, vyPy = oy + pyComp * ery;
              const vxPx = ox + pxComp * etx, vyPx = oy + pxComp * ety;

              ctx.strokeStyle = light ? 'rgba(100,116,139,0.45)' : 'rgba(148,163,184,0.45)';
              ctx.lineWidth = 1.2;
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.moveTo(vxPx, vyPx); ctx.lineTo(ox, oy + pLen);
              ctx.moveTo(vxPy, vyPy); ctx.lineTo(ox, oy + pLen);
              ctx.stroke();
              ctx.setLineDash([]);

              drawArrow(ctx, ox, oy, ox, oy + pLen, '#ef4444', 2.5, 7.5);
              drawLabel(ctx, 'P = mg', ox + 8, oy + pLen + 4, '#ef4444', true, 'left');

              if (Math.abs(pyComp) > 8) {
                drawArrow(ctx, ox, oy, vxPy, vyPy, '#0891b2', 2.1, 6.5);
                drawLabel(ctx, 'Pᵧ', vxPy + 8, vyPy + 4, light ? '#0e7490' : '#67e8f9', true, 'left');
              }
              if (Math.abs(pxComp) > 6) {
                drawArrow(ctx, ox, oy, vxPx, vyPx, '#f59e0b', 2.3, 6.5);
                drawLabel(ctx, 'Pₓ', vxPx + (pxComp >= 0 ? 8 : -8), vyPx + 4, light ? '#b45309' : '#fcd34d', true, pxComp >= 0 ? 'left' : 'right');
              }
            }

            drawLabel(ctx, p.formula || 'I = I₀ + md²', px, h - 18, col.dim, false, 'center');

            if (wide) {
              const gx = sceneW + 18;
              const gy = 38;
              const gw = w - gx - 24;
              const gh = h - 86;
              ctx.fillStyle = light ? 'rgba(255,255,255,0.78)' : 'rgba(15,23,42,0.62)';
              ctx.strokeStyle = col.border || (light ? 'rgba(148,163,184,0.38)' : 'rgba(71,85,105,0.5)');
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.roundRect(gx, gy, gw, gh, 12);
              ctx.fill(); ctx.stroke();

              const pl = gx + 44, pr = gx + gw - 16, pt = gy + 38, pb = gy + gh - 30;
              const pw = pr - pl, ph = pb - pt;
              const cy = pt + ph / 2;
              const aMax = Math.max(0.25, Math.abs(alpha0) * 1.18);
              const tMax = Math.max(6, t);
              const tMin = Math.max(0, tMax - 9);

              ctx.strokeStyle = light ? 'rgba(71,85,105,0.4)' : 'rgba(148,163,184,0.35)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(pl, pt); ctx.lineTo(pl, pb);
              ctx.moveTo(pl, cy); ctx.lineTo(pr, cy);
              ctx.stroke();

              if (showSmallApprox) {
                ctx.strokeStyle = light ? 'rgba(245,158,11,0.85)' : 'rgba(251,191,36,0.85)';
                ctx.lineWidth = 1.7;
                ctx.setLineDash([5, 4]);
                ctx.beginPath();
                const samples = 120;
                for (let i = 0; i <= samples; i++) {
                  const tt = tMin + (i / samples) * (tMax - tMin);
                  const env = p.c > 0 ? Math.exp(-(p.c / (2 * p.I)) * tt) : 1;
                  const val = alpha0 * env * Math.cos(w0 * tt);
                  const sx = pl + ((tt - tMin) / Math.max(0.01, tMax - tMin)) * pw;
                  const sy = cy - clamp(val / aMax, -1.08, 1.08) * (ph * 0.44);
                  if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
                }
                ctx.stroke();
                ctx.setLineDash([]);
              }

              if (history.length > 1) {
                ctx.strokeStyle = light ? '#059669' : '#34d399';
                ctx.lineWidth = 2.3;
                ctx.beginPath();
                let started = false;
                for (let i = 0; i < history.length; i++) {
                  const ptH = history[i];
                  if (ptH.t < tMin) continue;
                  const sx = pl + ((ptH.t - tMin) / Math.max(0.01, tMax - tMin)) * pw;
                  const sy = cy - clamp(ptH.alpha / aMax, -1.08, 1.08) * (ph * 0.44);
                  if (!started) { ctx.moveTo(sx, sy); started = true; }
                  else ctx.lineTo(sx, sy);
                }
                ctx.stroke();
              }

              drawLabel(ctx, 'α(t) — RK4 (xanh) vs góc nhỏ (vàng)', pl + 4, gy + 22, col.text, false, 'left');
              drawLabel(ctx, `+${fmt(aMax, 2)}`, pl - 6, pt + 6, col.dim, false, 'right');
              drawLabel(ctx, `−${fmt(aMax, 2)}`, pl - 6, pb, col.dim, false, 'right');
              drawLabel(ctx, '0', pl - 6, cy + 4, col.dim, false, 'right');
              drawLabel(ctx, `t = ${fmt(t, 1)} s`, (pl + pr) / 2, pb + 18, col.dim, false, 'center');
            }

            ctx.restore();

            api.setReadout('alpha', `${fmt(alpha, 3)} rad (${fmt(alpha * 180 / Math.PI, 1)}°)`, col.amber);
            api.setReadout('torque', `${fmt(torque, 3)} N·m`, '#ef4444');
            api.setReadout('Ival', `${fmt(p.I, 3)} kg·m²`, col.cyan);
            api.setReadout('omega0', `${fmt(w0, 3)} rad/s`, col.accent);
            api.setReadout('T0', `${fmt(T0, 3)} s`, col.violet);
            api.setReadout('Leff', `${fmt(Leff, 3)} m`, light ? '#6d28d9' : '#c4b5fd');

            api.setStatus(
              `${mode === 'square' ? 'Miếng bìa vuông' : 'Tổng quát'} · I = ${fmt(p.I, 3)} kg·m² · ω₀ = ${fmt(w0, 3)} rad/s · T₀ = ${fmt(T0, 3)} s`
            );
          }
        };
      }
    }
];

