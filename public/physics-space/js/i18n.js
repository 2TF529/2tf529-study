(() => {
  'use strict';

  // Bộ đọc ngôn ngữ kiểu Minecraft: toàn bộ chữ nằm trong lang/<mã>.lang (key=value).
  // Thêm ngôn ngữ: tạo file .lang rồi ghi mã vào lang/languages.json. Không cần sửa JS.
  const LANG_KEY = 'vl_thpt_lang';
  const GROUP_KEY = 'vl_thpt_group_mode';
  const LANG_DIR = 'lang/';
  const DEFAULT_LANG = 'vi_VN';   // cũng là ngôn ngữ gốc viết trong mã mô phỏng
  const FALLBACK_LANG = 'en_US';  // khóa thiếu sẽ lấy ở đây
  const LEGACY = { vi: 'vi_VN', en: 'en_US', fr: 'fr_FR', ru: 'ru_RU' };
  const PACKS = Object.create(null);
  const SIM_CLUSTER = (window.CurriculumConfig && window.CurriculumConfig.TOPIC_OF_SIM) || Object.create(null);
  const TOPIC_SOURCE = (window.CurriculumConfig && Array.isArray(window.CurriculumConfig.TOPICS))
    ? window.CurriculumConfig.TOPICS
    : [
        { key: 'mechanics', colorToken: 'sky' },
        { key: 'fluids', colorToken: 'cyan' },
        { key: 'waves', colorToken: 'indigo' },
        { key: 'thermo', colorToken: 'amber' },
        { key: 'electro', colorToken: 'violet' },
        { key: 'magnet', colorToken: 'rose' },
        { key: 'optics', colorToken: 'emerald' },
        { key: 'modern', colorToken: 'slate' }
      ];
  const TOPIC_CLUSTERS = TOPIC_SOURCE.map(c => ({
    key: c.key,
    colorToken: c.colorToken,
    colorGrade: 'T_' + String(c.key).toUpperCase(),
    get icon() { return window.IconKit ? window.IconKit.svg(c.key, { size: 15 }) : ''; },
    get label() { return t('topicCluster.' + c.key); }
  }));

  function parseLang(text) {
    const out = Object.create(null);
    String(text).replace(/^\uFEFF/, '').split(/\r?\n/).forEach(line => {
      const s = line.trim();
      if (!s || s[0] === '#') return;
      const eq = line.indexOf('=');
      if (eq < 1) return;
      out[line.slice(0, eq).trim()] = line.slice(eq + 1).replace(/\\([n\\])/g, (_, c) => (c === 'n' ? '\n' : '\\'));
    });
    return out;
  }

  // Đọc đồng bộ để chữ có sẵn trước khi app.js chạy (cần chạy qua HTTP/HTTPS)
  function fetchText(url) {
    try {
      const x = new XMLHttpRequest();
      x.open('GET', url, false);
      x.send();
      return x.status >= 200 && x.status < 300 ? x.responseText : null;
    } catch (_) { return null; }
  }

  let codes = [];
  try { codes = JSON.parse(fetchText(LANG_DIR + 'languages.json') || '[]'); } catch (_) {}

  function registerLanguage(code, data) {
    if (!code || !data) return false;
    PACKS[code] = typeof data === 'string' ? parseLang(data) : data;
    if (!codes.includes(code)) codes.push(code);
    cache = null;
    return true;
  }

  function loadLang(code) {
    if (PACKS[code]) return true;
    if (!/^[A-Za-z]{2,3}(_[A-Za-z0-9]{2,4})?$/.test(code || '')) return false;
    if (!codes.includes(code) && code !== DEFAULT_LANG) return false;
    const text = fetchText(LANG_DIR + code + '.lang');
    return text !== null && registerLanguage(code, text);
  }

  function getLang() {
    let v = null;
    try { v = localStorage.getItem(LANG_KEY); } catch (_) {}
    v = LEGACY[v] || v;
    return v && codes.includes(v) ? v : DEFAULT_LANG;
  }

  const isSource = () => getLang() === DEFAULT_LANG;

  function lookup(key, code) {
    for (const c of [code || getLang(), FALLBACK_LANG, DEFAULT_LANG]) {
      if (PACKS[c] && key in PACKS[c]) return PACKS[c][key];
    }
    return undefined;
  }

  // Biến dùng chung tổng số mô phỏng (tự đồng bộ từ SIMS.length trong app.js)
  const getSimTotal = () => String(window.SIM_TOTAL || 91);

  // t('khoa', a, b) -> thay %s hoặc %1$s theo kiểu Minecraft, và thay {total} bằng window.SIM_TOTAL
  function t(key, ...args) {
    let val = lookup(key);
    if (val === undefined) return key;
    if (val.includes('{total}')) val = val.replace(/\{total\}/g, getSimTotal());
    let next = 0;
    return args.length ? val.replace(/%(?:(\d+)\$)?s/g, (m, n) => { const i = n ? n - 1 : next++; return i < args.length ? args[i] : m; }) : val;
  }

  // Bảng tra cụm từ: nguồn = giá trị trong vi_VN, đích = giá trị cùng khóa ở ngôn ngữ đang chọn
  let cache = null;
  function tables(code) {
    if (cache && cache.code === code) return cache;
    const src = PACKS[DEFAULT_LANG] || {};
    const pick = prefix => Object.keys(src).filter(k => k.startsWith(prefix))
      .map(k => [src[k], lookup(k, code)]).filter(p => p[0]).sort((a, b) => b[0].length - a[0].length);
    cache = {
      code, phrases: pick('phrase.'), symbols: pick('symbol.'),
      exact: new Map(pick('exact.')), subs: Object.fromEntries(pick('sub.')),
      whole: new Map(pick('phrase.')), memo: new Map()
    };
    return cache;
  }

  function translateText(str, lang) {
    const code = lang || getLang();
    if (!str || typeof str !== 'string' || code === DEFAULT_LANG || !/[\u00C0-\u1EF9a-zA-Z]/.test(str)) return str;
    const tb = tables(code);
    let out = tb.memo.get(str);
    if (out !== undefined) return out;
    const trimmed = str.trim();
    const hit = tb.exact.get(trimmed) ?? tb.whole.get(trimmed);
    if (hit !== undefined) out = str.replace(trimmed, () => hit);
    else {
      out = str;
      for (const [a, b] of tb.phrases) if (out.includes(a)) out = out.split(a).join(b);
      for (const [a, b] of tb.symbols) {
        if (!out.includes(a)) continue;
        const esc = a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(?<![\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])`, 'gu');
        out = out.replace(re, () => b);
      }
    }
    if (tb.memo.size > 5000) tb.memo.clear();
    tb.memo.set(str, out);
    return out;
  }

  function translateSubscript(raw, lang) {
    const code = lang || getLang();
    if (code === DEFAULT_LANG || !raw) return raw;
    const to = tables(code).subs[String(raw).trim()];
    return to === undefined ? raw : raw.replace(String(raw).trim(), to);
  }

  function translateLatex(tex, lang) {
    const code = lang || getLang();
    if (code === DEFAULT_LANG || !tex) return tex;
    const subs = tables(code).subs;
    return tex
      .replace(/\\text\{([^{}]*)\}/g, (_, s) => {
        const lead = s.match(/^\s*/)[0];
        const trail = s.match(/\s*$/)[0];
        const core = s.trim();
        const mapped = core in subs ? `${lead}${subs[core]}${trail}` : translateText(s, code);
        return `\\text{${mapped}}`;
      })
      .replace(/_\{([^{}]+)\}/g, (m, s) => (s.trim() in subs ? `_{\\text{${subs[s.trim()]}}}` : m))
      .replace(/_(ms|ht|gh|lk|tđ|đh|đ)\b/g, (m, s) => (s in subs ? `_{\\text{${subs[s]}}}` : m));
  }

  // Chữ tĩnh (index.html và khung do JS chèn): nhớ bản gốc để đổi qua lại nhiều ngôn ngữ.
  // Chỉ dịch khi khớp nguyên câu để không làm hỏng chữ đã dịch.
  const originals = new WeakMap();
  function applyHtmlText() {
    const code = getLang();
    const whole = code === DEFAULT_LANG ? null : tables(code).whole;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue.trim() || !n.parentElement || /^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) || n.parentElement.closest('.katex')) continue;
      let item = originals.get(n);
      if (!item || item.last !== n.nodeValue) originals.set(n, item = { src: n.nodeValue, last: n.nodeValue });
      const key = item.src.trim();
      const to = whole && (whole.get(key) ?? whole.get(key.replace(/\s+/g, ' ')));
      n.nodeValue = item.last = to ? item.src.replace(key, () => to) : item.src;
    }
  }

  const getGroupMode = () => {
    try {
      const v = localStorage.getItem(GROUP_KEY);
      if (v === 'topic' || v === 'curriculum') return v;
    } catch (_) {}
    const lang = getLang();
    const isCurrLang = window.CurriculumConfig
      ? window.CurriculumConfig.isCurriculumLanguage(lang)
      : lang === 'vi_VN';
    if (!isCurrLang) return 'topic';
    const fromLang = lookup('language.groupMode');
    if (fromLang === 'topic' || fromLang === 'curriculum') return fromLang;
    return 'curriculum';
  };

  const simTopicCluster = s => {
    if (window.CurriculumConfig) return window.CurriculumConfig.resolveTopic(s);
    return SIM_CLUSTER[typeof s === 'string' ? s : s && s.id] || 'mechanics';
  };
  function simField(sim, field) {
    if (!sim) return '';
    const value = lookup(`sim.${sim.id}.${field}`) ?? sim[field] ?? '';
    if (!/^s\.[0-9a-f]{8}$/.test(value)) return value;
    if (field === 'topic') return lookup(`topicCluster.${simTopicCluster(sim)}`) ?? 'Vật lý';
    return sim.id.replace(/_/g, ' ');
  }
  const simTitle = sim => simField(sim, 'title');
  const simTopic = sim => simField(sim, 'topic');

  // Wrap Canvas 2D fillText / strokeText so annotations render in active language when lang !== 'vi'
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.__plabI18nWrapped) {
    const origFillText = CanvasRenderingContext2D.prototype.fillText;
    const origStrokeText = CanvasRenderingContext2D.prototype.strokeText;
    CanvasRenderingContext2D.prototype.fillText = function(text, x, y, maxWidth) {
      const out = (!isSource() && typeof text === 'string') ? translateText(text) : text;
      return maxWidth !== undefined ? origFillText.call(this, out, x, y, maxWidth) : origFillText.call(this, out, x, y);
    };
    CanvasRenderingContext2D.prototype.strokeText = function(text, x, y, maxWidth) {
      const out = (!isSource() && typeof text === 'string') ? translateText(text) : text;
      return maxWidth !== undefined ? origStrokeText.call(this, out, x, y, maxWidth) : origStrokeText.call(this, out, x, y);
    };
    CanvasRenderingContext2D.prototype.__plabI18nWrapped = true;
  }

  let translatingDom = false;
  function translateContainerText(root) {
    if (!root || isSource() || translatingDom) return;
    translatingDom = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: (node) => {
          const p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          const tag = p.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || p.closest('.katex')) return NodeFilter.FILTER_REJECT;
          return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      let n;
      while ((n = walker.nextNode())) {
        const isSub = n.parentElement && n.parentElement.tagName === 'SUB';
        const next = isSub ? translateSubscript(n.nodeValue) : translateText(n.nodeValue);
        if (next !== n.nodeValue) n.nodeValue = next;
      }
      root.querySelectorAll('option').forEach(opt => {
        const next = translateText(opt.textContent);
        if (next !== opt.textContent) opt.textContent = next;
      });
      root.querySelectorAll('[title], [placeholder]').forEach(el => {
        const ti = el.getAttribute('title');
        if (ti) {
          const nt = translateText(ti);
          if (nt !== ti) el.setAttribute('title', nt);
        }
        const ph = el.getAttribute('placeholder');
        if (ph) {
          const np = translateText(ph);
          if (np !== ph) el.setAttribute('placeholder', np);
        }
      });
    } finally {
      translatingDom = false;
    }
  }

  function startSimDomObserver() {
    const targets = ['controlPanel', 'statusText', 'hintChip'].map(id => document.getElementById(id)).filter(Boolean);
    if (!targets.length) return;
    const pending = new Set();
    let rafId = 0;
    const flush = () => {
      rafId = 0;
      if (isSource() || translatingDom) { pending.clear(); return; }
      const batch = Array.from(pending);
      pending.clear();
      batch.forEach(el => {
        if (el && el.isConnected) translateContainerText(el);
      });
    };
    const obs = new MutationObserver((muts) => {
      if (isSource() || translatingDom) return;
      for (const m of muts) {
        const target = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (target) pending.add(target);
      }
      if (!rafId && pending.size) {
        rafId = (typeof requestAnimationFrame === 'function')
          ? requestAnimationFrame(flush)
          : setTimeout(flush, 16);
      }
    });
    targets.forEach(el => obs.observe(el, { childList: true, subtree: true, characterData: true }));
    if (!isSource()) targets.forEach(translateContainerText);
  }

  const LANG_FLAGS = {
    vi_VN: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#da251d"/><polygon fill="#ffff00" points="12,3.1 13.45,7.45 18,7.45 14.3,10.15 15.72,14.5 12,11.8 8.28,14.5 9.7,10.15 6,7.45 10.55,7.45"/></svg>',
    en_US: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#b22234"/><path d="M0,2.46h24M0,4.92h24M0,7.38h24M0,9.85h24M0,12.31h24M0,14.77h24" stroke="#fff" stroke-width="1.23"/><rect width="10.2" height="8.6" fill="#3c3b6e"/><g fill="#fff"><circle cx="1.9" cy="1.7" r=".55"/><circle cx="4.1" cy="1.7" r=".55"/><circle cx="6.3" cy="1.7" r=".55"/><circle cx="8.5" cy="1.7" r=".55"/><circle cx="3" cy="3.1" r=".55"/><circle cx="5.2" cy="3.1" r=".55"/><circle cx="7.4" cy="3.1" r=".55"/><circle cx="1.9" cy="4.5" r=".55"/><circle cx="4.1" cy="4.5" r=".55"/><circle cx="6.3" cy="4.5" r=".55"/><circle cx="8.5" cy="4.5" r=".55"/><circle cx="3" cy="5.9" r=".55"/><circle cx="5.2" cy="5.9" r=".55"/><circle cx="7.4" cy="5.9" r=".55"/><circle cx="1.9" cy="7.3" r=".55"/><circle cx="4.1" cy="7.3" r=".55"/><circle cx="6.3" cy="7.3" r=".55"/><circle cx="8.5" cy="7.3" r=".55"/></g></svg>',
    en_GB: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#012169"/><path d="M0,0L24,16M24,0L0,16" stroke="#fff" stroke-width="3"/><path d="M0,0L24,16M24,0L0,16" stroke="#c8102e" stroke-width="1.6"/><path d="M12,0V16M0,8H24" stroke="#fff" stroke-width="4.4"/><path d="M12,0V16M0,8H24" stroke="#c8102e" stroke-width="2.4"/></svg>',
    fr_FR: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="8" height="16" fill="#0055a4"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#ef4135"/></svg>',
    ru_RU: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.34" fill="#fff"/><rect y="5.33" width="24" height="5.34" fill="#0039a6"/><rect y="10.66" width="24" height="5.34" fill="#d52b1e"/></svg>',
    zh_CN: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#de2910"/><polygon fill="#ffde00" points="5,2.2 5.9,4.9 8.7,4.9 6.4,6.5 7.3,9.2 5,7.6 2.7,9.2 3.6,6.5 1.3,4.9 4.1,4.9"/><circle cx="10" cy="2.6" r=".65" fill="#ffde00"/><circle cx="11.6" cy="4.3" r=".65" fill="#ffde00"/><circle cx="11.6" cy="6.6" r=".65" fill="#ffde00"/><circle cx="10" cy="8.3" r=".65" fill="#ffde00"/></svg>',
    ja_JP: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#fff"/><circle cx="12" cy="8" r="4.6" fill="#bc002d"/></svg>',
    ko_KR: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#fff"/><circle cx="12" cy="8" r="3.6" fill="#cd2e3a"/><path d="M8.4,8a3.6,3.6 0 0 0 7.2,0a1.8,1.8 0 0 0 -3.6,0a1.8,1.8 0 0 1 -3.6,0Z" fill="#0047a0"/></svg>',
    es_ES: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#aa151b"/><rect y="4" width="24" height="8" fill="#f1bf00"/></svg>',
    de_DE: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.34" fill="#000"/><rect y="5.33" width="24" height="5.34" fill="#dd0000"/><rect y="10.66" width="24" height="5.34" fill="#ffce00"/></svg>',
    pt_BR: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#009c3b"/><polygon fill="#ffdf00" points="12,1.8 22,8 12,14.2 2,8"/><circle cx="12" cy="8" r="3.3" fill="#002776"/></svg>',
    hi_IN: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.34" fill="#ff9933"/><rect y="5.33" width="24" height="5.34" fill="#fff"/><rect y="10.66" width="24" height="5.34" fill="#138808"/><circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" stroke-width=".6"/></svg>',
    ar_SA: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#006c35"/><rect x="5" y="10.3" width="14" height="1.2" rx=".6" fill="#fff"/><rect x="6.5" y="5.2" width="11" height="2.6" rx=".9" fill="none" stroke="#fff" stroke-width="1.1"/></svg>',
    default: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#e2e8f0"/><circle cx="12" cy="8" r="5" fill="none" stroke="#475569" stroke-width="1.2"/><ellipse cx="12" cy="8" rx="2.4" ry="5" fill="none" stroke="#475569" stroke-width="1"/><line x1="7" y1="8" x2="17" y2="8" stroke="#475569" stroke-width="1"/></svg>'
  };

  function getFlagSvg(code) {
    if (!code) return LANG_FLAGS.default;
    if (LANG_FLAGS[code]) return LANG_FLAGS[code];
    const prefix = code.split('_')[0];
    const match = Object.keys(LANG_FLAGS).find(k => k.split('_')[0] === prefix);
    return match ? LANG_FLAGS[match] : LANG_FLAGS.default;
  }

  let langPickerBound = false;
  let pendingLang = null;

  const LANG_NAMES = {
    vi_VN: 'Tiếng Việt',
    en_US: 'English',
    de_DE: 'Deutsch',
    ru_RU: 'Русский',
    fr_FR: 'Français',
    es_ES: 'Español',
    zh_CN: '中文',
    ja_JP: '日本語',
    ko_KR: '한국어'
  };

  function getLangName(code) {
    return (PACKS[code] && PACKS[code]['language.name']) || LANG_NAMES[code] || code;
  }

  function updateLangPickerUI(code) {
    const sel = document.getElementById('setLangSelect');
    if (sel) sel.value = code;
    const picker = document.getElementById('langPicker');
    if (!picker) return;
    const btn = picker.querySelector('#langPickerBtn');
    const flagEl = picker.querySelector('#langPickerFlag');
    const labelEl = picker.querySelector('#langPickerLabel');
    const menu = picker.querySelector('#langPickerMenu');
    const name = getLangName(code);
    if (flagEl) flagEl.innerHTML = getFlagSvg(code);
    if (labelEl) labelEl.textContent = name;
    if (btn) btn.setAttribute('aria-label', `${t('settings.lang.title')}: ${name}`);
    if (menu) {
      menu.querySelectorAll('.lang-picker-item').forEach(opt => {
        const isActive = opt.dataset.lang === code;
        opt.classList.toggle('active', isActive);
        opt.setAttribute('aria-selected', isActive ? 'true' : 'false');
        const oldCheck = opt.querySelector('.lang-picker-check');
        if (isActive && !oldCheck) {
          opt.insertAdjacentHTML('beforeend', '<span class="lang-picker-check" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg></span>');
        } else if (!isActive && oldCheck) {
          oldCheck.remove();
        }
      });
    }
  }

  function populateLangSelect() {
    const sel = document.getElementById('setLangSelect');
    if (!sel) return;
    sel.innerHTML = '';
    const items = [];
    codes.forEach(code => {
      // Lazy-load unused language packs only when user actually switches to them
      const name = getLangName(code);
      sel.add(new Option(name, code));
      items.push({ code, name });
    });
    const current = getLang();
    loadLang(current);
    pendingLang = current;
    sel.value = current;

    // Build / sync custom flag dropdown so flags render crisply on Windows & offline
    sel.classList.add('lang-select-native');
    sel.setAttribute('tabindex', '-1');
    sel.setAttribute('aria-hidden', 'true');

    let picker = document.getElementById('langPicker');
    if (!picker) {
      picker = document.createElement('div');
      picker.id = 'langPicker';
      picker.className = 'lang-picker';
      picker.innerHTML =
        '<button type="button" class="lang-picker-btn" id="langPickerBtn" aria-haspopup="listbox" aria-expanded="false">' +
          '<span class="lang-flag" id="langPickerFlag"></span>' +
          '<span class="lang-picker-label" id="langPickerLabel"></span>' +
          '<svg class="lang-picker-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
            '<path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
        '</button>' +
        '<div class="lang-picker-menu" id="langPickerMenu" role="listbox" aria-label="Language"></div>';
      sel.insertAdjacentElement('afterend', picker);
    }

    const btn = picker.querySelector('#langPickerBtn');
    const flagEl = picker.querySelector('#langPickerFlag');
    const labelEl = picker.querySelector('#langPickerLabel');
    const menu = picker.querySelector('#langPickerMenu');
    const activeItem = items.find(i => i.code === current) || items[0];

    if (activeItem) {
      flagEl.innerHTML = getFlagSvg(activeItem.code);
      labelEl.textContent = activeItem.name;
      btn.setAttribute('aria-label', `${t('settings.lang.title')}: ${activeItem.name}`);
    }

    menu.innerHTML = '';
    items.forEach(item => {
      const isActive = item.code === current;
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'lang-picker-item' + (isActive ? ' active' : '');
      opt.setAttribute('role', 'option');
      opt.setAttribute('aria-selected', isActive ? 'true' : 'false');
      opt.dataset.lang = item.code;
      opt.innerHTML =
        `<span class="lang-flag">${getFlagSvg(item.code)}</span>` +
        `<span class="lang-picker-name">${item.name}</span>` +
        (isActive ? '<span class="lang-picker-check" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg></span>' : '');
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        picker.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        pendingLang = item.code;
        updateLangPickerUI(item.code);
      });
      menu.appendChild(opt);
    });

    if (!langPickerBound) {
      langPickerBound = true;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = picker.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) {
          const activeOpt = menu.querySelector('.lang-picker-item.active') || menu.querySelector('.lang-picker-item');
          activeOpt?.focus();
        }
      });
      document.addEventListener('click', (e) => {
        if (!picker.contains(e.target) && picker.classList.contains('open')) {
          picker.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
      picker.addEventListener('keydown', (e) => {
        const opts = [...menu.querySelectorAll('.lang-picker-item')];
        if (e.key === 'Escape' && picker.classList.contains('open')) {
          e.preventDefault();
          e.stopPropagation();
          picker.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          btn.focus();
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && picker.classList.contains('open') && opts.length) {
          e.preventDefault();
          const idx = opts.indexOf(document.activeElement);
          const next = e.key === 'ArrowDown'
            ? opts[(idx + 1 + opts.length) % opts.length]
            : opts[(idx - 1 + opts.length) % opts.length];
          next?.focus();
        }
      });
    }
  }

  let groupPickerBound = false;
  const CHECK_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;display:block" aria-hidden="true"><path d="M3.2 8.4l3 3 6.6-6.8"/></svg>';

  const CURRICULUM_COPY = {
    vi_VN: {
      title: 'Kích hoạt giao diện THPT 2018 (VN)',
      desc: 'Bổ sung phân chia bài học theo khối lớp GDPT 2018 của Việt Nam (vẫn giữ đánh số 1.1, 1.2…)',
      notice: 'Đây là chương trình của Việt Nam (GDPT 2018) và có thể không phù hợp ở quốc gia của bạn.'
    },
    en_US: {
      title: 'Enable Vietnam GDPT 2018 view',
      desc: 'Add Vietnam high school curriculum grouping (keeps unified 1.1, 1.2… numbering)',
      notice: 'This is Vietnam’s national curriculum (GDPT 2018) and may not be suitable for your country.'
    },
    de_DE: {
      title: 'Vietnamesische Ansicht GDPT 2018 aktivieren',
      desc: 'Gruppierung nach dem vietnamesischen Lehrplan hinzufügen (behält 1.1, 1.2… bei)',
      notice: 'Dies ist der Lehrplan Vietnams (GDPT 2018) und ist möglicherweise in Ihrem Land nicht geeignet.'
    },
    ru_RU: {
      title: 'Включить режим программы Вьетнама (GDPT 2018)',
      desc: 'Добавить разделение по классам программы Вьетнама (нумерация 1.1, 1.2… сохраняется)',
      notice: 'Это учебная программа Вьетнама (GDPT 2018), и она может не подходить для вашей страны.'
    }
  };
  let curriculumToggleBound = false;

  function syncCurriculumNotice(val) {
    const notice = document.getElementById('setCurriculumNotice');
    if (!notice) return;
    const lang = getLang();
    const copy = CURRICULUM_COPY[lang] || CURRICULUM_COPY.en_US;
    const titleEl = document.getElementById('setCurriculumTitle');
    const descEl = document.getElementById('setCurriculumDesc');
    if (titleEl) titleEl.textContent = copy.title;
    if (descEl) descEl.textContent = copy.desc;
    const showWarn = val === 'curriculum' && lang !== DEFAULT_LANG;
    notice.textContent = copy.notice;
    notice.hidden = !showWarn;
  }

  function updateGroupPickerUI(val) {
    const gmSel = document.getElementById('setGroupModeSelect');
    if (gmSel) gmSel.value = val;
    const toggle = document.getElementById('setCurriculumToggle');
    if (toggle) toggle.checked = (val === 'curriculum');
    syncCurriculumNotice(val);
    const oldPicker = document.getElementById('groupPicker');
    if (oldPicker) oldPicker.remove();
  }

  function populateGroupPicker(current) {
    const gmSel = document.getElementById('setGroupModeSelect');
    if (gmSel) gmSel.value = current;
    const toggle = document.getElementById('setCurriculumToggle');
    if (toggle) {
      toggle.checked = (current === 'curriculum');
      if (!curriculumToggleBound) {
        curriculumToggleBound = true;
        toggle.addEventListener('change', () => {
          const nextMode = toggle.checked ? 'curriculum' : 'topic';
          setGroupMode(nextMode);
          syncCurriculumNotice(nextMode);
          if (nextMode === 'curriculum' && getLang() !== DEFAULT_LANG) {
            const copy = CURRICULUM_COPY[getLang()] || CURRICULUM_COPY.en_US;
            if (typeof window.showToast === 'function') window.showToast(copy.notice);
          }
        });
      }
    }
    syncCurriculumNotice(current);
    const oldPicker = document.getElementById('groupPicker');
    if (oldPicker) oldPicker.remove();
    return;
    if (false && gmSel) {
      picker = document.createElement('div');
      picker.id = 'groupPicker';
      picker.className = 'lang-picker';
      picker.innerHTML =
        '<button type="button" class="lang-picker-btn" id="groupPickerBtn" aria-haspopup="listbox" aria-expanded="false">' +
          '<span class="lang-picker-label" id="groupPickerLabel"></span>' +
          '<svg class="lang-picker-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
            '<path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
        '</button>' +
        '<div class="lang-picker-menu" id="groupPickerMenu" role="listbox" aria-label="Grouping"></div>';
      gmSel.insertAdjacentElement('afterend', picker);
    }

    const btn = picker.querySelector('#groupPickerBtn');
    const labelEl = picker.querySelector('#groupPickerLabel');
    const menu = picker.querySelector('#groupPickerMenu');
    const activeItem = items.find(i => i.value === current) || items[0];

    if (activeItem) {
      labelEl.textContent = activeItem.label;
      btn.setAttribute('aria-label', `${t('settings.group.title')}: ${activeItem.label}`);
    }

    menu.innerHTML = '';
    items.forEach(item => {
      const isActive = item.value === current;
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'lang-picker-item' + (isActive ? ' active' : '');
      opt.setAttribute('role', 'option');
      opt.setAttribute('aria-selected', isActive ? 'true' : 'false');
      opt.dataset.value = item.value;
      opt.innerHTML =
        `<span class="lang-picker-name">${item.label}</span>` +
        (isActive ? `<span class="lang-picker-check" aria-hidden="true">${CHECK_SVG}</span>` : '');
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        picker.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        updateGroupPickerUI(item.value);
        gmSel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      menu.appendChild(opt);
    });

    if (!groupPickerBound) {
      groupPickerBound = true;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const langPicker = document.getElementById('langPicker');
        if (langPicker && langPicker.classList.contains('open')) {
          langPicker.classList.remove('open');
          langPicker.querySelector('#langPickerBtn')?.setAttribute('aria-expanded', 'false');
        }
        const isOpen = picker.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) {
          const activeOpt = menu.querySelector('.lang-picker-item.active') || menu.querySelector('.lang-picker-item');
          activeOpt?.focus();
        }
      });
      document.addEventListener('click', (e) => {
        if (!picker.contains(e.target) && picker.classList.contains('open')) {
          picker.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
      picker.addEventListener('keydown', (e) => {
        const opts = [...menu.querySelectorAll('.lang-picker-item')];
        if (e.key === 'Escape' && picker.classList.contains('open')) {
          e.preventDefault();
          e.stopPropagation();
          picker.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          btn.focus();
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && picker.classList.contains('open') && opts.length) {
          e.preventDefault();
          const idx = opts.indexOf(document.activeElement);
          const next = e.key === 'ArrowDown'
            ? opts[(idx + 1 + opts.length) % opts.length]
            : opts[(idx - 1 + opts.length) % opts.length];
          next?.focus();
        }
      });
    }
  }

  function applyStaticTranslations() {
    const lang = getLang();
    if (!PACKS[lang]) return;
    applyHtmlText();
    
    const gm = getGroupMode();
    document.documentElement.lang = lang.replace('_', '-');
    document.documentElement.dir = (PACKS[lang] || {})['language.direction'] || 'ltr';
    document.body.classList.toggle('group-topic', gm === 'topic');
    document.title = t('doc.title');

    // Sidebar brand
    const sbH1 = document.querySelector('.sidebar .brand h1');
    if (sbH1) sbH1.textContent = t('brand.sidebarTitle');
    const sbOrbit = document.getElementById('sbOrbitText');
    if (sbOrbit) sbOrbit.textContent = t('ui.orbit');
    const sbSub = document.querySelector('.sidebar .brand span');
    if (sbSub) sbSub.innerHTML = t('brand.sidebarSubHtml');
    const sbClose = document.getElementById('sidebarCloseBtn');
    if (sbClose) sbClose.setAttribute('aria-label', t('sidebar.closeLabel'));
    const sClr = document.getElementById('searchClearBtn');
    if (sClr) {
      sClr.title = t('sidebar.searchClearTitle');
      sClr.setAttribute('aria-label', sClr.title);
    }

    // Sidebar filter pills (Grades)
    document.querySelectorAll('#filterPills .pill').forEach(b => {
      const key = 'grade.' + b.dataset.grade;
      const val = t(key);
      if (val !== key) b.textContent = val;
    });

    // Sidebar category pills (Topics)
    document.querySelectorAll('#catPills .cat-pill').forEach(b => {
      const key = 'cat.' + b.dataset.cat;
      const val = t(key);
      if (val !== key) b.textContent = val;
    });

    // Sidebar kind pills
    document.querySelectorAll('#kindPills .cat-pill').forEach(b => {
      const key = 'kind.' + b.dataset.kind;
      const val = t(key);
      if (val !== key) b.textContent = val;
    });

    // Presentation hint
    const pHint = document.getElementById('presentHint');
    if (pHint) pHint.textContent = t('present.hint');

    // Mind Map HUD
    const mmView = document.getElementById('mindmapView');
    if (mmView) mmView.setAttribute('aria-label', t('mindmap.ariaLabel'));
    const mmBack = document.getElementById('mmCloseBtn');
    if (mmBack) mmBack.textContent = t('mindmap.back');
    const mmSearch = document.getElementById('mmSearchInput');
    if (mmSearch) mmSearch.placeholder = t('mindmap.searchPlaceholder');
    const mmExp = document.getElementById('mmExpandAllBtn');
    if (mmExp) { mmExp.textContent = t('mindmap.expandAll'); mmExp.title = t('mindmap.expandAllTitle'); }
    const mmCol = document.getElementById('mmCollapseBtn');
    if (mmCol) { mmCol.textContent = t('mindmap.collapse'); mmCol.title = t('mindmap.collapseTitle'); }
    const mmZOut = document.getElementById('mmZoomOutBtn');
    if (mmZOut) mmZOut.title = t('mindmap.zoomOutTitle');
    const mmZIn = document.getElementById('mmZoomInBtn');
    if (mmZIn) mmZIn.title = t('mindmap.zoomInTitle');
    const mmCtr = document.getElementById('mmCenterBtn');
    if (mmCtr) { mmCtr.textContent = t('mindmap.center'); mmCtr.title = t('mindmap.centerTitle'); }
    const mmDcClose = document.getElementById('mmDcClose');
    if (mmDcClose) mmDcClose.title = t('mindmap.closeTitle');
    const mmHint = document.querySelector('.mm-hint-bar');
    if (mmHint) mmHint.textContent = t('mindmap.hint');

    // Timeline tooltips
    const tlBack = document.getElementById('tlBackBtn');
    if (tlBack) tlBack.title = t('timeline.backTitle');
    const tlFwd = document.getElementById('tlFwdBtn');
    if (tlFwd) tlFwd.title = t('timeline.fwdTitle');
    const tlSpeed = document.getElementById('tlSpeed');
    if (tlSpeed) tlSpeed.title = t('timeline.speedTitle');

    // Search & brand
    const search = document.getElementById('searchInput');
    if (search) search.placeholder = t('sidebar.searchPlaceholder');
    const brandTitle = document.querySelector('.brand-title, .sb-title');
    if (brandTitle && brandTitle.textContent.trim()) brandTitle.textContent = t('brand.title');

    // Topbar
    const homeBtn = document.getElementById('homeTopBtn');
    if (homeBtn) {
      homeBtn.title = t('topbar.homeTitle');
      homeBtn.setAttribute('aria-label', homeBtn.title);
    }
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) resetBtn.textContent = t('topbar.reset');
    const setBtn = document.getElementById('settingsBtn');
    if (setBtn) setBtn.title = t('topbar.settingsTitle');

    // Hero
    const refBadge = document.querySelector('.ref-badge');
    if (refBadge) refBadge.textContent = t('hero.badge');
    const refTitle = document.querySelector('.ref-title');
    if (refTitle && !refTitle.querySelector('.ref-title-dark-svg')) {
      refTitle.innerHTML = '<img class="ref-title-img" src="assets/physics_space_logo.webp" alt="Physics Space" width="1154" height="294">';
    }
    const refSub = document.querySelector('.ref-sub');
    if (refSub) refSub.innerHTML = t('hero.subHtml');
    const heroPlay = document.querySelector('.ref-cta[data-jump="0"]');
    if (heroPlay) {
      const cleanPlay = String(t('hero.ctaPlay') || '').replace(/^[▶►]\s*/, '');
      const sp = heroPlay.querySelector('span');
      if (sp) sp.textContent = cleanPlay;
      else heroPlay.textContent = cleanPlay;
    }
    const heroMM = document.querySelector('#heroOpenMindmap span');
    if (heroMM) heroMM.textContent = t('hero.ctaMindmap');

    // Quick access header
    const qaHead = document.querySelector('#quickAccessSec .ref-sec-head h3');
    if (qaHead) qaHead.innerHTML = gm === 'topic' ? t('qa.headTopicHtml') : t('qa.headCurriculumHtml');
    const ilResetBtn = document.getElementById('ilResetBtn');
    if (ilResetBtn) ilResetBtn.textContent = t('qa.viewAll');

    // 6 Grade cards
    document.querySelectorAll('.ref-qcard[data-il-grade]').forEach(btn => {
      const g = btn.dataset.ilGrade;
      const st = btn.querySelector('.rq-txt strong');
      const sp = btn.querySelector('.rq-txt span');
      if (st) st.textContent = t('qcard.' + g + '.title');
      if (sp) sp.textContent = t('qcard.' + g + '.sub');
    });

    // Classic Problems Showcase (12 topic-tagged cards + clones)
    const cSec = document.getElementById('classicShowcase');
    if (cSec) cSec.setAttribute('aria-label', t('classic.sc.aria'));
    const cBadge = document.querySelector('#classicShowcase .classic-sc-badge');
    if (cBadge) {
      const svg = cBadge.querySelector('svg');
      const label = t('classic.sc.badge');
      cBadge.textContent = '';
      if (svg) cBadge.appendChild(svg);
      cBadge.appendChild(document.createTextNode(' ' + label));
    }
    const cSub = document.querySelector('#classicShowcase .classic-sc-sub');
    if (cSub) cSub.textContent = t('classic.sc.sub');
    const cPrev = document.getElementById('classicPrevBtn');
    if (cPrev) cPrev.setAttribute('aria-label', t('classic.sc.prev'));
    const cNext = document.getElementById('classicNextBtn');
    if (cNext) cNext.setAttribute('aria-label', t('classic.sc.next'));
    document.querySelectorAll('.classic-card[data-sim-id]').forEach(card => {
      const id = card.dataset.simId;
      const tag = card.querySelector('.classic-card-tag');
      const st = card.querySelector('.classic-card-overlay strong');
      const sp = card.querySelector('.classic-card-overlay span:last-child');
      const adv = card.querySelector('.classic-card-adv');
      if (tag) tag.textContent = t('classic.card.' + id + '.tag');
      if (st) st.textContent = t('classic.card.' + id + '.title');
      if (sp) sp.textContent = t('classic.card.' + id + '.sub');
      if (adv) adv.textContent = t('classic.adv');
    });

    // Related fields cards
    const rfHead = document.querySelector('#relatedFieldsSec .ref-sec-head h3');
    if (rfHead) rfHead.innerHTML = t('rf.headHtml');
    const mathCard = document.getElementById('rfOpenMath');
    if (mathCard) {
      const tt = mathCard.querySelector('.rf-title');
      const p = mathCard.querySelector('.rf-pill');
      const d = mathCard.querySelector('.rf-desc');
      if (tt) tt.textContent = t('rf.math.title');
      if (p) p.textContent = t('rf.math.pill');
      if (d) d.innerHTML = t('rf.math.descHtml');
    }
    const chemCard = document.getElementById('rfOpenChem');
    if (chemCard) {
      const tt = chemCard.querySelector('.rf-title');
      const p = chemCard.querySelector('.rf-pill');
      const d = chemCard.querySelector('.rf-desc');
      if (tt) tt.textContent = t('rf.chem.title');
      if (p) p.textContent = t('rf.chem.pill');
      if (d) d.innerHTML = t('rf.chem.descHtml');
    }

    // Lesson catalog sort dropdown
    const ilSort = document.getElementById('ilSortSelect');
    if (ilSort) {
      const sortLabels = {
        topic: t('sort.topic'),
        grade: t('sort.grade'),
        title_asc: t('sort.titleAsc'),
        title_desc: t('sort.titleDesc')
      };
      Array.from(ilSort.options).forEach(opt => {
        if (sortLabels[opt.value]) opt.textContent = sortLabels[opt.value];
      });
      if (typeof window.__syncIlSortPicker__ === 'function') window.__syncIlSortPicker__();
    }
    const ilClear = document.getElementById('ilClearFilterBtn');
    if (ilClear) ilClear.textContent = t('catalog.clearFilter');

    // Settings modal labels
    const st = document.getElementById('settingsTitle');
    if (st) st.textContent = t('settings.title');
    const setRows = [
      ['#setLangSelect',      t('settings.lang.title'),    t('settings.lang.desc')],
      ['#setSoundOn',         t('settings.sound.title'),   t('settings.sound.desc')],
      ['#setAnimOn',          t('settings.anim.title'),    t('settings.anim.desc')],
      ['#setCompactOn',       t('settings.compact.title'), t('settings.compact.desc')],
      ['#setDarkOn',          t('settings.dark.title'),    t('settings.dark.desc')],
      ['#presentBtn',         t('settings.present.title'), t('settings.present.desc')],
      ['#setWmOn',            t('settings.wm.title'),      t('settings.wm.desc')]
    ];
    setRows.forEach(([sel, title, desc]) => {
      const el = document.querySelector(sel);
      const row = el && el.closest('.set-row');
      if (!row) return;
      const sEl = row.querySelector('strong');
      const dEl = row.querySelector('small');
      if (sEl) sEl.textContent = title;
      if (dEl) dEl.textContent = desc;
    });
    syncCurriculumNotice(getGroupMode());
    const volLbl = document.querySelector('#setVolRow > span');
    if (volLbl) volLbl.textContent = t('settings.sound.vol');
    const testBtn = document.getElementById('setSoundTest');
    if (testBtn) testBtn.textContent = t('settings.sound.test');
    const wmOpLbl = document.querySelector('#setWmFields .set-row-sub > span');
    if (wmOpLbl) wmOpLbl.textContent = t('settings.wm.opacity');
    const wmTxt = document.getElementById('setWmText');
    if (wmTxt) {
      wmTxt.placeholder = t('settings.wm.placeholder');
      if (!wmTxt.value || /GDPT\s*2018/i.test(wmTxt.value)) {
        wmTxt.value = t('s.27f04eaf');
      }
    }
    const sbDrawerSearch = document.getElementById('sbDrawerSearchInput');
    if (sbDrawerSearch) sbDrawerSearch.placeholder = t('s.ps_drawer_search_ph');
    const sbCurrTab = document.querySelector('#sbDrawerGroupTabs [data-gm="curriculum"]');
    const sbTopicTab = document.querySelector('#sbDrawerGroupTabs [data-gm="topic"]');
    if (sbCurrTab) sbCurrTab.textContent = t('s.ps_tab_curriculum');
    if (sbTopicTab) sbTopicTab.textContent = t('s.ps_tab_topic');
    const sbTabs = document.getElementById('sbDrawerGroupTabs');
    if (sbTabs) sbTabs.style.display = isSource() ? '' : 'none';
    const ss = st?.nextElementSibling;
    if (ss) ss.textContent = t('settings.sub');
    const setReset = document.getElementById('setResetDefaults');
    if (setReset) setReset.textContent = t('settings.defaults');
    const setDone = document.getElementById('setDoneBtn');
    if (setDone) setDone.textContent = t('settings.done');
    const pBtn = document.querySelector('#presentBtn span');
    if (pBtn && !document.body.classList.contains('present-mode')) pBtn.textContent = t('present.btn');

    // Sync select values & group mode option labels inside Settings
    populateLangSelect();
    populateGroupPicker(gm);

    // Update Math & Chem modals headers/back buttons
    document.querySelectorAll('.rf-back-btn').forEach(b => { b.textContent = t('rf.back'); });
    const dsHeadTitle = document.querySelector('#desmosModal .rf-head-title');
    if (dsHeadTitle) dsHeadTitle.textContent = t('desmos.title');
    const dsHeadSub = document.querySelector('#desmosModal .rf-head-sub');
    if (dsHeadSub) dsHeadSub.textContent = t('desmos.sub');
    const chHeadTitle = document.querySelector('#chemModal .rf-head-title');
    if (chHeadTitle) chHeadTitle.textContent = t('chem.title');
    const chTabs = document.querySelectorAll('#chemModal .ch-tab');
    if (chTabs.length >= 3) {
      chTabs[0].textContent = t('chem.tab.pt');
      chTabs[1].textContent = t('chem.tab.sims');
      chTabs[2].textContent = t('chem.tab.ref');
    }
    const dsAdd = document.getElementById('dsAddExprBtn');
    if (dsAdd) dsAdd.textContent = t('desmos.addExpr');

    // Mobile dock
    const mLabels = [
      ['#mPrevBtn small',  t('mobile.prev')],
      ['#mResetBtn small', t('mobile.reset')],
      ['#mNextBtn small',  t('mobile.next')],
      ['#mListBtn small',  t('mobile.menu')]
    ];
    mLabels.forEach(([sel, txt]) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = txt;
    });
  }

  function emit() {
    applyStaticTranslations();
    document.dispatchEvent(new CustomEvent('plab:i18n-change', { detail: { lang: getLang(), groupMode: getGroupMode() } }));
    applyHtmlText(); // sau khi các module vẽ lại
  }

  function captureViewState() {
    const introView = document.getElementById('introView');
    const state = {
      view: 'home',
      simId: typeof window.__getActiveSimId__ === 'function' ? window.__getActiveSimId__() : null,
      storyState: null,
      introScrollTop: introView ? introView.scrollTop : 0,
      navOrigin: typeof window.__getBackNavState__ === 'function' ? window.__getBackNavState__() : null
    };
    if (document.body.classList.contains('stories-active')) {
      state.view = 'stories';
      state.storyState = typeof window.__getPhysicistStoriesState__ === 'function'
        ? window.__getPhysicistStoriesState__()
        : null;
    } else if (document.body.classList.contains('study-active')) {
      state.view = 'study';
    } else if (document.body.classList.contains('mindmap-active')) {
      state.view = 'map';
    } else if (state.simId) {
      state.view = 'sim';
    }
    return state;
  }

  // Nạp lại trang để mọi chuỗi (kể cả dữ liệu mô phỏng tạo lúc khởi động) lấy đúng ngôn ngữ mới
  // đồng thời lưu lại trạng thái trang hiện tại để không bị đưa về trang chủ.
  function setLang(lang, autoDefaultGroup = true) {
    const code = LEGACY[lang] || lang;
    if (!loadLang(code)) return false;
    try {
      sessionStorage.setItem('plab_restore_state_v1', JSON.stringify(captureViewState()));
      localStorage.setItem(LANG_KEY, code);
      if (autoDefaultGroup) localStorage.setItem(GROUP_KEY, PACKS[code]['language.groupMode'] || 'topic');
    } catch (_) {}
    location.reload();
    return true;
  }

  function setGroupMode(mode) {
    try { localStorage.setItem(GROUP_KEY, mode === 'topic' ? 'topic' : 'curriculum'); } catch (_) {}
    emit();
  }

  [DEFAULT_LANG, FALLBACK_LANG, getLang()].forEach(loadLang);

  function resetPendingLang() {
    pendingLang = getLang();
    updateLangPickerUI(pendingLang);
  }

  function init() {
    const langSel = document.getElementById('setLangSelect');
    const gmSel = document.getElementById('setGroupModeSelect');
    const doneBtn = document.getElementById('setDoneBtn');
    const closeBtn = document.getElementById('settingsCloseBtn');
    const backdrop = document.getElementById('settingsBackdrop');

    langSel?.addEventListener('change', () => {
      pendingLang = langSel.value;
      updateLangPickerUI(pendingLang);
    });
    gmSel?.addEventListener('change', () => setGroupMode(gmSel.value));

    doneBtn?.addEventListener('click', () => {
      if (pendingLang && pendingLang !== getLang()) {
        setLang(pendingLang);
      }
    }, true);

    closeBtn?.addEventListener('click', resetPendingLang);
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop) resetPendingLang();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop?.classList.contains('open')) resetPendingLang();
    });

    applyStaticTranslations();
    startSimDomObserver();
    setTimeout(applyHtmlText, 0);
  }

  window.__PLAB_I18N__ = {
    DEFAULT_LANG, TOPIC_CLUSTERS, getLang, isSource, registerLanguage, loadLang, t, getGroupMode, setLang, setGroupMode,
    simTopicCluster, simTitle, simTopic, translateSubscript, translateLatex, translateText,
    translateContainerText, applyStaticTranslations
  };
  window.T = t;
  window.__t = t; // chuỗi trong mã mô phỏng

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
