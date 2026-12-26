/* =====================================================================
   PhysicsSpace — KNTT 12, Bài 6: Thực hành đo Nhiệt hoá hơi riêng
   (frontend/js/sims/grade12/nhiet-hoa-hoi.js)
   High-craft 2.5D boiling vessel on digital electronic balance:
     - Boiling bubbles & rising steam puffs as liquid level drops
     - Digital Wattmeter, Stopwatch & Electronic Scale m(t)
     - Live m(t) mass-loss graph + recordable data table with ± ΔL
   Classic <script> safe — registers onto window.SIMS_THERMO_MODERN.
   ===================================================================== */
(function (global) {
  'use strict';

  const LIQUIDS = {
    water: {
      name: 'Nước',
      Tb: 100,
      L: 2260000, // J/kg
      color: 'rgba(56, 189, 248, 0.46)',
      top: 'rgba(186, 230, 253, 0.68)'
    },
    ethanol: {
      name: 'Ethanol',
      Tb: 78,
      L: 846000,
      color: 'rgba(167, 139, 250, 0.42)',
      top: 'rgba(221, 214, 254, 0.66)'
    }
  };

  const SIM_DEF = {
    id: 'latent_vapor',
    lessonId: '12-06',
    grade: '12',
    topic: 'Vật lí nhiệt',
    title: 'Đo nhiệt hoá hơi riêng (L)',
    hint: 'Theo dõi độ giảm khối lượng Δm trên cân điện tử khi nước sôi và bấm "Ghi số liệu" để xác định L̄ ± ΔL',
    formulas: ['Q = Lm', 'L = \\frac{\\mathcal{P}\\,\\Delta t}{\\Delta m}'],
    guide: 'Thí nghiệm chuẩn KNTT 2018: đặt ấm/bình nước đang sôi trên cân điện tử, đọc công suất oát kế 𝒫 và độ giảm khối lượng Δm sau thời gian Δt.',
    tlMax: 240,
    create(api) {
      let liqKey = 'water';
      let m0 = 0.25;      // kg
      let power = 500;    // W
      let envLoss = true;
      let t = 0;          // s
      let history = [];
      let records = [];
      let lastHistT = -1;

      const hash = (n) => {
        const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return s - Math.floor(s);
      };
      const bubbles = Array.from({ length: 14 }, (_, i) => ({
        x: 0.14 + hash(i * 2.7) * 0.72,
        y: hash(i * 4.3),
        r: 2 + hash(i * 6.1) * 3.2,
        spd: 0.45 + hash(i * 8.9) * 0.7
      }));
      const puffs = Array.from({ length: 10 }, (_, i) => ({
        u: i / 10,
        drift: (hash(i * 11.3) - 0.5) * 28,
        sz: 8 + hash(i * 13.7) * 10
      }));

      function massAt(timeSec) {
        const liq = LIQUIDS[liqKey] || LIQUIDS.water;
        const effP = envLoss ? power * 0.92 : power;
        const dm = (effP * timeSec) / liq.L;
        return Math.max(0.02, m0 - dm);
      }

      function recordPoint() {
        if (t < 10) return;
        const liq = LIQUIDS[liqKey] || LIQUIDS.water;
        const mNow = massAt(t);
        const dm = Math.max(0.001, m0 - mNow);
        const Lideal = (power * t) / dm;
        const noise = envLoss ? Math.sin((records.length + 1) * 11.1 + t * 0.7) * 0.022 : 0;
        const Lmeas = Lideal * (1 + noise);
        if (records.length >= 5) records.shift();
        records.push({ t, dm, L: Lmeas });
      }

      function statsOfRecords() {
        if (!records.length) return null;
        const mean = records.reduce((a, r) => a + r.L, 0) / records.length;
        const absErr = records.reduce((a, r) => a + Math.abs(r.L - mean), 0) / records.length;
        return { mean, absErr, rel: mean > 0 ? (absErr / mean) * 100 : 0 };
      }

      function resetSim() {
        t = 0;
        history = [{ t: 0, m: m0 }];
        lastHistT = 0;
      }

      api.addSelect({
        label: 'Chất lỏng',
        options: [
          { value: 'water', label: 'Nước (100 °C, 2,26 MJ/kg)' },
          { value: 'ethanol', label: 'Ethanol (78 °C, 0,85 MJ/kg)' }
        ],
        value: liqKey,
        onChange: v => { liqKey = v; records = []; resetSim(); }
      });
      api.addSlider({ label: 'Khối lượng đầu m₀', min: 0.15, max: 0.4, step: 0.01, value: m0, unit: 'kg', decimals: 2, onChange: v => { m0 = v; resetSim(); } });
      api.addSlider({ label: 'Công suất 𝒫', min: 200, max: 800, step: 20, value: power, unit: 'W', decimals: 0, onChange: v => { power = v; } });
      api.addToggle({ label: 'Hao phí nhiệt môi trường', checked: envLoss, onChange: v => { envLoss = !!v; } });
      api.addButtons([
        { label: 'Ghi số liệu', onClick: () => recordPoint() },
        { label: 'Xóa bảng', onClick: () => { records = []; } }
      ]);

      api.addReadout('mass', 'Khối lượng m', '250.0 g');
      api.addReadout('dm', 'Đã bay hơi Δm', '0.0 g');
      api.addReadout('lMeas', 'L̄ đo được', '—');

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
          t += dt * 12; // accelerated realistic lab clock
          const mNow = massAt(t);
          if (mNow <= 0.03 || t > 600) resetSim();
          if (t - lastHistT >= 4 || history.length === 0) {
            history.push({ t, m: massAt(t) });
            if (history.length > 160) history.shift();
            lastHistT = t;
          }
          const boilRate = 0.6 + (power / 800) * 1.1;
          bubbles.forEach(b => {
            b.y += dt * b.spd * boilRate;
            if (b.y > 1) b.y -= 1;
          });
          puffs.forEach(p => {
            p.u += dt * (0.28 + (power / 800) * 0.35);
            if (p.u > 1) p.u -= 1;
          });
        },
        draw(ctx, w, h) {
          const R25 = global.Render25DKit;
          const pal = R25 ? R25.palette() : { dark: false, bg: '#f8fafc', text: '#0f172a', muted: '#475569', border: '#cbd5e1', panelBg: '#ffffff' };
          const liq = LIQUIDS[liqKey] || LIQUIDS.water;
          const mNow = massAt(t);
          const dm = Math.max(0, m0 - mNow);

          const bg = ctx.createLinearGradient(0, 0, 0, h);
          if (pal.dark) { bg.addColorStop(0, '#07101f'); bg.addColorStop(1, '#0f1a2d'); }
          else { bg.addColorStop(0, '#f8fafc'); bg.addColorStop(1, '#ecf3fa'); }
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          const benchY = h * 0.78;
          if (R25) R25.drawFloorBench(ctx, 0, benchY, w, h - benchY);

          // ---- LEFT: Electronic Scale + Open Boiling Beaker ----
          const scaleW = Math.min(200, Math.max(145, w * 0.24));
          const scaleH = 38;
          const scaleX = w * 0.22 - scaleW / 2;
          const scaleY = benchY - scaleH - 2;

          if (R25) R25.drawSoftShadow(ctx, scaleX + scaleW / 2, benchY + 5, scaleW * 0.56, 10);

          // Scale base body
          rrect(ctx, scaleX, scaleY, scaleW, scaleH, 7);
          ctx.fillStyle = R25 ? R25.metalGradient(ctx, scaleX, scaleY, scaleX, scaleY + scaleH, 'aluminum') : '#cbd5e1';
          ctx.fill();
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Embedded scale LCD
          rrect(ctx, scaleX + scaleW * 0.24, scaleY + 9, scaleW * 0.52, 20, 4);
          ctx.fillStyle = '#0f2922';
          ctx.fill();
          ctx.fillStyle = '#5eead4';
          ctx.font = '700 12px "JetBrains Mono", Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${(mNow * 1000).toFixed(1)} g`, scaleX + scaleW / 2, scaleY + 19.5);

          // Open glass beaker on scale
          const bkW = scaleW * 0.78;
          const bkH = Math.min(185, Math.max(130, h * 0.37));
          const bkX = scaleX + (scaleW - bkW) / 2;
          const bkY = scaleY - bkH - 2;
          const liqRatio = Math.max(0.08, Math.min(0.84, (mNow / 0.4) * 0.8));

          if (R25) {
            R25.drawGlassCylinder(ctx, bkX, bkY, bkW, bkH, {
              radius: 8,
              liquidRatio: liqRatio,
              liquidColor: liq.color,
              liquidTopColor: liq.top,
              ticks: 5
            });
          }

          // Copper heating element inside beaker
          if (R25) {
            R25.drawCopperCoil(ctx, bkX + bkW * 0.22, bkY + bkH - 36, bkW * 0.56, 22, 5, { hot: true, wireWidth: 4 });
          }

          // Boiling bubbles inside liquid
          const liqH = Math.max(10, (bkH - 12) * liqRatio);
          const liqTopY = bkY + bkH - 4 - liqH;
          bubbles.forEach(b => {
            const bx = bkX + 6 + b.x * (bkW - 12);
            const by = bkY + bkH - 10 - b.y * (liqH - 8);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx, by, b.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });

          // Rising steam puffs above open beaker
          puffs.forEach(p => {
            const px = bkX + bkW / 2 + p.drift * p.u;
            const py = liqTopY - p.u * 92;
            const alpha = (1 - p.u) * (pal.dark ? 0.28 : 0.36);
            ctx.fillStyle = pal.dark ? `rgba(226, 232, 240, ${alpha})` : `rgba(148, 163, 184, ${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, p.sz * (0.7 + p.u * 0.9), 0, Math.PI * 2);
            ctx.fill();
          });

          // Digital meters
          const meterW = Math.min(130, Math.max(102, w * 0.145));
          const meterX = scaleX + scaleW + 18;
          if (R25) {
            R25.drawDigitalMeter(ctx, meterX, bkY + 6, meterW, 52, 'OÁT KẾ (𝒫)', String(Math.round(power)), 'W');
            R25.drawDigitalMeter(ctx, meterX, bkY + 70, meterW, 52, 'ĐỒNG HỒ (t)', t.toFixed(0), 's', { lcdText: '#7dd3fc' });
            R25.drawDigitalMeter(ctx, meterX, bkY + 134, meterW, 52, 'ĐÃ BAY HƠI', (dm * 1000).toFixed(1), 'g', { lcdText: '#fcd34d' });
          }

          ctx.fillStyle = pal.muted;
          ctx.font = '600 11.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Cân điện tử & ${liq.name} đang sôi (${liq.Tb} °C)`, scaleX + scaleW / 2, benchY + 24);

          // ---- RIGHT: m(t) Graph + Data Table ----
          const rightX = Math.max(meterX + meterW + 20, w * 0.49);
          const rightW = Math.max(200, w - rightX - 18);

          const gY = 20;
          const gH = Math.max(140, benchY * 0.49 - 10);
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
          ctx.fillText('Đồ thị khối lượng theo thời gian  m(t)', rightX + 12, gY + 19);

          const gx = rightX + 46;
          const gy = gY + 34;
          const gw = rightW - 60;
          const gh = gH - 56;
          const tMaxPlot = Math.max(120, Math.ceil(t / 60) * 60);
          const mMaxG = Math.ceil(m0 * 1000 / 50) * 50;

          ctx.strokeStyle = pal.muted;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, gy + gh);
          ctx.lineTo(gx + gw, gy + gh);
          ctx.stroke();

          if (history.length > 1) {
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            history.forEach((pt, i) => {
              const px = gx + Math.min(1, pt.t / tMaxPlot) * gw;
              const py = gy + gh - Math.max(0, Math.min(1, (pt.m * 1000) / mMaxG)) * gh;
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            });
            ctx.stroke();
          }

          ctx.fillStyle = pal.muted;
          ctx.font = '500 10px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(`${mMaxG} g`, gx - 5, gy + 4);
          ctx.fillText('0 g', gx - 5, gy + gh);
          ctx.textAlign = 'center';
          ctx.fillText('0 s', gx, gy + gh + 12);
          ctx.fillText(`${tMaxPlot} s`, gx + gw, gy + gh + 12);
          ctx.restore();

          const tblY = gY + gH + 14;
          const stats = statsOfRecords();
          const headers = ['Lần', 't (s)', 'Δm (g)', 'L đo (MJ/kg)'];
          const rows = records.map((r, i) => [
            String(i + 1),
            r.t.toFixed(0),
            (r.dm * 1000).toFixed(1),
            (r.L / 1e6).toFixed(2)
          ]);
          if (stats) {
            rows.push(['TB', '—', '—', `${(stats.mean / 1e6).toFixed(2)} ± ${(stats.absErr / 1e6).toFixed(2)}`]);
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

          api.setReadout('mass', `${(mNow * 1000).toFixed(1)} g`, '#0284c7');
          api.setReadout('dm', `${(dm * 1000).toFixed(1)} g`, '#d97706');
          if (stats) {
            api.setReadout('lMeas', `${(stats.mean / 1e6).toFixed(2)} ± ${(stats.absErr / 1e6).toFixed(2)} MJ/kg`, '#059669');
          } else {
            api.setReadout('lMeas', 'Chưa ghi dữ liệu', pal.muted);
          }
          api.setStatus(`${liq.name} đang sôi (${liq.Tb} °C) · Δm = ${(dm * 1000).toFixed(1)} g · L chuẩn = ${(liq.L / 1e6).toFixed(2)} MJ/kg`);
        }
      };
    }
  };

  const group = window.PhysicsSimCatalog.groups.thermo_modern;
  const pending = group.find(sim => sim.id === SIM_DEF.id);
  if (pending) Object.assign(pending, SIM_DEF);
  else group.push(SIM_DEF);
})(window);
