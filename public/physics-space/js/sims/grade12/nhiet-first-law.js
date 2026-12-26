/* =====================================================================
   PhysicsSpace — KNTT 12, Bài 2: Nội năng & Định luật I nhiệt động lực học
   (frontend/js/sims/grade12/nhiet-first-law.js)
   Modular 2.5D simulation using Render25DKit + DrawKit.
   Classic <script> safe — registers onto window.SIMS_THERMO_MODERN.
   ===================================================================== */
(function (global) {
  'use strict';

  const SIM_DEF = {
    id: 'first_law',
    lessonId: '12-02',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Nội năng & Định luật I NĐLH',
    hint: 'Điều chỉnh Q và A để quan sát ΔU = A + Q, chuyển động phân tử và biểu đồ cột năng lượng',
    formulas: ['ΔU = A + Q'],
    guide: 'Quy ước dấu KNTT 2018: Q > 0 (nhận nhiệt), Q < 0 (toả nhiệt); A > 0 (nhận công), A < 0 (thực hiện công).',
    create(api) {
      let Q = 200;        // J (-400..+400)
      let A = 120;        // J (-400..+400)
      let U0 = 500;       // J (200..1000)
      let showArrows = true;
      let t = 0;

      const hash = (n) => {
        const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return s - Math.floor(s);
      };

      const mols = Array.from({ length: 24 }, (_, i) => ({
        x: 0.1 + hash(i * 2.1) * 0.8,
        y: 0.15 + hash(i * 3.7) * 0.75,
        vx: (hash(i * 5.3) - 0.5) * 1.4,
        vy: (hash(i * 7.9) - 0.5) * 1.4
      }));

      api.addSlider({ label: 'Nhiệt lượng Q', min: -400, max: 400, step: 10, value: Q, unit: 'J', decimals: 0, onChange: v => { Q = v; } });
      api.addSlider({ label: 'Công A', min: -400, max: 400, step: 10, value: A, unit: 'J', decimals: 0, onChange: v => { A = v; } });
      api.addSlider({ label: 'Nội năng đầu U₀', min: 200, max: 1000, step: 50, value: U0, unit: 'J', decimals: 0, onChange: v => { U0 = v; } });
      api.addToggle({ label: 'Mũi tên năng lượng', checked: showArrows, onChange: v => { showArrows = !!v; } });

      api.addReadout('dU', 'Độ biến thiên ΔU', '+320 J');
      api.addReadout('Uf', 'Nội năng cuối U', '820 J');
      api.addReadout('state', 'Trạng thái', 'Nội năng tăng');

      function signedStr(val) {
        const r = Math.round(val);
        return (r > 0 ? '+' : '') + r + ' J';
      }

      function rrect(ctx, x, y, w, h, r) {
        if (global.DrawKit && typeof global.DrawKit.roundRect === 'function') {
          global.DrawKit.roundRect(ctx, x, y, w, h, r);
          return;
        }
        const rr = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + rr, y);
        ctx.arcTo(x + w, y, x + w, y + h, rr);
        ctx.arcTo(x + w, y + h, x, y + h, rr);
        ctx.arcTo(x, y + h, x, y, rr);
        ctx.arcTo(x, y, x + w, y, rr);
        ctx.closePath();
      }

      return {
        reset() {
          Q = 200;
          A = 120;
          U0 = 500;
          showArrows = true;
          t = 0;
        },
        update(dt) {
          t += dt;
          const dU = A + Q;
          const Uf = Math.max(60, U0 + dU);
          const speed = Math.max(0.25, Math.min(2.6, Math.sqrt(Uf / 500)));

          mols.forEach(m => {
            m.x += m.vx * dt * speed;
            m.y += m.vy * dt * speed;
            if (m.x < 0.06) { m.x = 0.06; m.vx = Math.abs(m.vx); }
            if (m.x > 0.94) { m.x = 0.94; m.vx = -Math.abs(m.vx); }
            if (m.y < 0.08) { m.y = 0.08; m.vy = Math.abs(m.vy); }
            if (m.y > 0.92) { m.y = 0.92; m.vy = -Math.abs(m.vy); }
          });
        },
        draw(ctx, w, h) {
          const R25 = global.Render25DKit;
          const pal = R25 ? R25.palette() : { dark: false, bg: '#f8fafc', text: '#0f172a', muted: '#475569', border: '#cbd5e1', panelBg: '#ffffff' };
          const dark = pal.dark;

          const dU = A + Q;
          const Uf = Math.max(0, U0 + dU);

          // Background
          const bg = ctx.createLinearGradient(0, 0, 0, h);
          if (dark) { bg.addColorStop(0, '#07101f'); bg.addColorStop(1, '#0f1a2d'); }
          else { bg.addColorStop(0, '#f8fafc'); bg.addColorStop(1, '#eef4fb'); }
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          const benchY = h * 0.79;
          if (R25) R25.drawFloorBench(ctx, 0, benchY, w, h - benchY);

          // Left half: 2.5D Cylinder + Piston + Heat Source/Sink
          const cylW = Math.min(200, Math.max(130, w * 0.23));
          const cylH = Math.min(250, Math.max(165, h * 0.50));
          const cylX = w * 0.26 - cylW / 2;
          const cylY = benchY - cylH - 28;

          if (R25) R25.drawSoftShadow(ctx, cylX + cylW / 2, benchY + 6, cylW * 0.62, 12);

          // Stand legs under cylinder
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, cylX, 0, cylX + 12, 0, 'darkIron') : '#334155';
          ctx.fillRect(cylX + 10, cylY + cylH, 12, 28);
          ctx.fillRect(cylX + cylW - 22, cylY + cylH, 12, 28);

          // Piston position depends on A: A > 0 compresses downward, A < 0 expands upward
          const frac = Math.max(0.28, Math.min(0.82, 0.55 + (A / 400) * 0.24));
          const pistonY = cylY + cylH * frac;
          const gasH = cylY + cylH - pistonY - 6;

          // Gas glow tint based on final internal energy Uf
          const heatRatio = Math.max(0, Math.min(1, Uf / 1400));
          const gasR = Math.round(56 + heatRatio * 192);
          const gasG = Math.round(189 - heatRatio * 90);
          const gasB = Math.round(248 - heatRatio * 185);
          ctx.fillStyle = `rgba(${gasR},${gasG},${gasB},${dark ? 0.28 : 0.22})`;
          ctx.fillRect(cylX + 4, pistonY + 12, cylW - 8, Math.max(4, gasH - 12));

          // Animated gas molecules inside chamber
          const mTop = pistonY + 18;
          const mBot = cylY + cylH - 10;
          const mH = Math.max(12, mBot - mTop);
          mols.forEach(m => {
            const mx = cylX + 10 + m.x * (cylW - 20);
            const my = mTop + m.y * mH;
            ctx.fillStyle = `rgb(${gasR},${Math.max(40, gasG - 20)},${Math.max(30, gasB - 20)})`;
            ctx.beginPath();
            ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.beginPath();
            ctx.arc(mx - 1.3, my - 1.3, 1.3, 0, Math.PI * 2);
            ctx.fill();
          });

          // Glass cylinder shell
          if (R25) {
            R25.drawGlassCylinder(ctx, cylX, cylY, cylW, cylH, { radius: 10, liquidRatio: 0, ticks: 6 });
          } else {
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 2;
            ctx.strokeRect(cylX, cylY, cylW, cylH);
          }

          // Piston rod & metallic plate
          const rodW = 16;
          const rodX = cylX + cylW / 2 - rodW / 2;
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, rodX, 0, rodX + rodW, 0, 'steel') : '#94a3b8';
          ctx.fillRect(rodX, cylY - 46, rodW, pistonY - (cylY - 46));
          rrect(ctx, cylX + 4, pistonY, cylW - 8, 14, 4);
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, cylX, pistonY, cylX, pistonY + 14, 'darkIron') : '#475569';
          ctx.fill();

          // Heat flame (Q > 0) or cooling bars (Q < 0) below cylinder
          const baseCx = cylX + cylW / 2;
          const baseY = cylY + cylH + 26;
          if (Q > 0) {
            const intensity = Math.max(0.3, Math.min(1, Q / 400));
            const nFlames = 3;
            for (let i = 0; i < nFlames; i++) {
              const fx = baseCx + (i - 1) * (cylW * 0.22);
              const fh = (14 + intensity * 18) + Math.sin(t * 14 + i * 2.1) * 3.5;
              const fg = ctx.createRadialGradient(fx, baseY - fh * 0.3, 2, fx, baseY - fh * 0.4, fh * 0.85);
              fg.addColorStop(0, '#fef08a');
              fg.addColorStop(0.55, '#fb923c');
              fg.addColorStop(1, 'rgba(239,68,68,0)');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.moveTo(fx - 10, baseY);
              ctx.quadraticCurveTo(fx, baseY - fh * 1.45, fx + 10, baseY);
              ctx.closePath();
              ctx.fill();
            }
          } else if (Q < 0) {
            const intensity = Math.max(0.3, Math.min(1, -Q / 400));
            ctx.fillStyle = `rgba(56,189,248,${0.32 + intensity * 0.45})`;
            rrect(ctx, cylX + 26, baseY - 14, cylW - 52, 14, 5);
            ctx.fill();
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          // Energy vector arrows (Work A & Heat Q)
          if (showArrows && R25) {
            if (A !== 0) {
              const aUp = A < 0;
              const ax = baseCx;
              const ay1 = aUp ? pistonY - 8 : cylY - 56;
              const ay2 = aUp ? cylY - 56 : pistonY - 8;
              const aCol = A > 0 ? '#0284c7' : '#d97706';
              R25.drawVector3Layer(ctx, ax, ay1, ax, ay2, A > 0 ? 'A > 0' : 'A < 0', { color: aCol, vectorArrow: false, lineWidth: 3, fontSize: 11.5 });
            }
            if (Q !== 0) {
              const qCol = Q > 0 ? '#dc2626' : '#0284c7';
              const qx = cylX - 28;
              const qy = cylY + cylH * 0.72;
              R25.drawVector3Layer(
                ctx,
                Q > 0 ? qx - 38 : qx + 28,
                qy,
                Q > 0 ? qx + 28 : qx - 38,
                qy,
                Q > 0 ? 'Q > 0' : 'Q < 0',
                { color: qCol, vectorArrow: false, lineWidth: 3, fontSize: 11.5 }
              );
            }
          }

          // Title caption under apparatus
          ctx.fillStyle = pal.muted;
          ctx.font = '600 12px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Xi-lanh chứa khí lí tưởng', baseCx, benchY + 26);

          // Right half: Energy Balance Bar Chart (U0, A, Q, ΔU, U)
          const chartX = w * 0.50;
          const chartY = Math.max(24, h * 0.14);
          const chartW = Math.max(200, w * 0.44);
          const chartH = benchY - chartY - 12;

          ctx.save();
          rrect(ctx, chartX, chartY, chartW, chartH, 12);
          ctx.fillStyle = pal.panelBg;
          ctx.fill();
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = pal.text;
          ctx.font = '700 13px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Biểu đồ năng lượng:  ΔU = A + Q', chartX + 16, chartY + 24);

          const bars = [
            { label: 'U₀', val: U0, color: '#64748b' },
            { label: 'A', val: A, color: A >= 0 ? '#0284c7' : '#d97706' },
            { label: 'Q', val: Q, color: Q >= 0 ? '#dc2626' : '#0891b2' },
            { label: 'ΔU', val: dU, color: dU >= 0 ? '#059669' : '#e11d48' },
            { label: 'U', val: Uf, color: '#7c3aed' }
          ];

          const maxAbs = Math.max(1000, Math.abs(U0), Math.abs(Uf), Math.abs(dU), 400);
          const zeroY = chartY + chartH * 0.68;
          const scaleUp = (chartH * 0.46) / maxAbs;

          // Zero baseline
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(chartX + 18, zeroY);
          ctx.lineTo(chartX + chartW - 18, zeroY);
          ctx.stroke();

          const slotW = (chartW - 40) / bars.length;
          const barW = Math.min(44, slotW * 0.6);

          bars.forEach((b, i) => {
            const bx = chartX + 20 + slotW * (i + 0.5) - barW / 2;
            const bh = b.val * scaleUp;
            const by = bh >= 0 ? zeroY - bh : zeroY;
            const absH = Math.max(2, Math.abs(bh));

            rrect(ctx, bx, by, barW, absH, 5);
            ctx.fillStyle = b.color;
            ctx.fill();

            ctx.fillStyle = pal.text;
            ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.textAlign = 'center';
            const valY = bh >= 0 ? by - 8 : by + absH + 12;
            ctx.fillText(b.label === 'U₀' || b.label === 'U' ? `${Math.round(b.val)}` : `${b.val > 0 ? '+' : ''}${Math.round(b.val)}`, bx + barW / 2, valY);

            ctx.fillStyle = pal.muted;
            ctx.font = '700 11.5px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.fillText(b.label, bx + barW / 2, chartY + chartH - 14);
          });
          ctx.restore();

          // Live readouts & status
          const stateText = dU > 0 ? 'Nội năng tăng' : dU < 0 ? 'Nội năng giảm' : 'Nội năng không đổi';
          const stateColor = dU > 0 ? '#059669' : dU < 0 ? '#e11d48' : '#64748b';
          api.setReadout('dU', signedStr(dU), stateColor);
          api.setReadout('Uf', `${Math.round(Uf)} J`, '#7c3aed');
          api.setReadout('state', stateText, stateColor);
          api.setStatus(`ΔU = A + Q = ${signedStr(A)} + (${signedStr(Q)}) = ${signedStr(dU)} · ${stateText}`);
        }
      };
    }
  };

  const group = window.PhysicsSimCatalog.groups.thermo_modern;
  const pending = group.find(sim => sim.id === SIM_DEF.id);
  if (pending) Object.assign(pending, SIM_DEF);
  else group.push(SIM_DEF);
})(window);
