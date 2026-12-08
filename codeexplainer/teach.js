/* Teaching layer: the guided path, the term dictionary, and the small
   definition popover that opens when a term is mentioned inside a figure.
   initTeach() is called from app.js after esc() and highlight() exist. */

const LEARN_STORAGE_KEY = 'hf-security-learn-v1';

let learnDone = loadLearnProgress();
let glossCat = 'all';
let glossQuery = '';

/* ---------- lookups ---------- */

function sectionById(id) {
  return SECTIONS.find((section) => section.id === id);
}

function termById(id) {
  return GLOSSARY_TERMS.find((term) => term.id === id);
}

function gymById(id) {
  return GYM_CHALLENGES.find((challenge) => challenge.id === id);
}

function glossaryCategory(id) {
  return GLOSSARY_CATEGORIES.find((category) => category.id === id);
}

function glossarySearchText(term) {
  return [
    term.term,
    term.full,
    term.short,
    term.plain,
    term.here,
    glossaryCategory(term.cat)?.label,
  ].filter(Boolean).join(' ').toLowerCase();
}

function learnSearchText(lesson) {
  return [
    lesson.title,
    lesson.kicker,
    lesson.bigIdea,
    ...lesson.story,
    ...lesson.look,
    lesson.check.question,
  ].join(' ').toLowerCase();
}

/* ---------- progress ---------- */

function loadLearnProgress() {
  try {
    const raw = localStorage.getItem(LEARN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveLearnProgress() {
  try {
    localStorage.setItem(LEARN_STORAGE_KEY, JSON.stringify(learnDone));
  } catch {
    /* private mode: the path still works, ticks just will not persist */
  }
}

function learnDoneCount() {
  return LEARN_LESSONS.filter((lesson) => learnDone[lesson.id]).length;
}

/* ---------- guided path markup ---------- */

function lessonCardMarkup(lesson) {
  const terms = lesson.terms
    .map((id) => termById(id))
    .filter(Boolean)
    .map((term) => `<a class="term-chip" data-cat="${esc(term.cat)}" href="#term-${esc(term.id)}" data-term-open="${esc(term.id)}">${esc(term.term)}</a>`)
    .join('');

  const figures = lesson.figures
    .map((id) => sectionById(id))
    .filter(Boolean)
    .map((section) => `<a class="lesson-fig" href="#s-${esc(section.id)}">
      <span>${esc(section.label ?? String(section.num).padStart(2, '0'))}</span>${esc(section.title)}
    </a>`)
    .join('');

  const practice = gymById(lesson.practice);

  const options = lesson.check.options
    .map((option, index) => `
      <button class="lesson-opt" type="button" data-opt="${index}">
        <span class="opt-key" aria-hidden="true">${String.fromCharCode(65 + index)}</span>
        <span>${esc(option)}</span>
      </button>
    `)
    .join('');

  return `
    <article class="lesson" id="lesson-${esc(lesson.id)}" data-lesson="${esc(lesson.id)}" data-search="${esc(learnSearchText(lesson))}">
      <header class="lesson-head">
        <span class="lesson-step" aria-hidden="true">${esc(lesson.step)}</span>
        <div class="lesson-head-text">
          <p class="eyebrow"><span class="dot"></span>${esc(lesson.kicker)} · ${esc(lesson.time)}</p>
          <h3>
            <button class="lesson-title-btn" type="button" data-lesson-toggle aria-expanded="false" aria-controls="lesson-${esc(lesson.id)}-body">
              <span>${esc(lesson.title)}</span>
              <span class="lesson-chevron" aria-hidden="true"></span>
            </button>
          </h3>
          <p class="lesson-bigidea">${esc(lesson.bigIdea)}</p>
        </div>
        <button class="study-toggle lesson-done-btn" type="button" data-lesson-done aria-pressed="false">Mark done</button>
      </header>

      <div class="lesson-body" id="lesson-${esc(lesson.id)}-body" hidden>
        ${lesson.story.map((paragraph) => `<p class="lesson-story">${esc(paragraph)}</p>`).join('')}

        <div class="lesson-look">
          <p class="kicker">What to look for in src</p>
          <ul>${lesson.look.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
        </div>

        <div class="lesson-check">
          <p class="kicker">Quick check</p>
          <p class="lesson-q">${esc(lesson.check.question)}</p>
          <div class="lesson-opts">${options}</div>
          <p class="lesson-why" hidden></p>
        </div>

        <div class="lesson-links">
          <div class="lesson-terms">
            <p class="kicker">Terms to know</p>
            <div class="term-chips">${terms}</div>
          </div>
          <div class="lesson-figs">
            <p class="kicker">Read next</p>
            <div class="lesson-fig-list">${figures}</div>
          </div>
        </div>

        ${practice ? `<a class="lesson-practice" href="#gym-${esc(practice.id)}">
          <span class="lesson-practice-kicker">Practice the same idea</span>
          <strong>${esc(practice.title)}</strong>
          <span class="lesson-practice-meta">${esc(practice.level)} · ${esc(practice.file)}</span>
        </a>` : ''}
      </div>
    </article>
  `;
}

function renderLessonMap() {
  const map = document.getElementById('learnMap');
  if (!map) return;

  map.innerHTML = LEARN_LESSONS.map((lesson) => `
    <li>
      <button class="learn-map-item" type="button" data-lesson-open="${esc(lesson.id)}">
        <span class="learn-map-num">${esc(lesson.step)}</span>
        <span class="learn-map-title">${esc(lesson.title)}</span>
        <span class="learn-map-tick" aria-hidden="true">✓</span>
      </button>
    </li>
  `).join('');
}

function renderCheatSheet() {
  const root = document.getElementById('cheatSheet');
  if (!root) return;

  root.innerHTML = `
    <div class="cheat-row cheat-head" aria-hidden="true">
      <span>If someone tries to…</span>
      <span>…this is what stops it</span>
      <span></span>
    </div>
    ${LEARN_CHEATSHEET.map((row) => {
      const section = sectionById(row.figure);
      if (!section) return '';

      return `<a class="cheat-row" href="#s-${esc(section.id)}">
        <span class="cheat-goal">${esc(row.goal)}</span>
        <span class="cheat-stop">${esc(row.stop)}</span>
        <span class="cheat-arrow" aria-hidden="true">→</span>
      </a>`;
    }).join('')}
  `;
}

function setLessonOpen(card, open) {
  const body = card.querySelector('.lesson-body');
  const toggle = card.querySelector('[data-lesson-toggle]');

  if (!body || !toggle) return;

  body.hidden = !open;
  card.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

function closeOtherLessons(id) {
  document.querySelectorAll('.lesson').forEach((card) => {
    if (card.dataset.lesson !== id) setLessonOpen(card, false);
  });
}

function openLesson(id, scroll = true) {
  const card = document.getElementById(`lesson-${id}`);
  if (!card) return;

  const search = document.getElementById('search');
  if (search && search.value !== '') {
    search.value = '';
    search.dispatchEvent(new Event('input'));
  }

  closeOtherLessons(id);
  setLessonOpen(card, true);

  if (scroll) {
    card.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
}

function markLesson(id, done) {
  if (done) learnDone[id] = true;
  else delete learnDone[id];

  saveLearnProgress();
  updateLearnHud();
}

function updateLearnHud() {
  const done = learnDoneCount();
  const total = LEARN_LESSONS.length;
  const bar = document.getElementById('learnBar');
  const next = LEARN_LESSONS.find((lesson) => !learnDone[lesson.id]);

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  setText('learnDone', `${done} / ${total}`);
  setText('learnNext', next ? `${next.step} · ${next.title}` : 'All seven read. Try the gym.');
  if (bar) bar.style.width = `${Math.round((done / total) * 100)}%`;

  document.querySelectorAll('.lesson').forEach((card) => {
    const on = Boolean(learnDone[card.dataset.lesson]);
    card.classList.toggle('is-done', on);

    const button = card.querySelector('[data-lesson-done]');
    if (!button) return;

    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Done ✓' : 'Mark done';
  });

  document.querySelectorAll('[data-lesson-open]').forEach((item) => {
    item.classList.toggle('is-done', Boolean(learnDone[item.dataset.lessonOpen]));
  });
}

function answerLesson(card, chosen) {
  const lesson = LEARN_LESSONS.find((item) => item.id === card.dataset.lesson);
  if (!lesson || card.dataset.answered === '1') return;

  card.dataset.answered = '1';

  const buttons = [...card.querySelectorAll('.lesson-opt')];
  buttons.forEach((button, index) => {
    button.disabled = true;
    if (index === lesson.check.answer) button.classList.add('is-correct');
    if (index === chosen && chosen !== lesson.check.answer) button.classList.add('is-wrong');
  });

  const why = card.querySelector('.lesson-why');
  if (why) {
    why.textContent = lesson.check.why;
    why.hidden = false;
    why.classList.toggle('is-right', chosen === lesson.check.answer);
  }

  if (chosen === lesson.check.answer && !learnDone[lesson.id]) markLesson(lesson.id, true);
}

/* ---------- dictionary markup ---------- */

function renderGlossaryFilters() {
  const root = document.getElementById('glossFilters');
  if (!root) return;

  const all = `<button class="gloss-filter is-active" type="button" data-gcat="all">
    All <span>${GLOSSARY_TERMS.length}</span>
  </button>`;

  root.innerHTML = all + GLOSSARY_CATEGORIES.map((category) => {
    const count = GLOSSARY_TERMS.filter((term) => term.cat === category.id).length;

    return `<button class="gloss-filter" type="button" data-gcat="${esc(category.id)}" data-cat="${esc(category.id)}">
      <i class="cat-dot" aria-hidden="true"></i>${esc(category.label)} <span>${count}</span>
    </button>`;
  }).join('');
}

function termLinksMarkup(term) {
  const figures = term.see
    .map((id) => sectionById(id))
    .filter(Boolean)
    .map((section) => `<a class="term-jump" href="#s-${esc(section.id)}">${esc(section.title)}</a>`)
    .join('');

  const practice = term.gym ? gymById(term.gym) : null;

  const related = (term.related ?? [])
    .map((id) => termById(id))
    .filter(Boolean)
    .map((item) => `<a class="term-chip" data-cat="${esc(item.cat)}" href="#term-${esc(item.id)}" data-term-open="${esc(item.id)}">${esc(item.term)}</a>`)
    .join('');

  return `
    <div class="term-here">
      <span>In this codebase</span>
      <p>${esc(term.here)}</p>
    </div>
    <div class="term-links">
      ${figures ? `<div><span class="term-links-label">Where to read it</span><div class="term-jump-list">${figures}</div></div>` : ''}
      ${practice ? `<div><span class="term-links-label">Practice</span><div class="term-jump-list"><a class="term-jump is-gym" href="#gym-${esc(practice.id)}">${esc(practice.title)}</a></div></div>` : ''}
    </div>
    ${related ? `<div class="term-related"><span class="term-links-label">Related</span><div class="term-chips">${related}</div></div>` : ''}
  `;
}

function glossaryCardMarkup(term) {
  return `
    <article class="term-card" id="term-${esc(term.id)}" data-cat="${esc(term.cat)}" data-term-card="${esc(term.id)}" data-search="${esc(glossarySearchText(term))}">
      <button class="term-head" type="button" data-term-toggle="${esc(term.id)}" aria-expanded="false" aria-controls="term-${esc(term.id)}-panel">
        <span class="term-name">
          <span class="term-word">${esc(term.term)}</span>
          <span class="term-full">${esc(term.full)}</span>
        </span>
        <span class="term-cat"><i class="cat-dot" aria-hidden="true"></i>${esc(glossaryCategory(term.cat)?.label ?? term.cat)}</span>
        <span class="term-plus" aria-hidden="true"></span>
      </button>
      <p class="term-short">${esc(term.short)}</p>
      <div class="term-panel" id="term-${esc(term.id)}-panel" hidden>
        <p class="term-plain">${esc(term.plain)}</p>
        ${termLinksMarkup(term)}
      </div>
    </article>
  `;
}

function renderGlossary() {
  const grid = document.getElementById('glossGrid');
  if (!grid) return;

  grid.innerHTML = GLOSSARY_TERMS.map(glossaryCardMarkup).join('');
  renderGlossaryFilters();
  applyGlossFilter();
}

function setTermOpen(card, open) {
  const panel = card.querySelector('.term-panel');
  const toggle = card.querySelector('[data-term-toggle]');

  if (!panel || !toggle) return;

  panel.hidden = !open;
  card.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

function openTermCard(id) {
  const card = document.getElementById(`term-${id}`);
  if (!card) return;

  const search = document.getElementById('search');
  if (search && search.value !== '') {
    search.value = '';
    search.dispatchEvent(new Event('input'));
  }

  if (card.classList.contains('is-hidden')) {
    glossCat = 'all';
    glossQuery = '';

    const input = document.getElementById('glossSearch');
    if (input) input.value = '';

    applyGlossFilter();
  }

  setTermOpen(card, true);
  card.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  card.classList.remove('is-flash');
  void card.offsetWidth;
  card.classList.add('is-flash');
}

function applyGlossFilter() {
  const grid = document.getElementById('glossGrid');
  if (!grid) return;

  const query = glossQuery.trim().toLowerCase();
  let visible = 0;

  grid.querySelectorAll('.term-card').forEach((card) => {
    const catOk = glossCat === 'all' || card.dataset.cat === glossCat;
    const textOk = query === '' || card.dataset.search.includes(query);
    const hit = catOk && textOk;

    card.classList.toggle('is-hidden', !hit);
    if (hit) visible += 1;
  });

  const count = document.getElementById('glossCount');
  if (count) count.textContent = `${visible} term${visible === 1 ? '' : 's'}`;

  const empty = document.getElementById('glossEmpty');
  if (empty) empty.hidden = visible !== 0;

  document.querySelectorAll('.gloss-filter').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.gcat === glossCat);
  });
}

function randomTerm() {
  const pool = GLOSSARY_TERMS.filter((term) => glossCat === 'all' || term.cat === glossCat);
  const choice = pool[Math.floor(Math.random() * pool.length)];

  if (choice) openTermCard(choice.id);
}

/* ---------- inline term mentions ---------- */

/* Only a short, unambiguous list is turned into a mention. The first
   occurrence per section is linked, so the prose does not turn into a wall
   of dots. */
const TERM_MENTIONS = [
  ['cross-site request forgery', 'csrf'],
  ['cross-site scripting', 'xss'],
  ['session fixation', 'session-fixation'],
  ['session hijacking', 'session-hijacking'],
  ['defense in depth', 'defense-in-depth'],
  ['content security policy', 'csp'],
  ['sql injection', 'sqli'],
  ['bound parameter', 'parameter-binding'],
  ['brute force', 'brute-force'],
  ['clickjacking', 'clickjacking'],
  ['fail closed', 'fail-closed'],
  ['fails closed', 'fail-closed'],
  ['middleware', 'middleware'],
  ['escaping', 'output-escaping'],
  ['csrf', 'csrf'],
  ['xss', 'xss'],
  ['sqli', 'sqli'],
  ['csp', 'csp'],
  ['hsts', 'hsts'],
  ['samesite', 'samesite'],
  ['httponly', 'http-only'],
];

const TERM_MENTION_RE = new RegExp(
  `\\b(?:${TERM_MENTIONS
    .map(([pattern]) => pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length)
    .join('|')})\\b`,
  'gi',
);

const TERM_MENTION_MAP = new Map(TERM_MENTIONS);

/* Escapes the prose and wraps the first mention of each term in a button.
   Escaping happens per slice, so a term can never break the markup. */
function decorateTerms(text, used = new Set()) {
  const value = String(text ?? '');
  const parts = [];
  let last = 0;
  let match;

  TERM_MENTION_RE.lastIndex = 0;

  while ((match = TERM_MENTION_RE.exec(value)) !== null) {
    const id = TERM_MENTION_MAP.get(match[0].toLowerCase());
    const term = id ? termById(id) : null;

    if (!term || used.has(id)) continue;

    parts.push(esc(value.slice(last, match.index)));
    parts.push(`<button class="term-pin" type="button" data-term="${esc(id)}" title="What is ${esc(term.full)}?">${esc(match[0])}</button>`);
    used.add(id);
    last = match.index + match[0].length;
  }

  parts.push(esc(value.slice(last)));

  return parts.join('');
}

/* ---------- definition popover ---------- */

let termPop = null;

function closeTermPop() {
  if (!termPop) return;

  termPop.hidden = true;
  document.querySelectorAll('.term-pin.is-open').forEach((pin) => pin.classList.remove('is-open'));
}

function showTermPop(pin) {
  const term = termById(pin.dataset.term);
  if (!term) return;

  if (!termPop) {
    termPop = document.createElement('div');
    termPop.id = 'termPop';
    termPop.className = 'term-pop';
    termPop.hidden = true;
    termPop.setAttribute('role', 'dialog');
    termPop.setAttribute('aria-label', 'Term definition');
    document.body.appendChild(termPop);
  }

  if (!termPop.hidden && termPop.dataset.for === term.id) {
    closeTermPop();
    return;
  }

  closeTermPop();

  termPop.innerHTML = `
    <div class="term-pop-head">
      <div>
        <strong>${esc(term.term)}</strong>
        <span>${esc(term.full)}</span>
      </div>
      <button class="term-pop-close" type="button" data-pop-close aria-label="Close definition">×</button>
    </div>
    <p class="term-pop-short">${esc(term.short)}</p>
    <p class="term-pop-plain">${esc(term.plain)}</p>
    <div class="term-pop-foot">
      <a class="term-pop-link" href="#term-${esc(term.id)}" data-term-open="${esc(term.id)}">Read the full entry</a>
      <span class="term-pop-hint">Esc to close</span>
    </div>
  `;

  termPop.dataset.for = term.id;
  termPop.hidden = false;
  termPop.style.visibility = 'hidden';
  termPop.style.left = '0px';
  termPop.style.top = '0px';

  const rect = pin.getBoundingClientRect();
  const width = termPop.offsetWidth;
  const height = termPop.offsetHeight;
  const left = Math.min(Math.max(12, rect.left - 18), window.innerWidth - width - 12);
  let top = rect.bottom + 10;

  if (top + height > window.innerHeight - 12) top = rect.top - height - 10;

  top = Math.max(12, Math.min(top, window.innerHeight - height - 12));

  termPop.style.left = `${left}px`;
  termPop.style.top = `${top}px`;
  termPop.style.visibility = '';

  pin.classList.add('is-open');
}

/* ---------- init ---------- */

function initLearn() {
  const root = document.getElementById('learn');
  if (!root) return;

  root.innerHTML = LEARN_LESSONS.map(lessonCardMarkup).join('');

  renderLessonMap();
  renderCheatSheet();
  updateLearnHud();

  root.addEventListener('click', (event) => {
    const card = event.target.closest('.lesson');
    if (!card) return;

    if (event.target.closest('[data-lesson-toggle]')) {
      const open = !card.classList.contains('is-open');
      if (open) closeOtherLessons(card.dataset.lesson);
      setLessonOpen(card, open);
      return;
    }

    if (event.target.closest('[data-lesson-done]')) {
      markLesson(card.dataset.lesson, !learnDone[card.dataset.lesson]);
      return;
    }

    const option = event.target.closest('.lesson-opt');
    if (option) answerLesson(card, Number(option.dataset.opt));
  });

  document.getElementById('learnMap')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-lesson-open]');
    if (button) openLesson(button.dataset.lessonOpen);
  });

  const first = LEARN_LESSONS.find((lesson) => !learnDone[lesson.id]) ?? LEARN_LESSONS[0];
  if (first) setLessonOpen(document.getElementById(`lesson-${first.id}`), true);
}

function initGlossary() {
  const grid = document.getElementById('glossGrid');
  if (!grid) return;

  renderGlossary();

  const input = document.getElementById('glossSearch');

  input?.addEventListener('input', () => {
    glossQuery = input.value;
    applyGlossFilter();
  });

  document.getElementById('glossFilters')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-gcat]');
    if (!button) return;

    glossCat = button.dataset.gcat;
    applyGlossFilter();
  });

  document.getElementById('glossRandom')?.addEventListener('click', randomTerm);

  grid.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-term-toggle]');
    if (toggle) {
      const card = toggle.closest('.term-card');
      setTermOpen(card, !card.classList.contains('is-open'));
    }
  });
}

function initTermPins() {
  document.addEventListener('click', (event) => {
    const pin = event.target.closest('.term-pin');

    if (pin) {
      showTermPop(pin);
      return;
    }

    if (event.target.closest('[data-pop-close]')) {
      closeTermPop();
      return;
    }

    const opener = event.target.closest('[data-term-open]');

    if (opener) {
      event.preventDefault();
      closeTermPop();
      openTermCard(opener.dataset.termOpen);
      return;
    }

    if (!event.target.closest('#termPop')) closeTermPop();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeTermPop();
  });

  window.addEventListener('scroll', closeTermPop, { passive: true });
  window.addEventListener('resize', closeTermPop);
}

function initTeach() {
  initLearn();
  initGlossary();
  initTermPins();
}
