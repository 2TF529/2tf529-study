/* =========================================================
   js/sims/mechanics.js — 9 mô phỏng Vật lý 10 (Cơ học nền tảng)
   ========================================================= */
const SIMS_MECHANICS = [
    // ---------- VẬT LÝ 10: CHUYỂN ĐỘNG BIẾN ĐỔI ĐỀU ----------
    {
      id: 'graphs', grade: '10', topic: __t('s.598b7989'),
      title: 'Chuyển động biến đổi đều (Nhanh dần / Chậm dần)',
      hint: 'Chọn chế độ Nhanh dần đều hoặc Chậm dần đều (hoặc tự chỉnh v₀ và a). Quan sát chiều của vectơ v và a trên xe cùng đồ thị d–t, v–t đồng bộ.',
      formulas: ['v = v₀ + a·t', 'd = v₀·t + ½a·t²', 'Nhanh dần đều: a·v > 0  •  Chậm dần đều: a·v < 0'],
      guide: 'Chuyển động thẳng biến đổi đều có gia tốc <b>a</b> không đổi. Khi <b>a và v cùng chiều (a·v &gt; 0)</b>, tốc độ tăng → <b>nhanh dần đều</b>. Khi <b>a và v ngược chiều (a·v &lt; 0)</b>, tốc độ giảm → <b>chậm dần đều</b>. Trên đồ thị <b>v–t</b>, độ dốc là gia tốc <b>a</b> và phần diện tích tô màu là độ dịch chuyển <b>Δd</b>.',
      create(api) {
        let v0 = 2, a = 1.5, T = 8, t = 0, shade = true;
        const sTime = api.addSlider({ label: __t('s.13cd2c87'), min: 0, max: T, step: 0.05, value: 0, unit: 's', onChange: v => { t = v; } });
        const sV0 = api.addSlider({ label: __t('s.c5c2ee07'), min: -6, max: 12, step: 0.5, value: v0, unit: 'm/s', onChange: v => { v0 = v; } });
        const sA = api.addSlider({ label: __t('s.f438ecfa'), min: -4, max: 4, step: 0.25, value: a, unit: 'm/s²', onChange: v => { a = v; } });
        api.addToggle({ label: __t('s.6c1f533e'), checked: true, onChange: v => shade = v });
        api.addButtons([
          { label: 'Nhanh dần đều', primary: true, onClick: () => { v0 = 2; a = 1.5; t = 0; sV0.set(2); sA.set(1.5); sTime.set(0); } },
          { label: 'Chậm dần đều', onClick: () => { v0 = 10; a = -1.25; t = 0; sV0.set(10); sA.set(-1.25); sTime.set(0); } }
        ]);
        api.addReadout('type', 'Loại chuyển động');
        api.addReadout('d', __t('s.ba145820'));
        api.addReadout('v', __t('s.2cb7d170'));
        api.addReadout('a', __t('s.45726813'));
        const pos = τ => v0 * τ + 0.5 * a * τ * τ;
        const vel = τ => v0 + a * τ;
        return {
          reset() { v0 = 2; a = 1.5; t = 0; sV0.set(2); sA.set(1.5); sTime.set(0); },
          update(dt) {
            t += dt;
            if (t > T) t = 0;
            sTime.set(t);
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const dNow = pos(t), vNow = vel(t);
            const av = a * vNow;
            const isZeroA = Math.abs(a) < 1e-3;
            const isZeroV = Math.abs(vNow) < 0.05;
            const motionType = isZeroA
              ? 'Chuyển động đều (a = 0)'
              : isZeroV
                ? 'Đứng yên tức thời (v = 0)'
                : av > 0
                  ? 'Nhanh dần đều (a·v > 0)'
                  : 'Chậm dần đều (a·v < 0)';
            const typeColor = isZeroA ? col.cyan : isZeroV ? col.amber : av > 0 ? col.accent : col.coral;

            // Track top
            const ty = 98, tx0 = 50, tw = w - 100;
            drawBoxPanel(ctx, 20, 16, w - 40, 120, __t('s.f2ed6bff'));
            // Mode badge on top-right of track panel
            ctx.save();
            ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
            const badgeText = motionType.toUpperCase();
            const btw = ctx.measureText(badgeText).width + 16;
            const bx = w - 34 - btw, by = 24;
            ctx.fillStyle = isZeroA ? 'rgba(14,165,233,0.14)' : isZeroV ? 'rgba(245,158,11,0.16)' : av > 0 ? 'rgba(16,185,129,0.14)' : 'rgba(239,68,68,0.14)';
            drawRoundRect(ctx, bx, by, btw, 22, 11);
            ctx.fill();
            ctx.strokeStyle = typeColor; ctx.lineWidth = 1.2; ctx.stroke();
            ctx.fillStyle = typeColor;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(badgeText, bx + btw / 2, by + 11.5);
            ctx.restore();

            let dMin = 0, dMax = 0;
            for (let i = 0; i <= 80; i++) {
              const d = pos(i * T / 80);
              dMin = Math.min(dMin, d); dMax = Math.max(dMax, d);
            }
            const span = Math.max(10, dMax - dMin);
            const lo = dMin - span * 0.1, hi = dMax + span * 0.1;
            const mapX = d => tx0 + (d - lo) / (hi - lo) * tw;
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(tx0 + tw, ty); ctx.stroke();
            ctx.fillStyle = col.dim; ctx.font = '11px monospace'; ctx.textAlign = 'center';
            const stepM = Math.ceil((hi - lo) / 8);
            for (let m = Math.ceil(lo / stepM) * stepM; m <= hi; m += stepM) {
              const px = mapX(m);
              ctx.beginPath(); ctx.moveTo(px, ty - 5); ctx.lineTo(px, ty + 5); ctx.stroke();
              ctx.fillText(m, px, ty + 18);
            }
            const cx = mapX(dNow);
            ctx.fillStyle = col.light ? '#cbd5e1' : '#334155';
            ctx.fillRect(tx0, ty - 1, tw, 6);
            drawRealisticCar(ctx, cx, ty, typeColor);
            // Velocity vector (cyan) & Acceleration vector (coral/amber)
            if (Math.abs(vNow) > 0.05) {
              drawArrow(ctx, cx, ty - 38, cx + clamp(vNow * 5.2, -78, 78), ty - 38, col.cyan, 2.4, 7, 'v', true);
            }
            if (!isZeroA) {
              drawArrow(ctx, cx, ty - 54, cx + clamp(a * 16, -68, 68), ty - 54, col.coral, 2.2, 7, 'a', true);
            }

            // Bottom graphs
            const gTop = 148, gH = h - gTop - 18;
            const gW = (w - 56) / 2;
            // d-t graph
            drawBoxPanel(ctx, 20, gTop, gW, gH, __t('s.44e0019e'));
            const ox1 = 58, oy1 = gTop + gH - 34, pw1 = gW - 56, ph1 = gH - 68;
            drawAxes(ctx, ox1, oy1, pw1, ph1, 't(s)', 'd(m)');
            const mapT = τ => ox1 + (τ / T) * (pw1 - 12);
            const mapD = d => oy1 - (d - lo) / (hi - lo) * (ph1 - 12);
            ctx.strokeStyle = typeColor; ctx.lineWidth = 2.4; ctx.beginPath();
            for (let i = 0; i <= 100; i++) {
              const τ = i * T / 100, px = mapT(τ), py = mapD(pos(τ));
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();
            // Tangent line at t (instantaneous velocity)
            const pxNow = mapT(t), pyNow = mapD(dNow);
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
            const dtg = 1.0;
            ctx.beginPath();
            ctx.moveTo(mapT(clamp(t - dtg, 0, T)), mapD(dNow + vNow * (clamp(t - dtg, 0, T) - t)));
            ctx.lineTo(mapT(clamp(t + dtg, 0, T)), mapD(dNow + vNow * (clamp(t + dtg, 0, T) - t)));
            ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = typeColor; ctx.beginPath(); ctx.arc(pxNow, pyNow, 5, 0, Math.PI * 2); ctx.fill();

            // v-t graph
            const gx2 = 36 + gW;
            drawBoxPanel(ctx, gx2, gTop, gW, gH, __t('s.ea6b5806'));
            const ox2 = gx2 + 38, pw2 = gW - 56, ph2 = gH - 68;
            const vMin = Math.min(0, vel(0), vel(T)) - 2;
            const vMax = Math.max(0, vel(0), vel(T)) + 2;
            const mapV = v => (gTop + gH - 34) - (v - vMin) / (vMax - vMin) * (ph2 - 12);
            const yZero = mapV(0);
            drawAxes(ctx, ox2, yZero, pw2, yZero - (gTop + 34), 't(s)', 'v(m/s)');
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(ox2, gTop + gH - 34); ctx.lineTo(ox2, gTop + 34); ctx.stroke();
            const mapT2 = τ => ox2 + (τ / T) * (pw2 - 12);
            if (shade && t > 0.01) {
              ctx.fillStyle = col.light ? 'rgba(2,132,199,0.22)' : 'rgba(56,189,248,0.24)';
              ctx.beginPath();
              ctx.moveTo(mapT2(0), yZero);
              ctx.lineTo(mapT2(0), mapV(vel(0)));
              ctx.lineTo(mapT2(t), mapV(vNow));
              ctx.lineTo(mapT2(t), yZero);
              ctx.closePath(); ctx.fill();
            }
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(mapT2(0), mapV(vel(0))); ctx.lineTo(mapT2(T), mapV(vel(T))); ctx.stroke();
            ctx.fillStyle = col.cyan; ctx.beginPath(); ctx.arc(mapT2(t), mapV(vNow), 5, 0, Math.PI * 2); ctx.fill();

            api.setReadout('type', motionType, typeColor);
            api.setReadout('d', `${fmt(dNow)} m`);
            api.setReadout('v', `${fmt(vNow)} m/s`);
            api.setReadout('a', `${fmt(a)} m/s²`);
            api.setStatus(`${motionType} • Tại t = ${fmt(t)} s: v = ${fmt(vNow)} m/s, d = ${fmt(dNow)} m, a = ${fmt(a)} m/s²`);
          }
        };
      }
    },
    {
      id: 'projectile', grade: '10', topic: __t('s.598b7989'),
      title: __t('s.31f7134c'),
      hint: __t('s.a02c51b4'),
      formulas: ['x = v₀·cosα·t', 'y = h + v₀·sinα·t − ½gt²', 'Hmax = h + (v₀sinα)²/(2g)', 'L = v₀·cosα·t<sub>bay</sub>'],
      guide: __t('s.0f701bed'),
      create(api) {
        let angle = 45, v0 = 24, h0 = 5, g = 9.8, showGrid = true, showVec = true, t = 0, trail = [];
        api.addSlider({ label: __t('s.25b40c73'), min: 0, max: 85, step: 1, value: angle, unit: '°', decimals: 0, onChange: v => { angle = v; t = 0; trail = []; } });
        api.addSlider({ label: __t('s.c5c2ee07'), min: 5, max: 40, step: 0.5, value: v0, unit: 'm/s', onChange: v => { v0 = v; t = 0; trail = []; } });
        api.addSlider({ label: __t('s.bc1d8cf2'), min: 0, max: 30, step: 1, value: h0, unit: 'm', decimals: 0, onChange: v => { h0 = v; t = 0; trail = []; } });
        api.addToggle({ label: __t('s.416a354f'), checked: true, onChange: v => showGrid = v });
        api.addToggle({ label: __t('s.e19ccc62'), checked: true, onChange: v => showVec = v });
        api.addButtons([{ label: __t('s.2b6fcdc7'), primary: true, onClick: () => { t = 0; trail = []; } }]);
        api.addReadout('tb', __t('s.4b0a7e13'));
        api.addReadout('hmax', __t('s.a03357ff'));
        api.addReadout('range', __t('s.cd57ca74'));
        api.addReadout('vnow', __t('s.02c6e395'));
        function metrics() {
          const rad = deg2rad(angle), vx = v0 * Math.cos(rad), vy0 = v0 * Math.sin(rad);
          const tb = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
          const hmax = h0 + (vy0 * vy0) / (2 * g);
          const range = vx * tb;
          return { vx, vy0, tb, hmax, range };
        }
        return {
          reset() { t = 0; trail = []; },
          update(dt) {
            const m = metrics();
            t += dt;
            if (t >= m.tb) { t = m.tb; }
            const x = m.vx * t, y = h0 + m.vy0 * t - 0.5 * g * t * t;
            if (trail.length === 0 || Math.hypot(x - trail[trail.length - 1].x, y - trail[trail.length - 1].y) > 0.4) {
              trail.push({ x, y: Math.max(0, y) });
            }
          },
          draw(ctx, w, h) {
            const col = C(), m = metrics();
            const padL = 56, padR = 36, padT = 36, padB = 46;
            const worldX = Math.max(30, m.range * 1.12);
            const worldY = Math.max(18, m.hmax * 1.25);
            const sc = Math.min((w - padL - padR) / worldX, (h - padT - padB) / worldY);
            const ox = padL, oy = h - padB;
            const mx = x => ox + x * sc, my = y => oy - y * sc;
            if (showGrid) {
              const stepM = worldX > 90 ? 10 : 5;
              ctx.save();
              ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
              ctx.fillStyle = col.dim; ctx.font = '10px monospace';
              ctx.textAlign = 'center'; ctx.textBaseline = 'top';
              for (let xv = stepM; mx(xv) <= w - padR; xv += stepM) {
                const px = mx(xv);
                ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, oy); ctx.stroke();
                ctx.fillText(xv, px, oy + 10);
              }
              ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
              for (let yv = stepM; my(yv) >= padT; yv += stepM) {
                const py = my(yv);
                ctx.beginPath(); ctx.moveTo(ox, py); ctx.lineTo(w - padR, py); ctx.stroke();
                ctx.fillText(yv, ox - 8, py);
              }
              ctx.restore();
            }
            drawAxes(ctx, ox, oy, w - padL - padR, oy - padT, 'x (m)', 'y (m)');
            // Ground
            ctx.fillStyle = col.light ? '#cbd5e1' : '#1f2937';
            ctx.fillRect(ox, oy, w - padL - padR, 8);
            // Tower for h0
            if (h0 > 0) {
              ctx.fillStyle = col.border;
              ctx.fillRect(ox - 16, my(h0), 16, oy - my(h0));
            }
            // Theoretical parabola
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
            ctx.beginPath();
            for (let i = 0; i <= 80; i++) {
              const τ = i * m.tb / 80;
              const px = mx(m.vx * τ), py = my(Math.max(0, h0 + m.vy0 * τ - 0.5 * g * τ * τ));
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke(); ctx.setLineDash([]);
            // Trail
            if (trail.length > 1) {
              ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6;
              ctx.beginPath();
              trail.forEach((p, i) => i === 0 ? ctx.moveTo(mx(p.x), my(p.y)) : ctx.lineTo(mx(p.x), my(p.y)));
              ctx.stroke();
            }
            // Cannon launcher at origin
            drawCannon(ctx, mx(0), my(h0), deg2rad(angle));
            if (t < 0.22) {
              const fx = mx(0) + Math.cos(deg2rad(angle)) * 36;
              const fy = my(h0) - Math.sin(deg2rad(angle)) * 36;
              ctx.save(); ctx.globalAlpha = 1 - t / 0.22;
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath(); ctx.arc(fx, fy, 16 - t * 30, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(fx, fy, 8 - t * 14, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
            if (t < 0.55) {
              ctx.save(); ctx.globalAlpha = (1 - t / 0.55) * 0.65;
              ctx.fillStyle = '#94a3b8';
              const dx = Math.cos(deg2rad(angle)) * (36 + t * 32);
              const dy = Math.sin(deg2rad(angle)) * (36 + t * 32);
              ctx.beginPath(); ctx.arc(mx(0) + dx, my(h0) - dy, 8 + t * 28, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
            // Projectile ball
            const x = m.vx * t, y = Math.max(0, h0 + m.vy0 * t - 0.5 * g * t * t);
            const vy = m.vy0 - g * t, vmag = Math.hypot(m.vx, vy);
            const bx = mx(x), by = my(y);
            ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(bx, by, 7.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.5; ctx.stroke();
            if (showVec) {
              const vs = 2.6;
              drawArrow(ctx, bx, by, bx + m.vx * vs, by, col.cyan, 2, 7, 'vₓ', true);
              drawArrow(ctx, bx, by, bx, by - vy * vs, col.coral, 2, 7, 'vᵧ', true);
              drawArrow(ctx, bx, by, bx + m.vx * vs, by - vy * vs, col.accent, 2.2, 8, 'v', true);
            }
            api.setReadout('tb', `${fmt(m.tb)} s`);
            api.setReadout('hmax', `${fmt(m.hmax)} m`);
            api.setReadout('range', `${fmt(m.range)} m`, col.accent);
            api.setReadout('vnow', `${fmt(vmag)} m/s`);
            api.setStatus(angle === 0 ? __t('s.ffc35712') : __t('s.66876924', angle, fmt(t), fmt(m.tb)));
          }
        };
      }
    },

    // ---------- VẬT LÝ 10: ĐỘNG LỰC HỌC ----------
    {
      id: 'incline', grade: '10', topic: __t('s.ea4e1150'),
      title: __t('s.69dcdbad'),
      hint: __t('s.9b3a17de'),
      formulas: ['Pₓ = mg·sinθ,  N = Pᵧ = mg·cosθ', 'Fₘₛ = μ·N', 'a = (Fₖ − Pₓ + Fₘₛ) / m'],
      guide: __t('s.b564623d'),
      create(api) {
        // Default: θ = 30°, μ = 0.15, Fk = 0 -> realistic downward slide from top of ramp!
        let m = 5, theta = 30, mu = 0.15, Fk = 0, g = 9.8;
        let showDecomp = true, autoLoop = false;
        let sNorm = 0.88; // 0 = foot of ramp, 1 = top of ramp (normalized safe travel range)
        let vel = 0;      // m/s along incline upward (+), downward (-)
        let simT = 0;
        const pxPerM = 58; // realistic scale for ramp length
        let lastLen = 460;
        const bw = 54, bh = 36;

        api.addSlider({ label: __t('s.34014413'), min: 1, max: 15, step: 0.5, value: m, unit: 'kg', onChange: v => m = v });
        api.addSlider({ label: __t('s.fd009f80'), min: 5, max: 60, step: 1, value: theta, unit: '°', decimals: 0, onChange: v => theta = v });
        api.addSlider({ label: __t('s.3cb7521c'), min: 0, max: 0.8, step: 0.02, value: mu, onChange: v => mu = v });
        api.addSlider({ label: __t('s.a7c57f0d'), min: 0, max: 140, step: 1, value: Fk, unit: 'N', decimals: 0, onChange: v => Fk = v });
        api.addToggle({ label: __t('s.0ba0d23f'), checked: true, onChange: v => showDecomp = v });
        api.addToggle({ label: __t('s.03f6e9b5'), checked: false, onChange: v => autoLoop = v });
        api.addReadout('Px', __t('s.ea9bcd9c'));
        api.addReadout('Py', __t('s.861ce363'));
        api.addReadout('Fms', __t('s.c2b27308'));
        api.addReadout('a', __t('s.be08e2d0'));
        api.addReadout('v', __t('s.97c4a721'));

        function calc(vCurr) {
          const rad = deg2rad(theta), P = m * g, Px = P * Math.sin(rad), N = P * Math.cos(rad), FmsMax = mu * N;
          let Fms = 0, a = 0, state = __t('s.9fe59d4b');
          if (Math.abs(vCurr) > 0.03) {
            const dir = vCurr > 0 ? 1 : -1;
            Fms = -dir * FmsMax;
            a = (Fk - Px + Fms) / m;
            state = dir > 0 ? __t('s.e4427d95') : __t('s.75f9780c');
          } else {
            const Fnet = Fk - Px;
            if (Math.abs(Fnet) <= FmsMax) {
              Fms = -Fnet; a = 0; state = __t('s.c85c3522');
            } else if (Fnet > 0) {
              Fms = -FmsMax; a = (Fnet - FmsMax) / m; state = __t('s.cc0b4078');
            } else {
              Fms = FmsMax; a = (Fnet + FmsMax) / m; state = __t('s.75f9780c');
            }
          }
          return { P, Px, N, FmsMax, Fms, a, state };
        }

        return {
          reset() { sNorm = 0.88; vel = 0; simT = 0; },
          update(dt) {
            simT += dt;
            const steps = 4;
            const sub = dt / steps;
            const sMin = bw * 0.5 + 10; // flush against rubber bumper at foot
            const sMax = Math.max(sMin + 60, lastLen - bw * 0.5 - 8);
            const span = sMax - sMin;

            for (let k = 0; k < steps; k++) {
              const c = calc(vel);
              // Stop at bottom bumper / top stop
              if (sNorm <= 0 && c.a <= 0 && vel <= 0) {
                sNorm = 0; vel = 0;
                if (autoLoop && simT > 0.6) { sNorm = 0.90; vel = 0; simT = 0; }
                break;
              }
              if (sNorm >= 1 && c.a >= 0 && vel >= 0) {
                sNorm = 1; vel = 0;
                break;
              }
              const prevV = vel;
              vel += c.a * sub;
              // Prevent friction from reversing velocity past zero when net driving force <= FmsMax
              if (prevV * vel < 0 && Math.abs(Fk - c.Px) <= c.FmsMax) {
                vel = 0;
              }
              sNorm += (vel * sub * pxPerM) / span;
              if (sNorm <= 0) {
                sNorm = 0;
                vel = 0;
                simT = 0;
              } else if (sNorm >= 1) {
                sNorm = 1;
                vel = 0;
              }
            }
          },
          draw(ctx, w, h) {
            const col = C(), c = calc(vel);
            drawGrid(ctx, 0, 0, w, h, 40);
            const rad = deg2rad(theta);
            const baseY = h * 0.80;
            const maxH = h * 0.52;
            const len = Math.min(w * 0.72, 490, maxH / Math.max(0.18, Math.sin(rad)));
            lastLen = len;
            const x1 = w * 0.5 - (len * Math.cos(rad)) * 0.5;
            const y1 = baseY;
            const x2 = x1 + len * Math.cos(rad);
            const y2 = y1 - len * Math.sin(rad);

            // 1. Realistic horizontal ground floor with subtle hatching
            ctx.save();
            ctx.strokeStyle = col.light ? '#475569' : '#64748b';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(20, y1);
            ctx.lineTo(w - 20, y1);
            ctx.stroke();
            ctx.strokeStyle = col.light ? 'rgba(71,85,105,0.22)' : 'rgba(148,163,184,0.18)';
            ctx.lineWidth = 1.2;
            for (let gx = 24; gx < w - 20; gx += 16) {
              ctx.beginPath(); ctx.moveTo(gx, y1); ctx.lineTo(gx - 8, y1 + 9); ctx.stroke();
            }
            ctx.restore();

            // 2. Realistic wooden/slate ramp body with subtle gradient & bevel
            ctx.save();
            const rampGrad = ctx.createLinearGradient(x1, y2, x2, y1);
            if (col.light) {
              rampGrad.addColorStop(0, '#e2e8f0');
              rampGrad.addColorStop(1, '#cbd5e1');
            } else {
              rampGrad.addColorStop(0, '#1e293b');
              rampGrad.addColorStop(1, '#0f172a');
            }
            ctx.fillStyle = rampGrad;
            ctx.strokeStyle = col.light ? '#64748b' : '#475569';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x2, y1); ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Support pillar lines inside ramp for realistic lab look
            ctx.strokeStyle = col.light ? 'rgba(100,116,139,0.22)' : 'rgba(148,163,184,0.12)';
            ctx.lineWidth = 1.2;
            for (let f = 0.35; f < 0.9; f += 0.28) {
              const px = x1 + len * f * Math.cos(rad);
              const py = y1 - len * f * Math.sin(rad);
              ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, y1); ctx.stroke();
            }

            // Surface roughness strip along incline (visually scales with μ)
            ctx.strokeStyle = mu < 0.02
              ? (col.light ? '#0ea5e9' : '#38bdf8')
              : (col.light ? '#b45309' : '#d97706');
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            if (mu >= 0.04) {
              const nTicks = Math.round(clamp(mu * 48, 4, 34));
              ctx.strokeStyle = col.light ? 'rgba(180,83,9,0.55)' : 'rgba(251,191,36,0.45)';
              ctx.lineWidth = 1.2;
              for (let i = 1; i < nTicks; i++) {
                const s = (i / nTicks) * len;
                const tx = x1 + s * Math.cos(rad), ty = y1 - s * Math.sin(rad);
                ctx.beginPath();
                ctx.moveTo(tx, ty);
                ctx.lineTo(tx + Math.sin(rad) * 4, ty + Math.cos(rad) * 4);
                ctx.stroke();
              }
            }
            ctx.restore();

            // 3. Rubber stopper / bumper flush at the foot of the ramp
            ctx.save();
            ctx.translate(x1, y1);
            ctx.rotate(-rad);
            ctx.fillStyle = '#334155';
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1;
            drawRoundRect(ctx, -2, -24, 10, 24, 2);
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Angle arc θ
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(x1, y1, 46, -rad, 0); ctx.stroke();
            drawLabel(ctx, `θ = ${theta}°`, x1 + 58, y1 - 12, col.amber, false, 'left');

            // 4. Block position along ramp (exact flush contact at foot when sNorm === 0)
            const sMin = bw * 0.5 + 10;
            const sMax = Math.max(sMin + 60, len - bw * 0.5 - 8);
            const midS = sMin + sNorm * (sMax - sMin);
            const bx = x1 + midS * Math.cos(rad), by = y1 - midS * Math.sin(rad);

            // Subtle motion trail when sliding quickly
            if (Math.abs(vel) > 0.35) {
              const trailDir = vel > 0 ? -1 : 1; // behind block
              ctx.save();
              ctx.strokeStyle = col.cyan;
              ctx.globalAlpha = clamp(Math.abs(vel) * 0.12, 0.12, 0.42);
              ctx.lineWidth = 1.8;
              ctx.lineCap = 'round';
              for (const off of [8, 18, 28]) {
                const lx = bx - off * Math.sin(rad) + trailDir * 30 * Math.cos(rad);
                const ly = by - off * Math.cos(rad) - trailDir * 30 * Math.sin(rad);
                const lx2 = lx + trailDir * clamp(Math.abs(vel) * 14, 14, 48) * Math.cos(rad);
                const ly2 = ly - trailDir * clamp(Math.abs(vel) * 14, 14, 48) * Math.sin(rad);
                ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx2, ly2); ctx.stroke();
              }
              ctx.restore();
            }

            // Draw block rotated neatly on ramp
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(-rad);
            // Contact shadow
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(-bw / 2 + 2, -3, bw, 4);
            drawMetallicBlock(ctx, -bw / 2, -bh, bw, bh, `${m} kg`, '#2563eb');
            ctx.restore();

            // Center of mass in world coords
            const ox = bx - (bh / 2) * Math.sin(rad);
            const oy = by - (bh / 2) * Math.cos(rad);
            const sc = clamp(92 / Math.max(c.P, 35), 0.72, 1.45);
            const pxEndX = ox - c.Px * sc * Math.cos(rad);
            const pxEndY = oy + c.Px * sc * Math.sin(rad);
            const pyEndX = ox + c.N * sc * Math.sin(rad);
            const pyEndY = oy + c.N * sc * Math.cos(rad);
            const pEndX = ox, pEndY = oy + c.P * sc;

            if (showDecomp) {
              ctx.save();
              ctx.strokeStyle = col.dim; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(ox - 85 * Math.cos(rad), oy + 85 * Math.sin(rad));
              ctx.lineTo(ox + 85 * Math.cos(rad), oy - 85 * Math.sin(rad));
              ctx.moveTo(ox - 85 * Math.sin(rad), oy - 85 * Math.cos(rad));
              ctx.lineTo(ox + 85 * Math.sin(rad), oy + 85 * Math.cos(rad));
              ctx.stroke();
              ctx.strokeStyle = col.coral; ctx.globalAlpha = 0.50;
              ctx.beginPath();
              ctx.moveTo(pEndX, pEndY); ctx.lineTo(pxEndX, pxEndY);
              ctx.moveTo(pEndX, pEndY); ctx.lineTo(pyEndX, pyEndY);
              ctx.stroke();
              ctx.restore();
              drawArrow(ctx, ox, oy, pxEndX, pxEndY, '#ea580c', 2.2, 7, `Pₓ (${fmt(c.Px,1)}N)`, true);
              drawArrow(ctx, ox, oy, pyEndX, pyEndY, '#7c3aed', 2.2, 7, `Pᵧ (${fmt(c.N,1)}N)`, true);
            }

            drawArrow(ctx, ox, oy, pEndX, pEndY, col.coral, 2.6, 8, `P (${fmt(c.P,0)}N)`, true);
            drawArrow(ctx, ox, oy, ox - c.N * sc * Math.sin(rad), oy - c.N * sc * Math.cos(rad), col.cyan, 2.5, 8, `N (${fmt(c.N,1)}N)`, true);
            if (Fk > 0) drawArrow(ctx, ox, oy, ox + Fk * sc * Math.cos(rad), oy - Fk * sc * Math.sin(rad), col.emerald || '#10b981', 2.5, 8, `Fₖ (${fmt(Fk,0)}N)`, true);
            if (Math.abs(c.Fms) > 0.2) drawArrow(ctx, ox, oy, ox + c.Fms * sc * Math.cos(rad), oy - c.Fms * sc * Math.sin(rad), col.amber, 2.5, 8, `Fₘₛ (${fmt(Math.abs(c.Fms),1)}N)`, true);

            // Velocity indicator floating cleanly above block when moving
            if (Math.abs(vel) > 0.08) {
              const vTopX = ox - (bh * 0.95) * Math.sin(rad);
              const vTopY = oy - (bh * 0.95) * Math.cos(rad);
              const vLen = clamp(Math.abs(vel) * 20, 22, 76) * Math.sign(vel);
              drawArrow(ctx, vTopX, vTopY, vTopX + vLen * Math.cos(rad), vTopY - vLen * Math.sin(rad), col.accent, 2.3, 7, `v = ${fmt(Math.abs(vel), 2)} m/s`, true);
            }

            const dispState = sNorm <= 0 && Math.abs(vel) < 0.03 ? __t('s.0d5c9b9a') : c.state;
            api.setReadout('Px', `${fmt(c.Px)} N`, '#ea580c');
            api.setReadout('Py', `${fmt(c.N)} N`, '#7c3aed');
            api.setReadout('Fms', `${fmt(Math.abs(c.Fms))} N`, col.amber);
            api.setReadout('a', `${fmt(c.a)} m/s²`, col.blue || col.cyan);
            api.setReadout('v', `${fmt(Math.abs(vel), 2)} m/s`, col.accent);
            api.setStatus(__t('s.7116b51c', dispState, fmt(c.Px,1), fmt(c.FmsMax,1), fmt(c.a), sNorm <= 0 ? __t('s.e8022eab') : ''));
          }
        };
      }
    },
    {
      id: 'atwood', grade: '10', topic: __t('s.ea4e1150'),
      title: __t('s.8d5fd517'),
      hint: __t('s.68fa9767'),
      formulas: ['a = (m₂ − m₁)·g / (m₁ + m₂)', 'T = m₁(g + a) = m₂(g − a)', __t('s.311f2bef')],
      guide: __t('s.d44e787e'),
      create(api) {
        let m1 = 2.0, m2 = 4.0, g = 9.8, fAxis = 0;
        let showForces = true, autoLoop = false;
        let disp = 0;   // displacement in meters: + means m2 goes down & m1 goes up
        let vel = 0;    // m/s
        let restTimer = 0;
        const pxPerM = 78;

        api.addSlider({ label: __t('s.6e7d8327'), min: 0.5, max: 10, step: 0.5, value: m1, unit: 'kg', onChange: v => m1 = v });
        api.addSlider({ label: __t('s.9ac7b838'), min: 0.5, max: 10, step: 0.5, value: m2, unit: 'kg', onChange: v => m2 = v });
        api.addSlider({ label: __t('s.2a619a16'), min: 1.6, max: 15, step: 0.1, value: g, unit: 'm/s²', onChange: v => g = v });
        api.addSlider({ label: __t('s.960302a1'), min: 0, max: 25, step: 0.5, value: fAxis, unit: 'N', onChange: v => fAxis = v });
        api.addToggle({ label: __t('s.c31af55f'), checked: true, onChange: v => showForces = v });
        api.addToggle({ label: __t('s.1d2434c7'), checked: false, onChange: v => autoLoop = v });
        api.addReadout('a', __t('s.34f6f966'));
        api.addReadout('T', __t('s.95b73438'));
        api.addReadout('Faxis', __t('s.ca4834dd'));
        api.addReadout('v', __t('s.e2cc5ed6'));

        function calc(vCurr) {
          const P1 = m1 * g, P2 = m2 * g;
          const drive = P2 - P1; // + means m2 heavier -> tends to go down
          let a = 0, T = P1, state = __t('s.9fe59d4b');
          if (Math.abs(vCurr) > 0.02) {
            const dir = vCurr > 0 ? 1 : -1;
            const Fnet = drive - dir * fAxis;
            a = Fnet / (m1 + m2);
            T = m1 * (g + a);
            state = dir > 0 ? __t('s.be49fcb2') : __t('s.2c1b98a4');
          } else {
            if (Math.abs(drive) <= fAxis) {
              a = 0;
              T = (P1 + P2) * 0.5;
              state = m1 === m2 ? __t('s.f5bf9e9a') : __t('s.6721e8d8');
            } else {
              const dir = drive > 0 ? 1 : -1;
              a = (drive - dir * fAxis) / (m1 + m2);
              T = m1 * (g + a);
              state = dir > 0 ? __t('s.be49fcb2') : __t('s.2c1b98a4');
            }
          }
          return { P1, P2, a, T: Math.max(0, T), Faxis: Math.max(0, 2 * T), state };
        }

        return {
          reset() { disp = 0; vel = 0; restTimer = 0; },
          update(dt) {
            const maxDisp = 1.45; // meters before hitting floor / pulley
            const c = calc(vel);
            if ((disp >= maxDisp && c.a >= 0 && vel >= 0) || (disp <= -maxDisp && c.a <= 0 && vel <= 0)) {
              vel = 0;
              restTimer += dt;
              if (autoLoop && restTimer > 0.9) { disp = 0; vel = 0; restTimer = 0; }
              return;
            }
            const prevV = vel;
            vel += c.a * dt;
            if (prevV * vel < 0 && Math.abs(c.P2 - c.P1) <= fAxis) vel = 0;
            disp += vel * dt;
            if (disp >= maxDisp) { disp = maxDisp; vel = 0; restTimer = 0; }
            if (disp <= -maxDisp) { disp = -maxDisp; vel = 0; restTimer = 0; }
          },
          draw(ctx, w, h) {
            const col = C(), c = calc(vel);
            drawGrid(ctx, 0, 0, w, h, 40);

            const px = w * 0.5;
            const beamY = 44;
            const pulleyR = 46;
            const py = beamY + 56;
            const floorY = h - 42;
            const baseRopeLen = (floorY - py) * 0.52;
            const s1 = clamp(34 + m1 * 3.0, 38, 62); // block 1 size
            const s2 = clamp(34 + m2 * 3.0, 38, 62); // block 2 size

            // Clamp visual pixel displacement so neither block passes through floor or pulley
            const maxDown1 = floorY - (py + baseRopeLen) - s1;
            const maxUp1 = (py + baseRopeLen) - (py + pulleyR + 22);
            const maxDown2 = floorY - (py + baseRopeLen) - s2;
            const maxUp2 = (py + baseRopeLen) - (py + pulleyR + 22);
            const pxLimPos = Math.min(maxDown2, maxUp1);
            const pxLimNeg = Math.min(maxDown1, maxUp2);
            const dyPx = clamp(disp * pxPerM, -pxLimNeg, pxLimPos);

            const yTop1 = py + baseRopeLen - dyPx; // m1 moves UP when disp > 0
            const yTop2 = py + baseRopeLen + dyPx; // m2 moves DOWN when disp > 0
            const x1 = px - pulleyR;
            const x2 = px + pulleyR;

            // 1. Ceiling support beam with hatching
            ctx.save();
            ctx.strokeStyle = col.light ? '#475569' : '#64748b';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(px - 150, beamY); ctx.lineTo(px + 150, beamY); ctx.stroke();
            ctx.strokeStyle = col.light ? 'rgba(71,85,105,0.28)' : 'rgba(148,163,184,0.22)';
            ctx.lineWidth = 1.2;
            for (let gx = px - 144; gx <= px + 144; gx += 14) {
              ctx.beginPath(); ctx.moveTo(gx, beamY); ctx.lineTo(gx + 7, beamY - 9); ctx.stroke();
            }
            // Floor line with hatching
            ctx.strokeStyle = col.light ? '#475569' : '#64748b';
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(28, floorY); ctx.lineTo(w - 28, floorY); ctx.stroke();
            ctx.strokeStyle = col.light ? 'rgba(71,85,105,0.22)' : 'rgba(148,163,184,0.18)';
            ctx.lineWidth = 1.2;
            for (let gx = 32; gx < w - 28; gx += 16) {
              ctx.beginPath(); ctx.moveTo(gx, floorY); ctx.lineTo(gx - 8, floorY + 9); ctx.stroke();
            }
            ctx.restore();

            // 2. Pulley hanger bracket
            ctx.save();
            ctx.fillStyle = col.light ? '#64748b' : '#475569';
            ctx.strokeStyle = col.light ? '#334155' : '#94a3b8';
            ctx.lineWidth = 1.6;
            drawRoundRect(ctx, px - 8, beamY, 16, py - beamY + 6, 4);
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // 3. Taut rope wrapping smoothly over pulley groove
            ctx.save();
            ctx.strokeStyle = col.light ? '#334155' : '#e2e8f0';
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x1, yTop1);
            ctx.lineTo(x1, py);
            ctx.arc(px, py, pulleyR, Math.PI, 0, false);
            ctx.lineTo(x2, yTop2);
            ctx.stroke();
            ctx.restore();

            // 4. Realistic rotating grooved pulley wheel
            const wheelAng = disp * pxPerM / pulleyR;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(wheelAng);
            const pGrad = ctx.createRadialGradient(-8, -8, 6, 0, 0, pulleyR - 3);
            if (col.light) {
              pGrad.addColorStop(0, '#f8fafc');
              pGrad.addColorStop(0.7, '#cbd5e1');
              pGrad.addColorStop(1, '#64748b');
            } else {
              pGrad.addColorStop(0, '#64748b');
              pGrad.addColorStop(0.7, '#334155');
              pGrad.addColorStop(1, '#1e293b');
            }
            ctx.fillStyle = pGrad;
            ctx.strokeStyle = col.light ? '#475569' : '#94a3b8';
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(0, 0, pulleyR - 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Spokes
            ctx.strokeStyle = col.light ? 'rgba(51,65,85,0.45)' : 'rgba(203,213,225,0.35)';
            ctx.lineWidth = 2.5;
            for (let i = 0; i < 6; i++) {
              const a = (i * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
              ctx.lineTo(Math.cos(a) * (pulleyR - 8), Math.sin(a) * (pulleyR - 8));
              ctx.stroke();
            }
            // Inner axle bolt
            ctx.fillStyle = col.amber;
            ctx.strokeStyle = col.light ? '#78350f' : '#fef3c7';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();

            // 5. Hanging blocks m1 (left, blue) & m2 (right, coral) with hook rings
            const drawBlockHook = (cx, yTop, sz, label, color) => {
              // Hook ring
              ctx.save();
              ctx.strokeStyle = col.light ? '#475569' : '#cbd5e1';
              ctx.lineWidth = 2.2;
              ctx.beginPath(); ctx.arc(cx, yTop + 4, 5, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
              // Soft floor shadow proportional to height above floor
              const distFloor = Math.max(0, floorY - (yTop + 8 + sz));
              if (distFloor < 70) {
                ctx.fillStyle = `rgba(0,0,0,${(1 - distFloor / 70) * 0.28})`;
                ctx.beginPath(); ctx.ellipse(cx, floorY + 2, sz * 0.48, 4, 0, 0, Math.PI * 2); ctx.fill();
              }
              drawMetallicBlock(ctx, cx - sz / 2, yTop + 8, sz, sz, label, color);
              ctx.restore();
            };
            drawBlockHook(x1, yTop1, s1, `${fmt(m1,1)} kg`, '#2563eb');
            drawBlockHook(x2, yTop2, s2, `${fmt(m2,1)} kg`, '#e11d48');

            // Sub-labels m1, m2
            drawLabel(ctx, 'm₁', x1 - s1 * 0.5 - 16, yTop1 + 8 + s1 * 0.5, col.light ? '#1d4ed8' : '#93c5fd', false, 'right');
            drawLabel(ctx, 'm₂', x2 + s2 * 0.5 + 16, yTop2 + 8 + s2 * 0.5, col.light ? '#be123c' : '#fda4af', false, 'left');

            // 6. Force vectors (P1, P2, T, F_axis)
            const maxF = Math.max(c.P1, c.P2, c.T, 10);
            const fSc = clamp(82 / maxF, 0.7, 2.2);
            if (showForces) {
              const cy1 = yTop1 + 8 + s1 * 0.5;
              const cy2 = yTop2 + 8 + s2 * 0.5;
              // Tension T upward along string
              const tLen = clamp(c.T * fSc, 22, 82);
              drawArrow(ctx, x1, yTop1 + 4, x1, yTop1 + 4 - tLen, col.cyan, 2.5, 8, `T (${fmt(c.T,1)}N)`, true);
              drawArrow(ctx, x2, yTop2 + 4, x2, yTop2 + 4 - tLen, col.cyan, 2.5, 8, `T (${fmt(c.T,1)}N)`, true);
              // Weight P1, P2 downward
              const p1Len = clamp(c.P1 * fSc, 22, 88);
              const p2Len = clamp(c.P2 * fSc, 22, 88);
              drawArrow(ctx, x1, cy1 + s1 * 0.35, x1, cy1 + s1 * 0.35 + p1Len, col.coral, 2.6, 8, `P₁ (${fmt(c.P1,1)}N)`, true);
              drawArrow(ctx, x2, cy2 + s2 * 0.35, x2, cy2 + s2 * 0.35 + p2Len, col.coral, 2.6, 8, `P₂ (${fmt(c.P2,1)}N)`, true);
              // Pulley axle load arrow
              drawArrow(ctx, px, py + 8, px, py + 8 + clamp(c.Faxis * fSc * 0.48, 22, 56), col.amber, 2.5, 8, __t('s.92e305f6', fmt(c.Faxis,1)), true);
            }

            // Velocity indicator beside blocks when moving
            if (Math.abs(vel) > 0.05) {
              const dir = vel > 0 ? 1 : -1;
              const vLen = clamp(Math.abs(vel) * 16, 18, 54);
              drawArrow(ctx, x1 - s1 * 0.5 - 38, yTop1 + 8 + s1 * 0.5, x1 - s1 * 0.5 - 38, yTop1 + 8 + s1 * 0.5 - dir * vLen, col.emerald || '#10b981', 2.2, 7, 'v', true);
              drawArrow(ctx, x2 + s2 * 0.5 + 38, yTop2 + 8 + s2 * 0.5, x2 + s2 * 0.5 + 38, yTop2 + 8 + s2 * 0.5 + dir * vLen, col.emerald || '#10b981', 2.2, 7, 'v', true);
            }

            const hitFloor = Math.abs(disp) >= 1.449 && Math.abs(vel) < 0.02;
            const statusText = hitFloor ? __t('s.cb24d996') : c.state;
            api.setReadout('a', `${fmt(c.a)} m/s²`, col.accent);
            api.setReadout('T', `${fmt(c.T, 2)} N`, col.cyan);
            api.setReadout('Faxis', `${fmt(c.Faxis, 2)} N`, col.amber);
            api.setReadout('v', `${fmt(Math.abs(vel), 2)} m/s`, col.emerald || '#10b981');
            api.setStatus(__t('s.9d69d8e6', statusText, fmt(c.P1,1), fmt(c.P2,1), fmt(c.a), fmt(c.T,1)));
          }
        };
      }
    },
    {
      id: 'drag', grade: '10', topic: __t('s.ea4e1150'),
      title: __t('s.e3bdbe49'),
      hint: __t('s.d5a3ae22'),
      formulas: ['F<sub>c</sub> = ½ρC<sub>d</sub>Sv²', 'a = g − F<sub>c</sub> / m', 'v<sub>gh</sub> = √(2mg / ρC<sub>d</sub>S)'],
      guide: __t('s.30ac94d4'),
      create(api) {
        let m = 2, S1 = 0.05, Cd1 = 0.47, S2 = 0.45, Cd2 = 1.2, rho = 1.225, g = 9.8;
        let t = 0, y1 = 0, v1 = 0, y2 = 0, v2 = 0, hist = [];
        api.addSlider({ label: __t('s.83cfacdb'), min: 0.5, max: 10, step: 0.5, value: m, unit: 'kg', onChange: v => { m = v; reset(); } });
        api.addSlider({ label: __t('s.41f2af95'), min: 0.02, max: 0.5, step: 0.01, value: S1, unit: 'm²', onChange: v => { S1 = v; reset(); } });
        api.addSlider({ label: __t('s.1c898c80'), min: 0.05, max: 1.0, step: 0.05, value: S2, unit: 'm²', onChange: v => { S2 = v; reset(); } });
        api.addButtons([{ label: __t('s.b90bc055'), primary: true, onClick: () => reset() }]);
        api.addReadout('vg1', __t('s.c7f2017d'));
        api.addReadout('vg2', __t('s.99a02266'));
        api.addReadout('v1', __t('s.ac5b3e2b'));
        api.addReadout('v2', __t('s.3e6497e4'));
        function reset() { t = 0; y1 = 0; v1 = 0; y2 = 0; v2 = 0; hist = []; }
        return {
          reset,
          update(dt) {
            const sub = 4, hdt = dt / sub;
            for (let i = 0; i < sub; i++) {
              const a1 = g - 0.5 * rho * Cd1 * S1 * v1 * v1 / m;
              const a2 = g - 0.5 * rho * Cd2 * S2 * v2 * v2 / m;
              v1 += a1 * hdt; y1 += v1 * hdt;
              v2 += a2 * hdt; y2 += v2 * hdt;
              t += hdt;
            }
            hist.push({ t, v1, v2 });
            if (t > 12) reset();
          },
          draw(ctx, w, h) {
            const col = C();
            const vg1 = Math.sqrt(2 * m * g / (rho * Cd1 * S1));
            const vg2 = Math.sqrt(2 * m * g / (rho * Cd2 * S2));
            // Left drop shaft
            const shaftW = Math.min(260, w * 0.42);
            drawBoxPanel(ctx, 18, 18, shaftW, h - 36, __t('s.36f6cdf6'));
            const mapY = y => 54 + (Math.min(120, y) / 120) * (h - 96);
            const x1 = 18 + shaftW * 0.32, x2 = 18 + shaftW * 0.72;
            ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(x1, 50); ctx.lineTo(x1, h - 36); ctx.moveTo(x2, 50); ctx.lineTo(x2, h - 36); ctx.stroke();
            // Force magnitudes for live vector arrows
            const Pval = m * g;
            const Fc1 = 0.5 * rho * Cd1 * S1 * v1 * v1;
            const Fc2 = 0.5 * rho * Cd2 * S2 * v2 * v2;
            const fScale = Math.min(54, 420 / Math.max(10, Pval)) / Math.max(1, Pval) * Pval;
            const pLen = clamp(Pval * (48 / Math.max(Pval, 15)), 24, 56);
            const fc1Len = clamp((Fc1 / Pval) * pLen, 0, pLen * 1.05);
            const fc2Len = clamp((Fc2 / Pval) * pLen, 0, pLen * 1.05);

            // Object 1 (Newton's Apple) + P & Fc1 vectors
            const py1 = mapY(y1);
            drawApple(ctx, x1, py1, 12 + S1 * 12);
            drawArrow(ctx, x1, py1 + 6, x1, py1 + 6 + pLen, col.coral, 2.3, 7, `P`, true);
            if (fc1Len > 3) drawArrow(ctx, x1, py1 - 6, x1, py1 - 6 - fc1Len, col.cyan, 2.3, 7, 'Fc₁', true);
            drawLabel(ctx, __t('s.0e045592'), x1, py1 - fc1Len - 26, col.coral, false, 'center');

            // Object 2 (Real Parachute) + P & Fc2 vectors
            const py2 = mapY(y2);
            const pw = 36 + S2 * 34;
            drawParachute(ctx, x2, py2, pw);
            drawArrow(ctx, x2, py2 + 18, x2, py2 + 18 + pLen, col.coral, 2.3, 7, `P`, true);
            if (fc2Len > 3) drawArrow(ctx, x2, py2 - 14, x2, py2 - 14 - fc2Len, col.emerald || '#059669', 2.3, 7, 'Fc₂', true);
            drawLabel(ctx, __t('s.70e7fcdb'), x2, py2 - pw * 0.5 - Math.max(14, fc2Len - 12), col.cyan, false, 'center');

            // Right graph v(t)
            const gx = 34 + shaftW, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.c4687063'));
            const ox = gx + 48, oy = h - 54, plotW = gw - 68, plotH = h - 108;
            drawAxes(ctx, ox, oy, plotW, plotH, 't (s)', 'v (m/s)');
            const vMax = Math.max(vg1, vg2, 10) * 1.1;
            const tMax = 12;
            const mx = tt => ox + (tt / tMax) * (plotW - 10);
            const my = vv => oy - (vv / vMax) * (plotH - 10);
            // Asymptotes (terminal velocity dashed lines)
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = col.cyan; ctx.beginPath(); ctx.moveTo(ox, my(vg1)); ctx.lineTo(ox + plotW - 10, my(vg1)); ctx.stroke();
            ctx.strokeStyle = col.coral; ctx.beginPath(); ctx.moveTo(ox, my(vg2)); ctx.lineTo(ox + plotW - 10, my(vg2)); ctx.stroke();
            ctx.setLineDash([]);
            // Full continuous theoretical v(t) curves (never cut off!)
            const drawFullCurve = (vg, color) => {
              ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.28; ctx.lineWidth = 2; ctx.beginPath();
              for (let i = 0; i <= 120; i++) {
                const tt = (i / 120) * tMax;
                const vv = vg * Math.tanh((g * tt) / vg);
                i === 0 ? ctx.moveTo(mx(tt), my(vv)) : ctx.lineTo(mx(tt), my(vv));
              }
              ctx.stroke(); ctx.restore();
            };
            drawFullCurve(vg1, col.cyan);
            drawFullCurve(vg2, col.coral);
            // Solid traced live curve up to current t
            const drawLiveCurve = (vg, color) => {
              const curT = clamp(t, 0, tMax);
              ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.beginPath();
              for (let i = 0; i <= 100; i++) {
                const tt = (i / 100) * curT;
                const vv = vg * Math.tanh((g * tt) / vg);
                i === 0 ? ctx.moveTo(mx(tt), my(vv)) : ctx.lineTo(mx(tt), my(vv));
              }
              ctx.stroke();
              const cv = vg * Math.tanh((g * curT) / vg);
              ctx.fillStyle = color; ctx.beginPath(); ctx.arc(mx(curT), my(cv), 5, 0, Math.PI * 2); ctx.fill();
            };
            drawLiveCurve(vg1, col.cyan);
            drawLiveCurve(vg2, col.coral);
            // Axis ticks
            ctx.fillStyle = col.dim; ctx.font = '10px monospace'; ctx.textAlign = 'center';
            for (let tt = 2; tt <= tMax; tt += 2) ctx.fillText(tt + 's', mx(tt), oy + 14);
            api.setReadout('vg1', `${fmt(vg1)} m/s`, col.cyan);
            api.setReadout('vg2', `${fmt(vg2)} m/s`, col.coral);
            api.setReadout('v1', `${fmt(v1)} m/s`);
            api.setReadout('v2', `${fmt(v2)} m/s`);
            api.setStatus(__t('s.3de4c4e7', S1, fmt(vg1), S2, fmt(vg2)));
          }
        };
      }
    },
    {
      id: 'lever', grade: '10', topic: __t('s.ea4e1150'),
      title: __t('s.bc6a2402'),
      hint: __t('s.214f1455'),
      formulas: ['M = F · d = m · g · d', __t('s.6a51ec4e')],
      guide: __t('s.e294897b'),
      create(api) {
        let mL = 4, dL = 3, mR = 2, dR = 6, mL2 = 0, dL2 = 1, g = 10, ang = 0, angV = 0, maxAng = 0.25, showComp = true;
        api.addSlider({ label: __t('s.6297097e'), min: 0, max: 10, step: 0.5, value: mL, unit: 'kg', onChange: v => mL = v });
        api.addSlider({ label: __t('s.f6ff3f77'), min: 1, max: 6, step: 0.5, value: dL, unit: 'm', onChange: v => dL = v });
        api.addSlider({ label: __t('s.4dd1d618'), min: 0, max: 10, step: 0.5, value: mL2, unit: 'kg', onChange: v => mL2 = v });
        api.addSlider({ label: __t('s.6253db91'), min: 0, max: 10, step: 0.5, value: mR, unit: 'kg', onChange: v => mR = v });
        api.addSlider({ label: __t('s.7c87c533'), min: 1, max: 6, step: 0.5, value: dR, unit: 'm', onChange: v => dR = v });
        api.addToggle({ label: __t('s.620a9f92'), checked: true, onChange: v => showComp = v });
        api.addReadout('ML', __t('s.0bf8fade'));
        api.addReadout('MR', __t('s.a1e01831'));
        api.addReadout('diff', __t('s.f37e9e31'));
        api.addReadout('state', __t('s.e03c1401'));
        return {
          reset() { ang = 0; angV = 0; },
          update(dt) {
            const cosA = Math.cos(ang);
            const ML = (mL * dL + mL2 * dL2) * g * cosA;
            const MR = mR * dR * g * cosA;
            const torque = MR - ML;
            if (Math.abs(torque) < 0.2 && Math.abs(angV) < 0.02) {
              angV *= 0.85;
            } else {
              const acc = torque * 0.012 - angV * 3.8;
              angV += acc * dt;
            }
            ang += angV * dt;
            // Ground stop constraint!
            if (ang >= maxAng) { ang = maxAng; if (angV > 0) angV = 0; }
            if (ang <= -maxAng) { ang = -maxAng; if (angV < 0) angV = 0; }
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w / 2, unit = Math.min((w - 110) / 13, 50);
            const halfLen = 6.4 * unit;
            const fulcrumH = 82;
            const groundY = Math.min(h - 46, h * 0.66 + 18);
            const cy = groundY - fulcrumH;
            maxAng = Math.asin(clamp((fulcrumH - 9) / halfLen, 0.12, 0.42));

            // Solid ground base to physically stop beam rotation
            ctx.fillStyle = col.light ? '#cbd5e1' : '#1e293b';
            ctx.fillRect(20, groundY, w - 40, 26);
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(20, groundY); ctx.lineTo(w - 20, groundY); ctx.stroke();
            // Ground diagonal hatch
            ctx.strokeStyle = col.dim; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
            for (let hx = 28; hx < w - 24; hx += 18) {
              ctx.beginPath(); ctx.moveTo(hx, groundY); ctx.lineTo(hx - 10, groundY + 12); ctx.stroke();
            }
            ctx.globalAlpha = 1;
            drawLabel(ctx, __t('s.f0d55e8a'), w - 34, groundY + 18, col.dim, false, 'right');

            // Fulcrum triangle resting on ground
            ctx.fillStyle = '#475569';
            ctx.beginPath(); ctx.moveTo(cx, cy + 2); ctx.lineTo(cx - 28, groundY); ctx.lineTo(cx + 28, groundY); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, Math.PI * 2); ctx.fill();

            // Draw beam rotated
            ctx.save();
            ctx.translate(cx, cy); ctx.rotate(ang);
            drawRoundRect(ctx, -halfLen, -8, halfLen * 2, 16, 6);
            ctx.fillStyle = col.panel; ctx.fill(); ctx.strokeStyle = col.accent; ctx.lineWidth = 2; ctx.stroke();
            ctx.font = '11px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center';
            for (let i = -6; i <= 6; i++) {
              ctx.beginPath(); ctx.moveTo(i * unit, -8); ctx.lineTo(i * unit, i === 0 ? 10 : 3); ctx.stroke();
              if (i !== 0) ctx.fillText(Math.abs(i), i * unit, -16);
            }
            // Draw brass weights sitting on top of the beam
            const drawWeightBody = (d, m) => {
              if (m <= 0) return;
              const x = d * unit, s = 22 + m * 2.5;
              drawBrassWeight(ctx, x, -8 - s, s, `${m}kg`);
            };
            drawWeightBody(-dL, mL);
            drawWeightBody(-dL2, mL2);
            drawWeightBody(dR, mR);
            ctx.restore();

            // Draw TRUE VERTICAL gravity vectors P in WORLD coordinates (never rotated!)
            const drawWorldForce = (d, m, color, lbl) => {
              if (m <= 0) return;
              const xLocal = d * unit;
              const wx = cx + xLocal * Math.cos(ang);
              const wy = cy + xLocal * Math.sin(ang);
              const len = 24 + m * 5.2;
              // Always straight DOWN vertically!
              drawArrow(ctx, wx, wy, wx, wy + len, color, 2.5, 7, lbl, true);
              // Optional decomposition into perpendicular P⊥ (torque) and parallel P∥ (along beam)
              if ((showComp || window.SHOW_VEC_DECOMP) && Math.abs(ang) > 0.03) {
                const pPerp = len * Math.cos(ang);
                const nx = -Math.sin(ang), ny = Math.cos(ang);
                const pxEnd = wx + nx * pPerp, pyEnd = wy + ny * pPerp;
                ctx.save();
                ctx.strokeStyle = color; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
                ctx.beginPath(); ctx.moveTo(wx, wy + len); ctx.lineTo(pxEnd, pyEnd); ctx.stroke();
                ctx.restore();
                drawArrow(ctx, wx, wy, pxEnd, pyEnd, '#059669', 1.8, 6, `${lbl}⊥`, false);
              }
            };
            drawWorldForce(-dL, mL, col.cyan, 'P₁');
            drawWorldForce(-dL2, mL2, col.violet, 'P₂');
            drawWorldForce(dR, mR, col.amber, 'P₃');

            const ML = (mL * dL + mL2 * dL2) * g * Math.cos(ang);
            const MR = mR * dR * g * Math.cos(ang);
            const balanced = Math.abs(ML - MR) < 0.5;
            const hitGround = Math.abs(Math.abs(ang) - maxAng) < 0.004;
            api.setReadout('ML', `${fmt(ML)} N·m`, col.cyan);
            api.setReadout('MR', `${fmt(MR)} N·m`, col.amber);
            api.setReadout('diff', `${fmt(Math.abs(ML - MR))} N·m`);
            api.setReadout('state', balanced ? __t('s.27a2adae') : hitGround ? __t('s.e0a145ab') : (ML > MR ? __t('s.a6c690ad') : __t('s.7ed13ae5')), balanced ? col.emerald : col.coral);
            api.setStatus(balanced ? __t('s.2ed3e2a5') : hitGround ? __t('s.8b7eb34a') : __t('s.3efb4215', fmt(Math.abs(ML - MR))));
          }
        };
      }
    },

    // ---------- VẬT LÝ 10: NĂNG LƯỢNG & ĐỘNG LƯỢNG ----------
    {
      id: 'energy', grade: '10', topic: __t('s.33e629a4'),
      title: __t('s.6c3fabb3'),
      hint: __t('s.1280ab4f'),
      formulas: [__t('s.b110ed60'), 'W<sub>t</sub> = mgh', __t('s.5b232c22'), __t('s.b932d3d7')],
      guide: __t('s.f88a7f8d'),
      create(api) {
        let mode = 'track', mu = 0.0, m = 2, h0 = 4, s = -1, v = 0, qLoss = 0, trail = [];
        const g = 9.8;
        api.addSelect({ label: __t('s.d2412dc4'), value: 'track', options: [{ value: 'track', label: __t('s.8a7d1a96') }, { value: 'pend', label: __t('s.739b60b1') }], onChange: val => { mode = val; reset(); } });
        api.addSlider({ label: __t('s.5f11c514'), min: 0.5, max: 6, step: 0.5, value: m, unit: 'kg', onChange: v => { m = v; reset(); } });
        api.addSlider({ label: __t('s.18bae720'), min: 0, max: 0.25, step: 0.01, value: mu, onChange: val => mu = val });
        api.addButtons([{ label: __t('s.cdd08616'), primary: true, onClick: () => reset() }]);
        api.addReadout('Wd', __t('s.7aa3b307'));
        api.addReadout('Wt', __t('s.cd4a7065'));
        api.addReadout('W', __t('s.f41c2e5c'));
        api.addReadout('Q', __t('s.0b40f520'));
        const W0 = () => m * g * h0;
        function reset() { s = -1; v = 0; qLoss = 0; trail = []; }
        return {
          reset,
          update(dt) {
            const sub = 6, hdt = dt / sub;
            for (let i = 0; i < sub; i++) {
              if (mode === 'track') {
                const dyds = 2 * h0 * s;
                const inv = 1 / Math.sqrt(1 + dyds * dyds);
                const aTang = -g * dyds * inv - mu * 2.2 * v;
                v += aTang * hdt * 0.65;
                s += v * hdt * inv * 0.65;
                const hNow = h0 * s * s;
                const Wt = Math.min(W0(), m * g * hNow);
                const Wd = Math.max(0, 0.5 * m * (v * 2.8) * (v * 2.8));
                if (mu > 0) qLoss = Math.max(qLoss, W0() - Math.min(W0(), Wd + Wt));
              } else {
                const theta = s * 1.15;
                const a = -2.8 * Math.sin(theta) - mu * 2.6 * v;
                v += a * hdt;
                s += v * hdt;
                if (mu > 0 && Math.abs(v) > 0.02) {
                  qLoss = clamp(qLoss + Math.abs(v) * mu * hdt * m * 8, 0, W0());
                }
              }
            }
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const barW = Math.min(240, w * 0.34);
            const stageW = w - barW - 44;
            const totalW = W0();
            const hNow = mode === 'track' ? h0 * s * s : h0 * (1 - Math.cos(s * 1.15)) / (1 - Math.cos(1.15));
            const Q = clamp(qLoss, 0, totalW);
            const Wt = clamp(m * g * hNow, 0, totalW);
            const Wmech = Math.max(0, totalW - Q);
            const Wd = Math.max(0, Wmech - Wt);

            const drawMarble = (mx, my, r, cLight, cMid, cDark) => {
              const gB = ctx.createRadialGradient(mx - r * 0.35, my - r * 0.35, r * 0.12, mx, my, r);
              gB.addColorStop(0, cLight);
              gB.addColorStop(0.55, cMid);
              gB.addColorStop(1, cDark);
              ctx.fillStyle = gB;
              ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = 'rgba(15,23,42,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
              ctx.fillStyle = 'rgba(255,255,255,0.72)';
              ctx.beginPath(); ctx.ellipse(mx - r * 0.34, my - r * 0.34, r * 0.24, r * 0.14, -0.7, 0, Math.PI * 2); ctx.fill();
            };

            drawBoxPanel(ctx, 18, 18, stageW, h - 36, mode === 'track' ? __t('s.7e397740') : __t('s.6281a61c'));
            if (mode === 'track') {
              const ox = 18 + stageW / 2, floorY = h - 46, oy = h - 82;
              const rx = stageW * 0.39, ry = Math.min(h - 175, 250);
              const ballR = 14 + m * 1.1;

              ctx.fillStyle = col.light ? '#e2e8f0' : '#1e293b';
              ctx.fillRect(30, floorY, stageW - 24, 16);
              ctx.strokeStyle = col.axis; ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.moveTo(30, floorY); ctx.lineTo(18 + stageW - 12, floorY); ctx.stroke();

              // Height ruler
              ctx.save();
              ctx.strokeStyle = col.dim; ctx.lineWidth = 1;
              ctx.font = '10px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
              for (let hm = 0; hm <= h0; hm++) {
                const hy = oy - (hm / h0) * ry;
                ctx.beginPath(); ctx.moveTo(ox - rx - 18, hy); ctx.lineTo(ox - rx - 8, hy); ctx.stroke();
                ctx.fillText(`${hm}m`, ox - rx - 22, hy);
                if (hm === h0) {
                  ctx.setLineDash([4, 4]); ctx.globalAlpha = 0.45;
                  ctx.beginPath(); ctx.moveTo(ox - rx - 8, hy); ctx.lineTo(ox + rx + 8, hy); ctx.stroke();
                  ctx.setLineDash([]); ctx.globalAlpha = 1;
                }
              }
              ctx.restore();

              // Vertical steel support struts
              ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
              for (const su of [-0.92, -0.5, 0.5, 0.92]) {
                const sx = ox + su * rx, sy = oy - su * su * ry + 6;
                ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, floorY); ctx.stroke();
              }

              // Layered metallic curved track
              ctx.lineCap = 'round';
              ctx.strokeStyle = col.light ? '#94a3b8' : '#334155'; ctx.lineWidth = 15;
              ctx.beginPath();
              for (let i = -54; i <= 54; i++) {
                const u = i / 54;
                const px = ox + u * rx, py = oy - u * u * ry + 8;
                i === -54 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.strokeStyle = col.light ? '#475569' : '#64748b'; ctx.lineWidth = 10; ctx.stroke();
              ctx.strokeStyle = col.light ? '#e2e8f0' : '#94a3b8'; ctx.lineWidth = 3.5; ctx.stroke();

              // Marble positioned smoothly above rail
              const slope = -2 * s * ry / rx;
              const nLen = Math.hypot(slope, 1);
              const nx = slope / nLen, ny = -1 / nLen;
              const bx = ox + s * rx + nx * (ballR + 3);
              const by = oy - s * s * ry + 8 + ny * (ballR + 3);

              trail.push({ x: bx, y: by });
              if (trail.length > 18) trail.shift();
              trail.forEach((pt, i) => {
                ctx.fillStyle = `rgba(37, 99, 235, ${(i / trail.length) * 0.25})`;
                ctx.beginPath(); ctx.arc(pt.x, pt.y, ballR * 0.45 * (i / trail.length), 0, Math.PI * 2); ctx.fill();
              });

              ctx.fillStyle = 'rgba(15,23,42,0.28)';
              ctx.beginPath(); ctx.arc(ox + s * rx, oy - s * s * ry + 8, 7, 0, Math.PI * 2); ctx.fill();
              drawMarble(bx, by, ballR, '#bae6fd', '#2563eb', '#1e3a8a');

              const vSpeed = Math.sqrt(2 * Wd / m);
              const tx = Math.sign(v || 1) * (1 / nLen), ty = Math.sign(v || 1) * (slope / nLen);
              if (Math.abs(v) > 0.08) {
                drawArrow(ctx, bx, by, bx + tx * clamp(vSpeed * 7, 16, 72), by + ty * clamp(vSpeed * 7, 16, 72), col.cyan, 2.2, 7, 'v', true);
              }
              drawArrow(ctx, bx, by, bx, by + 34, col.coral, 2, 6, 'P', true);
            } else {
              const px0 = 18 + stageW / 2, py0 = 66, L = Math.min(stageW * 0.42, h - 148);
              const th = s * 1.15;
              const bx = px0 + L * Math.sin(th), by = py0 + L * Math.cos(th);
              ctx.fillStyle = col.light ? '#cbd5e1' : '#334155';
              ctx.fillRect(px0 - 66, py0 - 14, 132, 14);
              ctx.strokeStyle = col.dim; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.arc(px0, py0, L, Math.PI / 2 - 1.15, Math.PI / 2 + 1.15); ctx.stroke(); ctx.setLineDash([]);
              ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.4;
              ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(bx, by); ctx.stroke();
              ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(px0, py0, 5.5, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = col.amber; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(px0, by); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
              drawMarble(bx, by, 16 + m * 1.2, '#fef08a', '#d97706', '#78350f');
            }

            const rx = 30 + stageW;
            drawBoxPanel(ctx, rx, 18, barW, h - 36, __t('s.b827a3d8'));
            const bars = [
              { label: __t('s.afbc388e'), val: Wd, color: col.cyan },
              { label: 'Wt', val: Wt, color: col.amber },
              { label: 'W', val: Wmech, color: col.emerald || '#059669' },
              { label: 'Qms', val: Q, color: col.coral },
            ];
            const bw = (barW - 56) / 4, maxBH = h - 134, by0 = h - 54;
            ctx.strokeStyle = col.dim; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(rx + 14, by0 - maxBH); ctx.lineTo(rx + barW - 14, by0 - maxBH); ctx.stroke();
            ctx.setLineDash([]);
            drawLabel(ctx, `W₀=${fmt(totalW,0)}J`, rx + barW - 16, by0 - maxBH - 10, col.dim, false, 'right');

            bars.forEach((b, i) => {
              const bx = rx + 18 + i * (bw + 6);
              const bh = (b.val / Math.max(1, totalW)) * maxBH;
              ctx.fillStyle = b.color;
              drawRoundRect(ctx, bx, by0 - bh, bw, bh, 5); ctx.fill();
              ctx.fillStyle = col.dim; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
              ctx.fillText(b.label, bx + bw / 2, by0 + 16);
              ctx.fillStyle = col.text; ctx.font = 'bold 10px monospace';
              ctx.fillText(fmt(b.val, 0), bx + bw / 2, by0 - bh - 9);
            });
            api.setReadout('Wd', `${fmt(Wd)} J`, col.cyan);
            api.setReadout('Wt', `${fmt(Wt)} J`, col.amber);
            api.setReadout('W', `${fmt(Wmech)} J`, col.emerald || col.accent);
            api.setReadout('Q', `${fmt(Q)} J`, col.coral);
            api.setStatus(__t('s.b82485b3', fmt(Wmech + Q), fmt(hNow, 2)));
          }
        };
      }
    },
    {
      id: 'collision', grade: '10', topic: __t('s.33e629a4'),
      title: __t('s.0753dad5'),
      hint: __t('s.a3e291ca'),
      formulas: [
        __t('s.56013ee6'),
        __t('s.16f02e17'),
        __t('s.b9ca510a')
      ],
      guide: __t('s.ffec83a5'),
      create(api) {
        let mode = 'elastic', viewMode = '2.5d';
        let m1 = 2, m2 = 4, v1i = 5, v2i = -1;
        let x1 = -6.8, x2 = 6.8, v1 = v1i, v2 = v2i;
        let hit = false, stuck = false, hitAge = 99, hitX = 0;
        let wheelAng1 = 0, wheelAng2 = 0, lastSc = 28;
        let v1fSaved = null, v2fSaved = null;

        api.addSelect({
          label: __t('s.4bd48735'), value: mode,
          options: [
            { value: 'elastic', label: __t('s.73407739') },
            { value: 'inelastic', label: __t('s.59aba30b') }
          ],
          onChange: val => { mode = val; reset(); }
        });
        api.addSelect({
          label: __t('s.fd7331f3'), value: viewMode,
          options: [
            { value: '2.5d', label: __t('s.fd9f2880') },
            { value: '2d', label: __t('s.d9bf135f') }
          ],
          onChange: val => { viewMode = val; }
        });
        const sM1 = api.addSlider({ label: __t('s.4c8bf851'), min: 1, max: 10, step: 0.5, value: m1, unit: 'kg', onChange: v => { m1 = v; reset(); } });
        const sV1 = api.addSlider({ label: __t('s.1eac21cf'), min: -8, max: 10, step: 0.5, value: v1i, unit: 'm/s', onChange: v => { v1i = v; reset(); } });
        const sM2 = api.addSlider({ label: __t('s.aa9e98d9'), min: 1, max: 10, step: 0.5, value: m2, unit: 'kg', onChange: v => { m2 = v; reset(); } });
        const sV2 = api.addSlider({ label: __t('s.a9a6e11f'), min: -10, max: 8, step: 0.5, value: v2i, unit: 'm/s', onChange: v => { v2i = v; reset(); } });
        function applyPreset(nm1, nm2, nv1, nv2) {
          m1 = nm1; m2 = nm2; v1i = nv1; v2i = nv2;
          if (sM1 && sM1.set) sM1.set(nm1);
          if (sM2 && sM2.set) sM2.set(nm2);
          if (sV1 && sV1.set) sV1.set(nv1);
          if (sV2 && sV2.set) sV2.set(nv2);
          reset();
        }
        api.addButtons([
          { label: __t('s.4db0718f'), primary: true, onClick: () => reset() },
          { label: __t('s.0dcdf918'), onClick: () => applyPreset(3, 3, 5, -5) },
          { label: __t('s.c35d6076'), onClick: () => applyPreset(2, 4, 6, 0) },
          { label: __t('s.b1f3275a'), onClick: () => applyPreset(3, 2, 7, 2) }
        ]);
        api.addReadout('pBefore', __t('s.531ff6f4'));
        api.addReadout('pAfter', 'p sau');
        api.addReadout('kBefore', __t('s.dc5a92eb'));
        api.addReadout('kAfter', __t('s.d0242a85'));
        api.addReadout('vAfter', 'v₁′, v₂′');
        api.addReadout('dW', __t('s.5c6ac9a4'));

        function reset() {
          x1 = (v1i >= 0 && v2i >= 0 && v1i > v2i) ? -8.2 : -6.6;
          x2 = (v1i >= 0 && v2i >= 0 && v1i > v2i) ? -1.8 : 6.6;
          v1 = v1i; v2 = v2i;
          hit = false; stuck = false; hitAge = 99; hitX = 0;
          wheelAng1 = 0; wheelAng2 = 0;
          v1fSaved = null; v2fSaved = null;
        }
        function carScales() {
          return { sc1: 0.84 + m1 * 0.044, sc2: 0.84 + m2 * 0.044 };
        }
        function drawSpring(ctx, sx, sy, ex, ey, coils, amp, stroke) {
          const dx = ex - sx, dy = ey - sy;
          const len = Math.hypot(dx, dy);
          if (len < 1) return;
          const nx = -dy / len, ny = dx / len;
          ctx.save();
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 2.2;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          for (let i = 1; i <= coils * 2 - 1; i++) {
            const t = i / (coils * 2);
            const side = (i % 2 === 1) ? 1 : -1;
            ctx.lineTo(sx + dx * t + nx * amp * side, sy + dy * t + ny * amp * side);
          }
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.restore();
        }
        function drawWheel25D(ctx, wx, wy, r, angle, isDark) {
          ctx.save();
          ctx.translate(wx, wy);
          // Back tire thickness
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.ellipse(2, -1.5, r, r * 0.96, 0, 0, Math.PI * 2); ctx.fill();
          // Front tire face
          const tg = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.2, 0, 0, r);
          tg.addColorStop(0, '#334155');
          tg.addColorStop(1, '#0b1220');
          ctx.fillStyle = tg;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
          // Alloy rim
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2); ctx.fill();
          // Rotating spokes
          ctx.strokeStyle = isDark ? '#334155' : '#475569';
          ctx.lineWidth = 1.6;
          for (let k = 0; k < 4; k++) {
            const a = angle + (k * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52);
            ctx.stroke();
          }
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(0, 0, r * 0.17, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        function drawCart25D(ctx, x, y, sc, dir, palette, massLabel, wheelAng, isElastic, comp, isStuck, col) {
          // dir: +1 facing right, -1 facing left
          ctx.save();
          ctx.translate(x, y);
          const wHalf = 27 * sc;
          const hBody = 17 * sc;
          const cabH = 14 * sc;
          const depthX = 11 * sc;
          const depthY = -9 * sc;
          const yWheel = 0;
          const rW = 7.4 * sc;

          // Grounded contact shadow on track deck
          const sg = ctx.createRadialGradient(depthX * 0.35, 3 * sc, 2, depthX * 0.35, 3 * sc, wHalf * 1.28);
          sg.addColorStop(0, 'rgba(0,0,0,0.48)');
          sg.addColorStop(0.65, 'rgba(0,0,0,0.18)');
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.ellipse(depthX * 0.35, 3 * sc, wHalf * 1.22, 7.2 * sc, 0, 0, Math.PI * 2);
          ctx.fill();

          // Back wheels (slightly shifted into depth)
          drawWheel25D(ctx, -wHalf * 0.56 + depthX * 0.55, yWheel + depthY * 0.55 - 1, rW * 0.86, wheelAng, !col.light);
          drawWheel25D(ctx, wHalf * 0.56 + depthX * 0.55, yWheel + depthY * 0.55 - 1, rW * 0.86, wheelAng, !col.light);

          // Main extruded top & far-side planes
          const baseBottom = -rW * 0.55;
          const baseTop = baseBottom - hBody;
          const cabBottom = baseTop;
          const cabTop = cabBottom - cabH;

          // Cabin geometry depends on facing direction
          const frontX = dir * wHalf;
          const backX = -dir * wHalf;
          const hoodFront = dir * (wHalf * 0.56);
          const cabFrontTop = dir * (wHalf * 0.24);
          const cabBackTop = -dir * (wHalf * 0.58);
          const cabBackBot = -dir * (wHalf * 0.84);

          // Top hood/deck surface (lighter)
          ctx.fillStyle = palette.top;
          ctx.beginPath();
          ctx.moveTo(backX, baseTop);
          ctx.lineTo(frontX, baseTop);
          ctx.lineTo(frontX + depthX, baseTop + depthY);
          ctx.lineTo(backX + depthX, baseTop + depthY);
          ctx.closePath();
          ctx.fill();

          // Right/front nose bevel face (if facing left, visible right side is back)
          const rightFaceX = wHalf;
          ctx.fillStyle = palette.side;
          ctx.beginPath();
          ctx.moveTo(rightFaceX, baseBottom);
          ctx.lineTo(rightFaceX + depthX, baseBottom + depthY);
          ctx.lineTo(rightFaceX + depthX, baseTop + depthY);
          ctx.lineTo(rightFaceX, baseTop);
          ctx.closePath();
          ctx.fill();

          // Cabin extruded top roof
          ctx.fillStyle = palette.roof;
          ctx.beginPath();
          ctx.moveTo(cabBackTop, cabTop);
          ctx.lineTo(cabFrontTop, cabTop);
          ctx.lineTo(cabFrontTop + depthX, cabTop + depthY);
          ctx.lineTo(cabBackTop + depthX, cabTop + depthY);
          ctx.closePath();
          ctx.fill();

          // Cabin angled windshield extrusion (facing right uses windshield face on +x)
          const wsGrad = ctx.createLinearGradient(0, cabTop + depthY, 0, cabBottom);
          wsGrad.addColorStop(0, '#bae6fd');
          wsGrad.addColorStop(1, '#38bdf8');
          ctx.fillStyle = wsGrad;
          if (dir > 0) {
            ctx.beginPath();
            ctx.moveTo(cabFrontTop, cabTop);
            ctx.lineTo(hoodFront, cabBottom);
            ctx.lineTo(hoodFront + depthX, cabBottom + depthY);
            ctx.lineTo(cabFrontTop + depthX, cabTop + depthY);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 1;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(cabBackTop, cabTop);
            ctx.lineTo(cabBackBot, cabBottom);
            ctx.lineTo(cabBackBot + depthX, cabBottom + depthY);
            ctx.lineTo(cabBackTop + depthX, cabTop + depthY);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          // Front-facing side chassis body
          const bg = ctx.createLinearGradient(0, baseTop, 0, baseBottom);
          bg.addColorStop(0, palette.mainA);
          bg.addColorStop(1, palette.mainB);
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.roundRect(-wHalf, baseTop, wHalf * 2, hBody, [4 * sc, 4 * sc, 3 * sc, 3 * sc]);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Glossy beltline stripe
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.fillRect(-wHalf + 3 * sc, baseTop + 2.5 * sc, wHalf * 2 - 6 * sc, 2.2 * sc);

          // Front-facing cabin side
          const cg = ctx.createLinearGradient(0, cabTop, 0, cabBottom);
          cg.addColorStop(0, palette.cabA);
          cg.addColorStop(1, palette.cabB);
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.moveTo(cabBackBot, cabBottom);
          ctx.lineTo(cabBackTop, cabTop);
          ctx.lineTo(cabFrontTop, cabTop);
          ctx.lineTo(hoodFront, cabBottom);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Side windows
          ctx.fillStyle = '#0f172a';
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.moveTo(cabBackBot * 0.88, cabBottom - 2 * sc);
          ctx.lineTo(cabBackTop * 0.88, cabTop + 2.5 * sc);
          ctx.lineTo(cabFrontTop * 0.82, cabTop + 2.5 * sc);
          ctx.lineTo(hoodFront * 0.84, cabBottom - 2 * sc);
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 1;

          // Subtle window highlight
          ctx.strokeStyle = 'rgba(186,230,253,0.5)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(dir * (wHalf * 0.06), cabTop + 3.5 * sc);
          ctx.lineTo(dir * (wHalf * 0.24), cabBottom - 3 * sc);
          ctx.stroke();

          // Headlight / taillight glow
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.roundRect(frontX - dir * 3.5 * sc, baseTop + 4 * sc, dir * 3.5 * sc, 5 * sc, 1.5);
          ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.roundRect(backX, baseTop + 4 * sc, dir * 3 * sc, 4.5 * sc, 1.5);
          ctx.fill();

          // Mass badge painted on chassis door
          ctx.fillStyle = 'rgba(255,255,255,0.94)';
          ctx.font = `700 ${Math.max(10, Math.round(10.5 * sc))}px Inter, system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(massLabel, 0, baseTop + hBody * 0.56);

          // Front wheels
          drawWheel25D(ctx, -wHalf * 0.56, yWheel - 1, rW, wheelAng, !col.light);
          drawWheel25D(ctx, wHalf * 0.56, yWheel - 1, rW, wheelAng, !col.light);

          // Front bumper mechanism (elastic spring vs inelastic magnetic coupler)
          const bumpY = baseTop + hBody * 0.56;
          if (isElastic) {
            const sprLen = Math.max(4, 11 * sc * (1 - comp * 0.58));
            drawSpring(ctx, frontX, bumpY, frontX + dir * sprLen, bumpY, 3, 4.2 * sc, '#e2e8f0');
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(frontX + dir * sprLen - (dir > 0 ? 1 : 3), bumpY - 6 * sc, 4, 12 * sc);
          } else {
            ctx.fillStyle = isStuck ? '#fbbf24' : '#475569';
            ctx.fillRect(frontX + (dir > 0 ? 0 : -5.5 * sc), bumpY - 5 * sc, 5.5 * sc, 10 * sc);
            ctx.strokeStyle = isStuck ? '#f97316' : '#94a3b8';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(frontX + (dir > 0 ? 0 : -5.5 * sc), bumpY - 5 * sc, 5.5 * sc, 10 * sc);
          }
          ctx.restore();
        }
        function drawHudBars(ctx, w, col, pB, pA, kB, kA, k1, k2) {
          const boxW = Math.min(340, w - 40);
          const boxH = 88;
          const bx = w - boxW - 18;
          const by = 16;

          ctx.save();
          ctx.fillStyle = col.light ? 'rgba(255,255,255,0.86)' : 'rgba(15,23,42,0.74)';
          ctx.strokeStyle = col.light ? 'rgba(148,163,184,0.35)' : 'rgba(148,163,184,0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(bx, by, boxW, boxH, 12); ctx.fill(); ctx.stroke();

          const lx = bx + 14, barX = bx + 102, barW = boxW - 118;
          // Row 1: Momentum conservation p
          const maxP = Math.max(20, Math.abs(m1 * v1i) + Math.abs(m2 * v2i), Math.abs(pB));
          const midP = barX + barW / 2;
          ctx.font = '600 11px Inter, system-ui, sans-serif';
          ctx.fillStyle = col.text;
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(__t('s.c3dc2519'), lx, by + 25);
          ctx.fillStyle = col.light ? 'rgba(148,163,184,0.25)' : 'rgba(51,65,85,0.65)';
          ctx.beginPath(); ctx.roundRect(barX, by + 18, barW, 14, 5); ctx.fill();
          ctx.strokeStyle = col.light ? '#64748b' : '#94a3b8';
          ctx.beginPath(); ctx.moveTo(midP, by + 15); ctx.lineTo(midP, by + 35); ctx.stroke();
          const pNowW = clamp((pA / maxP) * (barW / 2), -barW / 2, barW / 2);
          ctx.fillStyle = '#10b981';
          if (pNowW >= 0) ctx.fillRect(midP, by + 20, pNowW, 10);
          else ctx.fillRect(midP + pNowW, by + 20, -pNowW, 10);
          ctx.fillStyle = col.light ? '#0f172a' : '#e2e8f0';
          ctx.font = '600 10.5px Inter, system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(`${fmt(pA, 1)} kg·m/s`, bx + boxW - 14, by + 42);

          // Row 2: Kinetic energy W_đ (stacked) + loss band
          const maxK = Math.max(10, kB);
          ctx.font = '600 11px Inter, system-ui, sans-serif';
          ctx.fillStyle = col.text;
          ctx.textAlign = 'left';
          ctx.fillText(__t('s.211155cc'), lx, by + 63);
          ctx.fillStyle = col.light ? 'rgba(148,163,184,0.25)' : 'rgba(51,65,85,0.65)';
          ctx.beginPath(); ctx.roundRect(barX, by + 56, barW, 14, 5); ctx.fill();

          const w1Bar = Math.max(0, (k1 / maxK) * barW);
          const w2Bar = Math.max(0, (k2 / maxK) * barW);
          const lossBar = Math.max(0, ((kB - kA) / maxK) * barW);
          ctx.fillStyle = col.cyan;
          if (w1Bar > 0.5) { ctx.beginPath(); ctx.roundRect(barX, by + 56, w1Bar, 14, [5, 0, 0, 5]); ctx.fill(); }
          ctx.fillStyle = col.amber;
          if (w2Bar > 0.5) ctx.fillRect(barX + w1Bar, by + 56, w2Bar, 14);
          if (lossBar > 0.5) {
            ctx.fillStyle = 'rgba(244,63,94,0.42)';
            ctx.fillRect(barX + w1Bar + w2Bar, by + 56, lossBar, 14);
            ctx.strokeStyle = '#f43f5e';
            ctx.setLineDash([3, 2]);
            ctx.strokeRect(barX + w1Bar + w2Bar, by + 56, lossBar, 14);
            ctx.setLineDash([]);
          }
          ctx.fillStyle = col.light ? '#0f172a' : '#e2e8f0';
          ctx.font = '600 10.5px Inter, system-ui, sans-serif';
          ctx.textAlign = 'right';
          const lossTxt = (hit && kB - kA > 0.05) ? __t('s.de39a626', fmt(kB - kA, 1)) : '';
          ctx.fillText(`${fmt(kA, 1)} / ${fmt(kB, 1)} J${lossTxt}`, bx + boxW - 14, by + 80);
          ctx.restore();
        }

        return {
          reset,
          update(dt) {
            const cdt = Math.min(dt, 0.05);
            const speedMul = 1.9;
            x1 += v1 * cdt * speedMul;
            x2 += v2 * cdt * speedMul;
            const { sc1, sc2 } = carScales();
            wheelAng1 += (v1 * cdt * speedMul * lastSc) / Math.max(7.4 * sc1, 5);
            wheelAng2 += (v2 * cdt * speedMul * lastSc) / Math.max(7.4 * sc2, 5);

            const bumpPad = mode === 'elastic' ? 7 : 3;
            const halfW1 = ((27 + bumpPad) * sc1) / Math.max(lastSc, 12);
            const halfW2 = ((27 + bumpPad) * sc2) / Math.max(lastSc, 12);

            if (!hit && v1 > v2 && x1 + halfW1 >= x2 - halfW2) {
              const mid = (x1 + halfW1 + x2 - halfW2) / 2;
              x1 = mid - halfW1;
              x2 = mid + halfW2;
              hit = true;
              hitAge = 0;
              hitX = mid;
              if (mode === 'elastic') {
                const nv1 = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
                const nv2 = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
                v1 = nv1; v2 = nv2;
              } else {
                const v = (m1 * v1 + m2 * v2) / (m1 + m2);
                v1 = v; v2 = v; stuck = true;
              }
              v1fSaved = v1; v2fSaved = v2;
            }
            if (hit) hitAge += cdt;
            if (Math.abs(x1) > 13.8 || Math.abs(x2) > 13.8) reset();
          },
          draw(ctx, w, h) {
            const col = C();
            const is25 = viewMode === '2.5d';
            const ry = h * 0.64;
            const sc = (w - 130) / 24;
            const cx = w / 2;
            lastSc = sc;

            // Atmospheric background gradient
            const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
            if (col.light) {
              bgGrad.addColorStop(0, '#eef4ff');
              bgGrad.addColorStop(0.58, '#f8fafc');
              bgGrad.addColorStop(1, '#e2e8f0');
            } else {
              bgGrad.addColorStop(0, '#0b1220');
              bgGrad.addColorStop(0.62, '#111c33');
              bgGrad.addColorStop(1, '#09101d');
            }
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, w, h);

            if (is25) {
              // Subtle perspective floor grid under the track
              ctx.save();
              ctx.strokeStyle = col.light ? 'rgba(100,116,139,0.14)' : 'rgba(56,189,248,0.09)';
              ctx.lineWidth = 1;
              const horizonY = ry - 48;
              for (let i = -8; i <= 8; i++) {
                ctx.beginPath();
                ctx.moveTo(cx + i * 52, horizonY);
                ctx.lineTo(cx + i * 115, h);
                ctx.stroke();
              }
              for (let j = 0; j < 6; j++) {
                const gy = ry + 26 + j * j * 11;
                if (gy > h) break;
                ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
              }
              ctx.restore();

              // 2.5D Air-Track / Dynamics Roadway
              const trLeft = 36, trRight = w - 36;
              const topInset = 28;
              const topY = ry - 26, frontY = ry + 14, slabH = 18;

              // Floor shadow under whole track
              ctx.save();
              const fs = ctx.createLinearGradient(0, frontY + slabH, 0, frontY + slabH + 40);
              fs.addColorStop(0, 'rgba(0,0,0,0.38)');
              fs.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = fs;
              ctx.fillRect(trLeft + 18, frontY + slabH + 14, trRight - trLeft - 36, 36);
              ctx.restore();

              // Support legs/pedestals
              [0.18, 0.5, 0.82].forEach(frac => {
                const lx = trLeft + (trRight - trLeft) * frac;
                const lg = ctx.createLinearGradient(lx - 10, 0, lx + 10, 0);
                lg.addColorStop(0, '#334155');
                lg.addColorStop(0.5, '#64748b');
                lg.addColorStop(1, '#1e293b');
                ctx.fillStyle = lg;
                ctx.fillRect(lx - 10, frontY + slabH - 2, 20, 26);
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.ellipse(lx, frontY + slabH + 25, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
              });

              // Top asphalt/metallic deck trapezoid
              const dk = ctx.createLinearGradient(0, topY, 0, frontY);
              if (col.light) {
                dk.addColorStop(0, '#64748b');
                dk.addColorStop(1, '#334155');
              } else {
                dk.addColorStop(0, '#27354d');
                dk.addColorStop(1, '#172033');
              }
              ctx.fillStyle = dk;
              ctx.beginPath();
              ctx.moveTo(trLeft + topInset, topY);
              ctx.lineTo(trRight - topInset, topY);
              ctx.lineTo(trRight, frontY);
              ctx.lineTo(trLeft, frontY);
              ctx.closePath();
              ctx.fill();

              // Metallic far rail
              ctx.strokeStyle = col.light ? '#cbd5e1' : '#475569';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(trLeft + topInset, topY);
              ctx.lineTo(trRight - topInset, topY);
              ctx.stroke();

              // Dashed glowing center lane strip
              ctx.save();
              ctx.strokeStyle = 'rgba(248,250,252,0.72)';
              ctx.lineWidth = 2;
              ctx.setLineDash([16, 12]);
              ctx.beginPath();
              ctx.moveTo(trLeft + topInset * 0.55 + 10, (topY + frontY) / 2);
              ctx.lineTo(trRight - topInset * 0.55 - 10, (topY + frontY) / 2);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();

              // Front beveled slab face
              const fg = ctx.createLinearGradient(0, frontY, 0, frontY + slabH);
              fg.addColorStop(0, col.light ? '#94a3b8' : '#334155');
              fg.addColorStop(1, col.light ? '#475569' : '#111827');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.roundRect(trLeft, frontY, trRight - trLeft, slabH, [0, 0, 5, 5]);
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.18)';
              ctx.lineWidth = 1;
              ctx.stroke();

              // End-stop caution blocks
              [trLeft, trRight - 14].forEach(ex => {
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(ex, topY + 6, 14, frontY - topY - 4);
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(ex + 3, topY + 11, 8, 6);
                ctx.fillRect(ex + 3, topY + 23, 8, 6);
              });

              // Graduated ruler ticks on front bevel
              ctx.font = '600 10px Inter, system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              for (let m = -12; m <= 12; m += 2) {
                const tx = cx + m * sc;
                if (tx < trLeft + 18 || tx > trRight - 18) continue;
                const major = (m % 4 === 0);
                ctx.strokeStyle = major ? '#f8fafc' : 'rgba(248,250,252,0.45)';
                ctx.lineWidth = major ? 1.5 : 1;
                ctx.beginPath();
                ctx.moveTo(tx, frontY);
                ctx.lineTo(tx, frontY + (major ? 7 : 4));
                ctx.stroke();
                if (major) {
                  ctx.fillStyle = '#e2e8f0';
                  ctx.fillText(`${m}`, tx, frontY + 12.5);
                }
              }
            } else {
              // Clean 2D flat track mode
              drawGrid(ctx, 0, 0, w, h, 40);
              ctx.fillStyle = col.light ? '#475569' : '#1e293b';
              ctx.fillRect(32, ry - 2, w - 64, 24);
              ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.setLineDash([14, 10]);
              ctx.beginPath(); ctx.moveTo(42, ry + 10); ctx.lineTo(w - 42, ry + 10); ctx.stroke();
              ctx.setLineDash([]);
              ctx.strokeStyle = col.axis; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(32, ry - 2); ctx.lineTo(w - 32, ry - 2); ctx.stroke();
            }

            const px1 = cx + x1 * sc, px2 = cx + x2 * sc;
            const { sc1, sc2 } = carScales();
            const maxTop = 36 * Math.max(sc1, sc2) + (is25 ? 12 : 0);
            const yV1 = Math.max(122, ry - maxTop - 28);
            const yV2 = Math.max(76, yV1 - 44);
            const comp = (mode === 'elastic' && hit && hitAge < 0.28)
              ? Math.sin((hitAge / 0.28) * Math.PI)
              : 0;

            // Vertical dashed guide ticks connecting vehicles to velocity vector lanes
            ctx.save();
            ctx.setLineDash([3, 4]);
            ctx.lineWidth = 1.25;
            ctx.globalAlpha = 0.5;
            ctx.strokeStyle = col.cyan;
            ctx.beginPath(); ctx.moveTo(px1, ry - 32 * sc1); ctx.lineTo(px1, yV1); ctx.stroke();
            ctx.strokeStyle = col.amber;
            ctx.beginPath(); ctx.moveTo(px2, ry - 32 * sc2); ctx.lineTo(px2, yV2); ctx.stroke();
            ctx.restore();

            // Draw Vehicles
            const pal1 = {
              mainA: '#3b82f6', mainB: '#1d4ed8',
              cabA: '#2563eb', cabB: '#1e40af',
              top: '#60a5fa', roof: '#93c5fd', side: '#1e3a8a'
            };
            const pal2 = {
              mainA: '#fb923c', mainB: '#c2410c',
              cabA: '#ea580c', cabB: '#9a3412',
              top: '#fdba74', roof: '#fed7aa', side: '#7c2d12'
            };

            if (is25) {
              drawCart25D(ctx, px1, ry, sc1, 1, pal1, `m₁`, wheelAng1, mode === 'elastic', comp, stuck, col);
              drawCart25D(ctx, px2, ry, sc2, -1, pal2, `m₂`, wheelAng2, mode === 'elastic', comp, stuck, col);
            } else {
              ctx.save(); ctx.translate(px1, ry); ctx.scale(sc1, sc1); drawRealisticCar(ctx, 0, 0, '#2563eb'); ctx.restore();
              ctx.save(); ctx.translate(px2, ry); ctx.scale(-sc2, sc2); drawRealisticCar(ctx, 0, 0, '#ea580c'); ctx.restore();
            }

            // Staggered mass labels below track bevel
            const dist = Math.abs(px2 - px1);
            const push = dist < 130 ? (130 - dist) * 0.56 : 0;
            const lx1 = Math.min(px1 - push, px2 - 64);
            const lx2 = Math.max(px2 + push, px1 + 64);
            const labY = is25 ? ry + 54 : ry + 40;
            drawLabel(ctx, `m_1 = ${m1} kg`, dist < 130 ? lx1 : px1, labY, col.cyan, false, 'center');
            drawLabel(ctx, `m_2 = ${m2} kg`, dist < 130 ? lx2 : px2, labY, col.amber, false, 'center');

            // Velocity vectors in staggered elevated lanes
            const vLen1 = clamp(Math.abs(v1) * 11, 22, 128) * Math.sign(v1 || 1);
            const vLen2 = clamp(Math.abs(v2) * 11, 22, 128) * Math.sign(v2 || 1);
            if (Math.abs(v1) > 0.05) {
              drawArrow(ctx, px1, yV1, px1 + vLen1, yV1, col.cyan, 2.7, 9, `v_1 = ${fmt(v1, 1)} m/s`, true);
            } else {
              drawLabel(ctx, `v_1 = 0 m/s`, px1, yV1 - 4, col.cyan, false, 'center');
            }
            if (Math.abs(v2) > 0.05) {
              drawArrow(ctx, px2, yV2, px2 + vLen2, yV2, col.amber, 2.7, 9, `v_2 = ${fmt(v2, 1)} m/s`, true);
            } else {
              drawLabel(ctx, `v_2 = 0 m/s`, px2, yV2 - 4, col.amber, false, 'center');
            }

            // Animated 2.5D shockwave & sparks on impact
            if (hit && hitAge < 0.6) {
              const t = hitAge / 0.6;
              const mxHit = cx + hitX * sc;
              const myHit = ry - 18;
              ctx.save();
              ctx.globalAlpha = 1 - t;
              // Shockwave ellipse tilted to match 2.5D plane
              ctx.strokeStyle = mode === 'elastic' ? '#38bdf8' : '#fbbf24';
              ctx.lineWidth = 3 * (1 - t);
              ctx.beginPath();
              ctx.ellipse(mxHit, myHit, 8 + t * 52, (8 + t * 52) * (is25 ? 0.56 : 1), 0, 0, Math.PI * 2);
              ctx.stroke();
              // Sparks
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 2.4;
              for (let k = 0; k < 10; k++) {
                const a = (k / 10) * Math.PI * 2 + 0.15;
                const r0 = 6 + t * 14;
                const r1 = 16 + t * 34;
                ctx.beginPath();
                ctx.moveTo(mxHit + Math.cos(a) * r0, myHit + Math.sin(a) * r0);
                ctx.lineTo(mxHit + Math.cos(a) * r1, myHit + Math.sin(a) * r1);
                ctx.stroke();
              }
              ctx.restore();
            }

            // Top-left subtle mode badge
            ctx.save();
            const badgeText = `${mode === 'elastic' ? __t('s.73407739') : __t('s.59aba30b')} • ${is25 ? '2.5D' : '2D'}`;
            ctx.font = '600 11.5px Inter, system-ui, sans-serif';
            const bw = ctx.measureText(badgeText).width + 24;
            ctx.fillStyle = col.light ? 'rgba(255,255,255,0.82)' : 'rgba(15,23,42,0.68)';
            ctx.strokeStyle = mode === 'elastic' ? 'rgba(56,189,248,0.45)' : 'rgba(244,63,94,0.45)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.roundRect(18, 16, bw, 28, 999); ctx.fill(); ctx.stroke();
            ctx.fillStyle = mode === 'elastic' ? col.cyan : col.coral;
            ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText(badgeText, 30, 30);
            ctx.restore();

            // Physics values & HUD bars
            const pB = m1 * v1i + m2 * v2i;
            const pA = m1 * v1 + m2 * v2;
            const k1 = 0.5 * m1 * v1 * v1;
            const k2 = 0.5 * m2 * v2 * v2;
            const kB = 0.5 * m1 * v1i * v1i + 0.5 * m2 * v2i * v2i;
            const kA = k1 + k2;
            const dW = Math.max(0, kB - kA);

            drawHudBars(ctx, w, col, pB, pA, kB, kA, k1, k2);

            api.setReadout('pBefore', `${fmt(pB)} kg·m/s`);
            api.setReadout('pAfter', `${fmt(pA)} kg·m/s`, col.accent);
            api.setReadout('kBefore', `${fmt(kB)} J`);
            api.setReadout('kAfter', `${fmt(kA)} J`, stuck ? col.coral : col.accent);
            api.setReadout('vAfter', hit ? `${fmt(v1fSaved, 2)} ; ${fmt(v2fSaved, 2)} m/s` : '—', col.cyan);
            api.setReadout('dW', hit ? `${fmt(dW)} J` : '0 J', dW > 0.05 ? col.coral : col.accent);

            api.setStatus(
              hit
                ? (stuck
                    ? __t('s.e4ff6a1b', fmt(v1, 2), fmt(dW))
                    : __t('s.41544c96', fmt(v1, 2), fmt(v2, 2)))
                : (v1 > v2 ? __t('s.7bb2664e') : __t('s.25a2792a'))
            );
          }
        };
      }
    },

    // ---------- VẬT LÝ 10: CHUYỂN ĐỘNG TRÒN & BIẾN DẠNG ----------
    {
      id: 'circular', grade: '10', topic: __t('s.fc6ce623'),
      title: __t('s.ce96edd1'),
      hint: __t('s.268ab4bc'),
      formulas: ['v = ω·r', 'a<sub>ht</sub> = ω²r = v²/r', 'F<sub>ht</sub> = m·a<sub>ht</sub> = mω²r'],
      guide: __t('s.dda416f4'),
      create(api) {
        let r = 2.0, omega = 1.8, m = 1.5, ang = 0;
        api.addSlider({ label: __t('s.62de5213'), min: 0.8, max: 3.5, step: 0.1, value: r, unit: 'm', onChange: v => r = v });
        api.addSlider({ label: __t('s.3d33569d'), min: 0.3, max: 4.0, step: 0.1, value: omega, unit: 'rad/s', onChange: v => omega = v });
        api.addSlider({ label: __t('s.34014413'), min: 0.5, max: 5.0, step: 0.5, value: m, unit: 'kg', onChange: v => m = v });
        api.addReadout('v', __t('s.df307180'));
        api.addReadout('T', __t('s.daf7f0a3'));
        api.addReadout('aht', __t('s.085f1d94'));
        api.addReadout('Fht', __t('s.ecb4292f'));
        return {
          reset() { ang = 0; },
          update(dt) { ang += omega * dt; },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w / 2, cy = h / 2, sc = Math.min(w, h) * 0.105, R = r * sc;
            // Orbit path & soft contrail arc behind airplane
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6; ctx.setLineDash([6, 4]);
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(cx, cy, R, -ang, -ang + 1.15); ctx.stroke();

            const bx = cx + R * Math.cos(ang), by = cy - R * Math.sin(ang);
            // Taut string connecting center pivot O to airplane
            ctx.strokeStyle = col.amber; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
            // Center pole base
            ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
            drawLabel(ctx, __t('s.0061e9d1'), cx, cy + 20, col.dim, false, 'center');

            const v = omega * r, aht = omega * omega * r, Fht = m * aht;
            // Tangent velocity vector
            const tx = -Math.sin(ang), ty = -Math.cos(ang);
            const vAng = Math.atan2(ty, tx);
            drawArrow(ctx, bx, by, bx + tx * clamp(v * 18, 34, 115), by + ty * clamp(v * 18, 34, 115), col.cyan, 2.5, 8, 'v', true);
            // Centripetal acceleration & tension force along string
            const rx = -Math.cos(ang), ry = Math.sin(ang);
            drawArrow(ctx, bx, by, bx + rx * clamp(aht * 8, 28, R * 0.78), by + ry * clamp(aht * 8, 28, R * 0.78), col.coral, 2.5, 8, __t('s.6d88d794'), true);
            // Tethered flying airplane!
            drawAirplane(ctx, bx, by, vAng, ang, '#2563eb');
            api.setReadout('v', `${fmt(v)} m/s`, col.cyan);
            api.setReadout('T', `${fmt(2 * Math.PI / omega)} s`);
            api.setReadout('aht', `${fmt(aht)} m/s²`, col.coral);
            api.setReadout('Fht', `${fmt(Fht)} N`, col.amber);
            api.setStatus(__t('s.2b3324dc', fmt(omega / (2 * Math.PI)), fmt(Fht)));
          }
        };
      }
    },
    {
      id: 'hooke', grade: '10', topic: __t('s.fc6ce623'),
      title: __t('s.0e0ac425'),
      hint: __t('s.2a02830f'),
      formulas: [__t('s.3fb1a359'), 'Δl = l − l₀ = (m · g) / k'],
      guide: __t('s.e57b5d09'),
      create(api) {
        let k = 50, m = 0.5, g = 9.8, curDl = 0, vel = 0, pts = [];
        api.addSlider({ label: __t('s.74197f3e'), min: 20, max: 120, step: 5, value: k, unit: 'N/m', decimals: 0, onChange: v => { k = v; pts = []; } });
        api.addSlider({ label: __t('s.8abf1068'), min: 0, max: 3.0, step: 0.25, value: m, unit: 'kg', onChange: v => { m = v; } });
        api.addButtons([
          { label: __t('s.3a62b173'), primary: true, onClick: () => { const F = m * g, dl = F / k; pts.push({ dl, F }); } },
          { label: __t('s.809bc296'), onClick: () => { pts = []; } }
        ]);
        api.addReadout('F', __t('s.1ab5a1fd'));
        api.addReadout('dl', __t('s.09853007'));
        api.addReadout('k', __t('s.69553993'));
        return {
          reset() { pts = []; curDl = m * g / k; vel = 0; },
          update(dt) {
            const target = (m * g) / k;
            const acc = (target - curDl) * 60 - vel * 8;
            vel += acc * dt; curDl += vel * dt;
          },
          draw(ctx, w, h) {
            const col = C();
            const leftW = Math.min(285, w * 0.43);
            drawBoxPanel(ctx, 18, 18, leftW, h - 36, __t('s.e91e653b'));
            // Shift spring slightly right so vertical ruler fits comfortably on the left
            const sx = 18 + leftW * 0.62, topY = 58, l0 = 86;
            const maxVisibleCm = 80;
            const rulerTop = topY + l0;
            const rulerBottomLimit = h - 42;
            const availPx = Math.max(120, rulerBottomLimit - rulerTop - 10);
            const pxPerM = Math.min(240, availPx / (maxVisibleCm / 100));
            const maxCmDraw = Math.min(maxVisibleCm, Math.floor((availPx / pxPerM) * 100 / 10) * 10);
            const endY = topY + l0 + curDl * pxPerM;

            // --- Vertical graduated ruler (0 cm aligned at l₀) ---
            const rulerW = 30;
            const rulerX = Math.max(30, sx - 96);
            const rulerY0 = rulerTop - 12;
            const rulerH = (maxCmDraw / 100) * pxPerM + 24;
            ctx.save();
            // Ruler body (warm matte ivory/brass school ruler)
            ctx.fillStyle = col.light ? '#fef3c7' : '#334155';
            ctx.strokeStyle = col.light ? '#b45309' : '#94a3b8';
            ctx.lineWidth = 1.4;
            drawRoundRect(ctx, rulerX, rulerY0, rulerW, rulerH, 3);
            ctx.fill();
            ctx.stroke();

            // Tick marks facing the spring (right edge of ruler)
            const tickRight = rulerX + rulerW;
            ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            for (let cm = 0; cm <= maxCmDraw; cm += 1) {
              const ty = rulerTop + (cm / 100) * pxPerM;
              const isMajor = cm % 10 === 0;
              const isMid = !isMajor && cm % 5 === 0;
              if (!isMajor && !isMid && pxPerM < 180 && cm % 2 !== 0) continue;
              const tLen = isMajor ? 11 : (isMid ? 7 : 4);
              ctx.strokeStyle = isMajor ? (col.light ? '#78350f' : '#f8fafc') : (col.light ? '#92400e' : '#94a3b8');
              ctx.lineWidth = isMajor ? 1.3 : 0.85;
              ctx.beginPath();
              ctx.moveTo(tickRight, ty);
              ctx.lineTo(tickRight - tLen, ty);
              ctx.stroke();
              if (isMajor) {
                ctx.fillStyle = col.light ? '#78350f' : '#f1f5f9';
                ctx.fillText(String(cm), tickRight - 13, ty);
              }
            }
            ctx.font = '700 9px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = col.light ? '#92400e' : '#cbd5e1';
            ctx.fillText('cm', rulerX + rulerW / 2, rulerY0 - 6);
            ctx.restore();

            // Support beam
            ctx.fillStyle = col.metal; ctx.fillRect(sx - 44, topY - 10, 88, 10);

            // Reference l₀ dashed line from ruler 0 mark to right side of spring
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(tickRight, rulerTop); ctx.lineTo(sx + 56, rulerTop); ctx.stroke(); ctx.setLineDash([]);
            drawLabel(ctx, 'l₀', sx + 62, rulerTop, col.amber, false, 'left');

            // Realistic 3D metallic spring
            drawSpringCoil3D(ctx, sx, topY, endY, 14, 18);

            // Pointer arrow from spring bottom straight to ruler edge
            ctx.save();
            ctx.strokeStyle = col.coral; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
            ctx.beginPath(); ctx.moveTo(sx - 18, endY); ctx.lineTo(tickRight + 2, endY); ctx.stroke();
            ctx.setLineDash([]);
            // Small red triangular pointer touching the ruler
            ctx.fillStyle = col.coral;
            ctx.beginPath();
            ctx.moveTo(tickRight, endY);
            ctx.lineTo(tickRight + 8, endY - 4);
            ctx.lineTo(tickRight + 8, endY + 4);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Weight
            if (m > 0) {
              const bs = 30 + m * 8.5;
              drawBrassWeight(ctx, sx, endY + 2, bs, `${fmt(m, 1)} kg`);
            }
            // Live extension readout tag on the right of the pointer
            drawLabel(ctx, `Δl = ${fmt(curDl * 100, 1)} cm`, sx + 56, endY, col.coral, false, 'left');

            // --- Right graph F - Δl with grid lines & tick marks ---
            const gx = 34 + leftW, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.268e7df3'));
            const ox = gx + 54, oy = h - 54, pw = gw - 74, ph = h - 108;
            const maxDl = 0.8, maxF = 40;
            const plotW = pw - 14, plotH = ph - 14;
            const mx = d => ox + (d / maxDl) * plotW;
            const my = f => oy - (f / maxF) * plotH;

            // Grid lines (minor + major)
            ctx.save();
            // Vertical grid lines (every 0.05 m minor, 0.1 m major)
            for (let i = 1; i <= 16; i++) {
              const d = i * 0.05;
              const x = mx(d);
              const isMajor = i % 2 === 0;
              ctx.strokeStyle = isMajor ? (col.light ? 'rgba(15,23,42,0.18)' : 'rgba(148,163,184,0.24)') : (col.light ? 'rgba(15,23,42,0.07)' : 'rgba(148,163,184,0.09)');
              ctx.lineWidth = isMajor ? 1.0 : 0.6;
              ctx.beginPath(); ctx.moveTo(x, oy); ctx.lineTo(x, oy - plotH); ctx.stroke();
            }
            // Horizontal grid lines (every 2.5 N minor, 5 N major)
            for (let i = 1; i <= 16; i++) {
              const f = i * 2.5;
              const y = my(f);
              const isMajor = i % 2 === 0;
              ctx.strokeStyle = isMajor ? (col.light ? 'rgba(15,23,42,0.18)' : 'rgba(148,163,184,0.24)') : (col.light ? 'rgba(15,23,42,0.07)' : 'rgba(148,163,184,0.09)');
              ctx.lineWidth = isMajor ? 1.0 : 0.6;
              ctx.beginPath(); ctx.moveTo(ox, y); ctx.lineTo(ox + plotW, y); ctx.stroke();
            }
            ctx.restore();

            // Axes drawn on top of grid
            drawAxes(ctx, ox, oy, pw, ph, 'Δl (m)', 'F (N)');

            // Axis tick marks and numeric labels
            ctx.save();
            ctx.font = '600 10.5px ui-monospace, SFMono-Regular, monospace';
            ctx.fillStyle = col.dim;
            ctx.strokeStyle = col.axis;
            ctx.lineWidth = 1.4;
            // X-axis ticks (0 to 0.8 m)
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            for (let i = 0; i <= 8; i++) {
              const d = i * 0.1;
              const x = mx(d);
              ctx.beginPath(); ctx.moveTo(x, oy - 3); ctx.lineTo(x, oy + 4); ctx.stroke();
              if (i > 0) ctx.fillText(d.toFixed(1), x, oy + 7);
            }
            // Y-axis ticks (0 to 40 N)
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            for (let f = 0; f <= 40; f += 5) {
              const y = my(f);
              ctx.beginPath(); ctx.moveTo(ox - 4, y); ctx.lineTo(ox + 3, y); ctx.stroke();
              if (f > 0) ctx.fillText(String(f), ox - 8, y);
            }
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillText('0', ox - 6, oy + 6);
            ctx.restore();

            // Theoretical line
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.4; ctx.beginPath();
            ctx.moveTo(mx(0), my(0));
            const endD = Math.min(maxDl, maxF / k);
            ctx.lineTo(mx(endD), my(endD * k)); ctx.stroke();

            // Current point with dashed coordinate drop lines
            const F = m * g, dl = F / k;
            if (dl <= maxDl && F <= maxF) {
              const px = mx(dl), py = my(F);
              ctx.save();
              ctx.strokeStyle = col.amber; ctx.lineWidth = 1.3; ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, py); ctx.lineTo(ox, py); ctx.stroke();
              ctx.restore();
              ctx.fillStyle = col.amber;
              ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = col.bg; ctx.lineWidth = 1.5; ctx.stroke();
            }
            pts.forEach(p => {
              if (p.dl <= maxDl && p.F <= maxF) {
                ctx.fillStyle = col.coral;
                ctx.beginPath(); ctx.arc(mx(p.dl), my(p.F), 4.5, 0, Math.PI * 2); ctx.fill();
              }
            });
            api.setReadout('F', `${fmt(F)} N`);
            api.setReadout('dl', `${fmt(dl * 100)} cm`, col.cyan);
            api.setReadout('k', `${fmt(k, 0)} N/m`, col.accent);
            api.setStatus(__t('s.d3c00187', pts.length, k));
          }
        };
      }
    }

    ,
    {
      id: 'force_comp', grade: '10', topic: __t('s.ea4e1150'),
      title: __t('s.08ee00d2'),
      hint: __t('s.5de0b38a'),
      formulas: ['F = √(F₁² + F₂² + 2F₁F₂·cosα)', '|F₁ − F₂| ≤ F ≤ F₁ + F₂'],
      guide: __t('s.462390cf'),
      create(api) {
        let F1 = 6, F2 = 4, alpha = 60, dragF2 = false;
        api.addSlider({ label: __t('s.f6ac3cb1'), min: 1, max: 10, step: 0.5, value: F1, unit: 'N', onChange: v => F1 = v });
        const sF2 = api.addSlider({ label: __t('s.65fd6a99'), min: 1, max: 10, step: 0.5, value: F2, unit: 'N', onChange: v => F2 = v });
        const sA = api.addSlider({ label: __t('s.f88f763e'), min: 0, max: 180, step: 5, value: alpha, unit: '°', decimals: 0, onChange: v => alpha = v });
        api.addButtons([
          { label: __t('s.5e042502'), onClick: () => { alpha = 0; sA.set(0); } },
          { label: __t('s.c32ff130'), onClick: () => { alpha = 90; sA.set(90); } },
          { label: __t('s.37aad52e'), onClick: () => { alpha = 180; sA.set(180); } }
        ]);
        api.addReadout('F', __t('s.d26e03b8'));
        api.addReadout('fmax', 'F<sub>max</sub> = F₁ + F₂');
        api.addReadout('fmin', 'F<sub>min</sub> = |F₁ − F₂|');
        return {
          reset() { F1 = 6; F2 = 4; alpha = 60; sF2.set(4); sA.set(60); },
          update() {},
          onPointerDown(x, y, w) { if (x < w * 0.54) { dragF2 = true; } },
          onPointerMove(x, y, w, h) {
            if (!dragF2) return;
            const leftW = w * 0.54;
            const ox = 18 + (leftW - 24) * 0.36, oy = h * 0.62, sc = Math.min(leftW, h) * 0.032;
            const dx = x - ox, dy = oy - y;
            F2 = Math.round(clamp(Math.hypot(dx, dy) / sc, 1, 10) * 2) / 2;
            let deg = rad2deg(Math.atan2(dy, dx));
            if (deg < 0) deg = Math.abs(deg) < 90 ? 0 : 180;
            alpha = Math.round(clamp(deg, 0, 180));
            sF2.set(F2); sA.set(alpha);
          },
          onPointerUp() { dragF2 = false; },
          draw(ctx, w, h) {
            const col = C();
            const rad = deg2rad(alpha);
            const F = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(rad));
            const leftW = w * 0.54;
            drawBoxPanel(ctx, 18, 18, leftW - 24, h - 36, __t('s.996cf7a6'));
            const ox = 18 + (leftW - 24) * 0.36, oy = h * 0.62, sc = Math.min(leftW, h) * 0.032;
            const e1 = { x: ox + F1 * sc, y: oy };
            const e2 = { x: ox + F2 * sc * Math.cos(rad), y: oy - F2 * sc * Math.sin(rad) };
            const eR = { x: e1.x + (e2.x - ox), y: e1.y + (e2.y - oy) };
            ctx.save();
            ctx.fillStyle = col.light ? 'rgba(37,99,235,0.08)' : 'rgba(56,189,248,0.10)';
            ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(e1.x, e1.y); ctx.lineTo(eR.x, eR.y); ctx.lineTo(e2.x, e2.y); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col.dim; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(e1.x, e1.y); ctx.lineTo(eR.x, eR.y); ctx.lineTo(e2.x, e2.y); ctx.stroke(); ctx.restore();
            drawArrow(ctx, ox, oy, e1.x, e1.y, col.cyan, 2.8, 8, `F₁=${fmt(F1,1)}`, true);
            drawArrow(ctx, ox, oy, e2.x, e2.y, col.amber, 2.8, 8, `F₂=${fmt(F2,1)}`, true);
            drawArrow(ctx, ox, oy, eR.x, eR.y, col.coral, 3.2, 9, `F=${fmt(F,2)}N`, true);
            ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();

            const gx = leftW + 8, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, __t('s.854d8a7e'));
            const gx0 = gx + 46, gy0 = h - 54, pw = gw - 66, ph = h - 108;
            const fMax = 20;
            const mx = a => gx0 + (a / 180) * (pw - 12);
            const my = f => gy0 - (f / fMax) * (ph - 12);
            ctx.save(); ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
            [0, 45, 90, 135, 180].forEach(a => {
              const ax = mx(a); ctx.beginPath(); ctx.moveTo(ax, gy0); ctx.lineTo(ax, gy0 - ph + 10); ctx.stroke();
              ctx.font = '9.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center'; ctx.fillText(a + '°', ax, gy0 + 13);
            });
            ctx.restore();
            drawAxes(ctx, gx0, gy0, pw, ph, 'α (°)', 'F (N)');
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.5; ctx.beginPath();
            for (let a = 0; a <= 180; a += 2) {
              const ff = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(deg2rad(a)));
              a === 0 ? ctx.moveTo(mx(a), my(ff)) : ctx.lineTo(mx(a), my(ff));
            }
            ctx.stroke();
            ctx.fillStyle = col.coral; ctx.beginPath(); ctx.arc(mx(alpha), my(F), 6, 0, Math.PI * 2); ctx.fill();

            api.setReadout('F', `${fmt(F, 2)} N`, col.coral);
            api.setReadout('fmax', `${fmt(F1 + F2, 1)} N`, col.accent);
            api.setReadout('fmin', `${fmt(Math.abs(F1 - F2), 1)} N`, col.cyan);
            api.setStatus(__t('s.12459d87', F1, F2, alpha, fmt(F,2)));
          }
        };
      }
    },
    {
      id: 'impulse', grade: '10', topic: __t('s.33e629a4'),
      title: __t('s.4347cd1d'),
      hint: __t('s.84a56542'),
      formulas: [__t('s.b0f3b570'), 'Δp = p − p₀ = m·v − m·v₀ = F · Δt'],
      guide: __t('s.fd3c565a'),
      create(api) {
        let m = 2, v0 = 0, F = 4, dtAct = 2.0, t = 0;
        const sF = api.addSlider({ label: __t('s.56f841f0'), min: -8, max: 8, step: 1, value: F, unit: 'N', decimals: 0, onChange: v => { F = v; t = 0; } });
        const sDt = api.addSlider({ label: __t('s.57782f05'), min: 0.5, max: 3.0, step: 0.25, value: dtAct, unit: 's', onChange: v => { dtAct = v; t = 0; } });
        api.addSlider({ label: __t('s.34014413'), min: 1, max: 5, step: 0.5, value: m, unit: 'kg', onChange: v => { m = v; t = 0; } });
        api.addButtons([
          { label: '4 N trong 2 s', primary: true, onClick: () => { F = 4; dtAct = 2; sF.set(4); sDt.set(2); t = 0; } },
          { label: '8 N trong 1 s', onClick: () => { F = 8; dtAct = 1; sF.set(8); sDt.set(1); t = 0; } }
        ]);
        api.addReadout('J', __t('s.bd8a80d2'));
        api.addReadout('p', __t('s.525fc340'));
        api.addReadout('v', __t('s.806bb695'));
        return {
          reset() { t = 0; },
          update(dt) { t += dt; if (t > 4.2) t = 0; },
          draw(ctx, w, h) {
            const col = C();
            const tNow = Math.min(t, dtAct);
            const pNow = m * v0 + F * tNow;
            const vNow = pNow / m;
            const xDist = v0 * tNow + 0.5 * (F / m) * tNow * tNow + Math.max(0, t - dtAct) * vNow;
            drawBoxPanel(ctx, 18, 18, w - 36, 114, __t('s.6cfdda25'));
            const cx = clamp(w * 0.48 + xDist * 18, 70, w - 70), floorY = 104;
            ctx.strokeStyle = col.axis; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(36, floorY); ctx.lineTo(w - 36, floorY); ctx.stroke();
            drawRealisticCar(ctx, cx, floorY, col.cyan);
            if (t <= dtAct && F !== 0) drawArrow(ctx, cx, floorY - 36, cx + F * 8, floorY - 36, col.coral, 2.8, 8, `F=${F}N`, true);

            const gTop = 148, gH = h - gTop - 18, gW = (w - 48) / 2;
            drawBoxPanel(ctx, 18, gTop, gW, gH, __t('s.280eea39'));
            const ox1 = 58, oy1 = gTop + gH * 0.56, pw1 = gW - 58, ph1 = gH * 0.34;
            const mx1 = tt => ox1 + (tt / 4) * pw1, my1 = f => oy1 - (f / 9) * ph1;
            ctx.fillStyle = 'rgba(244,63,94,0.22)';
            ctx.fillRect(mx1(0), Math.min(oy1, my1(F)), mx1(tNow) - mx1(0), Math.abs(my1(F) - oy1));
            drawArrow(ctx, ox1, oy1, ox1 + pw1, oy1, col.axis, 1.5, 6);
            drawArrow(ctx, ox1, oy1 + ph1, ox1, oy1 - ph1 - 6, col.axis, 1.5, 6);
            ctx.strokeStyle = col.coral; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(mx1(0), my1(F)); ctx.lineTo(mx1(dtAct), my1(F)); ctx.lineTo(mx1(dtAct), oy1); ctx.stroke();

            const gx2 = 30 + gW;
            drawBoxPanel(ctx, gx2, gTop, gW, gH, __t('s.5ea8beef'));
            const ox2 = gx2 + 40, oy2 = gTop + gH * 0.56, pw2 = gW - 58, ph2 = gH * 0.34;
            const mx2 = tt => ox2 + (tt / 4) * pw2, my2 = p => oy2 - (p / 14) * ph2;
            drawArrow(ctx, ox2, oy2, ox2 + pw2, oy2, col.axis, 1.5, 6);
            drawArrow(ctx, ox2, oy2 + ph2, ox2, oy2 - ph2 - 6, col.axis, 1.5, 6);
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6; ctx.beginPath();
            ctx.moveTo(mx2(0), my2(0)); ctx.lineTo(mx2(dtAct), my2(F * dtAct)); ctx.lineTo(mx2(4), my2(F * dtAct)); ctx.stroke();
            ctx.fillStyle = col.amber; ctx.beginPath(); ctx.arc(mx2(Math.min(4, t)), my2(pNow), 5.5, 0, Math.PI * 2); ctx.fill();

            api.setReadout('J', `${fmt(F * dtAct, 1)} N·s`, col.coral);
            api.setReadout('p', `${fmt(pNow, 2)} kg·m/s`, col.accent);
            api.setReadout('v', `${fmt(vNow, 2)} m/s`, col.cyan);
            api.setStatus(__t('s.337f6d69', fmt(F * dtAct,1)));
          }
        };
      }
    },
    {
      id: 'collision_2d', grade: '10', topic: __t('s.33e629a4'),
      title: __t('s.04bcafc0'),
      hint: __t('s.c82a1168'),
      formulas: ['p₁ + p₂ = p₁′ + p₂′ (vector)', 'p_x = const,   p_y = const'],
      guide: __t('s.6ca40648'),
      create(api) {
        let m1 = 2, m2 = 2, v1i = 3.2, impactY = 0.45, hit = false;
        let x1 = -2.8, y1 = impactY, vx1 = v1i, vy1 = 0;
        let x2 = 0.5, y2 = 0, vx2 = 0, vy2 = 0;
        api.addSlider({ label: __t('s.d58fba6d'), min: 0, max: 0.72, step: 0.04, value: impactY, onChange: v => { impactY = v; reset(); } });
        api.addSlider({ label: __t('s.2ce9c89f'), min: 1, max: 4, step: 0.5, value: m1, unit: 'kg', onChange: v => { m1 = v; reset(); } });
        api.addSlider({ label: __t('s.e76e2b48'), min: 1, max: 4, step: 0.5, value: m2, unit: 'kg', onChange: v => { m2 = v; reset(); } });
        api.addButtons([{ label: __t('s.2b6fcdc7'), primary: true, onClick: () => reset() }]);
        api.addReadout('px', __t('s.26044419'));
        api.addReadout('py', __t('s.55fd2952'));
        function reset() {
          x1 = -2.8; y1 = impactY; vx1 = v1i; vy1 = 0;
          x2 = 0.5; y2 = 0; vx2 = 0; vy2 = 0; hit = false;
        }
        return {
          reset,
          update(dt) {
            x1 += vx1 * dt; y1 += vy1 * dt; x2 += vx2 * dt; y2 += vy2 * dt;
            const dx = x2 - x1, dy = y2 - y1, dist = Math.hypot(dx, dy);
            if (!hit && dist < 0.8) {
              hit = true;
              const nx = dx / dist, ny = dy / dist;
              const relV = (vx1 - vx2) * nx + (vy1 - vy2) * ny;
              const j = (2 * relV) / (1 / m1 + 1 / m2);
              vx1 -= (j / m1) * nx; vy1 -= (j / m1) * ny;
              vx2 += (j / m2) * nx; vy2 += (j / m2) * ny;
            }
            if (Math.abs(x1) > 4.5 || Math.abs(x2) > 4.5 || Math.abs(y1) > 3.2 || Math.abs(y2) > 3.2) reset();
          },
          draw(ctx, w, h) {
            const col = C();
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w / 2, cy = h / 2, sc = Math.min(w, h) * 0.14;
            drawAxes(ctx, 40, cy, w - 80, 0, 'x', '');
            drawArrow(ctx, cx, h - 30, cx, 30, col.axis, 1.3, 6, 'y');
            const p1x = cx + x1 * sc, p1y = cy - y1 * sc;
            const p2x = cx + x2 * sc, p2y = cy - y2 * sc;
            const rPx = 0.4 * sc;
            const drawPuck = (px, py, c1, c2) => {
              ctx.fillStyle = 'rgba(15,23,42,0.22)'; ctx.beginPath(); ctx.arc(px + 2, py + 4, rPx, 0, Math.PI * 2); ctx.fill();
              const pg = ctx.createRadialGradient(px - rPx * 0.3, py - rPx * 0.3, 2, px, py, rPx);
              pg.addColorStop(0, c1); pg.addColorStop(1, c2);
              ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, rPx, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
            };
            drawPuck(p1x, p1y, '#7dd3fc', '#0284c7');
            ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('1', p1x, p1y);
            drawPuck(p2x, p2y, '#fda4af', '#e11d48');
            ctx.fillStyle = '#fff'; ctx.fillText('2', p2x, p2y);
            if (Math.hypot(vx1, vy1) > 0.1) drawArrow(ctx, p1x, p1y, p1x + vx1 * 22, p1y - vy1 * 22, col.cyan, 2.2, 7, 'v₁', true);
            if (Math.hypot(vx2, vy2) > 0.1) drawArrow(ctx, p2x, p2y, p2x + vx2 * 22, p2y - vy2 * 22, col.coral, 2.2, 7, 'v₂', true);

            const pxTot = m1 * vx1 + m2 * vx2, pyTot = m1 * vy1 + m2 * vy2;
            api.setReadout('px', `${fmt(pxTot, 2)} kg·m/s`, col.accent);
            api.setReadout('py', `${fmt(pyTot, 2)} kg·m/s`, col.cyan);
            api.setStatus(hit ? __t('s.907db309') : __t('s.21f34bf6'));
          }
        };
      }
    },
    {
      id: 'pressure', grade: '10', topic: __t('s.df24599c'),
      title: __t('s.7b58fff9'),
      hint: __t('s.f43b466c'),
      formulas: ['Δp = ρ · g · h', __t('s.769a6e00'), 'p₀ ≈ 101,3 kPa'],
      guide: __t('s.1875f079'),
      create(api) {
        let rho = 1000, hA = 0.6, hB = 1.4, absMode = false, showArrows = true;
        let dragProbe = null, hoverProbe = null, animT = 0;
        const p0 = 101325, g = 9.8;

        api.addSelect({ label: __t('s.f364b6b6'), value: '1000', options: [
          { value: '800', label: __t('s.88ca6817') },
          { value: '1000', label: __t('s.781c6c58') },
          { value: '1200', label: __t('s.8403e794') }
        ], onChange: v => rho = parseFloat(v) });
        const sA = api.addSlider({ label: __t('s.555d2e17'), min: 0, max: 1.9, step: 0.05, value: hA, unit: 'm', onChange: v => hA = v });
        const sB = api.addSlider({ label: __t('s.a9e2625b'), min: 0, max: 1.9, step: 0.05, value: hB, unit: 'm', onChange: v => hB = v });
        api.addToggle({ label: __t('s.7d778087'), checked: false, onChange: v => absMode = v });
        api.addToggle({ label: __t('s.93ba97c3'), checked: true, onChange: v => showArrows = v });
        api.addButtons([{ label: __t('s.60c03ad6'), onClick: () => { hB = hA; sB.set(hA); } }]);
        api.addReadout('pA', __t('s.986aaa84'));
        api.addReadout('pB', __t('s.8a2ff781'));
        api.addReadout('dp', __t('s.c998d492'));

        function layout(w, h) {
          const panelW = Math.min(340, w * 0.44);
          const bx = 62, by = 68;
          const bw = Math.max(150, panelW - 76);
          const bh = Math.max(180, h - 118);
          const surfY = by + bh * 0.10;
          const liqH = bh * 0.90;
          return { panelW, bx, by, bw, bh, surfY, liqH, ax: bx + bw * 0.32, bxP: bx + bw * 0.68 };
        }

        function probeAt(x, y, L) {
          const yA = L.surfY + (hA / 2.0) * L.liqH;
          const yB = L.surfY + (hB / 2.0) * L.liqH;
          if (Math.hypot(x - L.ax, y - yA) <= 24 || (Math.abs(x - L.ax) <= 18 && y >= L.surfY - 22 && y <= yA + 18)) return 'A';
          if (Math.hypot(x - L.bxP, y - yB) <= 24 || (Math.abs(x - L.bxP) <= 18 && y >= L.surfY - 22 && y <= yB + 18)) return 'B';
          if (x >= L.bx && x <= L.bx + L.bw && y >= L.surfY - 16 && y <= L.by + L.bh) {
            return Math.abs(x - L.ax) < Math.abs(x - L.bxP) ? 'A' : 'B';
          }
          return null;
        }

        return {
          reset() { hA = 0.6; hB = 1.4; sA.set(0.6); sB.set(1.4); dragProbe = null; },
          update(dt) { animT += dt; },
          onPointerDown(x, y, w, h) {
            const L = layout(w, h);
            dragProbe = probeAt(x, y, L);
          },
          onPointerMove(x, y, w, h) {
            const L = layout(w, h);
            hoverProbe = probeAt(x, y, L);
            if (!dragProbe) return;
            const depth = clamp(((y - L.surfY) / L.liqH) * 2.0, 0, 1.9);
            if (dragProbe === 'A') { hA = depth; sA.set(hA); }
            else { hB = depth; sB.set(hB); }
          },
          onPointerUp() { dragProbe = null; },
          draw(ctx, w, h) {
            const col = C();
            const light = col.light;
            const L = layout(w, h);
            const { panelW, bx, by, bw, bh, surfY, liqH, ax, bxP } = L;
            const yOf = hh => surfY + (hh / 2.0) * liqH;
            const pA = (absMode ? p0 : 0) + rho * g * hA;
            const pB = (absMode ? p0 : 0) + rho * g * hB;

            drawBoxPanel(ctx, 18, 18, panelW, h - 36, __t('s.53f6e6d4'));

            // 1. Depth-gradient liquid fill (darker near bottom to represent higher pressure)
            ctx.save();
            const liqG = ctx.createLinearGradient(0, surfY, 0, by + bh);
            if (rho <= 850) {
              // Oil (golden amber)
              liqG.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
              liqG.addColorStop(1, 'rgba(202, 138, 4, 0.68)');
            } else if (rho >= 1150) {
              // Salt water (rich teal-blue)
              liqG.addColorStop(0, 'rgba(45, 212, 191, 0.30)');
              liqG.addColorStop(1, 'rgba(3, 105, 161, 0.78)');
            } else {
              // Pure water (sky to deep blue)
              liqG.addColorStop(0, 'rgba(125, 211, 252, 0.32)');
              liqG.addColorStop(1, 'rgba(29, 78, 216, 0.72)');
            }
            ctx.fillStyle = liqG;
            ctx.beginPath();
            ctx.moveTo(bx + 2, by + bh - 2);
            ctx.lineTo(bx + 2, surfY);
            for (let i = 0; i <= 24; i++) {
              const wx = lerp(bx + 2, bx + bw - 2, i / 24);
              const wy = surfY + Math.sin(animT * 2.4 + i * 0.48) * 1.8;
              ctx.lineTo(wx, wy);
            }
            ctx.lineTo(bx + bw - 2, by + bh - 2);
            ctx.closePath();
            ctx.fill();

            // Meniscus highlight line
            ctx.strokeStyle = rho <= 850 ? 'rgba(254,240,138,0.85)' : 'rgba(186,230,253,0.85)';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let i = 0; i <= 24; i++) {
              const wx = lerp(bx + 2, bx + bw - 2, i / 24);
              const wy = surfY + Math.sin(animT * 2.4 + i * 0.48) * 1.8;
              i === 0 ? ctx.moveTo(wx, wy) : ctx.lineTo(wx, wy);
            }
            ctx.stroke();

            // Glass beaker outline & rim sheen
            ctx.strokeStyle = light ? 'rgba(51,65,85,0.62)' : 'rgba(148,163,184,0.58)';
            ctx.lineWidth = 2.8;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(bx - 5, by);
            ctx.lineTo(bx, by + 6);
            ctx.lineTo(bx, by + bh);
            ctx.lineTo(bx + bw, by + bh);
            ctx.lineTo(bx + bw, by + 6);
            ctx.lineTo(bx + bw + 5, by);
            ctx.stroke();
            ctx.fillStyle = light ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.10)';
            ctx.fillRect(bx + 6, by + 8, 8, bh - 16);
            ctx.restore();

            // 2. Depth ruler along left wall (0.0m -> 2.0m)
            ctx.save();
            ctx.font = 'bold 9.5px monospace';
            ctx.fillStyle = col.dim;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            for (let d = 0; d <= 2.01; d += 0.5) {
              const yy = yOf(d);
              ctx.strokeStyle = col.dim;
              ctx.lineWidth = 1.3;
              ctx.beginPath(); ctx.moveTo(bx - 8, yy); ctx.lineTo(bx + 8, yy); ctx.stroke();
              ctx.fillText(`${fmt(d, 1)}m`, bx - 11, yy);
            }
            ctx.restore();

            // 3. Equal-depth dashed guide line
            const yA = yOf(hA), yB = yOf(hB);
            if (Math.abs(hA - hB) < 0.02) {
              ctx.save();
              ctx.strokeStyle = col.emerald || '#10b981';
              ctx.lineWidth = 1.8;
              ctx.setLineDash([5, 4]);
              ctx.beginPath(); ctx.moveTo(bx + 6, yA); ctx.lineTo(bx + bw - 6, yA); ctx.stroke();
              ctx.restore();
            } else {
              // Subtle Δh bracket on right side of lower probe
              ctx.save();
              ctx.strokeStyle = col.dim;
              ctx.lineWidth = 1;
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.moveTo(ax, yA); ctx.lineTo(bx + bw - 6, yA);
              ctx.moveTo(bxP, yB); ctx.lineTo(bx + bw - 6, yB);
              ctx.stroke();
              ctx.restore();
            }

            // 4. Realistic Pressure Sensor Probes A & B with hydrostatic inward arrows
            const drawProbe = (px, py, depth, lbl, color, pVal, isActive) => {
              ctx.save();
              // Cable
              ctx.strokeStyle = light ? '#475569' : '#94a3b8';
              ctx.lineWidth = 2.6;
              ctx.beginPath(); ctx.moveTo(px, surfY - 22); ctx.lineTo(px, py - 10); ctx.stroke();

              // Hydrostatic pressure arrows around probe (length proportional to depth)
              if (showArrows && depth > 0.05) {
                const aLen = clamp(8 + (depth / 2.0) * 18, 9, 26);
                ctx.strokeStyle = color;
                ctx.globalAlpha = 0.78;
                [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => {
                  const xOut = px + dx * (12 + aLen);
                  const yOut = py + dy * (12 + aLen);
                  const xIn = px + dx * 12;
                  const yIn = py + dy * 12;
                  drawArrow(ctx, xOut, yOut, xIn, yIn, color, 1.7, 5);
                });
                ctx.globalAlpha = 1;
              }

              // Outer ring & glow
              if (isActive) {
                ctx.shadowColor = color;
                ctx.shadowBlur = 12;
              }
              ctx.fillStyle = color;
              ctx.strokeStyle = light ? '#ffffff' : '#0f172a';
              ctx.lineWidth = 2.2;
              ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.shadowBlur = 0;

              // Inner diaphragm circle
              ctx.fillStyle = light ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.75)';
              ctx.beginPath(); ctx.arc(px, py, 4.8, 0, Math.PI * 2); ctx.fill();

              // Letter badge
              ctx.font = 'bold 10.5px sans-serif';
              ctx.fillStyle = color;
              ctx.textAlign = 'center';
              ctx.fillText(lbl, px, surfY - 28);

              // Crisp live pressure pill
              const pStr = `${fmt(pVal / 1000, 1)} kPa`;
              ctx.font = 'bold 9.5px monospace';
              const tw = ctx.measureText(pStr).width + 10;
              const pillY = py < by + bh - 34 ? py + 22 : py - 24;
              ctx.fillStyle = light ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.90)';
              ctx.strokeStyle = color;
              ctx.lineWidth = 1.2;
              drawRoundRect(ctx, px - tw / 2, pillY - 8, tw, 16, 6);
              ctx.fill(); ctx.stroke();
              ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
              ctx.textBaseline = 'middle';
              ctx.fillText(pStr, px, pillY);
              ctx.restore();
            };

            drawProbe(ax, yA, hA, 'A', col.amber, pA, dragProbe === 'A' || hoverProbe === 'A');
            drawProbe(bxP, yB, hB, 'B', col.coral, pB, dragProbe === 'B' || hoverProbe === 'B');

            // 5. Right Panel: Crisp p(h) Graph with Y ticks, dashed projections, and labels
            const gx = 34 + panelW, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, 18, gw, h - 36, absMode ? __t('s.c28a9f81') : __t('s.4d8ceb99'));
            const ox = gx + 56, oy = h - 56, pw = gw - 78, ph = h - 112;
            const pMin = absMode ? 95 : 0;
            const pMax = absMode ? 130 : 26;
            const mx = hh => ox + (hh / 2.0) * (pw - 12);
            const my = pk => oy - clamp((pk - pMin) / (pMax - pMin), 0, 1) * (ph - 12);

            // Grid lines + X/Y ticks
            ctx.save();
            ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
            ctx.font = '9.5px monospace'; ctx.fillStyle = col.dim;
            ctx.textAlign = 'center';
            [0, 0.5, 1.0, 1.5, 2.0].forEach(hh => {
              const xx = mx(hh);
              if (hh > 0) { ctx.beginPath(); ctx.moveTo(xx, oy); ctx.lineTo(xx, oy - ph + 10); ctx.stroke(); }
              ctx.fillText(fmt(hh, 1) + 'm', xx, oy + 14);
            });
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            const yTicks = absMode ? [100, 110, 120, 130] : [0, 5, 10, 15, 20, 25];
            yTicks.forEach(pk => {
              const yy = my(pk);
              if (pk > pMin) { ctx.beginPath(); ctx.moveTo(ox, yy); ctx.lineTo(ox + pw - 8, yy); ctx.stroke(); }
              ctx.fillText(pk + '', ox - 7, yy);
            });
            ctx.restore();

            drawAxes(ctx, ox, oy, pw, ph, 'h (m)', 'p (kPa)');

            // Atmospheric p0 line in absMode
            if (absMode) {
              ctx.save();
              ctx.strokeStyle = col.dim; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2;
              const y0 = my(p0 / 1000);
              ctx.beginPath(); ctx.moveTo(ox, y0); ctx.lineTo(ox + pw - 10, y0); ctx.stroke();
              drawLabel(ctx, 'p₀ = 101.3 kPa', ox + pw - 14, y0 - 9, col.dim, false, 'right');
              ctx.restore();
            }

            // Pressure line
            ctx.strokeStyle = col.accent; ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(mx(0), my((absMode ? p0 : 0) / 1000));
            ctx.lineTo(mx(2.0), my(((absMode ? p0 : 0) + rho * g * 2.0) / 1000));
            ctx.stroke();

            // Projection lines & labeled dots for A and B
            [[hA, pA / 1000, 'A', col.amber], [hB, pB / 1000, 'B', col.coral]].forEach(([hh, pk, lbl, c]) => {
              const px = mx(hh), py = my(pk);
              ctx.save();
              ctx.strokeStyle = c; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, py); ctx.lineTo(ox, py); ctx.stroke();
              ctx.restore();
              ctx.fillStyle = c;
              ctx.strokeStyle = light ? '#fff' : '#0f172a';
              ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.arc(px, py, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              drawLabel(ctx, `${lbl} (${fmt(pk,1)})`, px + 8, py - 10, c, false, 'left');
            });

            api.setReadout('pA', `${fmt(pA / 1000, 2)} kPa`, col.amber);
            api.setReadout('pB', `${fmt(pB / 1000, 2)} kPa`, col.coral);
            api.setReadout('dp', `${fmt(Math.abs(pB - pA) / 1000, 2)} kPa`, col.accent);
            api.setStatus(Math.abs(hA - hB) < 0.02 ? __t('s.0bad4ead') : __t('s.5941d1b2', fmt(Math.abs(hB - hA), 2), fmt(Math.abs(pB - pA) / 1000, 2)));
          }
        };
      }
    }


    ,
    {
      id: 'freefall_tube', grade: '10', topic: __t('s.598b7989'),
      title: __t('s.ca678631'),
      hint: __t('s.a3f0651a'),
      formulas: [__t('s.e569b5ca'), __t('s.b781f927')],
      guide: __t('s.210fcdea'),
      create(api) {
        let vacuum = true, showVec = true, g = 9.8, H = 18;
        let t = 0, waitTimer = 0;
        let yBall = 0, vBall = 0, yFeath = 0, vFeath = 0;
        let hitBall = false, hitFeath = false;
        let tBallHit = 0, tFeathHit = 0;
        let impactBall = 0, impactFeath = 0;
        let gaugeNeedle = 0; // 0 = vacuum (0 atm), 1 = air (1 atm)
        let strobe = [];
        let lastStrobe = -1;
        let curveBall = [], curveFeath = [];
        let preBallT = 0, preFeathT = 0, vTerm = 3.8;
        let lastGeom = null;

        // Ambient air particles (normalized inside tube)
        const airParts = Array.from({ length: 34 }, (_, idx) => ({
          nx: ((idx * 37) % 100) / 100 * 0.84 + 0.08,
          ny: ((idx * 53 + 17) % 100) / 100,
          r: 1.3 + (idx % 3) * 0.65,
          ph: idx * 0.9,
          sp: 0.4 + (idx % 5) * 0.14
        }));

        const tToggleVac = api.addToggle({
          label: __t('s.adc448a8'),
          checked: true,
          onChange: v => { vacuum = v; restart(); }
        });
        api.addToggle({
          label: __t('s.0a1448e4'),
          checked: true,
          onChange: v => { showVec = v; }
        });
        const sG = api.addSlider({
          label: __t('s.2a619a16'),
          min: 1.6, max: 15.0, step: 0.1, value: g, unit: 'm/s²',
          onChange: v => { g = v; restart(); }
        });
        const sH = api.addSlider({
          label: __t('s.05b84b11'),
          min: 5, max: 25, step: 1, value: H, unit: 'm',
          onChange: v => { H = v; restart(); }
        });
        api.addButtons([
          { label: __t('s.b90bc055'), primary: true, onClick: () => restart() },
          { label: __t('s.0c0268e0'), onClick: () => { g = 9.8; sG.set(9.8); restart(); } },
          { label: __t('s.411bf34f'), onClick: () => { g = 1.6; sG.set(1.6); restart(); } },
          { label: __t('s.8b42def8'), onClick: () => { g = 3.7; sG.set(3.7); restart(); } }
        ]);
        api.addReadout('tBall', __t('s.116528f3'));
        api.addReadout('tFeath', __t('s.d39fe745'));
        api.addReadout('vBall', __t('s.22746627'));
        api.addReadout('vFeath', __t('s.9a4d1c5b'));

        function computeTotals() {
          preBallT = Math.sqrt((2 * H) / g);
          if (vacuum) {
            preFeathT = preBallT;
            vTerm = g * preBallT;
          } else {
            // Quadratic drag model tuned so feather approaches terminal velocity smoothly
            vTerm = 3.8 * Math.sqrt(g / 9.8);
            const kd = g / (vTerm * vTerm);
            let yf = 0, vf = 0, tf = 0;
            const step = 0.005;
            while (yf < H && tf < 25) {
              const a = Math.max(0, g - kd * vf * vf);
              vf += a * step;
              yf += vf * step;
              tf += step;
            }
            preFeathT = tf;
          }
        }

        function restart() {
          t = 0;
          waitTimer = 0;
          yBall = 0; vBall = 0;
          yFeath = 0; vFeath = 0;
          hitBall = false; hitFeath = false;
          tBallHit = 0; tFeathHit = 0;
          impactBall = 0; impactFeath = 0;
          strobe = [];
          lastStrobe = -1;
          curveBall = [{ t: 0, y: 0, v: 0 }];
          curveFeath = [{ t: 0, y: 0, v: 0 }];
          computeTotals();
        }

        computeTotals();
        curveBall = [{ t: 0, y: 0, v: 0 }];
        curveFeath = [{ t: 0, y: 0, v: 0 }];

        function drawFeather(ctx, x, y, angle, scale, light) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle + 0.14);
          ctx.scale(scale, scale);

          // Soft ivory-white to pale silver feather gradient (pops on both light & dark glass)
          const vaneGrad = ctx.createLinearGradient(-10, -22, 10, 12);
          vaneGrad.addColorStop(0, '#ffffff');
          vaneGrad.addColorStop(0.55, light ? '#f1f5f9' : '#e2e8f0');
          vaneGrad.addColorStop(1, light ? '#cbd5e1' : '#94a3b8');

          // Slender, slightly curved bird feather vane with realistic V-notches
          ctx.beginPath();
          ctx.moveTo(0, -22);
          // Right vane (wider, curved with feather notches)
          ctx.quadraticCurveTo(6.5, -18, 9.2, -10.5);
          ctx.lineTo(5.6, -8.5);
          ctx.lineTo(9.8, -4.5);
          ctx.quadraticCurveTo(10.5, 2, 7.6, 7.5);
          ctx.lineTo(4.2, 7.2);
          ctx.lineTo(6.0, 10.6);
          ctx.quadraticCurveTo(3.6, 13.8, 0.8, 13.6);
          // Left vane (narrower, asymmetric flight-feather profile)
          ctx.quadraticCurveTo(-2.5, 13.4, -4.8, 9.8);
          ctx.lineTo(-2.8, 7.8);
          ctx.lineTo(-6.6, 5.2);
          ctx.quadraticCurveTo(-8.4, -1.5, -7.2, -8.5);
          ctx.lineTo(-4.0, -9.8);
          ctx.lineTo(-5.6, -13.5);
          ctx.quadraticCurveTo(-3.4, -19, 0, -22);
          ctx.closePath();

          ctx.fillStyle = vaneGrad;
          ctx.fill();
          ctx.strokeStyle = light ? '#64748b' : '#cbd5e1';
          ctx.lineWidth = 1.05;
          ctx.lineJoin = 'round';
          ctx.stroke();

          // Subtle soft feather-barb sheen (curving upward-outward from the rachis)
          ctx.strokeStyle = light ? 'rgba(100,116,139,0.42)' : 'rgba(71,85,105,0.48)';
          ctx.lineWidth = 0.85;
          ctx.lineCap = 'round';
          const barbs = [
            { y: -15, l: -4.2, r: 6.2 },
            { y: -11, l: -5.4, r: 7.4 },
            { y: -6.5, l: -6.0, r: 8.2 },
            { y: -2, l: -6.4, r: 8.2 },
            { y: 2.5, l: -5.6, r: 7.0 },
            { y: 6.5, l: -4.2, r: 5.2 },
            { y: 10, l: -2.8, r: 3.4 }
          ];
          for (const b of barbs) {
            ctx.beginPath();
            ctx.moveTo(0.4, b.y);
            ctx.quadraticCurveTo(b.l * 0.55, b.y - 2.6, b.l, b.y - 4.2);
            ctx.moveTo(0.4, b.y);
            ctx.quadraticCurveTo(b.r * 0.55, b.y - 2.4, b.r, b.y - 4.0);
            ctx.stroke();
          }

          // Delicate downy wisps near the base of the vane
          ctx.strokeStyle = light ? 'rgba(148,163,184,0.75)' : 'rgba(226,232,240,0.65)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(0.2, 12.2); ctx.quadraticCurveTo(-4.5, 13.5, -5.2, 16.0);
          ctx.moveTo(0.4, 12.2); ctx.quadraticCurveTo(4.2, 13.4, 4.8, 15.8);
          ctx.stroke();

          // Graceful curved central rachis + bare tapered quill stem at bottom
          ctx.strokeStyle = light ? '#475569' : '#f8fafc';
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, -21);
          ctx.quadraticCurveTo(1.2, -3, -0.2, 13.5);
          ctx.stroke();

          ctx.strokeStyle = light ? '#334155' : '#e2e8f0';
          ctx.lineWidth = 1.85;
          ctx.beginPath();
          ctx.moveTo(-0.2, 13.2);
          ctx.quadraticCurveTo(-1.0, 18.5, -1.6, 22.8);
          ctx.stroke();

          ctx.restore();
        }

        function drawSteelBall(ctx, x, y, r) {
          ctx.save();
          const gBall = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.12, x, y, r);
          gBall.addColorStop(0, '#f8fafc');
          gBall.addColorStop(0.28, '#cbd5e1');
          gBall.addColorStop(0.68, '#475569');
          gBall.addColorStop(1, '#0f172a');
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = gBall;
          ctx.fill();
          ctx.strokeStyle = 'rgba(226,232,240,0.45)';
          ctx.lineWidth = 0.9;
          ctx.stroke();
          ctx.restore();
        }

        return {
          reset() { vacuum = true; tToggleVac.set(true); g = 9.8; sG.set(9.8); H = 18; sH.set(18); restart(); },
          onPointerDown(x, y) {
            if (!lastGeom) return;
            // Click on pressure gauge / stopcock valve to toggle vacuum
            if (Math.hypot(x - lastGeom.gaugeX, y - lastGeom.gaugeY) <= lastGeom.gaugeR + 14 ||
                Math.hypot(x - lastGeom.valveX, y - lastGeom.valveY) <= 18) {
              vacuum = !vacuum;
              tToggleVac.set(vacuum);
              restart();
              return;
            }
            // Click inside glass tube to drop/replay immediately
            if (x >= lastGeom.tx && x <= lastGeom.tx + lastGeom.tw && y >= lastGeom.ty && y <= lastGeom.ty + lastGeom.th) {
              restart();
            }
          },
          update(dt) {
            const clampedDt = Math.min(dt, 0.05);
            const targetNeedle = vacuum ? 0 : 1;
            gaugeNeedle = lerp(gaugeNeedle, targetNeedle, Math.min(1, clampedDt * 8));

            impactBall = Math.max(0, impactBall - clampedDt * 3.2);
            impactFeath = Math.max(0, impactFeath - clampedDt * 3.2);

            if (hitBall && hitFeath) {
              waitTimer += clampedDt;
              if (waitTimer > 1.8) restart();
              return;
            }

            const steps = 8;
            const sub = clampedDt / steps;
            const kd = vacuum ? 0 : g / (vTerm * vTerm);

            for (let k = 0; k < steps; k++) {
              t += sub;
              if (!hitBall) {
                vBall += g * sub;
                yBall += vBall * sub;
                if (yBall >= H) {
                  yBall = H;
                  vBall = g * preBallT;
                  hitBall = true;
                  tBallHit = preBallT;
                  impactBall = 1.0;
                }
              }
              if (!hitFeath) {
                const aF = vacuum ? g : Math.max(0, g - kd * vFeath * vFeath);
                vFeath += aF * sub;
                yFeath += vFeath * sub;
                if (yFeath >= H) {
                  yFeath = H;
                  hitFeath = true;
                  tFeathHit = t;
                  impactFeath = 1.0;
                }
              }
            }

            // Sample strobe dots at equal time intervals
            const strobeStep = Math.max(0.22, preBallT / 7.5);
            if (t - lastStrobe >= strobeStep || lastStrobe < 0) {
              lastStrobe = t;
              strobe.push({ yb: yBall, yf: yFeath, hb: hitBall, hf: hitFeath });
              if (strobe.length > 26) strobe.shift();
            }

            // Sample graph curves
            const lastPt = curveBall[curveBall.length - 1];
            if (!lastPt || t - lastPt.t >= 0.035 || (hitBall && hitFeath)) {
              curveBall.push({ t, y: yBall, v: hitBall ? g * preBallT : vBall });
              curveFeath.push({ t, y: yFeath, v: vFeath });
              if (curveBall.length > 220) curveBall.shift();
              if (curveFeath.length > 220) curveFeath.shift();
            }
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);

            const wide = w >= 540;
            const cx = wide ? Math.max(150, w * 0.30) : w * 0.45;
            const tw = wide ? Math.min(156, Math.max(120, w * 0.20)) : Math.min(148, w * 0.44);
            const yTop = 64;
            const yBot = h - 62;
            const tubeH = Math.max(160, yBot - yTop);
            const ballR = 11.5;
            const padH = 12;
            const dropTop = yTop + 26;
            const dropBot = yBot - padH - ballR - 1;
            const dropSpan = Math.max(100, dropBot - dropTop);
            const sc = dropSpan / H;
            const tx = cx - tw / 2;

            const gaugeR = 26;
            const valveX = tx + tw + 22;
            const valveY = yBot - 42;
            const gaugeX = wide ? Math.min(tx + tw + 68, w * 0.50) : Math.min(w - 38, tx + tw + 46);
            const gaugeY = yBot - 92;
            lastGeom = { tx, ty: yTop, tw, th: tubeH, gaugeX, gaugeY, gaugeR, valveX, valveY };

            // Lab stand base & vertical support rod behind tube
            const baseW = tw + 74;
            const baseY = yBot + 16;
            const standX = tx - 26;
            ctx.save();
            // Steel rod
            const rodGrad = ctx.createLinearGradient(standX - 3, 0, standX + 3, 0);
            rodGrad.addColorStop(0, light ? '#475569' : '#334155');
            rodGrad.addColorStop(0.4, light ? '#cbd5e1' : '#94a3b8');
            rodGrad.addColorStop(1, light ? '#334155' : '#1e293b');
            ctx.fillStyle = rodGrad;
            ctx.fillRect(standX - 3, yTop - 16, 6, baseY - (yTop - 16));

            // Stand clamp arms holding the tube
            [yTop + 44, yBot - 46].forEach(cyClamp => {
              ctx.fillStyle = light ? '#475569' : '#64748b';
              ctx.fillRect(standX - 4, cyClamp - 5, tx - standX + 6, 10);
              ctx.fillStyle = light ? '#1e293b' : '#334155';
              drawRoundRect(ctx, standX - 8, cyClamp - 8, 12, 16, 3);
              ctx.fill();
            });

            // Wooden / slate weighted lab base
            const baseGrad = ctx.createLinearGradient(0, baseY, 0, baseY + 18);
            baseGrad.addColorStop(0, light ? '#64748b' : '#334155');
            baseGrad.addColorStop(1, light ? '#334155' : '#0f172a');
            drawRoundRect(ctx, cx - baseW / 2 - 8, baseY, baseW + 16, 18, 5);
            ctx.fillStyle = baseGrad;
            ctx.fill();
            ctx.strokeStyle = light ? '#1e293b' : '#475569';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();

            // Graduated vertical ruler (left of tube)
            const rulerX = tx - 48;
            ctx.save();
            ctx.strokeStyle = col.axis;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(rulerX, dropTop);
            ctx.lineTo(rulerX, dropBot + ballR);
            ctx.stroke();

            const majorStep = H <= 10 ? 2 : (H <= 20 ? 5 : 5);
            ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            for (let m = 0; m <= H; m += 1) {
              const my = dropTop + m * sc;
              const isMajor = (m === 0 || m === H || m % majorStep === 0);
              ctx.strokeStyle = isMajor ? col.axis : col.muted;
              ctx.lineWidth = isMajor ? 1.5 : 0.9;
              ctx.beginPath();
              ctx.moveTo(rulerX - (isMajor ? 7 : 3.5), my);
              ctx.lineTo(rulerX, my);
              ctx.stroke();
              if (isMajor && (m === 0 || m === H || Math.abs(H - m) >= majorStep * 0.45)) {
                ctx.fillStyle = col.dim;
                ctx.fillText(m === 0 ? '0 m' : `${m}`, rulerX - 10, my);
              }
            }
            // Release line dashed marker
            ctx.strokeStyle = col.cyan;
            ctx.lineWidth = 1.1;
            ctx.setLineDash([4, 4]);
            ctx.globalAlpha = 0.45;
            ctx.beginPath();
            ctx.moveTo(rulerX, dropTop);
            ctx.lineTo(tx + tw, dropTop);
            ctx.stroke();
            ctx.restore();

            // Side vacuum hose, stopcock valve & analog pressure gauge
            ctx.save();
            // Connector tube
            ctx.strokeStyle = light ? '#64748b' : '#94a3b8';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(tx + tw - 1, valveY);
            ctx.lineTo(valveX + 14, valveY);
            ctx.lineTo(valveX + 14, gaugeY + gaugeR);
            ctx.lineTo(gaugeX, gaugeY + gaugeR);
            ctx.stroke();
            ctx.strokeStyle = light ? '#cbd5e1' : '#334155';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Brass stopcock valve
            ctx.fillStyle = vacuum ? '#10b981' : '#f59e0b';
            ctx.strokeStyle = light ? '#1e293b' : '#f8fafc';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(valveX, valveY, 7, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            // Handle rotates 90 deg between closed (vacuum) and open (air)
            ctx.save();
            ctx.translate(valveX, valveY);
            ctx.rotate(gaugeNeedle * Math.PI * 0.5);
            drawRoundRect(ctx, -11, -3, 22, 6, 2);
            ctx.fillStyle = light ? '#334155' : '#e2e8f0';
            ctx.fill();
            ctx.restore();

            // Analog pressure gauge
            ctx.beginPath();
            ctx.arc(gaugeX, gaugeY, gaugeR, 0, Math.PI * 2);
            ctx.fillStyle = light ? '#f8fafc' : '#0f172a';
            ctx.fill();
            ctx.strokeStyle = light ? '#475569' : '#94a3b8';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Gauge color arcs: green (vacuum) -> amber (air)
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(gaugeX, gaugeY, gaugeR - 6, Math.PI * 0.78, Math.PI * 1.38);
            ctx.strokeStyle = col.accent;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(gaugeX, gaugeY, gaugeR - 6, Math.PI * 1.38, Math.PI * 2.22);
            ctx.strokeStyle = col.amber;
            ctx.stroke();

            // Gauge needle
            const needleAng = lerp(Math.PI * 0.85, Math.PI * 2.15, gaugeNeedle);
            ctx.strokeStyle = col.coral;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(gaugeX, gaugeY);
            ctx.lineTo(gaugeX + Math.cos(needleAng) * (gaugeR - 7), gaugeY + Math.sin(needleAng) * (gaugeR - 7));
            ctx.stroke();
            ctx.fillStyle = col.text;
            ctx.beginPath(); ctx.arc(gaugeX, gaugeY, 3, 0, Math.PI * 2); ctx.fill();

            ctx.font = '700 9.5px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = vacuum ? col.accent : col.amber;
            ctx.fillText(vacuum ? '0 atm' : '1 atm', gaugeX, gaugeY + 13);
            ctx.font = '600 9.5px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.fillStyle = col.dim;
            ctx.fillText(__t('s.5df382a8'), gaugeX, gaugeY - gaugeR - 9);
            ctx.restore();

            // 3D Glass Newton Tube body
            ctx.save();
            drawRoundRect(ctx, tx, yTop, tw, tubeH, 16);
            const tubeGrad = ctx.createLinearGradient(tx, 0, tx + tw, 0);
            if (vacuum) {
              tubeGrad.addColorStop(0, light ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.12)');
              tubeGrad.addColorStop(0.18, light ? 'rgba(255,255,255,0.45)' : 'rgba(226,232,240,0.09)');
              tubeGrad.addColorStop(0.55, light ? 'rgba(241,245,249,0.08)' : 'rgba(15,23,42,0.18)');
              tubeGrad.addColorStop(0.88, light ? 'rgba(148,163,184,0.16)' : 'rgba(148,163,184,0.08)');
              tubeGrad.addColorStop(1, light ? 'rgba(100,116,139,0.28)' : 'rgba(148,163,184,0.18)');
            } else {
              tubeGrad.addColorStop(0, light ? 'rgba(56,189,248,0.22)' : 'rgba(56,189,248,0.18)');
              tubeGrad.addColorStop(0.22, light ? 'rgba(224,242,254,0.52)' : 'rgba(125,211,252,0.16)');
              tubeGrad.addColorStop(0.65, light ? 'rgba(186,230,253,0.26)' : 'rgba(14,165,233,0.12)');
              tubeGrad.addColorStop(1, light ? 'rgba(14,165,233,0.28)' : 'rgba(56,189,248,0.20)');
            }
            ctx.fillStyle = tubeGrad;
            ctx.fill();
            ctx.strokeStyle = light ? 'rgba(71,85,105,0.65)' : 'rgba(186,230,253,0.55)';
            ctx.lineWidth = 2.2;
            ctx.stroke();

            // Inner vertical specular highlight
            ctx.fillStyle = light ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.11)';
            ctx.fillRect(tx + 9, yTop + 18, 6, tubeH - 36);
            ctx.fillStyle = light ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.05)';
            ctx.fillRect(tx + tw - 12, yTop + 20, 3, tubeH - 40);

            // Air molecules when not in vacuum
            if (!vacuum) {
              ctx.fillStyle = light ? 'rgba(2,132,199,0.28)' : 'rgba(125,211,252,0.35)';
              airParts.forEach(p => {
                const px = tx + p.nx * tw + Math.sin(t * p.sp * 2.2 + p.ph) * 4;
                const py = dropTop + ((p.ny + t * p.sp * 0.04) % 1) * (dropSpan + 4);
                ctx.beginPath();
                ctx.arc(px, py, p.r, 0, Math.PI * 2);
                ctx.fill();
              });
            }
            ctx.restore();

            // Top brass cap & release clamp
            ctx.save();
            const capGrad = ctx.createLinearGradient(tx - 5, 0, tx + tw + 5, 0);
            capGrad.addColorStop(0, '#78350f');
            capGrad.addColorStop(0.35, '#fbbf24');
            capGrad.addColorStop(0.75, '#d97706');
            capGrad.addColorStop(1, '#78350f');
            drawRoundRect(ctx, tx - 4, yTop - 6, tw + 8, 16, 4);
            ctx.fillStyle = capGrad;
            ctx.fill();
            ctx.strokeStyle = light ? '#451a03' : '#fde68a';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Bottom brass flange
            drawRoundRect(ctx, tx - 4, yBot - 2, tw + 8, 18, 4);
            ctx.fillStyle = capGrad;
            ctx.fill();
            ctx.stroke();

            // Rubber cushion pad inside bottom of tube
            const cushionCompress = Math.max(impactBall, impactFeath) * 2.5;
            drawRoundRect(ctx, tx + 4, yBot - padH + cushionCompress, tw - 8, padH - cushionCompress + 1, 3);
            ctx.fillStyle = light ? '#334155' : '#1e293b';
            ctx.fill();
            ctx.restore();

            // Status pill badge above tube
            ctx.save();
            const modeText = vacuum ? __t('s.0e5c2c7e') : __t('s.2e4dcae4');
            const modeCol = vacuum ? col.accent : col.amber;
            drawRoundRect(ctx, cx - tw / 2, yTop - 36, tw, 22, 11);
            ctx.fillStyle = vacuum
              ? (light ? 'rgba(5,150,105,0.12)' : 'rgba(0,230,118,0.12)')
              : (light ? 'rgba(217,119,6,0.12)' : 'rgba(251,191,36,0.14)');
            ctx.fill();
            ctx.strokeStyle = modeCol;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.fillStyle = modeCol;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(modeText, cx, yTop - 25);
            ctx.restore();

            const ballX = cx - tw * 0.24;
            const feathBaseX = cx + tw * 0.24;
            const feathSway = (!vacuum && !hitFeath) ? Math.sin(t * 4.4) * 8 : 0;
            const feathTilt = (!vacuum && !hitFeath) ? Math.sin(t * 4.4 + 0.6) * 0.36 + 0.14 : 0.08;
            const feathX = feathBaseX + feathSway;
            const curBY = dropTop + yBall * sc;
            const curFY = dropTop + yFeath * sc;

            // Stroboscopic trail (ảnh hoạt nghiệm)
            ctx.save();
            strobe.forEach((pt, idx) => {
              const alpha = 0.14 + (idx / Math.max(1, strobe.length)) * 0.28;
              if (!pt.hb || idx === strobe.length - 1) {
                ctx.fillStyle = col.cyan;
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                ctx.arc(ballX, dropTop + pt.yb * sc, 3.2, 0, Math.PI * 2);
                ctx.fill();
              }
              if (!pt.hf || idx === strobe.length - 1) {
                ctx.fillStyle = col.amber;
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                ctx.arc(feathBaseX, dropTop + pt.yf * sc, 3.0, 0, Math.PI * 2);
                ctx.fill();
              }
            });
            ctx.restore();

            // Subtle landing contact shadow
            if (yBall > H * 0.85) {
              const sh = clamp((yBall / H - 0.85) / 0.15, 0, 1);
              ctx.save();
              ctx.fillStyle = `rgba(0,0,0,${0.32 * sh})`;
              ctx.beginPath();
              ctx.ellipse(ballX, yBot - padH + 2, ballR * (0.6 + 0.4 * sh), 3, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            // Velocity & force vectors
            if (showVec) {
              const vScale = Math.min(54, dropSpan * 0.24) / Math.max(10, g * preBallT);
              if (!hitBall && vBall > 0.3) {
                const lenB = Math.max(12, vBall * vScale);
                drawArrow(ctx, ballX, curBY + ballR, ballX, Math.min(yBot - 6, curBY + ballR + lenB), col.cyan, 2.2, 7.5, 'v_b', true);
              }
              if (!hitFeath && vFeath > 0.2) {
                const lenF = Math.max(12, vFeath * vScale);
                drawArrow(ctx, feathX, curFY + 12, feathX, Math.min(yBot - 6, curFY + 12 + lenF), col.amber, 2.2, 7.5, 'v_l', true);
              }
              // Force balance arrows on feather in air mode (P downward, F_c upward)
              if (!vacuum && !hitFeath) {
                const fLen = 28;
                const dragRatio = clamp((vFeath * vFeath) / (vTerm * vTerm), 0, 1);
                drawArrow(ctx, feathX + 16, curFY, feathX + 16, curFY + fLen, col.coral, 1.8, 6.5, 'P', true);
                if (dragRatio > 0.08) {
                  drawArrow(ctx, feathX + 16, curFY, feathX + 16, curFY - fLen * dragRatio, col.violet, 1.8, 6.5, 'F_c', true);
                }
              }
            }

            // Draw steel ball & feather
            drawSteelBall(ctx, ballX, curBY, ballR);
            drawFeather(ctx, feathX, curFY, feathTilt, 0.98, light);

            // Object labels below cushion pad
            drawLabel(ctx, __t('s.3e2e679c'), ballX, baseY - 12, col.cyan, false, 'center');
            drawLabel(ctx, __t('s.befd6793'), feathBaseX, baseY - 12, col.amber, false, 'center');

            // Live elapsed timer badge at bottom-left of tube
            drawLabel(ctx, `t = ${fmt(t, 2)} s`, cx, baseY + 30, col.dim, false, 'center');

            // Right-side comparison graph panel (when canvas is wide enough)
            if (wide) {
              const gx = Math.max(gaugeX + gaugeR + 24, w * 0.54);
              const gw = w - gx - 18;
              if (gw >= 170) {
                const tMax = Math.max(preBallT, preFeathT) * 1.06;
                const vMax = Math.max(10, g * preBallT * 1.08);
                const gap = 14;
                const topH = Math.floor((h - 54 - gap) * 0.49);
                const botH = h - 54 - gap - topH;

                // Helper to draw a graph box with numbered grid
                const drawChart = (py, ph, title, yMax, yUnit, yKey, isVel) => {
                  drawBoxPanel(ctx, gx, py, gw, ph, title);
                  const pl = gx + 38, pr = gx + gw - 16;
                  const pt = py + 30, pb = py + ph - 26;
                  const pw = pr - pl, phIn = pb - pt;

                  // Horizontal grid + Y labels
                  ctx.save();
                  ctx.font = '600 9.5px -apple-system, BlinkMacSystemFont, sans-serif';
                  ctx.textAlign = 'right';
                  ctx.textBaseline = 'middle';
                  const ny = 4;
                  for (let i = 0; i <= ny; i++) {
                    const yy = pb - (i / ny) * phIn;
                    ctx.strokeStyle = col.grid;
                    ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(pl, yy); ctx.lineTo(pr, yy); ctx.stroke();
                    ctx.fillStyle = col.dim;
                    const val = (i / ny) * yMax;
                    ctx.fillText(val >= 10 ? `${Math.round(val)}` : fmt(val, 1), pl - 6, yy);
                  }

                  // Vertical grid + X labels
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'top';
                  const nx = 4;
                  for (let i = 0; i <= nx; i++) {
                    const xx = pl + (i / nx) * pw;
                    ctx.strokeStyle = col.grid;
                    ctx.beginPath(); ctx.moveTo(xx, pt); ctx.lineTo(xx, pb); ctx.stroke();
                    ctx.fillStyle = col.dim;
                    ctx.fillText(fmt((i / nx) * tMax, 1), xx, pb + 5);
                  }

                  // Axes
                  ctx.strokeStyle = col.axis;
                  ctx.lineWidth = 1.4;
                  ctx.beginPath();
                  ctx.moveTo(pl, pt); ctx.lineTo(pl, pb); ctx.lineTo(pr, pb);
                  ctx.stroke();

                  ctx.fillStyle = col.muted;
                  ctx.textAlign = 'right';
                  ctx.textBaseline = 'bottom';
                  ctx.fillText('t (s)', pr, pb - 3);
                  ctx.textAlign = 'left';
                  ctx.fillText(yUnit, pl + 4, pt + 10);

                  // Theoretical terminal velocity dashed line on v(t) in air mode
                  if (isVel && !vacuum && vTerm < yMax) {
                    const vyT = pb - (vTerm / yMax) * phIn;
                    ctx.strokeStyle = col.amber;
                    ctx.globalAlpha = 0.5;
                    ctx.setLineDash([4, 4]);
                    ctx.beginPath(); ctx.moveTo(pl, vyT); ctx.lineTo(pr, vyT); ctx.stroke();
                    ctx.setLineDash([]);
                    ctx.globalAlpha = 1;
                    drawLabel(ctx, `v_gh = ${fmt(vTerm, 1)} m/s`, pr - 2, vyT - 8, col.amber, false, 'right');
                  }

                  // Plot curves
                  const plotSeries = (arr, color, dashed) => {
                    if (arr.length < 2) return;
                    ctx.beginPath();
                    arr.forEach((p, idx) => {
                      const px = pl + clamp(p.t / tMax, 0, 1) * pw;
                      const pyVal = pb - clamp(p[yKey] / yMax, 0, 1) * phIn;
                      if (idx === 0) ctx.moveTo(px, pyVal);
                      else ctx.lineTo(px, pyVal);
                    });
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 2.3;
                    ctx.setLineDash(dashed ? [6, 5] : []);
                    ctx.stroke();
                    ctx.setLineDash([]);

                    const last = arr[arr.length - 1];
                    const lx = pl + clamp(last.t / tMax, 0, 1) * pw;
                    const ly = pb - clamp(last[yKey] / yMax, 0, 1) * phIn;
                    ctx.fillStyle = color;
                    ctx.beginPath(); ctx.arc(lx, ly, 3.8, 0, Math.PI * 2); ctx.fill();
                  };

                  plotSeries(curveBall, col.cyan, false);
                  plotSeries(curveFeath, col.amber, vacuum);
                  ctx.restore();
                };

                drawChart(26, topH, __t('s.60c9ebda'), H * 1.06, 'h (m)', 'y', false);
                drawChart(26 + topH + gap, botH, __t('s.28f5d020'), vMax, 'v (m/s)', 'v', true);

                // Shared legend at bottom of right panel
                const legY = h - 14;
                ctx.save();
                ctx.fillStyle = col.cyan;
                ctx.fillRect(gx + 10, legY - 3, 14, 3);
                drawLabel(ctx, __t('s.3e2e679c'), gx + 29, legY - 1, col.cyan, false, 'left');
                ctx.fillStyle = col.amber;
                ctx.fillRect(gx + 96, legY - 3, 14, 3);
                drawLabel(ctx, vacuum ? __t('s.06407609') : __t('s.0abca8c7'), gx + 115, legY - 1, col.amber, false, 'left');
                ctx.restore();
              }
            }

            // Update HTML readouts (using proper subscripts defined in addReadout)
            api.setReadout('tBall', `${fmt(preBallT, 2)} s`, col.cyan);
            api.setReadout('tFeath', `${fmt(preFeathT, 2)} s`, vacuum ? col.accent : col.amber);
            api.setReadout('vBall', `${fmt(hitBall ? g * preBallT : vBall, 1)} m/s`, col.cyan);
            api.setReadout('vFeath', `${fmt(vFeath, 1)} m/s`, vacuum ? col.accent : col.amber);
            api.setStatus(
              vacuum
                ? __t('s.7a5db553', fmt(g, 1), fmt(preBallT, 2))
                : __t('s.599afdb9', fmt(vTerm, 1), fmt(preFeathT - preBallT, 2))
            );
          }
        };
      }
    },
    {
      id: 'newton1', grade: '10', topic: __t('s.ea4e1150'),
      title: __t('s.17d2e9c1'),
      hint: __t('s.859a81cb'),
      formulas: ['ΣF = 0 ⇒ v = const', __t('s.4ceb3939')],
      guide: __t('s.41f4d65a'),
      create(api) {
        let mu = 0.0, rightSlope = 0.55, s = -1.0, v = 0, trail = [];
        const leftSlope = 0.80, h0 = 0.80; // drop from s=-1.0 => h = 0.80m
        api.addSlider({ label: __t('s.3cb7521c'), min: 0, max: 0.20, step: 0.01, value: mu, onChange: val => mu = val });
        api.addSlider({ label: __t('s.070408dc'), min: 0.0, max: 1.0, step: 0.05, value: rightSlope, onChange: val => rightSlope = val });
        api.addButtons([
          { label: __t('s.b90bc055'), primary: true, onClick: () => { s = -1.0; v = 0; trail = []; } },
          { label: __t('s.8ecb0671'), onClick: () => { rightSlope = 0; s = -1.0; v = 0; trail = []; } }
        ]);
        api.addReadout('pos', __t('s.d06cc29c'));
        api.addReadout('h', __t('s.b4b66c94'));
        api.addReadout('v', __t('s.a529dbff'));

        const heightAt = x => x < 0 ? (-x) * leftSlope : x * rightSlope;

        return {
          reset() { s = -1.0; v = 0; trail = []; },
          update(dt) {
            const steps = 6, sub = dt / steps;
            for (let k = 0; k < steps; k++) {
              // Smooth transition through valley around |x| < 0.06
              const slope = s < -0.06 ? -leftSlope : (s > 0.06 ? rightSlope : lerp(-leftSlope, rightSlope, (s + 0.06) / 0.12));
              const sinA = slope / Math.sqrt(1 + slope * slope);
              const cosA = 1 / Math.sqrt(1 + slope * slope);
              const gAlong = -9.8 * sinA;
              const fMag = mu * 9.8 * cosA;
              let a = gAlong;
              if (Math.abs(v) > 0.015) a -= Math.sign(v) * fMag;
              else if (Math.abs(gAlong) <= fMag) { v = 0; break; }
              else a -= Math.sign(gAlong) * fMag;
              const prevV = v;
              v += a * sub;
              if (prevV * v < 0 && Math.abs(gAlong) <= fMag) v = 0;
              s += v * sub * 0.42;
              if (s < -1.18) { s = -1.18; v = 0; }
              if (s > 1.85) { s = 1.85; v = 0; }
            }
            trail.push(s);
            if (trail.length > 26) trail.shift();
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w * 0.36, fy = h * 0.78;
            const pxM = Math.min(185, (w - 110) / 3.1);
            const yOf = x => fy - heightAt(x) * pxM * 0.85;

            // Ground floor hatching
            ctx.save();
            ctx.strokeStyle = light ? '#475569' : '#64748b';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(24, fy + 10); ctx.lineTo(w - 24, fy + 10); ctx.stroke();
            ctx.strokeStyle = light ? 'rgba(71,85,105,0.2)' : 'rgba(148,163,184,0.18)';
            ctx.lineWidth = 1.1;
            for (let gx = 28; gx < w - 24; gx += 16) {
              ctx.beginPath(); ctx.moveTo(gx, fy + 10); ctx.lineTo(gx - 8, fy + 19); ctx.stroke();
            }
            ctx.restore();

            // Wooden/slate ramp supports under left & right ramps
            const xL = cx - 1.18 * pxM, yL = yOf(-1.18);
            const xR = cx + 1.85 * pxM, yR = yOf(1.85);
            ctx.save();
            ctx.fillStyle = light ? 'rgba(148,163,184,0.28)' : 'rgba(30,41,59,0.72)';
            ctx.beginPath();
            ctx.moveTo(xL, yL); ctx.lineTo(cx, fy); ctx.lineTo(xR, yR);
            ctx.lineTo(xR, fy + 10); ctx.lineTo(xL, fy + 10); ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Initial height dashed reference line h0
            const yH0 = fy - h0 * pxM * 0.85;
            ctx.save();
            ctx.strokeStyle = col.amber;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 5]);
            ctx.beginPath(); ctx.moveTo(xL - 10, yH0); ctx.lineTo(xR + 8, yH0); ctx.stroke();
            drawLabel(ctx, `h₀ = ${fmt(h0, 2)} m`, xR - 4, yH0 - 11, col.amber, false, 'right');
            ctx.restore();

            // Metallic U/V track curve
            ctx.save();
            ctx.strokeStyle = light ? '#334155' : '#94a3b8';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(xL, yL);
            ctx.lineTo(cx - 0.08 * pxM, yOf(-0.08));
            ctx.quadraticCurveTo(cx, fy + 4, cx + 0.08 * pxM, yOf(0.08));
            ctx.lineTo(xR, yR);
            ctx.stroke();
            ctx.strokeStyle = light ? 'rgba(255,255,255,0.5)' : 'rgba(226,232,240,0.45)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();

            // Motion trail
            if (trail.length > 2) {
              ctx.save();
              for (let i = 0; i < trail.length - 1; i += 2) {
                const tx = cx + trail[i] * pxM, ty = yOf(trail[i]) - 13;
                ctx.fillStyle = col.cyan;
                ctx.globalAlpha = (i / trail.length) * 0.28;
                ctx.beginPath(); ctx.arc(tx, ty, 5 + (i / trail.length) * 5, 0, Math.PI * 2); ctx.fill();
              }
              ctx.restore();
            }

            // 3D steel sphere
            const bx = cx + s * pxM, by = yOf(s) - 13;
            ctx.save();
            const sg = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 13);
            sg.addColorStop(0, '#a7f3d0');
            sg.addColorStop(0.45, '#10b981');
            sg.addColorStop(1, '#064e3b');
            ctx.fillStyle = sg;
            ctx.strokeStyle = light ? '#064e3b' : '#d1fae5';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();

            // Velocity arrow
            if (Math.abs(v) > 0.08) {
              drawArrow(ctx, bx, by - 22, bx + clamp(v * 20, -68, 68), by - 22, col.cyan, 2.2, 7, 'v', true);
            }

            const hNow = heightAt(s);
            api.setReadout('pos', `${fmt(s, 2)} m`);
            api.setReadout('h', `${fmt(hNow, 2)} m`, col.amber);
            api.setReadout('v', `${fmt(Math.abs(v), 2)} m/s`, col.cyan);
            api.setStatus(
              rightSlope === 0 && mu === 0
                ? __t('s.964953f4')
                : (mu === 0
                  ? __t('s.3acdd8cb')
                  : __t('s.d38d57dc', mu))
            );
          }
        };
      }
    },
    {
      id: 'banked_turn', grade: '10', topic: __t('s.fc6ce623'),
      title: __t('s.88175b9f'),
      hint: __t('s.96397f5a'),
      formulas: ['v₀ = √(r · g · tanβ)', 'F_ht = m·v² / r', 'N·sinβ = m·v₀² / r'],
      guide: __t('s.808c2c12'),
      create(api) {
        let r = 60, beta = 18, v = 14, g = 9.8, m = 1000;
        api.addSlider({ label: __t('s.13a27e3e'), min: 30, max: 120, step: 5, value: r, unit: 'm', decimals: 0, onChange: x => r = x });
        api.addSlider({ label: __t('s.f80916a2'), min: 5, max: 35, step: 1, value: beta, unit: '°', decimals: 0, onChange: x => beta = x });
        api.addSlider({ label: __t('s.d521e1c0'), min: 5, max: 32, step: 0.5, value: v, unit: 'm/s', onChange: x => v = x });
        api.addReadout('v0', __t('s.648d5e13'));
        api.addReadout('fms', __t('s.9fad1cfd'));
        api.addReadout('state', __t('s.8a169e9a'));
        return {
          reset() { r = 60; beta = 18; v = 14; },
          update() {},
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const rad = deg2rad(beta);
            const v0 = Math.sqrt(r * g * Math.tan(rad));
            const cx = w * 0.5, fy = h * 0.78;
            const halfW = Math.min(220, w * 0.36);

            // Ground reference line & banked asphalt wedge
            ctx.save();
            ctx.strokeStyle = light ? '#475569' : '#64748b';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(28, fy); ctx.lineTo(w - 28, fy); ctx.stroke();

            const xL = cx - halfW * Math.cos(rad), yL = fy;
            const xR = cx + halfW * Math.cos(rad), yR = fy - (2 * halfW) * Math.sin(rad);
            const roadG = ctx.createLinearGradient(xL, yL, xR, yR);
            roadG.addColorStop(0, light ? '#cbd5e1' : '#1e293b');
            roadG.addColorStop(1, light ? '#94a3b8' : '#334155');
            ctx.fillStyle = roadG;
            ctx.strokeStyle = light ? '#475569' : '#64748b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(xL, yL); ctx.lineTo(xR, yR); ctx.lineTo(xR, fy); ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Asphalt top strip
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(xL, yL); ctx.lineTo(xR, yR); ctx.stroke();
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([10, 8]);
            ctx.beginPath(); ctx.moveTo(xL, yL); ctx.lineTo(xR, yR); ctx.stroke();
            ctx.setLineDash([]);

            // Angle arc β
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(xL, yL, 48, -rad, 0); ctx.stroke();
            drawLabel(ctx, `β = ${beta}°`, xL + 60, yL - 12, col.amber, false, 'left');
            ctx.restore();

            // Car center on ramp
            const carX = (xL + xR) * 0.5;
            const carY = (yL + yR) * 0.5;
            ctx.save();
            ctx.translate(carX, carY);
            ctx.rotate(-rad);
            // Tires
            ctx.fillStyle = '#0f172a';
            drawRoundRect(ctx, -32, -14, 14, 14, 3); ctx.fill();
            drawRoundRect(ctx, 18, -14, 14, 14, 3); ctx.fill();
            // Car body
            const bGrad = ctx.createLinearGradient(0, -48, 0, -10);
            bGrad.addColorStop(0, '#3b82f6'); bGrad.addColorStop(1, '#1d4ed8');
            ctx.fillStyle = bGrad;
            drawRoundRect(ctx, -36, -34, 72, 22, 6); ctx.fill();
            drawRoundRect(ctx, -24, -50, 48, 20, 7); ctx.fill();
            // Rear windshield & tail lights
            ctx.fillStyle = light ? '#bae6fd' : '#38bdf8';
            drawRoundRect(ctx, -18, -46, 36, 12, 4); ctx.fill();
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(-33, -27, 10, 6); ctx.fillRect(23, -27, 10, 6);
            ctx.restore();

            // Force vectors from car center of mass
            const ox = carX - 24 * Math.sin(rad), oy = carY - 24 * Math.cos(rad);
            const P = m * g;
            const N = P / Math.cos(rad);
            const Nx = N * Math.sin(rad);
            const Fht = (m * v * v) / r;
            const fReq = Fht - Nx; // + means friction must point down-slope (inward) to stop skidding out
            const sc = 82 / P;
            const nLen = N * sc;
            const nxEnd = ox - Math.sin(rad) * nLen;
            const nyEnd = oy - Math.cos(rad) * nLen;

            // Dashed decomposition of N into Nx and Ny
            ctx.save();
            ctx.strokeStyle = col.cyan; ctx.globalAlpha = 0.55; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(nxEnd, nyEnd); ctx.lineTo(ox, nyEnd); ctx.lineTo(ox, oy);
            ctx.moveTo(nxEnd, nyEnd); ctx.lineTo(nxEnd, oy); ctx.stroke();
            ctx.restore();

            drawArrow(ctx, ox, oy, ox, oy + P * sc, col.coral, 2.6, 8, 'P', true);
            drawArrow(ctx, ox, oy, nxEnd, nyEnd, col.cyan, 2.6, 8, 'N', true);
            drawArrow(ctx, ox, oy, nxEnd, oy, col.emerald || '#10b981', 2.2, 7, 'Nₓ (ht)', true);
            drawArrow(ctx, ox, oy, ox, nyEnd, col.dim, 1.8, 6, 'Nᵧ', true);

            if (Math.abs(fReq) > P * 0.025) {
              const dirIn = fReq > 0 ? -1 : 1; // -1 = down-left toward center
              const fLen = clamp(Math.abs(fReq) * sc * 1.4, 22, 74);
              drawArrow(ctx, ox, oy, ox + dirIn * fLen * Math.cos(rad), oy - dirIn * fLen * Math.sin(rad), col.amber, 2.5, 8, 'fₘₛ', true);
            }

            // Direction to curve center label
            drawArrow(ctx, ox - 110, oy - 75, ox - 170, oy - 75, col.emerald || '#10b981', 1.8, 6, __t('s.c3f80b0e'));

            const ok = Math.abs(v - v0) < 1.2;
            const st = ok ? __t('s.a6d554ef') : v > v0 ? __t('s.f710b5aa') : __t('s.27c90153');
            api.setReadout('v0', `${fmt(v0, 1)} m/s`, col.accent);
            api.setReadout('fms', `${fmt(Math.abs(fReq), 0)} N`, Math.abs(fReq) < 200 ? col.emerald || '#10b981' : col.amber);
            api.setReadout('state', st, ok ? col.accent : col.amber);
            api.setStatus(`v = <strong>${fmt(v,1)} m/s</strong> vs v₀ = <strong>${fmt(v0,1)} m/s</strong> · <strong>${st}</strong>`);
          }
        };
      }
    },
    {
      id: 'distance_disp', grade: '10', topic: __t('s.598b7989'),
      title: __t('s.fe9e5cc2'),
      hint: __t('s.560cf628'),
      formulas: ['s ≥ |d|', __t('s.9d6047e9')],
      guide: __t('s.364726d4'),
      create(api) {
        let mode = 'turn', t = 0.0, autoPlay = true;
        api.addSelect({ label: __t('s.f8e79480'), value: mode, options: [
          { value: 'line', label: __t('s.1fcea75c') },
          { value: 'turn', label: __t('s.0970bcae') },
          { value: 'semi', label: __t('s.72506fc5') }
        ], onChange: v => { mode = v; t = 0; autoPlay = true; } });
        const sProg = api.addSlider({ label: __t('s.545f3ccd'), min: 0, max: 1, step: 0.01, value: t, onChange: v => { t = v; autoPlay = false; } });
        api.addButtons([{ label: __t('s.4db0718f'), primary: true, onClick: () => { t = 0; autoPlay = true; } }]);
        api.addReadout('s', __t('s.282569e1'));
        api.addReadout('d', __t('s.6ab31e78'));
        api.addReadout('diff', __t('s.04592965'));

        // Sleek side-view car helper (faces +x when dir >= 0, flips horizontally when dir < 0)
        function drawCar(ctx, x, y, ang, flip, wheelAng, light) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang);
          if (flip) ctx.scale(-1, 1);

          // Soft contact shadow
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.beginPath(); ctx.ellipse(0, 1, 28, 4.5, 0, 0, Math.PI * 2); ctx.fill();

          // Car lower chassis
          const bodyG = ctx.createLinearGradient(0, -24, 0, -4);
          bodyG.addColorStop(0, '#38bdf8');
          bodyG.addColorStop(0.55, '#0284c7');
          bodyG.addColorStop(1, '#0369a1');
          ctx.fillStyle = bodyG;
          ctx.strokeStyle = light ? '#0f172a' : '#e0f2fe';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-26, -6);
          ctx.lineTo(-26, -15);
          ctx.quadraticCurveTo(-24, -19, -18, -19);
          ctx.lineTo(-10, -28);
          ctx.quadraticCurveTo(-6, -31, 4, -31);
          ctx.lineTo(13, -20);
          ctx.lineTo(24, -17);
          ctx.quadraticCurveTo(28, -15, 28, -9);
          ctx.lineTo(28, -6);
          ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Windows
          ctx.fillStyle = light ? '#e0f2fe' : '#0f172a';
          ctx.beginPath();
          ctx.moveTo(-8, -26);
          ctx.lineTo(3, -26);
          ctx.lineTo(9, -19);
          ctx.lineTo(-11, -19);
          ctx.closePath();
          ctx.fill();
          // Window highlight
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(2, -24); ctx.stroke();

          // Headlight beam & tail light
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.ellipse(27, -12, 2.2, 3, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-26, -15, 3, 5);

          // Soft headlight cone in dark mode
          if (!light) {
            const hl = ctx.createLinearGradient(28, -12, 62, -12);
            hl.addColorStop(0, 'rgba(254,240,138,0.28)');
            hl.addColorStop(1, 'rgba(254,240,138,0)');
            ctx.fillStyle = hl;
            ctx.beginPath(); ctx.moveTo(28, -14); ctx.lineTo(62, -21); ctx.lineTo(62, -3); ctx.lineTo(28, -10); ctx.closePath(); ctx.fill();
          }

          // Rotating wheels
          [-15, 16].forEach(wx => {
            ctx.save();
            ctx.translate(wx, -5);
            ctx.rotate(wheelAng);
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(0, 0, 6.8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(-3.2, 0); ctx.lineTo(3.2, 0); ctx.moveTo(0, -3.2); ctx.lineTo(0, 3.2); ctx.stroke();
            ctx.restore();
          });

          ctx.restore();
        }

        function drawStartFlag(ctx, x, y, light) {
          ctx.save();
          ctx.strokeStyle = light ? '#334155' : '#cbd5e1';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34); ctx.stroke();
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 18, y - 27); ctx.lineTo(x, y - 20); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        return {
          reset() { t = 0; autoPlay = true; sProg.set(0); },
          update(dt) {
            if (!autoPlay) return;
            t += dt * 0.22;
            if (t >= 1) { t = 1; autoPlay = false; }
            sProg.set(t);
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const cx = w * 0.5;
            const cy = mode === 'semi' ? h * 0.72 : h * 0.56;
            const R = Math.min(185, w * 0.34);
            const x0 = cx - R, y0 = cy;
            const xEnd = cx + R;
            let x = x0, y = cy, ang = 0, flip = false, sVal = 0, dVal = 0;

            // Coordinate ruler (0m -> 8m) neatly below road
            const rulerY = mode === 'semi' ? cy + 32 : cy + 44;
            ctx.save();
            ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(x0 - 16, rulerY); ctx.lineTo(xEnd + 24, rulerY); ctx.stroke();
            ctx.font = 'bold 10px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'center';
            for (let m = 0; m <= 8; m += 2) {
              const rx = lerp(x0, xEnd, m / 8);
              ctx.beginPath(); ctx.moveTo(rx, rulerY - 5); ctx.lineTo(rx, rulerY + 5); ctx.stroke();
              ctx.fillText(`${m} m`, rx, rulerY + 18);
            }
            ctx.restore();

            if (mode === 'line' || mode === 'turn') {
              // Realistic asphalt road strip
              ctx.save();
              ctx.fillStyle = light ? '#475569' : '#1e293b';
              drawRoundRect(ctx, x0 - 26, cy - 2, (xEnd - x0) + 52, 20, 6);
              ctx.fill();
              ctx.strokeStyle = light ? '#334155' : '#475569'; ctx.lineWidth = 1.6; ctx.stroke();
              ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6; ctx.setLineDash([12, 10]);
              ctx.beginPath(); ctx.moveTo(x0 - 14, cy + 8); ctx.lineTo(xEnd + 14, cy + 8); ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();

              if (mode === 'line') {
                x = lerp(x0, xEnd, t); y = cy;
                sVal = t * 8; dVal = sVal;
                // Traveled path line s (cyan glow)
                ctx.save();
                ctx.strokeStyle = col.cyan; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(x0, cy + 1); ctx.lineTo(x, cy + 1); ctx.stroke();
                ctx.restore();
              } else {
                if (t <= 0.60) {
                  const u = t / 0.60;
                  x = lerp(x0, xEnd, u); y = cy; flip = false;
                  sVal = u * 8;
                  ctx.save();
                  ctx.strokeStyle = col.cyan; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
                  ctx.beginPath(); ctx.moveTo(x0, cy + 1); ctx.lineTo(x, cy + 1); ctx.stroke();
                  ctx.restore();
                } else {
                  const u = (t - 0.60) / 0.40;
                  x = lerp(xEnd, cx - R * 0.25, u); y = cy; flip = true;
                  sVal = 8 + u * 5.0;
                  // Forward leg on road
                  ctx.save();
                  ctx.strokeStyle = col.cyan; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
                  ctx.beginPath(); ctx.moveTo(x0, cy + 1); ctx.lineTo(xEnd, cy + 1); ctx.stroke();
                  // Offset return trajectory above car so both legs are unmistakably clear
                  const retY = cy - 48;
                  ctx.beginPath(); ctx.arc(xEnd, cy - 23.5, 24.5, Math.PI * 0.5, -Math.PI * 0.5, true); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(xEnd, retY); ctx.lineTo(x, retY); ctx.stroke();
                  drawArrow(ctx, xEnd - 10, retY, Math.max(x + 2, xEnd - 65), retY, col.cyan, 2.2, 7);
                  drawLabel(ctx, __t('s.ec1a8d72'), (xEnd + x) * 0.5, retY - 12, col.cyan, false, 'center');
                  ctx.restore();
                }
                dVal = (Math.abs(x - x0) / (2 * R)) * 8;
              }
            } else {
              // Semicircular asphalt track (top semicircle, clockwise from left to right)
              ctx.save();
              ctx.strokeStyle = light ? '#475569' : '#1e293b'; ctx.lineWidth = 22;
              ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 2 * Math.PI, false); ctx.stroke();
              ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6; ctx.setLineDash([10, 9]);
              ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 2 * Math.PI, false); ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();

              const theta = Math.PI + t * Math.PI; // Canvas angle: π (left) -> 3π/2 (top) -> 2π (right)
              x = cx + Math.cos(theta) * R;
              y = cy + Math.sin(theta) * R;
              ang = t * Math.PI - Math.PI * 0.5; // tangent heading along top semicircle clockwise
              sVal = t * Math.PI * 4;
              dVal = (Math.hypot(x - x0, y - y0) / R) * 4;

              // Traveled arc s along the TOP semicircle from A to current car position
              if (t > 0.002) {
                ctx.save();
                ctx.strokeStyle = col.cyan; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, theta, false); ctx.stroke();
                ctx.restore();
              }
            }

            // Start flag A
            drawStartFlag(ctx, x0, y0, light);
            drawLabel(ctx, __t('s.bc51b1d6'), x0, mode === 'semi' ? cy + 16 : rulerY - 14, col.amber, false, 'center');

            // Displacement vector d (straight chord arrow from A to current position)
            if (Math.hypot(x - x0, y - y0) > 10) {
              const dOffY = mode === 'semi' ? 0 : 12;
              drawArrow(ctx, x0, y0 + dOffY, x, y + dOffY, col.coral, 3.2, 9.5, `d = ${fmt(dVal, 2)} m`, true);
            }

            // Draw car spinning its wheels in proportion to distance traveled sVal
            drawCar(ctx, x, y, ang, flip, sVal * 2.8, light);
            if (mode === 'semi') {
              // Place s label cleanly OUTSIDE the semicircle away from the displacement chord & car
              const thetaLbl = Math.PI + t * Math.PI;
              const lblR = R + 44;
              drawLabel(ctx, `s = ${fmt(sVal, 2)} m`, cx + Math.cos(thetaLbl) * lblR, cy + Math.sin(thetaLbl) * lblR, col.cyan, false, 'center');
            } else {
              drawLabel(ctx, `s = ${fmt(sVal, 2)} m`, x, y - 40 - (mode === 'turn' && t > 0.60 ? 22 : 0), col.cyan, false, 'center');
            }

            api.setReadout('s', `${fmt(sVal, 2)} m`, col.cyan);
            api.setReadout('d', `${fmt(dVal, 2)} m`, col.coral);
            api.setReadout('diff', `${fmt(Math.max(0, sVal - dVal), 2)} m`, col.amber);
            api.setStatus(mode === 'line' ? __t('s.625562a1') : __t('s.fb3c06f0', fmt(sVal,2), fmt(dVal,2)));
          }
        };
      }
    },
    {
      id: 'power_winch', grade: '10', topic: __t('s.33e629a4'),
      title: __t('s.9d9396c8'),
      hint: __t('s.762d53d5'),
      formulas: ['A = m · g · H', 'P = A / t = F · v'],
      guide: __t('s.c07bab61'),
      create(api) {
        let m = 5, H = 4, vA = 0.8, vB = 1.6, t = 0;
        api.addSlider({ label: __t('s.a9f8b3ce'), min: 1, max: 10, step: 0.5, value: m, unit: 'kg', onChange: v => { m = v; t = 0; } });
        api.addSlider({ label: __t('s.ee448efd'), min: 0.4, max: 2.0, step: 0.2, value: vA, unit: 'm/s', onChange: v => { vA = v; t = 0; } });
        api.addSlider({ label: __t('s.c1d5e399'), min: 0.4, max: 2.4, step: 0.2, value: vB, unit: 'm/s', onChange: v => { vB = v; t = 0; } });
        api.addButtons([{ label: __t('s.bcce447f'), primary: true, onClick: () => t = 0 }]);
        api.addReadout('PA', __t('s.8ec7fbe0'));
        api.addReadout('PB', __t('s.f73ce0fb'));
        api.addReadout('A', __t('s.0f82a2cf'));
        return {
          reset() { t = 0; },
          update(dt) {
            const tEnd = Math.max(H / vA, H / vB) + 1.2;
            t += dt;
            if (t > tEnd) t = 0;
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const beamY = 54, topY = 92, botY = h - 56, sc = (botY - topY) / H;

            // Overhead beam & floor
            ctx.save();
            ctx.strokeStyle = light ? '#334155' : '#94a3b8'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(w * 0.14, beamY); ctx.lineTo(w * 0.86, beamY); ctx.stroke();
            ctx.strokeStyle = light ? '#475569' : '#64748b'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(32, botY + 16); ctx.lineTo(w - 32, botY + 16); ctx.stroke();
            // Height finish line
            ctx.strokeStyle = col.emerald || '#10b981'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(46, topY); ctx.lineTo(w - 46, topY); ctx.stroke();
            ctx.setLineDash([]);
            drawLabel(ctx, `H = ${H} m`, 48, topY - 12, col.emerald || '#10b981', false, 'left');
            ctx.restore();

            // Left height ruler
            ctx.save();
            ctx.font = 'bold 9.5px monospace'; ctx.fillStyle = col.dim; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            for (let hm = 0; hm <= H; hm++) {
              const yy = botY - hm * sc;
              ctx.strokeStyle = col.dim; ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(36, yy); ctx.lineTo(46, yy); ctx.stroke();
              ctx.fillText(`${hm}m`, 32, yy);
            }
            ctx.restore();

            const drawHoist = (px, vel, lbl, c) => {
              const tDone = H / vel;
              const hh = Math.min(H, vel * t);
              const done = t >= tDone;
              const by = botY - hh * sc;

              // Rotating winch drum at top
              const drumAng = (hh / 0.25);
              ctx.save();
              ctx.translate(px, beamY + 14);
              ctx.rotate(drumAng);
              ctx.fillStyle = light ? '#64748b' : '#334155';
              ctx.strokeStyle = c; ctx.lineWidth = 2.6;
              ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
              ctx.restore();

              // Cable
              ctx.strokeStyle = light ? '#334155' : '#cbd5e1'; ctx.lineWidth = 2.6;
              ctx.beginPath(); ctx.moveTo(px, beamY + 28); ctx.lineTo(px, by - 16); ctx.stroke();

              // Crate
              drawMetallicBlock(ctx, px - 28, by - 16, 56, 32, `${m} kg`, c);
              if (done) {
                const doneLbl = `${__t('sim.winch.done', fmt(tDone, 1))}`;
                const doneColor = col.emerald || '#10b981';
                ctx.save();
                ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
                const tw = ctx.measureText(doneLbl).width;
                const totalW = tw + 15;
                if (window.DrawKit) {
                  DrawKit.icon(ctx, 'check', px - totalW / 2 + 5, by + 28, 11, doneColor);
                }
                drawLabel(ctx, doneLbl, px + 7.5, by + 28, doneColor, false, 'center');
                ctx.restore();
              } else {
                drawLabel(ctx, `h = ${fmt(hh, 2)} m`, px, by + 28, c, false, 'center');
              }
              drawLabel(ctx, `${lbl} · v=${fmt(vel,1)} m/s`, px, beamY - 14, c, false, 'center');
            };

            drawHoist(w * 0.34, vA, __t('s.737a72e4'), '#0284c7');
            drawHoist(w * 0.66, vB, __t('s.d517349d'), '#d97706');

            // Mini power comparison bars at bottom
            const PA = m * 9.8 * vA, PB = m * 9.8 * vB;
            const pMax = Math.max(PA, PB, 20);
            const barW = Math.min(200, w * 0.28);
            ctx.save();
            ctx.fillStyle = light ? 'rgba(2,132,199,0.14)' : 'rgba(56,189,248,0.16)';
            ctx.fillRect(w * 0.34 - barW / 2, botY + 26, barW, 10);
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(w * 0.34 - barW / 2, botY + 26, barW * (PA / pMax), 10);
            ctx.fillStyle = light ? 'rgba(217,119,6,0.14)' : 'rgba(251,191,36,0.16)';
            ctx.fillRect(w * 0.66 - barW / 2, botY + 26, barW, 10);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(w * 0.66 - barW / 2, botY + 26, barW * (PB / pMax), 10);
            ctx.restore();

            api.setReadout('PA', `${fmt(PA, 1)} W`, '#0284c7');
            api.setReadout('PB', `${fmt(PB, 1)} W`, '#d97706');
            api.setReadout('A', `${fmt(m * 9.8 * H, 0)} J`, col.accent);
            api.setStatus(__t('s.6729506a', fmt(m * 9.8 * H, 0), fmt(PB / PA, 2)));
          }
        };
      }
    },
    {
      id: 'elastic_stress', grade: '10', topic: __t('s.fc6ce623'),
      title: __t('s.93b12b12'),
      hint: __t('s.511a2ba8'),
      formulas: ['Δl = l − l₀', __t('s.7bdfa246'), __t('s.f43462c0')],
      guide: __t('s.89ea6dbe'),
      create(api) {
        let mode = 'pull', F = 35, F_limit = 65, kRate = 0.06; // 0.06 cm/N => 3.9 cm at 65 N
        let maxFReached = 35;

        const dlTotal = fVal => {
          if (fVal <= F_limit) return fVal * kRate;
          const u = (fVal - F_limit) / 35; // 0..1
          return F_limit * kRate + 3.4 * Math.pow(u, 0.72); // realistic smooth yield curve up to ~7.3 cm at 100N
        };
        const permDL = () => {
          if (maxFReached <= F_limit) return 0;
          return Math.max(0, dlTotal(maxFReached) - maxFReached * kRate);
        };
        const currentAbsDL = () => {
          if (maxFReached <= F_limit) return F * kRate;
          // If unloaded below maxFReached, return elastically parallel to initial slope k!
          return Math.max(permDL(), permDL() + F * kRate);
        };

        const sF = api.addSlider({ label: __t('s.04e2594d'), min: 0, max: 100, step: 2, value: F, unit: 'N', decimals: 0, onChange: v => {
          F = v;
          if (F > maxFReached) maxFReached = F;
        }});
        api.addSelect({ label: __t('s.97b8c1a9'), value: mode, options: [
          { value: 'pull', label: __t('s.57b466df') },
          { value: 'push', label: __t('s.52f2276c') }
        ], onChange: v => { mode = v; maxFReached = F; } });
        api.addButtons([
          { label: __t('s.ac8be120'), primary: true, onClick: () => { F = 0; sF.set(0); } },
          { label: __t('s.45277996'), onClick: () => { maxFReached = 35; F = 35; sF.set(35); } }
        ]);
        api.addReadout('dl', __t('s.a1b32779'));
        api.addReadout('dlRes', __t('s.7f01e6a9'));
        api.addReadout('st', __t('s.ff5f2fe3'));

        return {
          reset() { F = 35; maxFReached = 35; sF.set(35); },
          update() {},
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const sgn = mode === 'pull' ? 1 : -1;
            const pDL = permDL();
            const absDL = currentAbsDL();
            const dlCm = sgn * absDL;
            const yielded = maxFReached > F_limit;
            const inPlastic = F > F_limit;

            // Left panel: Hydraulic specimen testing rig
            const panelW = Math.min(410, w * 0.51);
            const panelX = 18, panelY = 18, panelH = h - 36;
            drawBoxPanel(ctx, panelX, panelY, panelW, panelH, mode === 'pull' ? __t('s.c6476efd') : __t('s.20e7ec94'));

            const xWall = panelX + 46;
            const cy = h * 0.52;
            const l0Px = clamp(panelW * 0.44, 130, 178);
            const maxBarW = panelW - 150; // leave plenty of room for movable jaw + force arrow inside panel!
            const dlPx = sgn * (absDL / 7.5) * (mode === 'pull' ? (maxBarW - l0Px) : (l0Px - 76));
            const curW = clamp(l0Px + dlPx, 72, maxBarW);
            const baseH = 44;
            // Realistic necking (narrow in middle) on tension, barrel bulge on compression
            const midDelta = mode === 'pull'
              ? -clamp(absDL * (yielded ? 2.4 : 1.1), 0, 15)
              : clamp(absDL * (yielded ? 2.6 : 1.2), 0, 16);
            const midH = baseH + midDelta;

            // Fixed left clamp wall & jaw with bolts
            ctx.save();
            ctx.fillStyle = light ? '#64748b' : '#334155';
            ctx.fillRect(xWall - 24, cy - 62, 16, 124);
            ctx.strokeStyle = light ? 'rgba(15,23,42,0.32)' : 'rgba(226,232,240,0.28)';
            ctx.lineWidth = 1.2;
            for (let gy = cy - 56; gy < cy + 60; gy += 12) {
              ctx.beginPath(); ctx.moveTo(xWall - 24, gy); ctx.lineTo(xWall - 34, gy + 9); ctx.stroke();
            }
            // Clamp collar around left end
            ctx.fillStyle = light ? '#475569' : '#64748b';
            drawRoundRect(ctx, xWall - 8, cy - baseH / 2 - 7, 16, baseH + 14, 3);
            ctx.fill();
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.arc(xWall, cy - baseH / 2 - 2, 2.2, 0, Math.PI * 2); ctx.arc(xWall, cy + baseH / 2 + 2, 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Specimen body with smooth curved necking/bulge profile
            const barColorDark = inPlastic ? '#b91c1c' : (yielded ? '#b45309' : (light ? '#0369a1' : '#0284c7'));
            const barColorMid  = inPlastic ? '#f87171' : (yielded ? '#fbbf24' : (light ? '#38bdf8' : '#7dd3fc'));
            const xFree = xWall + curW;
            ctx.save();
            if (inPlastic) {
              ctx.shadowColor = 'rgba(239,68,68,0.45)';
              ctx.shadowBlur = 12;
            }
            const bGrad = ctx.createLinearGradient(0, cy - baseH / 2, 0, cy + baseH / 2);
            bGrad.addColorStop(0, barColorDark);
            bGrad.addColorStop(0.32, barColorMid);
            bGrad.addColorStop(0.65, barColorDark);
            bGrad.addColorStop(1, light ? '#0f172a' : '#020617');
            ctx.fillStyle = bGrad;
            ctx.strokeStyle = light ? '#0f172a' : '#e2e8f0';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(xWall + 4, cy - baseH / 2);
            ctx.quadraticCurveTo(xWall + curW * 0.5, cy - midH / 2, xFree, cy - baseH / 2);
            ctx.lineTo(xFree, cy + baseH / 2);
            ctx.quadraticCurveTo(xWall + curW * 0.5, cy + midH / 2, xWall + 4, cy + baseH / 2);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Original length l0 dashed marker
            ctx.save();
            ctx.strokeStyle = col.amber; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(xWall + l0Px, cy - 66); ctx.lineTo(xWall + l0Px, cy + 68); ctx.stroke();
            drawLabel(ctx, 'l₀', xWall + l0Px, cy - 76, col.amber, false, 'center');
            ctx.restore();

            // Right movable steel grip jaw
            ctx.save();
            ctx.fillStyle = light ? '#475569' : '#64748b';
            ctx.strokeStyle = light ? '#0f172a' : '#cbd5e1';
            ctx.lineWidth = 1.4;
            drawRoundRect(ctx, xFree - 4, cy - baseH / 2 - 7, 14, baseH + 14, 3);
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Force arrow F neatly fitted inside the panel
            if (F > 0) {
              const maxArr = Math.max(24, (panelX + panelW - 18) - (xFree + 14));
              const aLen = clamp(F * 0.62, 22, mode === 'pull' ? maxArr : 56);
              if (mode === 'pull') {
                drawArrow(ctx, xFree + 10, cy, xFree + 10 + aLen, cy, col.amber, 3.0, 8.5, `F = ${F} N`, true);
              } else {
                drawArrow(ctx, xFree + 10 + aLen, cy, xFree + 10, cy, col.amber, 3.0, 8.5, `F = ${F} N`, true);
              }
            }

            // Bottom dimension bracket for Δl (l0 -> current end)
            if (absDL > 0.08) {
              const by = cy + 66;
              ctx.save();
              ctx.strokeStyle = yielded ? col.coral : col.cyan;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(xWall + l0Px, by); ctx.lineTo(xFree, by);
              ctx.moveTo(xWall + l0Px, by - 5); ctx.lineTo(xWall + l0Px, by + 5);
              ctx.moveTo(xFree, by - 5); ctx.lineTo(xFree, by + 5);
              ctx.stroke();
              drawLabel(ctx, `Δl = ${fmt(dlCm, 2)} cm`, (xWall + l0Px + xFree) * 0.5, by + 16, yielded ? col.coral : col.cyan, false, 'center');
              ctx.restore();
            }
            // Residual label inside left panel when unloaded after yield
            if (yielded && F === 0) {
              drawLabel(ctx, __t('s.405a45c9', fmt(sgn * pDL, 2)), panelX + panelW * 0.5, panelY + panelH - 22, col.coral, false, 'center');
            }

            // Right panel: Textbook-grade F – |Δl| Curve with shaded zones, grid & unloading path
            const gx = panelX + panelW + 16, gw = w - gx - 18;
            drawBoxPanel(ctx, gx, panelY, gw, panelH, __t('s.f12af05f'));
            const ox = gx + 54, oy = h - 58, pw = gw - 74, ph = h - 118;
            const dMax = 8.0, fMax = 110;
            const mx = d => ox + clamp(d / dMax, 0, 1) * (pw - 10);
            const my = fVal => oy - clamp(fVal / fMax, 0, 1) * (ph - 10);
            const dLim = F_limit * kRate; // 3.9 cm

            // Shaded Elastic & Plastic zones
            ctx.save();
            ctx.fillStyle = light ? 'rgba(14,165,233,0.09)' : 'rgba(56,189,248,0.08)';
            ctx.fillRect(ox, oy - ph + 10, mx(dLim) - ox, ph - 10);
            ctx.fillStyle = light ? 'rgba(239,68,68,0.08)' : 'rgba(248,113,113,0.07)';
            ctx.fillRect(mx(dLim), oy - ph + 10, (ox + pw - 10) - mx(dLim), ph - 10);

            // Grid + numeric ticks
            ctx.strokeStyle = col.grid; ctx.lineWidth = 0.85;
            ctx.font = '9.5px monospace'; ctx.fillStyle = col.dim;
            ctx.textAlign = 'center';
            [0, 2, 4, 6, 8].forEach(d => {
              const xx = mx(d);
              if (d > 0) { ctx.beginPath(); ctx.moveTo(xx, oy); ctx.lineTo(xx, oy - ph + 10); ctx.stroke(); }
              ctx.fillText(d + '', xx, oy + 14);
            });
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            [0, 20, 40, 60, 80, 100].forEach(fv => {
              const yy = my(fv);
              if (fv > 0) { ctx.beginPath(); ctx.moveTo(ox, yy); ctx.lineTo(ox + pw - 10, yy); ctx.stroke(); }
              ctx.fillText(fv + '', ox - 7, yy);
            });

            // Zone headers
            ctx.textAlign = 'center';
            drawLabel(ctx, __t('s.5a7ba3ea'), (ox + mx(dLim)) * 0.5, oy - ph + 24, col.cyan, false, 'center');
            drawLabel(ctx, __t('s.b5e3f3f0'), (mx(dLim) + ox + pw - 10) * 0.5, oy - ph + 24, col.coral, false, 'center');
            ctx.restore();

            drawAxes(ctx, ox, oy, pw, ph, '|Δl| (cm)', 'F (N)');

            // Vertical dashed boundary at elastic limit
            ctx.save();
            ctx.strokeStyle = col.coral; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(mx(dLim), oy); ctx.lineTo(mx(dLim), my(F_limit)); ctx.stroke();
            ctx.restore();

            // 1. Linear elastic Hooke segment (O -> A)
            ctx.save();
            ctx.strokeStyle = col.cyan; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(mx(0), my(0)); ctx.lineTo(mx(dLim), my(F_limit)); ctx.stroke();

            // 2. Smooth plastic yield curve (A -> 100 N)
            ctx.strokeStyle = col.coral; ctx.lineWidth = 3.0;
            ctx.beginPath();
            for (let fv = F_limit; fv <= 100; fv += 1) {
              const xx = mx(dlTotal(fv)), yy = my(fv);
              fv === F_limit ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
            }
            ctx.stroke();

            // Elastic limit dot A
            ctx.fillStyle = col.coral; ctx.strokeStyle = light ? '#fff' : '#0f172a'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(mx(dLim), my(F_limit), 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawLabel(ctx, 'A (65 N)', mx(dLim) - 6, my(F_limit) - 12, col.coral, false, 'right');

            // 3. Unloading elastic return line (dashed amber parallel to Hooke slope)
            if (yielded) {
              ctx.strokeStyle = col.amber; ctx.setLineDash([5, 4]); ctx.lineWidth = 2.0;
              ctx.beginPath();
              ctx.moveTo(mx(dlTotal(maxFReached)), my(maxFReached));
              ctx.lineTo(mx(pDL), my(0));
              ctx.stroke();
              ctx.setLineDash([]);
              // Permanent residual point on x-axis
              ctx.fillStyle = col.amber;
              ctx.beginPath(); ctx.arc(mx(pDL), my(0), 4.5, 0, Math.PI * 2); ctx.fill();
              drawLabel(ctx, __t('s.94f1757e'), mx(pDL), my(0) - 12, col.amber, false, 'center');
            }

            // 4. Current operating point + dashed projections
            const px = mx(absDL), py = my(F);
            ctx.strokeStyle = col.amber; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, py); ctx.lineTo(ox, py); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = col.amber; ctx.strokeStyle = light ? '#fff' : '#0f172a'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();

            const status = inPlastic
              ? __t('s.032cd108', F_limit, fmt(sgn * pDL, 2))
              : (yielded
                ? (F === 0
                  ? __t('s.6e3863c7', fmt(sgn * pDL, 2))
                  : __t('s.b2520a67', maxFReached, fmt(sgn * pDL, 2)))
                : __t('s.7500eda1'));
            api.setReadout('dl', `${fmt(dlCm, 2)} cm`, inPlastic ? col.coral : col.cyan);
            api.setReadout('dlRes', `${fmt(sgn * pDL, 2)} cm`, pDL > 0.02 ? col.amber : col.dim);
            api.setReadout('st', inPlastic ? __t('s.b5e3f3f0') : (yielded ? __t('s.8d6eea6a') : __t('s.5a7ba3ea')), yielded ? col.coral : col.accent);
            api.setStatus(status);
          }
        };
      }
    },
    {
      id: 'two_body_incline', grade: '10', topic: __t('s.ea4e1150'),
      title: __t('s.03879b03'),
      hint: __t('s.f15f6018'),
      formulas: [__t('s.fa7d1c19'), __t('s.b521232f'), __t('s.344c0195')],
      guide: __t('s.37113b93'),
      create(api) {
        let mode = 'hang'; // 'hang' | 'double'
        let m1 = 4, m2 = 5, alphaDeg = 30, betaDeg = 45, mu = 0.12;
        let showVec = true;
        let ds = 0, v = 0, t = 0, pulleyAng = 0, stopped = false, stopMsg = '', lastLimits = null; // ds in px along rope (+ = m1 up, m2 down)
        const g = 9.8;

        api.addSelect({
          label: __t('s.ad2fc6f1'), value: mode,
          options: [
            { value: 'hang', label: __t('s.c6f1dc79') },
            { value: 'double', label: __t('s.385d252e') }
          ],
          onChange: val => { mode = val; restart(); }
        });
        const sM1 = api.addSlider({ label: __t('s.a5e4369f'), min: 1, max: 20, step: 0.5, value: m1, unit: 'kg', onChange: val => { m1 = val; restart(); } });
        const sM2 = api.addSlider({ label: __t('s.1be747ec'), min: 1, max: 20, step: 0.5, value: m2, unit: 'kg', onChange: val => { m2 = val; restart(); } });
        const sA = api.addSlider({ label: __t('s.7d280a59'), min: 10, max: 65, step: 1, value: alphaDeg, unit: '°', decimals: 0, onChange: val => { alphaDeg = val; restart(); } });
        const sB = api.addSlider({ label: __t('s.aab450ed'), min: 15, max: 75, step: 1, value: betaDeg, unit: '°', decimals: 0, onChange: val => { betaDeg = val; restart(); } });
        const sMu = api.addSlider({ label: __t('s.3cb7521c'), min: 0, max: 0.6, step: 0.02, value: mu, onChange: val => { mu = val; restart(); } });
        api.addToggle({ label: __t('s.6e2ad348'), checked: true, onChange: val => showVec = val });
        api.addButtons([
          { label: __t('s.b90bc055'), primary: true, onClick: () => restart() },
          { label: __t('s.1071a5fa'), onClick: () => {
            mu = 0; sMu.set(0);
            if (mode === 'hang') {
              m2 = Math.max(1, Math.round(m1 * Math.sin(deg2rad(alphaDeg)) * 2) / 2);
              sM2.set(m2);
            } else {
              const target = m1 * Math.sin(deg2rad(alphaDeg)) / Math.sin(deg2rad(betaDeg));
              m2 = clamp(Math.round(target * 2) / 2, 1, 20);
              sM2.set(m2);
            }
            restart();
          }},
          { label: __t('s.893099dc'), onClick: () => { mu = 0; sMu.set(0); restart(); } }
        ]);

        api.addReadout('a', __t('s.34f6f966'));
        api.addReadout('T', __t('s.95b73438'));
        api.addReadout('fms', __t('s.b9a5b388'));
        api.addReadout('v', __t('s.a529dbff'));

        function restart() {
          ds = 0; v = 0; t = 0; stopped = false; stopMsg = '';
        }

        function solvePhysics() {
          const al = deg2rad(alphaDeg);
          const be = mode === 'hang' ? Math.PI / 2 : deg2rad(betaDeg);
          const F1 = m1 * g * Math.sin(al);
          const F2 = m2 * g * Math.sin(be);
          const N1 = m1 * g * Math.cos(al);
          const N2 = mode === 'hang' ? 0 : m2 * g * Math.cos(be);
          const fMax = mu * (N1 + N2);
          const fDrive = F2 - F1;
          const totalM = m1 + m2;

          let a = 0, fms = 0, dir = 0, state = 'eq';
          if (Math.abs(v) > 0.015) {
            dir = Math.sign(v);
            fms = dir * fMax;
            a = (fDrive - fms) / totalM;
            state = dir > 0 ? 'right' : 'left';
          } else if (Math.abs(fDrive) <= fMax + 1e-4) {
            a = 0;
            fms = fDrive;
            state = 'eq';
          } else {
            dir = Math.sign(fDrive);
            fms = dir * fMax;
            a = (fDrive - fms) / totalM;
            state = dir > 0 ? 'right' : 'left';
          }
          // Tension calculated from m2
          const f2 = mode === 'hang' ? 0 : (state === 'eq' ? (mu * N2 * Math.sign(fDrive || 1)) : dir * mu * N2);
          const T = Math.max(0, F2 - f2 - m2 * a);
          return { al, be, F1, F2, N1, N2, fMax, fDrive, a, fms, T, state };
        }

        return {
          reset() { mode = 'hang'; m1 = 4; m2 = 5; alphaDeg = 30; betaDeg = 45; mu = 0.12; sM1.set(m1); sM2.set(m2); sA.set(alphaDeg); sB.set(betaDeg); sMu.set(mu); restart(); },
          onPointerDown() { restart(); },
          update(dt) {
            const cdt = Math.min(dt, 0.04);
            if (stopped) return;
            const p = solvePhysics();
            if (p.state !== 'eq') {
              t += cdt;
              const pxPerM = 95;
              v += p.a * cdt;
              ds += v * cdt * pxPerM * 0.42;
              pulleyAng += (v * cdt * pxPerM * 0.42) / 17;
              if (lastLimits) {
                if (ds >= lastLimits.maxPos) {
                  ds = lastLimits.maxPos; v = 0; stopped = true; stopMsg = lastLimits.posMsg;
                } else if (ds <= -lastLimits.maxNeg) {
                  ds = -lastLimits.maxNeg; v = 0; stopped = true; stopMsg = lastLimits.negMsg;
                }
              }
            }
          },
          draw(ctx, w, h) {
            const col = C(), light = col.light;
            drawGrid(ctx, 0, 0, w, h, 40);
            const p = solvePhysics();
            const { al, be } = p;

            const groundY = h - 54;
            const apexX = mode === 'hang' ? w * 0.62 : w * 0.50;
            const maxH = Math.min(h - 155, 250);
            const slopeLenL = Math.min(maxH / Math.max(0.28, Math.sin(al)), (apexX - 52) / Math.max(0.32, Math.cos(al)));
            const apexY = groundY - slopeLenL * Math.sin(al);
            const leftX = apexX - slopeLenL * Math.cos(al);

            const slopeLenR = mode === 'hang' ? (groundY - apexY) : Math.min((groundY - apexY) / Math.max(0.30, Math.sin(be)), (w - apexX - 52) / Math.max(0.30, Math.cos(be)));
            const rightX = mode === 'hang' ? apexX : apexX + slopeLenR * Math.cos(be);

            // Ground floor hatching
            ctx.save();
            ctx.strokeStyle = light ? '#475569' : '#64748b';
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(22, groundY); ctx.lineTo(w - 22, groundY); ctx.stroke();
            ctx.strokeStyle = light ? 'rgba(71,85,105,0.22)' : 'rgba(148,163,184,0.18)';
            ctx.lineWidth = 1.1;
            for (let gx = 28; gx < w - 22; gx += 16) {
              ctx.beginPath(); ctx.moveTo(gx, groundY); ctx.lineTo(gx - 8, groundY + 10); ctx.stroke();
            }
            ctx.restore();

            // 3D Wooden/Slate Wedge body
            ctx.save();
            const wGrad = ctx.createLinearGradient(leftX, apexY, rightX, groundY);
            wGrad.addColorStop(0, light ? '#e2e8f0' : '#1e293b');
            wGrad.addColorStop(1, light ? '#cbd5e1' : '#0f172a');
            ctx.beginPath();
            ctx.moveTo(leftX, groundY);
            ctx.lineTo(apexX, apexY);
            ctx.lineTo(rightX, groundY);
            ctx.closePath();
            ctx.fillStyle = wGrad;
            ctx.fill();
            ctx.strokeStyle = light ? '#334155' : '#64748b';
            ctx.lineWidth = 2.4;
            ctx.stroke();

            // Angle arc α (left)
            ctx.strokeStyle = col.amber; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(leftX, groundY, 34, -al, 0);
            ctx.stroke();
            drawLabel(ctx, `α=${alphaDeg}°`, leftX + 42, groundY - 12, col.amber, false, 'left');

            // Angle arc β (right, double-slope mode)
            if (mode === 'double') {
              ctx.strokeStyle = col.cyan; ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(rightX, groundY, 34, Math.PI, Math.PI + be);
              ctx.stroke();
              drawLabel(ctx, `β=${betaDeg}°`, rightX - 42, groundY - 12, col.cyan, false, 'right');
            }
            ctx.restore();

            // Pulley mounted at apex
            const pr = 17;
            const px = mode === 'hang' ? apexX + pr * 0.72 : apexX;
            const py = apexY - pr * 0.92;
            ctx.save();
            ctx.strokeStyle = light ? '#475569' : '#94a3b8';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(apexX, apexY); ctx.lineTo(px, py); ctx.stroke();

            // Wheel body
            const pGrad = ctx.createRadialGradient(px - 4, py - 4, 2, px, py, pr);
            pGrad.addColorStop(0, '#fef08a');
            pGrad.addColorStop(0.65, '#d97706');
            pGrad.addColorStop(1, '#78350f');
            ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fillStyle = pGrad; ctx.fill();
            ctx.strokeStyle = light ? '#451a03' : '#fde68a'; ctx.lineWidth = 1.6; ctx.stroke();
            // Rotating spokes
            ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.6;
            for (let i = 0; i < 4; i++) {
              const ang = pulleyAng + (i * Math.PI) / 2;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + Math.cos(ang) * (pr - 3), py + Math.sin(ang) * (pr - 3));
              ctx.stroke();
            }
            ctx.fillStyle = light ? '#1e293b' : '#f8fafc';
            ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Block dimensions & exact travel limits to ground / top of slope
            const bw1 = 44, bh1 = 30;
            const bw2 = 42, bh2 = 30;
            const s1Start = slopeLenL * 0.48;
            const s1MaxUp = slopeLenL - bw1 / 2 - 10;      // stop right before pulley
            const s1MinDown = bw1 / 2;                     // stop right when m1 reaches ground at bottom of slope

            let s2Start, s2MaxDown, s2MinUp, maxPos, maxNeg, posMsg, negMsg;
            if (mode === 'hang') {
              const hangTop = py + pr + bh2 / 2 + 4;
              const hangBot = groundY - bh2 / 2;           // exact floor contact
              s2Start = lerp(hangTop, hangBot, 0.46);
              s2MaxDown = hangBot;
              s2MinUp = hangTop;
              const d1Up = Math.max(0, s1MaxUp - s1Start);
              const d2Down = Math.max(0, s2MaxDown - s2Start);
              const d1Down = Math.max(0, s1Start - s1MinDown);
              const d2Up = Math.max(0, s2Start - s2MinUp);
              maxPos = Math.min(d1Up, d2Down);
              maxNeg = Math.min(d1Down, d2Up);
              posMsg = d2Down <= d1Up ? __t('s.0dda44e8') : __t('s.401595a7');
              negMsg = d1Down <= d2Up ? __t('s.0806c4e4') : __t('s.ab2f3167');
            } else {
              s2Start = slopeLenR * 0.48;
              s2MaxDown = slopeLenR - bw2 / 2;             // exact floor contact at bottom of right slope
              s2MinUp = bw2 / 2 + 10;                      // stop right before pulley
              const d1Up = Math.max(0, s1MaxUp - s1Start);
              const d2Down = Math.max(0, s2MaxDown - s2Start);
              const d1Down = Math.max(0, s1Start - s1MinDown);
              const d2Up = Math.max(0, s2Start - s2MinUp);
              maxPos = Math.min(d1Up, d2Down);
              maxNeg = Math.min(d1Down, d2Up);
              posMsg = d2Down <= d1Up ? __t('s.4a1d9716') : __t('s.7df2d430');
              negMsg = d1Down <= d2Up ? __t('s.0806c4e4') : __t('s.a3376f04');
            }
            lastLimits = { maxPos, maxNeg, posMsg, negMsg };
            const clampedDs = clamp(ds, -maxNeg, maxPos);

            // Block 1 (m1) on left slope
            const u1 = clamp((s1Start + clampedDs) / Math.max(1, slopeLenL), 0, 1);
            const b1x = leftX + u1 * (apexX - leftX);
            const b1y = groundY - u1 * (groundY - apexY);
            const n1x = -Math.sin(al), n1y = -Math.cos(al);
            const c1x = b1x + n1x * (bh1 / 2 + 1);
            const c1y = b1y + n1y * (bh1 / 2 + 1);

            // Block 2 (m2) on right side (hanging or on right slope)
            let c2x, c2y;
            if (mode === 'hang') {
              c2x = px + pr - 1;
              c2y = s2Start + clampedDs;
            } else {
              const u2 = clamp((s2Start + clampedDs) / Math.max(1, slopeLenR), 0, 1);
              const b2x = apexX + u2 * (rightX - apexX);
              const b2y = apexY + u2 * (groundY - apexY);
              const n2x = Math.sin(be), n2y = -Math.cos(be);
              c2x = b2x + n2x * (bh2 / 2 + 1);
              c2y = b2y + n2y * (bh2 / 2 + 1);
            }

            // Taut cord over pulley
            ctx.save();
            ctx.strokeStyle = light ? '#1e293b' : '#e2e8f0';
            ctx.lineWidth = 2.4;
            const tang1x = px - Math.sin(al) * pr * 0.92;
            const tang1y = py - Math.cos(al) * pr * 0.92;
            ctx.beginPath();
            ctx.moveTo(c1x + Math.cos(al) * (bw1 / 2), c1y - Math.sin(al) * (bw1 / 2));
            ctx.lineTo(tang1x, tang1y);
            ctx.stroke();

            const tang2x = mode === 'hang' ? px + pr - 1 : px + Math.sin(be) * pr * 0.92;
            const tang2y = mode === 'hang' ? py : py - Math.cos(be) * pr * 0.92;
            ctx.beginPath();
            if (mode === 'hang') {
              ctx.moveTo(tang2x, tang2y);
              ctx.lineTo(c2x, c2y - bh2 / 2);
            } else {
              ctx.moveTo(tang2x, tang2y);
              ctx.lineTo(c2x - Math.cos(be) * (bw2 / 2), c2y - Math.sin(be) * (bw2 / 2));
            }
            ctx.stroke();
            ctx.restore();

            // Draw block 1
            ctx.save();
            ctx.translate(c1x, c1y);
            ctx.rotate(-al);
            drawRoundRect(ctx, -bw1 / 2, -bh1 / 2, bw1, bh1, 5);
            ctx.fillStyle = light ? '#bae6fd' : '#0284c7';
            ctx.fill();
            ctx.strokeStyle = light ? '#0369a1' : '#7dd3fc';
            ctx.lineWidth = 2; ctx.stroke();
            ctx.font = 'bold 11.5px -apple-system, sans-serif';
            ctx.fillStyle = light ? '#0c4a6e' : '#f8fafc';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(`m₁=${fmt(m1, 0)}`, 0, 0);
            ctx.restore();

            // Draw block 2
            ctx.save();
            ctx.translate(c2x, c2y);
            if (mode === 'double') ctx.rotate(be);
            drawRoundRect(ctx, -bw2 / 2, -bh2 / 2, bw2, bh2, 5);
            ctx.fillStyle = light ? '#fecdd3' : '#e11d48';
            ctx.fill();
            ctx.strokeStyle = light ? '#be123c' : '#fda4af';
            ctx.lineWidth = 2; ctx.stroke();
            ctx.font = 'bold 11.5px -apple-system, sans-serif';
            ctx.fillStyle = light ? '#881337' : '#f8fafc';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(`m₂=${fmt(m2, 0)}`, 0, 0);
            ctx.restore();

            // Force vectors (drawn from block edges so m₁ / m₂ labels stay completely readable)
            if (showVec) {
              const fScale = 44 / Math.max(20, Math.max(m1, m2) * g);
              const lP1 = Math.max(26, m1 * g * fScale);
              const lP2 = Math.max(26, m2 * g * fScale);
              const lN1 = Math.max(24, p.N1 * fScale);
              const lT = Math.max(24, p.T * fScale);

              // Block 1 forces — start each vector from the block edge rather than its text center
              const p1StartY = c1y + bh1 * 0.48;
              drawArrow(ctx, c1x, p1StartY, c1x, p1StartY + lP1, col.coral, 2.2, 7, 'P_1', true);
              const n1sx = c1x + n1x * (bh1 * 0.5 + 1), n1sy = c1y + n1y * (bh1 * 0.5 + 1);
              drawArrow(ctx, n1sx, n1sy, n1sx + n1x * lN1, n1sy + n1y * lN1, col.violet, 2.1, 7, 'N_1', true);
              const t1sx = c1x + Math.cos(al) * (bw1 * 0.5 + 1), t1sy = c1y - Math.sin(al) * (bw1 * 0.5 + 1);
              drawArrow(ctx, t1sx, t1sy, t1sx + Math.cos(al) * lT, t1sy - Math.sin(al) * lT, col.accent, 2.2, 7, 'T', true);
              if (mu > 0 && Math.abs(p.fms) > 0.2) {
                const fDir = p.fms > 0 ? -1 : 1; // opposes positive upward motion
                const lF = Math.max(22, Math.abs(p.fms) * fScale * 1.15);
                const fsx = c1x + fDir * Math.cos(al) * (bw1 * 0.5 + 1);
                const fsy = c1y - fDir * Math.sin(al) * (bw1 * 0.5 + 1);
                drawArrow(ctx, fsx, fsy, fsx + fDir * Math.cos(al) * lF, fsy - fDir * Math.sin(al) * lF, col.amber, 2.0, 6.5, 'F_ms', true);
              }

              // Block 2 forces — start from outer edges
              drawArrow(ctx, c2x, c2y + bh2 * 0.5 + 1, c2x, c2y + bh2 * 0.5 + 1 + lP2, col.coral, 2.2, 7, 'P_2', true);
              if (mode === 'hang') {
                drawArrow(ctx, c2x, c2y - bh2 * 0.5 - 1, c2x, c2y - bh2 * 0.5 - 1 - lT, col.accent, 2.2, 7, 'T', true);
              } else {
                const lN2 = Math.max(24, p.N2 * fScale);
                const n2x = Math.sin(be), n2y = -Math.cos(be);
                const n2sx = c2x + n2x * (bh2 * 0.5 + 1), n2sy = c2y + n2y * (bh2 * 0.5 + 1);
                drawArrow(ctx, n2sx, n2sy, n2sx + n2x * lN2, n2sy + n2y * lN2, col.violet, 2.1, 7, 'N_2', true);
                const t2sx = c2x - Math.cos(be) * (bw2 * 0.5 + 1), t2sy = c2y - Math.sin(be) * (bw2 * 0.5 + 1);
                drawArrow(ctx, t2sx, t2sy, t2sx - Math.cos(be) * lT, t2sy - Math.sin(be) * lT, col.accent, 2.2, 7, 'T', true);
              }
            }

            // Direction / acceleration banner top-center
            const statusTitle = stopped
              ? __t('s.247ac9a9')
              : (p.state === 'eq'
                ? __t('s.5bc913a8')
                : (p.a > 0 ? __t('s.ddbd3d87', fmt(Math.abs(p.a), 2)) : __t('s.57b0b091', fmt(Math.abs(p.a), 2))));
            drawLabel(ctx, statusTitle, w / 2, 26, p.state === 'eq' ? col.accent : col.cyan, false, 'center');

            api.setReadout('a', `${fmt(Math.abs(p.a), 2)} m/s²`, p.state === 'eq' ? col.accent : col.cyan);
            api.setReadout('T', `${fmt(p.T, 2)} N`, col.accent);
            api.setReadout('fms', `${fmt(Math.abs(p.fms), 2)} N`, col.amber);
            api.setReadout('v', `${fmt(Math.abs(v), 2)} m/s`, col.violet);
            api.setStatus(
              stopped
                ? __t('s.972cf89d', stopMsg)
                : p.state === 'eq'
                ? __t('s.ae236a74', fmt(Math.abs(p.fDrive), 2), fmt(p.fMax, 2), fmt(p.T, 2))
                : __t('s.1c9d6711', fmt(Math.abs(p.a), 2), fmt(p.T, 2), p.a > 0 ? __t('s.39ca9bbf') : __t('s.e0a7eada'))
            );
          }
        };
      }
    }
];

