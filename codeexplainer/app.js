/* HoopFlow security explainer — rendering and interactions. */

const FIGURES = SECTIONS.filter((section) => section.num > 0);
const ALL_SECTIONS = [...FIGURES, ...FEATURES];
const CODE_STORE = new Map();
const STORAGE_KEY = 'hf-security-study-v1';
const NAV_STATE_KEY = 'hf-security-nav-collapsed';

const studied = loadStudied();
let quizAnswered = 0;
let quizCorrect = 0;

/* ---------- helpers ---------- */

function esc(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));
}

function searchText(section) {
  const parts = [
    section.title,
    section.file,
    section.tag,
    section.tldr,
    section.group,
    section.why,
    section.caveat,
    ...section.steps,
  ];

  for (const block of section.code) {
    parts.push(block.path, block.label, block.explain, block.code);

    if (block.notes) parts.push(...Object.values(block.notes));
  }

  if (section.naive) {
    parts.push(section.naive.label, section.naive.explain, section.naive.code);
  }

  return parts.filter(Boolean).join(' ').toLowerCase();
}

function loadStudied() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveStudied() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...studied]));
  } catch {
    /* private mode or file:// restrictions: progress just will not persist */
  }
}

/* ---------- syntax highlighting ---------- */

const TOKEN_RE = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\{\{[\s\S]*?\}\}|@[a-zA-Z]+)|(\$[a-zA-Z_]\w*)|\b(abstract|and|array|as|bool|break|case|catch|class|const|continue|default|do|echo|else|elseif|empty|enum|extends|false|final|finally|fn|for|foreach|function|if|implements|in|instanceof|int|interface|isset|match|namespace|new|null|or|private|protected|public|readonly|return|static|string|switch|throw|trait|true|try|unset|use|var|void|while|yield)\b|\b(\d+(?:\.\d+)?)\b/g;

function highlight(code) {
  TOKEN_RE.lastIndex = 0;

  let out = '';
  let last = 0;
  let match;

  while ((match = TOKEN_RE.exec(code)) !== null) {
    out += esc(code.slice(last, match.index));

    let kind = 'num';
    if (match[1]) kind = 'comment';
    else if (match[2]) kind = 'string';
    else if (match[3]) kind = 'blade';
    else if (match[4]) kind = 'var';
    else if (match[5]) kind = 'kw';

    /* A docblock or block comment spans lines. Emit one span per line so the
       highlighted HTML can be split on newlines for inline notes. */
    const text = match[0];
    out += text.includes('\n')
      ? text.split('\n').map((part) => `<span class="tok-${kind}">${esc(part)}</span>`).join('\n')
      : `<span class="tok-${kind}">${esc(text)}</span>`;
    last = match.index + match[0].length;
  }

  out += esc(code.slice(last));

  return out;
}

/* ---------- rendering ---------- */

function navLink(target, num, title, id = '', search = '') {
  const on = id !== '' && studied.has(id);

  return `<a class="nav-link${on ? ' is-studied' : ''}" href="#${target}" data-nav="${target}"${id ? ` data-id="${id}"` : ''}${search ? ` data-search="${esc(search)}"` : ''}>
    <span class="nav-num">${esc(num)}</span>
    <span class="nav-title">${esc(title)}</span>
    <span class="nav-check" aria-hidden="true">✓</span>
  </a>`;
}

function renderNav() {
  const groups = [];

  for (const section of FIGURES) {
    let group = groups.find((item) => item.name === section.group);

    if (!group) {
      group = { name: section.group, items: [] };
      groups.push(group);
    }

    group.items.push(section);
  }

  document.getElementById('nav').innerHTML = `
    <div class="nav-group">
      <p class="nav-group-label">Start here</p>
      ${navLink('pipeline-section', '00', 'The request pipeline')}
      ${navLink('attack-lab', '✳', 'Attack lab')}
      ${navLink('learn-section', '✧', 'Learning path', '', 'guided lessons teaching learn the whole thing beginner path')}
    </div>
    ${groups.map((group) => `
      <div class="nav-group" data-group="${esc(group.name)}">
        <p class="nav-group-label">${esc(group.name)}</p>
        ${group.items.map((section) => navLink(
          `s-${section.id}`,
          String(section.num).padStart(2, '0'),
          section.title,
          section.id,
          searchText(section),
        )).join('')}
      </div>
    `).join('')}
    <div class="nav-group" data-group="Feature tour">
      <p class="nav-group-label">Feature tour</p>
      ${FEATURES.map((section) => navLink(
        `s-${section.id}`,
        section.label,
        section.title,
        section.id,
        searchText(section),
      )).join('')}
    </div>
    <div class="nav-group">
      <p class="nav-group-label">Reference</p>
      ${navLink('glossary-section', 'Aa', 'The dictionary', '', 'dictionary glossary terms definitions xss csrf cookie hash')}
    </div>
    <div class="nav-group">
      <p class="nav-group-label">Practice</p>
      ${navLink('gym-section', '✎', 'The debug gym', '', 'debug gym coding challenges write code practice')}
      ${GYM_CHALLENGES.map((challenge) => navLink(
        `gym-${challenge.id}`,
        challenge.step,
        challenge.title,
        '',
        gymSearchText(challenge),
      )).join('')}
      ${navLink('quiz-section', '?', 'Check yourself')}
      ${navLink('doc-section', '!', 'Document fixes')}
    </div>
  `;
}

function lineCount(code) {
  return code.replace(/\n$/, '').split('\n').length;
}

function sectionRef(section) {
  const blocks = section.code.filter((block) => block.path === section.file && Number.isInteger(block.startLine));

  if (blocks.length === 0) return section.file;

  const start = Math.min(...blocks.map((block) => block.startLine));
  const end = Math.max(...blocks.map((block) => block.startLine + lineCount(block.code) - 1));

  return `${section.file}:${start}-${end}`;
}

function citation(section) {
  const kind = section.label ? `Feature ${section.label}` : `Figure ${section.num}`;

  return `${kind} — ${section.title} (${sectionRef(section)})`;
}

function groupStats() {
  const groups = new Map();

  for (const section of ALL_SECTIONS) {
    const entry = groups.get(section.group) ?? { name: section.group, done: 0, total: 0 };

    entry.total += 1;
    if (studied.has(section.id)) entry.done += 1;
    groups.set(section.group, entry);
  }

  return [...groups.values()];
}

function renderCode(block, sectionId, index) {
  const id = `code-${sectionId}-${index}`;
  const code = block.code.replace(/\n$/, '');
  const lines = code.split('\n');
  const collapsed = lines.length > 20;
  const place = block.label ? `${block.path} · ${block.label}` : block.path;
  const firstLine = Number.isInteger(block.startLine) ? block.startLine : 1;
  const lastLine = firstLine + lines.length - 1;
  const notes = block.notes ?? {};
  const painted = highlight(code).split('\n');
  const gutterRows = [];
  const bodyRows = [];

  lines.forEach((_, lineIndex) => {
    gutterRows.push(String(firstLine + lineIndex));
    bodyRows.push(painted[lineIndex]);

    /* A note sits on its own row so it never widens the code line. The gutter
       gets an empty row in the same place, which keeps the numbers aligned. */
    if (notes[lineIndex]) {
      gutterRows.push('');
      bodyRows.push(`<span class="line-note">${esc(notes[lineIndex])}</span>`);
    }
  });

  CODE_STORE.set(id, block.code);

  return `
    <figure class="code-card">
      <figcaption class="code-head">
        <span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="code-file" title="${esc(place)}">${esc(place)}</span>
        <button class="code-range" type="button" data-ref="${esc(`${block.path}:${firstLine}-${lastLine}`)}" title="Copy reference (path:line)">L${firstLine}–${lastLine}</button>
        <span class="code-lang">${esc(block.lang)}</span>
        <button class="copy-btn" type="button" data-copy="${id}">Copy</button>
      </figcaption>
      ${block.explain ? `<div class="code-explain"><span>What this snippet does</span><p>${esc(block.explain)}</p></div>` : ''}
      <div class="code-body${collapsed ? ' is-collapsed' : ''}" id="${id}-body">
        <pre class="gutter" aria-hidden="true">${gutterRows.join('\n')}</pre>
        <pre class="code"><code>${bodyRows.join('\n')}</code></pre>
      </div>
      ${collapsed ? `<button class="expand-btn" type="button" data-expand="${id}-body" data-lines="${lines.length}">Show all ${lines.length} lines</button>` : ''}
    </figure>
  `;
}

function renderNaive(section) {
  const naive = section.naive;
  const code = naive.code.replace(/\n$/, '');

  return `
    <figure class="code-card is-naive" id="naive-${esc(section.id)}" hidden>
      <figcaption class="code-head">
        <span class="naive-tag">Illustrative · not in src/</span>
        <span class="code-file">${esc(naive.label)}</span>
        <span class="code-lang">php</span>
      </figcaption>
      <div class="code-explain">
        <span>Why this is unsafe</span>
        <p>${esc(naive.explain)}</p>
      </div>
      <div class="code-body">
        <pre class="code"><code>${highlight(code)}</code></pre>
      </div>
    </figure>
  `;
}

function sectionBody(section, usedTerms = new Set()) {
  return `
    <ol class="steps">
      ${section.steps.map((step) => `<li>${esc(step)}</li>`).join('')}
    </ol>
    ${section.code.map((block, index) => renderCode(block, section.id, index)).join('')}
    ${section.naive ? renderNaive(section) : ''}
    <div class="why">
      <strong>Why it matters</strong>
      <p>${decorateTerms(section.why, usedTerms)}</p>
    </div>
    ${section.caveat ? `<p class="caveat">${esc(section.caveat)}</p>` : ''}
  `;
}

function renderSection(section) {
  const on = studied.has(section.id);
  const label = section.label ?? String(section.num).padStart(2, '0');
  const usedTerms = new Set();

  return `
    <article class="section" id="s-${section.id}" data-spy data-search="${esc(searchText(section))}">
      <header class="section-head">
        <span class="section-num" aria-hidden="true">${label}</span>
        <div>
          <p class="eyebrow"><span class="dot"></span>${esc(section.tag)}</p>
          <h2>${esc(section.title)}</h2>
          <span class="section-file">${esc(section.file)}</span>
        </div>
        <div class="section-actions">
          ${section.naive ? `<button class="naive-btn" type="button" data-naive="${esc(section.id)}" aria-expanded="false" aria-controls="naive-${esc(section.id)}">Naive version</button>` : ''}
          <button class="cite-btn" type="button" data-cite="${esc(citation(section))}" title="Copy citation">Cite</button>
          <button class="study-toggle" type="button" data-study="${section.id}" aria-pressed="${on}">
            ${on ? 'Studied ✓' : 'Mark studied'}
          </button>
        </div>
      </header>
      <p class="tldr">${decorateTerms(section.tldr, usedTerms)}</p>
      ${sectionBody(section, usedTerms)}
    </article>
  `;
}

function renderSections() {
  document.getElementById('sections').innerHTML = FIGURES.map(renderSection).join('');
}

function renderFeatures() {
  document.getElementById('features').innerHTML = FEATURES.map(renderSection).join('');
}

function renderPipeline() {
  document.getElementById('pipeline').innerHTML = PIPELINE.map((node, index) => `
    <li class="pipe-node" data-node="${node.id}">
      <span class="pipe-dot" aria-hidden="true"></span>
      <div class="pipe-card">
        <span class="pipe-step">${String(index + 1).padStart(2, '0')}</span>
        <h3>${esc(node.label)}</h3>
        <p>${esc(node.detail)}</p>
      </div>
    </li>
  `).join('');
}

function renderPipelineIntro() {
  const section = SECTIONS.find((item) => item.id === 'pipeline');
  if (!section) return;

  const tldr = document.getElementById('pipelineTldr');
  const detail = document.getElementById('pipelineDetail');

  if (tldr) tldr.textContent = section.tldr;
  if (detail) detail.innerHTML = sectionBody(section);
}

function renderAttacks() {
  document.getElementById('attackButtons').innerHTML = ATTACKS.map((attack) => `
    <button class="attack-btn" type="button" data-attack="${attack.id}">
      ${esc(attack.label)}
      <span class="layer-count">${attack.nodes.length}</span>
    </button>
  `).join('');
}

function renderDocFixes() {
  document.getElementById('docFixes').innerHTML = DOC_FIXES
    .map((fix) => `<li>${esc(fix)}</li>`)
    .join('');
}

function renderQuiz() {
  quizAnswered = 0;
  quizCorrect = 0;

  document.getElementById('quizScore').textContent = `0 / ${QUIZ.length}`;
  document.getElementById('quiz').innerHTML = QUIZ.map((question, index) => `
    <div class="quiz-card" data-q="${index}">
      <p class="quiz-q">
        <span class="quiz-num">${String(index + 1).padStart(2, '0')}</span>
        ${esc(question.q)}
      </p>
      <div class="quiz-options">
        ${question.options.map((option, optionIndex) => `
          <button class="quiz-opt" type="button" data-opt="${optionIndex}"><span class="opt-key">${'ABCD'[optionIndex]}</span>${esc(option)}</button>
        `).join('')}
      </div>
      <p class="quiz-why" hidden></p>
    </div>
  `).join('') + '<div class="quiz-result" id="quizResult" hidden></div>';
}

function updateStats() {
  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = String(value);
  };

  setText('statChanges', FIGURES.length);
  setText('statStops', PIPELINE.length);
  setText('statFeatures', FEATURES.length);
  setText('statQuiz', QUIZ.length);
  setText('statGym', GYM_CHALLENGES.length);
  setText('statLessons', LEARN_LESSONS.length);
  setText('statTerms', GLOSSARY_TERMS.length);
}

function updateProgress() {
  const total = ALL_SECTIONS.length;
  const done = ALL_SECTIONS.filter((section) => studied.has(section.id)).length;
  const text = document.getElementById('progressText');
  const fill = document.getElementById('progressFill');
  const chip = text ? text.closest('.progress-chip') : null;

  if (text) text.textContent = `${done} / ${total}`;
  if (fill) fill.style.width = `${total === 0 ? 0 : (done / total) * 100}%`;

  const groups = groupStats();

  if (chip) {
    chip.title = groups.map((group) => `${group.name}: ${group.done}/${group.total}`).join(' · ');
  }

  const panel = document.getElementById('groupProgress');

  if (!panel) return;

  panel.innerHTML = `
    <p class="group-title">Progress by group</p>
    ${groups.map((group) => `
      <div class="group-row${group.done === group.total ? ' is-done' : ''}">
        <span>${esc(group.name)}</span>
        <span class="group-count">${group.done}/${group.total}</span>
      </div>
    `).join('')}
  `;
}

/* ---------- interactions ---------- */

function selectAttack(id) {
  const attack = ATTACKS.find((item) => item.id === id);
  if (!attack) return;

  document.querySelectorAll('.pipe-node').forEach((node) => {
    const hot = attack.nodes.includes(node.dataset.node);
    node.classList.toggle('is-hot', hot);
    node.classList.toggle('is-dim', !hot);
  });

  document.querySelectorAll('.attack-btn').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.attack === id);
  });

  const story = document.getElementById('attackStory');
  story.innerHTML = `
    <p class="attack-kicker">Attack</p>
    <h3>${esc(attack.label)}</h3>
    <p>${esc(attack.story)}</p>
  `;
}

function resetAttack() {
  document.querySelectorAll('.pipe-node').forEach((node) => {
    node.classList.remove('is-hot', 'is-dim');
  });

  document.querySelectorAll('.attack-btn').forEach((button) => {
    button.classList.remove('is-active');
  });

  document.getElementById('attackStory').innerHTML =
    '<p class="attack-placeholder">Choose a scenario above to light up the pipeline.</p>';
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }

    textarea.remove();
    return copied;
  }
}

function showQuizResult() {
  const result = document.getElementById('quizResult');
  if (!result) return;

  const percent = Math.round((quizCorrect / QUIZ.length) * 100);
  let message = 'Go back to the pipeline and the session guards, then run it again.';

  if (percent === 100) message = 'Clean sweep. You can defend the whole document.';
  else if (percent >= 70) message = 'Solid. Re-read the caveats on the ones you missed.';

  result.hidden = false;
  result.innerHTML = `
    <strong>${quizCorrect} / ${QUIZ.length} correct (${percent}%)</strong>
    <p>${message}</p>
    <button class="btn btn-sm" type="button" data-quiz-restart>Try again</button>
  `;
}

/* ---------- init ---------- */

function initSearch() {
  const input = document.getElementById('search');
  const count = document.getElementById('searchCount');
  const links = [...document.querySelectorAll('.nav-link[data-search]')];
  const sections = [...document.querySelectorAll('.section[data-search]')];

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    let matches = 0;

    links.forEach((link) => {
      const hit = query === '' || link.dataset.search.includes(query);
      link.classList.toggle('is-hidden', !hit);
      if (hit) matches += 1;
    });

    sections.forEach((section) => {
      const hit = query === '' || section.dataset.search.includes(query);
      section.classList.toggle('is-hidden', !hit);
    });

    document.querySelectorAll('.gym-card[data-search]').forEach((card) => {
      const hit = query === '' || card.dataset.search.includes(query);
      card.classList.toggle('is-hidden', !hit);
    });

    document.querySelectorAll('.term-card[data-search]').forEach((card) => {
      const hit = query === '' || card.dataset.search.includes(query);
      card.classList.toggle('is-hidden', !hit);
    });

    document.querySelectorAll('.lesson[data-search]').forEach((card) => {
      const hit = query === '' || card.dataset.search.includes(query);
      card.classList.toggle('is-hidden', !hit);
    });

    if (query === '') applyGlossFilter();

    document.querySelectorAll('.nav-group').forEach((group) => {
      const figureLinks = group.querySelectorAll('.nav-link[data-search]');
      if (figureLinks.length === 0) return;

      const anyVisible = [...figureLinks].some((link) => !link.classList.contains('is-hidden'));
      group.classList.toggle('is-hidden', !anyVisible);
    });

    count.textContent = query === '' ? '' : `${matches} match${matches === 1 ? '' : 'es'}`;
  });
}

function openMenu() {
  document.getElementById('sidebar').classList.add('is-open');
  document.getElementById('scrim').hidden = false;
  document.getElementById('menuBtn').setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  document.getElementById('sidebar').classList.remove('is-open');
  document.getElementById('scrim').hidden = true;
  document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

function setNavCollapsed(collapsed) {
  const shell = document.querySelector('.shell');
  const toggle = document.getElementById('navToggle');
  const label = collapsed ? 'Show navigation' : 'Hide navigation';

  if (!shell || !toggle) return;

  shell.classList.toggle('is-nav-collapsed', collapsed);
  toggle.setAttribute('aria-expanded', String(!collapsed));
  toggle.setAttribute('aria-label', label);
  toggle.title = label;

  try {
    localStorage.setItem(NAV_STATE_KEY, collapsed ? '1' : '0');
  } catch {
    /* private mode: the choice just will not persist */
  }
}

function initNavToggle() {
  const shell = document.querySelector('.shell');
  const toggle = document.getElementById('navToggle');

  if (!shell || !toggle) return;

  let collapsed = false;

  try {
    collapsed = localStorage.getItem(NAV_STATE_KEY) === '1';
  } catch {
    collapsed = false;
  }

  setNavCollapsed(collapsed);

  toggle.addEventListener('click', () => {
    setNavCollapsed(!shell.classList.contains('is-nav-collapsed'));
  });
}

function initMenu() {
  document.getElementById('menuBtn').addEventListener('click', openMenu);
  document.getElementById('drawerClose').addEventListener('click', closeMenu);
  document.getElementById('scrim').addEventListener('click', closeMenu);

  document.getElementById('nav').addEventListener('click', (event) => {
    if (event.target.closest('.nav-link') && window.innerWidth <= 1080) closeMenu();
  });
}

function initScrollSpy() {
  if (!('IntersectionObserver' in window)) return;

  const links = [...document.querySelectorAll('.nav-link[data-nav]')];
  const targets = [...document.querySelectorAll('[data-spy]')];
  const pipeline = document.getElementById('pipeline-section');

  const setActive = (id) => {
    links.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === id);
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });

  targets.forEach((target) => observer.observe(target));

  setActive('pipeline-section');

  window.addEventListener('scroll', () => {
    if (pipeline && window.scrollY < pipeline.offsetTop - 140) {
      setActive('pipeline-section');
    }
  }, { passive: true });
}

function initKeyboard() {
  document.addEventListener('keydown', (event) => {
    const typing = event.target instanceof HTMLElement
      && (event.target.tagName === 'INPUT'
        || event.target.tagName === 'TEXTAREA'
        || event.target.isContentEditable);

    if (event.key === '/' && !typing) {
      event.preventDefault();
      document.getElementById('search').focus();
      return;
    }

    if (event.key === 'Escape') {
      const search = document.getElementById('search');

      if (document.activeElement === search && search.value !== '') {
        search.value = '';
        search.dispatchEvent(new Event('input'));
        return;
      }

      closeMenu();
    }
  });
}

function initScrollChrome() {
  const bar = document.getElementById('readBar');
  const topbar = document.querySelector('.topbar');
  const toTop = document.getElementById('toTop');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;

  const update = () => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const percent = range > 0 ? Math.min(100, (window.scrollY / range) * 100) : 0;

    if (bar) bar.style.width = `${percent}%`;
    if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 8);
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 620);

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;

    ticking = true;
    window.requestAnimationFrame(update);
  }, { passive: true });

  window.addEventListener('resize', update);

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
    });
  }

  update();
}

function initDelegates() {
  document.getElementById('attackReset').addEventListener('click', resetAttack);

  document.addEventListener('click', async (event) => {
    const copyButton = event.target.closest('[data-copy]');
    if (copyButton) {
      const text = CODE_STORE.get(copyButton.dataset.copy);
      if (!text) return;

      const copied = await copyText(text);
      copyButton.textContent = copied ? 'Copied' : 'Failed';
      copyButton.classList.toggle('is-copied', copied);

      window.setTimeout(() => {
        copyButton.textContent = 'Copy';
        copyButton.classList.remove('is-copied');
      }, 1200);

      return;
    }

    const refButton = event.target.closest('[data-ref]');
    if (refButton) {
      const copied = await copyText(refButton.dataset.ref);

      refButton.classList.toggle('is-copied', copied);

      window.setTimeout(() => refButton.classList.remove('is-copied'), 1200);

      return;
    }

    const citeButton = event.target.closest('[data-cite]');
    if (citeButton) {
      const copied = await copyText(citeButton.dataset.cite);

      if (!citeButton.dataset.label) citeButton.dataset.label = citeButton.textContent;

      citeButton.textContent = copied ? 'Copied ✓' : 'Copy failed';
      citeButton.classList.toggle('is-copied', copied);

      window.setTimeout(() => {
        citeButton.textContent = citeButton.dataset.label;
        citeButton.classList.remove('is-copied');
      }, 1200);

      return;
    }

    const naiveButton = event.target.closest('[data-naive]');
    if (naiveButton) {
      const card = document.getElementById(`naive-${naiveButton.dataset.naive}`);
      if (!card) return;

      const open = card.hidden;

      card.hidden = !open;
      naiveButton.setAttribute('aria-expanded', String(open));
      naiveButton.textContent = open ? 'Hide naive version' : 'Naive version';

      return;
    }

    const expandButton = event.target.closest('[data-expand]');
    if (expandButton) {
      const body = document.getElementById(expandButton.dataset.expand);
      if (!body) return;

      const collapsed = body.classList.toggle('is-collapsed');
      expandButton.textContent = collapsed
        ? `Show all ${expandButton.dataset.lines} lines`
        : 'Collapse';

      return;
    }

    const studyButton = event.target.closest('[data-study]');
    if (studyButton) {
      const id = studyButton.dataset.study;

      if (studied.has(id)) studied.delete(id);
      else studied.add(id);

      saveStudied();

      const on = studied.has(id);
      studyButton.setAttribute('aria-pressed', String(on));
      studyButton.textContent = on ? 'Studied ✓' : 'Mark studied';

      document.querySelectorAll(`.nav-link[data-id="${id}"]`).forEach((link) => {
        link.classList.toggle('is-studied', on);
      });

      updateProgress();
      return;
    }

    const attackButton = event.target.closest('[data-attack]');
    if (attackButton) {
      selectAttack(attackButton.dataset.attack);
      return;
    }

    const quizOption = event.target.closest('.quiz-opt');
    if (quizOption) {
      const card = quizOption.closest('.quiz-card');
      if (!card || card.dataset.done === '1') return;

      const question = QUIZ[Number(card.dataset.q)];
      const chosen = Number(quizOption.dataset.opt);

      card.dataset.done = '1';

      card.querySelectorAll('.quiz-opt').forEach((button, index) => {
        button.disabled = true;
        if (index === question.answer) button.classList.add('is-correct');
        if (index === chosen && chosen !== question.answer) button.classList.add('is-wrong');
      });

      const why = card.querySelector('.quiz-why');
      why.textContent = question.why;
      why.hidden = false;

      quizAnswered += 1;
      if (chosen === question.answer) quizCorrect += 1;

      document.getElementById('quizScore').textContent = `${quizCorrect} / ${QUIZ.length}`;

      if (quizAnswered === QUIZ.length) showQuizResult();
      return;
    }

    if (event.target.closest('[data-quiz-restart]')) {
      renderQuiz();
    }
  });
}

/* ---------- boot ---------- */

renderNav();
renderSections();
renderFeatures();
renderPipeline();
renderPipelineIntro();
renderAttacks();
renderQuiz();
renderDocFixes();
initTeach();
initGym();
updateStats();
updateProgress();
initSearch();
initNavToggle();
initMenu();
initScrollSpy();
initKeyboard();
initDelegates();
initScrollChrome();
