/* ============================================================
   About ("Get to Know …"): scroll through the chapters
   On desktop the section stays on screen while you scroll; each part of the scroll shows the
   next chapter and changes the words after "Get to Know". Chapters, title words and step buttons
   are matched by their order in index.html. The pinning switches itself off on tablets/phones
   and on screens too short to show the whole section, where the chapters are simply listed.
   ============================================================ */
(function () {
  'use strict';

  const section = document.getElementById('about');
  if (!section) return;

  const pin = section.querySelector('.about-pin');
  const words = Array.prototype.slice.call(section.querySelectorAll('.about-word'));
  const chapters = Array.prototype.slice.call(section.querySelectorAll('.about-chapter'));
  const N = chapters.length;
  if (!pin || N < 2) return;

  const desktop = window.matchMedia('(min-width: 1025px)');
  let pinned = false;
  let current = -1;
  let ticking = false;

  // Items before the active one are "past" (moved up), items after wait below,
  // so the motion follows the scroll direction both ways.
  function mark(list, i) {
    list.forEach(function (el, k) {
      el.classList.toggle('is-active', k === i);
      el.classList.toggle('is-past', k < i);
    });
  }

  function setActive(i) {
    if (i === current) return;
    current = i;
    mark(words, i);
    mark(chapters, i);
    words.forEach(function (w, k) {
      if (k === i) w.removeAttribute('aria-hidden');
      else w.setAttribute('aria-hidden', 'true');
    });
  }

  const collage = section.querySelector('.about-collage');
  const text = section.querySelector('.about-text');
  const MIN_ZOOM = 0.75;   // smallest the number cards may shrink to on short screens

  function neededHeight() {
    const style = getComputedStyle(pin);
    return pin.firstElementChild.offsetHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  }

  // Pin only when the whole section fits on the screen. On short laptop screens the number
  // cards are shrunk a little (down to MIN_ZOOM) to make it fit; if that's not enough, don't pin.
  function decidePinning() {
    let fits = false;
    if (collage) collage.style.zoom = '';
    if (desktop.matches) {
      section.classList.add('is-pinned');
      const over = neededHeight() - window.innerHeight;
      fits = over <= 0;
      if (!fits && collage) {
        const ch = collage.offsetHeight;
        const target = ch - over;
        if (target / ch >= MIN_ZOOM && target >= text.offsetHeight) {
          collage.style.zoom = String(Math.floor((target / ch) * 1000) / 1000);
          fits = neededHeight() <= window.innerHeight;
          if (!fits) collage.style.zoom = '';
        }
      }
    }
    pinned = fits;
    section.classList.toggle('is-pinned', pinned);
    if (!pinned) {
      // listed layout: every chapter is visible, the title reads "Get to Know Me"
      chapters.forEach(function (c) { c.classList.remove('is-active', 'is-past'); });
      current = -1;
      mark(words, 0);
      words.forEach(function (w, k) {
        if (k === 0) w.removeAttribute('aria-hidden');
        else w.setAttribute('aria-hidden', 'true');
      });
    }
    update();
  }

  function range() {
    return Math.max(1, section.offsetHeight - window.innerHeight);
  }

  function update() {
    ticking = false;
    if (!pinned) return;
    const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / range()));
    setActive(Math.min(N - 1, Math.floor(progress * N)));
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  let lastW = window.innerWidth;
  let lastH = window.innerHeight;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 80) return;
    lastW = window.innerWidth;
    lastH = window.innerHeight;
    decidePinning();
  });

  decidePinning();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(decidePinning);
  window.addEventListener('load', decidePinning);
})();
