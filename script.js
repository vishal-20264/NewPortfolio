/**
 * Vishal Portfolio — Ultra-Smooth Interactive Script
 * Optimized for 60/120 FPS · Zero Layout Thrashing · No Lag
 * ────────────────────────────────────────────────────────
 */
;(function () {
  'use strict';

  /* ═══════════════════════════════════════════
     0. UTILITIES & DEVICE DETECTION
     ═══════════════════════════════════════════ */
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  function rafThrottle(fn) {
    let ticking = false;
    return function () {
      const ctx = this, args = arguments;
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () {
          fn.apply(ctx, args);
          ticking = false;
        });
      }
    };
  }

  function debounce(fn, delay) {
    let timer;
    return function () {
      const ctx = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, delay);
    };
  }

  /* ═══════════════════════════════════════════
     1. NAVIGATION
     ═══════════════════════════════════════════ */
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  const navOverlay = document.getElementById('navOverlay');

  function handleNavScroll() {
    if (!navbar) return;
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  function highlightActiveSection() {
    if (!sections.length) return;
    const scrollPos = window.scrollY + 140;
    let currentId = '';

    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.getAttribute('id');
      }
    }

    if (currentId) {
      navLinks.forEach(function (link) {
        if (link.getAttribute('href') === '#' + currentId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  }

  // Smooth scroll
  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      const target = document.getElementById(targetId);
      if (target) {
        const targetY = target.getBoundingClientRect().top + window.pageYOffset - 75;
        window.scrollTo({
          top: targetY,
          behavior: 'smooth'
        });
      }
      closeMobileMenu();
    });
  });

  function closeMobileMenu() {
    if (navMenu) navMenu.classList.remove('active', 'open');
    if (hamburger) hamburger.classList.remove('active', 'open');
    if (navOverlay) navOverlay.classList.remove('visible');
  }

  if (hamburger) {
    hamburger.addEventListener('click', function () {
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        hamburger.classList.add('open', 'active');
        navMenu.classList.add('open', 'active');
        if (navOverlay) navOverlay.classList.add('visible');
      }
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeMobileMenu);
  }

  /* ═══════════════════════════════════════════
     2. SCROLL REVEAL ANIMATIONS
     ═══════════════════════════════════════════ */
  function initScrollAnimations() {
    const animTargets = document.querySelectorAll('.animate-on-scroll');
    if (!animTargets.length) return;

    if (!('IntersectionObserver' in window)) {
      animTargets.forEach(function (el) { el.classList.add('animated'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;

        if (el.dataset.stagger !== undefined) {
          const children = el.children;
          const step = parseFloat(el.dataset.stagger) || 0.08;
          for (let i = 0; i < children.length; i++) {
            children[i].style.transitionDelay = (i * step) + 's';
          }
        }

        el.classList.add('animated');
        obs.unobserve(el);
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1
    });

    animTargets.forEach(function (el) { observer.observe(el); });
  }

  /* ═══════════════════════════════════════════
     3a. THEME — PALETTES + DAY / NIGHT
     ═══════════════════════════════════════════ */
  // `bg` / `accent` are only used to draw the swatches. Real colours live in themes.css.
  const PALETTES = [
    { id: 'classic', name: 'Classic', bg: '#ece5dd', accent: '#2d2d2d' },
    { id: 'sand',    name: 'Sand',    bg: '#ece5dd', accent: '#8a6236' },
    { id: 'ocean',   name: 'Ocean',   bg: '#e0e9ef', accent: '#1d6e8f' },
    { id: 'forest',  name: 'Forest',  bg: '#e3e8da', accent: '#4a7336' },
    { id: 'rose',    name: 'Rose',    bg: '#f0e2e3', accent: '#b23f58' },
    { id: 'violet',  name: 'Violet',  bg: '#e7e3f1', accent: '#6545c8' },
    { id: 'ember',   name: 'Ember',   bg: '#f0e3d6', accent: '#b8501c' }
  ];

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { /* private mode */ }
  }

  function initTheme() {
    const root = document.documentElement;
    const modeToggle = document.getElementById('modeToggle');
    const paletteToggle = document.getElementById('paletteToggle');
    const popover = document.getElementById('palettePopover');
    const grid = document.getElementById('paletteGrid');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const modeOptions = popover ? popover.querySelectorAll('.mode-option') : [];

    if (!PALETTES.some(function (p) { return p.id === root.getAttribute('data-palette'); })) {
      root.setAttribute('data-palette', 'classic');
    }

    function withTransition(fn) {
      root.classList.add('theme-switching');
      fn();
      clearTimeout(withTransition._t);
      withTransition._t = setTimeout(function () { root.classList.remove('theme-switching'); }, 500);
    }

    function syncUI() {
      const mode = root.getAttribute('data-theme');
      const palette = root.getAttribute('data-palette');
      if (modeToggle) {
        modeToggle.setAttribute('aria-label', mode === 'dark' ? 'Switch to day mode' : 'Switch to night mode');
      }
      modeOptions.forEach(function (b) {
        b.setAttribute('aria-checked', String(b.dataset.mode === mode));
      });
      if (grid) {
        grid.querySelectorAll('.palette-swatch').forEach(function (b) {
          b.setAttribute('aria-checked', String(b.dataset.palette === palette));
        });
      }
      if (themeMeta) {
        themeMeta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg-primary').trim() || '#f5f0eb');
      }
    }

    function setMode(mode, save) {
      withTransition(function () { root.setAttribute('data-theme', mode); });
      if (save) storageSet('vb-theme', mode);
      syncUI();
    }

    function setPalette(id) {
      withTransition(function () { root.setAttribute('data-palette', id); });
      storageSet('vb-palette', id);
      syncUI();
    }

    // Build swatches
    if (grid) {
      PALETTES.forEach(function (p) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-swatch';
        btn.dataset.palette = p.id;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-label', p.name + ' palette');
        const chip = document.createElement('span');
        chip.className = 'swatch-chip';
        chip.style.background = p.bg;
        chip.style.setProperty('--chip-accent', p.accent);
        const label = document.createElement('span');
        label.textContent = p.name;
        btn.appendChild(chip);
        btn.appendChild(label);
        btn.addEventListener('click', function () { setPalette(p.id); });
        grid.appendChild(btn);
      });
    }

    if (modeToggle) {
      modeToggle.addEventListener('click', function () {
        setMode(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
      });
    }

    modeOptions.forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.mode, true); });
    });

    // Popover open / close
    function openPopover() {
      popover.classList.add('open');
      paletteToggle.setAttribute('aria-expanded', 'true');
      const current = grid && grid.querySelector('[aria-checked="true"]');
      if (current) current.focus({ preventScroll: true });
    }
    function closePopover(returnFocus) {
      if (!popover.classList.contains('open')) return;
      popover.classList.remove('open');
      paletteToggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) paletteToggle.focus();
    }

    if (paletteToggle && popover) {
      paletteToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        if (popover.classList.contains('open')) closePopover(false); else openPopover();
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest('#themeControls')) closePopover(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closePopover(true);
      });
    }

    // Follow the OS setting until the visitor makes an explicit choice
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = function (e) {
        const saved = storageGet('vb-theme');
        if (saved !== 'light' && saved !== 'dark') setMode(e.matches ? 'dark' : 'light', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }

    syncUI();
  }

  /* ═══════════════════════════════════════════
     3b. PROJECTS — CARDS, FILTERS, MEDIA GALLERY
     ═══════════════════════════════════════════ */
  const PROJECTS = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const PROJECT_FILTERS = Array.isArray(window.PROJECT_FILTERS) ? window.PROJECT_FILTERS : [];

  // media helpers live in media.js (shared with the project pages)
  const normalizeMedia = window.VBMedia.normalizeMedia;

  function projectMedia(p) {
    if (!p._media) p._media = (p.media || []).map(normalizeMedia).filter(Boolean);
    return p._media;
  }

  function projectCover(p) {
    if (p.cover) return p.cover;
    const media = projectMedia(p);
    for (let i = 0; i < media.length; i++) {
      if (media[i].thumb) return media[i].thumb;
    }
    return '';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function icon(cls) {
    const i = document.createElement('i');
    i.className = cls;
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function buildCard(p) {
    const card = el('div', 'project-card');
    card.dataset.project = p.id;
    card.dataset.filters = (p.filters || []).join(' ');
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'link');
    card.setAttribute('aria-label', 'Open the ' + p.title + ' project page');

    const bg = el('div', 'project-card-bg');
    bg.style.background = p.gradient || 'var(--bg-secondary)';

    const cover = projectCover(p);
    if (cover) {
      const img = el('img', 'project-card-img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      img.addEventListener('load', function () { img.classList.add('loaded'); });
      img.addEventListener('error', function () { img.remove(); });
      img.referrerPolicy = 'no-referrer'; // Google Drive refuses images when another site is the referrer
      img.src = cover;
      bg.appendChild(img);
      card.classList.add('has-cover');
    }

    if (p.coverVideo) {
      const vid = el('video', 'project-card-video');
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');
      vid.setAttribute('muted', '');
      vid.preload = 'none';
      vid.src = p.coverVideo;
      vid.setAttribute('aria-hidden', 'true');
      bg.appendChild(vid);
      card.classList.add('has-cover', 'has-video');
    }

    card.appendChild(bg);
    card.appendChild(el('div', 'project-card-overlay'));

    const content = el('div', 'project-card-content');

    // Top row: media count badges
    const top = el('div', 'project-card-top');
    const media = projectMedia(p);
    const photos = media.filter(function (m) { return m.type === 'image'; }).length;
    const videos = media.length - photos;
    if (photos) {
      const b = el('span', 'project-media-badge');
      b.appendChild(icon('fas fa-image'));
      b.appendChild(document.createTextNode(' ' + photos));
      b.title = photos + (photos === 1 ? ' photo' : ' photos');
      top.appendChild(b);
    }
    if (videos) {
      const b = el('span', 'project-media-badge');
      b.appendChild(icon('fas fa-play'));
      b.appendChild(document.createTextNode(' ' + videos));
      b.title = videos + (videos === 1 ? ' video' : ' videos');
      top.appendChild(b);
    }
    content.appendChild(top);

    // the card's headline is the project's tagline; long taglines get a smaller size so they fit
    const headline = p.tagline || p.title;
    const h3 = el('h3', 'project-card-title', headline);
    if (headline.length > 95) h3.classList.add('is-long');
    else if (headline.length > 50) h3.classList.add('is-medium');
    content.appendChild(h3);

    const footer = el('div', 'project-card-footer');
    const info = el('div', 'project-card-info');
    const name = el('span', 'project-card-name', p.title);
    name.title = p.title; // full name on hover when it is cut to two lines
    info.appendChild(name);
    info.appendChild(el('span', 'project-card-category', p.cardCategory || p.category || ''));
    footer.appendChild(info);
    const arrow = el('span', 'project-card-arrow');
    arrow.appendChild(icon('fas fa-arrow-right'));
    footer.appendChild(arrow);
    content.appendChild(footer);

    card.appendChild(content);
    return card;
  }

  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    const frag = document.createDocumentFragment();
    PROJECTS.forEach(function (p) { frag.appendChild(buildCard(p)); });
    grid.appendChild(frag);
    initCardVideos(grid);
  }

  // Hover-to-play on desktop, play-while-visible on touch
  function initCardVideos(grid) {
    const cards = grid.querySelectorAll('.project-card.has-video');
    if (!cards.length) return;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    function play(card) {
      const v = card.querySelector('.project-card-video');
      if (!v) return;
      if (v.preload === 'none') v.preload = 'auto';
      const pr = v.play();
      if (pr && pr.catch) pr.catch(function () { });
      card.classList.add('video-playing');
    }
    function stop(card) {
      const v = card.querySelector('.project-card-video');
      if (!v) return;
      v.pause();
      card.classList.remove('video-playing');
    }

    if (isTouchDevice && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio > 0.6) play(en.target); else stop(en.target);
        });
      }, { threshold: [0, 0.6, 1] });
      cards.forEach(function (c) { io.observe(c); });
    } else {
      cards.forEach(function (c) {
        c.addEventListener('mouseenter', function () { play(c); });
        c.addEventListener('mouseleave', function () { stop(c); });
        c.addEventListener('focus', function () { play(c); });
        c.addEventListener('blur', function () { stop(c); });
      });
    }
  }

  function initProjectFilters() {
    const bar = document.getElementById('projectFilters');
    const grid = document.getElementById('projectsGrid');
    if (!bar || !grid || !PROJECT_FILTERS.length) {
      if (bar) bar.remove();
      return;
    }

    const filters = [{ id: 'all', label: 'All' }].concat(PROJECT_FILTERS);
    filters.forEach(function (f, i) {
      const count = f.id === 'all'
        ? PROJECTS.length
        : PROJECTS.filter(function (p) { return (p.filters || []).indexOf(f.id) !== -1; }).length;
      if (!count) return;
      const btn = el('button', 'filter-chip');
      btn.type = 'button';
      btn.dataset.filter = f.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(i === 0));
      btn.appendChild(document.createTextNode(f.label));
      btn.appendChild(el('span', 'filter-count', String(count)));
      bar.appendChild(btn);
    });

    bar.addEventListener('click', function (e) {
      const btn = e.target.closest('.filter-chip');
      if (!btn) return;
      const id = btn.dataset.filter;
      bar.querySelectorAll('.filter-chip').forEach(function (b) {
        b.setAttribute('aria-selected', String(b === btn));
      });
      grid.classList.add('is-filtering');
      setTimeout(function () {
        grid.querySelectorAll('.project-card').forEach(function (card) {
          const show = id === 'all' || card.dataset.filters.split(' ').indexOf(id) !== -1;
          card.hidden = !show;
        });
        const scroller = grid.closest('.projects-scroll');
        if (scroller) scroller.scrollLeft = 0;
        grid.classList.remove('is-filtering');
        if (typeof window.__updateProjectArrows === 'function') window.__updateProjectArrows();
      }, 180);
    });
  }

  // Each card opens the project's own page (project.html?id=…, built by project.js).
  // Delegated, so filtered / re-rendered cards just work. Ctrl/Cmd-click or middle-click opens a new tab.
  function initProjectLinks() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    function projectUrl(id) { return 'project.html?id=' + encodeURIComponent(id); }

    grid.addEventListener('click', function (e) {
      const card = e.target.closest('.project-card[data-project]');
      if (!card) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) window.open(projectUrl(card.dataset.project), '_blank', 'noopener');
      else window.location.href = projectUrl(card.dataset.project);
    });
    grid.addEventListener('auxclick', function (e) {
      const card = e.target.closest('.project-card[data-project]');
      if (card && e.button === 1) window.open(projectUrl(card.dataset.project), '_blank', 'noopener');
    });
    grid.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.project-card[data-project]');
      if (!card) return;
      e.preventDefault();
      window.location.href = projectUrl(card.dataset.project);
    });
  }

  /* ═══════════════════════════════════════════
     4. PROJECTS HORIZONTAL DRAG SCROLL
     ═══════════════════════════════════════════ */
  function initDragScroll() {
    const container = document.querySelector('.projects-scroll');
    if (!container) return;

    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let dragDistance = 0;

    // A drag-scroll must not count as a click on a card
    container.addEventListener('click', function (e) {
      if (dragDistance > 6) {
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);

    container.addEventListener('mousedown', function (e) {
      if (e.target.closest('a, button')) return;
      isDown = true;
      dragDistance = 0;
      startX = e.pageX;
      scrollStart = container.scrollLeft;
      // 'dragging' is only added once the mouse actually moves (see mousemove).
      // Adding it here disabled pointer events on the cards mid-click, so clicks never reached them.
    });

    window.addEventListener('mouseup', function () {
      if (!isDown) return;
      isDown = false;
      container.classList.remove('dragging');
    });

    window.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      const x = e.pageX;
      dragDistance = Math.abs(x - startX);
      if (dragDistance <= 6) return; // still a click, not a drag
      container.classList.add('dragging');
      container.scrollLeft = scrollStart - (x - startX) * 1.2;
    });

    // Arrow buttons
    const wrapper = container.parentElement;
    if (wrapper) {
      let leftBtn = wrapper.querySelector('.scroll-arrow-left');
      let rightBtn = wrapper.querySelector('.scroll-arrow-right');

      if (!leftBtn) {
        leftBtn = document.createElement('button');
        leftBtn.className = 'scroll-arrow scroll-arrow-left';
        leftBtn.setAttribute('aria-label', 'Previous projects');
        leftBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        wrapper.appendChild(leftBtn);
      }

      if (!rightBtn) {
        rightBtn = document.createElement('button');
        rightBtn.className = 'scroll-arrow scroll-arrow-right';
        rightBtn.setAttribute('aria-label', 'Next projects');
        rightBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        wrapper.appendChild(rightBtn);
      }

      leftBtn.addEventListener('click', function () {
        container.scrollBy({ left: -360, behavior: 'smooth' });
      });

      rightBtn.addEventListener('click', function () {
        container.scrollBy({ left: 360, behavior: 'smooth' });
      });

      const updateArrows = rafThrottle(function () {
        const max = container.scrollWidth - container.clientWidth;
        leftBtn.classList.toggle('hidden', container.scrollLeft <= 4);
        rightBtn.classList.toggle('hidden', container.scrollLeft >= max - 4);
      });
      container.addEventListener('scroll', updateArrows, { passive: true });
      window.addEventListener('resize', debounce(updateArrows, 150));
      window.__updateProjectArrows = updateArrows;
      updateArrows();
    }
  }

  /* ═══════════════════════════════════════════
     5. SCROLL-DRIVEN STACKING TESTIMONIALS (Refined & Ultra-Fluid)
     ═══════════════════════════════════════════ */
  function initTestimonialStack() {
    const stackContainer = document.getElementById('testimonialsStack');
    const deck = document.getElementById('testimonialsDeck');
    if (!stackContainer || !deck) return;

    const cards = deck.querySelectorAll('.testimonial-card-stack-item');
    const totalCards = cards.length;
    if (totalCards < 2) return;

    function isMobile() {
      return window.innerWidth <= 600;
    }

    // Precise card deck configurations matching the reference inspiration
    // Subtle, natural fanned angles and offsets for a tactile deck of cards
    const desktopConfigs = [
      {
        start:   { x: 0,   y: 0,  rotate: 0,    scale: 1.0 },
        stacked: { x: -18, y: -9, rotate: -6.5, scale: 0.94 }
      },
      {
        start:   { x: 0,   y: 0,  rotate: -1.0, scale: 0.99 },
        stacked: { x: -7,  y: -4, rotate: -2.5, scale: 0.96 }
      },
      {
        start:   { x: 0,   y: 0,  rotate: 0.8,  scale: 1.0 },
        stacked: { x: 6,   y: 0,  rotate: 1.5,  scale: 0.98 }
      },
      {
        start:   { x: 0,   y: 0,  rotate: 1.5,  scale: 1.0 },
        stacked: { x: 14,  y: 4,  rotate: 4.8,  scale: 1.0 }
      }
    ];

    const mobileConfigs = [
      {
        start:   { x: 0,   y: 0,  rotate: 0,    scale: 1.0 },
        stacked: { x: -10, y: -6, rotate: -4.5, scale: 0.95 }
      },
      {
        start:   { x: 0,   y: 0,  rotate: -0.5, scale: 0.99 },
        stacked: { x: -4,  y: -2, rotate: -1.8, scale: 0.97 }
      },
      {
        start:   { x: 0,   y: 0,  rotate: 0.5,  scale: 1.0 },
        stacked: { x: 4,   y: 1,  rotate: 1.2,  scale: 0.98 }
      },
      {
        start:   { x: 0,   y: 0,  rotate: 1.0,  scale: 1.0 },
        stacked: { x: 8,   y: 3,  rotate: 3.5,  scale: 1.0 }
      }
    ];

    function getConfig(index) {
      const list = isMobile() ? mobileConfigs : desktopConfigs;
      if (index < list.length) return list[index];
      return {
        start:   { x: 0, y: 0, rotate: 0, scale: 1.0 },
        stacked: { x: (index - 1.5) * 8, y: index * 2, rotate: (index - 1.5) * 3, scale: 0.94 + index * 0.02 }
      };
    }

    // Smoothstep interpolation for soft, natural deceleration
    function smoothstep(t) {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    // Cached layout measurements
    let cachedDeckHeight = 290;
    let cachedWaitingDistance = 370;
    let cachedScrollDistance = 1;

    function updateMeasurements() {
      cachedDeckHeight = deck.offsetHeight || 290;
      cachedWaitingDistance = cachedDeckHeight + (isMobile() ? 40 : 80);
      const containerHeight = stackContainer.offsetHeight;
      const windowHeight = window.innerHeight;
      cachedScrollDistance = Math.max(1, containerHeight - windowHeight);
    }

    updateMeasurements();

    // Smooth inertia progress interpolation
    let targetProgress = 0;
    let currentProgress = 0;
    let animId = null;

    function applyTransforms(p) {
      const totalPhases = totalCards - 1; // 3 transitions for 4 cards
      const queueGap = isMobile() ? 140 : 180;

      for (let i = 0; i < totalCards; i++) {
        const config = getConfig(i);
        let x = 0;
        let y = 0;
        let rot = 0;
        let scale = 1;

        if (i === 0) {
          // Card 0: smoothly tucks and tilts as cards stack on it
          const t0 = smoothstep(Math.min(1, p / 0.85));
          x = lerp(config.start.x, config.stacked.x, t0);
          y = lerp(config.start.y, config.stacked.y, t0);
          rot = lerp(config.start.rotate, config.stacked.rotate, t0);
          scale = lerp(config.start.scale, config.stacked.scale, t0);
        } else {
          const phaseStart = (i - 1) / totalPhases;
          const phaseEnd = i / totalPhases;

          if (p <= phaseStart) {
            // Card is advancing smoothly in the queue below the stack
            const distanceFactor = (phaseStart - p) * totalPhases;
            y = cachedWaitingDistance + distanceFactor * queueGap;
            x = 0;
            rot = 0;
            scale = 1;
          } else if (p >= phaseEnd) {
            // Card has landed in the stack; gently settles as later cards arrive
            const settleDuration = Math.max(0.001, 1.0 - phaseEnd);
            const settleProgress = (i === totalCards - 1) ? 1 : Math.min(1, (p - phaseEnd) / settleDuration);
            const ts = smoothstep(settleProgress);
            x = lerp(config.start.x, config.stacked.x, ts);
            y = lerp(config.start.y, config.stacked.y, ts);
            rot = lerp(config.start.rotate, config.stacked.rotate, ts);
            scale = lerp(config.start.scale, config.stacked.scale, ts);
          } else {
            // Card is actively sliding up and locking into the deck
            const phaseProgress = (p - phaseStart) / (phaseEnd - phaseStart);
            const ta = smoothstep(phaseProgress);
            y = lerp(cachedWaitingDistance, config.start.y, ta);
            x = lerp(0, config.start.x, ta);
            rot = lerp(0, config.start.rotate, ta);
            scale = lerp(1, config.start.scale, ta);
          }
        }

        // Apply hardware-accelerated 3D transform
        cards[i].style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
    }

    function renderLoop() {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.0001) {
        // 0.16 gives instant tactile responsiveness while smoothing stepped mouse-wheel ticks
        currentProgress += diff * 0.16;
        applyTransforms(currentProgress);
        animId = requestAnimationFrame(renderLoop);
      } else {
        currentProgress = targetProgress;
        applyTransforms(currentProgress);
        animId = null;
      }
    }

    function computeScrollProgress() {
      const rect = stackContainer.getBoundingClientRect();
      const scrolled = -rect.top;
      return Math.max(0, Math.min(1, scrolled / cachedScrollDistance));
    }

    function onScrollUpdate() {
      targetProgress = computeScrollProgress();
      if (!animId) {
        animId = requestAnimationFrame(renderLoop);
      }
    }

    function onResizeUpdate() {
      updateMeasurements();
      onScrollUpdate();
    }

    window.addEventListener('scroll', onScrollUpdate, { passive: true });
    window.addEventListener('resize', onResizeUpdate, { passive: true });

    // Initial render
    targetProgress = computeScrollProgress();
    currentProgress = targetProgress;
    applyTransforms(currentProgress);
  }

  /* ═══════════════════════════════════════════
     6. COUNTER ANIMATION (Crisp & Snappy)
     ═══════════════════════════════════════════ */
  // Counts a number up from 0 once, easing out so it settles gently on the target
  const COUNT_DURATION = 1800; // ms
  // Calling it again restarts the count; resetCount() stops it and puts the number back to 0.
  function countUp(el, delay) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    const run = (el._countRun || 0) + 1; // a newer run cancels any older one still going
    el._countRun = run;
    el.textContent = '0';
    setTimeout(function () {
      if (el._countRun !== run) return;
      let start = null;
      function frame(ts) {
        if (el._countRun !== run) return;
        if (start === null) start = ts;
        const t = Math.min((ts - start) / COUNT_DURATION, 1);
        const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
        el.textContent = String(Math.round(eased * target));
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }, delay || 0);
  }

  function resetCount(el) {
    el._countRun = (el._countRun || 0) + 1;
    el.textContent = '0';
  }

  function initCounters() {
    // Counters inside the About collage start with their tile (see initAboutCollage)
    const counters = Array.prototype.filter.call(
      document.querySelectorAll('.count-up[data-target]'),
      function (c) { return !c.closest('.about-collage'); }
    );
    if (!counters.length) return;

    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target, 0);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (c) { observer.observe(c); });
  }

  /* Hero watercolour: two greens blooming into each other like wet pigment on paper.
     A WebGL shader warps layered noise into soft washes, darkens their drying edges and
     adds a little granulation. It draws transparent "paint" over the hero background,
     kept pale behind the centred text. Colours come from --wc-a / --wc-b / --wc-strength. */
  function initHeroWatercolor() {
    const hero = document.getElementById('hero');
    const canvas = document.getElementById('heroWatercolor');
    if (!hero || !canvas) return;

    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) { canvas.remove(); return; }

    const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
    const FRAG = [
      'precision mediump float;',
      'uniform vec2 uRes; uniform float uTime; uniform vec3 uA; uniform vec3 uB;',
      'uniform float uStrength; uniform vec2 uCenter; uniform vec2 uHole; uniform float uSeed;',
      'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
      'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }',
      'float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
      '  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; } return v; }',
      'void main(){',
      '  vec2 uv = gl_FragCoord.xy / uRes;',
      '  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 1.35 + uSeed;',
      '  float t = uTime;',
      // gentle flow of the wet paint
      '  vec2 q = vec2(fbm(p * 0.9 + vec2(0.0, t * 0.05)), fbm(p * 0.9 + vec2(5.2, 1.3) - t * 0.04));',
      '  vec2 w = p + 1.4 * q;',
      // first wash: a broad bloom with a crisp, darker rim where it dried
      '  float f1 = fbm(w + vec2(t * 0.02, -t * 0.015));',
      '  float cover1 = smoothstep(0.42, 0.5, f1);',
      '  float rim1 = cover1 * (1.0 - smoothstep(0.0, 0.07, f1 - 0.46));',
      // second wash glazed over it in the other green
      '  float f2 = fbm(w * 1.3 + vec2(11.0, 4.0) - t * 0.03);',
      '  float cover2 = smoothstep(0.47, 0.55, f2);',
      '  float rim2 = cover2 * (1.0 - smoothstep(0.0, 0.06, f2 - 0.51));',
      // pigment settles unevenly inside a wash, and granulates on the paper texture
      '  float inner = 0.5 + 0.5 * fbm(w * 2.5 + q * 2.0);',
      '  float gran = 0.82 + 0.36 * (noise(gl_FragCoord.xy * 0.45) * 0.5 + noise(gl_FragCoord.xy * 1.1) * 0.5);',
      '  float tone = smoothstep(0.3, 0.7, fbm(w * 0.8 + vec2(3.1, 7.7) + t * 0.02));',
      '  vec3 c1 = mix(uB, uA, tone);',
      '  vec3 c2 = mix(uA, uB, tone);',
      '  c1 = mix(c1, uA * 0.8, rim1 * 0.6);',
      '  c2 = mix(c2, uA * 0.8, rim2 * 0.6);',
      '  float a1 = clamp((cover1 * inner * 0.75 + rim1 * 0.45) * gran * uStrength, 0.0, 1.0);',
      '  float a2 = clamp((cover2 * inner * 0.6 + rim2 * 0.4) * gran * uStrength * 0.85, 0.0, 1.0);',
      '  vec3 rgb = c2 * a2 + c1 * a1 * (1.0 - a2);',
      '  float a = a2 + a1 * (1.0 - a2);',
      // keep the middle pale so the hero text stays readable
      '  vec2 d = (uv - uCenter) / uHole;',
      '  float keep = mix(0.18, 1.0, smoothstep(0.55, 1.35, length(d)));',
      '  gl_FragColor = vec4(rgb * keep, a * keep);',
      '}'
    ].join('\n');

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { canvas.remove(); return; }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    ['uRes', 'uTime', 'uA', 'uB', 'uStrength', 'uCenter', 'uHole', 'uSeed'].forEach(function (n) {
      U[n] = gl.getUniformLocation(prog, n);
    });
    gl.uniform1f(U.uSeed, Math.random() * 20);

    function hexToRgb(hex) {
      const m = String(hex).trim().replace('#', '');
      const v = m.length === 3 ? m.split('').map(function (c) { return c + c; }).join('') : m;
      const n = parseInt(v, 16);
      if (isNaN(n)) return [0.2, 0.35, 0.25];
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }

    function readColours() {
      const cs = getComputedStyle(hero);
      gl.uniform3fv(U.uA, hexToRgb(cs.getPropertyValue('--wc-a') || '#1d3d2a'));
      gl.uniform3fv(U.uB, hexToRgb(cs.getPropertyValue('--wc-b') || '#86a96b'));
      gl.uniform1f(U.uStrength, parseFloat(cs.getPropertyValue('--wc-strength')) || 0.6);
    }

    const RES_SCALE = 0.55; // a soft wash doesn't need full resolution
    function resize() {
      const r = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr * RES_SCALE));
      canvas.height = Math.max(1, Math.round(r.height * dpr * RES_SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      // pale area around the hero text (in 0..1 canvas space; y runs upward in WebGL)
      const content = hero.querySelector('.hero-content');
      const c = content ? content.getBoundingClientRect() : r;
      const cx = (c.left + c.width / 2 - r.left) / r.width;
      const cy = 1 - (c.top + c.height / 2 - r.top) / r.height;
      gl.uniform2f(U.uCenter, cx, cy);
      gl.uniform2f(U.uHole, Math.min(0.48, (c.width * 0.42) / r.width + 0.06), Math.min(0.6, (c.height * 0.5) / r.height + 0.08));
      draw(lastT);
    }

    let lastT = 0;
    function draw(t) {
      gl.uniform1f(U.uTime, t);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    readColours();
    resize();
    canvas.classList.add('ready');
    window.addEventListener('resize', debounce(resize, 150));
    window.addEventListener('load', resize);

    // Colours follow light / dark mode
    new MutationObserver(function () { readColours(); draw(lastT); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });

    // Slow drift, about 30 fps, only while the hero is on screen and the tab is visible
    const SPEED = 0.45;
    let visible = true;
    let running = false;
    let start = performance.now() - Math.random() * 20000;
    let lastFrame = 0;
    function loop(now) {
      if (!visible || document.hidden) { running = false; return; }
      if (now - lastFrame > 33) {
        lastFrame = now;
        lastT = (now - start) / 1000 * SPEED;
        draw(lastT);
      }
      requestAnimationFrame(loop);
    }
    function kick() {
      if (running || !visible || document.hidden) return;
      running = true;
      requestAnimationFrame(loop);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        kick();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', kick);
    kick();
  }

  /* Hero word backdrop: the skill words in #heroWords are placed automatically, spread
     evenly around the hero text and wrapped around the portrait (following the outline
     of the person, not the image box). Hovering a word types its full form (data-full)
     in place of the short form. To add or remove words, edit index.html only. */
  function initHeroWords() {
    const hero = document.getElementById('hero');
    const wrap = document.getElementById('heroWords');
    const content = hero ? hero.querySelector('.hero-content') : null;
    if (!hero || !wrap || !content) return;

    const words = Array.prototype.slice.call(wrap.querySelectorAll('.hw-word'));
    const portrait = document.getElementById('heroPortrait');
    const nav = document.getElementById('navbar');

    const CELL = 6;            // layout grid, px
    const STEP = 3;            // try a position every STEP cells
    const GAP_X = 14;          // space kept left/right of every word
    const GAP_Y = 6;           // space kept above/below every word
    const EDGE = 22;           // keep clear of the hero edges
    const TEXT_PAD = 26;       // keep clear of the hero text and buttons
    const MIN_SCALE = 0.7;     // words may shrink to 70% of --hw-fs to fit them all...
    const MIN_FONT = 13;       // ...but never below 13px

    // Alpha of the portrait at grid resolution (cached per size)
    let maskCache = null;
    function portraitMask(w, h) {
      if (maskCache && maskCache.w === w && maskCache.h === h) return maskCache;
      try {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(portrait, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        const a = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 24 ? 1 : 0;
        maskCache = { w: w, h: h, a: a };
      } catch (e) {
        maskCache = null;
      }
      return maskCache;
    }

    function layout() {
      if (getComputedStyle(wrap).display === 'none') return;
      const hr = hero.getBoundingClientRect();
      const W = hr.width, H = hr.height;
      const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);
      const free = new Uint8Array(cols * rows); // 1 = taken

      function block(x0, y0, x1, y1) {
        const c0 = Math.max(0, Math.floor(x0 / CELL)), c1 = Math.min(cols - 1, Math.ceil(x1 / CELL));
        const r0 = Math.max(0, Math.floor(y0 / CELL)), r1 = Math.min(rows - 1, Math.ceil(y1 / CELL));
        if (c1 < c0) return;
        for (let r = r0; r <= r1; r++) free.fill(1, r * cols + c0, r * cols + c1 + 1);
      }

      // hero edges and the fixed navbar
      block(0, 0, EDGE, H);
      block(W - EDGE, 0, W, H);
      block(0, H - EDGE, W, H);
      block(0, 0, W, (nav ? nav.offsetHeight : 80) + 6);

      // the hero text, socials and buttons (one box around all of them)
      let tx0 = Infinity, ty0 = Infinity, tx1 = -Infinity, ty1 = -Infinity;
      Array.prototype.forEach.call(content.children, function (el) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        tx0 = Math.min(tx0, r.left); ty0 = Math.min(ty0, r.top);
        tx1 = Math.max(tx1, r.right); ty1 = Math.max(ty1, r.bottom);
      });
      if (tx1 > tx0) block(tx0 - hr.left - TEXT_PAD, ty0 - hr.top - TEXT_PAD, tx1 - hr.left + TEXT_PAD, ty1 - hr.top + TEXT_PAD);

      const scroll = hero.querySelector('.scroll-indicator');
      if (scroll) {
        const r = scroll.getBoundingClientRect();
        if (r.width) block(r.left - hr.left - 10, r.top - hr.top - 10, r.right - hr.left + 10, r.bottom - hr.top + 10);
      }

      // the person in the portrait (transparent pixels stay free, so words hug the outline)
      if (portrait && portrait.naturalWidth && portrait.offsetWidth) {
        const pr = portrait.getBoundingClientRect();
        const s = Math.min(pr.width / portrait.naturalWidth, pr.height / portrait.naturalHeight);
        const dw = portrait.naturalWidth * s, dh = portrait.naturalHeight * s;
        const dx = pr.right - hr.left - dw, dy = pr.bottom - hr.top - dh;
        const m = portraitMask(Math.max(1, Math.round(dw / CELL)), Math.max(1, Math.round(dh / CELL)));
        if (m) {
          const cw = dw / m.w, ch = dh / m.h;
          for (let j = 0; j < m.h; j++) {
            for (let i = 0; i < m.w; i++) {
              if (m.a[j * m.w + i]) block(dx + i * cw, dy + j * ch, dx + (i + 1) * cw - 1, dy + (j + 1) * ch - 1);
            }
          }
        } else {
          block(dx + dw * 0.18, dy, dx + dw, dy + dh);
        }
      }

      // Summed-area table: is a rectangle of cells completely free?
      const SW = cols + 1;
      const sat = new Int32Array(SW * (rows + 1));
      function buildSat(grid) {
        for (let r = 0; r < rows; r++) {
          let run = 0;
          for (let c = 0; c < cols; c++) {
            run += grid[r * cols + c];
            sat[(r + 1) * SW + c + 1] = sat[r * SW + c + 1] + run;
          }
        }
      }
      function taken(c, r, w, h) {
        return sat[(r + h) * SW + c + w] - sat[r * SW + c + w] - sat[(r + h) * SW + c] + sat[r * SW + c];
      }

      // Place the widest words first, each as far as possible from the ones already placed
      function attempt(scale) {
        wrap.style.setProperty('--hw-scale', scale.toFixed(3));
        const sizes = words.map(function (w) { return [w.offsetWidth, w.offsetHeight]; });
        const order = words.map(function (_, i) { return i; })
          .sort(function (a, b) { return sizes[b][0] - sizes[a][0]; });
        const grid = free.slice();
        const placed = [];
        const pos = new Array(words.length).fill(null);
        let misses = 0;
        buildSat(grid);

        order.forEach(function (i) {
          const cw = Math.ceil((sizes[i][0] + GAP_X * 2) / CELL);
          const ch = Math.ceil((sizes[i][1] + GAP_Y * 2) / CELL);
          let best = null, bestD = -1;
          for (let r = 0; r + ch <= rows; r += STEP) {
            for (let c = 0; c + cw <= cols; c += STEP) {
              if (taken(c, r, cw, ch)) continue;
              const x = (c + cw / 2) * CELL, y = (r + ch / 2) * CELL;
              let d = 1e12;
              for (let k = 0; k < placed.length; k++) {
                const ddx = (x - placed[k][0]) * 0.55, ddy = y - placed[k][1];
                const dd = ddx * ddx + ddy * ddy;
                if (dd < d) d = dd;
              }
              if (d > bestD) { bestD = d; best = [c, r, x, y]; }
            }
          }
          if (!best) { misses++; return; }
          for (let r = best[1]; r < best[1] + ch; r++) grid.fill(1, r * cols + best[0], r * cols + best[0] + cw);
          buildSat(grid);
          placed.push([best[2], best[3]]);
          pos[i] = [best[0] * CELL + GAP_X, best[1] * CELL + GAP_Y];
        });
        return { misses: misses, pos: pos };
      }

      // never shrink below MIN_FONT px; words that still don't fit are hidden
      wrap.style.setProperty('--hw-scale', '1');
      const baseFs = parseFloat(getComputedStyle(words[0] || wrap).fontSize) || 20;
      const minScale = Math.max(MIN_SCALE, MIN_FONT / baseFs);
      let scale = 1;
      let res = attempt(scale);
      while (res.misses && scale * 0.93 >= minScale) {
        scale *= 0.93;
        res = attempt(scale);
      }
      words.forEach(function (w, i) {
        const p = res.pos[i];
        w.classList.toggle('hw-off', !p);
        if (p) {
          w._pos = { left: p[0], top: p[1], W: W, H: H };
          w.style.left = p[0] + 'px';
          w.style.top = p[1] + 'px';
        }
      });
    }

    /* Hover: the short form turns into the full form in place. The letters that differ
       are erased, then the rest of the full form is typed (and the reverse on leave).
       Words on the right half grow leftwards and words low in the hero grow upwards,
       so the text stays inside the hero. The other words fade back while one is open. */
    const TYPE_MS = 26;   // per letter when typing the full form
    const ERASE_MS = 12;  // per letter when erasing
    let openCount = 0;

    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    function commonPrefix(a, b) {
      let i = 0;
      while (i < a.length && i < b.length && a[i] === b[i]) i++;
      return i;
    }

    // erase back to `keep` letters, then type `target` from there
    async function morph(w, target, run) {
      let text = w.textContent;
      const keep = commonPrefix(text, target);
      w.classList.add('hw-typing');
      while (text.length > keep) {
        if (w._run !== run) return false;
        text = text.slice(0, -1);
        w.textContent = text;
        await sleep(ERASE_MS);
      }
      while (text.length < target.length) {
        if (w._run !== run) return false;
        text = target.slice(0, text.length + 1);
        w.textContent = text;
        await sleep(TYPE_MS);
      }
      w.classList.remove('hw-typing');
      return true;
    }

    // grow away from the nearest edges: anchor by the right / bottom when needed
    function anchor(w, on) {
      const p = w._pos;
      if (!p) return;
      if (!on) {
        w.style.minWidth = '';
        w.style.right = '';
        w.style.bottom = '';
        w.style.left = p.left + 'px';
        w.style.top = p.top + 'px';
        w.style.textAlign = '';
        return;
      }
      const bw = w.offsetWidth, bh = w.offsetHeight;
      // never narrower than the short form, so the word can't slide out from under the pointer
      w.style.minWidth = bw + 'px';
      if (p.left + bw / 2 > p.W / 2) {
        w.style.left = 'auto';
        w.style.right = (p.W - p.left - bw) + 'px';
        w.style.textAlign = 'right';
      }
      if (p.top + bh / 2 > p.H * 0.6) {
        w.style.top = 'auto';
        w.style.bottom = (p.H - p.top - bh) + 'px';
      }
    }

    function setOpen(w, on) {
      if (w.classList.contains('hw-open') === on) return;
      w.classList.toggle('hw-open', on);
      openCount += on ? 1 : -1;
      wrap.classList.toggle('has-open', openCount > 0);
    }

    words.forEach(function (w) {
      w._short = w.textContent.trim();
      w._full = (w.getAttribute('data-full') || '').trim() || w._short;
      w._run = 0;

      w.addEventListener('mouseenter', async function () {
        const run = ++w._run;
        if (w._full === w._short) return;   // nothing to reveal: just the hover colour
        if (!w.classList.contains('hw-open')) anchor(w, true);
        setOpen(w, true);
        await morph(w, w._full, run);
      });

      w.addEventListener('mouseleave', async function () {
        const run = ++w._run;
        if (!w.classList.contains('hw-open')) return;
        const done = await morph(w, w._short, run);
        if (!done) return;
        setOpen(w, false);
        anchor(w, false);
      });
    });

    // put every word back to its short form (before re-measuring)
    function resetWords() {
      words.forEach(function (w) {
        w._run++;
        w.textContent = w._short;
        w.classList.remove('hw-typing');
        setOpen(w, false);
        anchor(w, false);
      });
    }

    // Lay out once fonts and the portrait are ready, then again whenever the size changes
    const ready = [];
    if (document.fonts && document.fonts.ready) ready.push(document.fonts.ready);
    if (portrait && !portrait.complete) {
      ready.push(new Promise(function (res) {
        portrait.addEventListener('load', res, { once: true });
        portrait.addEventListener('error', res, { once: true });
      }));
    }
    Promise.all(ready).then(function () {
      layout();
      wrap.classList.add('is-placed');
    });
    window.addEventListener('resize', debounce(function () { resetWords(); layout(); }, 200));

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || isTouchDevice) return;

    // Pointer parallax: --mx / --my run from -1 to 1 across the hero
    let pending = null;
    let scheduled = false;
    hero.addEventListener('mousemove', function (e) {
      const r = hero.getBoundingClientRect();
      pending = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1];
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () {
        scheduled = false;
        if (!pending) return;
        hero.style.setProperty('--mx', pending[0].toFixed(3));
        hero.style.setProperty('--my', pending[1].toFixed(3));
        pending = null;
      });
    });
    hero.addEventListener('mouseleave', function () {
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
    });
  }

  /* About collage: staggered reveal, counters that start as each card appears */
  function initAboutCollage() {
    const collage = document.getElementById('aboutCollage');
    if (!collage) return;

    const tiles = Array.prototype.slice.call(collage.children);
    tiles.forEach(function (t, i) { t.style.setProperty('--i', i); });

    const counters = collage.querySelectorAll('.count-up');
    let showing = false;

    function reveal() {
      collage.classList.add('in-view');
      tiles.forEach(function (t, i) {
        const n = t.querySelector('.count-up');
        // first time: start once the tile has mostly faded in; afterwards the tiles are already visible
        if (n) countUp(n, revealedOnce ? i * 90 : i * 90 + 250);
      });
      revealedOnce = true;
    }
    let revealedOnce = false;

    if (!('IntersectionObserver' in window)) { reveal(); return; }
    // Count again every time the collage scrolls back into view; reset to 0 once it is fully out of view
    const io = new IntersectionObserver(function (entries) {
      const en = entries[entries.length - 1];
      if (en.intersectionRatio >= 0.3 && !showing) {
        showing = true;
        reveal();
      } else if (!en.isIntersecting && showing) {
        showing = false;
        counters.forEach(resetCount);
      }
    }, { threshold: [0, 0.3] });
    io.observe(collage);
  }

  /* ═══════════════════════════════════════════
     7. CUSTOM CURSOR (Ultra-Smooth, 0% CPU Lag)
     ═══════════════════════════════════════════ */
  function initCustomCursor() {
    if (isTouchDevice || window.innerWidth < 768) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    let isVisible = false;

    document.addEventListener('mousemove', function (e) {
      if (!isVisible) {
        cursor.classList.add('visible');
        isVisible = true;
      }
      cursor.style.transform = 'translate3d(' + e.clientX + 'px, ' + e.clientY + 'px, 0)';
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      cursor.classList.remove('visible');
      isVisible = false;
    });

    const interactiveSelectors = 'a, button, .project-card, .filter-chip, .collage-image, input, textarea, .nav-hamburger, .back-to-top, .scroll-arrow, .tool-tag';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(interactiveSelectors)) {
        cursor.classList.add('cursor-hover');
      }
    });

    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(interactiveSelectors)) {
        cursor.classList.remove('cursor-hover');
      }
    });
  }

  /* ═══════════════════════════════════════════
     8. BACK TO TOP BUTTON
     ═══════════════════════════════════════════ */
  function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    function checkPos() {
      if (window.scrollY > 350) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', rafThrottle(checkPos), { passive: true });
    checkPos();
  }

  /* ═══════════════════════════════════════════
     9. CONTACT FORM
     ═══════════════════════════════════════════ */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const nameInput = form.querySelector('[name="name"]');
    const emailInput = form.querySelector('[name="email"]');
    const messageInput = form.querySelector('[name="message"]');
    const submitBtn = form.querySelector('button[type="submit"]');

    function isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function clearErrors() {
      form.querySelectorAll('.form-error').forEach(function (e) { e.remove(); });
      form.querySelectorAll('.input-error').forEach(function (e) { e.classList.remove('input-error'); });
    }

    function showError(input, msg) {
      input.classList.add('input-error');
      const err = document.createElement('span');
      err.className = 'form-error';
      err.textContent = msg;
      input.parentElement.appendChild(err);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      let valid = true;
      if (!nameInput.value.trim()) {
        showError(nameInput, 'Please enter your name');
        valid = false;
      }
      if (!isValidEmail(emailInput.value.trim())) {
        showError(emailInput, 'Please enter a valid email address');
        valid = false;
      }
      if (messageInput.value.trim().length < 8) {
        showError(messageInput, 'Message should be at least 8 characters');
        valid = false;
      }

      if (!valid) return;

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();
      const key = (form.dataset.web3formsKey || '').trim();
      const honeypot = form.querySelector('[name="botcheck"]');

      // No Web3Forms key yet: hand the message to the visitor's email app instead
      if (!key) {
        window.location.href = mailtoLink(name, email, message);
        showToast('Your email app should open with the message ready to send.', false, 6000);
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending...</span> <i class="fas fa-spinner fa-spin"></i>';

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: 'Portfolio message from ' + name,
          from_name: 'Portfolio contact form',
          name: name,
          email: email,
          replyto: email,
          message: message,
          botcheck: honeypot ? honeypot.checked : false
        })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok || !data.success) throw new Error(data.message || ('HTTP ' + res.status));
          });
        })
        .then(function () {
          form.reset();
          submitBtn.innerHTML = '<span>Message Sent!</span> <i class="fas fa-check"></i>';
          showToast("Thank you! I'll get back to you shortly.", false, 3500);
          setTimeout(function () { submitBtn.innerHTML = origText; submitBtn.disabled = false; }, 3500);
        })
        .catch(function (err) {
          console.warn('Contact form failed:', err);
          submitBtn.innerHTML = origText;
          submitBtn.disabled = false;
          // keep what they typed, and offer email as a way out
          showToast('Sorry, the message could not be sent. ', true, 9000, mailtoLink(name, email, message));
        });
    });

    const origText = submitBtn.innerHTML;

    function mailtoLink(name, email, message) {
      const to = form.dataset.fallbackEmail || '';
      return 'mailto:' + to +
        '?subject=' + encodeURIComponent('Portfolio message from ' + name) +
        '&body=' + encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
    }

    function showToast(text, isError, ms, mailto) {
      form.querySelectorAll('.form-toast').forEach(function (t) { t.remove(); });
      const toast = document.createElement('div');
      toast.className = 'form-toast' + (isError ? ' is-error' : '');
      toast.setAttribute('role', isError ? 'alert' : 'status');
      toast.textContent = text;
      if (mailto) {
        const a = document.createElement('a');
        a.href = mailto;
        a.textContent = 'Send it by email instead';
        toast.appendChild(a);
      }
      form.appendChild(toast);
      requestAnimationFrame(function () { toast.classList.add('visible'); });
      setTimeout(function () {
        toast.classList.remove('visible');
        setTimeout(function () { toast.remove(); }, 300);
      }, ms);
    }
  }

  /* ═══════════════════════════════════════════
     10. CONTINUOUS TYPEWRITER & ERASING ANIMATION
     ═══════════════════════════════════════════ */
  function initTypewriter() {
    const greetingEl = document.getElementById('heroGreeting');
    const titleEl = document.getElementById('heroTitle');
    const wordEl = document.getElementById('typewriterWord');
    const descEl = document.getElementById('heroRoleDesc');
    if (!greetingEl || !titleEl || !wordEl) return;

    const greetingText = greetingEl.querySelector('.greeting-text');
    const greetingCursor = greetingEl.querySelector('.greeting-cursor');
    const descLayers = descEl ? descEl.querySelectorAll('.role-desc-layer') : [];

    const greetingPhrase = "Hello, I'm";

    // The first role is the defining identity: it leads and stays on screen longer.
    // Each role has two descriptions, used alternately each time the role comes round.
    const ROLES = [
      {
        title: 'Creative Technologist.',
        hold: 3000,
        desc: [
          'I explore the intersection of technology, interaction and imagination — building experiences that connect the physical and digital worlds.',
          'From tangible objects to immersive environments, I turn ideas into interactive experiences that blur the boundaries between the physical and digital.'
        ]
      },
      {
        title: 'Embedded Systems Engineer.',
        desc: [
          'I bring ideas to life through electronics, microcontrollers and sensors — creating systems that sense, respond and interact with the world around them.',
          'From circuits to intelligent devices, I build the underlying technology that transforms physical inputs into meaningful interactions.'
        ]
      },
      {
        title: 'Interaction Designer.',
        desc: [
          'I design interactions that go beyond screens, exploring how gestures, objects, movement and touch can become intuitive ways of communicating with technology.',
          'I experiment with tangible interfaces and embodied interaction, transforming everyday actions into meaningful digital experiences.'
        ]
      },
      {
        title: 'XR Developer.',
        desc: [
          'I build immersive experiences in virtual and mixed reality, bringing digital environments into new dimensions of interaction and exploration.',
          'From virtual worlds to mixed-reality experiences, I create interactive environments where digital content becomes part of how we perceive and experience space.'
        ]
      },
      {
        title: 'HCI Researcher.',
        desc: [
          'I investigate how people interact with emerging technologies, exploring ways to make digital experiences more intuitive, engaging and human-centred.',
          'Through experimentation, prototyping and research, I explore how technology can reshape the way people interact with systems, spaces and each other.'
        ]
      },
      {
        title: 'Physical Computing Developer.',
        desc: [
          'I connect the digital with the physical through sensors, actuators, electronics and code — creating responsive systems that bring interactions into the real world.',
          'I transform physical objects into interactive experiences, combining hardware and software to make technology tangible, responsive and alive.'
        ]
      },
      {
        title: 'Creative AI Developer.',
        desc: [
          'I experiment with generative AI and intelligent systems, exploring new possibilities for creativity, interaction and real-time experiences.',
          'From locally running language models to generative visuals, I integrate AI into interactive experiences that respond, evolve and create.'
        ]
      }
    ];

    const TIMING = {
      type: 68,          // ms per character, plus a little human jitter
      jitter: 34,
      erase: 30,         // erasing runs about twice as fast as typing
      hold: 1800,        // how long a finished title stays up
      gap: 380           // pause on the empty line before the next title
    };

    /* ---- Fixed size: reserve room for the longest title and description ---- */
    const measurer = document.createElement('span');
    measurer.setAttribute('aria-hidden', 'true');
    measurer.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;';
    document.body.appendChild(measurer);

    function copyFont(from, to) {
      const cs = getComputedStyle(from);
      to.style.fontFamily = cs.fontFamily;
      to.style.fontWeight = cs.fontWeight;
      to.style.fontSize = cs.fontSize;
      to.style.lineHeight = cs.lineHeight;
      to.style.letterSpacing = cs.letterSpacing;
      to.style.textTransform = cs.textTransform;
      return cs;
    }

    function maxHeight(texts, width) {
      measurer.style.whiteSpace = 'normal';
      measurer.style.display = 'block';
      measurer.style.width = width + 'px';
      let h = 0;
      texts.forEach(function (t) {
        measurer.textContent = t;
        h = Math.max(h, measurer.offsetHeight);
      });
      return h;
    }

    function fitHero() {
      // Title: one line at the largest size that fits; on narrow screens, wrap instead of shrinking too far
      titleEl.style.fontSize = '';
      titleEl.style.minHeight = '';
      titleEl.classList.remove('is-wrapping');
      const cs = copyFont(titleEl, measurer);
      const cssSize = parseFloat(cs.fontSize);
      const lineRatio = parseFloat(cs.lineHeight) / cssSize; // read now: computed styles are live
      const width = titleEl.clientWidth;

      measurer.style.whiteSpace = 'nowrap';
      measurer.style.display = 'inline-block';
      measurer.style.width = 'auto';
      let widest = 0;
      ROLES.forEach(function (r) {
        measurer.textContent = r.title + ' '; // room for the cursor
        widest = Math.max(widest, measurer.offsetWidth);
      });

      let size = cssSize;
      let wrap = false;
      if (widest > width) {
        size = cssSize * (width / widest) * 0.98;
        if (size < Math.min(cssSize, 40)) {
          size = cssSize * 0.82;
          wrap = true;
        }
      }
      titleEl.style.fontSize = size.toFixed(2) + 'px';
      titleEl.classList.toggle('is-wrapping', wrap);
      measurer.style.fontSize = size + 'px';
      if (lineRatio) measurer.style.lineHeight = String(lineRatio); // keep the ratio, not the old pixel value
      // small extra allowance for the caret, which can stretch a line box by a few pixels
      titleEl.style.minHeight = Math.ceil(maxHeight(ROLES.map(function (r) { return r.title + ' '; }), width) + size * 0.12) + 'px';

      // Description: as tall as the longest one, so the buttons below never move
      if (descEl) {
        descEl.style.minHeight = '';
        copyFont(descEl, measurer);
        const all = [];
        ROLES.forEach(function (r) { all.push(r.desc[0], r.desc[1]); });
        descEl.style.minHeight = maxHeight(all, descEl.clientWidth) + 'px';
      }
    }

    fitHero();
    window.addEventListener('resize', debounce(fitHero, 150));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHero);

    /* ---- Description: fades in as its title is typed, out as the title is erased ---- */
    const seen = ROLES.map(function () { return 0; });
    const descLayer = descLayers[0] || null;

    // p runs 0 → 1 with the typing and 1 → 0 with the erasing; CSS turns it into opacity / blur / lift
    function setDescProgress(p) {
      if (descEl) descEl.style.setProperty('--p', p.toFixed(3));
    }

    function setDescription(roleIdx) {
      if (!descLayer) return;
      const role = ROLES[roleIdx];
      descLayer.textContent = role.desc[seen[roleIdx] % role.desc.length];
      seen[roleIdx]++;
    }
    setDescProgress(0);

    /* Reduced motion: typing still runs (letters appearing in place isn't movement),
       but the caret stops blinking and descriptions fade without sliding or blurring.
       Those adjustments live in the prefers-reduced-motion block in styles.css. */

    function wait(ms) {
      return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    function typeDelay(ch) {
      // Slightly longer beats after spaces and punctuation read as natural typing
      const extra = ch === ' ' ? 40 : (/[.,—]/.test(ch) ? 90 : 0);
      return TIMING.type + Math.random() * TIMING.jitter + extra;
    }

    async function typeInto(node, text, cursorHost, onProgress) {
      cursorHost.classList.add('is-typing');
      for (let i = 1; i <= text.length; i++) {
        node.textContent = text.slice(0, i);
        if (onProgress) onProgress(i / text.length);
        await wait(typeDelay(text.charAt(i - 1)));
      }
      cursorHost.classList.remove('is-typing');
    }

    async function eraseFrom(node, cursorHost, onProgress) {
      cursorHost.classList.add('is-typing');
      const text = node.textContent;
      for (let i = text.length - 1; i >= 0; i--) {
        node.textContent = text.slice(0, i);
        if (onProgress) onProgress(i / text.length);
        await wait(TIMING.erase + Math.random() * 10);
      }
      cursorHost.classList.remove('is-typing');
    }

    async function run() {
      if (greetingText) greetingText.textContent = '';
      wordEl.textContent = '';
      await wait(250);
      if (greetingText) await typeInto(greetingText, greetingPhrase, greetingEl);
      await wait(320);
      if (greetingCursor) greetingCursor.classList.add('hidden');
      titleEl.classList.add('is-live');

      let idx = 0;
      for (;;) {
        const role = ROLES[idx];
        setDescription(idx);
        await typeInto(wordEl, role.title, titleEl, setDescProgress);
        await wait(role.hold || TIMING.hold);
        await eraseFrom(wordEl, titleEl, setDescProgress);
        await wait(TIMING.gap);
        idx = (idx + 1) % ROLES.length;
      }
    }

    run();
  }

  /* ═══════════════════════════════════════════
     11. INITIALIZATION
     ═══════════════════════════════════════════ */
  const onScroll = rafThrottle(function () {
    handleNavScroll();
    highlightActiveSection();
  });

  window.addEventListener('scroll', onScroll, { passive: true });

  function init() {
    handleNavScroll();
    highlightActiveSection();
    initTypewriter();
    initTheme();
    renderProjects();
    initProjectFilters();
    initScrollAnimations();
    initProjectLinks();
    initDragScroll();
    initTestimonialStack();
    initCounters();
    initAboutCollage();
    initHeroWords();
    initHeroWatercolor();
    initCustomCursor();
    initBackToTop();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
