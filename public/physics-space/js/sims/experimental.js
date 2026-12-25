/* =====================================================================
   PhysicsSpace — Mô phỏng đang thử nghiệm (Staging / Mục 0.x)
   (frontend/js/sims/experimental.js)

   CÁCH ĐƯA MỘT MÔ PHỎNG VÀO PHẦN CHÍNH (SIÊU ÍT TOKEN):
   - Cách 1: Đổi `experimental: true` thành `experimental: false` ngay trên mô phỏng.
   - Cách 2: Thêm id mô phỏng vào `PROMOTED_TO_MAIN` bên dưới.
   Mọi `latex`, `iconSvg`, `topicKey`, `grade` đã nằm sẵn trong object mô phỏng,
   nên không cần sửa latex.js, curriculum-config.js hay app.js!
   ===================================================================== */
const SIMS_EXPERIMENTAL = (() => {
  'use strict';

  const PROMOTED_TO_MAIN = new Set([
    'double_pendulum',
    'newton_cradle',
    'lissajous',
    'cyclotron'
  ]);

  const defs = [
    // ------------------------------------------------------------------
    // 0.1 Con lắc kép hỗn loạn (Double Pendulum)
    // ------------------------------------------------------------------
    {
      id: 'double_pendulum',
      experimental: true,
      grade: 'DH',
      topicKey: 'mechanics',
      topic: __t('exp.dp.topic'),
      title: __t('exp.dp.title'),
      hint: __t('exp.dp.hint'),
      freeTime: true,
      tlMax: 40,
      latex: [
        '\\mathcal{L} = T - V = \\tfrac{1}{2}(m_1+m_2)l_1^2\\dot{\\theta}_1^2 + \\tfrac{1}{2}m_2 l_2^2\\dot{\\theta}_2^2 + m_2 l_1 l_2\\dot{\\theta}_1\\dot{\\theta}_2\\cos(\\theta_1-\\theta_2) - V',
        'V = -(m_1+m_2)gl_1\\cos\\theta_1 - m_2 gl_2\\cos\\theta_2'
      ],
      guide: __t('exp.dp.guide'),
      iconSvg: '<circle cx="12" cy="4" r="1.8" fill="#cbd5e1"/><line x1="12" y1="4" x2="16.5" y2="11" stroke="#38bdf8" stroke-width="1.8"/><circle cx="16.5" cy="11" r="2.3" fill="#10b981"/><line x1="16.5" y1="11" x2="9" y2="18.5" stroke="#a78bfa" stroke-width="1.8"/><circle cx="9" cy="18.5" r="2.5" fill="#f59e0b"/><path d="M5 15c2 4 8 6 13 2" stroke="#f59e0b" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="2 2"/>',
      create(api) {
        let m1 = 1.5, m2 = 1.2, l1 = 1.1, l2 = 1.0, g = 9.81, deg1 = 125, deg2 = -40;
        let th1 = deg2rad(deg1), th2 = deg2rad(deg2), w1 = 0, w2 = 0;
        let showTrail = true;
        const trail = [];

        api.addSlider({ label: __t('exp.dp.th1'), min: -175, max: 175, step: 5, value: deg1, unit: '°', decimals: 0, onChange: v => { deg1 = v; resetSim(); } });
        api.addSlider({ label: __t('exp.dp.th2'), min: -175, max: 175, step: 5, value: deg2, unit: '°', decimals: 0, onChange: v => { deg2 = v; resetSim(); } });
        api.addSlider({ label: __t('exp.dp.m1'), min: 0.5, max: 3.0, step: 0.1, value: m1, unit: 'kg', decimals: 1, onChange: v => { m1 = v; } });
        api.addSlider({ label: __t('exp.dp.m2'), min: 0.5, max: 3.0, step: 0.1, value: m2, unit: 'kg', decimals: 1, onChange: v => { m2 = v; } });
        api.addToggle({ label: __t('exp.dp.trail'), checked: showTrail, onChange: v => { showTrail = v; if (!v) trail.length = 0; } });
        api.addReadout('e', __t('exp.dp.energy'), '0 J');
        api.addReadout('w1', 'ω₁', '0 rad/s');
        api.addReadout('w2', 'ω₂', '0 rad/s');

        function deriv(t1, t2, o1, o2) {
          const d = t1 - t2;
          const den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
          const a1 = (-g * (2 * m1 + m2) * Math.sin(t1) - m2 * g * Math.sin(t1 - 2 * t2) - 2 * Math.sin(d) * m2 * (o2 * o2 * l2 + o1 * o1 * l1 * Math.cos(d))) / (l1 * den);
          const a2 = (2 * Math.sin(d) * (o1 * o1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(t1) + o2 * o2 * l2 * m2 * Math.cos(d))) / (l2 * den);
          return [o1, o2, a1, a2];
        }
        function rk4Step(dt) {
          const k1 = deriv(th1, th2, w1, w2);
          const k2 = deriv(th1 + 0.5 * dt * k1[0], th2 + 0.5 * dt * k1[1], w1 + 0.5 * dt * k1[2], w2 + 0.5 * dt * k1[3]);
          const k3 = deriv(th1 + 0.5 * dt * k2[0], th2 + 0.5 * dt * k2[1], w1 + 0.5 * dt * k2[2], w2 + 0.5 * dt * k2[3]);
          const k4 = deriv(th1 + dt * k3[0], th2 + dt * k3[1], w1 + dt * k3[2], w2 + dt * k3[3]);
          th1 += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
          th2 += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
          w1 += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
          w2 += (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
        }
        function resetSim() {
          th1 = deg2rad(deg1); th2 = deg2rad(deg2); w1 = 0; w2 = 0; trail.length = 0;
        }
        resetSim();

        return {
          reset: resetSim,
          update(dt) {
            const sub = 6, h = Math.min(dt, 0.035) / sub;
            for (let i = 0; i < sub; i++) rk4Step(h);
            const scale = 105;
            const x2 = l1 * scale * Math.sin(th1) + l2 * scale * Math.sin(th2);
            const y2 = l1 * scale * Math.cos(th1) + l2 * scale * Math.cos(th2);
            if (showTrail) {
              trail.push({ x: x2, y: y2 });
              if (trail.length > 260) trail.shift();
            }
            const y1 = -l1 * Math.cos(th1), y2m = y1 - l2 * Math.cos(th2);
            const v1sq = (l1 * w1) ** 2;
            const v2sq = v1sq + (l2 * w2) ** 2 + 2 * l1 * l2 * w1 * w2 * Math.cos(th1 - th2);
            const E = 0.5 * m1 * v1sq + 0.5 * m2 * v2sq + m1 * g * (y1 + l1) + m2 * g * (y2m + l1 + l2);
            api.setReadout('e', fmt(E, 2) + ' J');
            api.setReadout('w1', fmt(w1, 2) + ' rad/s');
            api.setReadout('w2', fmt(w2, 2) + ' rad/s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const ox = W * 0.5, oy = H * 0.36;
            const scale = Math.min(W, H) * 0.21;
            const x1 = ox + l1 * scale * Math.sin(th1), y1 = oy + l1 * scale * Math.cos(th1);
            const x2 = x1 + l2 * scale * Math.sin(th2), y2 = y1 + l2 * scale * Math.cos(th2);

            if (showTrail && trail.length > 2) {
              const scRatio = scale / 105;
              for (let i = 1; i < trail.length; i++) {
                const a = (i / trail.length) * 0.72;
                ctx.strokeStyle = col.light ? `rgba(217,119,6,${a})` : `rgba(251,191,36,${a})`;
                ctx.lineWidth = 2.1;
                ctx.beginPath();
                ctx.moveTo(ox + trail[i - 1].x * scRatio, oy + trail[i - 1].y * scRatio);
                ctx.lineTo(ox + trail[i].x * scRatio, oy + trail[i].y * scRatio);
                ctx.stroke();
              }
            }

            // Pivot bracket
            ctx.fillStyle = col.panel;
            ctx.strokeStyle = col.border;
            DrawKit.roundRect(ctx, ox - 28, oy - 16, 56, 16, 5); ctx.fill(); ctx.stroke();

            // Rods
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x1, y1); ctx.stroke();
            ctx.strokeStyle = col.violet; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

            // Bobs
            const r1 = 10 + m1 * 3.5, r2 = 10 + m2 * 3.5;
            const drawBob = (bx, by, r, c1, c2, lbl, sub) => {
              const grad = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, r * 0.15, bx, by, r);
              grad.addColorStop(0, c1); grad.addColorStop(1, c2);
              ctx.fillStyle = grad;
              ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.3; ctx.stroke();
              DrawKit.subText(ctx, [lbl, { sub }], bx + r + 8, by, { color: col.text, size: 12 });
            };
            ctx.fillStyle = col.text; ctx.beginPath(); ctx.arc(ox, oy, 4.5, 0, Math.PI * 2); ctx.fill();
            drawBob(x1, y1, r1, '#34d399', '#047857', 'm', '1');
            drawBob(x2, y2, r2, '#fbbf24', '#b45309', 'm', '2');
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.2 Con lắc Newton (Newton's Cradle)
    // ------------------------------------------------------------------
    {
      id: 'newton_cradle',
      experimental: true,
      grade: 'KHTN',
      topicKey: 'mechanics',
      topic: __t('exp.nc.topic'),
      title: __t('exp.nc.title'),
      hint: __t('exp.nc.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        '\\sum \\vec{p}_{\\text{trước}} = \\sum \\vec{p}_{\\text{sau}}, \\qquad e = \\frac{|v_{2}^{\\prime} - v_{1}^{\\prime}|}{|v_1 - v_2|}',
        'v_1^{\\prime} = \\frac{(1-e)v_1 + (1+e)v_2}{2}, \\quad v_2^{\\prime} = \\frac{(1+e)v_1 + (1-e)v_2}{2}'
      ],
      guide: __t('exp.nc.guide'),
      iconSvg: '<line x1="4" y1="5" x2="20" y2="5" stroke="#94a3b8" stroke-width="2"/><line x1="7" y1="5" x2="5" y2="16" stroke="#cbd5e1" stroke-width="1.3"/><line x1="10.5" y1="5" x2="10.5" y2="17" stroke="#cbd5e1" stroke-width="1.3"/><line x1="14" y1="5" x2="14" y2="17" stroke="#cbd5e1" stroke-width="1.3"/><line x1="17.5" y1="5" x2="19.5" y2="16" stroke="#cbd5e1" stroke-width="1.3"/><circle cx="5" cy="17" r="2.1" fill="#38bdf8"/><circle cx="10.5" cy="17.5" r="2.1" fill="#64748b"/><circle cx="14" cy="17.5" r="2.1" fill="#64748b"/><circle cx="19.5" cy="17" r="2.1" fill="#fbbf24"/>',
      create(api) {
        const N = 5, L = 1.1, g = 9.81;
        let lifted = 1, eRest = 1.0, ang0Deg = 38;
        const th = new Array(N).fill(0), w = new Array(N).fill(0);

        api.addSlider({ label: __t('exp.nc.balls'), min: 1, max: 4, step: 1, value: lifted, unit: '', decimals: 0, onChange: v => { lifted = v; resetSim(); } });
        api.addSlider({ label: __t('exp.nc.angle'), min: 15, max: 60, step: 5, value: ang0Deg, unit: '°', decimals: 0, onChange: v => { ang0Deg = v; resetSim(); } });
        api.addSlider({ label: __t('exp.nc.restitution'), min: 0.5, max: 1.0, step: 0.05, value: eRest, unit: '', decimals: 2, onChange: v => { eRest = v; } });
        api.addReadout('ke', __t('exp.nc.ke'), '0 J');
        api.addReadout('p', __t('exp.nc.momentum'), '0 kg·m/s');

        function resetSim() {
          for (let i = 0; i < N; i++) {
            th[i] = i < lifted ? -deg2rad(ang0Deg) : 0;
            w[i] = 0;
          }
        }
        resetSim();

        return {
          reset: resetSim,
          update(dt) {
            const sub = 10, h = Math.min(dt, 0.03) / sub;
            const rAng = 0.088; // angular spacing threshold for touching
            for (let s = 0; s < sub; s++) {
              for (let i = 0; i < N; i++) {
                const a = -(g / L) * Math.sin(th[i]);
                w[i] += a * h;
                th[i] += w[i] * h;
              }
              // Sequential elastic collision resolution
              for (let pass = 0; pass < 4; pass++) {
                for (let i = 0; i < N - 1; i++) {
                  if (th[i] > th[i + 1]) {
                    const avg = 0.5 * (th[i] + th[i + 1]);
                    th[i] = avg; th[i + 1] = avg;
                    const vRel = w[i] - w[i + 1];
                    if (vRel > 0) {
                      const u1 = w[i], u2 = w[i + 1];
                      w[i] = 0.5 * ((1 - eRest) * u1 + (1 + eRest) * u2);
                      w[i + 1] = 0.5 * ((1 + eRest) * u1 + (1 - eRest) * u2);
                    }
                  }
                }
              }
            }
            let ke = 0, p = 0;
            for (let i = 0; i < N; i++) {
              const v = L * w[i];
              ke += 0.5 * 0.2 * v * v;
              p += 0.2 * v * Math.cos(th[i]);
            }
            api.setReadout('ke', fmt(ke, 3) + ' J');
            api.setReadout('p', fmt(p, 3) + ' kg·m/s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const r = Math.min(24, W * 0.038);
            const lenPx = Math.min(H * 0.54, 210);
            const topY = H * 0.16;
            const span = (N - 1) * (r * 2.02);
            const startX = W * 0.5 - span * 0.5;

            // Stand frame
            ctx.strokeStyle = col.metal; ctx.lineWidth = 6; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(startX - 48, topY);
            ctx.lineTo(startX + span + 48, topY);
            ctx.stroke();
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 2;
            DrawKit.roundRect(ctx, startX - 65, topY + lenPx + r + 24, span + 130, 16, 6);
            ctx.fill(); ctx.stroke();

            for (let i = 0; i < N; i++) {
              const ax = startX + i * r * 2.02;
              const bx = ax + lenPx * Math.sin(th[i]);
              const by = topY + lenPx * Math.cos(th[i]);
              ctx.strokeStyle = col.dim; ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.moveTo(ax, topY); ctx.lineTo(bx, by); ctx.stroke();

              const grad = ctx.createRadialGradient(bx - r * 0.32, by - r * 0.32, r * 0.15, bx, by, r);
              grad.addColorStop(0, '#f8fafc');
              grad.addColorStop(0.55, Math.abs(w[i]) > 0.15 ? '#38bdf8' : '#94a3b8');
              grad.addColorStop(1, '#1e293b');
              ctx.fillStyle = grad;
              ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = col.border; ctx.lineWidth = 1.2; ctx.stroke();
            }
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.3 Hình Lissajous (Tổng hợp 2 dao động vuông góc)
    // ------------------------------------------------------------------
    {
      id: 'lissajous',
      experimental: true,
      grade: 'DH',
      topicKey: 'waves',
      topic: __t('exp.lj.topic'),
      title: __t('exp.lj.title'),
      hint: __t('exp.lj.hint'),
      freeTime: true,
      tlMax: 24,
      latex: [
        'x(t) = A_x\\sin(\\omega_x t + \\delta), \\qquad y(t) = A_y\\sin(\\omega_y t)'
      ],
      guide: __t('exp.lj.guide'),
      iconSvg: '<path d="M5 12c0-5 5-7 7-2s7 7 7 2-5-7-7-2-7 7-7 2z" stroke="#a78bfa" stroke-width="1.9" fill="none"/><circle cx="12" cy="12" r="2" fill="#38bdf8"/>',
      create(api) {
        let fx = 3, fy = 2, deg = 90, t = 0;
        api.addSlider({ label: 'fₓ', min: 1, max: 6, step: 1, value: fx, unit: '', decimals: 0, onChange: v => { fx = v; } });
        api.addSlider({ label: 'fᵧ', min: 1, max: 6, step: 1, value: fy, unit: '', decimals: 0, onChange: v => { fy = v; } });
        api.addSlider({ label: 'δ', min: 0, max: 180, step: 5, value: deg, unit: '°', decimals: 0, onChange: v => { deg = v; } });
        api.addReadout('ratio', 'fₓ : fᵧ', '3 : 2');
        api.addReadout('delta', 'δ', '90°');

        return {
          reset() { t = 0; },
          update(dt) {
            t += dt;
            api.setReadout('ratio', `${fx} : ${fy}`);
            api.setReadout('delta', `${deg}°`);
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.5, cy = H * 0.52;
            const R = Math.min(W, H) * 0.34;
            const d = deg2rad(deg);

            drawAxes(ctx, cx - R - 20, cy, (R + 20) * 2, 0, 'x', '');
            drawAxes(ctx, cx, cy + R + 20, 0, (R + 20) * 2, '', 'y');

            ctx.strokeStyle = col.violet;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            const steps = 400;
            for (let i = 0; i <= steps; i++) {
              const s = (i / steps) * Math.PI * 2;
              const px = cx + R * Math.sin(fx * s + d);
              const py = cy - R * Math.sin(fy * s);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();

            const curX = cx + R * Math.sin(fx * t + d);
            const curY = cy - R * Math.sin(fy * t);
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = col.muted;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(curX, cy); ctx.lineTo(curX, curY);
            ctx.moveTo(cx, curY); ctx.lineTo(curX, curY);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = col.cyan;
            ctx.beginPath(); ctx.arc(curX, cy, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(cx, curY, 4.5, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = col.accent;
            ctx.beginPath(); ctx.arc(curX, curY, 7, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.4 Hiện tượng phách sóng âm (Acoustic Beats)
    // ------------------------------------------------------------------
    {
      id: 'beats_sound',
      experimental: true,
      grade: '11',
      topicKey: 'waves',
      topic: __t('exp.bt.topic'),
      title: __t('exp.bt.title'),
      hint: __t('exp.bt.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'y(t) = 2A\\cos\\left(\\pi\\Delta f\\,t\\right)\\sin\\left(2\\pi\\bar{f}\\,t\\right), \\qquad f_{\\text{phách}} = |f_1 - f_2|'
      ],
      guide: __t('exp.bt.guide'),
      iconSvg: '<path d="M2 12c2-3 4-3 6 0s4 6 6 0 4-3 6 0" stroke="#38bdf8" stroke-width="1.8" fill="none"/><path d="M2 12c3-6 7-6 10-6s7 0 10 6" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="2 2" fill="none"/><path d="M2 12c3 6 7 6 10 6s7 0 10-6" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="2 2" fill="none"/>',
      create(api) {
        let f1 = 10, f2 = 12, t = 0;
        api.addSlider({ label: 'f₁', min: 6, max: 20, step: 0.5, value: f1, unit: 'Hz', decimals: 1, onChange: v => { f1 = v; } });
        api.addSlider({ label: 'f₂', min: 6, max: 20, step: 0.5, value: f2, unit: 'Hz', decimals: 1, onChange: v => { f2 = v; } });
        api.addReadout('fb', 'f_phách', '2.0 Hz');
        api.addReadout('tb', 'T_phách', '0.50 s');

        return {
          reset() { t = 0; },
          update(dt) {
            t += dt;
            const fb = Math.abs(f1 - f2);
            api.setReadout('fb', fmt(fb, 1) + ' Hz');
            api.setReadout('tb', fb > 0.01 ? fmt(1 / fb, 2) + ' s' : '∞');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const padX = 48, plotW = W - padX * 2;
            const cy1 = H * 0.25, cy2 = H * 0.45, cy3 = H * 0.74;
            const amp1 = 22, amp3 = 48;

            const drawWave = (cy, freq, color, amp, lbl, sub) => {
              ctx.strokeStyle = col.axis; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(padX, cy); ctx.lineTo(padX + plotW, cy); ctx.stroke();
              ctx.strokeStyle = color; ctx.lineWidth = 2;
              ctx.beginPath();
              for (let i = 0; i <= plotW; i += 2) {
                const tau = (i / plotW) * 2.0 + t * 0.25;
                const y = cy - amp * Math.sin(Math.PI * 2 * freq * tau * 0.5);
                if (i === 0) ctx.moveTo(padX + i, y); else ctx.lineTo(padX + i, y);
              }
              ctx.stroke();
              DrawKit.subText(ctx, [lbl, { sub }], padX - 24, cy, { color, size: 12, align: 'center' });
            };
            drawWave(cy1, f1, col.cyan, amp1, 'y', '1');
            drawWave(cy2, f2, col.violet, amp1, 'y', '2');

            // Resultant + envelope
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(padX, cy3); ctx.lineTo(padX + plotW, cy3); ctx.stroke();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i <= plotW; i += 1.5) {
              const tau = (i / plotW) * 2.0 + t * 0.25;
              const yVal = 0.5 * (Math.sin(Math.PI * 2 * f1 * tau * 0.5) + Math.sin(Math.PI * 2 * f2 * tau * 0.5));
              const y = cy3 - amp3 * yVal;
              if (i === 0) ctx.moveTo(padX + i, y); else ctx.lineTo(padX + i, y);
            }
            ctx.stroke();

            ctx.setLineDash([5, 4]); ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
            for (const sgn of [-1, 1]) {
              ctx.beginPath();
              for (let i = 0; i <= plotW; i += 3) {
                const tau = (i / plotW) * 2.0 + t * 0.25;
                const env = Math.abs(Math.cos(Math.PI * (f1 - f2) * tau * 0.5));
                const y = cy3 - sgn * amp3 * env;
                if (i === 0) ctx.moveTo(padX + i, y); else ctx.lineTo(padX + i, y);
              }
              ctx.stroke();
            }
            ctx.setLineDash([]);
            DrawKit.subText(ctx, ['y', { sub: '1+2' }], padX - 24, cy3, { color: col.accent, size: 11.5, align: 'center' });
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.5 Góc Brewster & Phân cực do phản xạ (Brewster's Angle)
    // ------------------------------------------------------------------
    {
      id: 'brewster_angle',
      experimental: true,
      grade: 'DH',
      topicKey: 'optics',
      topic: __t('exp.br.topic'),
      title: __t('exp.br.title'),
      hint: __t('exp.br.hint'),
      freeTime: false,
      tlMax: 10,
      latex: [
        '\\tan\\theta_B = \\frac{n_2}{n_1}, \\qquad \\theta_B + r = 90^{\\circ}'
      ],
      guide: __t('exp.br.guide'),
      iconSvg: '<line x1="2" y1="13" x2="22" y2="13" stroke="#38bdf8" stroke-width="2"/><line x1="12" y1="4" x2="12" y2="20" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1.2"/><path d="M4 5l8 8 8-8M12 13l4 8" stroke="#fde047" stroke-width="1.8" fill="none"/>',
      create(api) {
        let n1 = 1.0, n2 = 1.5, degI = 56;
        api.addSlider({ label: 'n₁', min: 1.0, max: 1.8, step: 0.05, value: n1, unit: '', decimals: 2, onChange: v => { n1 = v; } });
        api.addSlider({ label: 'n₂', min: 1.1, max: 2.4, step: 0.05, value: n2, unit: '', decimals: 2, onChange: v => { n2 = v; } });
        api.addSlider({ label: 'i', min: 5, max: 85, step: 1, value: degI, unit: '°', decimals: 0, onChange: v => { degI = v; } });
        api.addReadout('tb', 'θ_B', '56.3°');
        api.addReadout('ir', 'i + r', '90.0°');

        return {
          reset() {},
          update() {
            const tb = rad2deg(Math.atan(n2 / n1));
            const iR = deg2rad(degI);
            const sinR = clamp((n1 / n2) * Math.sin(iR), -1, 1);
            const rD = rad2deg(Math.asin(sinR));
            api.setReadout('tb', fmt(tb, 1) + '°');
            api.setReadout('ir', fmt(degI + rD, 1) + '°');
          },
          draw(ctx, W, H) {
            const col = C();
            const midY = H * 0.5, cx = W * 0.5;
            // Lower medium
            ctx.fillStyle = col.light ? 'rgba(14,165,233,0.16)' : 'rgba(56,189,248,0.14)';
            ctx.fillRect(0, midY, W, H - midY);
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(W, midY); ctx.stroke();

            // Normal
            ctx.setLineDash([5, 5]); ctx.strokeStyle = col.muted; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(cx, 36); ctx.lineTo(cx, H - 36); ctx.stroke();
            ctx.setLineDash([]);

            const iR = deg2rad(degI);
            const tir = (n1 / n2) * Math.sin(iR) > 1;
            const rR = tir ? 0 : Math.asin((n1 / n2) * Math.sin(iR));
            const L = Math.min(W, H) * 0.42;

            // Incident ray
            const ix = cx - L * Math.sin(iR), iy = midY - L * Math.cos(iR);
            DrawKit.arrow(ctx, ix, iy, cx, midY, { color: col.amber, lineWidth: 2.8, headSize: 9 });
            // Reflected ray
            const rx = cx + L * Math.sin(iR), ry = midY - L * Math.cos(iR);
            DrawKit.arrow(ctx, cx, midY, rx, ry, { color: col.accent, lineWidth: 2.6, headSize: 9 });
            // Refracted ray
            if (!tir) {
              const tx = cx + L * Math.sin(rR), ty = midY + L * Math.cos(rR);
              DrawKit.arrow(ctx, cx, midY, tx, ty, { color: col.cyan, lineWidth: 2.4, headSize: 9 });
              // Right-angle marker at Brewster
              const tb = rad2deg(Math.atan(n2 / n1));
              if (Math.abs(degI - tb) < 2.2) {
                ctx.strokeStyle = col.coral; ctx.lineWidth = 2;
                ctx.beginPath();
                const ux1 = Math.sin(iR), uy1 = -Math.cos(iR);
                const ux2 = Math.sin(rR), uy2 = Math.cos(rR);
                const m = 18;
                ctx.moveTo(cx + ux1 * m, midY + uy1 * m);
                ctx.lineTo(cx + (ux1 + ux2) * m, midY + (uy1 + uy2) * m);
                ctx.lineTo(cx + ux2 * m, midY + uy2 * m);
                ctx.stroke();
              }
            }
            // Polarization dots on reflected ray (s-polarized)
            for (const f of [0.35, 0.55, 0.75]) {
              const px = lerp(cx, rx, f), py = lerp(midY, ry, f);
              DrawKit.icon(ctx, 'dotInCircle', px, py, 10, col.accent);
            }
            DrawKit.subText(ctx, ['n', { sub: '1' }, ' = ' + fmt(n1, 2)], 32, midY - 22, { color: col.text, size: 13 });
            DrawKit.subText(ctx, ['n', { sub: '2' }, ' = ' + fmt(n2, 2)], 32, midY + 24, { color: col.cyan, size: 13 });
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.6 Hạt tích điện trong từ trường / Cyclotron
    // ------------------------------------------------------------------
    {
      id: 'cyclotron',
      experimental: true,
      grade: 'DH',
      topicKey: 'magnet',
      topic: __t('exp.cy.topic'),
      title: __t('exp.cy.title'),
      hint: __t('exp.cy.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        'F_L = |q|vB = m\\frac{v^2}{r} \\Rightarrow r = \\frac{mv}{|q|B}, \\qquad T = \\frac{2\\pi m}{|q|B}'
      ],
      guide: __t('exp.cy.guide'),
      iconSvg: '<circle cx="12" cy="12" r="8" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="4" stroke="#a78bfa" stroke-width="1.5"/><circle cx="16" cy="12" r="2" fill="#f59e0b"/>',
      create(api) {
        let q = 1, B = 1.2, v0 = 4.0, x = 0, y = 0, vx = 4, vy = 0;
        const trail = [];
        api.addSlider({ label: 'B', min: 0.4, max: 3.0, step: 0.1, value: B, unit: 'T', decimals: 1, onChange: v => { B = v; resetSim(); } });
        api.addSlider({ label: 'v₀', min: 1.5, max: 7.0, step: 0.5, value: v0, unit: 'm/s', decimals: 1, onChange: v => { v0 = v; resetSim(); } });
        api.addSlider({ label: 'q', min: -2, max: 2, step: 1, value: q, unit: 'C', decimals: 0, onChange: v => { q = v === 0 ? 1 : v; resetSim(); } });
        api.addReadout('r', 'r', '0 m');
        api.addReadout('T', 'T', '0 s');

        function resetSim() {
          x = 0; y = 0; vx = v0; vy = 0; trail.length = 0;
        }
        resetSim();

        return {
          reset: resetSim,
          update(dt) {
            const sub = 8, h = Math.min(dt, 0.035) / sub;
            for (let i = 0; i < sub; i++) {
              const ax = q * B * vy;
              const ay = -q * B * vx;
              vx += ax * h; vy += ay * h;
              x += vx * h; y += vy * h;
            }
            trail.push({ x, y });
            if (trail.length > 260) trail.shift();
            const r = Math.abs(v0 / (q * B));
            api.setReadout('r', fmt(r, 2) + ' m');
            api.setReadout('T', fmt((2 * Math.PI) / Math.abs(q * B), 2) + ' s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            // B field markers
            for (let gx = 40; gx < W; gx += 64) {
              for (let gy = 40; gy < H; gy += 64) {
                DrawKit.icon(ctx, 'crossInCircle', gx, gy, 13, col.light ? 'rgba(2,132,199,0.28)' : 'rgba(56,189,248,0.26)');
              }
            }
            const ox = W * 0.5, oy = H * 0.5, sc = 28;
            if (trail.length > 1) {
              ctx.strokeStyle = col.amber; ctx.lineWidth = 2.6;
              ctx.beginPath();
              trail.forEach((p, i) => {
                const px = ox + p.x * sc, py = oy - p.y * sc;
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              });
              ctx.stroke();
            }
            const px = ox + x * sc, py = oy - y * sc;
            DrawKit.arrow(ctx, px, py, px + vx * 9, py - vy * 9, { color: col.accent, lineWidth: 2.2, headSize: 7 });
            const fColor = col.coral;
            DrawKit.arrow(ctx, px, py, px + (q * B * vy) * 6, py - (-q * B * vx) * 6, { color: fColor, lineWidth: 2.2, headSize: 7 });
            ctx.fillStyle = q > 0 ? '#ef4444' : '#3b82f6';
            ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(q > 0 ? '+' : '−', px, py + 0.5);
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.7 Bóng nảy tắt dần (Bouncing Ball & Coefficient of Restitution)
    // ------------------------------------------------------------------
    {
      id: 'bouncing_ball',
      experimental: true,
      grade: '10',
      topicKey: 'mechanics',
      topic: __t('exp.bb.topic'),
      title: __t('exp.bb.title'),
      hint: __t('exp.bb.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'h_n = e^{2n} h_0, \\qquad S = h_0\\frac{1 + e^2}{1 - e^2}'
      ],
      guide: __t('exp.bb.guide'),
      iconSvg: '<line x1="2" y1="19" x2="22" y2="19" stroke="#94a3b8" stroke-width="2"/><path d="M3 7Q7 19 10 11T16 15T21 18" stroke="#38bdf8" stroke-width="1.8" fill="none"/><circle cx="3" cy="7" r="2.2" fill="#f59e0b"/>',
      create(api) {
        let e = 0.78, h0 = 4.0, g = 9.81;
        let x = 0, y = h0, vy = 0, vx = 1.1, bounces = 0;
        const trail = [];
        api.addSlider({ label: 'e', min: 0.3, max: 0.96, step: 0.02, value: e, unit: '', decimals: 2, onChange: v => { e = v; resetSim(); } });
        api.addSlider({ label: 'h₀', min: 1.5, max: 6.0, step: 0.5, value: h0, unit: 'm', decimals: 1, onChange: v => { h0 = v; resetSim(); } });
        api.addReadout('b', __t('exp.bb.bounces'), '0');
        api.addReadout('h', 'h', '4.00 m');

        function resetSim() {
          x = 0; y = h0; vy = 0; bounces = 0; trail.length = 0;
        }
        resetSim();

        return {
          reset: resetSim,
          update(dt) {
            const sub = 6, h = Math.min(dt, 0.035) / sub;
            for (let i = 0; i < sub; i++) {
              vy -= g * h;
              y += vy * h;
              x += vx * h;
              if (y <= 0) {
                y = 0;
                if (Math.abs(vy) > 0.25) {
                  vy = -vy * e;
                  bounces++;
                } else {
                  vy = 0;
                }
              }
            }
            trail.push({ x, y });
            if (trail.length > 260) trail.shift();
            api.setReadout('b', String(bounces));
            api.setReadout('h', fmt(y, 2) + ' m');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const groundY = H - 56;
            const scY = (groundY - 60) / 6.2;
            const scX = 52;
            const ox = 56;

            ctx.fillStyle = col.panel;
            ctx.fillRect(0, groundY, W, H - groundY);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(W, groundY); ctx.stroke();

            if (trail.length > 1) {
              ctx.strokeStyle = col.cyan; ctx.lineWidth = 2;
              ctx.beginPath();
              trail.forEach((p, i) => {
                const px = ox + (p.x % ((W - ox - 30) / scX)) * scX;
                const py = groundY - p.y * scY;
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              });
              ctx.stroke();
            }

            const bx = ox + (x % ((W - ox - 30) / scX)) * scX;
            const by = groundY - y * scY - 14;
            const gBall = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 14);
            gBall.addColorStop(0, '#fde68a'); gBall.addColorStop(1, '#d97706');
            ctx.fillStyle = gBall;
            ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.8 Con lắc từ 3 nam châm (Magnetic Pendulum Chaos)
    // ------------------------------------------------------------------
    {
      id: 'magnetic_pendulum',
      experimental: true,
      grade: 'DH',
      topicKey: 'magnet',
      topic: __t('exp.mp.topic'),
      title: __t('exp.mp.title'),
      hint: __t('exp.mp.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        '\\ddot{\\vec{r}} = -\\omega_0^2\\vec{r} - \\gamma\\dot{\\vec{r}} + \\sum_{i=1}^{3} \\frac{k_i(\\vec{r}_i - \\vec{r})}{(|\\vec{r}_i - \\vec{r}|^2 + d^2)^{3/2}}'
      ],
      guide: __t('exp.mp.guide'),
      iconSvg: '<circle cx="12" cy="5.5" r="2.2" fill="#ef4444"/><circle cx="6.5" cy="16" r="2.2" fill="#3b82f6"/><circle cx="17.5" cy="16" r="2.2" fill="#10b981"/><path d="M12 12c-3-2-3 2 1 3s3-3 0-6" stroke="#fbbf24" stroke-width="1.6" fill="none"/>',
      create(api) {
        let strength = 2.6, damp = 0.22;
        let showBasin = true, showVectors = true;
        let x = 1.35, y = -0.65, vx = 0, vy = 0;
        let dragging = false;
        let lastAx = 0, lastAy = 0, lastDom = 0;
        const trail = [];
        const mags = [
          { x: 0, y: -1.1, c: '#ef4444', rgb: [239, 68, 68], label: '1' },
          { x: -0.95, y: 0.55, c: '#3b82f6', rgb: [59, 130, 246], label: '2' },
          { x: 0.95, y: 0.55, c: '#10b981', rgb: [16, 185, 129], label: '3' }
        ];

        // Offscreen fractal basin of attraction cache
        const basinCanvas = document.createElement('canvas');
        const BW = 120, BH = 96;
        basinCanvas.width = BW;
        basinCanvas.height = BH;
        const bctx = basinCanvas.getContext('2d');
        let basinKey = '';

        function ensureBasin(isLight) {
          const key = `${strength.toFixed(1)}|${damp.toFixed(2)}|${isLight ? 'L' : 'D'}`;
          if (basinKey === key) return;
          basinKey = key;
          const img = bctx.createImageData(BW, BH);
          const data = img.data;
          const h = 0.045;
          const maxSteps = 120;
          const worldR = 2.25;
          for (let j = 0; j < BH; j++) {
            const y0 = ((j + 0.5) / BH - 0.5) * 2 * worldR;
            for (let i = 0; i < BW; i++) {
              const x0 = ((i + 0.5) / BW - 0.5) * 2 * worldR * (BW / BH);
              let sx = x0, sy = y0, svx = 0, svy = 0;
              let winner = 0, settled = maxSteps;
              for (let s = 0; s < maxSteps; s++) {
                let ax = -0.6 * sx - damp * svx;
                let ay = -0.6 * sy - damp * svy;
                for (let k = 0; k < 3; k++) {
                  const m = mags[k];
                  const dx = m.x - sx, dy = m.y - sy;
                  const d2 = dx * dx + dy * dy + 0.14;
                  const inv = strength / (d2 * Math.sqrt(d2));
                  ax += inv * dx;
                  ay += inv * dy;
                }
                svx += ax * h; svy += ay * h;
                sx += svx * h; sy += svy * h;
                if (s > 14 && (svx * svx + svy * svy) < 0.08) {
                  let bestD = Infinity;
                  for (let k = 0; k < 3; k++) {
                    const dx = mags[k].x - sx, dy = mags[k].y - sy;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < bestD) { bestD = d2; winner = k; }
                  }
                  if (bestD < 0.25) { settled = s; break; }
                }
              }
              if (settled === maxSteps) {
                let bestD = Infinity;
                for (let k = 0; k < 3; k++) {
                  const dx = mags[k].x - sx, dy = mags[k].y - sy;
                  const d2 = dx * dx + dy * dy;
                  if (d2 < bestD) { bestD = d2; winner = k; }
                }
              }
              const shade = 0.55 + 0.45 * (1 - settled / maxSteps);
              const rgb = mags[winner].rgb;
              const idx = (j * BW + i) * 4;
              if (isLight) {
                data[idx] = Math.round(255 - (255 - rgb[0]) * 0.22 * shade);
                data[idx + 1] = Math.round(255 - (255 - rgb[1]) * 0.22 * shade);
                data[idx + 2] = Math.round(255 - (255 - rgb[2]) * 0.22 * shade);
                data[idx + 3] = 215;
              } else {
                data[idx] = Math.round(15 + rgb[0] * 0.24 * shade);
                data[idx + 1] = Math.round(23 + rgb[1] * 0.24 * shade);
                data[idx + 2] = Math.round(42 + rgb[2] * 0.24 * shade);
                data[idx + 3] = 205;
              }
            }
          }
          bctx.putImageData(img, 0, 0);
        }

        function computeForce(px, py, pvx, pvy) {
          let ax = -0.6 * px - damp * pvx;
          let ay = -0.6 * py - damp * pvy;
          let bestPull = -1, dom = 0;
          for (let k = 0; k < mags.length; k++) {
            const m = mags[k];
            const dx = m.x - px, dy = m.y - py;
            const d2 = dx * dx + dy * dy + 0.14;
            const f = strength / (d2 * Math.sqrt(d2));
            const mag = f * Math.hypot(dx, dy);
            if (mag > bestPull) { bestPull = mag; dom = k; }
            ax += f * dx;
            ay += f * dy;
          }
          return { ax, ay, dom };
        }

        api.addSlider({ label: 'k', min: 1.0, max: 5.0, step: 0.2, value: strength, unit: '', decimals: 1, onChange: v => { strength = v; } });
        api.addSlider({ label: 'γ', min: 0.05, max: 0.6, step: 0.05, value: damp, unit: '', decimals: 2, onChange: v => { damp = v; } });
        api.addToggle({ label: 'Basin map', checked: showBasin, onChange: v => { showBasin = v; } });
        api.addToggle({ label: 'Vectors (v, F)', checked: showVectors, onChange: v => { showVectors = v; } });
        api.addReadout('pos', '(x, y)', '(1.35, -0.65)');
        api.addReadout('spd', '|v|', '0.00');
        api.addReadout('dom', 'Magnet', 'N₁');

        function resetSim() {
          x = 1.35; y = -0.65; vx = 0; vy = 0; trail.length = 0; dragging = false;
          const res = computeForce(x, y, 0, 0);
          lastAx = res.ax; lastAy = res.ay; lastDom = res.dom;
        }
        resetSim();

        function screenToWorld(px, py, W, H) {
          const ox = W * 0.5, oy = H * 0.52, sc = Math.min(W, H) * 0.22;
          return { wx: (px - ox) / sc, wy: (py - oy) / sc };
        }

        return {
          reset: resetSim,
          onPointerDown(px, py, W, H) {
            const { wx, wy } = screenToWorld(px, py, W, H);
            dragging = true;
            x = clamp(wx, -2.5, 2.5);
            y = clamp(wy, -2.1, 2.1);
            vx = 0; vy = 0;
            trail.length = 0;
            const res = computeForce(x, y, 0, 0);
            lastAx = res.ax; lastAy = res.ay; lastDom = res.dom;
          },
          onPointerMove(px, py, W, H) {
            if (!dragging) return;
            const { wx, wy } = screenToWorld(px, py, W, H);
            x = clamp(wx, -2.5, 2.5);
            y = clamp(wy, -2.1, 2.1);
            vx = 0; vy = 0;
            trail.length = 0;
            const res = computeForce(x, y, 0, 0);
            lastAx = res.ax; lastAy = res.ay; lastDom = res.dom;
          },
          onPointerUp() {
            dragging = false;
          },
          update(dt) {
            if (!dragging) {
              const sub = 10, h = Math.min(dt, 0.035) / sub;
              for (let s = 0; s < sub; s++) {
                const res = computeForce(x, y, vx, vy);
                lastAx = res.ax; lastAy = res.ay; lastDom = res.dom;
                vx += res.ax * h; vy += res.ay * h;
                x += vx * h; y += vy * h;
              }
              const last = trail[trail.length - 1];
              if (!last || Math.hypot(x - last.x, y - last.y) > 0.015) {
                trail.push({ x, y, dom: lastDom });
                if (trail.length > 360) trail.shift();
              }
            }
            api.setReadout('pos', `(${fmt(x, 2)}, ${fmt(y, 2)})`);
            api.setReadout('spd', fmt(Math.hypot(vx, vy), 2));
            api.setReadout('dom', `N${mags[lastDom].label === '1' ? '₁' : mags[lastDom].label === '2' ? '₂' : '₃'}`);
          },
          draw(ctx, W, H) {
            const col = C();
            const isLight = !!col.light;
            const ox = W * 0.5, oy = H * 0.52, sc = Math.min(W, H) * 0.22;

            // Subtle lab background
            const bgGrad = ctx.createRadialGradient(ox, oy, sc * 0.2, ox, oy, Math.max(W, H) * 0.72);
            if (isLight) {
              bgGrad.addColorStop(0, '#f8fafc');
              bgGrad.addColorStop(1, '#e8eef5');
            } else {
              bgGrad.addColorStop(0, '#132038');
              bgGrad.addColorStop(1, '#0b1220');
            }
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, W, H);

            // Fractal basin of attraction underlay inside a clipped circle
            const plateR = sc * 2.02;
            ctx.save();
            ctx.beginPath();
            ctx.arc(ox, oy, plateR, 0, Math.PI * 2);
            ctx.clip();
            if (showBasin) {
              ensureBasin(isLight);
              const worldR = 2.25;
              const bwPx = worldR * 2 * (BW / BH) * sc;
              const bhPx = worldR * 2 * sc;
              ctx.imageSmoothingEnabled = true;
              ctx.drawImage(basinCanvas, ox - bwPx * 0.5, oy - bhPx * 0.5, bwPx, bhPx);
            } else {
              ctx.fillStyle = isLight ? 'rgba(255,255,255,0.65)' : 'rgba(15,23,42,0.72)';
              ctx.fillRect(ox - plateR, oy - plateR, plateR * 2, plateR * 2);
            }

            // Concentric polar grid inside baseplate
            ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(226,232,240,0.09)';
            ctx.lineWidth = 1;
            for (const rr of [0.5, 1.0, 1.5, 2.0]) {
              ctx.beginPath();
              ctx.arc(ox, oy, rr * sc, 0, Math.PI * 2);
              ctx.stroke();
            }
            for (let a = 0; a < 12; a++) {
              const ang = (a / 12) * Math.PI * 2;
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              ctx.lineTo(ox + Math.cos(ang) * plateR, oy + Math.sin(ang) * plateR);
              ctx.stroke();
            }

            // Dipole potential halos around each magnet
            for (const m of mags) {
              const mx = ox + m.x * sc, my = oy + m.y * sc;
              const [r, g, b] = m.rgb;
              const halo = ctx.createRadialGradient(mx, my, 4, mx, my, sc * 0.68);
              halo.addColorStop(0, `rgba(${r},${g},${b},${isLight ? 0.28 : 0.36})`);
              halo.addColorStop(0.45, `rgba(${r},${g},${b},${isLight ? 0.11 : 0.14})`);
              halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
              ctx.fillStyle = halo;
              ctx.beginPath();
              ctx.arc(mx, my, sc * 0.68, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = `rgba(${r},${g},${b},${isLight ? 0.22 : 0.26})`;
              ctx.lineWidth = 1;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.arc(mx, my, sc * 0.36, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
            }
            ctx.restore();

            // Outer brass/glass baseplate rim
            ctx.save();
            ctx.beginPath();
            ctx.arc(ox, oy, plateR, 0, Math.PI * 2);
            ctx.lineWidth = 3.2;
            ctx.strokeStyle = isLight ? 'rgba(71,85,105,0.42)' : 'rgba(148,163,184,0.42)';
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(ox, oy, plateR + 4.5, 0, Math.PI * 2);
            ctx.lineWidth = 1;
            ctx.strokeStyle = isLight ? 'rgba(148,163,184,0.3)' : 'rgba(148,163,184,0.18)';
            ctx.stroke();
            ctx.restore();

            // Center pivot marker
            ctx.fillStyle = isLight ? 'rgba(15,23,42,0.28)' : 'rgba(226,232,240,0.35)';
            ctx.beginPath();
            ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
            ctx.fill();

            // Dynamic attractor-tinted glowing ribbon trail
            if (trail.length > 1) {
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              for (let i = 1; i < trail.length; i++) {
                const t = i / trail.length;
                const rgb = mags[trail[i].dom].rgb;
                const alpha = 0.08 + 0.85 * t * t;
                ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
                ctx.lineWidth = 1.2 + 2.4 * t;
                ctx.beginPath();
                ctx.moveTo(ox + trail[i - 1].x * sc, oy + trail[i - 1].y * sc);
                ctx.lineTo(ox + trail[i].x * sc, oy + trail[i].y * sc);
                ctx.stroke();
              }
            }

            // 3D-shaded magnet pucks with crisp labels
            for (const m of mags) {
              const mx = ox + m.x * sc, my = oy + m.y * sc;
              const [r, g, b] = m.rgb;
              // Drop shadow
              ctx.fillStyle = isLight ? 'rgba(15,23,42,0.18)' : 'rgba(0,0,0,0.45)';
              ctx.beginPath();
              ctx.ellipse(mx + 2, my + 4.5, 14.5, 13.5, 0, 0, Math.PI * 2);
              ctx.fill();

              // Metallic outer ring
              const rimGrad = ctx.createLinearGradient(mx - 14, my - 14, mx + 14, my + 14);
              rimGrad.addColorStop(0, isLight ? '#ffffff' : '#cbd5e1');
              rimGrad.addColorStop(1, isLight ? '#94a3b8' : '#334155');
              ctx.fillStyle = rimGrad;
              ctx.beginPath();
              ctx.arc(mx, my, 14.5, 0, Math.PI * 2);
              ctx.fill();

              // 3D colored pole dome
              const dome = ctx.createRadialGradient(mx - 4, my - 4.5, 2, mx, my, 12.5);
              dome.addColorStop(0, `rgba(${Math.min(255, r + 65)},${Math.min(255, g + 65)},${Math.min(255, b + 65)},1)`);
              dome.addColorStop(0.6, m.c);
              dome.addColorStop(1, `rgba(${Math.round(r * 0.62)},${Math.round(g * 0.62)},${Math.round(b * 0.62)},1)`);
              ctx.fillStyle = dome;
              ctx.beginPath();
              ctx.arc(mx, my, 11.8, 0, Math.PI * 2);
              ctx.fill();

              // Crisp N_i label
              ctx.save();
              ctx.fillStyle = '#ffffff';
              ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              if (typeof DrawKit !== 'undefined' && DrawKit.subText) {
                DrawKit.subText(ctx, 'N', m.label, mx, my + 0.5, { size: 10, color: '#ffffff', align: 'center' });
              } else {
                ctx.fillText(`N${m.label}`, mx, my + 0.5);
              }
              ctx.restore();
            }

            const bx = ox + x * sc, by = oy + y * sc;

            // Elastic pendulum suspension wire from center pivot
            ctx.save();
            ctx.strokeStyle = isLight ? 'rgba(51,65,85,0.34)' : 'rgba(203,213,225,0.36)';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // Force & velocity vectors
            if (showVectors && !dragging && typeof DrawKit !== 'undefined' && DrawKit.arrow) {
              const vScale = 22;
              const fScale = 7;
              const vLen = Math.hypot(vx, vy) * vScale;
              const fLen = Math.hypot(lastAx, lastAy) * fScale;
              if (fLen > 8) {
                const fx = bx + clamp(lastAx * fScale, -68, 68);
                const fy = by + clamp(lastAy * fScale, -68, 68);
                DrawKit.arrow(ctx, bx, by, fx, fy, isLight ? '#d97706' : '#fbbf24', 2, 7);
              }
              if (vLen > 8) {
                const tx = bx + clamp(vx * vScale, -68, 68);
                const ty = by + clamp(vy * vScale, -68, 68);
                DrawKit.arrow(ctx, bx, by, tx, ty, isLight ? '#0284c7' : '#38bdf8', 2.2, 7.5);
              }
            }

            // Soft bob ground shadow
            ctx.fillStyle = isLight ? 'rgba(15,23,42,0.22)' : 'rgba(0,0,0,0.48)';
            ctx.beginPath();
            ctx.ellipse(bx + 3.5, by + 6, 10, 8.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Glossy metallic hanging bob with active magnet glow ring
            const domRgb = mags[lastDom].rgb;
            const glow = ctx.createRadialGradient(bx, by, 5, bx, by, 18);
            glow.addColorStop(0, `rgba(${domRgb[0]},${domRgb[1]},${domRgb[2]},0.45)`);
            glow.addColorStop(1, `rgba(${domRgb[0]},${domRgb[1]},${domRgb[2]},0)`);
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(bx, by, 18, 0, Math.PI * 2);
            ctx.fill();

            const bobGrad = ctx.createRadialGradient(bx - 3.2, by - 3.8, 1.5, bx, by, 10.5);
            bobGrad.addColorStop(0, '#f8fafc');
            bobGrad.addColorStop(0.45, isLight ? '#64748b' : '#94a3b8');
            bobGrad.addColorStop(1, isLight ? '#0f172a' : '#1e293b');
            ctx.fillStyle = bobGrad;
            ctx.beginPath();
            ctx.arc(bx, by, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = mags[lastDom].c;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Subtle legend pill at bottom-left
            ctx.save();
            const ly = H - 22;
            ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            if (showVectors) {
              ctx.fillStyle = isLight ? '#0284c7' : '#38bdf8';
              ctx.fillRect(16, ly - 1.5, 14, 3);
              ctx.fillStyle = isLight ? '#334155' : '#cbd5e1';
              ctx.fillText('v', 34, ly);

              ctx.fillStyle = isLight ? '#d97706' : '#fbbf24';
              ctx.fillRect(54, ly - 1.5, 14, 3);
              ctx.fillStyle = isLight ? '#334155' : '#cbd5e1';
              ctx.fillText('F', 72, ly);
            }
            ctx.restore();
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.9 Chuyển động Brown (Brownian Motion)
    // ------------------------------------------------------------------
    {
      id: 'brownian_motion',
      experimental: true,
      grade: '12',
      topicKey: 'thermo',
      topic: __t('exp.bm.topic'),
      title: __t('exp.bm.title'),
      hint: __t('exp.bm.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        '\\langle r^2 \\rangle = 4 D t, \\qquad D = \\frac{k_B T}{6\\pi\\eta a}'
      ],
      guide: __t('exp.bm.guide'),
      iconSvg: '<circle cx="12" cy="12" r="3" fill="#f59e0b"/><path d="M5 18l3-5 4 2 2-6 5-3" stroke="#38bdf8" stroke-width="1.6" fill="none"/><circle cx="6" cy="7" r="1.2" fill="#94a3b8"/><circle cx="18" cy="17" r="1.2" fill="#94a3b8"/>',
      create(api) {
        let temp = 300;
        const small = Array.from({ length: 42 }, (_, i) => ({
          x: 0.1 + ((i * 37) % 80) / 100,
          y: 0.1 + ((i * 53) % 80) / 100,
          a: (i * 2.1) % (Math.PI * 2)
        }));
        let bx = 0.5, by = 0.5;
        const trail = [];
        api.addSlider({ label: 'T', min: 150, max: 600, step: 25, value: temp, unit: 'K', decimals: 0, onChange: v => { temp = v; } });
        api.addReadout('d', '√⟨r²⟩', '0 px');

        function resetSim() { bx = 0.5; by = 0.5; trail.length = 0; }
        resetSim();

        return {
          reset: resetSim,
          update(dt) {
            const spd = Math.sqrt(temp / 300) * 0.42;
            for (const p of small) {
              p.x += Math.cos(p.a) * spd * dt;
              p.y += Math.sin(p.a) * spd * dt;
              if (p.x < 0.04 || p.x > 0.96) p.a = Math.PI - p.a;
              if (p.y < 0.06 || p.y > 0.94) p.a = -p.a;
              const dx = p.x - bx, dy = p.y - by;
              if (dx * dx + dy * dy < 0.0022) {
                bx = clamp(bx - dx * 0.65, 0.08, 0.92);
                by = clamp(by - dy * 0.65, 0.1, 0.9);
                p.a += Math.PI * 0.85;
              }
            }
            trail.push({ x: bx, y: by });
            if (trail.length > 260) trail.shift();
            api.setReadout('d', fmt(Math.hypot(bx - 0.5, by - 0.5) * 400, 1) + ' px');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            ctx.strokeStyle = col.border; ctx.lineWidth = 2;
            DrawKit.roundRect(ctx, 24, 34, W - 48, H - 56, 12); ctx.stroke();

            for (const p of small) {
              ctx.fillStyle = col.light ? 'rgba(14,165,233,0.55)' : 'rgba(56,189,248,0.55)';
              ctx.beginPath(); ctx.arc(p.x * W, p.y * H, 4, 0, Math.PI * 2); ctx.fill();
            }
            if (trail.length > 1) {
              ctx.strokeStyle = col.amber; ctx.lineWidth = 2;
              ctx.beginPath();
              trail.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p.x * W, p.y * H); else ctx.lineTo(p.x * W, p.y * H);
              });
              ctx.stroke();
            }
            const g = ctx.createRadialGradient(bx * W - 4, by * H - 4, 2, bx * W, by * H, 15);
            g.addColorStop(0, '#fde68a'); g.addColorStop(1, '#ea580c');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(bx * W, by * H, 15, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // 0.10 Hố thế lượng tử 1D (Particle in a 1D Box)
    // ------------------------------------------------------------------
    {
      id: 'quantum_box',
      experimental: true,
      grade: 'DH',
      topicKey: 'modern',
      topic: __t('exp.qb.topic'),
      title: __t('exp.qb.title'),
      hint: __t('exp.qb.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\psi_n(x) = \\sqrt{\\frac{2}{L}}\\sin\\left(\\frac{n\\pi x}{L}\\right), \\qquad E_n = \\frac{n^2 h^2}{8 m L^2}'
      ],
      guide: __t('exp.qb.guide'),
      iconSvg: '<path d="M4 4v16h16V4" stroke="#94a3b8" stroke-width="2" fill="none"/><path d="M4 12c3-7 5-7 8 0s5 7 8 0" stroke="#a78bfa" stroke-width="2" fill="none"/>',
      create(api) {
        let n = 2, t = 0;
        api.addSlider({ label: 'n', min: 1, max: 6, step: 1, value: n, unit: '', decimals: 0, onChange: v => { n = v; } });
        api.addReadout('en', 'Eₙ / E₁', '4');
        api.addReadout('nodes', __t('exp.qb.nodes'), '1');

        return {
          reset() { t = 0; },
          update(dt) {
            t += dt;
            api.setReadout('en', String(n * n));
            api.setReadout('nodes', String(Math.max(0, n - 1)));
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const x0 = 70, boxW = W - 140;
            const yPsi = H * 0.36, yProb = H * 0.72, amp = 74;

            // Infinite walls
            ctx.fillStyle = col.light ? 'rgba(100,116,139,0.22)' : 'rgba(148,163,184,0.18)';
            ctx.fillRect(x0 - 24, 36, 24, H - 72);
            ctx.fillRect(x0 + boxW, 36, 24, H - 72);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(x0, 36); ctx.lineTo(x0, H - 36);
            ctx.moveTo(x0 + boxW, 36); ctx.lineTo(x0 + boxW, H - 36);
            ctx.stroke();

            // Axes
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x0, yPsi); ctx.lineTo(x0 + boxW, yPsi);
            ctx.moveTo(x0, yProb); ctx.lineTo(x0 + boxW, yProb);
            ctx.stroke();

            // Probability density |psi|^2
            ctx.fillStyle = col.light ? 'rgba(56,189,248,0.22)' : 'rgba(56,189,248,0.28)';
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(x0, yProb);
            for (let i = 0; i <= boxW; i += 2) {
              const s = Math.sin((n * Math.PI * i) / boxW);
              ctx.lineTo(x0 + i, yProb - s * s * amp * 1.1);
            }
            ctx.lineTo(x0 + boxW, yProb);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            // Animated wave function psi_n(x) * cos(omega t)
            const phase = Math.cos(n * 1.6 * t);
            ctx.strokeStyle = col.violet; ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let i = 0; i <= boxW; i += 2) {
              const y = yPsi - Math.sin((n * Math.PI * i) / boxW) * amp * phase;
              if (i === 0) ctx.moveTo(x0 + i, y); else ctx.lineTo(x0 + i, y);
            }
            ctx.stroke();

            DrawKit.subText(ctx, ['ψ', { sub: String(n) }, '(x, t)'], x0 + 10, yPsi - amp - 12, { color: col.violet, size: 12.5 });
            DrawKit.subText(ctx, ['|ψ', { sub: String(n) }, '(x)|', { sup: '2' }], x0 + 10, yProb - amp - 16, { color: col.cyan, size: 12.5 });
          }
        };
      }
    },

    // ==================================================================
    // 20 NEW MAIN SIMULATIONS (BATCH 1: 1–10)
    // ==================================================================

    // 1. Bảo toàn mô men động lượng (Conservation of Angular Momentum)
    {
      id: 'angular_momentum',
      experimental: true,
      grade: '10',
      topicKey: 'mechanics',
      topic: __t('exp.am.topic'),
      title: __t('exp.am.title'),
      hint: __t('exp.am.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        'L = I\\omega = \\text{const}, \\qquad I = I_0 + 2 m r^2, \\qquad K = \\frac{L^2}{2I}'
      ],
      guide: __t('exp.am.guide'),
      iconSvg: '<circle cx="12" cy="12" r="2.2" fill="#94a3b8"/><line x1="5" y1="12" x2="19" y2="12" stroke="#38bdf8" stroke-width="1.8"/><circle cx="5" cy="12" r="2.4" fill="#f59e0b"/><circle cx="19" cy="12" r="2.4" fill="#f59e0b"/><path d="M8 6a7 7 0 0 1 8 0" stroke="#10b981" stroke-width="1.5" fill="none"/>',
      create(api) {
        const I0 = 0.6, r0 = 1.0;
        let r = 0.8, m = 2.0, w0 = 2.5, angle = 0;
        const L0 = () => (I0 + 2 * m * r0 * r0) * w0;
        api.addSlider({ label: __t('exp.am.r'), min: 0.25, max: 1.2, step: 0.05, value: r, unit: 'm', decimals: 2, onChange: v => { r = v; } });
        api.addSlider({ label: __t('exp.am.m'), min: 0.5, max: 4.0, step: 0.25, value: m, unit: 'kg', decimals: 2, onChange: v => { m = v; } });
        api.addSlider({ label: __t('exp.am.w0'), min: 1.0, max: 5.0, step: 0.25, value: w0, unit: 'rad/s', decimals: 2, onChange: v => { w0 = v; } });
        api.addReadout('I', 'I', '0 kg·m²');
        api.addReadout('w', 'ω', '0 rad/s');
        api.addReadout('L', 'L', '0 kg·m²/s');
        api.addReadout('K', 'K', '0 J');
        return {
          reset() { angle = 0; r = 0.8; },
          update(dt) {
            const I = I0 + 2 * m * r * r;
            const L = L0();
            const w = L / I;
            const K = 0.5 * I * w * w;
            angle += w * dt;
            api.setReadout('I', fmt(I, 2) + ' kg·m²');
            api.setReadout('w', fmt(w, 2) + ' rad/s');
            api.setReadout('L', fmt(L, 2) + ' kg·m²/s');
            api.setReadout('K', fmt(K, 1) + ' J');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const I = I0 + 2 * m * r * r, L = L0(), w = L / I, K = 0.5 * I * w * w;
            const cx = W * 0.36, cy = H * 0.52, scale = Math.min(W * 0.24, H * 0.34);

            // Rotating platform
            ctx.fillStyle = col.light ? 'rgba(14,165,233,0.12)' : 'rgba(56,189,248,0.10)';
            ctx.strokeStyle = col.border; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, cy, scale * 1.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // Spokes on platform
            ctx.strokeStyle = col.muted; ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
              const a = angle + i * Math.PI / 2;
              ctx.beginPath(); ctx.moveTo(cx, cy);
              ctx.lineTo(cx + Math.cos(a) * scale * 1.12, cy + Math.sin(a) * scale * 1.12);
              ctx.stroke();
            }

            // Arm & masses
            const ax = Math.cos(angle) * r * scale * 0.92;
            const ay = Math.sin(angle) * r * scale * 0.92;
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 6; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx - ax, cy - ay); ctx.lineTo(cx + ax, cy + ay); ctx.stroke();

            const mr = 10 + m * 2.4;
            for (const sgn of [-1, 1]) {
              const mx = cx + sgn * ax, my = cy + sgn * ay;
              const grad = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, 2, mx, my, mr);
              grad.addColorStop(0, '#fde68a'); grad.addColorStop(1, '#d97706');
              ctx.fillStyle = grad;
              ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
              // Tangential velocity arrow
              const vx = -Math.sin(angle) * sgn * clamp(w * r * 12, 14, 56);
              const vy = Math.cos(angle) * sgn * clamp(w * r * 12, 14, 56);
              DrawKit.arrow(ctx, mx, my, mx + vx, my + vy, { color: col.accent, lineWidth: 2.1, headSize: 7 });
            }
            ctx.fillStyle = col.text;
            ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();

            // Bar comparison panel on right
            const bx = W * 0.66, bw = Math.min(200, W * 0.28), by = H * 0.22, bh = H * 0.56;
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 1.5;
            DrawKit.roundRect(ctx, bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
            const K0 = 0.5 * (I0 + 2 * m * r0 * r0) * w0 * w0;
            const bars = [
              { lbl: 'L', val: 1, color: col.cyan, txt: fmt(L, 1) },
              { lbl: 'I / I₀', val: clamp(I / (I0 + 2 * m * r0 * r0), 0.05, 1.4), color: col.violet, txt: fmt(I, 2) },
              { lbl: 'ω / ω₀', val: clamp(w / w0, 0.05, 2.5), color: col.amber, txt: fmt(w, 2) },
              { lbl: 'K / K₀', val: clamp(K / K0, 0.05, 2.5), color: col.accent, txt: fmt(K, 1) }
            ];
            const barH = (bh - 50) / bars.length;
            bars.forEach((b, i) => {
              const ry = by + 28 + i * barH;
              ctx.fillStyle = col.dim; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
              ctx.fillText(b.lbl, bx + 14, ry + 10);
              ctx.textAlign = 'right'; ctx.fillStyle = col.text;
              ctx.fillText(b.txt, bx + bw - 14, ry + 10);
              ctx.fillStyle = col.light ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
              DrawKit.roundRect(ctx, bx + 14, ry + 16, bw - 28, 12, 4); ctx.fill();
              ctx.fillStyle = b.color;
              DrawKit.roundRect(ctx, bx + 14, ry + 16, (bw - 28) * clamp(b.val / 2.2, 0.05, 1), 12, 4); ctx.fill();
            });
          }
        };
      }
    },

    // 2. Đua lăn trên mặt phẳng nghiêng (Rolling Race)
    {
      id: 'rolling_race',
      experimental: true,
      grade: '10',
      topicKey: 'mechanics',
      topic: __t('exp.rr.topic'),
      title: __t('exp.rr.title'),
      hint: __t('exp.rr.hint'),
      freeTime: true,
      tlMax: 15,
      latex: [
        'a = \\frac{g\\sin\\theta}{1 + c}, \\qquad c = \\frac{I}{mR^2} \\in \\left\\{\\tfrac{2}{5},\\,\\tfrac{1}{2},\\,\\tfrac{2}{3},\\,1\\right\\}'
      ],
      guide: __t('exp.rr.guide'),
      iconSvg: '<line x1="3" y1="6" x2="21" y2="18" stroke="#94a3b8" stroke-width="2"/><circle cx="8" cy="7.5" r="2.3" fill="#10b981"/><circle cx="13" cy="10.8" r="2.3" fill="#f59e0b"/>',
      create(api) {
        const g = 9.81, L = 10.0;
        let deg = 22, t = 0;
        const bodies = [
          { key: 'solidSphere', c: 0.4, color: '#10b981', hollow: false },
          { key: 'solidCyl', c: 0.5, color: '#0284c7', hollow: false },
          { key: 'hollowSphere', c: 2 / 3, color: '#f59e0b', hollow: true },
          { key: 'hollowCyl', c: 1.0, color: '#e11d48', hollow: true }
        ];
        api.addSlider({ label: __t('exp.rr.theta'), min: 10, max: 40, step: 2, value: deg, unit: '°', decimals: 0, onChange: v => { deg = v; t = 0; } });
        api.addReadout('win', __t('exp.rr.winner'), __t('exp.rr.solidSphere'));
        api.addReadout('t', 't', '0.00 s');
        return {
          reset() { t = 0; },
          update(dt) {
            t += dt;
            const sinT = Math.sin(deg2rad(deg));
            const maxT = Math.sqrt(2 * L * 2 / (g * sinT));
            if (t > maxT + 1.2) t = 0;
            api.setReadout('t', fmt(t, 2) + ' s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const sinT = Math.sin(deg2rad(deg)), cosT = Math.cos(deg2rad(deg));
            const x0 = 60, y0 = 68, trackLen = Math.min(W - 140, (H - 120) / Math.max(0.25, sinT));
            const rowGap = 36;
            const rad = 14;

            bodies.forEach((b, i) => {
              const a = (g * sinT) / (1 + b.c);
              const s = Math.min(L, 0.5 * a * t * t);
              const f = s / L;
              const oy = y0 + i * rowGap;
              const ex = x0 + trackLen * cosT, ey = oy + trackLen * sinT;
              // Track
              ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(x0, oy + rad); ctx.lineTo(ex, ey + rad); ctx.stroke();

              // Label left
              ctx.fillStyle = b.color; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'left';
              ctx.fillText(__t('exp.rr.' + b.key) + ` (c=${fmt(b.c, 2)})`, x0, oy - 8);

              // Rolling disk/sphere
              const cx = lerp(x0, ex, f), cy = lerp(oy, ey, f);
              const spin = (s / 0.25);
              ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
              ctx.fillStyle = b.hollow ? 'transparent' : b.color;
              ctx.strokeStyle = b.color; ctx.lineWidth = b.hollow ? 4.5 : 1.5;
              ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2);
              if (!b.hollow) ctx.fill();
              ctx.stroke();
              ctx.strokeStyle = b.hollow ? b.color : '#fff'; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rad - 2, 0); ctx.stroke();
              ctx.restore();
            });
          }
        };
      }
    },

    // 3. Tiến động con quay hồi chuyển (Gyroscope Precession)
    {
      id: 'gyroscope_precession',
      experimental: true,
      grade: 'DH',
      topicKey: 'mechanics',
      topic: __t('exp.gp.topic'),
      title: __t('exp.gp.title'),
      hint: __t('exp.gp.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        '\\vec{\\tau} = \\frac{d\\vec{L}}{dt}, \\qquad \\Omega_p = \\frac{mgr}{I\\omega}'
      ],
      guide: __t('exp.gp.guide'),
      iconSvg: '<ellipse cx="15" cy="11" rx="3" ry="6" stroke="#38bdf8" stroke-width="1.8" fill="none"/><line x1="6" y1="11" x2="18" y2="11" stroke="#94a3b8" stroke-width="1.8"/><line x1="6" y1="11" x2="6" y2="19" stroke="#cbd5e1" stroke-width="2"/><path d="M5 6c4-3 10-3 14 0" stroke="#f59e0b" stroke-width="1.4" fill="none"/>',
      create(api) {
        let wSpin = 18, rLever = 0.25, m = 1.2, phi = 0, spinAng = 0;
        const g = 9.81, Rwheel = 0.14;
        api.addSlider({ label: __t('exp.gp.omega'), min: 6, max: 40, step: 2, value: wSpin, unit: 'rad/s', decimals: 0, onChange: v => { wSpin = v; } });
        api.addSlider({ label: __t('exp.gp.lever'), min: 0.15, max: 0.45, step: 0.02, value: rLever, unit: 'm', decimals: 2, onChange: v => { rLever = v; } });
        api.addSlider({ label: __t('exp.gp.mass'), min: 0.5, max: 3.0, step: 0.1, value: m, unit: 'kg', decimals: 1, onChange: v => { m = v; } });
        api.addReadout('Wp', 'Ωₚ', '0 rad/s');
        api.addReadout('L', 'L', '0 kg·m²/s');
        api.addReadout('tau', 'τ', '0 N·m');
        return {
          reset() { phi = 0; spinAng = 0; },
          update(dt) {
            const I = 0.5 * m * Rwheel * Rwheel;
            const L = I * wSpin;
            const tau = m * g * rLever;
            const Wp = tau / L;
            phi += Math.min(Wp, 6.0) * 0.15 * dt;
            spinAng += wSpin * 0.4 * dt;
            api.setReadout('Wp', fmt(Wp, 2) + ' rad/s');
            api.setReadout('L', fmt(L, 3) + ' kg·m²/s');
            api.setReadout('tau', fmt(tau, 2) + ' N·m');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const px = W * 0.42, py = H * 0.52;
            const armPx = rLever * 380;
            const ex = px + Math.cos(phi) * armPx;
            const ey = py + Math.sin(phi) * armPx * 0.32;

            // Precession ellipse
            ctx.setLineDash([5, 5]); ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(px, py, armPx, armPx * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);

            // Stand
            ctx.strokeStyle = col.metal; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, H - 56); ctx.stroke();
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 2;
            DrawKit.roundRect(ctx, px - 44, H - 56, 88, 16, 5); ctx.fill(); ctx.stroke();

            // Axle rod
            ctx.strokeStyle = col.axis; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke();

            // Spinning wheel disk
            ctx.save(); ctx.translate(ex, ey);
            const tilt = Math.atan2(ey - py, ex - px);
            ctx.rotate(tilt);
            ctx.fillStyle = col.light ? 'rgba(2,132,199,0.22)' : 'rgba(56,189,248,0.22)';
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.ellipse(0, 0, 18, 52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Spokes indicator
            for (let i = 0; i < 3; i++) {
              const a = spinAng + i * (Math.PI * 2 / 3);
              ctx.strokeStyle = col.accent; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 46); ctx.stroke();
            }
            ctx.restore();

            // Vectors L, P, tau
            DrawKit.arrow(ctx, ex, ey, ex + Math.cos(phi) * 58, ey + Math.sin(phi) * 18, { color: col.cyan, lineWidth: 2.6, headSize: 8 });
            DrawKit.subText(ctx, ['L'], ex + Math.cos(phi) * 70, ey + Math.sin(phi) * 22, { color: col.cyan, size: 12.5 });
            DrawKit.arrow(ctx, ex, ey, ex, ey + 56, { color: col.coral, lineWidth: 2.5, headSize: 8 });
            DrawKit.subText(ctx, ['P'], ex + 12, ey + 52, { color: col.coral, size: 12.5 });
            const tx = -Math.sin(phi) * 46, ty = Math.cos(phi) * 18;
            DrawKit.arrow(ctx, px, py, px + tx, py + ty, { color: col.amber, lineWidth: 2.4, headSize: 8 });
            DrawKit.subText(ctx, ['τ'], px + tx * 1.25, py + ty * 1.25, { color: col.amber, size: 12.5 });
          }
        };
      }
    },

    // 4. Lực Coriolis trên đĩa quay (Coriolis Effect)
    {
      id: 'coriolis_effect',
      experimental: true,
      grade: 'DH',
      topicKey: 'mechanics',
      topic: __t('exp.ce.topic'),
      title: __t('exp.ce.title'),
      hint: __t('exp.ce.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\vec{F}_c = -2m(\\vec{\\omega} \\times \\vec{v}^{\\prime}), \\qquad a_c = 2\\omega v^{\\prime}'
      ],
      guide: __t('exp.ce.guide'),
      iconSvg: '<circle cx="12" cy="12" r="8.5" stroke="#94a3b8" stroke-width="1.6" fill="none"/><path d="M12 12Q15 8 19 6" stroke="#f59e0b" stroke-width="1.8" fill="none"/><line x1="12" y1="12" x2="12" y2="4" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="2 2"/>',
      create(api) {
        let omega = 1.0, v0 = 0.7, showInertial = true, t = 0, diskAng = 0;
        const rotTrail = [], inTrail = [];
        api.addSlider({ label: __t('exp.ce.w'), min: -2.0, max: 2.0, step: 0.2, value: omega, unit: 'rad/s', decimals: 1, onChange: v => { omega = v; resetSim(); } });
        api.addSlider({ label: __t('exp.ce.v0'), min: 0.3, max: 1.2, step: 0.1, value: v0, unit: 'm/s', decimals: 1, onChange: v => { v0 = v; resetSim(); } });
        api.addToggle({ label: __t('exp.ce.frame'), checked: showInertial, onChange: v => { showInertial = v; } });
        api.addReadout('ac', 'aᶜ', '0 m/s²');
        function resetSim() { t = 0; diskAng = 0; rotTrail.length = 0; inTrail.length = 0; }
        resetSim();
        return {
          reset: resetSim,
          update(dt) {
            t += dt; diskAng += omega * dt;
            const r = v0 * t * 0.48;
            if (r > 1.02) { resetSim(); return; }
            inTrail.push({ x: 0, y: -r });
            // In rotating frame rotated by -diskAng
            rotTrail.push({ x: -Math.sin(diskAng) * r, y: -Math.cos(diskAng) * r });
            api.setReadout('ac', fmt(2 * Math.abs(omega) * v0, 2) + ' m/s²');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.39;

            // Rotating turntable
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(diskAng);
            ctx.fillStyle = col.light ? 'rgba(14,165,233,0.09)' : 'rgba(56,189,248,0.09)';
            ctx.strokeStyle = col.border; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = col.muted; ctx.lineWidth = 1.1;
            for (let i = 0; i < 8; i++) {
              const a = i * Math.PI / 4;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke();
            }
            // Curved trail attached to disk
            if (rotTrail.length > 1) {
              ctx.strokeStyle = col.amber; ctx.lineWidth = 2.8;
              ctx.beginPath();
              rotTrail.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p.x * R, p.y * R); else ctx.lineTo(p.x * R, p.y * R);
              });
              ctx.stroke();
            }
            ctx.restore();

            if (showInertial && inTrail.length > 1) {
              ctx.setLineDash([5, 4]); ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.2;
              ctx.beginPath();
              inTrail.forEach((p, i) => {
                if (i === 0) ctx.moveTo(cx + p.x * R, cy + p.y * R); else ctx.lineTo(cx + p.x * R, cy + p.y * R);
              });
              ctx.stroke(); ctx.setLineDash([]);
            }
            const cur = inTrail[inTrail.length - 1] || { x: 0, y: 0 };
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(cx + cur.x * R, cy + cur.y * R, 8, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
          }
        };
      }
    },

    // 5. Định lý Torricelli (Torricelli's Law Tank)
    {
      id: 'torricelli_tank',
      experimental: true,
      grade: '10',
      topicKey: 'fluids',
      topic: __t('exp.tt.topic'),
      title: __t('exp.tt.title'),
      hint: __t('exp.tt.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'v = \\sqrt{2g(H - h)}, \\qquad R = 2\\sqrt{h(H - h)}, \\qquad R_{\\max} = H\\;\\text{khi}\\;h = \\frac{H}{2}'
      ],
      guide: __t('exp.tt.guide'),
      iconSvg: '<rect x="4" y="5" width="7" height="14" stroke="#94a3b8" stroke-width="1.8" fill="none"/><rect x="5" y="9" width="5" height="9" fill="#38bdf8" fill-opacity="0.5"/><path d="M11 13Q16 13 20 19" stroke="#0284c7" stroke-width="2" fill="none"/>',
      create(api) {
        const g = 9.81;
        let Htot = 4.0, hHole = 2.0, showComp = true, phase = 0;
        api.addSlider({ label: __t('exp.tt.H'), min: 2.0, max: 5.0, step: 0.2, value: Htot, unit: 'm', decimals: 1, onChange: v => { Htot = v; if (hHole >= Htot) hHole = Htot * 0.5; } });
        api.addSlider({ label: __t('exp.tt.h'), min: 0.3, max: 4.5, step: 0.1, value: hHole, unit: 'm', decimals: 1, onChange: v => { hHole = clamp(v, 0.2, Htot - 0.15); } });
        api.addToggle({ label: __t('exp.tt.compare'), checked: showComp, onChange: v => { showComp = v; } });
        api.addReadout('v', 'v', '0 m/s');
        api.addReadout('R', 'R', '0 m');
        return {
          reset() { phase = 0; },
          update(dt) {
            phase += dt;
            const h = clamp(hHole, 0.2, Htot - 0.15);
            const v = Math.sqrt(2 * g * (Htot - h));
            const R = 2 * Math.sqrt(h * (Htot - h));
            api.setReadout('v', fmt(v, 2) + ' m/s');
            api.setReadout('R', fmt(R, 2) + ' m');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const groundY = H - 56, tankX = 64, tankW = 110;
            const sc = Math.min((groundY - 60) / 5.2, (W - tankX - tankW - 50) / 5.5);

            // Ground
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(20, groundY); ctx.lineTo(W - 20, groundY); ctx.stroke();

            // Tank water
            const wH = Htot * sc;
            ctx.fillStyle = col.light ? 'rgba(14,165,233,0.30)' : 'rgba(56,189,248,0.28)';
            ctx.fillRect(tankX, groundY - wH, tankW, wH);
            ctx.strokeStyle = col.metal; ctx.lineWidth = 3;
            ctx.strokeRect(tankX, groundY - wH - 18, tankW, wH + 18);

            const drawJet = (hh, color, dashed) => {
              const h = clamp(hh, 0.2, Htot - 0.15);
              const v = Math.sqrt(2 * g * (Htot - h));
              const tMax = Math.sqrt(2 * h / g);
              const sy = groundY - h * sc, sx = tankX + tankW;
              ctx.save();
              ctx.strokeStyle = color; ctx.lineWidth = dashed ? 2 : 3.2;
              if (dashed) ctx.setLineDash([6, 4]);
              ctx.beginPath();
              for (let i = 0; i <= 50; i++) {
                const tt = (i / 50) * tMax;
                const jx = sx + v * tt * sc;
                const jy = sy + 0.5 * g * tt * tt * sc;
                if (i === 0) ctx.moveTo(jx, jy); else ctx.lineTo(jx, jy);
              }
              ctx.stroke();
              ctx.setLineDash([]);
              // Impact marker
              const R = v * tMax;
              ctx.fillStyle = color;
              ctx.beginPath(); ctx.arc(sx + R * sc, groundY, dashed ? 4 : 5.5, 0, Math.PI * 2); ctx.fill();
              if (!dashed) {
                DrawKit.subText(ctx, ['R = ' + fmt(R, 2) + ' m'], sx + R * sc, groundY + 18, { color, size: 11.5 });
              }
              ctx.restore();
            };

            if (showComp) drawJet(Htot * 0.5, col.amber, true);
            drawJet(hHole, col.cyan, false);
          }
        };
      }
    },

    // 6. Lực cản Stokes & Tốc độ tới hạn (Stokes Drag)
    {
      id: 'stokes_viscous_fall',
      experimental: true,
      grade: '10',
      topicKey: 'fluids',
      topic: __t('exp.sv.topic'),
      title: __t('exp.sv.title'),
      hint: __t('exp.sv.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'F_c = 6\\pi\\eta r v, \\qquad v_t = \\frac{2 r^2 (\\rho_s - \\rho_f) g}{9\\eta}'
      ],
      guide: __t('exp.sv.guide'),
      iconSvg: '<rect x="7" y="3" width="10" height="18" rx="2" stroke="#94a3b8" stroke-width="1.6" fill="#38bdf8" fill-opacity="0.2"/><circle cx="12" cy="11" r="2.8" fill="#f59e0b"/>',
      create(api) {
        const g = 9.81, rhoF = 1260;
        let rMm = 4.0, eta = 0.9, rhoS = 7800;
        let y = 0, v = 0, t = 0;
        const hist = [];
        api.addSlider({ label: __t('exp.sv.r'), min: 1.5, max: 8.0, step: 0.5, value: rMm, unit: 'mm', decimals: 1, onChange: val => { rMm = val; resetSim(); } });
        api.addSlider({ label: __t('exp.sv.eta'), min: 0.2, max: 2.5, step: 0.1, value: eta, unit: 'Pa·s', decimals: 1, onChange: val => { eta = val; resetSim(); } });
        api.addSlider({ label: __t('exp.sv.rho'), min: 2500, max: 11000, step: 200, value: rhoS, unit: 'kg/m³', decimals: 0, onChange: val => { rhoS = val; resetSim(); } });
        api.addReadout('vt', 'vₜ', '0 m/s');
        api.addReadout('v', 'v', '0 m/s');
        function resetSim() { y = 0; v = 0; t = 0; hist.length = 0; }
        resetSim();
        return {
          reset: resetSim,
          update(dt) {
            const r = rMm * 1e-3;
            const vol = (4 / 3) * Math.PI * r * r * r;
            const m = rhoS * vol;
            const W = m * g, Fb = rhoF * vol * g;
            const k = 6 * Math.PI * eta * r;
            const vt = (W - Fb) / k;
            const sub = 8, h = Math.min(dt, 0.03) / sub;
            for (let i = 0; i < sub; i++) {
              const a = (W - Fb - k * v) / m;
              v += a * h; y += v * h; t += h;
            }
            if (y > 0.6) resetSim();
            hist.push({ t, v });
            if (hist.length > 200) hist.shift();
            api.setReadout('vt', fmt(vt, 3) + ' m/s');
            api.setReadout('v', fmt(v, 3) + ' m/s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const r = rMm * 1e-3, vt = (2 * r * r * (rhoS - rhoF) * g) / (9 * eta);
            const tubeX = 90, tubeW = 104, tubeTop = 44, tubeH = H - 88;
            ctx.fillStyle = col.light ? 'rgba(245,158,11,0.16)' : 'rgba(251,191,36,0.14)';
            ctx.strokeStyle = col.border; ctx.lineWidth = 2.4;
            DrawKit.roundRect(ctx, tubeX, tubeTop, tubeW, tubeH, 10); ctx.fill(); ctx.stroke();

            const by = tubeTop + 26 + clamp(y / 0.6, 0, 1) * (tubeH - 52);
            const bx = tubeX + tubeW / 2, pr = 8 + rMm * 1.4;
            ctx.fillStyle = col.cyan;
            ctx.beginPath(); ctx.arc(bx, by, pr, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();

            // Force vectors
            DrawKit.arrow(ctx, bx, by, bx, by + 42, { color: col.coral, lineWidth: 2.2, headSize: 7 });
            DrawKit.arrow(ctx, bx, by, bx, by - clamp((v / Math.max(0.01, vt)) * 36, 4, 38), { color: col.accent, lineWidth: 2.2, headSize: 7 });

            // v(t) graph right
            const gx = 240, gy = 56, gw = W - gx - 36, gh = H - 112;
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 1.5;
            DrawKit.roundRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();
            ctx.setLineDash([5, 4]); ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
            const vtY = gy + 30;
            ctx.beginPath(); ctx.moveTo(gx + 16, vtY); ctx.lineTo(gx + gw - 16, vtY); ctx.stroke();
            ctx.setLineDash([]);
            DrawKit.subText(ctx, ['v', { sub: 't' }, ' = ' + fmt(vt, 3) + ' m/s'], gx + gw - 110, vtY - 12, { color: col.amber, size: 11.5 });
            if (hist.length > 1) {
              ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6;
              ctx.beginPath();
              hist.forEach((p, i) => {
                const px = gx + 16 + (i / 199) * (gw - 32);
                const py = gy + gh - 20 - clamp(p.v / Math.max(0.001, vt), 0, 1.1) * (gh - 50);
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              });
              ctx.stroke();
            }
          }
        };
      }
    },

    // 8. Con lắc liên kết & Truyền năng lượng (Coupled Pendulums)
    {
      id: 'coupled_pendulums',
      experimental: true,
      grade: 'DH',
      topicKey: 'waves',
      topic: __t('exp.cp.topic'),
      title: __t('exp.cp.title'),
      hint: __t('exp.cp.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        '\\omega_s = \\sqrt{\\frac{g}{L}}, \\qquad \\omega_a = \\sqrt{\\frac{g}{L} + \\frac{2k_c}{m}}'
      ],
      guide: __t('exp.cp.guide'),
      iconSvg: '<line x1="7" y1="4" x2="6" y2="16" stroke="#cbd5e1" stroke-width="1.6"/><line x1="17" y1="4" x2="18" y2="16" stroke="#cbd5e1" stroke-width="1.6"/><line x1="6.5" y1="10" x2="17.5" y2="10" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="2 1"/><circle cx="6" cy="17" r="2.4" fill="#38bdf8"/><circle cx="18" cy="17" r="2.4" fill="#10b981"/>',
      create(api) {
        const g = 9.81, L = 1.0, m = 1.0;
        let kc = 1.5, deg1 = 28, deg2 = 0;
        let t1 = deg2rad(deg1), t2 = deg2rad(deg2), w1 = 0, w2 = 0;
        api.addSlider({ label: __t('exp.cp.kc'), min: 0.3, max: 5.0, step: 0.1, value: kc, unit: 'N/m', decimals: 1, onChange: v => { kc = v; } });
        api.addSlider({ label: __t('exp.cp.deg1'), min: -40, max: 40, step: 2, value: deg1, unit: '°', decimals: 0, onChange: v => { deg1 = v; resetSim(); } });
        api.addSlider({ label: __t('exp.cp.deg2'), min: -40, max: 40, step: 2, value: deg2, unit: '°', decimals: 0, onChange: v => { deg2 = v; resetSim(); } });
        api.addReadout('e1', 'E₁', '0 J');
        api.addReadout('e2', 'E₂', '0 J');
        function resetSim() { t1 = deg2rad(deg1); t2 = deg2rad(deg2); w1 = 0; w2 = 0; }
        resetSim();
        return {
          reset: resetSim,
          update(dt) {
            const sub = 8, h = Math.min(dt, 0.03) / sub;
            for (let i = 0; i < sub; i++) {
              const a1 = -(g / L) * Math.sin(t1) - (kc / m) * (t1 - t2);
              const a2 = -(g / L) * Math.sin(t2) + (kc / m) * (t1 - t2);
              w1 += a1 * h; w2 += a2 * h;
              t1 += w1 * h; t2 += w2 * h;
            }
            const E1 = 0.5 * m * (L * w1) ** 2 + m * g * L * (1 - Math.cos(t1));
            const E2 = 0.5 * m * (L * w2) ** 2 + m * g * L * (1 - Math.cos(t2));
            api.setReadout('e1', fmt(E1, 2) + ' J');
            api.setReadout('e2', fmt(E2, 2) + ' J');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const p1x = W * 0.34, p2x = W * 0.66, py = 64, len = Math.min(200, H * 0.5);
            const b1x = p1x + len * Math.sin(t1), b1y = py + len * Math.cos(t1);
            const b2x = p2x + len * Math.sin(t2), b2y = py + len * Math.cos(t2);
            // Support beam
            ctx.strokeStyle = col.axis; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(p1x - 40, py); ctx.lineTo(p2x + 40, py); ctx.stroke();
            // Coupling spring at half length
            const s1x = lerp(p1x, b1x, 0.52), s1y = lerp(py, b1y, 0.52);
            const s2x = lerp(p2x, b2x, 0.52), s2y = lerp(py, b2y, 0.52);
            ctx.strokeStyle = col.amber; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(s1x, s1y);
            for (let i = 1; i <= 11; i++) {
              const f = i / 12;
              const xx = lerp(s1x, s2x, f), yy = lerp(s1y, s2y, f) + (i % 2 === 0 ? -9 : 9);
              ctx.lineTo(xx, yy);
            }
            ctx.lineTo(s2x, s2y); ctx.stroke();
            // Rods & bobs
            ctx.strokeStyle = col.metal; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(p1x, py); ctx.lineTo(b1x, b1y); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(p2x, py); ctx.lineTo(b2x, b2y); ctx.stroke();
            ctx.fillStyle = col.cyan;
            ctx.beginPath(); ctx.arc(b1x, b1y, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = col.accent;
            ctx.beginPath(); ctx.arc(b2x, b2y, 16, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // 9. Tổng hợp sóng Fourier (Fourier Synthesis)
    {
      id: 'fourier_square_wave',
      experimental: true,
      grade: 'DH',
      topicKey: 'waves',
      topic: __t('exp.fs.topic'),
      title: __t('exp.fs.title'),
      hint: __t('exp.fs.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'f(t) = \\frac{4}{\\pi}\\sum_{k=0}^{N-1} \\frac{\\sin\\left((2k+1)\\omega t\\right)}{2k+1}'
      ],
      guide: __t('exp.fs.guide'),
      iconSvg: '<circle cx="6.5" cy="12" r="3.5" stroke="#a78bfa" stroke-width="1.6" fill="none"/><path d="M11 12h2v-5h3v10h3v-5h2" stroke="#38bdf8" stroke-width="1.8" fill="none"/>',
      create(api) {
        let N = 5, mode = 'square', t = 0;
        const wave = [];
        api.addSlider({ label: __t('exp.fs.n'), min: 1, max: 15, step: 1, value: N, unit: '', decimals: 0, onChange: v => { N = v; } });
        api.addButtons([
          { label: __t('exp.fs.square'), primary: true, onClick: () => { mode = 'square'; wave.length = 0; } },
          { label: __t('exp.fs.saw'), onClick: () => { mode = 'saw'; wave.length = 0; } },
          { label: __t('exp.fs.tri'), onClick: () => { mode = 'tri'; wave.length = 0; } }
        ]);
        api.addReadout('mode', 'f(t)', __t('exp.fs.square'));
        return {
          reset() { t = 0; wave.length = 0; },
          update(dt) {
            t += dt * 1.6;
            api.setReadout('mode', __t('exp.fs.' + (mode === 'square' ? 'square' : mode === 'saw' ? 'saw' : 'tri')));
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            let cx = Math.min(130, W * 0.22), cy = H * 0.5;
            const baseR = Math.min(68, H * 0.22);
            for (let k = 0; k < N; k++) {
              const px = cx, py = cy;
              let n, r;
              if (mode === 'square') {
                n = 2 * k + 1; r = baseR * (4 / (n * Math.PI));
              } else if (mode === 'saw') {
                n = k + 1; r = baseR * (2 / (n * Math.PI)) * (k % 2 === 0 ? 1 : -1);
              } else {
                n = 2 * k + 1; r = baseR * (8 / (n * n * Math.PI * Math.PI)) * (k % 2 === 0 ? 1 : -1);
              }
              cx += r * Math.cos(n * t);
              cy += r * Math.sin(n * t);
              ctx.strokeStyle = col.light ? 'rgba(124,58,237,0.28)' : 'rgba(192,132,252,0.28)';
              ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.arc(px, py, Math.abs(r), 0, Math.PI * 2); ctx.stroke();
              ctx.strokeStyle = col.violet; ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx, cy); ctx.stroke();
            }
            wave.unshift(cy);
            if (wave.length > 280) wave.pop();
            const wx0 = Math.min(260, W * 0.42);
            ctx.setLineDash([4, 4]); ctx.strokeStyle = col.amber; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(wx0, cy); ctx.stroke(); ctx.setLineDash([]);
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let i = 0; i < wave.length; i++) {
              const px = wx0 + i * ((W - wx0 - 24) / 280);
              if (i === 0) ctx.moveTo(px, wave[i]); else ctx.lineTo(px, wave[i]);
            }
            ctx.stroke();
          }
        };
      }
    },

    // 10. Nở vì nhiệt & Băng lưỡng kim (Thermal Expansion)
    {
      id: 'thermal_expansion',
      experimental: true,
      grade: '10',
      topicKey: 'thermo',
      topic: __t('exp.te.topic'),
      title: __t('exp.te.title'),
      hint: __t('exp.te.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\Delta L = \\alpha L_0 \\Delta T, \\qquad \\kappa \\propto (\\alpha_1 - \\alpha_2)\\Delta T'
      ],
      guide: __t('exp.te.guide'),
      iconSvg: '<path d="M4 11Q12 11 20 7" stroke="#f59e0b" stroke-width="2.2" fill="none"/><path d="M4 14Q12 14 20 10" stroke="#64748b" stroke-width="2.2" fill="none"/>',
      create(api) {
        const pairs = {
          brassSteel: { a1: 19e-6, a2: 12e-6, c1: '#eab308', c2: '#64748b' },
          aluSteel: { a1: 23e-6, a2: 12e-6, c1: '#38bdf8', c2: '#64748b' },
          aluInvar: { a1: 23e-6, a2: 1.2e-6, c1: '#38bdf8', c2: '#94a3b8' }
        };
        let T = 120, pairKey = 'brassSteel';
        api.addSlider({ label: __t('exp.te.T'), min: 0, max: 400, step: 10, value: T, unit: '°C', decimals: 0, onChange: v => { T = v; } });
        api.addButtons([
          { label: __t('exp.te.brassSteel'), primary: true, onClick: () => { pairKey = 'brassSteel'; } },
          { label: __t('exp.te.aluSteel'), onClick: () => { pairKey = 'aluSteel'; } },
          { label: __t('exp.te.aluInvar'), onClick: () => { pairKey = 'aluInvar'; } }
        ]);
        api.addReadout('dT', __t('exp.te.dT'), '100 °C');
        api.addReadout('dL', 'ΔL₁', '0 mm');
        return {
          reset() { T = 120; },
          update() {
            const dT = T - 20, p = pairs[pairKey];
            api.setReadout('dT', fmt(dT, 0) + ' °C');
            api.setReadout('dL', fmt(p.a1 * 1000 * dT, 2) + ' mm');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const dT = T - 20, p = pairs[pairKey];
            const ox = 80, L0 = W - 200, cy = H * 0.56;
            const bend = (p.a1 - p.a2) * dT * 11000;

            // Clamp wall
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 2;
            ctx.fillRect(ox - 24, cy - 54, 24, 108); ctx.strokeRect(ox - 24, cy - 54, 24, 108);

            // Top bar (higher alpha)
            const drawLayer = (dy, color) => {
              ctx.strokeStyle = color; ctx.lineWidth = 14; ctx.lineCap = 'butt';
              ctx.beginPath();
              for (let i = 0; i <= 40; i++) {
                const f = i / 40;
                const x = ox + f * L0;
                const y = cy + dy + bend * f * f;
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
              }
              ctx.stroke();
            };
            drawLayer(-7, p.c1);
            drawLayer(7, p.c2);

            // Straight expansion comparison bars at top
            const ty = 56, barL = Math.min(280, W * 0.42);
            ctx.fillStyle = p.c1;
            ctx.fillRect(ox, ty, barL + p.a1 * dT * 4.5e5, 16);
            ctx.fillStyle = p.c2;
            ctx.fillRect(ox, ty + 26, barL + p.a2 * dT * 4.5e5, 16);
            ctx.setLineDash([4, 3]); ctx.strokeStyle = col.muted; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(ox + barL, ty - 8); ctx.lineTo(ox + barL, ty + 50); ctx.stroke();
            ctx.setLineDash([]);
          }
        };
      }
    },

    // ==================================================================
    // 20 NEW MAIN SIMULATIONS (BATCH 2: 11–20)
    // ==================================================================

    // 11. Bức xạ vật đen Planck & Định luật Wien (Planck Blackbody)
    {
      id: 'blackbody_planck',
      experimental: true,
      grade: '12',
      topicKey: 'thermo',
      topic: __t('exp.bp.topic'),
      title: __t('exp.bp.title'),
      hint: __t('exp.bp.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'B(\\lambda, T) = \\frac{2hc^2}{\\lambda^5}\\frac{1}{e^{hc/(\\lambda k_B T)} - 1}, \\qquad \\lambda_{\\max} T = b = 2{,}898\\times 10^{-3}\\text{ m}\\cdot\\text{K}'
      ],
      guide: __t('exp.bp.guide'),
      iconSvg: '<path d="M3 18Q8 18 11 7T21 17" stroke="#f59e0b" stroke-width="1.9" fill="none"/><line x1="11" y1="5" x2="11" y2="19" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="2 2"/>',
      create(api) {
        const h = 6.626e-34, c = 2.998e8, kB = 1.381e-23, b = 2.89777e-3;
        let T = 5200, showSun = true;
        api.addSlider({ label: __t('exp.bp.T'), min: 2500, max: 8500, step: 100, value: T, unit: 'K', decimals: 0, onChange: v => { T = v; } });
        api.addToggle({ label: __t('exp.bp.sun'), checked: showSun, onChange: v => { showSun = v; } });
        api.addReadout('lmax', 'λₘₐₓ', '557 nm');
        api.addReadout('P', 'P / P☉', '0.66');
        function planck(lamNm, temp) {
          const l = lamNm * 1e-9;
          const x = (h * c) / (l * kB * temp);
          if (x > 80) return 0;
          return (2 * h * c * c) / (Math.pow(l, 5) * (Math.exp(x) - 1));
        }
        return {
          reset() { T = 5200; },
          update() {
            const lmax = (b / T) * 1e9;
            api.setReadout('lmax', fmt(lmax, 0) + ' nm');
            api.setReadout('P', fmt(Math.pow(T / 5778, 4), 2));
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const x0 = 64, y0 = H - 56, gw = W - 96, gh = H - 108;
            const maxLam = 2400;
            // Visible spectrum band (380–750 nm)
            const visX1 = x0 + (380 / maxLam) * gw, visX2 = x0 + (750 / maxLam) * gw;
            const grad = ctx.createLinearGradient(visX1, 0, visX2, 0);
            grad.addColorStop(0, 'rgba(139,92,246,0.22)');
            grad.addColorStop(0.25, 'rgba(59,130,246,0.22)');
            grad.addColorStop(0.5, 'rgba(16,185,129,0.22)');
            grad.addColorStop(0.75, 'rgba(234,179,8,0.22)');
            grad.addColorStop(1, 'rgba(239,68,68,0.22)');
            ctx.fillStyle = grad;
            ctx.fillRect(visX1, y0 - gh, visX2 - visX1, gh);

            const peakRef = Math.max(planck((b / T) * 1e9, T), showSun ? planck((b / 5778) * 1e9, 5778) : 1);
            const drawCurve = (temp, color, dashed) => {
              ctx.save();
              ctx.strokeStyle = color; ctx.lineWidth = dashed ? 1.8 : 2.9;
              if (dashed) ctx.setLineDash([6, 4]);
              ctx.beginPath();
              for (let i = 1; i <= 160; i++) {
                const lam = (i / 160) * maxLam;
                const val = planck(lam, temp) / peakRef;
                const px = x0 + (lam / maxLam) * gw;
                const py = y0 - val * (gh * 0.9);
                if (i === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              }
              ctx.stroke(); ctx.restore();
            };
            if (showSun) drawCurve(5778, col.amber, true);
            drawCurve(T, col.cyan, false);

            // Peak marker
            const lmax = (b / T) * 1e9;
            if (lmax <= maxLam) {
              const px = x0 + (lmax / maxLam) * gw;
              const py = y0 - (planck(lmax, T) / peakRef) * (gh * 0.9);
              ctx.fillStyle = col.coral;
              ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
              DrawKit.subText(ctx, ['λ', { sub: 'max' }, ' = ' + fmt(lmax, 0) + ' nm'], clamp(px + 10, x0 + 10, W - 120), Math.max(30, py - 10), { color: col.coral, size: 11.5 });
            }
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x0, y0 - gh); ctx.lineTo(x0, y0); ctx.lineTo(x0 + gw, y0); ctx.stroke();
          }
        };
      }
    },

    // 12. Cầu Wheatstone (Wheatstone Bridge)
    {
      id: 'wheatstone_bridge',
      experimental: true,
      grade: '11',
      topicKey: 'electro',
      topic: __t('exp.wb.topic'),
      title: __t('exp.wb.title'),
      hint: __t('exp.wb.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'R_1 R_x = R_2 R_3 \\quad\\Longleftrightarrow\\quad R_x = R_3\\frac{R_2}{R_1}'
      ],
      guide: __t('exp.wb.guide'),
      iconSvg: '<polygon points="12,3 21,12 12,21 3,12" stroke="#38bdf8" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="3" stroke="#f59e0b" stroke-width="1.5" fill="none"/>',
      create(api) {
        let R1 = 100, R2 = 150, R3 = 120, Rx = 180;
        const U = 12;
        api.addSlider({ label: 'R₁', min: 50, max: 300, step: 10, value: R1, unit: 'Ω', decimals: 0, onChange: v => { R1 = v; } });
        api.addSlider({ label: 'R₂', min: 50, max: 300, step: 10, value: R2, unit: 'Ω', decimals: 0, onChange: v => { R2 = v; } });
        api.addSlider({ label: 'R₃', min: 20, max: 400, step: 5, value: R3, unit: 'Ω', decimals: 0, onChange: v => { R3 = v; } });
        api.addSlider({ label: 'Rₓ', min: 40, max: 400, step: 10, value: Rx, unit: 'Ω', decimals: 0, onChange: v => { Rx = v; } });
        api.addButtons([{ label: __t('exp.wb.balance'), primary: true, onClick: () => { R3 = clamp(Math.round((Rx * R1 / R2) / 5) * 5, 20, 400); } }]);
        api.addReadout('vg', 'V_G', '0 V');
        api.addReadout('st', __t('exp.wb.state'), __t('exp.wb.bal'));
        return {
          reset() { R1 = 100; R2 = 150; R3 = 120; Rx = 180; },
          update() {
            const Vg = U * (R3 / (R1 + R3) - Rx / (R2 + Rx));
            api.setReadout('vg', fmt(Vg, 3) + ' V');
            api.setReadout('st', Math.abs(Vg) < 0.08 ? __t('exp.wb.bal') : __t('exp.wb.unbal'));
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.5, cy = H * 0.5, rx = Math.min(180, W * 0.30), ry = Math.min(130, H * 0.32);
            const top = { x: cx, y: cy - ry }, bot = { x: cx, y: cy + ry };
            const left = { x: cx - rx, y: cy }, right = { x: cx + rx, y: cy };
            const Vg = U * (R3 / (R1 + R3) - Rx / (R2 + Rx));
            const balanced = Math.abs(Vg) < 0.08;

            // Diamond wires
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(top.x, top.y); ctx.lineTo(right.x, right.y);
            ctx.lineTo(bot.x, bot.y); ctx.lineTo(left.x, left.y); ctx.closePath(); ctx.stroke();

            // Galvanometer branch
            ctx.strokeStyle = balanced ? col.accent : col.amber; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(left.x, left.y); ctx.lineTo(right.x, right.y); ctx.stroke();

            // Galvanometer dial
            ctx.fillStyle = col.panel; ctx.strokeStyle = balanced ? col.accent : col.amber; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            const ang = -Math.PI / 2 + clamp(Vg / 3, -1, 1) * 1.1;
            ctx.strokeStyle = balanced ? col.accent : col.coral; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * 26, cy + Math.sin(ang) * 26); ctx.stroke();

            // Resistor pills
            const drawR = (a, b, lbl, sub, val, color) => {
              const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
              ctx.fillStyle = col.panel; ctx.strokeStyle = color; ctx.lineWidth = 2;
              DrawKit.roundRect(ctx, mx - 38, my - 15, 76, 30, 6); ctx.fill(); ctx.stroke();
              DrawKit.subText(ctx, [lbl, { sub }, '=' + val + 'Ω'], mx, my, { color: col.text, size: 11, align: 'center' });
            };
            drawR(top, left, 'R', '1', R1, col.cyan);
            drawR(top, right, 'R', '2', R2, col.cyan);
            drawR(left, bot, 'R', '3', R3, col.amber);
            drawR(right, bot, 'R', 'x', Rx, col.violet);
          }
        };
      }
    },

    // 13. Mạch RC nạp và xả tụ (RC Transient)
    {
      id: 'rc_transient',
      experimental: true,
      grade: '11',
      topicKey: 'electro',
      topic: __t('exp.rc.topic'),
      title: __t('exp.rc.title'),
      hint: __t('exp.rc.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'u_C(t) = U_0\\left(1 - e^{-t/\\tau}\\right), \\qquad \\tau = RC'
      ],
      guide: __t('exp.rc.guide'),
      iconSvg: '<path d="M3 17Q7 6 21 6" stroke="#10b981" stroke-width="2" fill="none"/><line x1="8" y1="5" x2="8" y2="19" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="2 2"/>',
      create(api) {
        let Rk = 10, CuF = 200, U0 = 10, charging = true, t = 0;
        api.addSlider({ label: 'R', min: 2, max: 30, step: 2, value: Rk, unit: 'kΩ', decimals: 0, onChange: v => { Rk = v; } });
        api.addSlider({ label: 'C', min: 50, max: 500, step: 25, value: CuF, unit: 'μF', decimals: 0, onChange: v => { CuF = v; } });
        api.addButtons([
          { label: __t('exp.rc.charge'), primary: true, onClick: () => { charging = true; t = 0; } },
          { label: __t('exp.rc.discharge'), onClick: () => { charging = false; t = 0; } }
        ]);
        api.addReadout('tau', 'τ = RC', '2.00 s');
        api.addReadout('uc', 'u_C(t)', '0 V');
        return {
          reset() { t = 0; },
          update(dt) {
            const tau = Rk * 1e3 * CuF * 1e-6;
            t = (t + dt) % Math.max(4, tau * 5);
            const uc = charging ? U0 * (1 - Math.exp(-t / tau)) : U0 * Math.exp(-t / tau);
            api.setReadout('tau', fmt(tau, 2) + ' s');
            api.setReadout('uc', fmt(uc, 2) + ' V');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const tau = Rk * 1e3 * CuF * 1e-6;
            const maxT = tau * 5;
            const gx = 68, gy = 52, gw = W - 104, gh = H - 108;

            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 1.6;
            DrawKit.roundRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();

            // Tau marker line
            const tx = gx + (tau / maxT) * gw;
            ctx.setLineDash([5, 4]); ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(tx, gy + 12); ctx.lineTo(tx, gy + gh - 12); ctx.stroke();
            ctx.setLineDash([]);
            DrawKit.subText(ctx, ['τ = ' + fmt(tau, 2) + ' s'], tx + 8, gy + 24, { color: col.amber, size: 11.5 });

            // uC(t) curve
            ctx.strokeStyle = col.accent; ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i <= 160; i++) {
              const tt = (i / 160) * maxT;
              const u = charging ? (1 - Math.exp(-tt / tau)) : Math.exp(-tt / tau);
              const px = gx + 12 + (i / 160) * (gw - 24);
              const py = gy + gh - 20 - u * (gh - 48);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Current marker dot
            const uNow = charging ? (1 - Math.exp(-t / tau)) : Math.exp(-t / tau);
            const dx = gx + 12 + clamp(t / maxT, 0, 1) * (gw - 24);
            const dy = gy + gh - 20 - uNow * (gh - 48);
            ctx.fillStyle = col.cyan;
            ctx.beginPath(); ctx.arc(dx, dy, 6.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
          }
        };
      }
    },

    // 14. Hiệu ứng Hall (Hall Effect)
    {
      id: 'hall_effect',
      experimental: true,
      grade: 'DH',
      topicKey: 'electro',
      topic: __t('exp.he.topic'),
      title: __t('exp.he.title'),
      hint: __t('exp.he.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'V_H = \\frac{I B}{n q d}, \\qquad E_H = v_d B'
      ],
      guide: __t('exp.he.guide'),
      iconSvg: '<rect x="3" y="8" width="18" height="8" rx="1.5" stroke="#94a3b8" stroke-width="1.6" fill="#38bdf8" fill-opacity="0.2"/><line x1="12" y1="3" x2="12" y2="8" stroke="#f59e0b" stroke-width="1.6"/><line x1="12" y1="16" x2="12" y2="21" stroke="#f59e0b" stroke-width="1.6"/>',
      create(api) {
        let I = 4.0, B = 1.2, isHole = false, phase = 0;
        const carriers = Array.from({ length: 18 }, (_, i) => ({ x: i / 18, y: 0.25 + ((i * 29) % 50) / 100 }));
        api.addSlider({ label: 'I', min: 1.0, max: 10.0, step: 0.5, value: I, unit: 'A', decimals: 1, onChange: v => { I = v; } });
        api.addSlider({ label: 'B', min: 0.2, max: 3.0, step: 0.1, value: B, unit: 'T', decimals: 1, onChange: v => { B = v; } });
        api.addButtons([
          { label: __t('exp.he.electrons'), primary: true, onClick: () => { isHole = false; } },
          { label: __t('exp.he.holes'), onClick: () => { isHole = true; } }
        ]);
        api.addReadout('vh', 'V_H', '0 mV');
        return {
          reset() { phase = 0; },
          update(dt) {
            phase += dt * I * 0.18;
            const Vh = (isHole ? 1 : -1) * (I * B * 1.6);
            api.setReadout('vh', fmt(Vh, 2) + ' mV');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const sw = Math.min(460, W - 120), sh = 140;
            const sx = (W - sw) / 2, sy = (H - sh) / 2;

            // B field crosses
            for (let x = sx + 28; x < sx + sw; x += 54) {
              for (let y = sy - 38; y < sy + sh + 42; y += 54) {
                DrawKit.icon(ctx, 'crossInCircle', x, y, 12, col.light ? 'rgba(2,132,199,0.28)' : 'rgba(56,189,248,0.28)');
              }
            }

            // Slab
            ctx.fillStyle = col.light ? 'rgba(100,116,139,0.16)' : 'rgba(148,163,184,0.16)';
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.4;
            DrawKit.roundRect(ctx, sx, sy, sw, sh, 8); ctx.fill(); ctx.stroke();

            // Accumulated charges on top/bottom edges
            for (let i = 0; i < 8; i++) {
              const cx = sx + 34 + i * ((sw - 68) / 7);
              ctx.fillStyle = isHole ? '#ef4444' : '#3b82f6';
              ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
              ctx.fillText(isHole ? '+' : '−', cx, sy - 8);
              ctx.fillStyle = isHole ? '#3b82f6' : '#ef4444';
              ctx.fillText(isHole ? '−' : '+', cx, sy + sh + 18);
            }

            // Drifting carriers
            carriers.forEach(p => {
              const fx = ((p.x + (isHole ? phase : -phase)) % 1 + 1) % 1;
              const px = sx + 14 + fx * (sw - 28);
              const defl = isHole ? -0.18 : 0.18;
              const py = sy + clamp(p.y + defl * (B / 3), 0.12, 0.88) * sh;
              ctx.fillStyle = isHole ? '#ef4444' : '#3b82f6';
              ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
            });
          }
        };
      }
    },

    // 15. Khối phổ kế (Mass Spectrometer)
    {
      id: 'mass_spectrometer',
      experimental: true,
      grade: 'DH',
      topicKey: 'magnet',
      topic: __t('exp.ms.topic'),
      title: __t('exp.ms.title'),
      hint: __t('exp.ms.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'v = \\frac{E}{B_1}, \\qquad R = \\frac{m v}{q B_2}, \\qquad \\Delta d = 2(R_2 - R_1)'
      ],
      guide: __t('exp.ms.guide'),
      iconSvg: '<line x1="3" y1="12" x2="10" y2="12" stroke="#94a3b8" stroke-width="1.8"/><path d="M10 12A5 5 0 0 1 20 12" stroke="#38bdf8" stroke-width="1.8" fill="none"/><path d="M10 12A3.2 3.2 0 0 1 16.4 12" stroke="#f59e0b" stroke-width="1.8" fill="none"/>',
      create(api) {
        let B2 = 0.8, m1 = 12, m2 = 14, prog = 0;
        api.addSlider({ label: 'B₂', min: 0.4, max: 1.6, step: 0.1, value: B2, unit: 'T', decimals: 1, onChange: v => { B2 = v; prog = 0; } });
        api.addSlider({ label: 'm₁', min: 6, max: 20, step: 1, value: m1, unit: 'u', decimals: 0, onChange: v => { m1 = v; prog = 0; } });
        api.addSlider({ label: 'm₂', min: 6, max: 24, step: 1, value: m2, unit: 'u', decimals: 0, onChange: v => { m2 = v; prog = 0; } });
        api.addReadout('d', 'Δd', '0 cm');
        return {
          reset() { prog = 0; },
          update(dt) {
            prog = (prog + dt * 0.45) % 1.15;
            const r1 = (m1 * 0.015) / B2, r2 = (m2 * 0.015) / B2;
            api.setReadout('d', fmt(2 * Math.abs(r2 - r1) * 100, 1) + ' cm');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const sx = 90, sy = H * 0.56, maxR = (W - 150) * 0.46;
            const sc = maxR / (24 * 0.015 / 0.4) * 0.8;
            // Chamber B2 markers
            for (let gx = sx + 20; gx < W - 30; gx += 58) {
              for (let gy = 56; gy < sy; gy += 58) {
                DrawKit.icon(ctx, 'crossInCircle', gx, gy, 11, col.light ? 'rgba(2,132,199,0.22)' : 'rgba(56,189,248,0.22)');
              }
            }
            // Detector plate
            ctx.strokeStyle = col.axis; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(40, sy); ctx.lineTo(W - 40, sy); ctx.stroke();

            const drawArc = (mass, color) => {
              const r = Math.min(maxR, (mass * 0.015 / B2) * sc);
              const angEnd = Math.PI * clamp(prog, 0, 1);
              ctx.strokeStyle = color; ctx.lineWidth = 2.8;
              ctx.beginPath();
              ctx.arc(sx + r, sy, r, Math.PI, Math.PI + angEnd, false);
              ctx.stroke();
              const ix = sx + r + Math.cos(Math.PI + angEnd) * r;
              const iy = sy + Math.sin(Math.PI + angEnd) * r;
              ctx.fillStyle = color;
              ctx.beginPath(); ctx.arc(ix, iy, 6, 0, Math.PI * 2); ctx.fill();
            };
            drawArc(m1, col.cyan);
            drawArc(m2, col.amber);
          }
        };
      }
    },

    // 16. Từ trường hai dòng điện song song (Two Parallel Wires)
    {
      id: 'biot_savart_wire',
      experimental: true,
      grade: '12',
      topicKey: 'magnet',
      topic: __t('exp.bs.topic'),
      title: __t('exp.bs.title'),
      hint: __t('exp.bs.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'B = \\frac{\\mu_0 I}{2\\pi r}, \\qquad \\frac{F}{L} = \\frac{\\mu_0 I_1 I_2}{2\\pi d}'
      ],
      guide: __t('exp.bs.guide'),
      iconSvg: '<circle cx="8" cy="12" r="3" stroke="#38bdf8" stroke-width="1.8" fill="none"/><circle cx="16" cy="12" r="3" stroke="#f59e0b" stroke-width="1.8" fill="none"/>',
      create(api) {
        let I1 = 5, I2 = 5, dCm = 12;
        api.addSlider({ label: 'I₁', min: -10, max: 10, step: 1, value: I1, unit: 'A', decimals: 0, onChange: v => { I1 = v; } });
        api.addSlider({ label: 'I₂', min: -10, max: 10, step: 1, value: I2, unit: 'A', decimals: 0, onChange: v => { I2 = v; } });
        api.addSlider({ label: 'd', min: 5, max: 25, step: 1, value: dCm, unit: 'cm', decimals: 0, onChange: v => { dCm = v; } });
        api.addReadout('F', 'F / L', '0 μN/m');
        api.addReadout('dir', __t('exp.bs.force'), __t('exp.bs.attract'));
        return {
          reset() { I1 = 5; I2 = 5; dCm = 12; },
          update() {
            const F = (2e-7 * Math.abs(I1 * I2)) / (dCm * 0.01) * 1e6;
            api.setReadout('F', fmt(F, 1) + ' μN/m');
            api.setReadout('dir', I1 * I2 > 0 ? __t('exp.bs.attract') : I1 * I2 < 0 ? __t('exp.bs.repel') : '0');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cy = H * 0.5, gap = dCm * 12;
            const x1 = W * 0.5 - gap / 2, x2 = W * 0.5 + gap / 2;

            // Field circles around wires
            const drawRings = (cx, Ival, color) => {
              if (Ival === 0) return;
              ctx.strokeStyle = color; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.38;
              for (const r of [28, 52, 78, 108]) {
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
              }
              ctx.globalAlpha = 1;
            };
            drawRings(x1, I1, col.cyan);
            drawRings(x2, I2, col.amber);

            // Force arrows
            const attract = I1 * I2 > 0;
            if (I1 * I2 !== 0) {
              const len = clamp(Math.abs(I1 * I2) * 0.8 + 18, 20, 62);
              DrawKit.arrow(ctx, x1, cy, x1 + (attract ? len : -len), cy, { color: col.coral, lineWidth: 2.8, headSize: 9 });
              DrawKit.arrow(ctx, x2, cy, x2 + (attract ? -len : len), cy, { color: col.coral, lineWidth: 2.8, headSize: 9 });
            }

            // Wire cross sections
            const drawWire = (cx, Ival, lbl, sub) => {
              ctx.fillStyle = col.panel; ctx.strokeStyle = col.axis; ctx.lineWidth = 2.4;
              ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              if (Ival !== 0) DrawKit.icon(ctx, Ival > 0 ? 'dotInCircle' : 'crossInCircle', cx, cy, 16, Ival > 0 ? col.cyan : col.amber);
              DrawKit.subText(ctx, [lbl, { sub }], cx, cy + 32, { color: col.text, size: 12, align: 'center' });
            };
            drawWire(x1, I1, 'I', '1');
            drawWire(x2, I2, 'I', '2');
          }
        };
      }
    },

    // 17. Giao thoa màng mỏng (Thin-Film Interference)
    {
      id: 'thin_film_interference',
      experimental: true,
      grade: 'DH',
      topicKey: 'optics',
      topic: __t('exp.tf.topic'),
      title: __t('exp.tf.title'),
      hint: __t('exp.tf.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\Delta = 2 n d \\cos\\theta_t + \\frac{\\lambda}{2}, \\qquad 2 n d \\cos\\theta_t = \\left(m + \\tfrac{1}{2}\\right)\\lambda'
      ],
      guide: __t('exp.tf.guide'),
      iconSvg: '<rect x="3" y="11" width="18" height="4" fill="#38bdf8" fill-opacity="0.35" stroke="#38bdf8" stroke-width="1.2"/><path d="M5 4l6 7 6-7" stroke="#f59e0b" stroke-width="1.6" fill="none"/>',
      create(api) {
        let dNm = 260, n = 1.38, thDeg = 18;
        api.addSlider({ label: __t('exp.tf.d'), min: 80, max: 600, step: 10, value: dNm, unit: 'nm', decimals: 0, onChange: v => { dNm = v; } });
        api.addSlider({ label: __t('exp.tf.n'), min: 1.2, max: 1.8, step: 0.02, value: n, unit: '', decimals: 2, onChange: v => { n = v; } });
        api.addSlider({ label: __t('exp.tf.th'), min: 0, max: 60, step: 2, value: thDeg, unit: '°', decimals: 0, onChange: v => { thDeg = v; } });
        api.addReadout('opd', '2nd cosθₜ', '0 nm');
        api.addReadout('dom', 'λ', '0 nm');
        return {
          reset() { dNm = 260; n = 1.38; thDeg = 18; },
          update() {
            const sinT = Math.sin(deg2rad(thDeg)) / n;
            const cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
            const opd = 2 * n * dNm * cosT;
            const lPeak = opd / 0.5;
            api.setReadout('opd', fmt(opd, 0) + ' nm');
            api.setReadout('dom', fmt(lPeak > 750 ? opd / 1.5 : lPeak, 0) + ' nm');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const sinT = Math.sin(deg2rad(thDeg)) / n;
            const cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
            const opd = 2 * n * dNm * cosT;
            const yTop = H * 0.44, filmH = clamp(dNm * 0.22, 34, 118);

            // Film layer
            const Rint = clamp(Math.round(127 + 127 * Math.cos(2 * Math.PI * opd / 640 + Math.PI)), 20, 245);
            const Gint = clamp(Math.round(127 + 127 * Math.cos(2 * Math.PI * opd / 530 + Math.PI)), 20, 245);
            const Bint = clamp(Math.round(127 + 127 * Math.cos(2 * Math.PI * opd / 460 + Math.PI)), 20, 245);
            ctx.fillStyle = `rgba(${Rint},${Gint},${Bint},0.35)`;
            ctx.fillRect(40, yTop, W - 80, filmH);
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(40, yTop); ctx.lineTo(W - 40, yTop);
            ctx.moveTo(40, yTop + filmH); ctx.lineTo(W - 40, yTop + filmH); ctx.stroke();

            // Ray geometry
            const ix = W * 0.38, dx = Math.tan(deg2rad(thDeg)) * 120;
            const rx = Math.tan(Math.asin(sinT)) * filmH;
            DrawKit.arrow(ctx, ix - dx, yTop - 120, ix, yTop, { color: col.amber, lineWidth: 2.6, headSize: 8 });
            DrawKit.arrow(ctx, ix, yTop, ix + dx, yTop - 120, { color: `rgb(${Rint},${Gint},${Bint})`, lineWidth: 2.8, headSize: 8 });
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(ix, yTop); ctx.lineTo(ix + rx, yTop + filmH); ctx.lineTo(ix + 2 * rx, yTop); ctx.stroke();
            DrawKit.arrow(ctx, ix + 2 * rx, yTop, ix + 2 * rx + dx, yTop - 120, { color: `rgb(${Rint},${Gint},${Bint})`, lineWidth: 2.8, headSize: 8 });

            // Color swatch
            ctx.fillStyle = `rgb(${Rint},${Gint},${Bint})`;
            ctx.strokeStyle = col.border; ctx.lineWidth = 2;
            DrawKit.roundRect(ctx, W - 110, 42, 68, 44, 8); ctx.fill(); ctx.stroke();
          }
        };
      }
    },

    // 19. Hiệu ứng đường hầm lượng tử (Quantum Tunneling)
    {
      id: 'quantum_tunneling',
      experimental: true,
      grade: 'DH',
      topicKey: 'modern',
      topic: __t('exp.qt.topic'),
      title: __t('exp.qt.title'),
      hint: __t('exp.qt.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'T \\approx e^{-2\\kappa a}, \\qquad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}'
      ],
      guide: __t('exp.qt.guide'),
      iconSvg: '<rect x="10" y="6" width="4" height="12" fill="#94a3b8" fill-opacity="0.45"/><path d="M2 12Q5 6 8 12T10 12Q12 13 14 14Q17 11 22 14" stroke="#a78bfa" stroke-width="1.8" fill="none"/>',
      create(api) {
        let E = 4.0, V0 = 6.0, a = 1.2, t = 0;
        api.addSlider({ label: __t('exp.qt.E'), min: 1.0, max: 9.0, step: 0.2, value: E, unit: 'eV', decimals: 1, onChange: v => { E = v; } });
        api.addSlider({ label: __t('exp.qt.V0'), min: 3.0, max: 10.0, step: 0.2, value: V0, unit: 'eV', decimals: 1, onChange: v => { V0 = v; } });
        api.addSlider({ label: __t('exp.qt.a'), min: 0.3, max: 2.5, step: 0.1, value: a, unit: 'nm', decimals: 1, onChange: v => { a = v; } });
        api.addReadout('T', 'T', '0%');
        return {
          reset() { t = 0; },
          update(dt) {
            t += dt * 3.0;
            let T = 1;
            if (E < V0) {
              const kappa = Math.sqrt(V0 - E) * 1.4;
              T = Math.exp(-2 * kappa * a);
            }
            api.setReadout('T', fmt(T * 100, 1) + '%');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const midY = H * 0.56, bW = a * 76, bx = W * 0.5 - bW / 2;
            const bH = V0 * 18;
            ctx.fillStyle = col.light ? 'rgba(100,116,139,0.22)' : 'rgba(148,163,184,0.22)';
            ctx.fillRect(bx, midY - bH, bW, bH + 10);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
            ctx.strokeRect(bx, midY - bH, bW, bH + 10);

            const kappa = E < V0 ? Math.sqrt(V0 - E) * 1.4 : 0;
            const decay = E < V0 ? Math.exp(-kappa * a) : 1;
            ctx.strokeStyle = col.violet; ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let x = 24; x < W - 24; x += 2) {
              let amp = 52;
              let val;
              if (x < bx) {
                val = Math.sin((x - bx) * 0.08 - t) * amp;
              } else if (x <= bx + bW) {
                const frac = (x - bx) / bW;
                val = Math.sin(-t) * amp * Math.exp(-kappa * a * frac);
              } else {
                val = Math.sin((x - bx - bW) * 0.08 - t) * amp * decay;
              }
              const py = midY - val;
              if (x === 24) ctx.moveTo(x, py); else ctx.lineTo(x, py);
            }
            ctx.stroke();
          }
        };
      }
    },

    // 20. Tán xạ Compton (Compton Scattering)
    {
      id: 'compton_scattering',
      experimental: true,
      grade: 'DH',
      topicKey: 'modern',
      topic: __t('exp.cm.topic'),
      title: __t('exp.cm.title'),
      hint: __t('exp.cm.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\Delta\\lambda = \\lambda^{\\prime} - \\lambda_0 = \\frac{h}{m_e c}(1 - \\cos\\theta)'
      ],
      guide: __t('exp.cm.guide'),
      iconSvg: '<circle cx="12" cy="12" r="2.2" fill="#38bdf8"/><path d="M3 12h7" stroke="#f59e0b" stroke-width="1.8"/><path d="M14 10l6-5" stroke="#e11d48" stroke-width="1.6"/><path d="M14 14l5 5" stroke="#10b981" stroke-width="1.6"/>',
      create(api) {
        const lC = 2.426; // Compton wavelength in pm
        let l0 = 20, thetaDeg = 90, t = 0;
        api.addSlider({ label: __t('exp.cm.l0'), min: 5, max: 60, step: 1, value: l0, unit: 'pm', decimals: 0, onChange: v => { l0 = v; } });
        api.addSlider({ label: __t('exp.cm.theta'), min: 0, max: 180, step: 5, value: thetaDeg, unit: '°', decimals: 0, onChange: v => { thetaDeg = v; } });
        api.addReadout('dl', 'Δλ', '2.43 pm');
        api.addReadout('lp', 'λ′', '22.43 pm');
        return {
          reset() { t = 0; },
          update(dt) {
            t += dt * 6;
            const dl = lC * (1 - Math.cos(deg2rad(thetaDeg)));
            api.setReadout('dl', fmt(dl, 2) + ' pm');
            api.setReadout('lp', fmt(l0 + dl, 2) + ' pm');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.45, cy = H * 0.5;
            const th = deg2rad(thetaDeg);
            const dl = lC * (1 - Math.cos(th));

            // Incoming photon wave
            ctx.strokeStyle = col.amber; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let x = 40; x < cx - 12; x += 2) {
              const py = cy + Math.sin(x * 0.18 - t) * 14;
              if (x === 40) ctx.moveTo(x, py); else ctx.lineTo(x, py);
            }
            ctx.stroke();

            // Scattered photon wave (longer wavelength)
            const len = Math.min(200, W * 0.32);
            const scaleFreq = 0.18 * (l0 / (l0 + dl * 3));
            ctx.strokeStyle = col.coral; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let s = 12; s <= len; s += 2) {
              const px = cx + Math.cos(-th) * s - Math.sin(-th) * Math.sin(s * scaleFreq - t) * 14;
              const py = cy + Math.sin(-th) * s + Math.cos(-th) * Math.sin(s * scaleFreq - t) * 14;
              if (s === 12) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Recoil electron arrow
            if (thetaDeg > 0) {
              const eAng = Math.atan2(Math.sin(th), (l0 + dl) / l0 - Math.cos(th));
              DrawKit.arrow(ctx, cx, cy, cx + Math.cos(eAng) * 110, cy + Math.sin(eAng) * 110, { color: col.accent, lineWidth: 2.6, headSize: 9 });
              DrawKit.subText(ctx, ['e', { sup: '−' }], cx + Math.cos(eAng) * 126, cy + Math.sin(eAng) * 126, { color: col.accent, size: 12.5 });
            }

            // Target electron
            ctx.fillStyle = col.cyan;
            ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
          }
        };
      }
    },

    // ==================================================================
    // 20 NEW STAGING SIMULATIONS (0.x) — BATCH A (1–10)
    // ==================================================================

    // 1. Con lắc hình nón (Conical Pendulum)
    {
      id: 'centrifuge_cone',
      experimental: true,
      grade: '10',
      topicKey: 'mechanics',
      topic: __t('exp.cc.topic'),
      title: __t('exp.cc.title'),
      hint: __t('exp.cc.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'T\\sin\\theta = m\\omega^2 L\\sin\\theta, \\qquad T = 2\\pi\\sqrt{\\frac{L\\cos\\theta}{g}}'
      ],
      guide: __t('exp.cc.guide'),
      iconSvg: '<circle cx="12" cy="4" r="1.6" fill="#94a3b8"/><line x1="12" y1="4" x2="17" y2="16" stroke="#38bdf8" stroke-width="1.7"/><ellipse cx="12" cy="16" rx="5.5" ry="2.2" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="2 2" fill="none"/><circle cx="17" cy="16" r="2.2" fill="#10b981"/>',
      create(api) {
        const g = 9.81, m = 1.0;
        let L = 1.4, deg = 35, phi = 0;
        api.addSlider({ label: __t('exp.cc.L'), min: 0.6, max: 2.4, step: 0.1, value: L, unit: 'm', decimals: 1, onChange: v => { L = v; } });
        api.addSlider({ label: __t('exp.cc.theta'), min: 15, max: 65, step: 2, value: deg, unit: '°', decimals: 0, onChange: v => { deg = v; } });
        api.addReadout('T', 'T', '0 s');
        api.addReadout('Td', 'T_d', '0 N');
        return {
          reset() { phi = 0; },
          update(dt) {
            const th = deg2rad(deg);
            const T = 2 * Math.PI * Math.sqrt((L * Math.cos(th)) / g);
            const w = (2 * Math.PI) / T;
            phi += w * dt;
            api.setReadout('T', fmt(T, 2) + ' s');
            api.setReadout('Td', fmt((m * g) / Math.cos(th), 2) + ' N');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const ox = W * 0.5, oy = 56, sc = Math.min(W, H) * 0.25;
            const th = deg2rad(deg);
            const r = L * Math.sin(th) * sc, h = L * Math.cos(th) * sc;
            const bx = ox + Math.cos(phi) * r;
            const by = oy + h + Math.sin(phi) * r * 0.28;

            // Vertical axis & ellipse path
            ctx.setLineDash([4, 4]); ctx.strokeStyle = col.muted; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + h); ctx.stroke();
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(ox, oy + h, r, r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);

            // String
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();

            // Bob & forces
            DrawKit.arrow(ctx, bx, by, bx, by + 46, { color: col.coral, lineWidth: 2.2, headSize: 7 });
            DrawKit.arrow(ctx, bx, by, bx + (ox - bx) * 0.45, by + (oy - by) * 0.45, { color: col.accent, lineWidth: 2.2, headSize: 7 });
            ctx.fillStyle = col.cyan;
            ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.fillStyle = col.text;
            ctx.beginPath(); ctx.arc(ox, oy, 4.5, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // 2. Đường đoản thời Brachistochrone
    {
      id: 'brachistochrone',
      experimental: true,
      grade: 'DH',
      topicKey: 'mechanics',
      topic: __t('exp.bc.topic'),
      title: __t('exp.bc.title'),
      hint: __t('exp.bc.hint'),
      freeTime: true,
      tlMax: 15,
      latex: [
        'x(\\theta) = R(\\theta - \\sin\\theta), \\qquad y(\\theta) = R(1 - \\cos\\theta), \\qquad T_{\\text{cyc}} = \\theta\\sqrt{\\frac{R}{g}}'
      ],
      guide: __t('exp.bc.guide'),
      iconSvg: '<path d="M4 5L20 18" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="2 2"/><path d="M4 5Q8 18 20 18" stroke="#10b981" stroke-width="2" fill="none"/><circle cx="11" cy="14" r="2.2" fill="#f59e0b"/>',
      create(api) {
        let g = 9.81;
        let X = 7.0;
        let Y = 2.6;
        let showVectors = true;
        let showFrame = true;
        let t = 0;

        // Track precomputed arc tables: array of { x, y, s, t, v, ang }
        let tracks = null;
        let thB = Math.PI;
        let Rcyc = 1;
        let yMaxWorld = Y;

        function solveCycloidThetaB(xVal, yVal) {
          const target = xVal / Math.max(0.1, yVal);
          let lo = 0.08, hi = Math.PI * 2 - 0.08;
          for (let i = 0; i < 64; i++) {
            const mid = 0.5 * (lo + hi);
            const ratio = (mid - Math.sin(mid)) / Math.max(1e-9, 1 - Math.cos(mid));
            if (ratio < target) lo = mid; else hi = mid;
          }
          return 0.5 * (lo + hi);
        }

        function buildTrackFromPts(pts, color, rgb, key) {
          const samples = [];
          let s = 0, time = 0;
          samples.push({ x: pts[0].x, y: pts[0].y, s: 0, t: 0, v: 0, ang: 0 });
          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1], p1 = pts[i];
            const dx = p1.x - p0.x, dy = p1.y - p0.y;
            const ds = Math.hypot(dx, dy);
            const v0 = Math.sqrt(Math.max(0, 2 * g * Math.max(0, p0.y)));
            const v1 = Math.sqrt(Math.max(0, 2 * g * Math.max(0, p1.y)));
            // Exact constant-acceleration segment dt = 2*ds/(v0+v1)
            const dt = ds > 0 ? (2 * ds) / Math.max(1e-5, v0 + v1) : 0;
            s += ds;
            time += dt;
            const ang = Math.atan2(dy, dx);
            samples.push({ x: p1.x, y: p1.y, s, t: time, v: v1, ang });
          }
          return { key, color, rgb, samples, totalT: time, totalS: s };
        }

        function rebuildTracks() {
          const N = 220;
          // 1. Exact Cycloid (Brachistochrone)
          thB = solveCycloidThetaB(X, Y);
          Rcyc = Y / (1 - Math.cos(thB));
          const cycPts = [];
          yMaxWorld = Y;
          for (let i = 0; i <= N; i++) {
            const th = (i / N) * thB;
            const px = Rcyc * (th - Math.sin(th));
            const py = Rcyc * (1 - Math.cos(th));
            if (py > yMaxWorld) yMaxWorld = py;
            cycPts.push({ x: px, y: py });
          }
          const tCycAnalytic = thB * Math.sqrt(Rcyc / g);

          // 2. True circular arc through A(0,0) and B(X,Y), horizontal tangent at B
          const yc = (Y * Y - X * X) / (2 * Y);
          const Ra = Math.abs(Y - yc);
          const aStart = Math.atan2(0 - yc, 0 - X);
          const aEnd = Math.atan2(Y - yc, X - X); // +pi/2
          const arcPts = [];
          for (let i = 0; i <= N; i++) {
            const a = aStart + (aEnd - aStart) * (i / N);
            const px = X + Ra * Math.cos(a);
            const py = yc + Ra * Math.sin(a);
            if (py > yMaxWorld) yMaxWorld = py;
            arcPts.push({ x: px, y: py });
          }

          // 3. Straight line A(0,0) -> B(X,Y)
          const linPts = [];
          for (let i = 0; i <= N; i++) {
            const u = i / N;
            linPts.push({ x: X * u, y: Y * u });
          }

          const cyc = buildTrackFromPts(cycPts, '#10b981', [16, 185, 129], 'cyc');
          const cycNumT = cyc.samples[cyc.samples.length - 1].t;
          if (cycNumT > 0) {
            const kScale = tCycAnalytic / cycNumT;
            for (const sPt of cyc.samples) sPt.t *= kScale;
          }
          cyc.totalT = tCycAnalytic;
          const arc = buildTrackFromPts(arcPts, '#f59e0b', [245, 158, 11], 'arc');
          const lin = buildTrackFromPts(linPts, '#64748b', [100, 116, 139], 'lin');

          tracks = [cyc, arc, lin];
          api.setReadout('cyc', fmt(cyc.totalT, 2) + ' s');
          api.setReadout('arc', fmt(arc.totalT, 2) + ' s');
          api.setReadout('lin', fmt(lin.totalT, 2) + ' s');
        }

        function sampleAtTime(tr, time) {
          const arr = tr.samples;
          if (time <= 0) return { ...arr[0], done: false, idx: 0 };
          const maxT = arr[arr.length - 1].t;
          if (time >= maxT) return { ...arr[arr.length - 1], done: true, idx: arr.length - 1 };
          let lo = 0, hi = arr.length - 1;
          while (lo < hi - 1) {
            const mid = (lo + hi) >> 1;
            if (arr[mid].t <= time) lo = mid; else hi = mid;
          }
          const a = arr[lo], b = arr[hi];
          const frac = (time - a.t) / Math.max(1e-9, b.t - a.t);
          return {
            x: lerp(a.x, b.x, frac),
            y: lerp(a.y, b.y, frac),
            v: lerp(a.v, b.v, frac),
            ang: a.ang + (b.ang - a.ang) * frac,
            done: false,
            idx: lo
          };
        }

        api.addSlider({ label: 'g', min: 1.6, max: 20, step: 0.2, value: g, unit: 'm/s²', decimals: 1, onChange: v => { g = v; rebuildTracks(); t = 0; } });
        api.addSlider({ label: 'Δy', min: 1.2, max: 4.5, step: 0.1, value: Y, unit: 'm', decimals: 1, onChange: v => { Y = v; rebuildTracks(); t = 0; } });
        api.addToggle({ label: 'Vectors (v)', checked: showVectors, onChange: v => { showVectors = v; } });
        api.addToggle({ label: 'Supports', checked: showFrame, onChange: v => { showFrame = v; } });
        api.addButtons([{ label: 'Reset', primary: true, onClick: () => { t = 0; } }]);
        api.addReadout('cyc', __t('exp.bc.cycloid'), '0.00 s', 'var(--emerald)');
        api.addReadout('arc', __t('exp.bc.arc'), '0.00 s', 'var(--amber)');
        api.addReadout('lin', __t('exp.bc.line'), '0.00 s', '#64748b');

        rebuildTracks();

        return {
          reset() { t = 0; },
          update(dt) {
            const maxEnd = tracks[2].totalT + 1.35;
            t += Math.min(dt, 0.04);
            if (t > maxEnd) t = 0;
          },
          draw(ctx, W, H) {
            const col = C();
            const isLight = !!col.light;

            // Soft lab background gradient
            const bg = ctx.createLinearGradient(0, 0, 0, H);
            if (isLight) {
              bg.addColorStop(0, '#f8fafc');
              bg.addColorStop(1, '#e7eef5');
            } else {
              bg.addColorStop(0, '#0f172a');
              bg.addColorStop(1, '#09101d');
            }
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);
            drawGrid(ctx, 0, 0, W, H, 40);

            // Compute coordinate transform keeping aspect ratio accurate
            const padL = 96, padR = 76, padT = 66, padB = 64;
            const availW = Math.max(120, W - padL - padR);
            const availH = Math.max(120, H - padT - padB);
            const sc = Math.min(availW / X, availH / Math.max(Y * 1.15, yMaxWorld * 1.06));
            const drawW = X * sc;
            const ox = (W - drawW) * 0.5;
            const oy = padT + (availH - yMaxWorld * sc) * 0.38;
            const toX = wx => ox + wx * sc;
            const toY = wy => oy + wy * sc;

            const floorY = Math.min(H - 28, toY(yMaxWorld) + 26);

            // Horizontal level reference lines (y = 0 and y = Y)
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = isLight ? 'rgba(51,65,85,0.22)' : 'rgba(148,163,184,0.22)';
            ctx.beginPath(); ctx.moveTo(toX(0) - 24, toY(0)); ctx.lineTo(toX(X) + 24, toY(0)); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(toX(0) - 24, toY(Y)); ctx.lineTo(toX(X) + 24, toY(Y)); ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // Support floor plate
            ctx.save();
            const plateGrad = ctx.createLinearGradient(0, floorY, 0, floorY + 12);
            plateGrad.addColorStop(0, isLight ? '#cbd5e1' : '#334155');
            plateGrad.addColorStop(1, isLight ? '#94a3b8' : '#1e293b');
            ctx.fillStyle = plateGrad;
            DrawKit.roundRect(ctx, ox - 34, floorY, drawW + 68, 10, 4);
            ctx.fill();
            ctx.restore();

            // Architectural vertical gantry struts
            if (showFrame) {
              ctx.save();
              // Left tower A & right tower B
              const drawTower = (tx, topY) => {
                ctx.fillStyle = isLight ? '#94a3b8' : '#475569';
                ctx.fillRect(tx - 4, topY, 8, Math.max(0, floorY - topY));
                ctx.fillStyle = isLight ? '#cbd5e1' : '#64748b';
                ctx.fillRect(tx - 2.5, topY, 2.5, Math.max(0, floorY - topY));
              };
              drawTower(toX(0), toY(0));
              drawTower(toX(X), toY(Y));

              // Subtle support ribs under cycloid
              ctx.strokeStyle = isLight ? 'rgba(16,185,129,0.20)' : 'rgba(52,211,153,0.18)';
              ctx.lineWidth = 1.4;
              const cycArr = tracks[0].samples;
              for (let i = 20; i < cycArr.length - 10; i += 22) {
                const px = toX(cycArr[i].x), py = toY(cycArr[i].y);
                ctx.beginPath(); ctx.moveTo(px, py + 2); ctx.lineTo(px, floorY); ctx.stroke();
              }

              // Vertical drop dimension line Δy on the left of tower A (never clips)
              const dimX = toX(0) - 22;
              ctx.strokeStyle = isLight ? 'rgba(71,85,105,0.45)' : 'rgba(148,163,184,0.45)';
              ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(dimX, toY(0)); ctx.lineTo(dimX, toY(Y)); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(dimX - 4, toY(0)); ctx.lineTo(dimX + 4, toY(0)); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(dimX - 4, toY(Y)); ctx.lineTo(dimX + 4, toY(Y)); ctx.stroke();
              ctx.fillStyle = isLight ? '#334155' : '#cbd5e1';
              ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.textAlign = 'right';
              ctx.textBaseline = 'middle';
              ctx.fillText(`Δy=${fmt(Y, 1)}m`, dimX - 7, (toY(0) + toY(Y)) * 0.5);
              ctx.restore();
            }

            // Finish gate flag at B
            const bx = toX(X), by = toY(Y);
            ctx.save();
            ctx.strokeStyle = isLight ? '#0f172a' : '#e2e8f0';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(bx + 12, by - 34); ctx.lineTo(bx + 12, by + 4); ctx.stroke();
            const fw = 22, fh = 14, fx = bx + 12, fy = by - 34;
            for (let r = 0; r < 2; r++) {
              for (let c = 0; c < 3; c++) {
                ctx.fillStyle = (r + c) % 2 === 0 ? (isLight ? '#0f172a' : '#f8fafc') : (isLight ? '#f8fafc' : '#1e293b');
                ctx.fillRect(fx + c * (fw / 3), fy + r * (fh / 2), fw / 3, fh / 2);
              }
            }
            ctx.strokeStyle = isLight ? '#475569' : '#94a3b8';
            ctx.lineWidth = 1;
            ctx.strokeRect(fx, fy, fw, fh);
            ctx.restore();

            // Unified track palette for rails, trails, balls, vectors & legend
            const palette = [
              { hex: isLight ? '#059669' : '#34d399', rgb: isLight ? [5, 150, 105] : [52, 211, 153] },
              { hex: isLight ? '#d97706' : '#fbbf24', rgb: isLight ? [217, 119, 6] : [251, 191, 36] },
              { hex: isLight ? '#64748b' : '#94a3b8', rgb: isLight ? [100, 116, 139] : [148, 163, 184] }
            ];

            // Draw the 3 tracks (order: Straight Line back, Arc middle, Cycloid front)
            const order = [2, 1, 0];
            for (const ti of order) {
              const tr = tracks[ti];
              const arr = tr.samples;
              const color = palette[ti].hex;
              const [r, gC, b] = palette[ti].rgb;

              ctx.save();
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';

              // Soft drop shadow
              ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.38)';
              ctx.lineWidth = ti === 0 ? 9 : 7.5;
              ctx.beginPath();
              for (let i = 0; i < arr.length; i++) {
                const sx = toX(arr[i].x), sy = toY(arr[i].y) + 3.5;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
              }
              ctx.stroke();

              // Main metallic rail body
              ctx.strokeStyle = color;
              ctx.lineWidth = ti === 0 ? 6.2 : 5;
              ctx.beginPath();
              for (let i = 0; i < arr.length; i++) {
                const sx = toX(arr[i].x), sy = toY(arr[i].y);
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
              }
              ctx.stroke();

              // Crisp top specular highlight line
              ctx.strokeStyle = `rgba(255,255,255,${isLight ? 0.62 : 0.36})`;
              ctx.lineWidth = ti === 0 ? 1.8 : 1.3;
              ctx.beginPath();
              for (let i = 0; i < arr.length; i++) {
                const sx = toX(arr[i].x), sy = toY(arr[i].y) - 1.2;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
              }
              ctx.stroke();

              // Active progress glow trail behind each ball
              const st = sampleAtTime(tr, t);
              if (st.idx > 1) {
                ctx.strokeStyle = `rgba(${r},${gC},${b},${isLight ? 0.28 : 0.38})`;
                ctx.lineWidth = ti === 0 ? 11 : 8.5;
                ctx.beginPath();
                for (let i = 0; i <= st.idx; i++) {
                  const sx = toX(arr[i].x), sy = toY(arr[i].y);
                  if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
                }
                ctx.stroke();
              }
              ctx.restore();
            }

            // Draw the 3 rolling glossy spheres + live velocity arrows
            for (const ti of order) {
              const tr = tracks[ti];
              const st = sampleAtTime(tr, t);
              const px = toX(st.x), py = toY(st.y);
              const [r, gC, b] = palette[ti].rgb;
              const rad = ti === 0 ? 10.5 : 9.2;

              // Velocity vector arrow
              if (showVectors && !st.done && st.v > 0.35 && typeof DrawKit !== 'undefined' && DrawKit.arrow) {
                const vLen = clamp(st.v * 6.5, 10, 62);
                const vxEnd = px + Math.cos(st.ang) * vLen;
                const vyEnd = py + Math.sin(st.ang) * vLen;
                DrawKit.arrow(ctx, px, py, vxEnd, vyEnd, palette[ti].hex, 2.2, 7.5);
              }

              // Soft ball shadow on rail
              ctx.fillStyle = isLight ? 'rgba(15,23,42,0.22)' : 'rgba(0,0,0,0.48)';
              ctx.beginPath();
              ctx.ellipse(px + 1.5, py + 4, rad, rad * 0.72, 0, 0, Math.PI * 2);
              ctx.fill();

              // Outer winning glow when cycloid finishes
              if (ti === 0 && st.done) {
                const glow = ctx.createRadialGradient(px, py, rad * 0.5, px, py, rad * 2.2);
                glow.addColorStop(0, 'rgba(16,185,129,0.52)');
                glow.addColorStop(1, 'rgba(16,185,129,0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(px, py, rad * 2.2, 0, Math.PI * 2);
                ctx.fill();
              }

              // 3D glossy sphere
              const ballGrad = ctx.createRadialGradient(px - rad * 0.34, py - rad * 0.36, 1.5, px, py, rad);
              ballGrad.addColorStop(0, '#ffffff');
              ballGrad.addColorStop(0.32, `rgba(${Math.min(255, r + 55)},${Math.min(255, gC + 55)},${Math.min(255, b + 55)},1)`);
              ballGrad.addColorStop(0.75, `rgb(${r},${gC},${b})`);
              ballGrad.addColorStop(1, `rgb(${Math.round(r * 0.5)},${Math.round(gC * 0.5)},${Math.round(b * 0.5)})`);
              ctx.fillStyle = ballGrad;
              ctx.beginPath();
              ctx.arc(px, py, rad, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(226,232,240,0.65)';
              ctx.lineWidth = 1.4;
              ctx.stroke();
            }

            // Crisp A and B station markers
            DrawKit.subText(ctx, ['A'], toX(0) - 18, toY(0) - 8, { color: col.text, size: 13, align: 'right' });
            DrawKit.subText(ctx, ['B'], toX(X) + 18, toY(Y) + 14, { color: col.text, size: 13, align: 'left' });

            // Compact live timing leaderboard card (top-right) with progress bars
            const cardW = 224, cardH = 104;
            const cx = Math.max(14, W - cardW - 18);
            const cy = 16;
            ctx.save();
            ctx.fillStyle = isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)';
            ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.12)' : 'rgba(148,163,184,0.22)';
            ctx.lineWidth = 1.2;
            DrawKit.roundRect(ctx, cx, cy, cardW, cardH, 10);
            ctx.fill();
            ctx.stroke();

            const rows = [
              { lbl: __t('exp.bc.cycloid'), val: Math.min(t, tracks[0].totalT), total: tracks[0].totalT, c: isLight ? '#059669' : '#34d399', win: t >= tracks[0].totalT, done: t >= tracks[0].totalT },
              { lbl: __t('exp.bc.arc'), val: Math.min(t, tracks[1].totalT), total: tracks[1].totalT, c: isLight ? '#d97706' : '#fbbf24', win: false, done: t >= tracks[1].totalT },
              { lbl: __t('exp.bc.line'), val: Math.min(t, tracks[2].totalT), total: tracks[2].totalT, c: isLight ? '#64748b' : '#94a3b8', win: false, done: t >= tracks[2].totalT }
            ];
            ctx.textBaseline = 'middle';
            rows.forEach((rw, idx) => {
              const ry = cy + 20 + idx * 30;
              const pct = clamp(rw.val / Math.max(0.01, rw.total), 0, 1);

              ctx.fillStyle = rw.c;
              ctx.beginPath();
              ctx.arc(cx + 14, ry, 4.5, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = isLight ? '#1e293b' : '#e2e8f0';
              ctx.font = rw.win ? '700 11.5px "Be Vietnam Pro", system-ui, sans-serif' : '500 11px "Be Vietnam Pro", system-ui, sans-serif';
              ctx.textAlign = 'left';
              const shortLbl = String(rw.lbl).length > 15 ? String(rw.lbl).slice(0, 14) + '…' : String(rw.lbl);
              ctx.fillText(shortLbl, cx + 24, ry);

              ctx.textAlign = 'right';
              ctx.fillStyle = rw.done ? rw.c : (isLight ? '#334155' : '#cbd5e1');
              ctx.font = '700 10.5px ui-monospace, SFMono-Regular, monospace';
              ctx.fillText(`${fmt(rw.val, 2)} / ${fmt(rw.total, 2)}s`, cx + cardW - 12, ry);

              // Progress track bar under row
              const bx0 = cx + 24, bw = cardW - 36, by0 = ry + 11;
              ctx.fillStyle = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.18)';
              DrawKit.roundRect(ctx, bx0, by0, bw, 3.5, 2);
              ctx.fill();
              ctx.fillStyle = rw.c;
              if (pct > 0.01) {
                DrawKit.roundRect(ctx, bx0, by0, Math.max(4, bw * pct), 3.5, 2);
                ctx.fill();
              }
            });
            ctx.restore();
          }
        };
      }
    },

    // 3. Con lắc vật lý (Physical Pendulum)
    {
      id: 'physical_pendulum',
      experimental: true,
      grade: 'DH',
      topicKey: 'mechanics',
      topic: __t('exp.pp.topic'),
      title: __t('exp.pp.title'),
      hint: __t('exp.pp.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'T = 2\\pi\\sqrt{\\frac{I_O}{mgd}} = 2\\pi\\sqrt{\\frac{L^2/12 + d^2}{gd}}, \\qquad d_{\\min} = \\frac{L}{\\sqrt{12}}'
      ],
      guide: __t('exp.pp.guide'),
      iconSvg: '<line x1="12" y1="3" x2="15" y2="20" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><circle cx="12.8" cy="7.5" r="1.8" fill="#f59e0b"/>',
      create(api) {
        const g = 9.81, L = 1.6;
        let d = 0.46, th = 0.38, w = 0;
        const periodAt = dd => 2 * Math.PI * Math.sqrt(((L * L) / 12 + dd * dd) / (g * Math.max(0.05, dd)));
        api.addSlider({ label: __t('exp.pp.d'), min: 0.1, max: 0.8, step: 0.02, value: d, unit: 'm', decimals: 2, onChange: v => { d = v; } });
        api.addReadout('T', 'T', fmt(periodAt(d), 2) + ' s');
        api.addReadout('dmin', 'd_min', fmt(L / Math.sqrt(12), 2) + ' m');
        return {
          reset() { th = 0.38; w = 0; },
          update(dt) {
            const I = (L * L) / 12 + d * d;
            const sub = 6, h = Math.min(dt, 0.03) / sub;
            for (let i = 0; i < sub; i++) {
              w += (-(g * d) / I) * Math.sin(th) * h;
              th += w * h;
            }
            api.setReadout('T', fmt(periodAt(d), 2) + ' s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const px = W * 0.28, py = H * 0.38, sc = 190;
            const topOff = -(L / 2 - d) * sc, botOff = (L / 2 + d) * sc;
            ctx.save(); ctx.translate(px, py); ctx.rotate(th);
            ctx.fillStyle = col.cyan;
            DrawKit.roundRect(ctx, -9, topOff, 18, L * sc, 5); ctx.fill();
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(0, d * sc, 5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            ctx.fillStyle = col.text;
            ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();

            // T(d) graph right
            const gx = W * 0.5, gy = 60, gw = W * 0.44, gh = H - 120;
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 1.5;
            DrawKit.roundRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let i = 0; i <= 80; i++) {
              const dd = 0.08 + (i / 80) * 0.72;
              const T = periodAt(dd);
              const x = gx + 16 + (i / 80) * (gw - 32);
              const y = gy + gh - 20 - clamp((T - 1.5) / 2.5, 0, 1) * (gh - 40);
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
            const curX = gx + 16 + ((d - 0.08) / 0.72) * (gw - 32);
            const curY = gy + gh - 20 - clamp((periodAt(d) - 1.5) / 2.5, 0, 1) * (gh - 40);
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(curX, curY, 6, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // 4. Phương trình tên lửa Tsiolkovsky
    {
      id: 'rocket_tsiolkovsky',
      experimental: true,
      grade: 'DH',
      topicKey: 'mechanics',
      topic: __t('exp.rt.topic'),
      title: __t('exp.rt.title'),
      hint: __t('exp.rt.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\Delta v = v_e \\ln\\!\\left(\\frac{m_0}{m_f}\\right)'
      ],
      guide: __t('exp.rt.guide'),
      iconSvg: '<path d="M12 3L16 11L12 15L8 11Z" fill="#38bdf8"/><path d="M10 15L12 21L14 15" fill="#f59e0b"/>',
      create(api) {
        let ve = 3.2, ratio = 6.0, prog = 0;
        api.addSlider({ label: __t('exp.rt.ve'), min: 1.5, max: 5.0, step: 0.1, value: ve, unit: 'km/s', decimals: 1, onChange: v => { ve = v; } });
        api.addSlider({ label: __t('exp.rt.ratio'), min: 1.5, max: 20, step: 0.5, value: ratio, unit: '', decimals: 1, onChange: v => { ratio = v; } });
        api.addReadout('dv', 'Δv', fmt(ve * Math.log(ratio), 2) + ' km/s');
        return {
          reset() { prog = 0; },
          update(dt) {
            prog = (prog + dt * 0.25) % 1;
            api.setReadout('dv', fmt(ve * Math.log(ratio), 2) + ' km/s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const rx = W * 0.24, ry = lerp(H - 96, 86, prog);
            // Exhaust plume
            const plumeLen = 28 + Math.sin(prog * 60) * 10 + ve * 6;
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.moveTo(rx - 10, ry + 26); ctx.lineTo(rx + 10, ry + 26); ctx.lineTo(rx, ry + 26 + plumeLen); ctx.closePath(); ctx.fill();
            // Rocket body
            ctx.fillStyle = col.cyan;
            DrawKit.roundRect(ctx, rx - 14, ry - 26, 28, 52, 8); ctx.fill();
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.moveTo(rx - 14, ry - 22); ctx.lineTo(rx + 14, ry - 22); ctx.lineTo(rx, ry - 48); ctx.closePath(); ctx.fill();

            // Log curve right
            const gx = W * 0.44, gy = 56, gw = W * 0.5, gh = H - 112;
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 1.5;
            DrawKit.roundRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let i = 0; i <= 100; i++) {
              const mr = 1.0 + (i / 100) * 19;
              const dv = ve * Math.log(mr);
              const px = gx + 16 + (i / 100) * (gw - 32);
              const py = gy + gh - 20 - clamp(dv / 15, 0, 1) * (gh - 40);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            const curX = gx + 16 + ((ratio - 1) / 19) * (gw - 32);
            const curY = gy + gh - 20 - clamp((ve * Math.log(ratio)) / 15, 0, 1) * (gh - 40);
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(curX, curY, 6, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // 6. Hiệu ứng Magnus (Bóng xoáy)
    {
      id: 'magnus_effect',
      experimental: true,
      grade: '10',
      topicKey: 'fluids',
      topic: __t('exp.me.topic'),
      title: __t('exp.me.title'),
      hint: __t('exp.me.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\vec{F}_M \\propto \\vec{\\omega} \\times \\vec{v}, \\qquad \\Delta P = \\tfrac{1}{2}\\rho(v_{\\text{trên}}^2 - v_{\\text{dưới}}^2)'
      ],
      guide: __t('exp.me.guide'),
      iconSvg: '<circle cx="12" cy="12" r="4.5" stroke="#38bdf8" stroke-width="1.8" fill="none"/><path d="M3 8Q12 2 21 8" stroke="#94a3b8" stroke-width="1.4" fill="none"/><line x1="12" y1="12" x2="12" y2="2" stroke="#10b981" stroke-width="1.8"/>',
      create(api) {
        let wSpin = 6, vFlow = 10, ang = 0;
        api.addSlider({ label: __t('exp.me.w'), min: -12, max: 12, step: 1, value: wSpin, unit: 'rad/s', decimals: 0, onChange: v => { wSpin = v; } });
        api.addSlider({ label: __t('exp.me.v'), min: 4, max: 20, step: 1, value: vFlow, unit: 'm/s', decimals: 0, onChange: v => { vFlow = v; } });
        api.addReadout('fm', 'F_M', '0 N');
        return {
          reset() { ang = 0; },
          update(dt) {
            ang += wSpin * dt * 0.7;
            api.setReadout('fm', fmt(0.08 * wSpin * vFlow, 2) + ' N');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.5, cy = H * 0.5, R = 42;
            const bend = -wSpin * 2.8;
            // Streamlines
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.72;
            for (const oy of [-110, -74, -40, 40, 74, 110]) {
              ctx.beginPath();
              const defl = (oy < 0 ? 1 : -1) * 32 + bend * (1 - Math.abs(oy) / 140);
              ctx.moveTo(40, cy + oy);
              ctx.bezierCurveTo(cx - 100, cy + oy, cx - 40, cy + oy + defl * 0.7, cx, cy + oy + defl);
              ctx.bezierCurveTo(cx + 40, cy + oy + defl * 0.7, cx + 100, cy + oy, W - 40, cy + oy + bend * 0.3);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
            // Spinning ball
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(-R + 6, 0); ctx.lineTo(R - 6, 0); ctx.stroke();
            ctx.restore();
            // Lift vector
            if (Math.abs(wSpin) > 0) {
              const fy = -clamp(wSpin * vFlow * 0.55, -90, 90);
              DrawKit.arrow(ctx, cx, cy, cx, cy + fy, { color: col.accent, lineWidth: 3, headSize: 9 });
              DrawKit.subText(ctx, ['F', { sub: 'M' }], cx + 14, cy + fy, { color: col.accent, size: 12.5 });
            }
          }
        };
      }
    },

    // 7. Hoa văn Chladni 2D
    {
      id: 'chladni_plate',
      experimental: true,
      grade: 'DH',
      topicKey: 'waves',
      topic: __t('exp.ch.topic'),
      title: __t('exp.ch.title'),
      hint: __t('exp.ch.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\cos(m\\pi x)\\cos(n\\pi y) - \\cos(n\\pi x)\\cos(m\\pi y) = 0'
      ],
      guide: __t('exp.ch.guide'),
      iconSvg: '<rect x="4" y="4" width="16" height="16" rx="2" stroke="#94a3b8" stroke-width="1.5" fill="none"/><path d="M4 12Q12 4 20 12Q12 20 4 12Z" stroke="#38bdf8" stroke-width="1.5" fill="none"/>',
      create(api) {
        let m = 2, n = 5;
        api.addSlider({ label: 'm', min: 1, max: 6, step: 1, value: m, unit: '', decimals: 0, onChange: v => { m = v; } });
        api.addSlider({ label: 'n', min: 1, max: 7, step: 1, value: n, unit: '', decimals: 0, onChange: v => { n = v; } });
        api.addReadout('mode', '(m, n)', `(2, 5)`);
        return {
          reset() { m = 2; n = 5; },
          update() { api.setReadout('mode', `(${m}, ${n})`); },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const size = Math.min(W, H) - 86;
            const ox = (W - size) / 2, oy = (H - size) / 2;
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 2.4;
            DrawKit.roundRect(ctx, ox, oy, size, size, 8); ctx.fill(); ctx.stroke();

            const step = 4;
            ctx.fillStyle = col.amber;
            for (let ix = 0; ix <= size; ix += step) {
              const x = ix / size;
              for (let iy = 0; iy <= size; iy += step) {
                const y = iy / size;
                const val = Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y) - Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y);
                if (Math.abs(val) < 0.085) {
                  ctx.fillRect(ox + ix, oy + iy, 2.5, 2.5);
                }
              }
            }
          }
        };
      }
    },

    // 8. Khúc xạ sóng địa chấn (Seismic Snell's Law)
    {
      id: 'snell_seismic',
      experimental: true,
      grade: '11',
      topicKey: 'waves',
      topic: __t('exp.ss.topic'),
      title: __t('exp.ss.title'),
      hint: __t('exp.ss.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\frac{\\sin\\theta_1}{v_1} = \\frac{\\sin\\theta_2}{v_2}, \\qquad \\sin\\theta_c = \\frac{v_1}{v_2}'
      ],
      guide: __t('exp.ss.guide'),
      iconSvg: '<line x1="2" y1="12" x2="22" y2="12" stroke="#94a3b8" stroke-width="1.6"/><path d="M5 4l7 8 9 3" stroke="#f59e0b" stroke-width="1.8" fill="none"/>',
      create(api) {
        let thDeg = 28, ratio = 1.6;
        api.addSlider({ label: __t('exp.ss.th'), min: 5, max: 75, step: 2, value: thDeg, unit: '°', decimals: 0, onChange: v => { thDeg = v; } });
        api.addSlider({ label: __t('exp.ss.v2'), min: 1.1, max: 2.5, step: 0.1, value: ratio, unit: '', decimals: 1, onChange: v => { ratio = v; } });
        api.addReadout('tc', 'θᶜ', '0°');
        api.addReadout('th2', 'θ₂', '0°');
        return {
          reset() { thDeg = 28; ratio = 1.6; },
          update() {
            const tc = rad2deg(Math.asin(1 / ratio));
            const s2 = ratio * Math.sin(deg2rad(thDeg));
            api.setReadout('tc', fmt(tc, 1) + '°');
            api.setReadout('th2', s2 >= 1 ? 'TIR' : fmt(rad2deg(Math.asin(s2)), 1) + '°');
          },
          draw(ctx, W, H) {
            const col = C();
            const midY = H * 0.5, cx = W * 0.5;
            ctx.fillStyle = col.light ? 'rgba(180,83,9,0.10)' : 'rgba(251,191,36,0.08)';
            ctx.fillRect(0, 0, W, midY);
            ctx.fillStyle = col.light ? 'rgba(51,65,85,0.18)' : 'rgba(148,163,184,0.16)';
            ctx.fillRect(0, midY, W, H - midY);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(W, midY); ctx.stroke();
            ctx.setLineDash([5, 5]); ctx.strokeStyle = col.muted;
            ctx.beginPath(); ctx.moveTo(cx, 30); ctx.lineTo(cx, H - 30); ctx.stroke(); ctx.setLineDash([]);

            const iR = deg2rad(thDeg), L = Math.min(W, H) * 0.42;
            DrawKit.arrow(ctx, cx - Math.sin(iR) * L, midY - Math.cos(iR) * L, cx, midY, { color: col.amber, lineWidth: 2.8, headSize: 9 });
            const s2 = ratio * Math.sin(iR);
            if (s2 >= 1) {
              DrawKit.arrow(ctx, cx, midY, cx + Math.sin(iR) * L, midY - Math.cos(iR) * L, { color: col.coral, lineWidth: 2.8, headSize: 9 });
            } else {
              const rR = Math.asin(s2);
              DrawKit.arrow(ctx, cx, midY, cx + Math.sin(rR) * L, midY + Math.cos(rR) * L, { color: col.cyan, lineWidth: 2.8, headSize: 9 });
            }
          }
        };
      }
    },

    // 9. Ống cộng hưởng âm (Hở & Kín)
    {
      id: 'acoustic_lens_pipes',
      experimental: true,
      grade: '11',
      topicKey: 'waves',
      topic: __t('exp.ap.topic'),
      title: __t('exp.ap.title'),
      hint: __t('exp.ap.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'f_{n,\\text{hở}} = n\\frac{v}{2L}, \\qquad f_{n,\\text{kín}} = (2k-1)\\frac{v}{4L}'
      ],
      guide: __t('exp.ap.guide'),
      iconSvg: '<rect x="3" y="8" width="18" height="8" stroke="#94a3b8" stroke-width="1.6" fill="none"/><path d="M3 12Q7.5 6 12 12T21 12" stroke="#38bdf8" stroke-width="1.8" fill="none"/>',
      create(api) {
        let isOpen = true, n = 2, t = 0;
        api.addButtons([
          { label: __t('exp.ap.open'), primary: true, onClick: () => { isOpen = true; } },
          { label: __t('exp.ap.closed'), onClick: () => { isOpen = false; } }
        ]);
        api.addSlider({ label: __t('exp.ap.n'), min: 1, max: 5, step: 1, value: n, unit: '', decimals: 0, onChange: v => { n = v; } });
        api.addReadout('f', 'f / f₁', '2');
        return {
          reset() { t = 0; },
          update(dt) {
            t += dt * 4.5;
            api.setReadout('f', String(isOpen ? n : 2 * n - 1));
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const px = 70, pw = W - 140, py = H * 0.5, ph = 84;
            ctx.strokeStyle = col.axis; ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(px, py - ph); ctx.lineTo(px + pw, py - ph);
            ctx.moveTo(px, py + ph); ctx.lineTo(px + pw, py + ph);
            if (!isOpen) { ctx.moveTo(px + pw, py - ph); ctx.lineTo(px + pw, py + ph); }
            ctx.stroke();

            const k = isOpen ? n * Math.PI : ((2 * n - 1) * Math.PI) / 2;
            const phase = Math.cos(t);
            for (const sgn of [1, -1]) {
              ctx.strokeStyle = sgn > 0 ? col.cyan : col.amber;
              ctx.lineWidth = sgn > 0 ? 2.8 : 1.6;
              ctx.beginPath();
              for (let i = 0; i <= 140; i++) {
                const f = i / 140;
                const y = py - Math.cos(k * f) * (ph * 0.78) * phase * sgn;
                if (i === 0) ctx.moveTo(px + f * pw, y); else ctx.lineTo(px + f * pw, y);
              }
              ctx.stroke();
            }
          }
        };
      }
    },

    // 10. Dẫn nhiệt Fourier qua 2 thanh nối tiếp
    {
      id: 'heat_conduction',
      experimental: true,
      grade: '12',
      topicKey: 'thermo',
      topic: __t('exp.hc.topic'),
      title: __t('exp.hc.title'),
      hint: __t('exp.hc.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\frac{Q}{t} = k_1 A\\frac{T_H - T_m}{L_1} = k_2 A\\frac{T_m - T_C}{L_2}'
      ],
      guide: __t('exp.hc.guide'),
      iconSvg: '<rect x="3" y="9" width="9" height="6" fill="#ef4444" fill-opacity="0.7"/><rect x="12" y="9" width="9" height="6" fill="#38bdf8" fill-opacity="0.7"/>',
      create(api) {
        const Th = 100, Tc = 0;
        let k1 = 400, k2 = 80;
        api.addSlider({ label: __t('exp.hc.k1'), min: 40, max: 450, step: 10, value: k1, unit: 'W/m·K', decimals: 0, onChange: v => { k1 = v; } });
        api.addSlider({ label: __t('exp.hc.k2'), min: 40, max: 450, step: 10, value: k2, unit: 'W/m·K', decimals: 0, onChange: v => { k2 = v; } });
        api.addReadout('tm', 'Tₘ', '83.3 °C');
        return {
          reset() { k1 = 400; k2 = 80; },
          update() {
            const Tm = (k1 * Th + k2 * Tc) / (k1 + k2);
            api.setReadout('tm', fmt(Tm, 1) + ' °C');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const Tm = (k1 * Th + k2 * Tc) / (k1 + k2);
            const x0 = 80, barW = W - 160, by = H * 0.68, bh = 38;
            const g1 = ctx.createLinearGradient(x0, 0, x0 + barW / 2, 0);
            g1.addColorStop(0, '#ef4444'); g1.addColorStop(1, '#f59e0b');
            ctx.fillStyle = g1; ctx.fillRect(x0, by, barW / 2, bh);
            const g2 = ctx.createLinearGradient(x0 + barW / 2, 0, x0 + barW, 0);
            g2.addColorStop(0, '#f59e0b'); g2.addColorStop(1, '#0284c7');
            ctx.fillStyle = g2; ctx.fillRect(x0 + barW / 2, by, barW / 2, bh);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2; ctx.strokeRect(x0, by, barW, bh);

            // T(x) graph
            const gy = by - 36, gh = H * 0.44;
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x0, gy - gh);
            ctx.lineTo(x0 + barW / 2, gy - (Tm / 100) * gh);
            ctx.lineTo(x0 + barW, gy);
            ctx.stroke();
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(x0 + barW / 2, gy - (Tm / 100) * gh, 6, 0, Math.PI * 2); ctx.fill();
            DrawKit.subText(ctx, ['T', { sub: 'm' }, ' = ' + fmt(Tm, 1) + '°C'], x0 + barW / 2 + 10, gy - (Tm / 100) * gh - 10, { color: col.coral, size: 12 });
          }
        };
      }
    },

    // ==================================================================
    // 20 NEW STAGING SIMULATIONS (0.x) — BATCH B (11–20)
    // ==================================================================

    // 11. Chu trình Otto (Động cơ 4 kỳ)
    {
      id: 'otto_cycle',
      experimental: true,
      grade: '12',
      topicKey: 'thermo',
      topic: __t('exp.oc.topic'),
      title: __t('exp.oc.title'),
      hint: __t('exp.oc.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\eta = 1 - \\frac{1}{r^{\\gamma - 1}}, \\qquad r = \\frac{V_1}{V_2}'
      ],
      guide: __t('exp.oc.guide'),
      iconSvg: '<path d="M5 17Q8 8 10 6L10 13Q15 15 19 17Z" stroke="#f59e0b" stroke-width="1.6" fill="#f59e0b" fill-opacity="0.18"/>',
      create(api) {
        const gamma = 1.4;
        let r = 8.0, prog = 0;
        api.addSlider({ label: __t('exp.oc.r'), min: 3.0, max: 14.0, step: 0.5, value: r, unit: '', decimals: 1, onChange: v => { r = v; } });
        api.addReadout('eta', 'η', '56.5%');
        return {
          reset() { prog = 0; },
          update(dt) {
            prog = (prog + dt * 0.45) % 4;
            const eta = (1 - Math.pow(r, 1 - gamma)) * 100;
            api.setReadout('eta', fmt(eta, 1) + '%');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const gx = 74, gy = H - 56, gw = W - 120, gh = H - 108;
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(gx, gy - gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();

            const V2 = 1 / r, V1 = 1;
            const P1 = 1, P2 = Math.pow(r, gamma), P3 = P2 * 2.1, P4 = P3 / Math.pow(r, gamma);
            const maxP = P3 * 1.05;
            const vx = v => gx + 20 + v * (gw - 40);
            const py = p => gy - 14 - (p / maxP) * (gh - 28);

            // 1->2 adiabatic compression
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let i = 0; i <= 30; i++) {
              const v = lerp(V1, V2, i / 30);
              const p = P1 * Math.pow(V1 / v, gamma);
              if (i === 0) ctx.moveTo(vx(v), py(p)); else ctx.lineTo(vx(v), py(p));
            }
            ctx.stroke();
            // 2->3 isochoric heat
            ctx.strokeStyle = col.coral;
            ctx.beginPath(); ctx.moveTo(vx(V2), py(P2)); ctx.lineTo(vx(V2), py(P3)); ctx.stroke();
            // 3->4 adiabatic expansion
            ctx.strokeStyle = col.amber;
            ctx.beginPath();
            for (let i = 0; i <= 30; i++) {
              const v = lerp(V2, V1, i / 30);
              const p = P3 * Math.pow(V2 / v, gamma);
              if (i === 0) ctx.moveTo(vx(v), py(p)); else ctx.lineTo(vx(v), py(p));
            }
            ctx.stroke();
            // 4->1 isochoric cooling
            ctx.strokeStyle = col.accent;
            ctx.beginPath(); ctx.moveTo(vx(V1), py(P4)); ctx.lineTo(vx(V1), py(P1)); ctx.stroke();

            // Animated state dot
            let sv = V1, sp = P1;
            const seg = Math.floor(prog), u = prog - seg;
            if (seg === 0) { sv = lerp(V1, V2, u); sp = P1 * Math.pow(V1 / sv, gamma); }
            else if (seg === 1) { sv = V2; sp = lerp(P2, P3, u); }
            else if (seg === 2) { sv = lerp(V2, V1, u); sp = P3 * Math.pow(V2 / sv, gamma); }
            else { sv = V1; sp = lerp(P4, P1, u); }
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(vx(sv), py(sp), 7, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
          }
        };
      }
    },

    // 12. Định luật Gauss (Quả cầu tích điện)
    {
      id: 'gauss_sphere',
      experimental: true,
      grade: '11',
      topicKey: 'electro',
      topic: __t('exp.gs.topic'),
      title: __t('exp.gs.title'),
      hint: __t('exp.gs.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{Q_{\\text{trong}}}{\\varepsilon_0}'
      ],
      guide: __t('exp.gs.guide'),
      iconSvg: '<circle cx="12" cy="12" r="5" fill="#38bdf8" fill-opacity="0.35" stroke="#38bdf8" stroke-width="1.5"/><circle cx="12" cy="12" r="8.5" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="2 2" fill="none"/>',
      create(api) {
        let isSolid = true, rNorm = 0.7;
        api.addButtons([
          { label: __t('exp.gs.solid'), primary: true, onClick: () => { isSolid = true; } },
          { label: __t('exp.gs.hollow'), onClick: () => { isSolid = false; } }
        ]);
        api.addSlider({ label: __t('exp.gs.r'), min: 0.1, max: 2.4, step: 0.05, value: rNorm, unit: 'R', decimals: 2, onChange: v => { rNorm = v; } });
        api.addReadout('E', 'E / E_R', '0.70');
        const evalE = rn => (rn < 1 ? (isSolid ? rn : 0) : 1 / (rn * rn));
        return {
          reset() { rNorm = 0.7; isSolid = true; },
          update() { api.setReadout('E', fmt(evalE(rNorm), 2)); },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.28, cy = H * 0.5, Rpx = Math.min(82, H * 0.24);
            ctx.fillStyle = isSolid ? (col.light ? 'rgba(2,132,199,0.22)' : 'rgba(56,189,248,0.22)') : 'transparent';
            ctx.strokeStyle = col.cyan; ctx.lineWidth = isSolid ? 2.5 : 5;
            ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, Math.PI * 2);
            if (isSolid) ctx.fill();
            ctx.stroke();

            ctx.setLineDash([5, 4]); ctx.strokeStyle = col.amber; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, cy, rNorm * Rpx * 0.72, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);

            // E(r) curve right
            const gx = W * 0.5, gy = 60, gw = W * 0.44, gh = H - 120;
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 1.5;
            DrawKit.roundRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
              const rn = (i / 120) * 2.4;
              const px = gx + 16 + (i / 120) * (gw - 32);
              const py = gy + gh - 20 - evalE(rn) * (gh - 48);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            const dotX = gx + 16 + (rNorm / 2.4) * (gw - 32);
            const dotY = gy + gh - 20 - evalE(rNorm) * (gh - 48);
            ctx.fillStyle = col.coral;
            ctx.beginPath(); ctx.arc(dotX, dotY, 6, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // 13. Mạch RL đóng và ngắt dòng
    {
      id: 'rl_transient',
      experimental: true,
      grade: '11',
      topicKey: 'electro',
      topic: __t('exp.rl.topic'),
      title: __t('exp.rl.title'),
      hint: __t('exp.rl.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'i(t) = \\frac{U_0}{R}\\left(1 - e^{-t/\\tau}\\right), \\qquad \\tau = \\frac{L}{R}'
      ],
      guide: __t('exp.rl.guide'),
      iconSvg: '<path d="M3 12h3q2-5 4 0t4 0t4 0h3" stroke="#38bdf8" stroke-width="1.8" fill="none"/>',
      create(api) {
        let L = 2.0, R = 10, on = true, t = 0;
        api.addSlider({ label: 'L', min: 0.5, max: 6.0, step: 0.5, value: L, unit: 'H', decimals: 1, onChange: v => { L = v; } });
        api.addSlider({ label: 'R', min: 4, max: 24, step: 2, value: R, unit: 'Ω', decimals: 0, onChange: v => { R = v; } });
        api.addButtons([
          { label: __t('exp.rl.on'), primary: true, onClick: () => { on = true; t = 0; } },
          { label: __t('exp.rl.off'), onClick: () => { on = false; t = 0; } }
        ]);
        api.addReadout('tau', 'τ = L/R', '0.20 s');
        return {
          reset() { t = 0; },
          update(dt) {
            const tau = L / R;
            t = (t + dt * 0.25) % (tau * 5);
            api.setReadout('tau', fmt(tau, 2) + ' s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const tau = L / R, maxT = tau * 5;
            const gx = 68, gy = 52, gw = W - 104, gh = H - 108;
            ctx.fillStyle = col.panel; ctx.strokeStyle = col.border; ctx.lineWidth = 1.6;
            DrawKit.roundRect(ctx, gx, gy, gw, gh, 10); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i <= 150; i++) {
              const tt = (i / 150) * maxT;
              const v = on ? 1 - Math.exp(-tt / tau) : Math.exp(-tt / tau);
              const px = gx + 12 + (i / 150) * (gw - 24);
              const py = gy + gh - 20 - v * (gh - 48);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            const vNow = on ? 1 - Math.exp(-t / tau) : Math.exp(-t / tau);
            const dx = gx + 12 + clamp(t / maxT, 0, 1) * (gw - 24);
            const dy = gy + gh - 20 - vNow * (gh - 48);
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(dx, dy, 6.5, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // 15. Dòng điện Foucault & Phanh từ
    {
      id: 'eddy_currents',
      experimental: true,
      grade: '12',
      topicKey: 'magnet',
      topic: __t('exp.ec.topic'),
      title: __t('exp.ec.title'),
      hint: __t('exp.ec.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '\\tau_F \\propto -\\sigma B^2 \\omega'
      ],
      guide: __t('exp.ec.guide'),
      iconSvg: '<rect x="8" y="4" width="8" height="14" rx="1.5" stroke="#94a3b8" stroke-width="1.6" fill="none"/><circle cx="12" cy="14" r="3" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="2 1" fill="none"/>',
      create(api) {
        let magOn = true, slotted = false, th = 0.85, w = 0;
        api.addToggle({ label: __t('exp.ec.mag'), checked: magOn, onChange: v => { magOn = v; } });
        api.addToggle({ label: __t('exp.ec.slot'), checked: slotted, onChange: v => { slotted = v; } });
        api.addButtons([{ label: 'Release', primary: true, onClick: () => { th = 0.85; w = 0; } }]);
        api.addReadout('w', 'ω', '0 rad/s');
        return {
          reset() { th = 0.85; w = 0; },
          update(dt) {
            const sub = 6, h = Math.min(dt, 0.03) / sub;
            for (let i = 0; i < sub; i++) {
              const inField = Math.abs(th) < 0.28;
              const damp = magOn && inField ? (slotted ? 0.8 : 6.2) : 0.08;
              w += (-9.81 / 1.1 * Math.sin(th) - damp * w) * h;
              th += w * h;
            }
            api.setReadout('w', fmt(w, 2) + ' rad/s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const ox = W * 0.5, oy = 64, L = Math.min(220, H * 0.56);
            // Magnet pole region
            if (magOn) {
              ctx.fillStyle = col.light ? 'rgba(225,29,72,0.14)' : 'rgba(251,113,133,0.18)';
              ctx.strokeStyle = col.coral; ctx.lineWidth = 2;
              DrawKit.roundRect(ctx, ox - 56, oy + L - 54, 112, 82, 10); ctx.fill(); ctx.stroke();
            }
            ctx.save(); ctx.translate(ox, oy); ctx.rotate(th);
            ctx.strokeStyle = col.metal; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L - 26); ctx.stroke();
            ctx.fillStyle = col.light ? '#94a3b8' : '#cbd5e1';
            DrawKit.roundRect(ctx, -32, L - 26, 64, 48, 6); ctx.fill();
            if (slotted) {
              ctx.fillStyle = col.bg;
              for (const sx of [-16, 0, 16]) ctx.fillRect(sx - 2.5, L - 16, 5, 38);
            }
            ctx.restore();
          }
        };
      }
    },

    // 17. Vân tròn Newton
    {
      id: 'newton_rings',
      experimental: true,
      grade: 'DH',
      topicKey: 'optics',
      topic: __t('exp.nr.topic'),
      title: __t('exp.nr.title'),
      hint: __t('exp.nr.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'r_m = \\sqrt{m \\lambda R} \\quad (\\text{vân tối}), \\qquad d(r) = \\frac{r^2}{2R}'
      ],
      guide: __t('exp.nr.guide'),
      iconSvg: '<circle cx="12" cy="12" r="8" stroke="#38bdf8" stroke-width="1.3" fill="none"/><circle cx="12" cy="12" r="5" stroke="#38bdf8" stroke-width="1.3" fill="none"/><circle cx="12" cy="12" r="2.2" fill="#38bdf8"/>',
      create(api) {
        let R = 1.5, lamNm = 550;
        api.addSlider({ label: __t('exp.nr.R'), min: 0.6, max: 3.0, step: 0.2, value: R, unit: 'm', decimals: 1, onChange: v => { R = v; } });
        api.addSlider({ label: __t('exp.nr.lam'), min: 400, max: 700, step: 10, value: lamNm, unit: 'nm', decimals: 0, onChange: v => { lamNm = v; } });
        api.addReadout('r1', 'r₁', '0 mm');
        api.addReadout('r5', 'r₅', '0 mm');
        const lamToCol = l => l < 490 ? '#6366f1' : l < 550 ? '#10b981' : l < 600 ? '#eab308' : '#ef4444';
        return {
          reset() { R = 1.5; lamNm = 550; },
          update() {
            const r1 = Math.sqrt(lamNm * 1e-9 * R) * 1000;
            api.setReadout('r1', fmt(r1, 2) + ' mm');
            api.setReadout('r5', fmt(r1 * Math.sqrt(5), 2) + ' mm');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.5, cy = H * 0.5, maxR = Math.min(W, H) * 0.41;
            const ringCol = lamToCol(lamNm);
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx, cy, maxR, 0, Math.PI * 2); ctx.fill();
            const sc = maxR / (Math.sqrt(9 * 550e-9 * 1.5) * 1000);
            for (let m = 1; m <= 14; m++) {
              const rad = Math.sqrt((m - 0.5) * lamNm * 1e-9 * R) * 1000 * sc;
              if (rad > maxR) break;
              ctx.strokeStyle = ringCol; ctx.lineWidth = Math.max(1.8, 6 - m * 0.3);
              ctx.globalAlpha = clamp(1 - m * 0.04, 0.4, 0.95);
              ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.globalAlpha = 1;
            ctx.strokeStyle = col.border; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, cy, maxR, 0, Math.PI * 2); ctx.stroke();
          }
        };
      }
    },

    // 18. Lăng kính Fresnel & Giao thoa Young
    {
      id: 'fresnel_biprism',
      experimental: true,
      grade: '12',
      topicKey: 'optics',
      topic: __t('exp.fb.topic'),
      title: __t('exp.fb.title'),
      hint: __t('exp.fb.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        'i = \\frac{\\lambda D}{a}, \\qquad I(y) = I_0\\cos^2\\!\\left(\\frac{\\pi a y}{\\lambda D}\\right)'
      ],
      guide: __t('exp.fb.guide'),
      iconSvg: '<rect x="3" y="5" width="3" height="14" fill="#38bdf8"/><rect x="8" y="5" width="3" height="14" fill="#38bdf8" fill-opacity="0.45"/><rect x="13" y="5" width="3" height="14" fill="#38bdf8" fill-opacity="0.7"/><rect x="18" y="5" width="3" height="14" fill="#38bdf8"/>',
      create(api) {
        let aMm = 0.8, D = 1.6, lamNm = 560;
        api.addSlider({ label: __t('exp.fb.a'), min: 0.3, max: 2.0, step: 0.1, value: aMm, unit: 'mm', decimals: 1, onChange: v => { aMm = v; } });
        api.addSlider({ label: __t('exp.fb.D'), min: 0.8, max: 3.0, step: 0.1, value: D, unit: 'm', decimals: 1, onChange: v => { D = v; } });
        api.addSlider({ label: __t('exp.fb.lam'), min: 400, max: 700, step: 10, value: lamNm, unit: 'nm', decimals: 0, onChange: v => { lamNm = v; } });
        api.addReadout('i', 'i', '1.12 mm');
        const lamToRgb = l => l < 490 ? '99,102,241' : l < 550 ? '16,185,129' : l < 600 ? '234,179,8' : '239,68,68';
        return {
          reset() { aMm = 0.8; D = 1.6; lamNm = 560; },
          update() { api.setReadout('i', fmt((lamNm * 1e-9 * D) / (aMm * 1e-3) * 1000, 2) + ' mm'); },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const x0 = 60, gw = W - 120, yBand = 58, bH = 110;
            const iMm = (lamNm * 1e-9 * D) / (aMm * 1e-3) * 1000;
            const rgb = lamToRgb(lamNm);
            for (let x = 0; x < gw; x += 2) {
              const yMm = ((x / gw) - 0.5) * 12;
              const I = Math.pow(Math.cos((Math.PI * yMm) / Math.max(0.1, iMm)), 2);
              ctx.fillStyle = `rgba(${rgb},${I})`;
              ctx.fillRect(x0 + x, yBand, 2, bH);
            }
            ctx.strokeStyle = col.border; ctx.lineWidth = 2; ctx.strokeRect(x0, yBand, gw, bH);

            // Intensity graph below
            const gy = H - 64, gh = H - yBand - bH - 96;
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let x = 0; x <= gw; x += 2) {
              const yMm = ((x / gw) - 0.5) * 12;
              const I = Math.pow(Math.cos((Math.PI * yMm) / Math.max(0.1, iMm)), 2);
              const py = gy - I * gh;
              if (x === 0) ctx.moveTo(x0 + x, py); else ctx.lineTo(x0 + x, py);
            }
            ctx.stroke();
          }
        };
      }
    },

    // 19. Sóng vật chất de Broglie & Quỹ đạo Bohr
    {
      id: 'de_broglie_matter_wave',
      experimental: true,
      grade: '12',
      topicKey: 'modern',
      topic: __t('exp.db.topic'),
      title: __t('exp.db.title'),
      hint: __t('exp.db.hint'),
      freeTime: true,
      tlMax: 20,
      latex: [
        '2\\pi r = n\\lambda = n\\frac{h}{p}'
      ],
      guide: __t('exp.db.guide'),
      iconSvg: '<circle cx="12" cy="12" r="7" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="2 2" fill="none"/><path d="M12 3Q19 5 19 12T12 21T5 12T12 3" stroke="#a78bfa" stroke-width="1.6" fill="none"/>',
      create(api) {
        let n = 4, t = 0;
        api.addSlider({ label: __t('exp.db.n'), min: 2.0, max: 7.0, step: 0.25, value: n, unit: '', decimals: 2, onChange: v => { n = v; } });
        api.addReadout('st', '2πr / λ', '4.00');
        return {
          reset() { t = 0; },
          update(dt) {
            t += dt * 3.5;
            api.setReadout('st', fmt(n, 2) + (Math.abs(n - Math.round(n)) < 0.02 ? ' (OK)' : ''));
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.31;
            const resonant = Math.abs(n - Math.round(n)) < 0.02;
            ctx.setLineDash([4, 4]); ctx.strokeStyle = col.muted; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);

            ctx.strokeStyle = resonant ? col.accent : col.coral; ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let i = 0; i <= 240; i++) {
              const a = (i / 240) * Math.PI * 2;
              const dr = Math.sin(n * a) * Math.cos(t) * 20;
              const px = cx + (R + dr) * Math.cos(a), py = cy + (R + dr) * Math.sin(a);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Nucleus
            ctx.fillStyle = col.amber;
            ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
          }
        };
      }
    },

    // 20. Giãn nở thời gian & Co ngắn Lorentz
    {
      id: 'twin_paradox_lorentz',
      experimental: true,
      grade: 'DH',
      topicKey: 'modern',
      topic: __t('exp.tp.topic'),
      title: __t('exp.tp.title'),
      hint: __t('exp.tp.hint'),
      freeTime: true,
      tlMax: 30,
      latex: [
        '\\gamma = \\frac{1}{\\sqrt{1 - \\beta^2}}, \\qquad \\Delta t = \\gamma\\Delta t_0, \\qquad L = \\frac{L_0}{\\gamma}'
      ],
      guide: __t('exp.tp.guide'),
      iconSvg: '<circle cx="8" cy="12" r="5" stroke="#38bdf8" stroke-width="1.6" fill="none"/><ellipse cx="17" cy="12" rx="2.5" ry="5" stroke="#f59e0b" stroke-width="1.6" fill="none"/>',
      create(api) {
        let beta = 0.80, tEarth = 0, tShip = 0;
        api.addSlider({ label: __t('exp.tp.beta'), min: 0.1, max: 0.98, step: 0.02, value: beta, unit: '', decimals: 2, onChange: v => { beta = v; } });
        api.addReadout('gam', 'γ', '1.67');
        api.addReadout('te', 't_Earth', '0.0 s');
        api.addReadout('ts', 't_Ship', '0.0 s');
        return {
          reset() { tEarth = 0; tShip = 0; },
          update(dt) {
            const g = 1 / Math.sqrt(1 - beta * beta);
            tEarth += dt; tShip += dt / g;
            api.setReadout('gam', fmt(g, 2));
            api.setReadout('te', fmt(tEarth, 1) + ' s');
            api.setReadout('ts', fmt(tShip, 1) + ' s');
          },
          draw(ctx, W, H) {
            const col = C();
            drawGrid(ctx, 0, 0, W, H, 40);
            const g = 1 / Math.sqrt(1 - beta * beta);
            const drawClock = (cx, cy, t, label, color) => {
              ctx.fillStyle = col.panel; ctx.strokeStyle = color; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              const a = -Math.PI / 2 + t * 1.2;
              ctx.strokeStyle = color; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); ctx.stroke();
              DrawKit.subText(ctx, [label], cx, cy + 70, { color: col.text, size: 12.5, align: 'center' });
            };
            drawClock(W * 0.30, H * 0.42, tEarth, 'Earth', col.cyan);
            drawClock(W * 0.70, H * 0.42, tShip, 'Ship', col.amber);

            // Contracted ship hull below
            const shipL0 = 160, shipL = shipL0 / g;
            const sy = H * 0.76, sx = W * 0.5;
            ctx.setLineDash([4, 4]); ctx.strokeStyle = col.muted; ctx.lineWidth = 1.6;
            DrawKit.roundRect(ctx, sx - shipL0 / 2, sy - 18, shipL0, 36, 16); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = col.amber;
            DrawKit.roundRect(ctx, sx - shipL / 2, sy - 16, shipL, 32, 14); ctx.fill();
            DrawKit.subText(ctx, ['L / L', { sub: '0' }, ' = ' + fmt(1 / g, 2)], sx, sy + 36, { color: col.text, size: 12, align: 'center' });
          }
        };
      }
    },

    // ------------------------------------------------------------------
    // Máy phát điện xoay chiều 3D (Xoay tự do) — Bản thử nghiệm riêng
    // ------------------------------------------------------------------
    {
      id: 'ac_gen_3d_orbit',
      experimental: true,
      grade: '12',
      topicKey: 'magnet',
      topic: 'Điện từ học',
      title: 'Máy phát điện xoay chiều 3D (Xoay tự do)',
      hint: 'Kéo chuột trực tiếp trên mô phỏng để xoay camera 360° quanh khung dây, cực từ N–S và cặp vành khuyên – chổi quét. Chỉnh ω, B, N, góc thu phóng và quan sát Φ(t), e(t) lệch pha π/2.',
      freeTime: true,
      tlMax: 30,
      latex: [
        '\\Phi(t) = NBS\\cos(\\omega t), \\qquad e(t) = -\\frac{d\\Phi}{dt} = \\omega\\Phi_0\\sin(\\omega t)',
        'E = \\frac{E_0}{\\sqrt{2}}'
      ],
      guide: 'Đây là phiên bản <b>3D xoay tự do</b> độc lập đặt trong mục <b>Thử nghiệm</b>. Kéo chuột trên vùng vẽ để đổi góc nhìn (<b>yaw / pitch</b>) quanh hệ cực từ <b>N–S</b>, khung dây đồng nhiều vòng, cặp vành khuyên xoay đồng trục, chổi than cố định và mạch ngoài có bóng đèn. Các mặt hộp, đoạn ống đồng và vành khuyên đều được sắp xếp lại độ sâu 3D theo thời gian thực ở mọi góc nhìn.',
      iconSvg: '<rect x="6" y="4" width="12" height="10" rx="1.5" stroke="#f59e0b" stroke-width="1.8" fill="rgba(245,158,11,0.18)"/><ellipse cx="12" cy="17.5" rx="4.2" ry="1.6" stroke="#d97706" stroke-width="1.5" fill="none"/><line x1="12" y1="2" x2="12" y2="21" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="2 2"/>',
      create(api) {
        let omega = 1.0, B = 0.5, S = 0.1, N = 3, t = 0, flowS = 0;
        let flowMode = 'current';
        let showGraph = true, showField = true, showLabels = true;
        let yaw = -0.42, pitch = 0.28, zoom = 1.0;
        let dragging = false, lastX = 0, lastY = 0;

        const clampPitch = v => clamp(v, -1.22, 1.22);

        api.addSlider({ label: 'Tốc độ góc ω', min: 0.2, max: 4.0, step: 0.1, value: omega, unit: 'rad/s', onChange: v => { omega = v; } });
        api.addSlider({ label: 'Cảm ứng từ B', min: 0.1, max: 1.5, step: 0.1, value: B, unit: 'T', onChange: v => { B = v; } });
        api.addSlider({ label: 'Số vòng dây N', min: 1, max: 5, step: 1, value: N, decimals: 0, onChange: v => { N = v; } });
        const sZoom = api.addSlider({ label: 'Thu phóng 3D', min: 0.65, max: 1.55, step: 0.05, value: zoom, decimals: 2, onChange: v => { zoom = v; } });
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
        api.addButtons([
          { label: 'Mặc định', primary: true, onClick: () => { yaw = -0.42; pitch = 0.28; zoom = 1.0; sZoom?.set?.(1.0); } },
          { label: 'Nhìn thẳng', onClick: () => { yaw = 0; pitch = 0.04; } },
          { label: 'Nhìn bên', onClick: () => { yaw = Math.PI * 0.5; pitch = 0.12; } },
          { label: 'Từ trên', onClick: () => { yaw = -0.25; pitch = 1.08; } }
        ]);
        api.addToggle({ label: 'Hiện đường sức B', checked: showField, onChange: v => { showField = v; } });
        api.addToggle({ label: 'Hiện đồ thị Φ(t), e(t)', checked: showGraph, onChange: v => { showGraph = v; } });
        api.addToggle({ label: 'Hiện nhãn', checked: showLabels, onChange: v => { showLabels = v; } });
        api.addReadout('Phi0', 'Từ thông cực đại Φ₀');
        api.addReadout('E0', 'SĐĐ cực đại E₀');
        api.addReadout('Erms', 'Hiệu dụng E');
        api.addReadout('alpha', 'Góc α = (n, B)');

        return {
          reset() {
            t = 0;
            flowS = 0;
            yaw = -0.42;
            pitch = 0.28;
            zoom = 1.0;
            sZoom?.set?.(1.0);
          },
          onPointerDown(px, py) {
            dragging = true;
            lastX = px;
            lastY = py;
          },
          onPointerMove(px, py) {
            if (!dragging) return;
            const dx = px - lastX;
            const dy = py - lastY;
            lastX = px;
            lastY = py;
            yaw += dx * 0.0085;
            pitch = clampPitch(pitch + dy * 0.0085);
          },
          onPointerUp() {
            dragging = false;
          },
          update(dt) {
            const step = Math.min(dt, 0.05);
            t += step;
            const phi0 = N * B * S;
            const flowAmp = 34 + 14 * clamp(phi0 / 0.5, 0, 1);
            flowS += flowAmp * omega * Math.sin(omega * t) * step;
          },
          draw(ctx, w, h) {
            const col = C();
            const res = window.ACGen3DOrbit
              ? window.ACGen3DOrbit.drawScene(ctx, w, h, {
                  omega, B, S, N, t, flowS, flowMode,
                  yaw, pitch, zoom, showGraph, showField, showLabels
                }, col, { fmt })
              : { phi0: N * B * S, E0: omega * N * B * S, deg: (((rad2deg(omega * t)) % 360) + 360) % 360 };
            const { phi0, E0, deg } = res;
            api.setReadout('Phi0', `${fmt(phi0, 2)} Wb`, col.cyan);
            api.setReadout('E0', `${fmt(E0, 2)} V`, col.amber);
            api.setReadout('Erms', `${fmt(E0 / Math.SQRT2, 2)} V`, col.accent);
            api.setReadout('alpha', `${fmt(deg, 0)}°`);
            api.setStatus(`E = E₀/√2 = ${fmt(E0 / Math.SQRT2, 2)} V • α = ${fmt(deg, 0)}° • Kéo chuột để xoay 3D quanh máy phát.`);
          }
        };
      }
    }
  ];

  return defs.map(d => ({
    ...d,
    experimental: PROMOTED_TO_MAIN.has(d.id) ? false : !!d.experimental
  }));
})();
