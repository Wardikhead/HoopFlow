/* HoopFlow explainer polish: theme switching, scroll reveals, stat counters. */

(function () {
  'use strict';

  const THEME_KEY = 'hf-theme';
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const systemLight = window.matchMedia('(prefers-color-scheme: light)');

  /* ---------- theme ---------- */

  const themeColor = document.getElementById('themeColor');
  const toggle = document.getElementById('themeToggle');

  function savedTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  }

  function applyTheme(theme, animate) {
    if (animate && !reduceMotion.matches) {
      root.classList.add('theme-switching');
      window.setTimeout(() => root.classList.remove('theme-switching'), 450);
    }

    root.dataset.theme = theme;

    if (toggle) {
      const next = theme === 'dark' ? 'light' : 'dark';
      const label = `Switch to ${next} mode`;

      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.setAttribute('aria-pressed', String(theme === 'light'));
    }

    if (themeColor) {
      themeColor.setAttribute('content', theme === 'dark' ? '#060c12' : '#f8f4ee');
    }
  }

  applyTheme(root.dataset.theme || 'dark', false);

  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';

      applyTheme(next, true);

      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* private mode: the choice just will not persist */
      }
    });
  }

  systemLight.addEventListener('change', (event) => {
    if (!savedTheme()) applyTheme(event.matches ? 'light' : 'dark', true);
  });

  /* ---------- scroll reveals ---------- */

  const REVEAL_SELECTORS = [
    '.block-head',
    '.hero-stats',
    '.howto-card',
    '.pipe-node',
    '.attack-lab',
    '.section',
    '.quiz-card',
    '.gym-hud',
    '.gym-howto > div',
    '.gym-card',
    '.learn-hud',
    '.learn-map-item',
    '.lesson',
    '.cheat',
    '.gloss-hud',
    '.term-card',
    '.fix-list li',
    '.footer',
  ];

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const targets = document.querySelectorAll(REVEAL_SELECTORS.join(','));
    const counters = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    targets.forEach((element) => {
      const parent = element.parentElement;
      const index = counters.get(parent) ?? 0;

      counters.set(parent, index + 1);

      element.classList.add('reveal');
      element.style.setProperty('--i', String(Math.min(index, 12)));
      observer.observe(element);
    });
  }

  reduceMotion.addEventListener('change', (event) => {
    if (!event.matches) return;
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-in'));
  });

  /* ---------- hero stat counters ---------- */

  const stats = [...document.querySelectorAll('.hero-stats strong')];

  if (stats.length && !reduceMotion.matches && 'IntersectionObserver' in window) {
    const run = (element) => {
      const target = Number(element.dataset.count) || 0;
      const start = performance.now();
      const duration = 1100;

      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);

        element.textContent = String(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    };

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        counterObserver.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.4 });

    stats.forEach((element) => {
      element.dataset.count = element.textContent;
      element.textContent = '0';
      counterObserver.observe(element);
    });
  }

  /* ---------- hero parallax ---------- */

  const hero = document.querySelector('.hero');

  if (hero && !reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
    let raf = 0;

    hero.addEventListener('pointermove', (event) => {
      if (raf) return;

      raf = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();

        hero.style.setProperty('--px', ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3));
        hero.style.setProperty('--py', ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3));
        raf = 0;
      });
    });
  }
})();
