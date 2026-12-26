/* =====================================================================
   PhysicsSpace — KNTT 12, Bài 4: Thực hành đo Nhiệt dung riêng
   (frontend/js/sims/grade12/nhiet-dung-rieng.js)
   High-craft 2.5D calorimeter experiment using Render25DKit:
     - Calorimeter vessel, glass liner, copper heating coil, stirrer
     - Digital Wattmeter, Stopwatch & Thermometer
     - Live T(t) heating curve + recordable data table with ± Δc
   Classic <script> safe — registers onto window.SIMS_THERMO_MODERN.
   ===================================================================== */
(function (global) {
  'use strict';

  const LIQUIDS = {
    water:   { name: 'Nước',    c: 4180, color: 'rgba(56, 189, 248, 0.48)', top: 'rgba(186, 230, 253, 0.65)' },
    ethanol: { name: 'Ethanol', c: 2440, color: 'rgba(167, 139, 250, 0.42)', top: 'rgba(221, 214, 254, 0.6)' },
    oil:     { name: 'Dầu ăn',  c: 2000, color: 'rgba(250, 204, 21, 0.42)', top: 'rgba(254, 240, 138, 0.6)' }
  };

  const SIM_DEF = {
    id: 'specific_heat',
    lessonId: '12-04',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Đo nhiệt dung riêng (c)',
    hint: 'Chọn chất lỏng, bật đun và bấm "Ghi số liệu" nhiều lần để xác định c̄ ± Δc từ bảng đo',
    formulas: ['Q = mc\\Delta T', 'c = \\frac{\\mathcal{P}\\,\\Delta t}{m\\,\\Delta T}'],
    guide: 'Thí nghiệm chuẩn KNTT 2018: bình nhiệt lượng kế, dây nung, oát kế, nhiệt kế điện tử và đồng hồ bấm giờ. Bật hao phí nhiệt để quan sát sai số thực nghiệm.',
    tlMax: 180,
    create(api) {
      let liqKey = 'water';
      let mass = 0.20;      // kg
      let power = 200;      // W
      let T0 = 25;          // °C
      let envLoss = true;
      let t = 0;            // s
      let currentT = T0;
      let history = [];     // { t, T }
      let records = [];     // { t, T, P, c }
      let lastHistT = -1;

      function currentTempAt(timeSec) {
        const liq = LIQUIDS[liqKey] || LIQUIDS.water;
        const effPower = envLoss ? power * 0.94 : power;
        // Small thermal damping if heat loss is enabled
        const rate = effPower / (mass * liq.c);
        if (!envLoss) return Math.min(99.5, T0 + rate * timeSec);
        const kLoss = 0.00055;
        const dTInf = rate / kLoss;
        const T = T0 + dTInf * (1 - Math.exp(-kLoss * timeSec));
        return Math.min(99.5, T);
      }

      function noiseFor(idx) {
        return Math.sin(idx * 12.9898 + t * 1.7) * 0.015;
      }

      function recordPoint() {
        if (t < 4) return;
        const dT = Math.max(0.1, currentT - T0);
        const cIdeal = (power * t) / (mass * dT);
        const noise = envLoss ? noiseFor(records.length + 1) : 0;
        const cMeasured = cIdeal * (1 + noise);
        if (records.length >= 5) records.shift();
        records.push({
          t: t,
          T: currentT,
          P: power,
          c: cMeasured
        });
      }

      function statsOfRecords() {
        if (!records.length) return null;
        const mean = records.reduce((a, r) => a + r.c, 0) / records.length;
        const absErr = records.reduce((a, r) => a + Math.abs(r.c - mean), 0) / records.length;
        return { mean, absErr, rel: mean > 0 ? (absErr / mean) * 100 : 0 };
      }

      api.addSelect({
        label: 'Chất lỏng',
        options: [
          { value: 'water', label: 'Nước (4180 J/kg·K)' },
          { value: 'ethanol', label: 'Ethanol (2440 J/kg·K)' },
          { value: 'oil', label: 'Dầu ăn (2000 J/kg·K)' }
        ],
        value: liqKey,
        onChange: v => {
          liqKey = v;
          t = 0; currentT = T0; history = [{ t: 0, T: T0 }]; records = []; lastHistT = 0;
        }
      });
      api.addSlider({ label: 'Khối lượng m', min: 0.1, max: 0.5, step: 0.05, value: mass, unit: 'kg', decimals: 2, onChange: v => { mass = v; } });
      api.addSlider({ label: 'Công suất 𝒫', min: 50, max: 500, step: 10, value: power, unit: 'W', decimals: 0, onChange: v => { power = v; } });
      api.addSlider({ label: 'Nhiệt độ đầu T₀', min: 15, max: 40, step: 1, value: T0, unit: '°C', decimals: 0, onChange: v => { T0 = v; if (t < 1) currentT = T0; } });
      api.addToggle({ label: 'Hao phí nhiệt môi trường', checked: envLoss, onChange: v => { envLoss = !!v; } });
      api.addButtons([
        { label: 'Ghi số liệu', onClick: () => recordPoint() },
        { label: 'Xóa bảng', onClick: () => { records = []; } }
      ]);

      api.addReadout('temp', 'Nhiệt độ T', '25.0 °C');
      api.addReadout('cMeas', 'c̄ đo được', '—');
      api.addReadout('err', 'Sai số tương đối', '—');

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
          t = 0;
          currentT = T0;
          history = [{ t: 0, T: T0 }];
          records = [];
          lastHistT = 0;
        },
        update(dt) {
          t = Math.min(180, t + dt * 4.5); // accelerated realistic lab clock
          currentT = currentTempAt(t);
          if (t - lastHistT >= 1.5 || history.length === 0) {
            history.push({ t, T: currentT });
            if (history.length > 140) history.shift();
            lastHistT = t;
          }
        },
        draw(ctx, w, h) {
          const R25 = global.Render25DKit;
          const pal = R25 ? R25.palette() : { dark: false, bg: '#f8fafc', text: '#0f172a', muted: '#475569', border: '#cbd5e1', panelBg: '#ffffff' };
          const liq = LIQUIDS[liqKey] || LIQUIDS.water;

          // Studio background
          const bg = ctx.createLinearGradient(0, 0, 0, h);
          if (pal.dark) { bg.addColorStop(0, '#07101f'); bg.addColorStop(1, '#0f1a2d'); }
          else { bg.addColorStop(0, '#f8fafc'); bg.addColorStop(1, '#ecf3fa'); }
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          const benchY = h * 0.78;
          if (R25) R25.drawFloorBench(ctx, 0, benchY, w, h - benchY);

          // ---- LEFT: 2.5D Calorimeter Apparatus ----
          const calW = Math.min(176, Math.max(125, w * 0.21));
          const calH = Math.min(205, Math.max(145, h * 0.42));
          const calX = w * 0.22 - calW / 2;
          const calY = benchY - calH - 4;

          if (R25) R25.drawSoftShadow(ctx, calX + calW / 2, benchY + 5, calW * 0.62, 11);

          // Outer insulated shell
          rrect(ctx, calX - 10, calY + 14, calW + 20, calH - 12, 12);
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, calX - 10, 0, calX + calW + 10, 0, 'aluminum') : '#cbd5e1';
          ctx.fill();
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Inner glass beaker filled with selected liquid
          const fillRatio = Math.max(0.32, Math.min(0.84, 0.28 + mass * 1.05));
          if (R25) {
            R25.drawGlassCylinder(ctx, calX + 4, calY + 20, calW - 8, calH - 28, {
              radius: 8,
              liquidRatio: fillRatio,
              liquidColor: liq.color,
              liquidTopColor: liq.top,
              ticks: 5
            });
          }

          // Copper heating coil immersed in liquid
          const coilW = calW * 0.34;
          const coilH = calH * 0.36;
          const coilX = calX + calW * 0.28;
          const coilY = calY + calH - coilH - 22;
          if (R25) {
            R25.drawCopperCoil(ctx, coilX, coilY, coilW, coilH, 7, { hot: power >= 180, wireWidth: 4.5 });
          }

          // Gently bobbing glass stirring rod
          const stirX = calX + calW * 0.72;
          const stirOff = Math.sin(t * 2.4) * 8;
          ctx.strokeStyle = pal.dark ? 'rgba(226,232,240,0.65)' : 'rgba(51,65,85,0.65)';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(stirX, calY - 22 + stirOff);
          ctx.lineTo(stirX, calY + calH - 26 + stirOff);
          ctx.stroke();

          // Lid
          rrect(ctx, calX - 14, calY + 6, calW + 28, 12, 5);
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, calX - 14, 0, calX + calW + 14, 0, 'darkIron') : '#334155';
          ctx.fill();

          // Thermometer probe sticking up
          const thX = calX + calW * 0.56;
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(thX - 2, calY - 38, 4, calH * 0.65);
          ctx.fillStyle = '#ef4444';
          const mercuryH = Math.max(8, Math.min(calH * 0.55, ((currentT - 10) / 90) * calH * 0.52));
          ctx.fillRect(thX - 1.5, calY + calH * 0.52 - mercuryH, 3, mercuryH);

          // Digital meters next to calorimeter
          const meterW = Math.min(130, Math.max(104, w * 0.145));
          const meterX = calX + calW + 22;
          if (R25) {
            R25.drawDigitalMeter(ctx, meterX, calY + 12, meterW, 52, 'OÁT KẾ (𝒫)', String(Math.round(power)), 'W');
            R25.drawDigitalMeter(ctx, meterX, calY + 76, meterW, 52, 'ĐỒNG HỒ (t)', t.toFixed(1), 's', { lcdText: '#7dd3fc' });
            R25.drawDigitalMeter(ctx, meterX, calY + 140, meterW, 52, 'NHIỆT KẾ (T)', currentT.toFixed(1), '°C', { lcdText: '#fcd34d' });
          }

          // Label under bench
          ctx.fillStyle = pal.muted;
          ctx.font = '600 11.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Bình nhiệt lượng kế — ${liq.name} (${mass.toFixed(2)} kg)`, calX + calW / 2, benchY + 24);

          // ---- RIGHT: Live T(t) Graph (top) + Measurement Table (bottom) ----
          const rightX = Math.max(meterX + meterW + 20, w * 0.50);
          const rightW = Math.max(200, w - rightX - 18);

          // Graph card
          const gY = 20;
          const gH = Math.max(135, benchY * 0.48 - 10);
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
          ctx.fillText('Đồ thị nhiệt độ theo thời gian  T(t)', rightX + 12, gY + 19);

          const gx = rightX + 42;
          const gy = gY + 32;
          const gw = rightW - 56;
          const gh = gH - 54;

          // Axes
          ctx.strokeStyle = pal.muted;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, gy + gh);
          ctx.lineTo(gx + gw, gy + gh);
          ctx.stroke();

          // Plot curve
          if (history.length > 1) {
            const tMaxPlot = Math.max(60, Math.ceil(t / 30) * 30);
            const tMinY = Math.max(0, T0 - 5);
            const tMaxY = Math.max(T0 + 25, Math.ceil(currentT / 10) * 10 + 5);

            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            history.forEach((pt, idx) => {
              const px = gx + (pt.t / tMaxPlot) * gw;
              const py = gy + gh - ((pt.T - tMinY) / (tMaxY - tMinY)) * gh;
              if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            });
            ctx.stroke();

            // Axis labels
            ctx.fillStyle = pal.muted;
            ctx.font = '500 10px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(`${tMaxY}°`, gx - 5, gy + 4);
            ctx.fillText(`${tMinY}°`, gx - 5, gy + gh);
            ctx.textAlign = 'center';
            ctx.fillText('0 s', gx, gy + gh + 12);
            ctx.fillText(`${tMaxPlot} s`, gx + gw, gy + gh + 12);
          }
          ctx.restore();

          // Measurement Table with ± Δc
          const tblY = gY + gH + 14;
          const stats = statsOfRecords();
          const headers = ['Lần', 't (s)', 'T (°C)', 'c đo (J/kg·K)'];
          const rows = records.map((r, i) => [
            String(i + 1),
            r.t.toFixed(1),
            r.T.toFixed(1),
            Math.round(r.c).toString()
          ]);
          if (stats) {
            rows.push(['TB', '—', '—', `${Math.round(stats.mean)} ± ${Math.round(stats.absErr)}`]);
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

          // Update readouts
          api.setReadout('temp', `${currentT.toFixed(1)} °C`, '#d97706');
          if (stats) {
            api.setReadout('cMeas', `${Math.round(stats.mean)} ± ${Math.round(stats.absErr)} J/(kg·K)`, '#0284c7');
            api.setReadout('err', `${stats.rel.toFixed(1)}%`, stats.rel < 3 ? '#059669' : '#d97706');
          } else {
            api.setReadout('cMeas', 'Chưa ghi dữ liệu', pal.muted);
            api.setReadout('err', '—', pal.muted);
          }
          const cRef = liq.c;
          api.setStatus(`Đang đun ${liq.name} (c chuẩn = ${cRef} J/(kg·K)) · t = ${t.toFixed(1)} s · T = ${currentT.toFixed(1)} °C`);
        }
      };
    }
  };

  const group = window.PhysicsSimCatalog.groups.thermo_modern;
  const pending = group.find(sim => sim.id === SIM_DEF.id);
  if (pending) Object.assign(pending, SIM_DEF);
  else group.push(SIM_DEF);
})(window);
