/* =========================================================
   js/nebula-bg.js — Vẽ dải ngân hà xoắn ốc (phong cách Andromeda)
   hoàn toàn bằng code (Canvas 2D) từ các cụm ngôi sao sát nhau.
   - Đã xóa các đám mây tinh vân mờ.
   - Tự động tắt trên điện thoại (max-width: 900px) để nhẹ máy.
   - Chỉ hiển thị ở chế độ tối (body.dark).
   ========================================================= */
(function initNebulaBg() {
  'use strict';

  function createRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function gaussian(rng) {
    const u = Math.max(1e-6, rng());
    const v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function mixRgb(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    return [
      Math.round(lerp(c1[0], c2[0], k)),
      Math.round(lerp(c1[1], c2[1], k)),
      Math.round(lerp(c1[2], c2[2], k))
    ];
  }

  function mount(canvas) {
    if (!canvas || canvas.dataset.nebulaReady === '1') return;
    canvas.dataset.nebulaReady = '1';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    const octx = offscreen.getContext('2d');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileMq = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let rafId = 0;
    let running = false;

    const isMobile = () => (mobileMq ? mobileMq.matches : window.innerWidth <= 900);

    function drawStaticGalaxy() {
      const rng = createRng(20261226);
      offscreen.width = Math.max(1, Math.floor(width * dpr));
      offscreen.height = Math.max(1, Math.floor(height * dpr));
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, width, height);

      // 1. Nền không gian sâu tối gọn
      const bg = octx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#03060f');
      bg.addColorStop(0.5, '#050a16');
      bg.addColorStop(1, '#02040a');
      octx.fillStyle = bg;
      octx.fillRect(0, 0, width, height);

      // Tham số đĩa thiên hà nghiêng (góc nghiêng kiểu Andromeda)
      const cx = width * 0.54;
      const cy = height * 0.44;
      const maxR = Math.min(width * 0.44, height * 0.72);
      const tilt = 0.52;        // góc nghiêng chéo
      const squashY = 0.34;     // độ dẹt phối cảnh

      // Hàm đổi tọa độ trong mặt phẳng đĩa -> màn hình
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const toScreen = (lx, ly) => {
        const sy = ly * squashY;
        return [cx + lx * cosT - sy * sinT, cy + lx * sinT + sy * cosT];
      };

      // 2. Quầng sáng lõi thiên hà rất dịu (chỉ ở vùng nhân trung tâm)
      octx.save();
      octx.translate(cx, cy);
      octx.rotate(tilt);
      octx.scale(1, squashY);

      const outerDisk = octx.createRadialGradient(0, 0, maxR * 0.04, 0, 0, maxR * 1.02);
      outerDisk.addColorStop(0, 'rgba(255, 240, 224, 0.34)');
      outerDisk.addColorStop(0.14, 'rgba(230, 198, 178, 0.2)');
      outerDisk.addColorStop(0.32, 'rgba(92, 130, 178, 0.11)');
      outerDisk.addColorStop(0.68, 'rgba(42, 74, 122, 0.045)');
      outerDisk.addColorStop(1, 'rgba(3, 6, 15, 0)');
      octx.fillStyle = outerDisk;
      octx.beginPath();
      octx.arc(0, 0, maxR * 1.02, 0, Math.PI * 2);
      octx.fill();

      const coreGlow = octx.createRadialGradient(0, 0, 0, 0, 0, maxR * 0.22);
      coreGlow.addColorStop(0, 'rgba(255, 250, 240, 0.62)');
      coreGlow.addColorStop(0.35, 'rgba(253, 224, 194, 0.28)');
      coreGlow.addColorStop(0.7, 'rgba(186, 168, 158, 0.08)');
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = coreGlow;
      octx.beginPath();
      octx.arc(0, 0, maxR * 0.22, 0, Math.PI * 2);
      octx.fill();
      octx.restore();

      // 3. Các vệt bụi tối mảnh nằm giữa nhánh xoắn ốc
      octx.save();
      octx.translate(cx, cy);
      octx.rotate(tilt);
      octx.scale(1, squashY);
      for (let arm = 0; arm < 2; arm++) {
        const baseAngle = arm * Math.PI + 0.28;
        octx.beginPath();
        for (let s = 0; s <= 48; s++) {
          const t = 0.18 + (s / 48) * 0.72;
          const r = maxR * t;
          const theta = baseAngle + Math.pow(t, 0.78) * 3.1;
          const x = Math.cos(theta) * r;
          const y = Math.sin(theta) * r;
          if (s === 0) octx.moveTo(x, y);
          else octx.lineTo(x, y);
        }
        octx.strokeStyle = 'rgba(4, 7, 16, 0.34)';
        octx.lineWidth = Math.max(8, maxR * 0.045);
        octx.lineCap = 'round';
        octx.stroke();
      }
      octx.restore();

      // 4. Dải ngân hà cấu tạo từ các NHÓM NGÔI SAO SÁT NHAU dọc nhánh xoắn ốc
      const cCore = [255, 245, 228];   // trắng kem ấm
      const cInner = [235, 198, 170];  // cam phấn nhạt
      const cMid = [164, 198, 232];    // xanh bạc
      const cOuter = [96, 152, 212];   // xanh lam lạnh

      const starBudget = Math.min(3400, Math.max(1800, Math.round((width * height) / 360)));
      const armCount = 4; // 2 nhánh chính + 2 nhánh phụ mờ hơn

      for (let i = 0; i < starBudget; i++) {
        const isMain = rng() < 0.76;
        const arm = isMain ? (i % 2) : (2 + (i % 2));
        const baseAngle = (arm < 2 ? arm * Math.PI : (arm - 2) * Math.PI + Math.PI * 0.52);

        // Phân bố dày gần nhân & gom cụm dọc nhánh
        const u = rng();
        const t = Math.pow(u, 0.86);
        const r = maxR * (0.03 + t * 0.99);
        const twist = Math.pow(t, 0.78) * 3.25;
        const armSpread = (0.14 + t * 0.42) * (isMain ? 1 : 1.45);
        const theta = baseAngle + twist + gaussian(rng) * armSpread;

        const lx = Math.cos(theta) * r;
        const ly = Math.sin(theta) * r + gaussian(rng) * (maxR * 0.03 * (0.4 + t));
        const [sx, sy] = toScreen(lx, ly);
        if (sx < -4 || sx > width + 4 || sy < -4 || sy > height + 4) continue;

        let rgb;
        if (t < 0.22) rgb = mixRgb(cCore, cInner, t / 0.22);
        else if (t < 0.54) rgb = mixRgb(cInner, cMid, (t - 0.22) / 0.32);
        else rgb = mixRgb(cMid, cOuter, (t - 0.54) / 0.46);

        // Các cụm sao nhỏ dày đặc hơn ở vùng giữa & đầu nhánh
        const sizeRoll = rng();
        const radius = sizeRoll < 0.78
          ? 0.35 + rng() * 0.45
          : sizeRoll < 0.96
            ? 0.72 + rng() * 0.42
            : 1.05 + rng() * 0.4;
        const alpha = (isMain ? 0.34 : 0.2) * (1 - t * 0.52) + rng() * (isMain ? 0.45 : 0.24);

        octx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.min(0.9, alpha).toFixed(3)})`;
        octx.beginPath();
        octx.arc(sx, sy, radius, 0, Math.PI * 2);
        octx.fill();
      }

      // 5. Vài cụm sao vệ tinh dày đặc quanh lõi để nhấn rõ "nhóm ngôi sao sát nhau"
      const clusterCenters = 18;
      for (let c = 0; c < clusterCenters; c++) {
        const arm = c % 2;
        const t = 0.22 + rng() * 0.68;
        const r = maxR * t;
        const theta = arm * Math.PI + Math.pow(t, 0.78) * 3.25 + gaussian(rng) * 0.14;
        const [bx, by] = toScreen(Math.cos(theta) * r, Math.sin(theta) * r);
        const count = 16 + Math.floor(rng() * 18);
        const rgb = mixRgb(cMid, cOuter, Math.max(0, (t - 0.25) / 0.75));
        for (let j = 0; j < count; j++) {
          const sx = bx + gaussian(rng) * (9 + t * 10);
          const sy = by + gaussian(rng) * (6 + t * 7);
          const sr = 0.4 + rng() * 0.55;
          const sa = 0.28 + rng() * 0.52;
          octx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${sa.toFixed(3)})`;
          octx.beginPath();
          octx.arc(sx, sy, sr, 0, Math.PI * 2);
          octx.fill();
        }
      }

      // 6. Thiên hà vệ tinh nhỏ phía dưới bên trái (giống ảnh tham khảo)
      const satX = cx - maxR * 0.38;
      const satY = cy + maxR * 0.27;
      octx.save();
      octx.translate(satX, satY);
      octx.rotate(0.18);
      octx.scale(1, 0.56);
      const satGrad = octx.createRadialGradient(0, 0, 0, 0, 0, maxR * 0.11);
      satGrad.addColorStop(0, 'rgba(236, 244, 255, 0.42)');
      satGrad.addColorStop(0.38, 'rgba(148, 188, 228, 0.18)');
      satGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = satGrad;
      octx.beginPath();
      octx.arc(0, 0, maxR * 0.11, 0, Math.PI * 2);
      octx.fill();
      octx.restore();

      for (let i = 0; i < 65; i++) {
        const sx = satX + gaussian(rng) * (maxR * 0.045);
        const sy = satY + gaussian(rng) * (maxR * 0.025);
        const sa = 0.22 + rng() * 0.48;
        octx.fillStyle = `rgba(226, 238, 255, ${sa.toFixed(2)})`;
        octx.beginPath();
        octx.arc(sx, sy, 0.35 + rng() * 0.45, 0, Math.PI * 2);
        octx.fill();
      }

      // 7. Sao nền li ti toàn màn hình
      const bgStars = Math.min(360, Math.max(180, Math.round((width * height) / 3600)));
      for (let i = 0; i < bgStars; i++) {
        const x = rng() * width;
        const y = rng() * height;
        const r = 0.35 + rng() * 0.55;
        const a = 0.18 + rng() * 0.42;
        const tint = rng();
        octx.fillStyle = tint < 0.65
          ? `rgba(241, 245, 249, ${a.toFixed(2)})`
          : tint < 0.88
            ? `rgba(186, 230, 253, ${a.toFixed(2)})`
            : `rgba(254, 243, 199, ${a.toFixed(2)})`;
        octx.beginPath();
        octx.arc(x, y, r, 0, Math.PI * 2);
        octx.fill();
      }

      // 8. Nhóm sao nhỏ nhấp nháy độc lập (không thở cùng nhịp)
      stars = [];
      const twinkleCount = Math.min(85, Math.max(45, Math.round((width * height) / 14000)));
      for (let i = 0; i < twinkleCount; i++) {
        const tint = rng();
        const color = tint < 0.6
          ? '248, 250, 252'
          : tint < 0.84
            ? '186, 230, 253'
            : '254, 240, 204';
        stars.push({
          x: rng() * width,
          y: rng() * height,
          r: 0.55 + rng() * 0.7,
          base: 0.28 + rng() * 0.4,
          amp: 0.14 + rng() * 0.26,
          speed: 0.25 + rng() * 0.85,
          phase: rng() * Math.PI * 2,
          color
        });
      }
    }

    function drawFrame(nowSec) {
      if (!width || !height || isMobile()) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(offscreen, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const wave = Math.sin(nowSec * s.speed + s.phase);
        const alpha = Math.max(0.08, Math.min(0.92, s.base + wave * s.amp));
        ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick(ts) {
      if (!running) return;
      if (!isMobile() && document.body.classList.contains('dark') && !document.hidden) {
        drawFrame(ts * 0.001);
      }
      rafId = window.requestAnimationFrame(tick);
    }

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      if (isMobile()) {
        // Trên điện thoại không render canvas để nhẹ máy
        width = 0;
        height = 0;
        canvas.width = 0;
        canvas.height = 0;
        return;
      }
      const rect = parent.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width));
      const nh = Math.max(1, Math.round(rect.height));
      if (nw === width && nh === height) return;
      width = nw;
      height = nh;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      drawStaticGalaxy();
      drawFrame(performance.now() * 0.001);
    }

    resize();

    if (typeof ResizeObserver === 'function' && canvas.parentElement) {
      const ro = new ResizeObserver(() => resize());
      ro.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    if (mobileMq && typeof mobileMq.addEventListener === 'function') {
      mobileMq.addEventListener('change', () => resize());
    }

    if (!reducedMotion) {
      running = true;
      rafId = window.requestAnimationFrame(tick);
    }

    canvas._cleanupNebula = () => {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }

  window.PhysicsSpaceNebulaBg = { mount };
})();
