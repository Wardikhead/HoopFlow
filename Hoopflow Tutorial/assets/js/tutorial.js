/* HoopFlow Tutorial — shared shell, progress tracking, search, and lightbox. */
(function () {
  'use strict';

  var DATA = window.HOOPFLOW_TUTORIAL;
  if (!DATA || !Array.isArray(DATA.pages)) return;

  var html = document.documentElement;
  var PAGE_ID = document.body.dataset.page || 'home';
  var CURRENT = DATA.pages.filter(function (p) { return p.id === PAGE_ID; })[0] || DATA.pages[0];
  var IS_HOME = CURRENT.id === 'home';
  var MOBILE = window.matchMedia('(max-width: 1080px)');
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
  var KEYS = { progress: 'hf-docs-progress-v1', theme: 'hf-docs-theme', nav: 'hf-docs-nav' };

  var ICON_PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    login: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M10 8l4 4-4 4"/><path d="M14 12H3"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v2a4 4 0 0 0 4 4"/><path d="M16 6h4v2a4 4 0 0 1-4 4"/><path d="M12 13v4"/><path d="M8 21h8"/><path d="M9 17h6v4H9z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    ticket: '<path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v3Z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function icon(name, cls) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStorage(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* Private mode: progress still works for this visit. */ }
  }

  /* ------------------------------------------------------------
     Progress
     ------------------------------------------------------------ */
  var doneMap = (function () {
    var out = {};
    var raw = readStorage(KEYS.progress);
    if (!raw) return out;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        Object.keys(parsed).forEach(function (pageId) {
          if (Array.isArray(parsed[pageId])) {
            out[pageId] = parsed[pageId].filter(function (id) { return typeof id === 'string'; });
          }
        });
      }
    } catch (e) { /* Ignore a corrupt saved value. */ }
    return out;
  })();

  function saveProgress() { writeStorage(KEYS.progress, JSON.stringify(doneMap)); }
  function isDone(pageId, stepId) { return (doneMap[pageId] || []).indexOf(stepId) !== -1; }
  function countDone(pageId) {
    var page = DATA.pages.filter(function (p) { return p.id === pageId; })[0];
    if (!page || !page.steps || !page.steps.length) return { done: 0, total: 0 };
    var done = doneMap[pageId] || [];
    return { done: page.steps.filter(function (s) { return done.indexOf(s.id) !== -1; }).length, total: page.steps.length };
  }
  function overall() {
    var sum = { done: 0, total: 0 };
    DATA.pages.forEach(function (page) {
      if (!page.steps || !page.steps.length) return;
      var c = countDone(page.id);
      sum.done += c.done; sum.total += c.total;
    });
    return sum;
  }
  function pct(c) { return c.total ? Math.round((c.done / c.total) * 100) : 0; }

  /* ------------------------------------------------------------
     Shell injection
     ------------------------------------------------------------ */
  var NAV_ICONS = { home: 'home', 'start-here': 'login', organizer: 'trophy', coach: 'users', fan: 'ticket' };
  var REF_LINKS = [
    { hash: '#demo', label: 'Sample data' },
    { hash: '#permissions', label: 'Roles and permissions' },
    { hash: '#flow', label: 'Matchday flow' },
    { hash: '#troubleshooting', label: 'Troubleshooting & FAQ' }
  ];

  function refHref(hash) { return IS_HOME ? hash : 'index.html' + hash; }

  function railHtml() {
    var guides = DATA.pages.filter(function (p) { return p.id !== 'home' && p.id !== 'start-here'; });
    var startPages = DATA.pages.filter(function (p) { return p.id === 'home' || p.id === 'start-here'; });

    function link(page) {
      var active = CURRENT.id === page.id;
      var c = countDone(page.id);
      return '<a class="rail__link' + (active ? ' is-active' : '') + '" href="' + page.href + '" data-rail-link="' + page.id + '"' + (active ? ' aria-current="page"' : '') + ' title="' + esc(page.nav || page.title) + '">' +
        '<span class="rail__link-ico">' + icon(NAV_ICONS[page.id] || 'home') + '</span>' +
        '<span class="rail__label-text">' + esc(page.id === 'home' ? 'Overview' : (page.id === 'start-here' ? 'Sign in & accounts' : page.nav)) + '</span>' +
        (c.total ? '<span class="rail__count" data-rail-link-count="' + page.id + '" aria-label="' + c.done + ' of ' + c.total + ' steps done">' + c.done + '/' + c.total + '</span>' : '') +
        '</a>';
    }

    function roleLink(page) {
      var out = link(page);
      if (CURRENT.id === page.id && CURRENT.steps && CURRENT.steps.length) {
        out += '<ol class="rail__steps" aria-label="Steps in this guide">' + CURRENT.steps.map(function (step, i) {
          return '<li><a class="rail__step" href="#' + step.id + '" data-rail-step="' + step.id + '">' +
            '<span class="rail__step-num">' + String(i + 1).padStart(2, '0') + '</span>' +
            '<span class="rail__step-title">' + esc(step.title) + '</span>' +
            '<span class="rail__step-check" aria-hidden="true">✓</span>' +
            '</a></li>';
        }).join('') + '</ol>';
      }
      return out;
    }

    return '' +
      '<div class="rail__top">' +
        '<a class="rail__brand" href="index.html" aria-label="HoopFlow Tutorial home">' +
          '<img src="assets/brand/hoopflow-icon.png" alt="" width="40" height="40">' +
          '<span class="rail__brand-text"><span class="rail__word">Hoop<span class="flow">Flow</span></span><span class="rail__tag">Tutorial</span></span>' +
        '</a>' +
        '<button type="button" class="icon-btn rail__close" data-nav-close aria-label="Close navigation">' + icon('close') + '</button>' +
      '</div>' +
      '<nav class="rail__nav" aria-label="Tutorial sections">' +
        '<div class="rail__group"><p class="rail__label">Start here</p>' + startPages.map(link).join('') + '</div>' +
        '<div class="rail__group"><p class="rail__label">Role guides</p>' + guides.map(roleLink).join('') + '</div>' +
        '<div class="rail__group"><p class="rail__label">Reference</p>' + REF_LINKS.map(function (item) {
          return '<a class="rail__link" href="' + refHref(item.hash) + '" title="' + esc(item.label) + '"><span class="rail__link-ico">' + icon('search') + '</span><span class="rail__label-text">' + esc(item.label) + '</span></a>';
        }).join('') + '</div>' +
      '</nav>' +
      '<div class="rail__foot">' +
        '<div class="rail__progress">' +
          '<div class="rail__progress-top"><span>Your progress</span><strong data-rail-progress-text>0 / 0</strong></div>' +
          '<span class="meter meter--rail" aria-hidden="true"><span data-rail-progress-fill></span></span>' +
          '<p>Saved in this browser</p>' +
        '</div>' +
        '<p class="rail__note">Screens from the HoopFlow app, captured on a training copy.</p>' +
      '</div>';
  }

  function topbarHtml() {
    var isMac = /Mac|iPhone|iPad|iPod/i.test(window.navigator.platform || window.navigator.userAgent || '');
    return '' +
      '<button type="button" class="icon-btn topbar__menu" data-nav-toggle aria-label="Open navigation" aria-controls="rail" aria-expanded="false">' + icon('panel', 'ico-panel') + icon('menu', 'ico-menu') + '</button>' +
      '<nav class="topbar__crumbs" aria-label="Breadcrumb">' +
        '<a class="crumb-root" href="index.html">Tutorial</a><span class="sep" aria-hidden="true">/</span>' +
        '<span aria-current="page" data-topbar-current>' + esc(CURRENT.id === 'home' ? 'Overview' : (CURRENT.nav || CURRENT.title)) + '</span>' +
      '</nav>' +
      '<div class="topbar__spacer"></div>' +
      '<div class="topbar__actions">' +
        '<button type="button" class="search-trigger" data-search-open aria-label="Search the tutorial" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">' +
          icon('search') + '<span class="search-trigger__text">Search steps, tasks, or screens…</span><kbd class="search-trigger__kbd">' + (isMac ? '⌘K' : 'Ctrl K') + '</kbd>' +
        '</button>' +
        '<div class="progress-chip" data-progress-chip title="Steps marked done in this guide">' +
          '<span class="progress-chip__track" aria-hidden="true"><span data-topbar-progress-fill></span></span>' +
          '<span data-topbar-progress-text>0 / 0 done</span>' +
        '</div>' +
        '<button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="Switch to dark theme" title="Switch to dark theme">' + icon('moon', 'icon-moon') + icon('sun', 'icon-sun') + '</button>' +
      '</div>';
  }

  function footerHtml() {
    var guideLinks = DATA.pages.filter(function (p) { return p.id !== 'home'; }).map(function (p) {
      return '<a href="' + p.href + '">' + esc(p.id === 'start-here' ? 'Sign in & accounts' : p.nav) + '</a>';
    }).join('');
    var refLinks = REF_LINKS.map(function (item) {
      return '<a href="' + refHref(item.hash) + '">' + esc(item.label) + '</a>';
    }).join('');
    return '' +
      '<div class="doc-footer__inner">' +
        '<div class="doc-footer__brand">' +
          '<a class="doc-footer__logo" href="index.html" aria-label="HoopFlow Tutorial home">' +
            '<img class="logo-light" src="assets/brand/wordmark-light.png" alt="HoopFlow"><img class="logo-dark" src="assets/brand/wordmark-dark.png" alt="" aria-hidden="true">' +
          '</a>' +
          '<p class="doc-footer__tag">The tournament workspace, explained step by step.</p>' +
          '<p class="doc-footer__note">Built from the HoopFlow app. Every screenshot comes from a training copy with sample data, so real names, teams, and payments may look different.</p>' +
        '</div>' +
        '<div class="doc-footer__cols">' +
          '<div class="doc-footer__col"><strong>Guides</strong>' + guideLinks + '</div>' +
          '<div class="doc-footer__col"><strong>Reference</strong>' + refLinks + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="doc-footer__bottom">' +
        '<span>HoopFlow Tutorial · HTML, CSS, and JavaScript · Works offline from index.html</span>' +
        '<a href="#main">Back to top ' + icon('arrowUp') + '</a>' +
      '</div>';
  }

  function dialogsHtml() {
    return '' +
      '<dialog class="search-dialog" id="searchDialog" aria-labelledby="searchTitle">' +
        '<h2 class="sr-only" id="searchTitle">Search the HoopFlow tutorial</h2>' +
        '<div class="search-dialog__head">' +
          '<span class="search-dialog__ico">' + icon('search') + '</span>' +
          '<label class="sr-only" for="searchInput">Search the tutorial</label>' +
          '<input class="search-dialog__input" id="searchInput" type="search" placeholder="Search steps, tasks, or screens…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="searchResults" aria-autocomplete="list">' +
          '<button type="button" class="kbd-btn" data-search-close aria-label="Close search">Esc</button>' +
        '</div>' +
        '<div class="search-dialog__meta"><span id="searchCount" role="status" aria-live="polite">Jump to a guide</span><span class="search-dialog__hint">↑↓ move · Enter open</span></div>' +
        '<div class="search-results" id="searchResults" role="listbox" aria-label="Search results"></div>' +
        '<div class="search-dialog__foot"><span>Try</span>' +
          ['bracket', 'payment', 'roster', 'live score', 'standings'].map(function (word) {
            return '<button type="button" class="search-suggest" data-search-suggest="' + word + '">' + word + '</button>';
          }).join('') +
        '</div>' +
      '</dialog>' +
      '<dialog class="lightbox" id="lightbox" aria-labelledby="lightboxCaption">' +
        '<button type="button" class="icon-btn lightbox__close" data-lightbox-close aria-label="Close image">' + icon('close') + '</button>' +
        '<figure class="lightbox__figure">' +
          '<img class="lightbox__img" id="lightboxImg" src="" alt="">' +
          '<figcaption class="lightbox__cap" id="lightboxCaption"></figcaption>' +
        '</figure>' +
      '</dialog>' +
      '<div class="doc-toast" id="docToast" role="status" aria-live="polite" aria-atomic="true"></div>' +
      '<div class="ajax-progress" aria-hidden="true"><span></span></div>' +
      '<div class="sr-only" id="routeStatus" role="status" aria-live="polite" aria-atomic="true"></div>';
  }

  function injectStepRail() {
    var left = $('[data-step-rail]', mainEl || document);
    if (left && CURRENT.steps && CURRENT.steps.length) {
      left.innerHTML = '<nav class="step-rail" aria-label="Steps in this guide">' + CURRENT.steps.map(function (step, i) {
        return '<a class="step-chip" href="#' + step.id + '" data-step-chip="' + step.id + '">' +
          '<span class="step-chip__num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span>' + esc(step.title) + '</span>' +
          '<span class="step-chip__check" aria-hidden="true">✓</span>' +
          '</a>';
      }).join('') + '</nav>';
    }
  }

  function injectShell() {
    var rail = $('[data-rail]');
    var topbar = $('[data-topbar]');
    if (rail) rail.innerHTML = railHtml();
    if (topbar) topbar.innerHTML = topbarHtml();

    var footer = document.createElement('footer');
    footer.className = 'doc-footer';
    footer.setAttribute('data-footer', '');
    footer.innerHTML = footerHtml();
    document.body.appendChild(footer);

    var holder = document.createElement('div');
    holder.innerHTML = dialogsHtml();
    while (holder.firstChild) document.body.appendChild(holder.firstChild);

    injectStepRail();
  }

  /* ------------------------------------------------------------
     DOM references (filled after injection)
     ------------------------------------------------------------ */
  var rail, topbar, mainEl, footerEl, scrim;
  var searchDialog, searchInput, searchResultsEl, searchCountEl;
  var lightbox, lightboxImg, lightboxCap, toastEl, routeStatusEl;
  var scrollProgressEl, toastTimer = null;

  function cacheDom() {
    rail = $('[data-rail]'); topbar = $('[data-topbar]');
    mainEl = $('#main'); footerEl = $('[data-footer]'); scrim = $('[data-scrim]');
    searchDialog = $('#searchDialog'); searchInput = $('#searchInput');
    searchResultsEl = $('#searchResults'); searchCountEl = $('#searchCount');
    lightbox = $('#lightbox'); lightboxImg = $('#lightboxImg'); lightboxCap = $('#lightboxCaption');
    toastEl = $('#docToast'); routeStatusEl = $('#routeStatus'); scrollProgressEl = $('[data-scroll-progress]');
  }

  function syncModalClass() {
    var dialogsOpen = Boolean(document.querySelector('dialog[open]'));
    html.classList.toggle('modal-open', dialogsOpen || (navOpen && MOBILE.matches));
  }

  /* ------------------------------------------------------------
     Theme
     ------------------------------------------------------------ */
  function currentTheme() { return html.dataset.theme === 'dark' ? 'dark' : 'light'; }

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    html.dataset.theme = next;
    writeStorage(KEYS.theme, next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#080d17' : '#f2f0ea');
    var label = next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    });
  }

  /* ------------------------------------------------------------
     Mobile drawer + collapsible rail
     ------------------------------------------------------------ */
  var navOpen = false;

  function setNavOpen(open, opts) {
    opts = opts || {};
    if (!MOBILE.matches) open = false;
    navOpen = Boolean(open);
    html.classList.toggle('nav-open', navOpen);
    if (scrim) scrim.hidden = !navOpen;
    if (rail) rail.inert = MOBILE.matches && !navOpen;
    [mainEl, footerEl].forEach(function (el) {
      if (!el) return;
      if (navOpen) el.setAttribute('inert', ''); else el.removeAttribute('inert');
    });
    updateNavToggle();
    syncModalClass();
    if (navOpen) {
      var closeBtn = $('[data-nav-close]', rail);
      window.requestAnimationFrame(function () { if (closeBtn) closeBtn.focus(); });
    } else if (opts.restoreFocus) {
      var toggle = $('[data-nav-toggle]');
      if (toggle) toggle.focus();
    }
  }

  function updateNavToggle() {
    var btn = $('[data-nav-toggle]');
    if (!btn) return;
    if (MOBILE.matches) {
      btn.setAttribute('aria-label', navOpen ? 'Close navigation' : 'Open navigation');
      btn.setAttribute('title', navOpen ? 'Close navigation' : 'Open navigation');
      btn.setAttribute('aria-expanded', String(navOpen));
    } else {
      var collapsed = html.dataset.nav === 'collapsed';
      btn.setAttribute('aria-label', collapsed ? 'Expand navigation' : 'Collapse navigation');
      btn.setAttribute('title', collapsed ? 'Expand navigation' : 'Collapse navigation');
      btn.setAttribute('aria-expanded', String(!collapsed));
    }
  }

  function toggleRail() {
    if (MOBILE.matches) {
      setNavOpen(!navOpen, { restoreFocus: true });
      return;
    }
    var next = html.dataset.nav === 'collapsed' ? '' : 'collapsed';
    if (next) html.dataset.nav = next; else delete html.dataset.nav;
    writeStorage(KEYS.nav, next ? '1' : '0');
    updateNavToggle();
    updateScrollProgress();
    updateScrollSpy();
  }

  function onBreakpointChange() {
    if (!MOBILE.matches && navOpen) setNavOpen(false);
    else {
      if (rail) rail.inert = MOBILE.matches && !navOpen;
      if (scrim) scrim.hidden = true;
      updateNavToggle();
      syncModalClass();
    }
    updateScrollProgress();
    updateScrollSpy();
  }

  /* ------------------------------------------------------------
     Step progress UI
     ------------------------------------------------------------ */
  function updateProgressUI() {
    var all = overall();
    var top = IS_HOME ? overall() : countDone(CURRENT.id);

    $$('[data-rail-progress-text]').forEach(function (el) { el.textContent = all.done + ' / ' + all.total; });
    $$('[data-rail-progress-fill]').forEach(function (el) { el.style.width = pct(all) + '%'; });
    $$('[data-topbar-progress-fill]').forEach(function (el) { el.style.width = pct(top) + '%'; });
    $$('[data-topbar-progress-text]').forEach(function (el) { el.textContent = top.done + ' / ' + top.total + ' done'; });
    var chip = $('[data-progress-chip]');
    if (chip) chip.setAttribute('aria-label', 'Progress: ' + top.done + ' of ' + top.total + ' steps marked done');

    DATA.pages.forEach(function (page) {
      var c = countDone(page.id);
      var link = $('[data-rail-link="' + page.id + '"]');
      if (link) link.classList.toggle('is-complete', c.total > 0 && c.done === c.total);
      $$('[data-rail-link-count="' + page.id + '"]').forEach(function (el) {
        el.textContent = c.done + '/' + c.total;
        el.setAttribute('aria-label', c.done + ' of ' + c.total + ' steps done');
      });

      var card = $('[data-progress-card="' + page.id + '"]');
      if (card) {
        var bar = $('[data-progress-bar]', card);
        var count = $('[data-progress-count]', card);
        var label = $('[data-progress-label]', card);
        if (bar) {
          bar.setAttribute('aria-valuemax', String(c.total));
          bar.setAttribute('aria-valuenow', String(c.done));
          var fill = bar.querySelector('span');
          if (fill) fill.style.width = pct(c) + '%';
        }
        if (count) count.textContent = String(c.done);
        if (label) label.textContent = c.total > 0 && c.done === c.total ? 'Complete' : (c.done ? 'In progress' : 'Not started');
        card.classList.toggle('is-complete', c.total > 0 && c.done === c.total);
      }
    });

    if (CURRENT.steps && CURRENT.steps.length) {
      var cur = countDone(CURRENT.id);
      $$('[data-guide-done]').forEach(function (el) { el.textContent = String(cur.done); });
      $$('[data-guide-total]').forEach(function (el) { el.textContent = String(cur.total); });
      $$('[data-guide-fill]').forEach(function (el) { el.style.width = pct(cur) + '%'; });
      var guideBar = $('[data-guide-progress] .meter');
      if (guideBar) {
        guideBar.setAttribute('aria-valuemax', String(cur.total));
        guideBar.setAttribute('aria-valuenow', String(cur.done));
      }
    }

    $$('[data-done]').forEach(function (btn) {
      var stepId = btn.dataset.done;
      var done = CURRENT.steps && CURRENT.steps.length ? isDone(CURRENT.id, stepId) : false;
      btn.setAttribute('aria-pressed', String(done));
      var label = $('[data-done-label]', btn);
      if (label) label.textContent = done ? 'Step complete' : 'Mark step done';
      var step = btn.closest('.step');
      if (step) step.classList.toggle('is-done', done);
    });

    if (CURRENT.steps && CURRENT.steps.length) {
      $$('[data-rail-step]').forEach(function (a) { a.classList.toggle('is-done', isDone(CURRENT.id, a.dataset.railStep)); });
      $$('[data-step-chip]').forEach(function (a) { a.classList.toggle('is-done', isDone(CURRENT.id, a.dataset.stepChip)); });
    }
  }

  function toggleStep(stepId) {
    if (!CURRENT.steps || !CURRENT.steps.length) return;
    if (!CURRENT.steps.some(function (s) { return s.id === stepId; })) return;
    var list = new Set(doneMap[CURRENT.id] || []);
    var next = !list.has(stepId);
    if (next) list.add(stepId); else list.delete(stepId);
    doneMap[CURRENT.id] = Array.from(list);
    saveProgress();
    updateProgressUI();
    if (next) {
      var step = document.getElementById(stepId);
      if (step && !REDUCED.matches) {
        step.classList.remove('is-target');
        window.requestAnimationFrame(function () { step.classList.add('is-target'); });
        window.setTimeout(function () { step.classList.remove('is-target'); }, 1900);
      }
    }
  }

  /* ------------------------------------------------------------
     Scroll: reading progress + step scrollspy
     ------------------------------------------------------------ */
  var activeStep = null;
  var scrollQueued = false;

  function setActiveStep(id) {
    if (id === activeStep) return;
    activeStep = id;
    $$('[data-rail-step]').forEach(function (a) {
      var on = a.dataset.railStep === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    $$('[data-step-chip]').forEach(function (a) {
      var on = a.dataset.stepChip === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  function updateScrollSpy() {
    var steps = $$('.step');
    if (!steps.length) return;
    var current = null;
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].getBoundingClientRect().top <= 150) current = steps[i].id; else break;
    }
    var doc = document.documentElement;
    if (!current && window.innerHeight + window.scrollY >= doc.scrollHeight - 4) current = steps[steps.length - 1].id;
    setActiveStep(current);
  }

  function updateScrollProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (scrollProgressEl) scrollProgressEl.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    updateScrollSpy();
  }

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(function () {
      scrollQueued = false;
      updateScrollProgress();
    });
  }

  /* ------------------------------------------------------------
     Reveal on scroll (only hides content once JS is ready)
     ------------------------------------------------------------ */
  var revealObserver = null;

  function setupReveal() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    var els = $$('.reveal');
    if (!els.length) {
      html.classList.remove('reveal-ready');
      return;
    }
    if (REDUCED.matches || !('IntersectionObserver' in window)) {
      html.classList.remove('reveal-ready');
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) el.classList.add('is-visible');
    });
    html.classList.add('reveal-ready');
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          if (revealObserver) revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.04 });
    els.forEach(function (el) { if (!el.classList.contains('is-visible')) revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------
     Search
     ------------------------------------------------------------ */
  var searchItems = [], searchResults = [], searchTokens = [], searchActive = -1;

  function buildSearchIndex() {
    DATA.pages.forEach(function (page) {
      var overview = page.id === 'home' ? 'Overview' : (page.role + ' guide');
      searchItems.push({ type: 'page', pageId: page.id, label: overview, title: page.title, summary: page.summary, href: page.href, keywords: page.keywords || '' });
      (page.steps || []).forEach(function (step, i) {
        searchItems.push({
          type: 'step', pageId: page.id,
          label: page.id === 'home' ? 'Overview' : (page.nav + ' · Step ' + (i + 1)),
          title: step.title, summary: step.summary, href: page.href + '#' + step.id,
          keywords: (step.keywords || '') + ' ' + page.title
        });
      });
    });
    (DATA.extras || []).forEach(function (extra) {
      searchItems.push({ type: 'extra', pageId: 'home', label: extra.label, title: extra.title, summary: extra.summary, href: extra.href, keywords: extra.keywords || '' });
    });
  }

  function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function highlight(text, tokens) {
    var clean = String(text == null ? '' : text);
    var usable = tokens.filter(function (t) { return t.length > 0; }).sort(function (a, b) { return b.length - a.length; });
    if (!usable.length) return esc(clean);
    var re = new RegExp('(' + usable.map(escapeRegExp).join('|') + ')', 'ig');
    return clean.split(re).map(function (part, i) { return i % 2 === 1 ? '<mark>' + esc(part) + '</mark>' : esc(part); }).join('');
  }

  function renderResults(raw) {
    if (!searchResultsEl) return;
    var q = String(raw == null ? '' : raw).trim();
    var lower = q.toLowerCase();
    var tokens = lower.split(/\s+/).filter(Boolean);
    var scored;

    if (!tokens.length) {
      scored = searchItems
        .filter(function (item) { return (item.type === 'page' && item.pageId !== 'home') || item.type === 'extra'; })
        .map(function (item, i) { return { item: item, score: 0, i: i }; });
    } else {
      scored = [];
      searchItems.forEach(function (item, i) {
        var hay = (item.title + ' ' + item.summary + ' ' + item.label + ' ' + (item.keywords || '')).toLowerCase();
        if (!tokens.every(function (t) { return hay.indexOf(t) !== -1; })) return;
        var title = item.title.toLowerCase();
        var kw = (item.keywords || '').toLowerCase();
        var label = item.label.toLowerCase();
        var summary = item.summary.toLowerCase();
        var score = 0;
        if (title === lower) score += 30;
        if (title.indexOf(lower) !== -1) score += 12;
        tokens.forEach(function (t) {
          if (title.indexOf(t) !== -1) score += 6;
          if (kw.indexOf(t) !== -1) score += 3;
          if (label.indexOf(t) !== -1) score += 2;
          if (summary.indexOf(t) !== -1) score += 1;
        });
        if (item.type === 'step') score += 1;
        scored.push({ item: item, score: score, i: i });
      });
      scored.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    }

    var total = scored.length;
    searchResults = scored.slice(0, 16).map(function (x) { return x.item; });
    searchTokens = tokens;
    searchActive = searchResults.length ? 0 : -1;

    if (searchCountEl) {
      searchCountEl.textContent = tokens.length
        ? (total ? 'Showing ' + searchResults.length + ' of ' + total + ' match' + (total === 1 ? '' : 'es') + ' for “' + q + '”' : 'No matches for “' + q + '”')
        : 'Jump to a guide or reference topic';
    }

    if (!searchResults.length) {
      searchResultsEl.innerHTML = '<div class="search-empty"><strong>No matches found</strong>' +
        '<p>Try a shorter word or a task name. For example:</p>' +
        '<div class="search-suggest-row">' + ['bracket', 'verify payment', 'roster', 'live score'].map(function (w) {
          return '<button type="button" class="search-suggest" data-search-suggest="' + esc(w) + '">' + esc(w) + '</button>';
        }).join('') + '</div></div>';
      if (searchInput) searchInput.removeAttribute('aria-activedescendant');
      return;
    }

    searchResultsEl.innerHTML = searchResults.map(function (item, i) {
      return '<a class="sr-item" id="sr-' + i + '" role="option" aria-selected="' + (i === 0 ? 'true' : 'false') + '" href="' + esc(item.href) + '">' +
        '<span class="sr-item__label">' + esc(item.label) + '</span>' +
        '<strong>' + highlight(item.title, tokens) + '</strong>' +
        '<span class="sr-item__snippet">' + highlight(item.summary, tokens) + '</span>' +
        '</a>';
    }).join('');

    searchResultsEl.scrollTop = 0;
    setSearchActive(0, false);
  }

  function setSearchActive(index, scroll) {
    if (!searchResults.length) { searchActive = -1; return; }
    searchActive = (index + searchResults.length) % searchResults.length;
    $$('.sr-item', searchResultsEl).forEach(function (el, i) {
      var on = i === searchActive;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-selected', String(on));
    });
    var activeEl = $('#sr-' + searchActive, searchResultsEl);
    if (activeEl) {
      if (searchInput) searchInput.setAttribute('aria-activedescendant', activeEl.id);
      if (scroll !== false) activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  function openSearch() {
    if (!searchDialog) return;
    if (lightbox && lightbox.open) lightbox.close();
    if (navOpen) setNavOpen(false);
    if (lightbox && lightbox.open) return;
    if (!searchDialog.open) {
      searchDialog.showModal();
      syncModalClass();
    }
    searchInput.value = '';
    renderResults('');
    window.requestAnimationFrame(function () { searchInput.focus(); });
  }

  function closeSearch() {
    if (searchDialog && searchDialog.open) searchDialog.close();
  }

  /* ------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------ */
  function openLightbox(trigger) {
    var img = trigger.querySelector('img');
    if (!img || !lightbox) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || 'HoopFlow app screenshot';
    var caption = trigger.dataset.caption || '';
    if (!caption) {
      var figure = trigger.closest('figure');
      var figcap = figure ? figure.querySelector('figcaption') : null;
      if (figcap) caption = figcap.textContent.trim();
    }
    lightboxCap.textContent = caption || img.alt || 'HoopFlow app screenshot';
    if (searchDialog && searchDialog.open) searchDialog.close();
    if (!lightbox.open) {
      lightbox.showModal();
      syncModalClass();
    }
    var closeBtn = $('[data-lightbox-close]', lightbox);
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox && lightbox.open) lightbox.close();
  }

  /* ------------------------------------------------------------
     Copy + toast
     ------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2200);
  }

  function copyText(text) {
    if (window.navigator.clipboard && window.isSecureContext) {
      return window.navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (e) { return false; }
  }

  function handleCopy(btn) {
    var value = btn.dataset.copy || '';
    if (!value) return;
    copyText(value).then(function (ok) {
      if (!ok) {
        showToast('Copy failed. Select the text and copy it manually.');
        return;
      }
      var original = btn.innerHTML;
      btn.classList.add('is-copied');
      btn.innerHTML = icon('check') + '<span>Copied</span>';
      showToast('Copied ' + (btn.dataset.copyName || 'text') + ' to the clipboard.');
      window.setTimeout(function () {
        btn.classList.remove('is-copied');
        btn.innerHTML = original;
      }, 1700);
    });
  }

  /* ------------------------------------------------------------
     Events
     ------------------------------------------------------------ */
  function isTyping(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function trapDrawerFocus(e) {
    if (!navOpen || !rail) return;
    var focusables = $$('a[href], button:not([disabled])', rail).filter(function (el) { return el.offsetWidth > 0 && el.offsetHeight > 0; });
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    var active = document.activeElement;
    if (e.shiftKey && (active === first || !rail.contains(active))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && (active === last || !rail.contains(active))) {
      e.preventDefault(); first.focus();
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (e) {
      var t = e.target instanceof Element ? e.target : e.target.parentElement;
      if (!t) return;

      var themeBtn = t.closest('[data-theme-toggle]');
      if (themeBtn) { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark'); return; }

      var navToggle = t.closest('[data-nav-toggle]');
      if (navToggle) { toggleRail(); return; }

      if (t.closest('[data-nav-close]') || t.closest('[data-scrim]')) { setNavOpen(false, { restoreFocus: true }); return; }

      var doneBtn = t.closest('.done-btn[data-done]');
      if (doneBtn) { toggleStep(doneBtn.dataset.done); return; }

      var zoom = t.closest('[data-zoom]');
      if (zoom) { openLightbox(zoom); return; }

      var copyBtn = t.closest('[data-copy]');
      if (copyBtn) { handleCopy(copyBtn); return; }

      var openSearchBtn = t.closest('[data-search-open]');
      if (openSearchBtn) { e.preventDefault(); openSearch(); return; }

      if (t.closest('[data-search-close]')) { closeSearch(); return; }

      var resultLink = t.closest('.sr-item');
      if (resultLink) { closeSearch(); }

      var suggest = t.closest('[data-search-suggest]');
      if (suggest) {
        e.preventDefault();
        if (searchInput) {
          searchInput.value = suggest.dataset.searchSuggest || '';
          searchInput.focus();
          renderResults(searchInput.value);
        }
        return;
      }

      if (t.closest('[data-lightbox-close]')) { closeLightbox(); return; }

      handleLinkClick(e);
    });

    document.addEventListener('pointerover', function (e) {
      var target = e.target instanceof Element ? e.target : null;
      var link = target ? target.closest('a[href]') : null;
      if (link) prefetchFromLink(link);
    });

    document.addEventListener('focusin', function (e) {
      var target = e.target instanceof Element ? e.target : null;
      var link = target ? target.closest('a[href]') : null;
      if (link) prefetchFromLink(link);
    });

    if (rail) {
      rail.addEventListener('click', function (e) {
        var target = e.target instanceof Element ? e.target : null;
        if (target && target.closest('a') && navOpen && MOBILE.matches) setNavOpen(false);
      });
    }

    if (scrim) scrim.addEventListener('click', function () { setNavOpen(false, { restoreFocus: true }); });

    if (searchDialog) {
      searchDialog.addEventListener('click', function (e) { if (e.target === searchDialog) closeSearch(); });
      searchDialog.addEventListener('close', function () { syncModalClass(); });
    }
    if (lightbox) {
      lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
      lightbox.addEventListener('close', function () {
        syncModalClass();
        lightboxImg.src = '';
        if (lightboxImg.alt) lightboxImg.alt = '';
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () { renderResults(searchInput.value); });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (searchResults.length) setSearchActive(searchActive + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (searchResults.length) setSearchActive(searchActive - 1);
        } else if (e.key === 'Enter') {
          var activeEl = searchActive >= 0 ? $('#sr-' + searchActive, searchResultsEl) : null;
          if (activeEl) { e.preventDefault(); activeEl.click(); }
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && navOpen) { trapDrawerFocus(e); return; }
      if (e.key === 'Escape' && navOpen) { e.preventDefault(); setNavOpen(false, { restoreFocus: true }); return; }
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (searchDialog && searchDialog.open) closeSearch(); else openSearch();
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        if ((searchDialog && searchDialog.open) || (lightbox && lightbox.open)) return;
        e.preventDefault();
        openSearch();
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { onScroll(); });
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', function () {
      if (suppressHashChange) return;
      window.setTimeout(function () { handleHash({ instant: false, focusTarget: false }); }, 40);
    });

    if (MOBILE.addEventListener) MOBILE.addEventListener('change', onBreakpointChange);
    else if (MOBILE.addListener) MOBILE.addListener(onBreakpointChange);

    if (REDUCED.addEventListener) {
      REDUCED.addEventListener('change', function () {
        if (REDUCED.matches) $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
      });
    }
  }

  /* ------------------------------------------------------------
     AJAX navigation (every internal guide, step, & reference link)
     ------------------------------------------------------------ */
  var pageCache = Object.create(null);
  var inflightPrefetch = Object.create(null);
  var activeNavAbort = null;
  var navSeq = 0;
  var targetTimer = null;
  var enterTimer = null;
  var suppressHashChange = false;

  function canAjaxCrossPage() {
    return window.location.protocol !== 'file:' &&
      typeof window.fetch === 'function' &&
      typeof window.DOMParser === 'function' &&
      window.history &&
      typeof window.history.pushState === 'function';
  }

  function findPageByUrl(url) {
    if (!url || url.origin !== window.location.origin) return null;
    var baseDir = new URL('.', window.location.href).pathname;
    if (url.pathname.indexOf(baseDir) !== 0) return null;
    var rel = url.pathname.slice(baseDir.length).replace(/^\/+/, '');
    if (!rel) rel = 'index.html';
    var cleanRel = rel.toLowerCase().replace(/\/+$/, '');
    return DATA.pages.filter(function (p) {
      var href = p.href.toLowerCase();
      var stem = href.replace(/\.html$/, '');
      return cleanRel === href || cleanRel === stem;
    })[0] || null;
  }

  function readMetaDescription(doc) {
    var meta = doc.querySelector('meta[name="description"]');
    return meta ? (meta.getAttribute('content') || '') : '';
  }

  function cacheCurrentPage() {
    var m = $('#main');
    if (!m) return;
    pageCache[CURRENT.id] = {
      pageId: CURRENT.id,
      title: document.title,
      description: readMetaDescription(document),
      mainHtml: m.innerHTML
    };
  }

  function fetchPageData(urlHref, targetPage, signal) {
    if (pageCache[targetPage.id]) return Promise.resolve(pageCache[targetPage.id]);
    return window.fetch(urlHref, { signal: signal, credentials: 'same-origin' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).then(function (htmlText) {
      var parsed = new window.DOMParser().parseFromString(htmlText, 'text/html');
      var nextMain = parsed.querySelector('#main');
      if (!nextMain) throw new Error('Missing #main in response');
      var nextId = (parsed.body && parsed.body.getAttribute('data-page')) || targetPage.id;
      var entry = {
        pageId: nextId,
        title: parsed.title || targetPage.title,
        description: readMetaDescription(parsed),
        mainHtml: nextMain.innerHTML
      };
      pageCache[targetPage.id] = entry;
      return entry;
    });
  }

  function prefetchFromLink(link) {
    if (!canAjaxCrossPage()) return;
    var raw = link.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(javascript|mailto|tel):/i.test(raw)) return;
    var targetAttr = link.getAttribute('target');
    if (targetAttr && targetAttr.toLowerCase() !== '_self') return;
    if (link.hasAttribute('download') || link.hasAttribute('data-no-ajax')) return;
    var url;
    try { url = new URL(raw, window.location.href); } catch (err) { return; }
    var targetPage = findPageByUrl(url);
    if (!targetPage || targetPage.id === CURRENT.id) return;
    if (pageCache[targetPage.id] || inflightPrefetch[targetPage.id]) return;
    var conn = window.navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    inflightPrefetch[targetPage.id] = true;
    var done = function () { delete inflightPrefetch[targetPage.id]; };
    fetchPageData(url.href, targetPage).then(done, done);
  }

  function saveHistoryScroll() {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    try {
      window.history.replaceState({
        pageId: CURRENT.id,
        url: window.location.href,
        scrollY: window.scrollY
      }, '', window.location.href);
    } catch (err) { /* Ignore restricted file:// history calls. */ }
  }

  function pushHistoryUrl(urlHref) {
    if (!window.history || typeof window.history.pushState !== 'function') return;
    try {
      suppressHashChange = true;
      window.history.pushState({ pageId: CURRENT.id, url: urlHref, scrollY: 0 }, '', urlHref);
    } catch (err) { /* Ignore restricted file:// history calls. */ }
    window.setTimeout(function () { suppressHashChange = false; }, 60);
  }

  function setNavigating(on) {
    html.classList.toggle('is-navigating', Boolean(on));
    if (mainEl) {
      if (on) mainEl.setAttribute('aria-busy', 'true');
      else mainEl.removeAttribute('aria-busy');
    }
  }

  function focusElNoScroll(el) {
    if (!el) return;
    if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
      el.setAttribute('tabindex', '-1');
    }
    try { el.focus({ preventScroll: true }); } catch (err) { /* Older browsers fallback cleanly. */ }
  }

  function applyPageData(data, url, opts) {
    opts = opts || {};
    var nextPage = DATA.pages.filter(function (p) { return p.id === data.pageId; })[0] || findPageByUrl(url) || CURRENT;
    CURRENT = nextPage;
    PAGE_ID = CURRENT.id;
    IS_HOME = CURRENT.id === 'home';
    document.body.dataset.page = PAGE_ID;
    activeStep = null;

    if (data.title) document.title = data.title;
    var descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && data.description) descMeta.setAttribute('content', data.description);

    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    html.classList.remove('reveal-ready');

    if (mainEl) {
      /* Start the enter animation before the swap so the new content is never painted fully visible first. */
      if (!REDUCED.matches) {
        mainEl.classList.remove('is-entering');
        window.clearTimeout(enterTimer);
        mainEl.classList.add('is-entering');
        enterTimer = window.setTimeout(function () {
          if (mainEl) mainEl.classList.remove('is-entering');
        }, 280);
      }
      mainEl.innerHTML = data.mainHtml;
      injectStepRail();
    }

    if (rail) {
      var railScroll = rail.scrollTop;
      rail.innerHTML = railHtml();
      rail.scrollTop = railScroll;
      rail.inert = MOBILE.matches && !navOpen;
      var activeRailLink = $('[data-rail-link="' + CURRENT.id + '"]', rail);
      if (activeRailLink && typeof activeRailLink.scrollIntoView === 'function') {
        activeRailLink.scrollIntoView({ block: 'nearest' });
      }
    }

    var crumb = $('[data-topbar-current]', topbar);
    if (crumb) crumb.textContent = CURRENT.id === 'home' ? 'Overview' : (CURRENT.nav || CURRENT.title);

    if (footerEl) footerEl.innerHTML = footerHtml();

    updateProgressUI();
    updateNavToggle();

    if (opts.push) pushHistoryUrl(url.href);

    if (url.hash) {
      handleHash({ instant: true, focusTarget: opts.focus !== false });
    } else if (typeof opts.restoreScroll === 'number') {
      window.scrollTo({ top: opts.restoreScroll, left: 0, behavior: 'auto' });
      if (opts.focus !== false) focusElNoScroll(mainEl);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      if (opts.focus !== false) focusElNoScroll(mainEl);
    }

    setupReveal();
    updateScrollProgress();

    if (routeStatusEl) {
      routeStatusEl.textContent = (CURRENT.id === 'home' ? 'Overview' : (CURRENT.nav || CURRENT.title)) + ' loaded';
    }
  }

  function navigateTo(url, opts) {
    opts = opts || {};
    closeSearch();
    closeLightbox();
    if (navOpen) setNavOpen(false);

    var targetPage = findPageByUrl(url);
    if (!targetPage) {
      window.location.assign(url.href);
      return;
    }

    if (targetPage.id === CURRENT.id) {
      if (activeNavAbort) {
        activeNavAbort.abort();
        activeNavAbort = null;
        setNavigating(false);
      }
      if (opts.push && url.href !== window.location.href) {
        saveHistoryScroll();
        pushHistoryUrl(url.href);
      }
      if (url.hash) {
        handleHash({ instant: Boolean(opts.instant), focusTarget: opts.focus !== false });
      } else if (typeof opts.restoreScroll === 'number') {
        window.scrollTo({ top: opts.restoreScroll, left: 0, behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: REDUCED.matches ? 'auto' : 'smooth' });
        if (opts.focus !== false) focusElNoScroll(mainEl);
      }
      updateScrollProgress();
      return;
    }

    if (!canAjaxCrossPage()) {
      window.location.assign(url.href);
      return;
    }

    if (opts.push) saveHistoryScroll();

    var seq = ++navSeq;
    if (activeNavAbort) {
      activeNavAbort.abort();
      activeNavAbort = null;
    }

    if (pageCache[targetPage.id]) {
      setNavigating(false);
      applyPageData(pageCache[targetPage.id], url, opts);
      return;
    }

    var controller = typeof window.AbortController === 'function' ? new window.AbortController() : null;
    activeNavAbort = controller;
    setNavigating(true);

    fetchPageData(url.href, targetPage, controller ? controller.signal : undefined).then(function (data) {
      if (seq !== navSeq) return;
      activeNavAbort = null;
      setNavigating(false);
      applyPageData(data, url, opts);
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      if (seq !== navSeq) return;
      activeNavAbort = null;
      setNavigating(false);
      window.location.assign(url.href);
    });
  }

  function handleLinkClick(e) {
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var t = e.target instanceof Element ? e.target : (e.target && e.target.parentElement);
    if (!t) return;
    var link = t.closest('a[href]');
    if (!link) return;
    if (link.hasAttribute('download') || link.hasAttribute('data-no-ajax')) return;
    var targetAttr = link.getAttribute('target');
    if (targetAttr && targetAttr.toLowerCase() !== '_self') return;
    var raw = link.getAttribute('href');
    if (!raw || /^(javascript|mailto|tel):/i.test(raw)) return;
    var url;
    try { url = new URL(raw, window.location.href); } catch (err) { return; }
    var targetPage = findPageByUrl(url);
    if (!targetPage) return;
    if (targetPage.id !== CURRENT.id && !canAjaxCrossPage()) return;
    e.preventDefault();
    navigateTo(url, { push: true, focus: true });
  }

  function onPopState(e) {
    suppressHashChange = true;
    window.setTimeout(function () { suppressHashChange = false; }, 80);
    var url;
    try { url = new URL(window.location.href); } catch (err) { return; }
    var restoreScroll = e.state && typeof e.state.scrollY === 'number' ? e.state.scrollY : null;
    navigateTo(url, { push: false, focus: false, instant: true, restoreScroll: restoreScroll });
  }

  function handleHash(opts) {
    opts = opts || {};
    var id = '';
    try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { id = ''; }
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: opts.instant ? 'auto' : (REDUCED.matches ? 'auto' : 'smooth'),
      block: 'start'
    });
    if (opts.focusTarget) focusElNoScroll(el);
    if (el.classList.contains('step')) {
      el.classList.remove('is-target');
      window.clearTimeout(targetTimer);
      window.requestAnimationFrame(function () { el.classList.add('is-target'); });
      targetTimer = window.setTimeout(function () { el.classList.remove('is-target'); }, 1900);
    }
  }

  function init() {
    if (readStorage(KEYS.nav) === '1') html.dataset.nav = 'collapsed';
    if (canAjaxCrossPage() && 'scrollRestoration' in window.history) {
      try { window.history.scrollRestoration = 'manual'; } catch (err) { /* Ignore unsupported browsers. */ }
    }
    cacheCurrentPage();
    injectShell();
    cacheDom();
    buildSearchIndex();
    updateProgressUI();
    applyTheme(currentTheme());
    if (rail) rail.inert = MOBILE.matches;
    updateNavToggle();
    if (scrim) scrim.hidden = true;
    setupReveal();
    bindEvents();
    updateScrollProgress();
    saveHistoryScroll();
    if (window.location.hash) window.setTimeout(function () { handleHash({ instant: true, focusTarget: false }); }, 70);
    html.classList.add('ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
