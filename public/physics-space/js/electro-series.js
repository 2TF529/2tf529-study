/* =========================================================
   js/electro-series.js — Bổ sung chi tiết Dãy điện hóa kim loại
   & Thế điện cực chuẩn (E°, 25 °C) trong mục Hóa học → Tài liệu tham khảo
   Bao gồm: trục trực quan, 26 cặp oxi hóa – khử chuẩn, bộ lọc nhanh,
   quy tắc alpha và máy tính nhanh E°pin Galvani.
   ========================================================= */
(function initElectroSeriesEnhancer() {
  'use strict';

  const ELECTRO_DATA = [
    { couple: 'Li⁺ / Li', half: 'Li⁺ + e⁻ ⇌ Li', e0: -3.04, group: 'water', react: 'Tác dụng mạnh H₂O (25 °C), tan tạo OH⁻ + H₂', note: 'Tính khử mạnh nhất' },
    { couple: 'K⁺ / K', half: 'K⁺ + e⁻ ⇌ K', e0: -2.93, group: 'water', react: 'Tác dụng mãnh liệt H₂O, bốc cháy', note: 'Kim loại kiềm' },
    { couple: 'Ba²⁺ / Ba', half: 'Ba²⁺ + 2e⁻ ⇌ Ba', e0: -2.91, group: 'water', react: 'Tác dụng mạnh H₂O ở nhiệt độ thường', note: 'Kiềm thổ' },
    { couple: 'Ca²⁺ / Ca', half: 'Ca²⁺ + 2e⁻ ⇌ Ca', e0: -2.87, group: 'water', react: 'Tác dụng H₂O tạo Ca(OH)₂ + H₂', note: 'Kiềm thổ' },
    { couple: 'Na⁺ / Na', half: 'Na⁺ + e⁻ ⇌ Na', e0: -2.71, group: 'water', react: 'Tác dụng mạnh H₂O, giải phóng H₂', note: 'Kim loại kiềm' },
    { couple: 'Mg²⁺ / Mg', half: 'Mg²⁺ + 2e⁻ ⇌ Mg', e0: -2.37, group: 'before', react: 'Tác dụng chậm nước nóng, mạnh với HCl/H₂SO₄ loãng', note: 'Mạnh' },
    { couple: 'Al³⁺ / Al', half: 'Al³⁺ + 3e⁻ ⇌ Al', e0: -1.66, group: 'before', react: 'Tác dụng axit loãng (thụ động HNO₃/H₂SO₄ đặc nguội)', note: 'Mạnh, lưỡng tính' },
    { couple: 'Mn²⁺ / Mn', half: 'Mn²⁺ + 2e⁻ ⇌ Mn', e0: -1.18, group: 'before', react: 'Đẩy H₂ khỏi HCl/H₂SO₄ loãng', note: 'Trung bình' },
    { couple: 'Zn²⁺ / Zn', half: 'Zn²⁺ + 2e⁻ ⇌ Zn', e0: -0.76, group: 'before', react: 'Đẩy H₂ khỏi axit loãng; cực âm pin Daniell', note: 'Trung bình' },
    { couple: 'Cr³⁺ / Cr', half: 'Cr³⁺ + 3e⁻ ⇌ Cr', e0: -0.74, group: 'before', react: 'Tác dụng HCl/H₂SO₄ loãng nóng', note: 'Trung bình' },
    { couple: 'Fe²⁺ / Fe', half: 'Fe²⁺ + 2e⁻ ⇌ Fe', e0: -0.44, group: 'before', react: 'Đẩy H₂ khỏi axit loãng → muối Fe(II)', note: 'Trung bình' },
    { couple: 'Cd²⁺ / Cd', half: 'Cd²⁺ + 2e⁻ ⇌ Cd', e0: -0.40, group: 'before', react: 'Đẩy H₂ khỏi axit loãng', note: 'Trung bình' },
    { couple: 'Co²⁺ / Co', half: 'Co²⁺ + 2e⁻ ⇌ Co', e0: -0.28, group: 'before', react: 'Tác dụng chậm axit loãng', note: 'Trung bình' },
    { couple: 'Ni²⁺ / Ni', half: 'Ni²⁺ + 2e⁻ ⇌ Ni', e0: -0.26, group: 'before', react: 'Tác dụng chậm axit loãng', note: 'Trung bình' },
    { couple: 'Sn²⁺ / Sn', half: 'Sn²⁺ + 2e⁻ ⇌ Sn', e0: -0.14, group: 'before', react: 'Đẩy H₂ chậm từ HCl', note: 'Yếu hơn Fe' },
    { couple: 'Pb²⁺ / Pb', half: 'Pb²⁺ + 2e⁻ ⇌ Pb', e0: -0.13, group: 'before', react: 'Tác dụng chậm axit loãng (tạo lớp muối bảo vệ)', note: 'Sát mốc H₂' },
    { couple: '2H⁺ / H₂', half: '2H⁺ + 2e⁻ ⇌ H₂', e0: 0.00, group: 'ref', react: 'Điện cực hiđro chuẩn (SHE) làm mốc so sánh', note: 'Mốc chuẩn 0,00 V' },
    { couple: 'Cu²⁺ / Cu⁺', half: 'Cu²⁺ + e⁻ ⇌ Cu⁺', e0: 0.15, group: 'after', react: 'Cặp ion chuyển tiếp trong dung dịch', note: 'Sau H₂' },
    { couple: 'Cu²⁺ / Cu', half: 'Cu²⁺ + 2e⁻ ⇌ Cu', e0: 0.34, group: 'after', react: 'Không đẩy H₂; tan trong HNO₃, H₂SO₄ đặc nóng', note: 'Cực dương pin Daniell' },
    { couple: 'Fe³⁺ / Fe²⁺', half: 'Fe³⁺ + e⁻ ⇌ Fe²⁺', e0: 0.77, group: 'after', react: 'Fe³⁺ oxi hóa được Cu thành Cu²⁺ (quy tắc α)', note: 'Cặp ion quan trọng' },
    { couple: 'Hg₂²⁺ / 2Hg', half: 'Hg₂²⁺ + 2e⁻ ⇌ 2Hg', e0: 0.79, group: 'after', react: 'Không đẩy H₂ khỏi HCl/H₂SO₄ loãng', note: 'Sau H₂' },
    { couple: 'Ag⁺ / Ag', half: 'Ag⁺ + e⁻ ⇌ Ag', e0: 0.80, group: 'after', react: 'Ag⁺ oxi hóa được Fe²⁺ → Fe³⁺ + Ag↓', note: 'Kim loại quý' },
    { couple: 'Hg²⁺ / Hg', half: 'Hg²⁺ + 2e⁻ ⇌ Hg', e0: 0.85, group: 'after', react: 'Không tác dụng axit loãng thường', note: 'Sau H₂' },
    { couple: 'Pt²⁺ / Pt', half: 'Pt²⁺ + 2e⁻ ⇌ Pt', e0: 1.19, group: 'after', react: 'Bền, chỉ tan trong nước cường toan', note: 'Kim loại quý' },
    { couple: 'Au³⁺ / Au', half: 'Au³⁺ + 3e⁻ ⇌ Au', e0: 1.50, group: 'after', react: 'Bền nhất, tan trong nước cường toan', note: 'Kim loại quý' },
    { couple: 'Au⁺ / Au', half: 'Au⁺ + e⁻ ⇌ Au', e0: 1.69, group: 'after', react: 'Au⁺ có tính oxi hóa cực mạnh', note: 'Oxi hóa mạnh nhất' }
  ];

  const fmtV = (v) => (v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)).replace('.', ',') + ' V';

  function injectStyles() {
    if (document.getElementById('electroSeriesStyles')) return;
    const st = document.createElement('style');
    st.id = 'electroSeriesStyles';
    st.textContent = `
      .ch-electro-wrap { grid-column: 1 / -1; }
      .ch-el-axis {
        margin: 8px 0 10px;
        padding: 8px 12px;
        border-radius: 10px;
        background: linear-gradient(90deg, rgba(16,185,129,0.14) 0%, rgba(14,165,233,0.14) 52%, rgba(244,63,94,0.14) 100%);
        border: 1px solid var(--border);
        font-size: 11.5px;
        line-height: 1.45;
      }
      .ch-el-axis-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        font-weight: 700;
      }
      .ch-el-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 8px 0;
      }
      .ch-el-chip {
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: var(--surface, #fff);
        color: var(--text);
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all .14s ease;
      }
      .ch-el-chip.active {
        background: #059669;
        border-color: #059669;
        color: #fff;
      }
      .ch-el-scroll {
        max-height: 310px;
        overflow-y: auto;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--surface, #fff);
      }
      body.dark .ch-el-scroll { background: rgba(15,23,42,0.75); }
      .ch-el-scroll table { width: 100%; border-collapse: collapse; font-size: 12px; }
      .ch-el-scroll th {
        position: sticky; top: 0; z-index: 2;
        background: var(--bg, #f1f5f9);
        padding: 6px 8px; text-align: left; font-weight: 700;
        border-bottom: 1px solid var(--border);
      }
      body.dark .ch-el-scroll th { background: #1e293b; }
      .ch-el-scroll td {
        padding: 5px 8px; border-bottom: 1px solid var(--border); vertical-align: middle;
      }
      .ch-el-scroll tr.is-ref td {
        background: rgba(14,165,233,0.12);
        font-weight: 700;
      }
      .ch-el-e0 {
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        font-weight: 700;
        white-space: nowrap;
      }
      .ch-el-e0.neg { color: #059669; }
      .ch-el-e0.zero { color: #0284c7; }
      .ch-el-e0.pos { color: #e11d48; }
      body.dark .ch-el-e0.neg { color: #34d399; }
      body.dark .ch-el-e0.zero { color: #38bdf8; }
      body.dark .ch-el-e0.pos { color: #fb7185; }
      .ch-el-calc {
        margin-top: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid rgba(2,132,199,0.28);
        background: rgba(2,132,199,0.06);
        font-size: 12px;
      }
      .ch-el-calc-row {
        display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 6px;
      }
      .ch-el-calc select {
        padding: 4px 8px; border-radius: 8px; border: 1px solid var(--border);
        background: var(--surface, #fff); color: var(--text); font-size: 12px; font-weight: 600;
      }
      .ch-el-result {
        margin-top: 8px; padding: 7px 10px; border-radius: 8px;
        background: var(--surface, #fff); border: 1px solid var(--border); line-height: 1.5;
      }
      body.dark .ch-el-result { background: rgba(15,23,42,0.85); }
      .ch-el-notes {
        margin: 8px 0 0; padding-left: 18px; font-size: 11.8px; line-height: 1.55; color: var(--muted, #475569);
      }
      body.dark .ch-el-notes { color: #cbd5e1; }
    `;
    document.head.appendChild(st);
  }

  function enhanceElectroBox() {
    const modal = document.getElementById('chemModal');
    if (!modal) return;
    const boxes = modal.querySelectorAll('.ch-ref-box');
    if (boxes.length < 3) return;
    const box = boxes[2];
    if (box.dataset.enhancedElectro === '1') return;
    box.dataset.enhancedElectro = '1';
    box.classList.add('ch-electro-wrap');

    injectStyles();

    const titleHtml = box.querySelector('h4')?.innerHTML || 'Dãy điện hóa kim loại &amp; Thế điện cực chuẩn (<i>E</i>°, 25 °C)';

    const optionsHtml = ELECTRO_DATA.map((d, i) =>
      `<option value="${i}">${d.couple} (${fmtV(d.e0)})</option>`
    ).join('');

    box.innerHTML = `
      <h4>${titleHtml}</h4>
      <div class="ch-el-axis">
        <div class="ch-el-axis-row" style="position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="color:#059669">← Tính khử kim loại tăng (E° âm mạnh)</span>
          <span style="position:absolute;left:66.67%;transform:translateX(-50%);color:#0284c7;white-space:nowrap;">Mốc chuẩn: 2H⁺/H₂ = 0,00 V</span>
          <span style="color:#e11d48">Tính oxi hóa ion tăng (E° dương mạnh) →</span>
        </div>
        <div class="ch-el-strip" style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:4px;overflow-x:auto;padding-bottom:2px;font-size:11.5px;white-space:nowrap;">
          ${[
            'Li⁺/Li','K⁺/K','Ba²⁺/Ba','Ca²⁺/Ca','Na⁺/Na','Mg²⁺/Mg',
            'Al³⁺/Al','Zn²⁺/Zn','Fe²⁺/Fe','Ni²⁺/Ni','Sn²⁺/Sn','Pb²⁺/Pb',
            '2H⁺/H₂','Cu²⁺/Cu','Fe³⁺/Fe²⁺','Ag⁺/Ag','Hg²⁺/Hg','Pt²⁺/Pt','Au³⁺/Au'
          ].map(p => p === '2H⁺/H₂'
            ? '<b style="color:#0284c7;padding:1px 6px;border-radius:6px;background:rgba(2,132,199,0.12);border:1px solid rgba(2,132,199,0.35);">2H⁺/H₂</b>'
            : `<span style="opacity:0.88;">${p}</span>`
          ).join('<span style="opacity:0.32;user-select:none;">·</span>')}
        </div>
      </div>

      <div class="ch-el-filters" id="chElFilters">
        <button type="button" class="ch-el-chip active" data-f="all">Tất cả (26 cặp)</button>
        <button type="button" class="ch-el-chip" data-f="water">Tác dụng H₂O</button>
        <button type="button" class="ch-el-chip" data-f="before">Trước H₂ (E° &lt; 0)</button>
        <button type="button" class="ch-el-chip" data-f="after">Sau H₂ (E° &gt; 0)</button>
      </div>

      <div class="ch-el-scroll">
        <table>
          <thead>
            <tr>
              <th>Cặp Oxh / Kh</th>
              <th>Bán phản ứng khử</th>
              <th><i>E</i>° (25 °C)</th>
              <th>Đặc điểm &amp; Phản ứng</th>
            </tr>
          </thead>
          <tbody id="chElBody"></tbody>
        </table>
      </div>

      <div class="ch-el-calc">
        <strong>${window.IconKit ? window.IconKit.svg('bolt', { size: 14 }) + ' ' : ''}Tính nhanh suất điện động chuẩn Pin Galvani (<span class="ch-el-tex"><i>E</i>°<sub>pin</sub> = <i>E</i>°<sub>cathode(+)</sub> − <i>E</i>°<sub>anode(−)</sub></span>)</strong>
        <div class="ch-el-calc-row">
          <label>Cặp 1: <select id="chElSelA">${optionsHtml}</select></label>
          <label>Cặp 2: <select id="chElSelB">${optionsHtml}</select></label>
        </div>
        <div class="ch-el-result" id="chElResult"></div>
      </div>

      <ul class="ch-el-notes">
        <li><b>Quy tắc α (alpha):</b> Chất oxi hóa mạnh hơn + Chất khử mạnh hơn → Chất oxi hóa yếu hơn + Chất khử yếu hơn (vd: Cu + 2Fe³⁺ → Cu²⁺ + 2Fe²⁺).</li>
        <li><b>Điều kiện tự xảy ra:</b> Phản ứng oxi hóa – khử ở điều kiện chuẩn tự xảy ra khi <b><i>E</i>°<sub>pin</sub> &gt; 0</b> (cặp có <i>E</i>° nhỏ hơn là <b>Anode (−)</b> bị oxi hóa; cặp lớn hơn là <b>Cathode (+)</b> bị khử).</li>
        <li><b>Lưu ý thực nghiệm:</b> Al, Fe, Cr bị thụ động hóa trong HNO₃ đặc nguội và H₂SO₄ đặc nguội. Thế điện cực đo ở 25 °C, áp suất khí 1 atm (1 bar), nồng độ ion 1 M.</li>
      </ul>
    `;

    const tbody = box.querySelector('#chElBody');
    const renderRows = (filter) => {
      const list = ELECTRO_DATA.filter(d => {
        if (filter === 'all') return true;
        if (filter === 'water') return d.group === 'water';
        if (filter === 'before') return d.e0 < 0;
        if (filter === 'after') return d.e0 > 0;
        return true;
      });
      tbody.innerHTML = list.map(d => {
        const cls = d.e0 < 0 ? 'neg' : (d.e0 > 0 ? 'pos' : 'zero');
        const trCls = d.e0 === 0 ? 'is-ref' : '';
        return `<tr class="${trCls}">
          <td><b>${d.couple}</b></td>
          <td style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px;">${d.half}</td>
          <td class="ch-el-e0 ${cls}">${fmtV(d.e0)}</td>
          <td>${d.react}</td>
        </tr>`;
      }).join('');
    };

    box.querySelectorAll('.ch-el-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        box.querySelectorAll('.ch-el-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderRows(btn.dataset.f);
      });
    });

    const selA = box.querySelector('#chElSelA');
    const selB = box.querySelector('#chElSelB');
    const resEl = box.querySelector('#chElResult');
    // Default Daniell cell: Zn2+/Zn & Cu2+/Cu
    selA.value = '8';
    selB.value = '18';

    const updateCalc = () => {
      const a = ELECTRO_DATA[Number(selA.value)];
      const b = ELECTRO_DATA[Number(selB.value)];
      if (!a || !b) return;
      if (a.couple === b.couple) {
        resEl.innerHTML = 'Chọn hai cặp oxi hóa – khử <b>khác nhau</b> để lập pin Galvani (<i>E</i>°<sub>pin</sub> = 0,00 V).';
        return;
      }
      const anode = a.e0 < b.e0 ? a : b;
      const cathode = a.e0 < b.e0 ? b : a;
      const emf = +(cathode.e0 - anode.e0).toFixed(2);
      resEl.innerHTML = `
        <b>Anode (−)</b> (bị oxi hóa): ${anode.couple} (${fmtV(anode.e0)}) &nbsp;→&nbsp;
        <b>Cathode (+)</b> (bị khử): ${cathode.couple} (${fmtV(cathode.e0)})<br>
        <b>Suất điện động chuẩn:</b> <span class="ch-el-e0 zero"><i>E</i>°<sub>pin</sub> = ${emf.toFixed(2).replace('.', ',')} V</span> &nbsp;(phản ứng tự xảy ra vì <i>E</i>°<sub>pin</sub> &gt; 0)
      `;
    };

    selA.addEventListener('change', updateCalc);
    selB.addEventListener('change', updateCalc);

    renderRows('all');
    updateCalc();
  }

  // Run whenever #chemModal is injected or opened
  const mo = new MutationObserver(enhanceElectroBox);
  mo.observe(document.body, { childList: true, subtree: true });
  setTimeout(enhanceElectroBox, 200);
})();
