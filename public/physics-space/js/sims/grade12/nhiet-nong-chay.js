/* =====================================================================
   PhysicsSpace — KNTT 12, Bài 5: Thực hành đo Nhiệt nóng chảy riêng
   (frontend/js/sims/grade12/nhiet-nong-chay.js)
   High-craft 2.5D calorimeter experiment using Render25DKit:
     - Crushed solid melting smoothly into liquid inside calorimeter
     - Digital Wattmeter, Stopwatch & Thermometer
     - Live T(t) melting curve with flat plateau at Tm + table with ± Δλ
   Classic <script> safe — registers onto window.SIMS_THERMO_MODERN.
   ===================================================================== */
(function (global) {
  'use strict';

  const SOLIDS = {
    ice: {
      name: 'Nước đá',
      Tm: 0,
      Tstart: -15,
      Tend: 20,
      cSolid: 2100,
      cLiq: 4180,
      lambda: 334000,
      solidColor: 'rgba(186, 230, 253, 0.90)',
      liqColor: 'rgba(56, 189, 248, 0.45)',
      liqTop: 'rgba(186, 230, 253, 0.65)'
    },
    wax: {
      name: 'Sáp parafin',
      Tm: 58,
      Tstart: 40,
      Tend: 75,
      cSolid: 2500,
      cLiq: 2100,
      lambda: 147000,
      solidColor: 'rgba(254, 240, 138, 0.92)',
      liqColor: 'rgba(250, 204, 21, 0.44)',
      liqTop: 'rgba(254, 249, 195, 0.7)'
    }
  };

  const SIM_DEF = {
    id: 'latent_fusion',
    lessonId: '12-05',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Đo nhiệt nóng chảy riêng (λ)',
    hint: 'Theo dõi đoạn nằm ngang tại nhiệt độ nóng chảy trên đồ thị T(t), bấm "Ghi số liệu" để xác định λ̄ ± Δλ',
    formulas: ['Q = \\lambda m', '\\lambda = \\frac{\\mathcal{P}\\,\\Delta t}{m}'],
    guide: 'Thí nghiệm chuẩn KNTT 2018: trong giai đoạn nóng chảy, nhiệt độ giữ nguyên tại T_nc và phần rắn chuyển dần thành lỏng.',
    tlMax: 240,
    create(api) {
      let solidKey = 'ice';
      let mass = 0.15;
      let power = 350;
      let envLoss = true;
      let t = 0;
      let history = [];
      let records = [];
      let lastHistT = -1;

      function phaseTimes() {
        const s = SOLIDS[solidKey] || SOLIDS.ice;
        const effP = envLoss ? power * 0.93 : power;
        const t1 = (mass * s.cSolid * (s.Tm - s.Tstart)) / effP;
        const tMelt = (mass * s.lambda) / effP;
        const t2 = t1 + tMelt;
        const t3 = t2 + (mass * s.cLiq * (s.Tend - s.Tm)) / effP;
        return { s, effP, t1, tMelt, t2, t3 };
      }

      function evalState(timeSec) {
        const { s, t1, tMelt, t2 } = phaseTimes();
        if (timeSec <= t1) {
          const frac = t1 > 0 ? timeSec / t1 : 1;
          return { T: s.Tstart + frac * (s.Tm - s.Tstart), melted: 0, phase: 'Rắn đang nóng lên' };
        }
        if (timeSec <= t2) {
          const frac = tMelt > 0 ? (timeSec - t1) / tMelt : 1;
          return { T: s.Tm, melted: Math.max(0, Math.min(1, frac)), phase: 'Đang nóng chảy (T = const)' };
        }
        const extra = ((timeSec - t2) * (envLoss ? power * 0.93 : power)) / (mass * s.cLiq);
        return { T: Math.min(99, s.Tm + extra), melted: 1, phase: 'Lỏng đang nóng lên' };
      }

      function recordLambda() {
        const { s, tMelt } = phaseTimes();
        const noise = envLoss ? Math.sin((records.length + 1) * 9.7 + t * 0.9) * 0.025 : 0;
        const measured = s.lambda * (envLoss ? 1 / 0.93 : 1) * (1 + noise);
        if (records.length >= 5) records.shift();
        records.push({ tMelt, P: power, lam: measured });
      }

      function statsOfRecords() {
        if (!records.length) return null;
        const mean = records.reduce((a, r) => a + r.lam, 0) / records.length;
        const absErr = records.reduce((a, r) => a + Math.abs(r.lam - mean), 0) / records.length;
        return { mean, absErr, rel: mean > 0 ? (absErr / mean) * 100 : 0 };
      }

      function resetSim() {
        t = 0;
        history = [{ t: 0, T: evalState(0).T }];
        lastHistT = 0;
      }

      api.addSelect({
        label: 'Chất rắn',
        options: [
          { value: 'ice', label: 'Nước đá (0 °C, 334 kJ/kg)' },
          { value: 'wax', label: 'Sáp parafin (58 °C, 147 kJ/kg)' }
        ],
        value: solidKey,
        onChange: v => { solidKey = v; records = []; resetSim(); }
      });
      api.addSlider({ label: 'Khối lượng m', min: 0.05, max: 0.3, step: 0.01, value: mass, unit: 'kg', decimals: 2, onChange: v => { mass = v; resetSim(); } });
      api.addSlider({ label: 'Công suất 𝒫', min: 150, max: 600, step: 10, value: power, unit: 'W', decimals: 0, onChange: v => { power = v; } });
      api.addToggle({ label: 'Hao phí nhiệt môi trường', checked: envLoss, onChange: v => { envLoss = !!v; } });
      api.addButtons([
        { label: 'Ghi số liệu', onClick: () => recordLambda() },
        { label: 'Xóa bảng', onClick: () => { records = []; } }
      ]);

      api.addReadout('temp', 'Nhiệt độ T', '-15.0 °C');
      api.addReadout('phase', 'Giai đoạn', 'Rắn đang nóng lên');
      api.addReadout('lamMeas', 'λ̄ đo được', '—');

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
          records = [];
          resetSim();
        },
        update(dt) {
          const { t3 } = phaseTimes();
          t += dt * 10;
          if (t > Math.max(180, t3)) resetSim();
          const st = evalState(t);
          if (t - lastHistT >= 1.8 || history.length === 0) {
            history.push({ t, T: st.T });
            if (history.length > 180) history.shift();
            lastHistT = t;
          }
        },
        draw(ctx, w, h) {
          const R25 = global.Render25DKit;
          const pal = R25 ? R25.palette() : { dark: false, bg: '#f8fafc', text: '#0f172a', muted: '#475569', border: '#cbd5e1', panelBg: '#ffffff' };
          const { s, t1, t2, t3 } = phaseTimes();
          const st = evalState(t);

          const bg = ctx.createLinearGradient(0, 0, 0, h);
          if (pal.dark) { bg.addColorStop(0, '#07101f'); bg.addColorStop(1, '#0f1a2d'); }
          else { bg.addColorStop(0, '#f8fafc'); bg.addColorStop(1, '#ecf3fa'); }
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          const benchY = h * 0.78;
          if (R25) R25.drawFloorBench(ctx, 0, benchY, w, h - benchY);

          const calW = Math.min(176, Math.max(125, w * 0.21));
          const calH = Math.min(205, Math.max(145, h * 0.42));
          const calX = w * 0.21 - calW / 2;
          const calY = benchY - calH - 4;

          if (R25) R25.drawSoftShadow(ctx, calX + calW / 2, benchY + 5, calW * 0.62, 11);

          rrect(ctx, calX - 10, calY + 14, calW + 20, calH - 12, 12);
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, calX - 10, 0, calX + calW + 10, 0, 'aluminum') : '#cbd5e1';
          ctx.fill();
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          const liqRatio = 0.08 + st.melted * 0.56;
          if (R25) {
            R25.drawGlassCylinder(ctx, calX + 4, calY + 20, calW - 8, calH - 28, {
              radius: 8,
              liquidRatio: liqRatio,
              liquidColor: s.liqColor,
              liquidTopColor: s.liqTop,
              ticks: 5
            });
          }

          const remain = Math.max(0, 1 - st.melted);
          if (remain > 0.02) {
            const cubeScale = 0.42 + 0.58 * Math.pow(remain, 0.5);
            const sz = Math.min(28, calW * 0.16) * cubeScale;
            for (let i = 0; i < 5; i++) {
              const cx = calX + 26 + (i % 3) * (calW - 52) * 0.45 + (i >= 3 ? 16 : 0);
              const cy = calY + calH - 30 - (i >= 3 ? sz * 0.92 : 0) - st.melted * 22;
              ctx.save();
              rrect(ctx, cx - sz / 2, cy - sz / 2, sz, sz, 4);
              ctx.fillStyle = s.solidColor;
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.85)';
              ctx.lineWidth = 1.2;
              ctx.stroke();
              ctx.restore();
            }
          }

          if (R25) {
            R25.drawCopperCoil(ctx, calX + calW * 0.24, calY + calH - 42, calW * 0.52, 24, 5, { hot: true, wireWidth: 4 });
          }

          rrect(ctx, calX - 14, calY + 6, calW + 28, 12, 5);
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, calX - 14, 0, calX + calW + 14, 0, 'darkIron') : '#334155';
          ctx.fill();
          const thX = calX + calW * 0.55;
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(thX - 2, calY - 36, 4, calH * 0.62);
          ctx.fillStyle = '#ef4444';
          const tNorm = Math.max(0.08, Math.min(1, (st.T + 20) / 100));
          const mH = tNorm * calH * 0.5;
          ctx.fillRect(thX - 1.5, calY + calH * 0.5 - mH, 3, mH);

          const meterW = Math.min(130, Math.max(102, w * 0.145));
          const meterX = calX + calW + 20;
          if (R25) {
            R25.drawDigitalMeter(ctx, meterX, calY + 12, meterW, 52, 'OÁT KẾ (𝒫)', String(Math.round(power)), 'W');
            R25.drawDigitalMeter(ctx, meterX, calY + 76, meterW, 52, 'ĐỒNG HỒ (t)', t.toFixed(0), 's', { lcdText: '#7dd3fc' });
            R25.drawDigitalMeter(ctx, meterX, calY + 140, meterW, 52, 'NHIỆT KẾ (T)', st.T.toFixed(1), '°C', { lcdText: '#fcd34d' });
          }

          ctx.fillStyle = pal.muted;
          ctx.font = '600 11.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${s.name} — đã nóng chảy ${Math.round(st.melted * 100)}%`, calX + calW / 2, benchY + 24);

          const rightX = Math.max(meterX + meterW + 20, w * 0.49);
          const rightW = Math.max(200, w - rightX - 18);

          const gY = 20;
          const gH = Math.max(142, benchY * 0.50 - 10);
          ctx.save();
          rrect(ctx, rightX, gY, rightW, gH, 10);
          ctx.fillStyle = pal.panelBg;
          ctx.fill();
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = pal.text;
          ctx.font = '700 12px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Đường cong nóng chảy  T(t)', rightX + 12, gY + 19);

          const gx = rightX + 42;
          const gy = gY + 34;
          const gw = rightW - 56;
          const gh = gH - 56;
          const tMaxPlot = Math.max(60, Math.ceil(t3 / 30) * 30);
          const tMinY = s.Tstart - 6;
          const tMaxY = s.Tend + 10;
          const mapX = (tv) => gx + Math.min(1, tv / tMaxPlot) * gw;
          const mapY = (Tv) => gy + gh - Math.max(0, Math.min(1, (Tv - tMinY) / (tMaxY - tMinY))) * gh;

          const px1 = mapX(t1);
          const px2 = mapX(t2);
          ctx.fillStyle = pal.dark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(14, 165, 233, 0.10)';
          ctx.fillRect(px1, gy, Math.max(2, px2 - px1), gh);

          ctx.strokeStyle = pal.muted;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, gy + gh);
          ctx.lineTo(gx + gw, gy + gh);
          ctx.stroke();

          const pyTm = mapY(s.Tm);
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(gx, pyTm);
          ctx.lineTo(gx + gw, pyTm);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#0284c7';
          ctx.font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`T = ${s.Tm}°C (nóng chảy)`, (px1 + px2) / 2, pyTm - 7);

          if (history.length > 1) {
            ctx.strokeStyle = '#e11d48';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            history.forEach((pt, i) => {
              const px = mapX(pt.t);
              const py = mapY(pt.T);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            });
            ctx.stroke();
          }

          ctx.fillStyle = pal.muted;
          ctx.font = '500 10px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(`${tMaxY}°`, gx - 5, gy + 4);
          ctx.fillText(`${s.Tm}°`, gx - 5, pyTm + 3);
          ctx.fillText(`${tMinY}°`, gx - 5, gy + gh);
          ctx.textAlign = 'center';
          ctx.fillText('0 s', gx, gy + gh + 12);
          ctx.fillText(`${tMaxPlot} s`, gx + gw, gy + gh + 12);
          ctx.restore();

          const tblY = gY + gH + 14;
          const stats = statsOfRecords();
          const headers = ['Lần', 'Δt (s)', '𝒫 (W)', 'λ đo (kJ/kg)'];
          const rows = records.map((r, i) => [
            String(i + 1),
            r.tMelt.toFixed(1),
            String(Math.round(r.P)),
            (r.lam / 1000).toFixed(1)
          ]);
          if (stats) {
            rows.push(['TB', '—', '—', `${(stats.mean / 1000).toFixed(1)} ± ${(stats.absErr / 1000).toFixed(1)}`]);
          } else {
            rows.push(['—', '—', '—', 'Bấm "Ghi số liệu"']);
          }
          if (R25) {
            R25.drawDataTable(ctx, rightX, tblY, rightW, headers, rows, {
              rowHeight: 22,
              headerHeight: 26,
              highlightLast: !!stats
            });
          }

          api.setReadout('temp', `${st.T.toFixed(1)} °C`, '#d97706');
          api.setReadout('phase', st.phase, st.melted > 0 && st.melted < 1 ? '#0284c7' : pal.muted);
          if (stats) {
            api.setReadout('lamMeas', `${(stats.mean / 1000).toFixed(1)} ± ${(stats.absErr / 1000).toFixed(1)} kJ/kg`, '#0284c7');
          } else {
            api.setReadout('lamMeas', 'Chưa ghi dữ liệu', pal.muted);
          }
          api.setStatus(`${s.name} · ${st.phase} · λ chuẩn = ${(s.lambda / 1000).toFixed(0)} kJ/kg`);
        }
      };
    }
  };

  const group = window.PhysicsSimCatalog.groups.thermo_modern;
  const pending = group.find(sim => sim.id === SIM_DEF.id);
  if (pending) Object.assign(pending, SIM_DEF);
  else group.push(SIM_DEF);
})(window);
