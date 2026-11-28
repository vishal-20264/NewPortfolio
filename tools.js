/* ============================================================
   TOOLS OF MY TRADE — physics sandbox (uses Matter.js)
   The tags are plain <span class="tool-tag"> elements in index.html (#toolsSandbox).
   When the section first scrolls into view they fall into a pile along the bottom,
   grouped by colour. Drag a tag (mouse) or tap it (touch) to toss it;
   "sort" drops them again, grouped by colour from left to right.
   ============================================================ */
(function () {
  'use strict';

  const box = document.getElementById('toolsSandbox');
  if (!box || !window.Matter) return;   // no physics: the CSS shows a simple wrapped heap

  const M = window.Matter;
  const tags = Array.from(box.querySelectorAll('.tool-tag'));
  if (!tags.length) return;

  const GROUPS = ['hci', 'hw', 'xr', 'code', 'make'];   // left to right
  const STEP = 1000 / 60;      // physics time step (ms)
  const DROP_EVERY = 45;       // ms between tags while they fall in
  const DENSITY = 0.7;        // how tightly the pile packs (sets the sandbox height)
  const WALL = 400;            // wall thickness (thick, so fast tosses can't escape)
  const MAX_SPEED = 38;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sortBtn = document.getElementById('toolsSort');

  const engine = M.Engine.create({ enableSleeping: true });
  engine.gravity.y = 1.15;
  const world = engine.world;

  let W = 0, H = 0;
  let walls = [];
  let items = [];        // { el, w, h, group, body }
  let queue = [];        // items still waiting to fall in
  let dropClock = 0;
  let started = false;
  let visible = false;
  let rafId = 0;
  let lastTime = 0;
  let acc = 0;
  let drag = null;       // { item, con, pointerId }

  box.classList.add('is-physics');

  // the label sits in its own span so it can be turned the right way up
  tags.forEach(function (el) {
    if (el.querySelector('.tool-label')) return;
    const label = document.createElement('span');
    label.className = 'tool-label';
    while (el.firstChild) label.appendChild(el.firstChild);
    el.appendChild(label);
  });

  /* ---------- sizes ---------- */
  function measure() {
    W = box.clientWidth;
    items = tags.map(function (el, i) {
      const old = items[i];
      return {
        el: el,
        w: el.offsetWidth,
        h: el.offsetHeight,
        group: el.getAttribute('data-group') || 'hci',
        body: old ? old.body : null
      };
    });
    let area = 0, tallest = 0;
    items.forEach(function (it) { area += it.w * it.h; tallest = Math.max(tallest, it.h); });
    H = Math.round(area / (W * DENSITY) + tallest * 1.7);
    box.style.height = H + 'px';
  }

  function buildWalls() {
    if (walls.length) M.Composite.remove(world, walls);
    const opts = { isStatic: true, friction: 0.6 };
    walls = [
      M.Bodies.rectangle(W / 2, H + WALL / 2, W + WALL * 2, WALL, opts),    // floor
      M.Bodies.rectangle(-WALL / 2, H / 2, WALL, H * 3, opts),              // left
      M.Bodies.rectangle(W + WALL / 2, H / 2, WALL, H * 3, opts),           // right
      M.Bodies.rectangle(W / 2, -WALL / 2, W + WALL * 2, WALL, opts)        // ceiling
    ];
    M.Composite.add(world, walls);
  }

  /* ---------- dropping tags in ---------- */
  // each colour gets a band of the width, in proportion to how much room its tags need
  function bands() {
    const need = {};
    let total = 0;
    GROUPS.forEach(function (g) { need[g] = 0; });
    items.forEach(function (it) { need[it.group] = (need[it.group] || 0) + it.w * it.h; total += it.w * it.h; });
    const out = {};
    let x = 0;
    GROUPS.concat(Object.keys(need).filter(function (g) { return GROUPS.indexOf(g) < 0; }))
      .forEach(function (g) {
        const bw = (need[g] / total) * W;
        out[g] = [x, x + bw];
        x += bw;
      });
    return out;
  }

  function spawn(it, band) {
    const lo = Math.max(it.w / 2, band[0] + it.w * 0.3);
    const hi = Math.min(W - it.w / 2, band[1] - it.w * 0.3);
    const x = hi > lo ? lo + Math.random() * (hi - lo) : Math.min(Math.max((band[0] + band[1]) / 2, it.w / 2), W - it.w / 2);
    it.body = M.Bodies.rectangle(x, it.h / 2 + 2, it.w, it.h, {
      chamfer: { radius: it.h / 2 - 0.5 },
      angle: (Math.random() - 0.5) * 0.5,
      friction: 0.55,
      frictionStatic: 0.9,
      frictionAir: 0.012,
      restitution: 0.12,
      density: 0.0018,
      sleepThreshold: 50
    });
    it.body.plugin.item = it;
    it.lastA = null;
    M.Composite.add(world, it.body);
    it.el.classList.add('is-live');
  }

  // drop every tag again; sorted = one colour after another, otherwise mixed order
  function dropAll(sorted, instant) {
    releaseDrag();
    items.forEach(function (it) {
      if (it.body) M.Composite.remove(world, it.body);
      it.body = null;
      it.el.classList.remove('is-live');
    });
    const b = bands();
    let order = items.slice();
    // longer tags tend to fall first so they settle flat at the bottom, like a real heap
    order.forEach(function (it) { it.key = it.w * (0.55 + Math.random() * 0.9); });
    order.sort(function (a, c) {
      if (sorted && a.group !== c.group) return GROUPS.indexOf(a.group) - GROUPS.indexOf(c.group);
      return c.key - a.key;
    });
    queue = order.map(function (it) { return { it: it, band: b[it.group] }; });
    dropClock = 0;

    if (instant) {
      // settle the whole pile at once, without showing the fall
      while (queue.length) {
        const q = queue.shift();
        spawn(q.it, q.band);
        for (let k = 0; k < 10; k++) M.Engine.update(engine, STEP);
      }
      for (let k = 0; k < 420; k++) M.Engine.update(engine, STEP);
      render(true);
    }
    wake();
  }

  /* ---------- simulation loop ---------- */
  function step() {
    if (queue.length) {
      dropClock += STEP;
      if (dropClock >= DROP_EVERY) {
        dropClock = 0;
        const q = queue.shift();
        spawn(q.it, q.band);
      }
    }
    M.Engine.update(engine, STEP);
    items.forEach(function (it) {
      const b = it.body;
      if (!b) return;
      const v = b.velocity;
      const sp = Math.hypot(v.x, v.y);
      if (sp > MAX_SPEED) M.Body.setVelocity(b, { x: v.x / sp * MAX_SPEED, y: v.y / sp * MAX_SPEED });
      // anything that slipped out of the box comes back in at the top
      if (b.position.y > H + 60 || b.position.x < -60 || b.position.x > W + 60 || b.position.y < -60) {
        M.Body.setPosition(b, { x: Math.min(Math.max(b.position.x, it.w / 2), W - it.w / 2), y: it.h });
        M.Body.setVelocity(b, { x: 0, y: 0 });
      }
    });
  }

  function render(force) {
    items.forEach(function (it) {
      const b = it.body;
      if (!b || (!force && b.isSleeping && it.lastA !== null)) return;
      const x = b.position.x - it.w / 2;
      const y = b.position.y - it.h / 2;
      const a = b.angle;
      it.el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + a.toFixed(4) + 'rad)';
      if (it.lastA === null || Math.abs(a - it.lastA) > 0.003) {
        // screen "down" in the tag's own space keeps the extrusion and shadow below it
        it.el.style.setProperty('--dx', Math.sin(a).toFixed(3));
        it.el.style.setProperty('--dy', Math.cos(a).toFixed(3));
        // a pill looks the same either way round, so never show its text upside down
        it.el.classList.toggle('is-flipped', Math.cos(a) < -0.2);
        it.lastA = a;
      }
    });
  }

  function allAsleep() {
    if (queue.length || drag) return false;
    for (let i = 0; i < items.length; i++) {
      if (items[i].body && !items[i].body.isSleeping) return false;
    }
    return true;
  }

  function frame(t) {
    rafId = 0;
    if (!lastTime) lastTime = t;
    acc += Math.min(t - lastTime, 100);
    lastTime = t;
    let n = 0;
    while (acc >= STEP && n < 4) { step(); acc -= STEP; n++; }
    if (n === 4) acc = 0;
    render(false);
    if (visible && !allAsleep()) rafId = requestAnimationFrame(frame);
  }

  function wake() {
    if (!rafId && visible && started) {
      lastTime = 0;
      acc = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  /* ---------- drag, toss, tap ---------- */
  function local(e) {
    const r = box.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function releaseDrag() {
    if (!drag) return;
    M.Composite.remove(world, drag.con);
    drag.item.el.classList.remove('is-held');
    drag = null;
  }

  let tap = null;

  box.addEventListener('pointerdown', function (e) {
    const el = e.target.closest('.tool-tag');
    if (!el || !started) return;
    const it = items.find(function (x) { return x.el === el; });
    if (!it || !it.body) return;

    if (e.pointerType !== 'mouse') {
      // touch: a tap tosses the tag up; swiping still scrolls the page
      tap = { it: it, x: e.clientX, y: e.clientY, t: performance.now() };
      return;
    }
    if (e.button !== 0) return;
    e.preventDefault();
    releaseDrag();
    const p = local(e);
    const b = it.body;
    M.Sleeping.set(b, false);
    const con = M.Constraint.create({
      pointA: { x: p.x, y: p.y },
      bodyB: b,
      pointB: { x: p.x - b.position.x, y: p.y - b.position.y },
      length: 0,
      stiffness: 0.2,
      damping: 0.08
    });
    M.Composite.add(world, con);
    drag = { item: it, con: con, pointerId: e.pointerId };
    el.classList.add('is-held');
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    wake();
  });

  box.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const p = local(e);
    drag.con.pointA.x = Math.min(Math.max(p.x, 0), W);
    drag.con.pointA.y = Math.min(Math.max(p.y, 0), H);
    M.Sleeping.set(drag.item.body, false);
  });

  function endPointer(e) {
    if (drag && e.pointerId === drag.pointerId) {
      M.Sleeping.set(drag.item.body, false);
      releaseDrag();
      wake();
    }
    if (tap && e.type === 'pointerup') {
      const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y);
      if (moved < 10 && performance.now() - tap.t < 400 && tap.it.body) {
        const b = tap.it.body;
        M.Sleeping.set(b, false);
        M.Body.setVelocity(b, { x: (Math.random() - 0.5) * 8, y: -13 - Math.random() * 5 });
        M.Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.3);
        wake();
      }
    }
    tap = null;
  }
  box.addEventListener('pointerup', endPointer);
  box.addEventListener('pointercancel', endPointer);
  box.addEventListener('lostpointercapture', function (e) { if (drag && e.pointerId === drag.pointerId) endPointer(e); });

  if (sortBtn) {
    sortBtn.addEventListener('click', function () {
      if (!started) return;
      dropAll(true, reduceMotion);
    });
  }

  /* ---------- start when visible, re-fit on resize ---------- */
  function setup() {
    measure();
    buildWalls();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          visible = en.isIntersecting;
          if (visible && !started) {
            started = true;
            dropAll(false, reduceMotion);
          }
          if (visible) wake();
        });
      }, { threshold: 0.15 }).observe(box);
    } else {
      visible = true;
      started = true;
      dropAll(false, true);
    }

    let lastW = W;
    window.addEventListener('resize', debounce(function () {
      if (box.clientWidth === lastW) return;   // ignore height-only changes (phone address bar)
      lastW = box.clientWidth;
      measure();
      buildWalls();
      if (started) dropAll(false, true);
    }, 200));
  }

  function debounce(fn, ms) {
    let id;
    return function () { clearTimeout(id); id = setTimeout(fn, ms); };
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(setup);
  } else {
    setup();
  }
})();
