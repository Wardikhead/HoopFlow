/* Debug gym — rendering, grading, and saved progress for the coding challenges.
   initGym() is called from app.js once the page shell is rendered, so it can use
   esc() and highlight() from app.js. Grading is a checklist, never an exact-text
   match: comments are stripped and whitespace collapsed before the checks run,
   and every failing check explains what it was looking for. */

const GYM_STORAGE_KEY = 'hf-security-gym-v1';
const GYM_CLEAN_BONUS = 5;

const GYM_LEVELS = [
  { xp: 160, name: 'Hand debugger' },
  { xp: 100, name: 'Src diver' },
  { xp: 40, name: 'Code reader' },
  { xp: 0, name: 'Warm-up' },
];

const GYM_KIND_LABELS = {
  fill: 'Complete the line',
  fix: 'Repair the bug',
  write: 'Write it from scratch',
};

/** Persisted shape: { [challengeId]: { solved: true, xp: 12, clean: true } } */
let gymProgress = loadGymProgress();

/* ---------- storage and scoring ---------- */

function loadGymProgress() {
  try {
    const raw = localStorage.getItem(GYM_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveGymProgress() {
  try {
    localStorage.setItem(GYM_STORAGE_KEY, JSON.stringify(gymProgress));
  } catch {
    /* private mode: the gym still works, progress just will not survive a reload */
  }
}

function gymSolvedCount() {
  return GYM_CHALLENGES.filter((challenge) => gymProgress[challenge.id]?.solved).length;
}

function gymEarnedXp() {
  return GYM_CHALLENGES.reduce(
    (total, challenge) => total + (gymProgress[challenge.id]?.xp ?? 0),
    0,
  );
}

function gymMaxXp() {
  return GYM_CHALLENGES.reduce(
    (total, challenge) => total + challenge.xp + GYM_CLEAN_BONUS,
    0,
  );
}

function gymLevel(xp) {
  return GYM_LEVELS.find((level) => xp >= level.xp) ?? GYM_LEVELS[GYM_LEVELS.length - 1];
}

function gymSearchText(challenge) {
  return [
    challenge.title,
    challenge.file,
    challenge.level,
    challenge.kind,
    challenge.symptom,
    challenge.task,
    ...challenge.hints,
  ].join(' ').toLowerCase();
}

/* ---------- helpers ---------- */

/* Strip comments and collapse whitespace, so indentation, line breaks, and
   commented-out attempts never decide whether an answer passes. */
function squash(code) {
  return String(code)
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^\s*\/\/.*$/gm, ' ')
    .replace(/(^|\s)\/\/[^\n]*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function gymCardMarkup(challenge) {
  const context = challenge.context
    ? `<figure class="gym-context">
        <figcaption><span>Where it lives</span><span class="gym-context-file">${esc(challenge.file)}</span></figcaption>
        <pre><code>${highlight(challenge.context)}</code></pre>
      </figure>`
    : '';

  const hints = challenge.hints
    .map((hint) => `<li>${esc(hint)}</li>`)
    .join('');

  const notes = challenge.notes
    .map((note) => `<li>${esc(note)}</li>`)
    .join('');

  return `
    <article class="gym-card" id="gym-${challenge.id}" data-gym="${challenge.id}" data-search="${esc(gymSearchText(challenge))}">
      <header class="gym-head">
        <span class="gym-step" aria-hidden="true">${challenge.step}</span>
        <div class="gym-head-text">
          <p class="eyebrow">
            <span class="dot"></span>${esc(challenge.level)} · ${esc(GYM_KIND_LABELS[challenge.kind] ?? challenge.kind)}
          </p>
          <h3>${esc(challenge.title)}</h3>
          <button class="gym-file" type="button" data-ref="${esc(`${challenge.file}:${challenge.line}`)}" title="Copy path:line to the clipboard">
            ${esc(challenge.file)}<span aria-hidden="true">:${challenge.line}</span>
          </button>
        </div>
        <span class="gym-xp">${challenge.xp} XP</span>
      </header>

      <div class="gym-brief">
        <p class="gym-kicker">What the user sees</p>
        <p>${esc(challenge.symptom)}</p>
      </div>

      <p class="gym-task"><span class="gym-task-mark" aria-hidden="true">→</span>${esc(challenge.task)}</p>

      ${context}

      <label class="gym-editor-label" for="gym-editor-${challenge.id}">Your code</label>
      <div class="gym-editor">
        <div class="gym-editor-bar">
          <span class="gym-lang">php</span>
          <span class="gym-tip">Tab = 2 spaces · Ctrl + Enter to check</span>
        </div>
        <textarea
          class="gym-code"
          id="gym-editor-${challenge.id}"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          wrap="off"
          placeholder="${esc(challenge.editorPlaceholder ?? '')}"
        >${esc(challenge.starter)}</textarea>
      </div>

      <div class="gym-actions">
        <button class="btn btn-primary btn-sm" type="button" data-gym-run>Check answer</button>
        <button class="btn btn-sm" type="button" data-gym-hint>Hint (0/${challenge.hints.length})</button>
        <button class="btn btn-sm btn-ghost" type="button" data-gym-reveal>Show answer</button>
        <button class="btn btn-sm btn-ghost" type="button" data-gym-restore>Reset code</button>
      </div>

      <div class="gym-hints" hidden>
        <p class="gym-kicker">Hints</p>
        <ol>${hints}</ol>
      </div>

      <div class="gym-result" aria-live="polite"></div>

      <div class="gym-solution" hidden>
        <p class="gym-kicker">The answer, and why it works</p>
        <figure class="code-card">
          <figcaption class="code-head">
            <span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="code-file">${esc(challenge.file)}</span>
            <button class="code-range" type="button" data-ref="${esc(`${challenge.file}:${challenge.line}`)}">L${challenge.line}</button>
            <span class="code-lang">php</span>
          </figcaption>
          <div class="code-body">
            <pre class="code"><code>${highlight(challenge.solution)}</code></pre>
          </div>
        </figure>
        <ul class="gym-notes">${notes}</ul>
      </div>
    </article>
  `;
}

/* ---------- grading ---------- */

function gymCheck(challenge, code) {
  const squashed = squash(code);
  const results = [];

  for (const check of challenge.checks) {
    results.push({ label: check.label, ok: check.test.test(squashed), hint: check.hint });
  }

  for (const guard of challenge.mustNot ?? []) {
    results.push({ label: guard.label, ok: !guard.test.test(squashed), hint: guard.hint });
  }

  return results;
}

function gymRenderChecks(card, results, passed) {
  const box = card.querySelector('.gym-result');
  if (!box) return;

  const okCount = results.filter((result) => result.ok).length;
  const items = results
    .map((result) => `
      <li class="${result.ok ? 'is-ok' : 'is-miss'}">
        <span class="gym-check-mark" aria-hidden="true">${result.ok ? '✓' : '×'}</span>
        <span>
          ${esc(result.label)}
          ${result.ok ? '' : `<em>${esc(result.hint)}</em>`}
        </span>
      </li>
    `)
    .join('');

  if (passed) return;

  box.innerHTML = `
    <div class="gym-verdict is-near">
      <strong>Not yet — ${okCount} of ${results.length} checks pass.</strong>
      <p>Every check below has the nudge it needs. Adjust the code and check again; nothing is scored against you for retrying.</p>
    </div>
    <ul class="gym-checks">${items}</ul>
  `;
}

function gymRenderWin(card, challenge, xp, clean) {
  const box = card.querySelector('.gym-result');

  box.innerHTML = `
    <div class="gym-verdict is-win">
      <strong>Solved · +${xp} XP${clean ? ' · clean run' : ''}</strong>
      <p>${esc(challenge.win)}</p>
    </div>
    <ul class="gym-checks">${gymChecksHtml(challenge, card)}</ul>
  `;

  const solution = card.querySelector('.gym-solution');
  if (solution) solution.hidden = false;

  const revealButton = card.querySelector('[data-gym-reveal]');
  if (revealButton) revealButton.textContent = 'Hide answer';
}

function gymChecksHtml(challenge, card) {
  const code = card.querySelector('.gym-code').value;
  return gymCheck(challenge, code)
    .map((result) => `
      <li class="${result.ok ? 'is-ok' : 'is-miss'}">
        <span class="gym-check-mark" aria-hidden="true">${result.ok ? '✓' : '×'}</span>
        <span>${esc(result.label)}</span>
      </li>
    `)
    .join('');
}

function gymMarkSolved(card, challenge) {
  card.classList.add('is-solved');

  const badge = card.querySelector('.gym-xp');
  if (badge) badge.textContent = `Solved · ${gymProgress[challenge.id]?.xp ?? challenge.xp} XP`;
}

/* ---------- interactions ---------- */

function gymRun(card) {
  const challenge = GYM_CHALLENGES.find((item) => item.id === card.dataset.gym);
  if (!challenge) return;

  const editor = card.querySelector('.gym-code');
  const code = editor.value;

  if (code.trim() === '') {
    card.querySelector('.gym-result').innerHTML = `
      <div class="gym-verdict is-near">
        <strong>Nothing to check yet.</strong>
        <p>Write a rough attempt first — being wrong on paper is the cheapest way to be right in src.</p>
      </div>
    `;
    editor.focus();
    return;
  }

  const results = gymCheck(challenge, code);
  const passed = results.every((result) => result.ok);

  gymRenderChecks(card, results, passed);

  if (!passed) {
    card.classList.remove('is-solved');
    return;
  }

  const clean = card.dataset.hints !== '1' && card.dataset.revealed !== '1';
  const previous = gymProgress[challenge.id];
  const xp = challenge.xp + (clean ? GYM_CLEAN_BONUS : 0);

  /* Only the first solve pays. Re-running a solved card is practice, not loot. */
  if (!previous?.solved) {
    gymProgress[challenge.id] = { solved: true, xp, clean };
    saveGymProgress();
  }

  gymMarkSolved(card, challenge);
  gymRenderWin(card, challenge, gymProgress[challenge.id]?.xp ?? xp, gymProgress[challenge.id]?.clean ?? clean);
  updateGymHud();
}

function gymToggleHint(card) {
  const challenge = GYM_CHALLENGES.find((item) => item.id === card.dataset.gym);
  if (!challenge) return;

  const panel = card.querySelector('.gym-hints');
  const button = card.querySelector('[data-gym-hint]');
  const shown = Number(card.dataset.hintIndex ?? 0);
  const next = Math.min(shown + 1, challenge.hints.length);

  card.dataset.hintIndex = String(next);
  card.dataset.hints = '1';

  panel.hidden = false;
  panel.querySelectorAll('li').forEach((item, index) => {
    if (index < next) item.removeAttribute('hidden');
    else item.setAttribute('hidden', '');
  });

  button.textContent = next >= challenge.hints.length
    ? `All hints shown (${next}/${challenge.hints.length})`
    : `Hint (${next}/${challenge.hints.length})`;
}

function gymToggleSolution(card) {
  const panel = card.querySelector('.gym-solution');
  const button = card.querySelector('[data-gym-reveal]');
  if (!panel || !button) return;

  const opening = panel.hidden;

  panel.hidden = !opening;
  button.textContent = opening ? 'Hide answer' : 'Show answer';

  if (opening) card.dataset.revealed = '1';
}

function gymResetCode(card) {
  const challenge = GYM_CHALLENGES.find((item) => item.id === card.dataset.gym);
  const editor = card.querySelector('.gym-code');
  if (!challenge || !editor) return;

  editor.value = challenge.starter;
  editor.focus();
}

function updateGymHud() {
  const solved = gymSolvedCount();
  const earned = gymEarnedXp();
  const level = gymLevel(earned);
  const bar = document.getElementById('gymBar');
  const done = document.getElementById('gymDone');

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  setText('gymSolved', `${solved} / ${GYM_CHALLENGES.length}`);
  setText('gymXp', String(earned));
  setText('gymLevel', level.name);

  if (bar) bar.style.width = `${Math.round((earned / gymMaxXp()) * 100)}%`;

  if (done) {
    done.hidden = solved < GYM_CHALLENGES.length;

    if (solved >= GYM_CHALLENGES.length) {
      done.innerHTML = `
        <strong>Gym complete — all ${GYM_CHALLENGES.length} challenges solved.</strong>
        <p>You have rebuilt the throttle key, the three session guards, the Livewire gate, the seed spread, the tiebreak order, and the bound query. When a bug report lands, start at the pipeline in <code>src/bootstrap/app.php</code> and walk forward: this is the map.</p>
        <a class="btn btn-sm" href="#quiz-section">Check yourself on the quiz</a>
      `;
    }
  }
}

function resetGym() {
  const sure = window.confirm('Clear your gym progress? Solved cards and XP will be forgotten.');

  if (!sure) return;

  gymProgress = {};
  saveGymProgress();

  document.querySelectorAll('.gym-card').forEach((card) => {
    const challenge = GYM_CHALLENGES.find((item) => item.id === card.dataset.gym);
    if (!challenge) return;

    card.classList.remove('is-solved');
    delete card.dataset.hints;
    delete card.dataset.hintsUsed;
    delete card.dataset.hintIndex;
    delete card.dataset.revealed;

    card.querySelector('.gym-code').value = challenge.starter;
    card.querySelector('.gym-result').innerHTML = '';
    card.querySelector('.gym-hints').hidden = true;
    card.querySelector('.gym-solution').hidden = true;

    card.querySelectorAll('.gym-hints li').forEach((item) => item.setAttribute('hidden', ''));

    const hintButton = card.querySelector('[data-gym-hint]');
    if (hintButton) hintButton.textContent = `Hint (0/${challenge.hints.length})`;

    const revealButton = card.querySelector('[data-gym-reveal]');
    if (revealButton) revealButton.textContent = 'Show answer';

    const badge = card.querySelector('.gym-xp');
    if (badge) badge.textContent = `${challenge.xp} XP`;
  });

  updateGymHud();
}

/* ---------- init ---------- */

function initGym() {
  const root = document.getElementById('gym');
  if (!root) return;

  root.innerHTML = GYM_CHALLENGES.map(gymCardMarkup).join('');

  /* Restore cards solved in an earlier visit. */
  GYM_CHALLENGES.forEach((challenge) => {
    const saved = gymProgress[challenge.id];
    const card = document.getElementById(`gym-${challenge.id}`);
    if (!saved?.solved || !card) return;

    gymMarkSolved(card, challenge);
    card.querySelector('.gym-result').innerHTML = `
      <div class="gym-verdict is-win">
        <strong>Solved earlier · +${saved.xp} XP${saved.clean ? ' · clean run' : ''}</strong>
        <p>${esc(challenge.win)}</p>
      </div>
    `;
  });

  root.addEventListener('click', (event) => {
    const card = event.target.closest('.gym-card');
    if (!card) return;

    if (event.target.closest('[data-gym-run]')) gymRun(card);
    else if (event.target.closest('[data-gym-hint]')) gymToggleHint(card);
    else if (event.target.closest('[data-gym-reveal]')) gymToggleSolution(card);
    else if (event.target.closest('[data-gym-restore]')) gymResetCode(card);
  });

  root.addEventListener('keydown', (event) => {
    const editor = event.target;

    if (!(editor instanceof HTMLTextAreaElement) || !editor.classList.contains('gym-code')) return;

    if (event.key === 'Tab') {
      event.preventDefault();

      const { selectionStart, selectionEnd, value } = editor;
      editor.value = `${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`;
      editor.selectionStart = selectionStart + 2;
      editor.selectionEnd = selectionStart + 2;

      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      gymRun(editor.closest('.gym-card'));
    }
  });

  const reset = document.getElementById('gymReset');
  if (reset) reset.addEventListener('click', resetGym);

  updateGymHud();
}
