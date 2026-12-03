(() => {
  'use strict';

  const STORAGE_KEY = 'nto_abp_prep_v1';
  const STAGES = window.NTO_STAGES || [];
  const LESSONS = window.NTO_LESSONS || {};
  const TASKS = window.NTO_TASKS || [];
  const CHEATS = window.NTO_CHEATSHEET || [];

  const ALL_PLAN_IDS = new Set();
  const INF_PLAN_IDS = new Set();
  const MATH_PLAN_IDS = new Set();
  for (const s of STAGES) {
    for (const it of s.items) {
      ALL_PLAN_IDS.add(it.id);
      if (it.subject === 'inf') INF_PLAN_IDS.add(it.id);
      else MATH_PLAN_IDS.add(it.id);
    }
  }
  const ALL_TASK_IDS = new Set(TASKS.map((t) => t.id));
  const INF_TASK_IDS = new Set(TASKS.filter((t) => t.subject === 'inf').map((t) => t.id));
  const MATH_TASK_IDS = new Set(TASKS.filter((t) => t.subject === 'math').map((t) => t.id));

  const state = loadState();
  const ui = {
    tab: 'plan',
    planSubj: 'all',
    hideDone: false,
    taskStage: 'all',
    taskSubj: 'all',
    taskDiff: 'all',
    taskStatus: 'all',
    taskSearch: '',
    cheatSubj: 'all',
    cheatSearch: '',
    activeLessonId: null,
    peer: null,
    timerPresetMins: 45,
    timerSecondsLeft: 45 * 60,
    timerRunning: false,
    timerInterval: null
  };

  function defaultState() {
    return {
      name: 'Я',
      theme: 'light',
      checkedPlan: [],
      solvedTasks: [],
      notes: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const p = JSON.parse(raw);
      return sanitizeUserData(p);
    } catch {
      return defaultState();
    }
  }

  function sanitizeUserData(raw) {
    const def = defaultState();
    if (!raw || typeof raw !== 'object') return def;
    const checkedPlan = Array.isArray(raw.checkedPlan)
      ? [...new Set(raw.checkedPlan.filter((id) => ALL_PLAN_IDS.has(id)))]
      : [];
    const solvedTasks = Array.isArray(raw.solvedTasks)
      ? [...new Set(raw.solvedTasks.filter((id) => ALL_TASK_IDS.has(id)))]
      : [];
    const notes = {};
    if (raw.notes && typeof raw.notes === 'object') {
      for (const [k, v] of Object.entries(raw.notes)) {
        if (ALL_TASK_IDS.has(k) && typeof v === 'string' && v.trim()) {
          notes[k] = v.slice(0, 1500);
        }
      }
    }
    return {
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 24) : 'Я',
      theme: raw.theme === 'dark' ? 'dark' : 'light',
      checkedPlan,
      solvedTasks,
      notes
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // UTF-8 safe URL-safe Base64
  function encodeShareCode(dataObj) {
    const payload = {
      v: 1,
      n: dataObj.name || 'Участник',
      p: dataObj.checkedPlan || [],
      t: dataObj.solvedTasks || []
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeShareInput(str) {
    const trimmed = (str || '').trim();
    if (!trimmed) throw new Error('Пустое поле');
    let rawInput = trimmed;
    const hashIdx = rawInput.indexOf('#share=');
    if (hashIdx !== -1) rawInput = rawInput.slice(hashIdx + 7).trim();

    if (rawInput.startsWith('{')) {
      const parsed = JSON.parse(rawInput);
      return sanitizeUserData(parsed);
    }

    const b64 = rawInput.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (parsed && Array.isArray(parsed.p) && Array.isArray(parsed.t)) {
      return sanitizeUserData({ name: parsed.n, checkedPlan: parsed.p, solvedTasks: parsed.t });
    }
    return sanitizeUserData(parsed);
  }

  function calcStats(data) {
    const planSet = new Set(data.checkedPlan);
    const taskSet = new Set(data.solvedTasks);
    const infTopics = [...INF_PLAN_IDS].filter((id) => planSet.has(id)).length;
    const mathTopics = [...MATH_PLAN_IDS].filter((id) => planSet.has(id)).length;
    const infTasks = [...INF_TASK_IDS].filter((id) => taskSet.has(id)).length;
    const mathTasks = [...MATH_TASK_IDS].filter((id) => taskSet.has(id)).length;

    const totalDone = infTopics + mathTopics + infTasks + mathTasks;
    const totalAll = ALL_PLAN_IDS.size + ALL_TASK_IDS.size;
    const infDone = infTopics + infTasks;
    const infAll = INF_PLAN_IDS.size + INF_TASK_IDS.size;
    const mathDone = mathTopics + mathTasks;
    const mathAll = MATH_PLAN_IDS.size + MATH_TASK_IDS.size;

    return {
      totalDone,
      totalAll,
      totalPct: Math.round((totalDone / totalAll) * 100),
      infTopics,
      infTasks,
      infPct: Math.round((infDone / infAll) * 100),
      mathTopics,
      mathTasks,
      mathPct: Math.round((mathDone / mathAll) * 100)
    };
  }

  function renderDashboard() {
    const st = calcStats(state);
    document.getElementById('kpiTotalPct').textContent = `${st.totalPct}%`;
    document.getElementById('kpiTotalBar').style.width = `${st.totalPct}%`;
    document.getElementById('kpiTotalMeta').textContent = `${st.totalDone} из ${st.totalAll} пунктов (темы + задачи)`;

    document.getElementById('kpiInfPct').textContent = `${st.infPct}%`;
    document.getElementById('kpiInfBar').style.width = `${st.infPct}%`;
    document.getElementById('kpiInfMeta').textContent = `${st.infTopics}/${INF_PLAN_IDS.size} тем · ${st.infTasks}/${INF_TASK_IDS.size} задач`;

    document.getElementById('kpiMathPct').textContent = `${st.mathPct}%`;
    document.getElementById('kpiMathBar').style.width = `${st.mathPct}%`;
    document.getElementById('kpiMathMeta').textContent = `${st.mathTopics}/${MATH_PLAN_IDS.size} тем · ${st.mathTasks}/${MATH_TASK_IDS.size} задач`;

    const peerBanner = document.getElementById('peerBanner');
    const peerStats = document.getElementById('peerStats');
    if (ui.peer) {
      const ps = calcStats(ui.peer);
      peerBanner.hidden = false;
      peerStats.innerHTML =
        `<strong>Сравнение с сокомандником (${escapeHtml(ui.peer.name)}):</strong>` +
        `<span class="tabular">Общий: <b>${st.totalPct}%</b> vs <b>${ps.totalPct}%</b></span>` +
        `<span class="tabular">Информатика: <b>${st.infPct}%</b> vs <b>${ps.infPct}%</b></span>` +
        `<span class="tabular">Математика: <b>${st.mathPct}%</b> vs <b>${ps.mathPct}%</b></span>`;
    } else {
      peerBanner.hidden = true;
      peerStats.innerHTML = '';
    }
  }

  function renderPlan() {
    const container = document.getElementById('planContainer');
    const mySet = new Set(state.checkedPlan);
    const peerSet = ui.peer ? new Set(ui.peer.checkedPlan) : null;

    let html = '';
    for (const stage of STAGES) {
      const doneInStage = stage.items.filter((it) => mySet.has(it.id)).length;
      const visibleItems = stage.items.filter((it) => {
        if (ui.planSubj !== 'all' && it.subject !== ui.planSubj) return false;
        if (ui.hideDone && mySet.has(it.id)) return false;
        return true;
      });

      const itemsHtml = visibleItems.length
        ? visibleItems.map((it) => {
            const isDone = mySet.has(it.id);
            const peerDone = peerSet && peerSet.has(it.id);
            const lesson = LESSONS[it.id];
            const readTime = lesson ? lesson.readTime : '5 мин';
            return `
              <div class="check-item ${isDone ? 'is-done' : ''}" data-plan-id="${it.id}">
                <label class="check-toggle" aria-label="Отметить тему ${escapeHtml(it.title)}">
                  <input class="check-box" type="checkbox" ${isDone ? 'checked' : ''} data-toggle-plan="${it.id}">
                </label>
                <div class="check-body">
                  <div class="check-meta">
                    <span class="subj-pill ${it.subject === 'inf' ? 'is-inf' : 'is-math'}">${escapeHtml(it.code)}</span>
                    ${peerDone ? `<span class="peer-badge">✓ ${escapeHtml(ui.peer.name)}</span>` : ''}
                  </div>
                  <button class="check-title-btn" type="button" data-open-lesson="${it.id}">${escapeHtml(it.title)}</button>
                  <p class="check-desc">${escapeHtml(it.desc)}</p>
                  <div class="check-foot">
                    <span class="lesson-time">⏱ ${escapeHtml(readTime)}</span>
                    <button class="btn btn-sm lesson-open-btn" type="button" data-open-lesson="${it.id}">Изучить тему →</button>
                  </div>
                </div>
              </div>`;
          }).join('')
        : `<p class="dash-sub">Все пункты этапа по текущему фильтру уже выполнены.</p>`;

      const gotoLabel = ui.planSubj === 'inf'
        ? 'Задачи этапа (Python) →'
        : ui.planSubj === 'math'
          ? 'Задачи этапа (Математика) →'
          : 'Задачи этапа →';

      html += `
        <article class="stage-card">
          <div class="stage-head">
            <div>
              <div class="stage-period">${escapeHtml(stage.code)} · ${escapeHtml(stage.period)}</div>
              <h2 class="stage-title">${escapeHtml(stage.title)}</h2>
              <p class="stage-goal">${escapeHtml(stage.goal)}</p>
            </div>
            <div class="stage-right">
              <span class="stage-counter tabular">${doneInStage} / ${stage.items.length}</span>
              <button class="btn btn-sm" type="button" data-goto-stage="${stage.id}">${gotoLabel}</button>
            </div>
          </div>
          <div class="check-grid">${itemsHtml}</div>
        </article>`;
    }
    container.innerHTML = html;
  }

  function getPlanFlatList() {
    const list = [];
    for (const st of STAGES) {
      for (const it of st.items) {
        if (ui.planSubj !== 'all' && it.subject !== ui.planSubj) continue;
        list.push({ stage: st, item: it });
      }
    }
    return list;
  }

  function findTopicInfo(topicId) {
    for (const st of STAGES) {
      const item = st.items.find((x) => x.id === topicId);
      if (item) return { stage: st, item };
    }
    return null;
  }

  function renderLessonCodeBlock(codeStr, copyKey) {
    const langLabel = codeStr.trim().startsWith('--') ? 'SQL' : 'Python 3';
    return `
      <div class="code-block">
        <div class="spoiler-head" style="color:#9aa7bd">
          <span>${langLabel}</span>
          <button class="btn btn-sm" type="button" data-copy-lesson-code="${escapeHtml(copyKey)}">Копировать</button>
        </div>
        <pre><code>${escapeHtml(codeStr)}</code></pre>
      </div>`;
  }

  function openLesson(topicId) {
    const info = findTopicInfo(topicId);
    const lesson = LESSONS[topicId];
    if (!info || !lesson) return;
    ui.activeLessonId = topicId;

    const { stage, item } = info;
    const isDone = new Set(state.checkedPlan).has(topicId);

    document.getElementById('lessonHeaderMeta').innerHTML = `
      <span class="subj-pill ${item.subject === 'inf' ? 'is-inf' : 'is-math'}">${escapeHtml(item.code)}</span>
      <span class="meta-pill">${escapeHtml(stage.code)} · ${escapeHtml(lesson.readTime)}</span>`;
    document.getElementById('lessonModalTitle').textContent = item.title;

    const sectionsHtml = (lesson.sections || []).map((sec, idx) => {
      const formulasHtml = sec.formulas ? `
        <div class="math-list" style="margin-top:10px">
          ${sec.formulas.map((f) => `
            <div class="math-box">
              <div class="math-label">${escapeHtml(f.label)}</div>
              <div class="math-expr">${f.expr}</div>
            </div>`).join('')}
        </div>` : '';
      const codeHtml = sec.code ? renderLessonCodeBlock(sec.code, `sec-${idx}`) : '';
      return `
        <section class="lesson-sec">
          <h3>${escapeHtml(sec.heading)}</h3>
          ${sec.body || ''}
          ${formulasHtml}
          ${codeHtml}
        </section>`;
    }).join('');

    const ex = lesson.example;
    const exampleHtml = ex ? `
      <section class="lesson-example">
        <h3>${escapeHtml(ex.title)}</h3>
        ${ex.body || ''}
        ${ex.code ? renderLessonCodeBlock(ex.code, 'example') : ''}
      </section>` : '';

    const pitfallsHtml = (lesson.pitfalls && lesson.pitfalls.length) ? `
      <section class="lesson-pitfalls">
        <h3>Частые ошибки и ловушки</h3>
        <ul>${lesson.pitfalls.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
      </section>` : '';

    const quizHtml = lesson.quiz ? `
      <section class="lesson-quiz">
        <h3>Самопроверка</h3>
        <p>${escapeHtml(lesson.quiz.question)}</p>
        <button class="btn btn-sm" type="button" data-toggle-quiz="1">Показать ответ</button>
        <div class="lesson-quiz-ans" id="lessonQuizAns" hidden>${escapeHtml(lesson.quiz.answer)}</div>
      </section>` : '';

    const bodyEl = document.getElementById('lessonModalBody');
    bodyEl.innerHTML = `
      <p class="lesson-lead">${lesson.lead}</p>
      ${sectionsHtml}
      ${exampleHtml}
      ${pitfallsHtml}
      ${quizHtml}`;
    bodyEl.scrollTop = 0;

    const doneBtn = document.getElementById('lessonToggleDoneBtn');
    doneBtn.textContent = isDone ? '✓ Тема пройдена (снять)' : 'Отметить пройденной';
    doneBtn.classList.toggle('solve-btn', isDone);
    doneBtn.classList.toggle('is-solved', isDone);

    const flat = getPlanFlatList();
    const pos = flat.findIndex((x) => x.item.id === topicId);
    const prevBtn = document.getElementById('lessonPrevBtn');
    const nextBtn = document.getElementById('lessonNextBtn');
    prevBtn.disabled = pos <= 0;
    nextBtn.disabled = pos === -1 || pos >= flat.length - 1;
    prevBtn.dataset.targetId = pos > 0 ? flat[pos - 1].item.id : '';
    nextBtn.dataset.targetId = pos >= 0 && pos < flat.length - 1 ? flat[pos + 1].item.id : '';

    document.getElementById('lessonModal').hidden = false;
  }

  function diffClass(diff) {
    if (diff === 'Базовый') return 'diff-base';
    if (diff === 'Средний') return 'diff-mid';
    return 'diff-final';
  }

  function renderTasks() {
    const container = document.getElementById('tasksContainer');
    const solvedSet = new Set(state.solvedTasks);
    const peerSet = ui.peer ? new Set(ui.peer.solvedTasks) : null;
    const q = ui.taskSearch.trim().toLowerCase();

    const filtered = TASKS.filter((t) => {
      if (ui.taskStage !== 'all' && String(t.stage) !== ui.taskStage) return false;
      if (ui.taskSubj !== 'all' && t.subject !== ui.taskSubj) return false;
      if (ui.taskDiff !== 'all' && t.difficulty !== ui.taskDiff) return false;
      const isSolved = solvedSet.has(t.id);
      if (ui.taskStatus === 'todo' && isSolved) return false;
      if (ui.taskStatus === 'solved' && !isSolved) return false;
      if (q) {
        const hay = `${t.title} ${t.topic} ${t.statement}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1/-1">По выбранным фильтрам задач не найдено. Попробуйте сбросить фильтры.</div>`;
      return;
    }

    container.innerHTML = filtered.map((t) => {
      const isSolved = solvedSet.has(t.id);
      const peerSolved = peerSet && peerSet.has(t.id);
      const noteVal = state.notes[t.id] || '';
      const ioHtml = t.subject === 'inf' ? `
        <div class="task-statement">
          <p><strong>Ввод:</strong> ${t.inputFormat}</p>
          <p><strong>Вывод:</strong> ${t.outputFormat}</p>
        </div>
        <div class="io-grid">
          <div class="io-box"><div class="io-label">Пример ввода</div><pre class="io-pre">${escapeHtml(t.sampleInput)}</pre></div>
          <div class="io-box"><div class="io-label">Пример вывода</div><pre class="io-pre">${escapeHtml(t.sampleOutput)}</pre></div>
        </div>` : '';

      const codeHtml = t.solutionCode ? `
        <div class="code-block">
          <div class="spoiler-head" style="color:#9aa7bd">
            <span>Python 3</span>
            <button class="btn btn-sm" type="button" data-copy-task="${t.id}">Копировать код</button>
          </div>
          <pre><code>${escapeHtml(t.solutionCode)}</code></pre>
        </div>` : '';

      return `
        <article class="task-card ${isSolved ? 'is-solved' : ''}">
          <div class="task-badges">
            <span class="subj-pill ${t.subject === 'inf' ? 'is-inf' : 'is-math'}">${t.subject === 'inf' ? 'Python' : 'Математика'}</span>
            <span class="diff-pill ${diffClass(t.difficulty)}">${escapeHtml(t.difficulty)}</span>
            <span class="meta-pill">Этап ${t.stage} · ${escapeHtml(t.time)}</span>
            <span class="meta-pill">${escapeHtml(t.topic)}</span>
            ${peerSolved ? `<span class="peer-badge">✓ ${escapeHtml(ui.peer.name)}</span>` : ''}
          </div>
          <h3 class="task-title">${escapeHtml(t.title)}</h3>
          <div class="task-statement">${t.statement}</div>
          ${ioHtml}
          <div class="task-controls">
            <button class="btn btn-sm solve-btn ${isSolved ? 'is-solved' : ''}" type="button" data-toggle-solve="${t.id}">
              ${isSolved ? '✓ Решено' : 'Отметить решённой'}
            </button>
            <button class="btn btn-sm" type="button" data-toggle-spoiler="h1-${t.id}">Подсказка 1</button>
            <button class="btn btn-sm" type="button" data-toggle-spoiler="h2-${t.id}">Подсказка 2</button>
            <button class="btn btn-sm" type="button" data-toggle-spoiler="sol-${t.id}">Разбор</button>
            <button class="btn btn-sm btn-ghost" type="button" data-toggle-spoiler="note-${t.id}">${noteVal ? 'Заметка ●' : 'Заметка'}</button>
          </div>
          <div class="spoiler-box" id="h1-${t.id}" hidden><div class="spoiler-head">Подсказка 1</div>${t.hint1}</div>
          <div class="spoiler-box" id="h2-${t.id}" hidden><div class="spoiler-head">Подсказка 2</div>${t.hint2}</div>
          <div class="spoiler-box" id="sol-${t.id}" hidden><div class="spoiler-head">Разбор и эталон</div>${t.solutionText}${codeHtml}</div>
          <div class="spoiler-box" id="note-${t.id}" hidden>
            <div class="spoiler-head">Личная заметка / разбор ошибки (сохраняется автоматически)</div>
            <textarea class="note-area" data-note-id="${t.id}" placeholder="Запиши идею или ошибку, чтобы не повторить на финале...">${escapeHtml(noteVal)}</textarea>
          </div>
        </article>`;
    }).join('');
  }

  function renderCheatsheet() {
    const container = document.getElementById('cheatContainer');
    const q = ui.cheatSearch.trim().toLowerCase();
    const filtered = CHEATS.filter((c) => {
      if (ui.cheatSubj !== 'all' && c.subject !== ui.cheatSubj) return false;
      if (q) {
        const fText = (c.formulas || []).map((f) => `${f.label} ${f.expr}`).join(' ');
        const sText = (c.steps || []).join(' ');
        const hay = `${c.title} ${c.tag} ${c.when} ${c.code || ''} ${c.formula || ''} ${fText} ${sText} ${c.tip || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1/-1">Ничего не найдено по запросу.</div>`;
      return;
    }

    container.innerHTML = filtered.map((c) => {
      let body = '';
      if (c.code) {
        body = `
          <div class="code-block">
            <div class="spoiler-head" style="color:#9aa7bd">
              <span>Python</span>
              <button class="btn btn-sm" type="button" data-copy-cheat="${c.id}">Копировать</button>
            </div>
            <pre><code>${escapeHtml(c.code)}</code></pre>
          </div>`;
      } else if (c.formulas) {
        const boxes = c.formulas.map((f) => `
          <div class="math-box">
            <div class="math-label">${escapeHtml(f.label)}</div>
            <div class="math-expr">${f.expr}</div>
          </div>`).join('');
        const stepsHtml = c.steps
          ? `<ol class="math-steps">${c.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>`
          : '';
        const tipHtml = c.tip ? `<div class="math-tip">${escapeHtml(c.tip)}</div>` : '';
        body = `<div class="math-list">${boxes}${stepsHtml}${tipHtml}</div>`;
      } else {
        body = `<div class="cheat-formula">${c.formula || ''}</div>`;
      }

      return `
        <article class="cheat-card">
          <div class="task-badges">
            <span class="subj-pill ${c.subject === 'inf' ? 'is-inf' : 'is-math'}">${c.subject === 'inf' ? 'Python' : 'Математика'}</span>
            <span class="meta-pill">${escapeHtml(c.tag)}</span>
            <span class="meta-pill">${escapeHtml(c.complexity)}</span>
          </div>
          <h3 class="task-title">${escapeHtml(c.title)}</h3>
          <p class="cheat-when"><strong>Когда применять:</strong> ${escapeHtml(c.when)}</p>
          ${body}
        </article>`;
    }).join('');
  }

  function switchTab(tabName) {
    ui.tab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tabName));
    });
    document.getElementById('panel-plan').hidden = tabName !== 'plan';
    document.getElementById('panel-tasks').hidden = tabName !== 'tasks';
    document.getElementById('panel-cheatsheet').hidden = tabName !== 'cheatsheet';
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('themeToggleBtn').textContent = state.theme === 'dark' ? 'Светлая' : 'Тёмная';
    saveState();
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimer() {
    const txt = formatTime(ui.timerSecondsLeft);
    document.getElementById('headerTimerText').textContent = txt;
    document.getElementById('modalTimerText').textContent = txt;
    document.getElementById('openTimerBtn').classList.toggle('is-running', ui.timerRunning);
    document.getElementById('timerStartPauseBtn').textContent = ui.timerRunning ? 'Пауза' : 'Старт';
  }

  function setTimerPreset(mins) {
    clearInterval(ui.timerInterval);
    ui.timerRunning = false;
    ui.timerPresetMins = mins;
    ui.timerSecondsLeft = mins * 60;
    renderTimer();
  }

  function toggleTimer() {
    if (ui.timerRunning) {
      clearInterval(ui.timerInterval);
      ui.timerRunning = false;
      renderTimer();
      return;
    }
    if (ui.timerSecondsLeft <= 0) ui.timerSecondsLeft = ui.timerPresetMins * 60;
    ui.timerRunning = true;
    renderTimer();
    ui.timerInterval = setInterval(() => {
      if (ui.timerSecondsLeft > 0) {
        ui.timerSecondsLeft -= 1;
        renderTimer();
      } else {
        clearInterval(ui.timerInterval);
        ui.timerRunning = false;
        renderTimer();
      }
    }, 1000);
  }

  function copyText(text, btn) {
    const prev = btn ? btn.textContent : '';
    const done = () => {
      if (!btn) return;
      btn.textContent = 'Скопировано';
      setTimeout(() => { btn.textContent = prev; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
    if (cb) cb();
  }

  function openSyncModal() {
    document.getElementById('exportCodeBox').value = encodeShareCode(state);
    document.getElementById('syncStatusMsg').textContent = '';
    document.getElementById('syncStatusMsg').classList.remove('is-err');
    document.getElementById('syncModal').hidden = false;
  }

  function setSyncStatus(msg, isErr) {
    const el = document.getElementById('syncStatusMsg');
    el.textContent = msg;
    el.classList.toggle('is-err', Boolean(isErr));
  }

  function checkShareHashOnLoad() {
    if (!location.hash || !location.hash.startsWith('#share=')) return;
    try {
      const code = location.hash.slice(7);
      const peer = decodeShareInput(code);
      ui.peer = peer;
      history.replaceState(null, '', location.pathname + location.search);
    } catch {
      // Ignore malformed share hash
    }
  }

  function bindEvents() {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.getElementById('brandLink').addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('plan');
    });

    const nameInput = document.getElementById('profileNameInput');
    nameInput.value = state.name;
    nameInput.addEventListener('input', () => {
      state.name = nameInput.value.trim().slice(0, 24) || 'Я';
      saveState();
    });

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // Plan filters & checkboxes
    document.querySelectorAll('[data-plan-subj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.planSubj = btn.dataset.planSubj;
        document.querySelectorAll('[data-plan-subj]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderPlan();
      });
    });

    document.getElementById('hideDoneToggle').addEventListener('change', (e) => {
      ui.hideDone = e.target.checked;
      renderPlan();
    });

    document.getElementById('planContainer').addEventListener('change', (e) => {
      const id = e.target.dataset.togglePlan;
      if (!id) return;
      const set = new Set(state.checkedPlan);
      if (e.target.checked) set.add(id);
      else set.delete(id);
      state.checkedPlan = [...set];
      saveState();
      renderDashboard();
      renderPlan();
    });

    document.getElementById('planContainer').addEventListener('click', (e) => {
      const lessonBtn = e.target.closest('[data-open-lesson]');
      if (lessonBtn) {
        openLesson(lessonBtn.dataset.openLesson);
        return;
      }
      const gotoBtn = e.target.closest('[data-goto-stage]');
      if (!gotoBtn) return;
      ui.taskStage = String(gotoBtn.dataset.gotoStage);
      ui.taskSubj = ui.planSubj;
      ui.taskDiff = 'all';
      ui.taskStatus = 'all';
      ui.taskSearch = '';
      document.getElementById('taskStageSelect').value = ui.taskStage;
      document.getElementById('taskSubjSelect').value = ui.taskSubj;
      document.getElementById('taskDiffSelect').value = ui.taskDiff;
      document.getElementById('taskStatusSelect').value = ui.taskStatus;
      document.getElementById('taskSearchInput').value = '';
      switchTab('tasks');
      renderTasks();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Tasks filters & actions
    document.getElementById('taskStageSelect').addEventListener('change', (e) => { ui.taskStage = e.target.value; renderTasks(); });
    document.getElementById('taskSubjSelect').addEventListener('change', (e) => { ui.taskSubj = e.target.value; renderTasks(); });
    document.getElementById('taskDiffSelect').addEventListener('change', (e) => { ui.taskDiff = e.target.value; renderTasks(); });
    document.getElementById('taskStatusSelect').addEventListener('change', (e) => { ui.taskStatus = e.target.value; renderTasks(); });
    document.getElementById('taskSearchInput').addEventListener('input', (e) => { ui.taskSearch = e.target.value; renderTasks(); });

    const tasksContainer = document.getElementById('tasksContainer');
    tasksContainer.addEventListener('click', (e) => {
      const solveBtn = e.target.closest('[data-toggle-solve]');
      if (solveBtn) {
        const id = solveBtn.dataset.toggleSolve;
        const set = new Set(state.solvedTasks);
        if (set.has(id)) set.delete(id);
        else set.add(id);
        state.solvedTasks = [...set];
        saveState();
        renderDashboard();
        renderTasks();
        return;
      }
      const spBtn = e.target.closest('[data-toggle-spoiler]');
      if (spBtn) {
        const target = document.getElementById(spBtn.dataset.toggleSpoiler);
        if (target) target.hidden = !target.hidden;
        return;
      }
      const copyBtn = e.target.closest('[data-copy-task]');
      if (copyBtn) {
        const task = TASKS.find((x) => x.id === copyBtn.dataset.copyTask);
        if (task && task.solutionCode) copyText(task.solutionCode, copyBtn);
      }
    });

    tasksContainer.addEventListener('input', (e) => {
      const noteId = e.target.dataset.noteId;
      if (!noteId) return;
      const val = e.target.value;
      if (val.trim()) state.notes[noteId] = val.slice(0, 1500);
      else delete state.notes[noteId];
      saveState();
    });

    // Cheatsheet filters & copy
    document.querySelectorAll('[data-cheat-subj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.cheatSubj = btn.dataset.cheatSubj;
        document.querySelectorAll('[data-cheat-subj]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCheatsheet();
      });
    });

    document.getElementById('cheatSearchInput').addEventListener('input', (e) => {
      ui.cheatSearch = e.target.value;
      renderCheatsheet();
    });

    document.getElementById('cheatContainer').addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-copy-cheat]');
      if (!copyBtn) return;
      const item = CHEATS.find((x) => x.id === copyBtn.dataset.copyCheat);
      if (item && item.code) copyText(item.code, copyBtn);
    });

    // Peer & Sync modal
    document.getElementById('openSyncBtn').addEventListener('click', openSyncModal);
    document.getElementById('closeSyncBtn').addEventListener('click', () => { document.getElementById('syncModal').hidden = true; });
    document.getElementById('syncModal').addEventListener('click', (e) => {
      if (e.target.id === 'syncModal') document.getElementById('syncModal').hidden = true;
    });

    document.getElementById('copyCodeBtn').addEventListener('click', (e) => {
      copyText(document.getElementById('exportCodeBox').value, e.target);
    });

    document.getElementById('copyShareLinkBtn').addEventListener('click', (e) => {
      const code = document.getElementById('exportCodeBox').value;
      if (location.protocol === 'file:') {
        copyText(code, e.target);
        setSyncStatus('Сайт открыт локально (file://) — скопирован код прогресса. После публикации на хостинг кнопка будет копировать готовую URL-ссылку.', false);
        return;
      }
      const url = `${location.origin}${location.pathname}#share=${code}`;
      copyText(url, e.target);
      setSyncStatus('Ссылка с твоим прогрессом скопирована — отправь её сокоманднику.', false);
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nto-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('comparePeerBtn').addEventListener('click', () => {
      try {
        const peer = decodeShareInput(document.getElementById('importCodeBox').value);
        ui.peer = peer;
        renderDashboard();
        renderPlan();
        renderTasks();
        setSyncStatus(`Режим сравнения включён: показан прогресс игрока «${peer.name}».`, false);
      } catch {
        setSyncStatus('Не удалось прочитать код или JSON. Проверьте вставленную строку.', true);
      }
    });

    document.getElementById('overwriteMineBtn').addEventListener('click', () => {
      try {
        const restored = decodeShareInput(document.getElementById('importCodeBox').value);
        state.name = restored.name;
        state.checkedPlan = restored.checkedPlan;
        state.solvedTasks = restored.solvedTasks;
        if (Object.keys(restored.notes).length) state.notes = restored.notes;
        document.getElementById('profileNameInput').value = state.name;
        saveState();
        renderDashboard();
        renderPlan();
        renderTasks();
        setSyncStatus('Твой прогресс успешно восстановлен из кода.', false);
      } catch {
        setSyncStatus('Не удалось прочитать код или JSON. Проверьте вставленную строку.', true);
      }
    });

    document.getElementById('clearPeerBtn').addEventListener('click', () => {
      ui.peer = null;
      renderDashboard();
      renderPlan();
      renderTasks();
    });

    // Timer modal
    document.getElementById('openTimerBtn').addEventListener('click', () => { document.getElementById('timerModal').hidden = false; });
    document.getElementById('closeTimerBtn').addEventListener('click', () => { document.getElementById('timerModal').hidden = true; });
    document.getElementById('timerModal').addEventListener('click', (e) => {
      if (e.target.id === 'timerModal') document.getElementById('timerModal').hidden = true;
    });
    document.querySelectorAll('.timer-preset').forEach((btn) => {
      btn.addEventListener('click', () => setTimerPreset(Number(btn.dataset.mins)));
    });
    document.getElementById('timerStartPauseBtn').addEventListener('click', toggleTimer);
    document.getElementById('timerResetBtn').addEventListener('click', () => setTimerPreset(ui.timerPresetMins));

    // Lesson reader modal
    document.getElementById('closeLessonBtn').addEventListener('click', () => {
      document.getElementById('lessonModal').hidden = true;
    });
    document.getElementById('lessonModal').addEventListener('click', (e) => {
      if (e.target.id === 'lessonModal') document.getElementById('lessonModal').hidden = true;
    });
    document.getElementById('lessonPrevBtn').addEventListener('click', (e) => {
      if (e.currentTarget.dataset.targetId) openLesson(e.currentTarget.dataset.targetId);
    });
    document.getElementById('lessonNextBtn').addEventListener('click', (e) => {
      if (e.currentTarget.dataset.targetId) openLesson(e.currentTarget.dataset.targetId);
    });
    document.getElementById('lessonToggleDoneBtn').addEventListener('click', () => {
      const id = ui.activeLessonId;
      if (!id) return;
      const set = new Set(state.checkedPlan);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      state.checkedPlan = [...set];
      saveState();
      renderDashboard();
      renderPlan();
      openLesson(id);
    });
    document.getElementById('lessonModalBody').addEventListener('click', (e) => {
      const quizBtn = e.target.closest('[data-toggle-quiz]');
      if (quizBtn) {
        const ans = document.getElementById('lessonQuizAns');
        if (ans) {
          ans.hidden = !ans.hidden;
          quizBtn.textContent = ans.hidden ? 'Показать ответ' : 'Скрыть ответ';
        }
        return;
      }
      const copyBtn = e.target.closest('[data-copy-lesson-code]');
      if (copyBtn && ui.activeLessonId) {
        const lesson = LESSONS[ui.activeLessonId];
        const key = copyBtn.dataset.copyLessonCode;
        let code = '';
        if (key === 'example' && lesson && lesson.example) code = lesson.example.code || '';
        else if (key.startsWith('sec-') && lesson) {
          const idx = Number(key.slice(4));
          code = lesson.sections[idx] ? lesson.sections[idx].code || '' : '';
        }
        if (code) copyText(code, copyBtn);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('syncModal').hidden = true;
        document.getElementById('timerModal').hidden = true;
        document.getElementById('lessonModal').hidden = true;
      }
    });
  }

  checkShareHashOnLoad();
  applyTheme(state.theme);
  bindEvents();
  renderTimer();
  renderDashboard();
  renderPlan();
  renderTasks();
  renderCheatsheet();
})();
