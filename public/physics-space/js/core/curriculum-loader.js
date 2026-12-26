/* =====================================================================
   PhysicsSpace — KNTT 2018 Curriculum Loader & Lesson View Adapter
   (frontend/js/core/curriculum-loader.js)

   Single source of truth loader for:
     - frontend/data/kntt/grade10.json (7 chapters, 34 lessons)
     - frontend/data/kntt/grade11.json (4 chapters, 26 lessons)
     - frontend/data/kntt/grade12.json (4 chapters, 25 lessons)
   Classic <script> safe (no ES module required).
   ===================================================================== */
(function (global) {
  'use strict';

  const GRADES = ['12', '11', '10'];
  const DATA_FILES = {
    '10': 'data/kntt/grade10.json',
    '11': 'data/kntt/grade11.json',
    '12': 'data/kntt/grade12.json'
  };

  const TIER_LABELS = {
    core: 'Cốt lõi',
    visual: 'Trực quan',
    theory: 'Lý thuyết'
  };

  const state = {
    loaded: false,
    loadingPromise: null,
    grades: Object.create(null),
    lessonById: Object.create(null),
    lessonsBySimId: Object.create(null),
    activeLessonId: null,
    theoryCache: Object.create(null)
  };

  function indexGradeData(data) {
    if (!data || !Array.isArray(data.chapters)) return;
    const g = String(data.grade || '');
    state.grades[g] = data;
    for (const ch of data.chapters) {
      if (!ch || !Array.isArray(ch.lessons)) continue;
      for (const lesson of ch.lessons) {
        if (!lesson || !lesson.id) continue;
        const entry = {
          grade: g,
          gradeTitle: data.title || `Vật lí ${g}`,
          chapter: ch,
          lesson
        };
        state.lessonById[lesson.id.toLowerCase()] = entry;
        if (lesson.simId) {
          if (!state.lessonsBySimId[lesson.simId]) state.lessonsBySimId[lesson.simId] = [];
          state.lessonsBySimId[lesson.simId].push(entry);
        }
      }
    }
  }

  function loadAll() {
    if (state.loaded) return Promise.resolve(state.grades);
    if (state.loadingPromise) return state.loadingPromise;
    state.loadingPromise = Promise.all(
      GRADES.map((g) =>
        fetch(DATA_FILES[g], { cache: 'default' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    ).then((results) => {
      results.forEach((d) => { if (d) indexGradeData(d); });
      state.loaded = true;
      try {
        global.dispatchEvent(new CustomEvent('kntt:ready', { detail: { grades: state.grades } }));
      } catch (_) {}
      return state.grades;
    });
    return state.loadingPromise;
  }

  function getLesson(id) {
    if (!id) return null;
    return state.lessonById[String(id).trim().toLowerCase()] || null;
  }

  function getLessonsForSim(simId) {
    if (!simId) return [];
    return state.lessonsBySimId[simId] || [];
  }

  function getGrade(grade) {
    return state.grades[String(grade)] || null;
  }

  function getTierCounts(grade) {
    const counts = { core: 0, visual: 0, theory: 0, total: 0 };
    const targets = grade ? [state.grades[String(grade)]].filter(Boolean) : Object.values(state.grades);
    for (const gd of targets) {
      for (const ch of (gd.chapters || [])) {
        for (const l of (ch.lessons || [])) {
          counts.total++;
          if (l.tier === 'core') counts.core++;
          else if (l.tier === 'visual') counts.visual++;
          else counts.theory++;
        }
      }
    }
    return counts;
  }

  function loadTheory(lesson) {
    if (!lesson || !lesson.theoryFile) return Promise.resolve(null);
    const key = lesson.theoryFile;
    if (Object.prototype.hasOwnProperty.call(state.theoryCache, key)) {
      return Promise.resolve(state.theoryCache[key]);
    }
    return fetch(key, { cache: 'default' })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((data) => {
        state.theoryCache[key] = data;
        return data;
      });
  }

  function renderTexToHtml(tex) {
    if (!tex) return '';
    try {
      if (global.katex && typeof global.katex.renderToString === 'function') {
        return global.katex.renderToString(tex, { throwOnError: false, displayMode: false });
      }
      if (typeof global.renderOfflineTex === 'function') {
        return global.renderOfflineTex(tex);
      }
    } catch (_) {}
    const span = document.createElement('span');
    span.className = 'kntt-tex-fallback';
    span.textContent = tex;
    return span.outerHTML;
  }

  function ensureLessonBar() {
    let bar = document.getElementById('knttLessonBar');
    if (bar) return bar;
    const host = document.querySelector('.canvas-wrap') || document.querySelector('.main') || document.body;
    bar = document.createElement('section');
    bar.id = 'knttLessonBar';
    bar.className = 'kntt-lesson-bar';
    bar.setAttribute('aria-label', 'Thông tin bài học KNTT');
    if (host.firstChild) host.insertBefore(bar, host.firstChild);
    else host.appendChild(bar);
    return bar;
  }

  function hideLessonBar() {
    const bar = document.getElementById('knttLessonBar');
    if (bar) bar.classList.remove('is-open');
    state.activeLessonId = null;
  }

  function renderLessonBar() {
    // Đã ẩn thanh lý thuyết phía trên mô phỏng theo yêu cầu giao diện gọn sạch
    const bar = document.getElementById('knttLessonBar');
    if (bar) {
      bar.classList.remove('is-open');
      bar.innerHTML = '';
    }
    return;

    const topRow = document.createElement('div');
    topRow.className = 'kntt-lesson-head';

    const crumb = document.createElement('div');
    crumb.className = 'kntt-lesson-crumb';
    crumb.textContent = `Lớp ${grade} / ${chapter.title} / Bài ${lesson.number}. ${lesson.title}`;
    topRow.appendChild(crumb);

    const badgeWrap = document.createElement('div');
    badgeWrap.className = 'kntt-lesson-badges';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'kntt-lesson-collapse';
    closeBtn.title = 'Thu gọn thanh bài học';
    closeBtn.setAttribute('aria-label', 'Thu gọn thanh bài học');
    closeBtn.textContent = 'Ẩn';
    closeBtn.addEventListener('click', () => bar.classList.toggle('is-compact'));
    badgeWrap.appendChild(closeBtn);

    topRow.appendChild(badgeWrap);
    bar.appendChild(topRow);

    const bodyRow = document.createElement('div');
    bodyRow.className = 'kntt-lesson-body';

    if (theoryData && theoryData.summary) {
      const summary = document.createElement('p');
      summary.className = 'kntt-lesson-summary';
      summary.textContent = theoryData.summary;
      bodyRow.appendChild(summary);
    }

    if (Array.isArray(lesson.formulas) && lesson.formulas.length > 0) {
      const fList = document.createElement('div');
      fList.className = 'kntt-formula-list';
      for (const tex of lesson.formulas) {
        const chip = document.createElement('span');
        chip.className = 'kntt-formula-chip';
        chip.innerHTML = renderTexToHtml(tex);
        fList.appendChild(chip);
      }
      bodyRow.appendChild(fList);
    }

    if (Array.isArray(lesson.relatedSimIds) && lesson.relatedSimIds.length > 0) {
      const rel = document.createElement('div');
      rel.className = 'kntt-related-sims';
      const lbl = document.createElement('span');
      lbl.className = 'kntt-related-label';
      lbl.textContent = 'Liên quan:';
      rel.appendChild(lbl);
      for (const rid of lesson.relatedSimIds) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kntt-related-btn';
        btn.textContent = (typeof global.__getSimTitleById__ === 'function')
          ? global.__getSimTitleById__(rid)
          : rid;
        btn.addEventListener('click', () => {
          if (typeof global.__openSimById__ === 'function') global.__openSimById__(rid);
        });
        rel.appendChild(btn);
      }
      bodyRow.appendChild(rel);
    }

    bar.appendChild(bodyRow);
    bar.classList.add('is-open');
    bar.classList.remove('is-compact');
  }

  function openLesson(baiId, urlGetParam) {
    const entry = getLesson(baiId);
    if (!entry) {
      if (!state.loaded) {
        loadAll().then(() => {
          if (getLesson(baiId)) openLesson(baiId, urlGetParam);
        });
      }
      return false;
    }
    const { lesson } = entry;
    state.activeLessonId = lesson.id;

    const targetSim = lesson.simId || (Array.isArray(lesson.relatedSimIds) ? lesson.relatedSimIds[0] : null);
    if (targetSim && typeof global.__openSimById__ === 'function') {
      global.__openSimById__(targetSim);
    }

    if (typeof global.__setRouteHash__ === 'function') {
      global.__setRouteHash__('bai=' + lesson.id);
    }

    renderLessonBar(entry, null);
    loadTheory(lesson).then((theoryData) => {
      if (state.activeLessonId === lesson.id && theoryData) {
        renderLessonBar(entry, theoryData);
      }
    });
    return true;
  }

  global.__KNTT_OPEN_LESSON__ = openLesson;

  global.CurriculumKNTT = {
    GRADES,
    TIER_LABELS,
    loadAll,
    isLoaded: () => state.loaded,
    getGrade,
    getLesson,
    getLessonsForSim,
    getTierCounts,
    getActiveLessonId: () => state.activeLessonId,
    openLesson,
    hideLessonBar
  };

  // Preload curriculum index in background right after script load
  if (typeof global.fetch === 'function') {
    loadAll();
  }
})(window);
