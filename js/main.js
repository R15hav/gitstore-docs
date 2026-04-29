/* ===================================================================
   GITSTORE MARKETING SITE — main.js
   Vanilla JS: scroll-reveal, animated counters, typewriter,
   pixel particles, mobile nav, active sidebar nav tracking.
   No dependencies. ES6+.
   =================================================================== */

(function () {
  'use strict';

  /* ── Helpers ── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const rand = (min, max) => Math.random() * (max - min) + min;

  /* ================================================================
     1. MOBILE NAVIGATION TOGGLE
     ================================================================ */
  function initMobileNav() {
    const btn   = $('.px-hamburger');
    const menu  = $('.px-mobile-menu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    // Close on link click
    $$('a', menu).forEach(a => {
      a.addEventListener('click', () => {
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', false);
      });
    });
  }

  /* ================================================================
     2. SCROLL-REVEAL via IntersectionObserver
     ================================================================ */
  function initScrollReveal() {
    const els = $$('.reveal, .reveal-left, .reveal-right');
    if (!els.length || !('IntersectionObserver' in window)) {
      // Fallback: make everything visible immediately
      els.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => observer.observe(el));
  }

  /* ================================================================
     3. ANIMATED COUNTERS
     Called when the stats bar scrolls into view.
     ================================================================ */
  function animateCounter(el, target, suffix, duration) {
    const start = performance.now();
    const isInfinity = (target === Infinity);

    function step(now) {
      if (isInfinity) {
        el.textContent = '∞';
        return;
      }
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    const statsBar = $('.px-stats-bar');
    if (!statsBar || !('IntersectionObserver' in window)) return;

    const counters = [
      { el: $('#stat-repos'),   target: Infinity, suffix: '', duration: 0 },
      { el: $('#stat-plat'),    target: 4,         suffix: '', duration: 900 },
      { el: $('#stat-ads'),     target: 0,         suffix: '', duration: 600 },
      { el: $('#stat-free'),    target: 100,        suffix: '%', duration: 1200 },
    ];

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          counters.forEach(({ el, target, suffix, duration }) => {
            if (el) animateCounter(el, target, suffix, duration);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(statsBar);
  }

  /* ================================================================
     4. TYPEWRITER EFFECT — hero heading
     ================================================================ */
  function initTypewriter() {
    const el = $('.px-typewriter');
    if (!el) return;

    const text    = el.dataset.text || el.textContent;
    const prefix  = '> ';
    el.textContent = '';
    el.style.borderRight = '3px solid var(--px-green)';
    el.style.animation   = 'cursor-blink 0.8s step-end infinite';
    el.style.display     = 'inline-block';
    el.style.whiteSpace  = 'nowrap';
    el.style.overflow    = 'hidden';

    let i = 0;
    const fullText = prefix + text;

    function type() {
      if (i <= fullText.length) {
        el.textContent = fullText.slice(0, i);
        i++;
        setTimeout(type, i === prefix.length + 1 ? 80 : 100);
      } else {
        // Switch to blinking cursor after done
        el.classList.add('px-cursor');
        el.style.borderRight = 'none';
        el.style.animation   = 'none';
      }
    }

    // Small delay before starting
    setTimeout(type, 600);
  }

  /* ================================================================
     5. PIXEL PARTICLE SPAWNER — hero background
     ================================================================ */
  function initParticles() {
    const container = $('.px-particles');
    if (!container) return;

    const count = 22;
    const colors = [
      'var(--px-green)',
      'var(--px-cyan)',
      'var(--px-purple)',
      'var(--px-yellow)',
    ];

    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'px-particle';

      const size   = rand(2, 5);
      const left   = rand(0, 100);
      const top    = rand(10, 90);
      const delay  = rand(0, 6);
      const dur    = rand(4, 9);
      const color  = colors[Math.floor(rand(0, colors.length))];

      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${left}%; top:${top}%;
        background:${color};
        box-shadow: 0 0 ${size * 2}px ${color};
        animation: particle-float ${dur}s ease-in-out ${delay}s infinite;
      `;
      container.appendChild(p);
    }
  }

  /* ================================================================
     6. TERMINAL TYPING EFFECT — hero terminal mockup
     ================================================================ */
  function initTerminalTyping() {
    const lines = $$('.px-terminal-type');
    if (!lines.length) return;

    let delay = 1200; // ms before first line starts

    lines.forEach((line) => {
      const original = line.dataset.text || line.textContent.trim();
      line.textContent = '';
      line.style.visibility = 'visible';

      const startDelay = delay;
      delay += original.length * 45 + 400;

      setTimeout(() => {
        let i = 0;
        function typeChar() {
          if (i <= original.length) {
            line.textContent = original.slice(0, i);
            i++;
            setTimeout(typeChar, 45);
          }
        }
        typeChar();
      }, startDelay);
    });
  }

  /* ================================================================
     7. ACTIVE SIDEBAR NAV (manual page)
     Highlights the current section in the left sidebar as you scroll.
     ================================================================ */
  function initActiveSidebarNav() {
    const sidebarLinks = $$('.px-sidebar-nav li a');
    if (!sidebarLinks.length) return;

    const sectionIds = sidebarLinks.map(a => a.getAttribute('href').replace('#', ''));
    const sections   = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          sidebarLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, {
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0,
    });

    sections.forEach(sec => observer.observe(sec));
  }

  /* ================================================================
     8. STEP CONNECTOR LINE ANIMATION
     Grows the line between How-It-Works steps on scroll.
     ================================================================ */
  function initStepLines() {
    const steps = $('.px-steps');
    if (!steps || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          steps.classList.add('steps-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    observer.observe(steps);
  }

  /* ================================================================
     9. SMOOTH SCROLL for anchor links
     ================================================================ */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ================================================================
     10. GLITCH HOVER TEXT
     Ensures the glitch layers display the same text as the title.
     ================================================================ */
  function initGlitch() {
    const title = $('.px-hero-title');
    if (!title) return;
    const text = title.childNodes[0]?.textContent?.trim() || title.textContent.trim();
    $$('.glitch-layer-1, .glitch-layer-2', title).forEach(layer => {
      layer.textContent = text;
    });
  }

  /* ================================================================
     11. NAV SCROLL SHADOW
     Adds a stronger shadow to nav when scrolled.
     ================================================================ */
  function initNavShadow() {
    const nav = $('.px-nav');
    if (!nav) return;
    window.addEventListener('scroll', () => {
      nav.style.boxShadow = window.scrollY > 10
        ? '0 4px 0 var(--px-border), 0 8px 20px rgba(0,0,0,0.5)'
        : '0 4px 0 var(--px-border), 0 0 30px rgba(0,255,159,0.06)';
    }, { passive: true });
  }

  /* ================================================================
     12. UNIQUE VISITOR COUNTER
     Uses countapi.xyz (free, no account needed).
     - localStorage flag ensures we only increment once per browser.
     - First-ever visit  → /hit  (increments + returns new total)
     - Return visits     → /get  (read-only, returns current total)
     Displays an animated count in #stat-visitors.
     ================================================================ */
  function initVisitorCounter() {
    const el = document.getElementById('stat-visitors');
    if (!el) return;

    const NS   = 'r15hav-gitstore-docs';   // namespace — must be unique to your site
    const KEY  = 'visitors';
    const BASE = 'https://api.countapi.xyz';
    const FLAG = 'gs_visited';             // localStorage key

    const show = (n) => {
      const num = parseInt(n, 10);
      if (!isNaN(num) && num > 0) {
        animateCounter(el, num, '', 1200);
      } else {
        el.textContent = '—';
      }
    };

    const alreadyVisited = localStorage.getItem(FLAG);

    if (!alreadyVisited) {
      // First time this browser visits — increment the counter
      fetch(`${BASE}/hit/${NS}/${KEY}`)
        .then(r => r.json())
        .then(data => {
          localStorage.setItem(FLAG, '1');
          show(data.value);
        })
        .catch(() => { el.textContent = '—'; });
    } else {
      // Returning visitor — just read the current total (no increment)
      fetch(`${BASE}/get/${NS}/${KEY}`)
        .then(r => r.json())
        .then(data => { show(data.value); })
        .catch(() => { el.textContent = '—'; });
    }
  }

  /* ================================================================
     INIT ALL
     ================================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initScrollReveal();
    initCounters();
    initTypewriter();
    initParticles();
    initTerminalTyping();
    initActiveSidebarNav();
    initStepLines();
    initSmoothScroll();
    initGlitch();
    initNavShadow();
    initVisitorCounter();
  });

})();
