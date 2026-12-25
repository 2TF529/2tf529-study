/* =========================================================
   js/core/time-series-plot.js — Helper vẽ đồ thị thời gian thực dùng chung
   Dùng cố định cửa sổ thời gian [t1 - winT, t1] để tránh co giãn lúc mới chạy.
   ========================================================= */
(function () {
  'use strict';

  function drawTimeSeriesPanel(ctx, opts) {
    const {
      x, y, w, h,
      title = '',
      history = [],
      time = 0,
      winT = 1,
      plots = [],
      footer = '',
      ampPad = 1.18,
      heightRatio = 0.44,
      leftPad = 48,
      rightPad = 14,
      topPad = 28,
      bottomPad = 22,
      gap = 8,
      showCursor = true
    } = opts || {};

    if (!plots.length || w < 80 || h < 80) return;

    const col = typeof C === 'function' ? C() : {
      grid: 'rgba(148,163,184,0.2)',
      axis: 'rgba(148,163,184,0.5)',
      dim: '#64748b',
      muted: '#64748b'
    };

    if (typeof drawBoxPanel === 'function') {
      drawBoxPanel(ctx, x, y, w, h, title);
    }

    const pTop = y + topPad;
    const pBot = y + h - bottomPad;
    const ph = (pBot - pTop - gap * (plots.length - 1)) / plots.length;
    const pl = x + leftPad;
    const pr = x + w - rightPad;
    const pw = Math.max(60, pr - pl);

    // Cửa sổ thời gian cố định độ rộng winT ngay từ t = 0
    const safeWinT = Math.max(0.05, winT);
    const t1 = Math.max(safeWinT, time);
    const t0 = t1 - safeWinT;
    const cursorX = pl + ((time - t0) / safeWinT) * pw;

    plots.forEach((plObj, idx) => {
      const py0 = pTop + idx * (ph + gap);
      const cyP = py0 + ph / 2;
      const amp = Math.max(plObj.amp || 1, 1e-6);
      const mul = plObj.mul == null ? 1 : plObj.mul;

      ctx.save();
      ctx.strokeStyle = col.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pl, py0);
      ctx.lineTo(pr, py0);
      ctx.moveTo(pl, py0 + ph);
      ctx.lineTo(pr, py0 + ph);
      ctx.stroke();

      ctx.strokeStyle = col.axis;
      ctx.beginPath();
      ctx.moveTo(pl, cyP);
      ctx.lineTo(pr, cyP);
      ctx.stroke();

      if (showCursor && time < t1) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = col.axis;
        ctx.beginPath();
        ctx.moveTo(cursorX, py0);
        ctx.lineTo(cursorX, py0 + ph);
        ctx.stroke();
        ctx.restore();
      }

      if (typeof drawLabel === 'function') {
        drawLabel(ctx, plObj.label, x + 10, cyP - 6, plObj.color, false, 'left');
      }
      ctx.font = '600 9px -apple-system, sans-serif';
      ctx.fillStyle = col.dim;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(plObj.unit || '', x + 10, cyP + 9);

      ctx.textAlign = 'right';
      const digits = amp >= 10 ? 0 : (amp >= 1 ? 1 : 2);
      const ampText = typeof fmt === 'function' ? fmt(amp, digits) : amp.toFixed(digits);
      ctx.fillText(ampText, pl - 5, py0 + 8);

      if (history.length > 1) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(pl, py0 - 2, pw, ph + 4);
        ctx.clip();
        ctx.strokeStyle = plObj.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < history.length; i++) {
          const pt = history[i];
          if (pt.t < t0 || pt.t > t1) continue;
          const val = typeof plObj.get === 'function' ? plObj.get(pt) : pt[plObj.key];
          const pxPt = pl + ((pt.t - t0) / safeWinT) * pw;
          const pyPt = cyP - ((val * mul) / (amp * ampPad)) * (ph * heightRatio);
          if (!started) {
            ctx.moveTo(pxPt, pyPt);
            started = true;
          } else {
            ctx.lineTo(pxPt, pyPt);
          }
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    });

    if (footer && typeof drawLabel === 'function') {
      drawLabel(ctx, footer, (pl + pr) / 2, pBot + 11, col.muted, false, 'center');
    }
  }

  const DEFAULT_TOGGLE_LABELS = {
    vi_VN: 'Hiện đồ thị',
    en_US: 'Show graph',
    de_DE: 'Diagramm zeigen',
    ru_RU: 'Показать график'
  };

  function getDefaultToggleLabel() {
    try {
      const lang = window.__PLAB_I18N__ && typeof window.__PLAB_I18N__.getLang === 'function'
        ? window.__PLAB_I18N__.getLang()
        : 'vi_VN';
      return DEFAULT_TOGGLE_LABELS[lang] || DEFAULT_TOGGLE_LABELS.vi_VN;
    } catch (_) {
      return DEFAULT_TOGGLE_LABELS.vi_VN;
    }
  }

  function addGraphToggle(api, onToggle, label, initial = true) {
    let visible = initial;
    api.addToggle({
      label: label || getDefaultToggleLabel(),
      checked: initial,
      onChange: (v) => {
        visible = !!v;
        if (typeof onToggle === 'function') onToggle(visible);
      }
    });
    return () => visible;
  }

  window.TimeSeriesPlot = {
    drawPanel: drawTimeSeriesPanel,
    addGraphToggle,
    getDefaultToggleLabel
  };
  window.drawTimeSeriesPanel = drawTimeSeriesPanel;
})();
