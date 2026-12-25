/* =====================================================================
   PhysicsSpace — Core DrawKit (frontend/js/core/draw-kit.js)
   Shared 2D / 2.5D vector drawing primitives, math typography, and
   hand-drawn Canvas icons (NO Unicode / emoji icon characters).
   Classic script safe — attaches window.DrawKit.
   ===================================================================== */
(function (global) {
  'use strict';

  const DEFAULT_FONT_FAMILY = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  /**
   * Draw a crisp vector arrow from (x1, y1) to (x2, y2).
   */
  function arrow(ctx, x1, y1, x2, y2, opts = {}) {
    const color = opts.color || '#0284c7';
    const lw = opts.lineWidth ?? 2.4;
    const head = opts.headSize ?? 8;
    const doubleHead = !!opts.double;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    if (opts.dash) ctx.setLineDash(opts.dash);

    const sx = doubleHead ? x1 + head * 0.55 * Math.cos(ang) : x1;
    const sy = doubleHead ? y1 + head * 0.55 * Math.sin(ang) : y1;
    const ex = x2 - head * 0.55 * Math.cos(ang);
    const ey = y2 - head * 0.55 * Math.sin(ang);

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawHead = (hx, hy, dir) => {
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx - head * Math.cos(dir - 0.46), hy - head * Math.sin(dir - 0.46));
      ctx.lineTo(hx - head * 0.62 * Math.cos(dir), hy - head * 0.62 * Math.sin(dir));
      ctx.lineTo(hx - head * Math.cos(dir + 0.46), hy - head * Math.sin(dir + 0.46));
      ctx.closePath();
      ctx.fill();
    };
    drawHead(x2, y2, ang);
    if (doubleHead) drawHead(x1, y1, ang + Math.PI);
    ctx.restore();
  }

  /**
   * Hand-drawn Canvas vector icons (zero Unicode/emoji icon characters).
   * Supported names: 'star', 'check', 'cross', 'warning', 'dot',
   * 'arrowRight', 'arrowLeft', 'arrowUp', 'arrowDown', 'play', 'pause',
   * 'wave', 'bolt', 'sun'
   */
  function icon(ctx, name, cx, cy, size = 12, color = '#0284c7') {
    const r = size * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.4, size * 0.14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (name) {
      case 'star': {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? r : r * 0.44;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'check': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, r * 0.04);
        ctx.lineTo(-r * 0.18, r * 0.58);
        ctx.lineTo(r * 0.78, -r * 0.52);
        ctx.stroke();
        break;
      }
      case 'cross': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.58, -r * 0.58); ctx.lineTo(r * 0.58, r * 0.58);
        ctx.moveTo(r * 0.58, -r * 0.58);  ctx.lineTo(-r * 0.58, r * 0.58);
        ctx.stroke();
        break;
      }
      case 'warning': {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.85);
        ctx.lineTo(r * 0.88, r * 0.72);
        ctx.lineTo(-r * 0.88, r * 0.72);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.25); ctx.lineTo(0, r * 0.22);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, r * 0.48, Math.max(0.9, r * 0.11), 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'dot': {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'arrowRight':
        arrow(ctx, -r * 0.8, 0, r * 0.85, 0, { color, lineWidth: Math.max(1.4, size * 0.14), headSize: r * 0.9 });
        break;
      case 'arrowLeft':
        arrow(ctx, r * 0.8, 0, -r * 0.85, 0, { color, lineWidth: Math.max(1.4, size * 0.14), headSize: r * 0.9 });
        break;
      case 'arrowUp':
        arrow(ctx, 0, r * 0.8, 0, -r * 0.85, { color, lineWidth: Math.max(1.4, size * 0.14), headSize: r * 0.9 });
        break;
      case 'arrowDown':
        arrow(ctx, 0, -r * 0.8, 0, r * 0.85, { color, lineWidth: Math.max(1.4, size * 0.14), headSize: r * 0.9 });
        break;
      case 'play': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, -r * 0.65);
        ctx.lineTo(r * 0.68, 0);
        ctx.lineTo(-r * 0.45, r * 0.65);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'pause': {
        const bw = r * 0.42;
        ctx.fillRect(-r * 0.62, -r * 0.65, bw, r * 1.3);
        ctx.fillRect(r * 0.20, -r * 0.65, bw, r * 1.3);
        break;
      }
      case 'wave': {
        ctx.beginPath();
        for (let i = 0; i <= 16; i++) {
          const t = i / 16;
          const px = -r * 0.9 + t * r * 1.8;
          const py = Math.sin(t * Math.PI * 2) * r * 0.55;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        break;
      }
      case 'bolt': {
        ctx.beginPath();
        ctx.moveTo(r * 0.15, -r * 0.85);
        ctx.lineTo(-r * 0.55, r * 0.08);
        ctx.lineTo(r * 0.05, r * 0.08);
        ctx.lineTo(-r * 0.18, r * 0.85);
        ctx.lineTo(r * 0.58, -r * 0.12);
        ctx.lineTo(-r * 0.04, -r * 0.12);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'sun': {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64);
          ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
          ctx.stroke();
        }
        break;
      }
      case 'rotateCW': {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.66, -Math.PI * 0.72, Math.PI * 0.85, false);
        ctx.stroke();
        const tipA = -Math.PI * 0.72;
        const tx = Math.cos(tipA) * r * 0.66;
        const ty = Math.sin(tipA) * r * 0.66;
        ctx.beginPath();
        ctx.moveTo(tx + r * 0.34, ty - r * 0.16);
        ctx.lineTo(tx, ty);
        ctx.lineTo(tx + r * 0.06, ty + r * 0.36);
        ctx.stroke();
        break;
      }
      case 'crossInCircle': {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        const d = r * 0.45;
        ctx.beginPath();
        ctx.moveTo(-d, -d); ctx.lineTo(d, d);
        ctx.moveTo(d, -d); ctx.lineTo(-d, d);
        ctx.stroke();
        break;
      }
      case 'dotInCircle': {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      default:
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draw a clean hand-drawn numbered circle badge (replaces Unicode ① ② ③).
   */
  function stepBadge(ctx, num, cx, cy, r = 8, bg = '#0284c7', fg = '#ffffff') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = `700 ${Math.round(r * 1.25)}px ${DEFAULT_FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), cx, cy + 0.5);
    ctx.restore();
  }

  /**
   * Measure text tokens containing real lowered subscripts (`{ sub }`) or superscripts (`{ sup }`).
   */
  function measureSubText(ctx, tokens, basePx = 11, weight = '700', family = DEFAULT_FONT_FAMILY) {
    const subPx = Math.max(7.5, basePx * 0.72);
    let total = 0;
    for (const tk of tokens) {
      if (typeof tk === 'string') {
        ctx.font = `${weight} ${basePx}px ${family}`;
        total += ctx.measureText(tk).width;
      } else if (tk && (tk.sub != null || tk.sup != null)) {
        ctx.font = `${weight} ${subPx}px ${family}`;
        total += ctx.measureText(String(tk.sub ?? tk.sup)).width;
      }
    }
    return total;
  }

  /**
   * Draw text tokens with true lowered subscripts / raised superscripts.
   */
  function subText(ctx, tokens, x, y, opts = {}) {
    const basePx = opts.size ?? 11;
    const weight = opts.weight ?? '700';
    const family = opts.family ?? DEFAULT_FONT_FAMILY;
    const color = opts.color ?? '#0f172a';
    const align = opts.align ?? 'left';
    const subPx = Math.max(7.5, basePx * 0.72);
    const total = measureSubText(ctx, tokens, basePx, weight, family);
    let cx = align === 'center' ? x - total / 2 : (align === 'right' ? x - total : x);

    ctx.save();
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const tk of tokens) {
      if (typeof tk === 'string') {
        ctx.font = `${weight} ${basePx}px ${family}`;
        ctx.fillText(tk, cx, y);
        cx += ctx.measureText(tk).width;
      } else if (tk && tk.sub != null) {
        ctx.font = `${weight} ${subPx}px ${family}`;
        ctx.fillText(String(tk.sub), cx, y + basePx * 0.28);
        cx += ctx.measureText(String(tk.sub)).width;
      } else if (tk && tk.sup != null) {
        ctx.font = `${weight} ${subPx}px ${family}`;
        ctx.fillText(String(tk.sup), cx, y - basePx * 0.28);
        cx += ctx.measureText(String(tk.sup)).width;
      }
    }
    ctx.restore();
    return total;
  }

  /**
   * Draw an italic physics vector label with a crisp hand-drawn overhead vector arrow
   * (zero Unicode combining characters or tofu boxes).
   */
  function vectorLabel(ctx, x, y, main, sub = '', color = '#0284c7', size = 14) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.font = `italic 700 ${size}px "Times New Roman", Georgia, serif`;
    const mw = ctx.measureText(main).width;
    const subW = sub ? size * 0.56 * sub.length : 0;
    const x0 = x - (mw + subW) / 2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(main, x0, y);

    if (sub) {
      ctx.font = `700 ${Math.max(8, size * 0.68)}px ${DEFAULT_FONT_FAMILY}`;
      ctx.fillText(sub, x0 + mw + 1, y + size * 0.28);
    }

    const ay = y - size * 0.72;
    const ax1 = x0 + 0.5;
    const ax2 = x0 + mw + 1.5;
    ctx.lineWidth = Math.max(1.2, size * 0.1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax1, ay);
    ctx.lineTo(ax2, ay);
    ctx.moveTo(ax2 - 3.2, ay - 2.4);
    ctx.lineTo(ax2, ay);
    ctx.lineTo(ax2 - 3.2, ay + 2.4);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw a crisp pill label with optional hand-drawn vector icon.
   */
  function pill(ctx, text, x, y, opts = {}) {
    const font = opts.font || `700 11px ${DEFAULT_FONT_FAMILY}`;
    const bg = opts.bg || 'rgba(255,255,255,0.92)';
    const fg = opts.fg || '#0f172a';
    const border = opts.border || null;
    const align = opts.align || 'center';
    const padX = opts.padX ?? 8;
    const h = opts.height ?? 20;
    const r = opts.radius ?? (h / 2);
    const iconName = opts.icon || null;
    const iconSize = opts.iconSize ?? 11;
    const iconGap = iconName ? iconSize + 5 : 0;

    ctx.save();
    ctx.font = font;
    const tw = ctx.measureText(text).width;
    const w = tw + padX * 2 + iconGap;
    let bx = x - w / 2;
    if (align === 'left') bx = x;
    else if (align === 'right') bx = x - w;

    if (opts.shadow) {
      ctx.shadowColor = 'rgba(15,23,42,0.12)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
    }
    ctx.fillStyle = bg;
    roundRect(ctx, bx, y - h / 2, w, h, r);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = opts.borderWidth ?? 1.2;
      ctx.stroke();
    }

    if (iconName) {
      icon(ctx, iconName, bx + padX + iconSize / 2, y, iconSize, opts.iconColor || fg);
    }
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + padX + iconGap, y + 0.5);
    ctx.restore();
    return { x: bx, y: y - h / 2, w, h };
  }

  /**
   * Create a unified 2.5D oblique projection function (x right, y up, z toward viewer-right).
   */
  function proj25D(ox, oy, zX = 0.56, zY = 0.24, yScale = 0.92) {
    return (x, y, z = 0) => [ox + x + z * zX, oy - y * yScale + z * zY];
  }

  global.DrawKit = {
    DEFAULT_FONT_FAMILY,
    roundRect,
    arrow,
    icon,
    stepBadge,
    measureSubText,
    subText,
    vectorLabel,
    pill,
    proj25D
  };
})(window);
