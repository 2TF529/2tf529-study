/* =========================================================
   js/study-materials.js — Học liệu & Lộ trình (Mục lục + Trang bài học)
   - Bố cục giống trang mô phỏng:
     • Bên trái: Sidebar mục lục từng bài (Chương → Bài) + tìm kiếm + nút Về trang chủ
     • Bên phải:
       - Mới vào: Trang mục lục tổng quan của cấp học đang chọn
       - Khi bấm vào 1 bài: Mở thành 1 TRANG BÀI HỌC đầy đủ (tiêu đề, tóm tắt,
         kiến thức cần nhớ, công thức KaTeX, nút mở mô phỏng, Bài trước / Bài tiếp)
   - Không lặp lại 6 thẻ chọn cấp (nút điều hướng đã có ở Trang chủ).
   ========================================================= */
(function initStudyDocs() {
  'use strict';

  const view = document.getElementById('studyMaterialsView');
  if (!view) return;

  const LEVELS = [
    { id: 'KHTN', label: 'Nền tảng KHTN', short: 'KHTN', sub: 'Lớp 6–9 · THCS', theme: 'green', file: 'data/kntt/khtn.json', art: 'assets/grade_khtn.webp', desc: 'Khởi đầu trực quan từ phép đo, lực, năng lượng đến điện từ và ánh sáng.' },
    { id: '10',   label: 'Vật lí 10',     short: 'Lớp 10', sub: 'THPT', theme: 'amber', file: 'data/kntt/grade10.json', art: 'assets/grade_10.webp', desc: 'Chinh phục Cơ học: động học, định luật Newton, năng lượng và động lượng.' },
    { id: '11',   label: 'Vật lí 11',     short: 'Lớp 11', sub: 'THPT', theme: 'purple', file: 'data/kntt/grade11.json', art: 'assets/grade_11.webp', desc: 'Khám phá Dao động, Sóng cơ, Điện trường và Dòng điện không đổi.' },
    { id: '12',   label: 'Vật lí 12',     short: 'Lớp 12', sub: 'THPT', theme: 'sky', file: 'data/kntt/grade12.json', art: 'assets/grade_12.webp', desc: 'Vật lí nhiệt, Khí lí tưởng, Từ trường và Vật lí hạt nhân.' },
    { id: 'CD',   label: 'Chuyên đề',     short: 'Chuyên đề', sub: 'Tự chọn', theme: 'teal', file: 'data/kntt/chuyende.json', art: 'assets/grade_cd.webp', desc: 'Đào sâu thiên văn, điện tử học, vật lí lượng tử và ứng dụng thực tiễn.' },
    { id: 'DH',   label: 'Đại học',       short: 'Đại học', sub: 'Đại cương · Nâng cao', theme: 'rose', file: 'data/kntt/daihoc.json', art: 'assets/grade_dh.webp', desc: 'Vật lí đại cương: cơ lưu chất, nhiệt động lực học, quang học và hiện đại.' }
  ];

  // Icon SVG minh họa theo chủ đề chương / bài học
  const TOPIC_ICONS = {
    intro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    measure: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7 7 21"/><path d="M3 17 17 3l4 4L7 21z"/><path d="m14 6 2 2"/><path d="m11 9 2 2"/><path d="m8 12 2 2"/></svg>',
    motion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c4-8 10-8 18-2"/><circle cx="17" cy="9" r="2.2" fill="currentColor" stroke="none"/><path d="M3 20h18"/></svg>',
    force: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14"/><path d="m13 7 5 5-5 5"/><rect x="2" y="9" width="4" height="6" rx="1"/></svg>',
    energy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    momentum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/><path d="M11 12h2"/></svg>',
    orbit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2.5-6 5.5-6 8 0s5.5 6 8 0c1-2.4 2-3 4-3"/></svg>',
    electric: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h5"/><path d="M15 12h5"/><path d="M9 7v10"/><path d="M15 7v10"/><path d="M12 4v16"/></svg>',
    magnet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v8a6 6 0 0 0 12 0V3"/><path d="M6 7h4"/><path d="M14 7h4"/></svg>',
    thermo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>',
    optics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 21 19 3 19 12 3"/><path d="M2 14h6"/><path d="m16 11 6-2"/><path d="m17 14 5 1"/></svg>',
    lab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6m-5 0v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    sim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/></svg>',
    solid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>'
  };

  function getTopicVisual(text, isSim) {
    const s = stripAccents(text);
    if (s.includes('thuc hanh') || s.includes('thi nghiem') || s.includes('phong')) return { icon: TOPIC_ICONS.lab, tone: 'teal' };
    if (s.includes('sai so') || s.includes('do luong') || s.includes('an toan') || s.includes('mo dau') || s.includes('lam quen')) return { icon: TOPIC_ICONS.measure, tone: 'amber' };
    if (s.includes('khi li tuong')) return { icon: TOPIC_ICONS.thermo, tone: 'sky' };
    if (s.includes('nhiet') || s.includes('noi nang') || s.includes('ap suat')) return { icon: TOPIC_ICONS.thermo, tone: 'rose' };
    if (s.includes('hat nhan') || s.includes('phong xa')) return { icon: TOPIC_ICONS.orbit, tone: 'emerald' };
    if (s.includes('nguyen tu') || s.includes('luong tu') || s.includes('hien dai')) return { icon: TOPIC_ICONS.orbit, tone: 'indigo' };
    if (s.includes('tu truong') || s.includes('cam ung') || s.includes('nam cham') || s.includes('xoay chieu')) return { icon: TOPIC_ICONS.magnet, tone: 'purple' };
    if (s.includes('dien') || s.includes('mach') || s.includes('ohm')) return { icon: TOPIC_ICONS.electric, tone: 'sky' };
    if (s.includes('quang') || s.includes('anh sang') || s.includes('thau kinh') || s.includes('guong') || s.includes('giao thoa')) return { icon: TOPIC_ICONS.optics, tone: 'cyan' };
    if (s.includes('dao dong') || s.includes('song') || s.includes('am thanh')) return { icon: TOPIC_ICONS.wave, tone: 'violet' };
    if (s.includes('nang luong') || s.includes('cong suat') || s.includes('co nang')) return { icon: TOPIC_ICONS.energy, tone: 'amber' };
    if (s.includes('dong luong') || s.includes('va cham')) return { icon: TOPIC_ICONS.momentum, tone: 'orange' };
    if (s.includes('chuyen dong tron') || s.includes('huong tam') || s.includes('thien van') || s.includes('vu tru')) return { icon: TOPIC_ICONS.orbit, tone: 'indigo' };
    if (s.includes('dong hoc') || s.includes('toc do') || s.includes('van toc') || s.includes('gia toc') || s.includes('roi tu do') || s.includes('nem') || s.includes('dich chuyen')) return { icon: TOPIC_ICONS.motion, tone: 'sky' };
    if (s.includes('luc') || s.includes('newton') || s.includes('ma sat') || s.includes('trong luc') || s.includes('momen') || s.includes('can bang')) return { icon: TOPIC_ICONS.force, tone: 'emerald' };
    if (s.includes('bien dang') || s.includes('chat ran') || s.includes('chat long') || s.includes('luu chat') || s.includes('bernoulli')) return { icon: TOPIC_ICONS.solid, tone: 'teal' };
    if (isSim) return { icon: TOPIC_ICONS.sim, tone: 'sky' };
    return { icon: TOPIC_ICONS.book, tone: 'slate' };
  }

  const HERO_ORBIT_SVG = `
    <svg class="rd-hero-orbits" viewBox="0 0 960 280" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
      <!-- Quỹ đạo lớn bên phải -->
      <circle cx="775" cy="140" r="118" stroke="currentColor" stroke-width="1.3" stroke-dasharray="6 7" opacity="0.2"/>
      <circle cx="775" cy="140" r="84" stroke="currentColor" stroke-width="1.1" opacity="0.14"/>
      <ellipse cx="775" cy="140" rx="168" ry="52" transform="rotate(-18 775 140)" stroke="currentColor" stroke-width="1.6" opacity="0.2"/>
      <ellipse cx="775" cy="140" rx="146" ry="44" transform="rotate(24 775 140)" stroke="currentColor" stroke-width="1.3" opacity="0.17"/>
      <!-- Hành tinh chìm kiểu favicon Physics Space -->
      <g transform="translate(510, 42) scale(1.15) rotate(-24 32 32)" opacity="0.16">
        <path d="M8 32 A24 8.5 0 0 1 56 32" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="32" cy="32" r="13.5" fill="currentColor" fill-opacity="0.35"/>
        <path d="M56 32 A24 8.5 0 0 1 8 32" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
      </g>
      <!-- Sóng sin vật lý chạy ngang mềm mại -->
      <path d="M360 226 C420 176, 480 276, 540 226 S660 176, 720 226 S840 276, 920 226" stroke="currentColor" stroke-width="1.8" opacity="0.14" stroke-linecap="round"/>
      <path d="M400 242 C460 202, 520 272, 580 242 S700 202, 760 242" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.12" stroke-linecap="round"/>
      <!-- Điểm nhấn quỹ đạo nhẹ -->
      <circle cx="622" cy="96" r="1.8" fill="currentColor" opacity="0.22"/>
      <circle cx="905" cy="188" r="1.6" fill="currentColor" opacity="0.18"/>
      <circle cx="690" cy="212" r="1.4" fill="currentColor" opacity="0.18"/>
      <circle cx="478" cy="118" r="1.3" fill="currentColor" opacity="0.16"/>
      <!-- Vectơ & khung công thức chìm -->
      <g opacity="0.14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
        <path d="M412 152 h44 m-8 -5 l8 5 -8 5"/>
        <path d="M412 152 v-34 m-5 8 l5 -8 5 8"/>
      </g>
      <!-- Nhãn công thức nhẹ nhàng -->
      <text x="564" y="150" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" font-weight="700" fill="currentColor" opacity="0.13">E = mc²</text>
      <text x="456" y="76" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11.5" font-weight="700" fill="currentColor" opacity="0.11">pV = nRT</text>
      <text x="845" y="246" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700" fill="currentColor" opacity="0.12">λ = v / f</text>
    </svg>
  `;

  // Các bài đã hoàn tất nâng cấp 2.5D + lý thuyết chi tiết theo ROADMAP_THPT_KNTT.md
  const COMPLETED_IDS = new Set([
    '12-01', '12-02', '12-03', '12-04', '12-05', '12-06'
  ]);

  const LEVEL_CHAPTER_TONES = {
    KHTN: ['p-mint', 'p-emerald', 'p-teal', 'p-sage', 'p-seafoam', 'p-aqua', 'p-jade', 'p-cyan'],
    '10': ['p-amber', 'p-peach', 'p-apricot', 'p-honey', 'p-coral', 'p-sand', 'p-butter'],
    '11': ['p-lavender', 'p-lilac', 'p-orchid', 'p-periwinkle'],
    '12': ['p-sky', 'p-aqua', 'p-periwinkle', 'p-ice'],
    CD:   ['p-teal', 'p-aqua', 'p-seafoam', 'p-mint', 'p-cyan', 'p-jade', 'p-ice', 'p-sky', 'p-sage'],
    DH:   ['p-rose', 'p-blush', 'p-coral', 'p-mauve', 'p-peach', 'p-lilac']
  };
  const CHAPTER_TONES = ['p-sky', 'p-aqua', 'p-mint', 'p-lavender', 'p-peach', 'p-rose'];
  function getChapterTone(levelId, chIdx) {
    const palette = LEVEL_CHAPTER_TONES[levelId] || CHAPTER_TONES;
    const i = chIdx >= 0 ? chIdx : 0;
    return palette[i % palette.length];
  }

  const TIER_META = {
    core:   { label: 'Cốt lõi',   cls: 'is-core' },
    visual: { label: 'Trực quan', cls: 'is-visual' },
    theory: { label: 'Lý thuyết', cls: 'is-theory' }
  };

  let curricula = Object.create(null);
  let theoryCache = Object.create(null);
  let loadPromise = null;

  let activeLevel = '12';
  let activeLessonId = null; // null = hiện trang Mục lục, string = hiện trang chi tiết bài học
  let sidebarQuery = '';
  let mobileTocOpen = false;
  let shellBuilt = false;

  // Refs inside our generated docs shell
  let elTocList = null;
  let elTocSearch = null;
  let elTocLevel = null;
  let elTocTitle = null;
  let elTocSub = null;
  let elTocProg = null;
  let elMainScroll = null;
  let elMainBody = null;
  let elShell = null;

  function normalizeLevelId(raw) {
    if (!raw) return null;
    const s = String(raw).trim().toUpperCase();
    if (s === 'KHTN' || s.startsWith('KHTN')) return 'KHTN';
    if (s === '10' || s === 'LỚP 10' || s === 'V10' || s === 'LOP 10') return '10';
    if (s === '11' || s === 'LỚP 11' || s === 'V11' || s === 'LOP 11') return '11';
    if (s === '12' || s === 'LỚP 12' || s === 'V12' || s === 'LOP 12') return '12';
    if (s === 'CD' || s === 'CHUYÊN ĐỀ' || s === 'CHUYEN DE') return 'CD';
    if (s === 'DH' || s === 'ĐẠI HỌC' || s === 'DAI HOC') return 'DH';
    return null;
  }

  function getLevelMeta(id) {
    return LEVELS.find((l) => l.id === id) || LEVELS[3];
  }

  function stripAccents(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderTex(tex, displayMode) {
    if (!tex) return '';
    try {
      if (window.katex && typeof window.katex.renderToString === 'function') {
        return window.katex.renderToString(tex, { throwOnError: false, displayMode: !!displayMode });
      }
      if (typeof window.renderOfflineTex === 'function') {
        return window.renderOfflineTex(tex);
      }
    } catch (_) {}
    return '<span class="rd-tex-fallback">' + escHtml(tex) + '</span>';
  }

  function renderInlineMath(text) {
    if (!text) return '';
    return String(text).split(/(\$[^$]+\$)/g).map((p) => {
      if (p.length >= 2 && p[0] === '$' && p[p.length - 1] === '$') {
        return renderTex(p.slice(1, -1), false);
      }
      return escHtml(p);
    }).join('');
  }

  function getSimLabel(simId) {
    if (!simId) return '';
    if (typeof window.__getSimTitleById__ === 'function') {
      const t = window.__getSimTitleById__(simId);
      if (t) return t;
    }
    return simId;
  }

  function isLessonDone(lesson) {
    return COMPLETED_IDS.has(lesson.id) || lesson.status === 'ready';
  }

  function loadAllData() {
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all(
      LEVELS.map((lv) =>
        fetch(lv.file + '?v=20261225rd', { cache: 'default' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
          .then((data) => ({ id: lv.id, data }))
      )
    ).then((rows) => {
      rows.forEach(({ id, data }) => {
        if (data && Array.isArray(data.chapters)) curricula[id] = data;
      });
      return curricula;
    });
    return loadPromise;
  }

  function fetchTheory(lesson) {
    if (!lesson || !lesson.theoryFile) return Promise.resolve(null);
    const key = lesson.theoryFile;
    if (Object.prototype.hasOwnProperty.call(theoryCache, key)) {
      return Promise.resolve(theoryCache[key]);
    }
    return fetch(key + '?v=20261225rd', { cache: 'default' })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((data) => {
        theoryCache[key] = data;
        return data;
      });
  }

  function getFlatLessons(levelId) {
    const data = curricula[levelId];
    if (!data || !Array.isArray(data.chapters)) return [];
    const list = [];
    data.chapters.forEach((ch) => {
      (ch.lessons || []).forEach((lesson) => {
        list.push({ chapter: ch, lesson });
      });
    });
    return list;
  }

  function buildShell() {
    if (shellBuilt) return;
    shellBuilt = true;
    view.setAttribute('aria-label', 'Học liệu và Mục lục bài học');

    view.innerHTML = `
      <div class="rd-shell" id="rdShell">
        <aside class="rd-sidebar" id="rdSidebar" aria-label="Mục lục bài học">
          <div class="rd-sb-top">
            <button type="button" class="rd-sb-close" id="rdSbCloseBtn" aria-label="Đóng mục lục">×</button>
          </div>

          <div class="rd-sb-head">
            <div class="rd-sb-brand">
              <div class="rd-sb-art-wrap" aria-hidden="true">
                <canvas id="rdTocArt" data-grade-art="12" data-art-w="46" data-art-h="38" style="width:100%;height:100%;display:block"></canvas>
              </div>
              <div class="rd-sb-brand-txt">
                <div class="rd-sb-title-row">
                  <strong id="rdTocTitle">Vật lí 12</strong>
                  <div class="rd-level-dd" id="rdLevelDd">
                    <button type="button" class="rd-level-trigger" id="rdTocLevel" aria-haspopup="listbox" aria-expanded="false" aria-label="Đổi cấp học">
                      <span class="rd-lv-ico" id="rdLevelBtnIco" aria-hidden="true"></span>
                      <span class="rd-lv-lbl" id="rdLevelBtnLbl">Lớp 12</span>
                      <svg class="rd-lv-chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                    <div class="rd-level-menu" id="rdLevelMenu" role="listbox" aria-label="Chọn cấp học">
                      ${LEVELS.map((l) => {
                        const icoMap = {
                          KHTN: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6m-5 0v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>',
                          '10': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c4-8 10-8 18-2"/><circle cx="17" cy="9" r="2.2" fill="currentColor" stroke="none"/><path d="M3 20h18"/></svg>',
                          '11': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2.5-6 5.5-6 8 0s5.5 6 8 0c1-2.4 2-3 4-3"/></svg>',
                          '12': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/></svg>',
                          CD: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
                          DH: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 2 3 3.5 6 3.5s6-1.5 6-3.5v-5"/></svg>'
                        };
                        const toneMap = { KHTN: 'emerald', '10': 'amber', '11': 'purple', '12': 'sky', CD: 'teal', DH: 'rose' };
                        return `
                          <button type="button" class="rd-level-opt rd-tone-${toneMap[l.id] || 'sky'}" data-rd-lv="${l.id}" role="option">
                            <span class="rd-lv-opt-ico" aria-hidden="true">${icoMap[l.id] || icoMap['12']}</span>
                            <span class="rd-lv-opt-txt">
                              <strong>${escHtml(l.short)}</strong>
                              <small>${escHtml(l.sub)}</small>
                            </span>
                            <svg class="rd-lv-opt-chk" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                </div>
                <div class="rd-sb-sub" id="rdTocSub">GDPT 2018 · KNTT</div>
              </div>
            </div>
            <div class="rd-sb-prog" id="rdTocProg"></div>
          </div>

          <div class="rd-sb-search-wrap">
            <input type="search" class="rd-sb-search" id="rdTocSearch" placeholder="Tìm nhanh bài học..." autocomplete="off">
          </div>

          <button type="button" class="rd-toc-home-item active" id="rdShowIndexBtn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            <span>Mục lục toàn bộ bài</span>
          </button>

          <nav class="rd-toc-list" id="rdTocList" aria-label="Danh sách chương và bài"></nav>
          <div class="rd-sb-watermark" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g transform="rotate(-24 32 32)">
                <path d="M8 32 A24 8.5 0 0 1 56 32" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-opacity="0.48"/>
                <circle cx="32" cy="32" r="14.5" fill="currentColor" fill-opacity="0.22"/>
                <path d="M18.2 27.5 Q32 31.5 45.8 27.5" stroke="currentColor" stroke-width="2.4" stroke-opacity="0.34" stroke-linecap="round"/>
                <path d="M18.8 36.2 Q32 39.8 45.2 36.2" stroke="currentColor" stroke-width="2" stroke-opacity="0.28" stroke-linecap="round"/>
                <path d="M56 32 A24 8.5 0 0 1 8 32" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/>
              </g>
              <circle cx="50" cy="15" r="3" fill="currentColor"/>
              <circle cx="14" cy="18" r="1.8" fill="currentColor" fill-opacity="0.8"/>
            </svg>
            <span>PhysicsSpace</span>
          </div>
        </aside>

        <div class="rd-sb-backdrop" id="rdSbBackdrop"></div>

        <section class="rd-main">
          <canvas class="rd-nebula-canvas" id="rdNebulaCanvas" aria-hidden="true"></canvas>
          <div class="rd-main-watermark" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g transform="rotate(-24 32 32)">
                <path d="M8 32 A24 8.5 0 0 1 56 32" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-opacity="0.48"/>
                <circle cx="32" cy="32" r="14.5" fill="currentColor" fill-opacity="0.22"/>
                <path d="M18.2 27.5 Q32 31.5 45.8 27.5" stroke="currentColor" stroke-width="2.2" stroke-opacity="0.34" stroke-linecap="round"/>
                <path d="M18.8 36.2 Q32 39.8 45.2 36.2" stroke="currentColor" stroke-width="2" stroke-opacity="0.28" stroke-linecap="round"/>
                <path d="M56 32 A24 8.5 0 0 1 8 32" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/>
              </g>
              <circle cx="50" cy="15" r="3" fill="currentColor"/>
              <circle cx="14" cy="18" r="1.8" fill="currentColor" fill-opacity="0.8"/>
            </svg>
          </div>
          <div class="rd-top-actions">
            <button type="button" class="rd-home-btn rd-sb-toggle-btn" id="rdSbToggleBtn" title="Thu gọn / mở mục lục" aria-expanded="true">
              <svg class="rd-sb-tgl-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/></svg>
              <span id="rdSbToggleLbl">Thu gọn mục lục</span>
            </button>
            <button type="button" class="rd-home-btn" id="rdHomeBtn" title="Quay về Trang chủ">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
              Trang chủ
            </button>
          </div>
          <div class="rd-mobile-bar">
            <button type="button" class="rd-mob-toc-btn" id="rdMobTocBtn">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              Mục lục bài học
            </button>
            <button type="button" class="rd-mob-home-btn" id="rdMobHomeBtn">Trang chủ</button>
          </div>
          <div class="rd-main-scroll" id="rdMainScroll">
            <div class="rd-main-body" id="rdMainBody"></div>
          </div>
        </section>
      </div>
    `;

    elShell      = document.getElementById('rdShell');
    elTocList    = document.getElementById('rdTocList');
    elTocSearch  = document.getElementById('rdTocSearch');
    elTocLevel   = document.getElementById('rdTocLevel');
    elTocTitle   = document.getElementById('rdTocTitle');
    elTocSub     = document.getElementById('rdTocSub');
    elTocProg    = document.getElementById('rdTocProg');
    elMainScroll = document.getElementById('rdMainScroll');
    elMainBody   = document.getElementById('rdMainBody');

    const elNebula = document.getElementById('rdNebulaCanvas');
    if (elNebula && window.PhysicsSpaceNebulaBg && typeof window.PhysicsSpaceNebulaBg.mount === 'function') {
      window.PhysicsSpaceNebulaBg.mount(elNebula);
    }

    const elSbToggle = document.getElementById('rdSbToggleBtn');
    const elSbToggleLbl = document.getElementById('rdSbToggleLbl');
    const SB_COLLAPSED_KEY = 'ps_study_sb_collapsed';
    const applySbCollapsed = (collapsed) => {
      if (!elShell) return;
      elShell.classList.toggle('is-sb-collapsed', !!collapsed);
      if (elSbToggle) elSbToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      if (elSbToggleLbl) elSbToggleLbl.textContent = collapsed ? 'Mở mục lục' : 'Thu gọn mục lục';
    };
    try {
      applySbCollapsed(localStorage.getItem(SB_COLLAPSED_KEY) === '1');
    } catch (_) {}
    elSbToggle?.addEventListener('click', () => {
      const next = !elShell?.classList.contains('is-sb-collapsed');
      applySbCollapsed(next);
      try { localStorage.setItem(SB_COLLAPSED_KEY, next ? '1' : '0'); } catch (_) {}
    });

    const elLevelDd = document.getElementById('rdLevelDd');
    const elLevelMenu = document.getElementById('rdLevelMenu');
    const setLevelDdOpen = (open) => {
      if (!elLevelDd || !elTocLevel) return;
      elLevelDd.classList.toggle('is-open', !!open);
      elTocLevel.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    elTocLevel?.addEventListener('click', (e) => {
      e.stopPropagation();
      setLevelDdOpen(!elLevelDd?.classList.contains('is-open'));
    });
    elLevelMenu?.querySelectorAll('[data-rd-lv]').forEach((opt) => {
      opt.addEventListener('click', () => {
        const nextLv = opt.dataset.rdLv || '12';
        setLevelDdOpen(false);
        if (nextLv === activeLevel) return;
        activeLevel = nextLv;
        activeLessonId = null;
        sidebarQuery = '';
        if (elTocSearch) elTocSearch.value = '';
        renderSidebar();
        renderIndexPage();
        if (elMainScroll) elMainScroll.scrollTop = 0;
      });
    });
    document.addEventListener('click', (e) => {
      if (elLevelDd && !elLevelDd.contains(e.target)) setLevelDdOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setLevelDdOpen(false);
    });

    document.getElementById('rdHomeBtn')?.addEventListener('click', closeStudyMaterials);
    document.getElementById('rdMobHomeBtn')?.addEventListener('click', closeStudyMaterials);
    document.getElementById('rdSbCloseBtn')?.addEventListener('click', () => setMobileToc(false));
    document.getElementById('rdSbBackdrop')?.addEventListener('click', () => setMobileToc(false));
    document.getElementById('rdMobTocBtn')?.addEventListener('click', () => setMobileToc(!mobileTocOpen));

    document.getElementById('rdShowIndexBtn')?.addEventListener('click', () => {
      activeLessonId = null;
      setMobileToc(false);
      renderSidebar();
      renderIndexPage();
      if (elMainScroll) elMainScroll.scrollTop = 0;
    });

    elTocSearch?.addEventListener('input', (e) => {
      sidebarQuery = (e.target.value || '').trim();
      renderSidebar();
    });
  }

  function setMobileToc(open) {
    mobileTocOpen = !!open;
    if (elShell) elShell.classList.toggle('is-mob-toc-open', mobileTocOpen);
  }

  function renderSidebar() {
    if (!elTocList) return;
    const data = curricula[activeLevel];
    const lvMeta = getLevelMeta(activeLevel);

    if (elShell) elShell.dataset.theme = lvMeta.theme;
    if (elTocTitle) elTocTitle.textContent = lvMeta.label;
    if (elTocSub) elTocSub.textContent = lvMeta.sub;
    const btnLbl = document.getElementById('rdLevelBtnLbl');
    const btnIco = document.getElementById('rdLevelBtnIco');
    if (btnLbl) btnLbl.textContent = lvMeta.short;
    const activeOpt = document.querySelector(`#rdLevelMenu [data-rd-lv="${activeLevel}"]`);
    if (btnIco && activeOpt) {
      btnIco.innerHTML = activeOpt.querySelector('.rd-lv-opt-ico')?.innerHTML || '';
      const clsMatch = (activeOpt.className || '').match(/rd-tone-\w+/);
      btnIco.className = 'rd-lv-ico' + (clsMatch ? ' ' + clsMatch[0] : '');
    }
    document.querySelectorAll('#rdLevelMenu [data-rd-lv]').forEach((opt) => {
      const sel = opt.dataset.rdLv === activeLevel;
      opt.classList.toggle('is-active', sel);
      opt.setAttribute('aria-selected', sel ? 'true' : 'false');
    });
    const tocArt = document.getElementById('rdTocArt');
    if (tocArt) {
      tocArt.dataset.gradeArt = lvMeta.id;
      if (window.PhysicsSpaceGradeArt && typeof window.PhysicsSpaceGradeArt.draw === 'function') {
        window.PhysicsSpaceGradeArt.draw(tocArt, lvMeta.id, 46, 38, document.body.classList.contains('dark'));
      }
    }

    const indexBtn = document.getElementById('rdShowIndexBtn');
    if (indexBtn) indexBtn.classList.toggle('active', !activeLessonId);

    if (!data || !Array.isArray(data.chapters)) {
      elTocList.innerHTML = '<div class="rd-sb-empty">Đang tải mục lục...</div>';
      return;
    }

    const flat = getFlatLessons(activeLevel);
    const done = flat.filter((x) => isLessonDone(x.lesson)).length;
    const pct = flat.length ? Math.round((done / flat.length) * 100) : 0;
    if (elTocProg) {
      elTocProg.innerHTML = `
        <div class="rd-sb-prog-txt"><span></span><strong>${done}/${flat.length} bài (${pct}%)</strong></div>
        <div class="rd-sb-prog-bar"><span style="width:${pct}%"></span></div>
      `;
    }

    const qNorm = stripAccents(sidebarQuery);
    let html = '';

    data.chapters.forEach((ch, chIdx) => {
      const lessons = (ch.lessons || []).filter((l) => {
        if (!qNorm) return true;
        return stripAccents(`${ch.title} bài ${l.number} ${l.title}`).includes(qNorm);
      });
      if (!lessons.length) return;

      const chVis = getTopicVisual(ch.title, false);
      const chTone = chVis.tone;
      html += `
        <div class="rd-sb-group rd-tone-${chTone}">
          <div class="rd-sb-ch-title rd-tone-${chTone}">
            <span class="rd-sb-ch-ico" aria-hidden="true">${chVis.icon}</span>
            <span>${escHtml(ch.title)}</span>
          </div>
          <div class="rd-sb-items">
            ${lessons.map((l) => {
              const isAct = activeLessonId === l.id;
              const isDone = isLessonDone(l);
              const bespoke = window.PhysicsSpaceLessonVisuals && window.PhysicsSpaceLessonVisuals.get(l.id);
              const lVis = bespoke || getTopicVisual(l.title, !!l.simId);
              return `
                <button type="button" class="rd-sb-item${isAct ? ' active' : ''}" data-rd-lesson="${escHtml(l.id)}">
                  <span class="rd-sb-ico rd-tone-${chTone}" aria-hidden="true">${lVis.icon}</span>
                  <span class="rd-sb-txt">
                    <span class="rd-sb-num">${escHtml(l.number)}</span>
                    <span class="rd-sb-lbl">${escHtml(l.title)}</span>
                  </span>
                  ${!isDone ? '<span class="rd-sb-dot is-planned" title="Đang cập nhật"></span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });

    elTocList.innerHTML = html || '<div class="rd-sb-empty">Không tìm thấy bài phù hợp.</div>';

    elTocList.querySelectorAll('[data-rd-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectLesson(btn.dataset.rdLesson);
      });
    });
  }

  function renderIndexPage() {
    if (!elMainBody) return;
    const data = curricula[activeLevel];
    const lvMeta = getLevelMeta(activeLevel);

    if (!data || !Array.isArray(data.chapters)) {
      elMainBody.innerHTML = '<div class="rd-loading">Đang tải mục lục bài học...</div>';
      return;
    }

    const flat = getFlatLessons(activeLevel);
    const done = flat.filter((x) => isLessonDone(x.lesson)).length;
    const pct = flat.length ? Math.round((done / flat.length) * 100) : 0;

    const chaptersHtml = data.chapters.map((ch, chIdx) => {
      const chLessons = ch.lessons || [];
      const chDone = chLessons.filter(isLessonDone).length;
      const chPct = chLessons.length ? Math.round((chDone / chLessons.length) * 100) : 0;
      const chVis = getTopicVisual(ch.title, false);
      const chTone = chVis.tone;
      const itemsHtml = chLessons.map((l) => {
        const isDone = isLessonDone(l);
        const bespoke = window.PhysicsSpaceLessonVisuals && window.PhysicsSpaceLessonVisuals.get(l.id);
        const lVis = bespoke || getTopicVisual(l.title, !!l.simId);
        const richBg = window.PhysicsSpaceLessonHeaderArt && window.PhysicsSpaceLessonHeaderArt.get(l.id);
        const lArt = richBg || ((bespoke && bespoke.art) ? bespoke.art : lVis.icon);
        return `
          <button type="button" class="rd-idx-card rd-tone-${chTone}${isDone ? ' is-done' : ''}" data-rd-lesson="${escHtml(l.id)}">
            <span class="rd-card-watermark${richBg ? ' has-rich-bg' : ''}" aria-hidden="true">${lArt}</span>
            <div class="rd-idx-top">
              <span class="rd-card-ico rd-tone-${chTone}" aria-hidden="true">${lVis.icon}</span>
              <span class="rd-bai-pill">Bài ${escHtml(l.number)}</span>
              ${!isDone ? '<span class="rd-dot-inline is-planned" title="Đang cập nhật"></span>' : ''}
            </div>
            <div class="rd-idx-title">${escHtml(l.title)}</div>
            <div class="rd-idx-foot">
              <span class="rd-idx-arr">Mở bài →</span>
            </div>
          </button>
        `;
      }).join('');

      return `
        <section class="rd-idx-chapter rd-tone-${chTone}" id="rd-ch-${escHtml(ch.id)}">
          <div class="rd-idx-ch-head">
            <div class="rd-ch-head-left">
              <span class="rd-ch-ico rd-tone-${chTone}" aria-hidden="true">${chVis.icon}</span>
              <div>
                <h3>${escHtml(ch.title)}</h3>
                <small>${chLessons.length} bài học</small>
              </div>
            </div>
            <div class="rd-ch-prog">
              <div class="rd-ch-prog-bar"><span style="width:${chPct}%"></span></div>
              <span>${chDone}/${chLessons.length}</span>
            </div>
          </div>
          <div class="rd-idx-grid">${itemsHtml}</div>
        </section>
      `;
    }).join('');

    const heroChNav = data.chapters.slice(0, 8).map((ch, chIdx) => {
      const chVis = getTopicVisual(ch.title, false);
      const chTone = chVis.tone;
      const shortName = String(ch.title || '')
        .replace(/^Chương\s+[IVXLC\d]+\.\s*/i, '')
        .replace(/^KHTN\s*\d+\s*·\s*Chương\s+[IVXLC\d]+\.\s*/i, '')
        .replace(/^Lớp\s*\d+\s*·\s*Chuyên đề\s+\d+\.\s*/i, '');
      return `<button type="button" class="rd-hero-ch-btn rd-tone-${chTone}" data-jump-ch="rd-ch-${escHtml(ch.id)}">${chVis.icon}<span>${escHtml(shortName || ch.title)}</span></button>`;
    }).join('');

    const words = String(lvMeta.label || '').trim().split(/\s+/);
    const tailWord = words.length > 1 ? words.pop() : '';
    const leadText = words.join(' ');
    const leadEstW = leadText.length * 40;
    const tailEstW = tailWord.length * 48;
    const badgeX = tailWord ? Math.max(leadEstW - 10, 128) : 0;
    const svgW = Math.max(badgeX + tailEstW + 58, 360);
    const cx = badgeX + tailEstW * 0.5 + 10;

    let motifSvg = '';
    if (lvMeta.id === '12') {
      // Vật lí 12: Dải 4 màu chương (Nhiệt · Khí · Từ trường · Hạt nhân) + vòng nguyên tử nhỏ sau số 12
      motifSvg = `
        <defs>
          <linearGradient id="rdWm12Strip" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f43f5e"/>
            <stop offset="33%" stop-color="#0ea5e9"/>
            <stop offset="66%" stop-color="#8b5cf6"/>
            <stop offset="100%" stop-color="#10b981"/>
          </linearGradient>
          <linearGradient id="rdWm12Pill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0284c7" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.06"/>
          </linearGradient>
        </defs>
        <g transform="translate(${cx}, 56)">
          <ellipse rx="52" ry="18" transform="rotate(-22)" stroke="#0ea5e9" stroke-width="1.8" stroke-opacity="0.34"/>
          <ellipse rx="46" ry="15" transform="rotate(28)" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="5 5" stroke-opacity="0.3"/>
          <circle cx="44" cy="-14" r="3.6" fill="#38bdf8"/>
          <circle cx="-38" cy="18" r="2.8" fill="#8b5cf6" opacity="0.85"/>
          <circle cx="34" cy="22" r="2.6" fill="#10b981" opacity="0.85"/>
        </g>
        <rect x="2" y="102" width="${Math.min(badgeX + tailEstW + 18, svgW - 18)}" height="5" rx="2.5" fill="url(#rdWm12Strip)" opacity="0.85"/>
      `;
    } else if (lvMeta.id === '11') {
      // Vật lí 11: Sóng sin dao động tím chạy dưới chữ
      motifSvg = `
        <path d="M4 102 Q ${svgW * 0.16} 84, ${svgW * 0.32} 102 T ${svgW * 0.64} 102 T ${svgW - 16} 100" stroke="#7c3aed" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
        <circle cx="${svgW * 0.32}" cy="102" r="4" fill="#a78bfa"/>
        <circle cx="${cx}" cy="24" r="3.2" fill="#8b5cf6" opacity="0.75"/>
      `;
    } else if (lvMeta.id === '10') {
      // Vật lí 10: Quỹ đạo ném xiên parabol + mũi tên vectơ vận tốc
      motifSvg = `
        <path d="M8 106 Q ${svgW * 0.45} 62, ${svgW - 24} 96" stroke="#d97706" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round" opacity="0.75"/>
        <circle cx="${svgW - 24}" cy="96" r="4.8" fill="#f59e0b"/>
        <path d="M${svgW - 44} 91 l14 4 -10 8" stroke="#d97706" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>
      `;
    } else if (lvMeta.id === 'KHTN') {
      // KHTN: Thước đo chia vạch + bọt khí thực hành xanh lá
      motifSvg = `
        <line x1="2" y1="104" x2="${svgW - 24}" y2="104" stroke="#059669" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
        <path d="M18 104v-8M48 104v-5M78 104v-8M108 104v-5M138 104v-8M168 104v-5M198 104v-8M228 104v-5M258 104v-8" stroke="#10b981" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
        <circle cx="${svgW - 18}" cy="26" r="4.5" fill="#10b981" opacity="0.45"/>
        <circle cx="${svgW - 34}" cy="18" r="2.6" fill="#34d399" opacity="0.7"/>
      `;
    } else if (lvMeta.id === 'CD') {
      // Chuyên đề: Chùm tia phổ quang học teal
      motifSvg = `
        <line x1="2" y1="104" x2="${svgW - 26}" y2="104" stroke="#0d9488" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
        <path d="M${cx + 26} 34 L${svgW - 12} 14 M${cx + 30} 44 L${svgW - 8} 36 M${cx + 28} 54 L${svgW - 14} 60" stroke="#14b8a6" stroke-width="2.2" stroke-linecap="round" opacity="0.58"/>
      `;
    } else {
      // Đại học: Đường cong hàm số giải tích rose
      motifSvg = `
        <path d="M4 106 C ${svgW * 0.25} 106, ${svgW * 0.35} 88, ${svgW * 0.6} 98 C ${svgW * 0.78} 105, ${svgW * 0.86} 88, ${svgW - 14} 82" stroke="#e11d48" stroke-width="3" stroke-linecap="round" opacity="0.76"/>
        <circle cx="${svgW - 14}" cy="82" r="4" fill="#fb7185"/>
      `;
    }

    const wordmarkSvg = `
      <svg class="rd-hero-wm-svg" viewBox="0 0 ${svgW} 118" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="rdWmAccentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="var(--rd-accent, #0284c7)"/>
            <stop offset="100%" stop-color="color-mix(in srgb, var(--rd-accent, #0284c7) 64%, #38bdf8)"/>
          </linearGradient>
        </defs>
        ${motifSvg}
        <text x="2" y="84" class="rd-wm-lead" font-family="'Be Vietnam Pro', system-ui, -apple-system, sans-serif" font-size="68" font-weight="800" letter-spacing="-2">${escHtml(leadText)}${tailWord ? ` <tspan fill="url(#rdWmAccentGrad)" font-style="italic" font-weight="900" letter-spacing="-1.5">${escHtml(tailWord)}</tspan>` : ''}</text>
      </svg>
    `;

    elMainBody.innerHTML = `
      <div class="rd-cover-frame rd-theme-${lvMeta.theme}">
        <header class="rd-idx-hero rd-theme-${lvMeta.theme}">
          ${HERO_ORBIT_SVG}
          <div class="rd-hero-content">
            <span class="rd-hero-badge">Mục lục học liệu · ${escHtml(lvMeta.sub)}</span>
            <h1 class="rd-hero-wordmark" aria-label="${escHtml(lvMeta.label)}">${wordmarkSvg}</h1>
            <p>${escHtml(lvMeta.desc || '')}</p>
            <div class="rd-hero-prog-wrap">
              <div class="rd-hero-prog-head">
                <span class="rd-hero-prog-count">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                  ${data.chapters.length} chương · ${flat.length} bài
                </span>
                <span class="rd-hero-prog-stat"><strong>${done}/${flat.length}</strong> · <em>${pct}%</em></span>
              </div>
              <div class="rd-hero-prog-bar"><span style="width:${pct}%"></span></div>
            </div>
            <div class="rd-hero-ch-nav">${heroChNav}</div>
          </div>
          <div class="rd-hero-visual" aria-hidden="true">
            <div class="rd-hero-glow"></div>
            <canvas class="rd-hero-art-img" data-grade-art="${escHtml(lvMeta.id)}" data-art-w="256" data-art-h="216"></canvas>
          </div>
        </header>
        <div class="rd-idx-chapters">${chaptersHtml}</div>
      </div>
    `;

    if (window.PhysicsSpaceGradeArt && typeof window.PhysicsSpaceGradeArt.renderAll === 'function') {
      window.PhysicsSpaceGradeArt.renderAll();
    }

    elMainBody.querySelectorAll('[data-jump-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.jumpCh);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    elMainBody.querySelectorAll('[data-rd-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => selectLesson(btn.dataset.rdLesson));
    });
  }

  function renderLessonPage(lessonId, theoryData) {
    if (!elMainBody) return;
    const flat = getFlatLessons(activeLevel);
    const idx = flat.findIndex((x) => x.lesson.id === lessonId);
    if (idx === -1) {
      activeLessonId = null;
      renderIndexPage();
      return;
    }

    const { chapter, lesson } = flat[idx];
    const prev = idx > 0 ? flat[idx - 1].lesson : null;
    const next = idx < flat.length - 1 ? flat[idx + 1].lesson : null;
    const lvMeta = getLevelMeta(activeLevel);
    const tm = TIER_META[lesson.tier || 'theory'] || TIER_META.theory;
    const isDone = isLessonDone(lesson);

    const summary = (theoryData && theoryData.summary) || lesson.summary || '';
    const keyPoints = (theoryData && Array.isArray(theoryData.keyPoints)) ? theoryData.keyPoints : [];
    const formulas = Array.isArray(lesson.formulas) ? lesson.formulas : [];
    const related = (Array.isArray(lesson.relatedSimIds) ? lesson.relatedSimIds : [])
      .filter((rid) => rid && rid !== lesson.simId);

    const chVis = getTopicVisual(chapter.title, false);
    const chTone = chVis.tone;
    const lessonVisual = (window.PhysicsSpaceLessonVisuals && window.PhysicsSpaceLessonVisuals.get(lesson.id)) || getTopicVisual(lesson.title, !!lesson.simId);
    const headerArt = (window.PhysicsSpaceLessonHeaderArt && window.PhysicsSpaceLessonHeaderArt.get(lesson.id)) || null;

    elMainBody.innerHTML = `
      <nav class="rd-breadcrumb" aria-label="Đường dẫn bài học">
        <button type="button" class="rd-bc-link" id="rdBackToIdx">← Mục lục ${escHtml(lvMeta.short)}</button>
        <span class="rd-bc-sep">/</span>
        <span>${escHtml(chapter.title)}</span>
        <span class="rd-bc-sep">/</span>
        <strong>Bài ${escHtml(lesson.number)}</strong>
      </nav>

      <article class="rd-article rd-tone-${chTone}">
        <div class="rd-art-watermark" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g transform="rotate(-24 32 32)">
              <path d="M8 32 A24 8.5 0 0 1 56 32" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-opacity="0.48"/>
              <circle cx="32" cy="32" r="14.5" fill="currentColor" fill-opacity="0.22"/>
              <path d="M18.2 27.5 Q32 31.5 45.8 27.5" stroke="currentColor" stroke-width="2.2" stroke-opacity="0.34" stroke-linecap="round"/>
              <path d="M18.8 36.2 Q32 39.8 45.2 36.2" stroke="currentColor" stroke-width="2" stroke-opacity="0.28" stroke-linecap="round"/>
              <path d="M56 32 A24 8.5 0 0 1 8 32" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/>
            </g>
            <circle cx="50" cy="15" r="3" fill="currentColor"/>
            <circle cx="14" cy="18" r="1.8" fill="currentColor" fill-opacity="0.8"/>
          </svg>
        </div>
        <header class="rd-art-head rd-theme-${lvMeta.theme} rd-tone-${chTone}">
          ${HERO_ORBIT_SVG}
          <div class="rd-art-head-main">
            <div class="rd-art-badges">
              <span class="rd-bai-pill">Bài ${escHtml(lesson.number)}</span>
              <span class="rd-ch-pill rd-tone-${chTone}">${escHtml(chapter.title)}</span>
              ${!isDone ? '<span class="rd-status-pill is-planned">Đang cập nhật</span>' : ''}
            </div>
            <h1 class="rd-art-title">${escHtml(lesson.title)}</h1>
            ${formulas.length
              ? `<div class="rd-art-head-meta"><span class="rd-head-formula">${renderTex(formulas[0], false)}</span></div>`
              : (summary ? `<p class="rd-art-head-lead">${renderInlineMath(summary)}</p>` : '')}
          </div>
          <div class="rd-art-head-art${headerArt ? ' has-rich-art' : ''} rd-tone-${chTone}" aria-hidden="true">
            ${headerArt || lessonVisual.art || `<canvas class="rd-art-head-canvas" data-grade-art="${escHtml(lvMeta.id)}" data-art-w="136" data-art-h="114"></canvas>`}
          </div>
        </header>

        ${summary ? `
          <section class="rd-art-card">
            <h2>Tóm tắt trọng tâm</h2>
            <p class="rd-art-summary">${renderInlineMath(summary)}</p>
          </section>
        ` : (!keyPoints.length && !formulas.length ? `
          <section class="rd-art-card rd-art-visual-empty rd-tone-${chTone}">
            <div class="rd-visual-empty-art" aria-hidden="true">${lessonVisual.art || lessonVisual.icon}</div>
            <span class="rd-status-pill is-planned">Đang cập nhật</span>
          </section>
        ` : '')}

        ${keyPoints.length ? `
          <section class="rd-art-card">
            <h2>Kiến thức cần nhớ</h2>
            <ul class="rd-art-list">
              ${keyPoints.map((pt) => `<li>${renderInlineMath(pt)}</li>`).join('')}
            </ul>
          </section>
        ` : ''}

        ${formulas.length ? `
          <section class="rd-art-card">
            <h2>Công thức trọng tâm</h2>
            <div class="rd-formula-grid">
              ${formulas.map((f) => `<div class="rd-formula-box">${renderTex(f, true)}</div>`).join('')}
            </div>
          </section>
        ` : ''}

        ${lesson.simId || related.length ? `
          <section class="rd-art-card">
            <h2>Mô phỏng liên quan</h2>
            <div class="rd-rel-list">
              ${lesson.simId ? `<button type="button" class="rd-rel-chip" data-open-sim="${escHtml(lesson.simId)}" data-lesson-open="${escHtml(lesson.id)}">Mở mô phỏng bài này →</button>` : ''}
              ${related.map((rid) => `<button type="button" class="rd-rel-chip" data-open-sim="${escHtml(rid)}">${escHtml(getSimLabel(rid))} →</button>`).join('')}
            </div>
          </section>
        ` : ''}

        <footer class="rd-pager">
          ${prev
            ? `<button type="button" class="rd-pager-btn is-prev" data-rd-lesson="${escHtml(prev.id)}"><span>← Bài trước</span><strong>Bài ${escHtml(prev.number)}. ${escHtml(prev.title)}</strong></button>`
            : '<div></div>'}
          ${next
            ? `<button type="button" class="rd-pager-btn is-next" data-rd-lesson="${escHtml(next.id)}"><span>Bài tiếp →</span><strong>Bài ${escHtml(next.number)}. ${escHtml(next.title)}</strong></button>`
            : '<div></div>'}
        </footer>
      </article>
    `;

    if (window.PhysicsSpaceGradeArt && typeof window.PhysicsSpaceGradeArt.renderAll === 'function') {
      window.PhysicsSpaceGradeArt.renderAll();
    }

    document.getElementById('rdBackToIdx')?.addEventListener('click', () => {
      activeLessonId = null;
      renderSidebar();
      renderIndexPage();
      if (elMainScroll) elMainScroll.scrollTop = 0;
    });

    elMainBody.querySelectorAll('[data-rd-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => selectLesson(btn.dataset.rdLesson));
    });

    elMainBody.querySelectorAll('[data-open-sim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const simId = btn.dataset.openSim;
        const lid = btn.dataset.lessonOpen;
        if (typeof window.__setBackNavOrigin__ === 'function') {
          window.__setBackNavOrigin__('study', {
            lessonId: activeLessonId,
            level: activeLevel,
            scrollTop: elMainScroll ? elMainScroll.scrollTop : 0
          });
        }
        closeStudyMaterials();
        if (lid && window.CurriculumKNTT?.openLesson) {
          window.CurriculumKNTT.openLesson(lid);
        } else if (simId && typeof window.__openSimById__ === 'function') {
          window.__openSimById__(simId);
        }
      });
    });
  }

  function selectLesson(lessonId) {
    const flat = getFlatLessons(activeLevel);
    const found = flat.find((x) => x.lesson.id === lessonId);
    if (!found) return;

    activeLessonId = lessonId;
    setMobileToc(false);
    renderSidebar();
    renderLessonPage(lessonId, null);
    if (elMainScroll) elMainScroll.scrollTop = 0;

    // Đảm bảo KaTeX + file lý thuyết nạp xong thì vẽ lại sạch đẹp
    fetchTheory(found.lesson).then((td) => {
      if (activeLessonId === lessonId && td) {
        renderLessonPage(lessonId, td);
      }
    });
  }

  let katexRetry = 0;
  function renderCurrent() {
    renderSidebar();
    if (activeLessonId) {
      selectLesson(activeLessonId);
    } else {
      renderIndexPage();
    }
    if ((!window.katex || typeof window.katex.renderToString !== 'function') && katexRetry < 8) {
      katexRetry++;
      setTimeout(renderCurrent, 250);
    }
  }

  function openStudyMaterials(levelOrBranch) {
    if (typeof window.__closeMindMap__ === 'function') {
      try { window.__closeMindMap__(); } catch (_) {}
    }
    const norm = normalizeLevelId(levelOrBranch);
    if (norm) {
      activeLevel = norm;
      activeLessonId = null; // Mới vào từ trang chủ → hiển thị mục lục của từng bài
    }

    buildShell();
    document.body.classList.remove('sb-catalog-mode');
    document.body.classList.add('study-active');
    view.classList.add('open');
    window.__setRouteHash__?.('#study');

    if (Object.keys(curricula).length < LEVELS.length) {
      if (elMainBody) elMainBody.innerHTML = '<div class="rd-loading">Đang tải mục lục học liệu...</div>';
      loadAllData().then(() => {
        if (!view.classList.contains('open')) return;
        renderCurrent();
        if (elMainScroll) elMainScroll.scrollTop = 0;
      });
      return;
    }

    renderCurrent();
    if (elMainScroll) elMainScroll.scrollTop = 0;
  }

  function closeStudyMaterials() {
    document.body.classList.remove('study-active');
    view.classList.remove('open');
    setMobileToc(false);
    if (typeof window.__setRouteHash__ === 'function') {
      const cur = (location.hash || '').replace(/^#/, '').split('?')[0];
      if (cur === 'study') {
        const actId = window.__getActiveSimId__?.();
        const slug = (actId && typeof window.__simToSlug__ === 'function') ? window.__simToSlug__(actId) : '';
        window.__setRouteHash__(slug ? ('#sim=' + slug) : '#home');
      }
    }
  }

  window.__openStudyMaterials__ = openStudyMaterials;
  window.__closeStudyMaterials__ = closeStudyMaterials;

  document.getElementById('heroOpenStudy')?.addEventListener('click', () => openStudyMaterials());
  document.getElementById('sbNavStudy')?.addEventListener('click', () => openStudyMaterials());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && view.classList.contains('open')) {
      if (mobileTocOpen) setMobileToc(false);
      else closeStudyMaterials();
    }
  });

  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(() => loadAllData(), { timeout: 2500 });
  } else {
    setTimeout(() => loadAllData(), 1500);
  }
})();
