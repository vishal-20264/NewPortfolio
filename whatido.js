/* ============================================================
   WHAT I DO — hanging polaroids (uses Matter.js)
   Each card hangs from an elastic thread by a binder clip. Hold a card and pull: the thread
   stretches, and when you let go the card springs back and swings. Moving the mouse across a
   card nudges it; a quick click or tap sets it swinging.
   Wide screens: four cards side by side, each on its own thread.
   Tablets: two columns, phones: one column — there each card is clipped to the one above.
   ============================================================ */
(function () {
  'use strict';

  const section = document.getElementById('whatido');
  const stage = document.getElementById('widStage');
  if (!section || !stage || !window.Matter) return;   // no physics: the CSS hangs them in a row

  const M = window.Matter;
  const cards = Array.prototype.slice.call(stage.querySelectorAll('.wid-card'));
  if (!cards.length) return;

  /* ---------- feel ---------- */
  const STEP = 1000 / 60;
  const THREAD_STIFFNESS = 0.035;   // lower = stretchier thread
  const LINK_STIFFNESS = 0.5;       // card-to-card side clips (narrow screens): nearly rigid
  const SEAM = 4;                   // gap between two clipped cards (px)
  const AIR = 0.022;                // how quickly swinging dies down
  const CLIP_TOP = 24;              // px from the card's top edge up to where the thread meets the clip
  const MAX_SPEED = 45;

  /* ---------- layouts: where each card hangs ----------
     x: column centre (share of the width), drop: how low the clip sits (px below the stage top),
     clip: clip position along the top edge (−0.5 left … 0.5 right); off-centre clips make the
     card hang tilted. Cards clipped to the card above (narrow screens) get a side clip instead. */
  const LAYOUTS = {
    4: { x: [0.14, 0.38, 0.62, 0.86], drop: [60, 150, 20, 105], clip: [-0.17, 0.14, -0.08, 0.2], cols: [[0], [1], [2], [3]] },
    2: { x: [0.27, 0.73], drop: [40, 100], clip: [-0.16, 0.18, 0, 0], cols: [[0, 2], [1, 3]] },
    1: { x: [0.5], drop: [40], clip: [0.12, 0, 0, 0], cols: [[0, 1, 2, 3]] }
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let engine = null;
  let items = [];       // { el, w, h, body }
  let threads = [];     // { con, rest, path, anchor: {x,y} | null }
  let svg = null;
  let drag = null;      // { item, con, pointerId, startX, startY, moved }
  let W = 0;
  let visible = false;
  let swungIn = false;
  let rafId = 0;
  let lastTime = 0;
  let acc = 0;
  let quiet = 0;

  stage.classList.add('is-physics');

  svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'wid-threads');
  svg.setAttribute('aria-hidden', 'true');
  stage.insertBefore(svg, stage.firstChild);

  function columnsFor(width) {
    return width >= 1100 ? 4 : width >= 640 ? 2 : 1;
  }

  /* ---------- build the world ---------- */
  function build() {
    W = stage.clientWidth;
    const n = columnsFor(window.innerWidth);
    const L = LAYOUTS[n];
    const anchorY = -stage.offsetTop;   // threads come down from the top of the section

    engine = M.Engine.create();
    engine.gravity.y = 1;
    threads = [];
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    items = cards.map(function (el, i) {
      el.style.transform = 'none';
      el.style.setProperty('--clip-x', String(L.clip[i] || 0));
      return { el: el, w: el.offsetWidth, h: el.offsetHeight, body: null, clip: L.clip[i] || 0 };
    });

    // keep the first thread clear of the section title
    const xs = L.x.map(function (f) { return f * W; });
    const title = section.querySelector('.section-title');
    if (title && xs.length > 1) {
      const range = document.createRange();
      range.selectNodeContents(title);
      const titleRight = range.getBoundingClientRect().right - stage.getBoundingClientRect().left;
      const first = Math.max(xs[0], titleRight + 36);
      const last = xs[xs.length - 1];
      for (let c = 0; c < xs.length; c++) xs[c] = first + (last - first) * c / (xs.length - 1);
    }

    L.cols.forEach(function (col, c) {
      const cx = xs[c];
      let above = null;
      col.forEach(function (idx, k) {
        const it = items[idx];
        if (!it) return;
        it.el.classList.toggle('is-linked', !!above);
        if (above) it.clip = 0;
        const pivot = above ? { x: 0, y: -it.h / 2 - SEAM / 2 } : { x: it.clip * it.w, y: -it.h / 2 - CLIP_TOP };
        let top;   // where the pivot starts
        if (!above) {
          top = { x: cx, y: L.drop[c] };
        } else {
          // hangs just below the card above, held at the seam by a side clip
          top = { x: above.body.position.x, y: above.body.position.y + above.h / 2 + SEAM / 2 };
        }
        it.body = M.Bodies.rectangle(top.x - pivot.x, top.y - pivot.y, it.w, it.h, {
          frictionAir: AIR,
          density: 0.0012,
          collisionFilter: { group: -1 }   // cards pass over each other instead of colliding
        });
        M.Composite.add(engine.world, it.body);

        let con;
        if (!above) {
          const rest = top.y - anchorY;
          con = M.Constraint.create({
            pointA: { x: cx, y: anchorY },
            bodyB: it.body,
            pointB: pivot,
            length: rest,
            stiffness: THREAD_STIFFNESS,
            damping: 0.02
          });
          threads.push({ con: con, rest: rest, stiffness: THREAD_STIFFNESS, path: addPath() });
        } else {
          // the side clip holds both cards firmly: two near-rigid joins along the seam, so the
          // pair tilts together instead of hinging at one point
          [-1, 1].forEach(function (side) {
            const sx = side * (Math.min(it.w, above.w) / 2 - 12);
            const join = M.Constraint.create({
              bodyA: above.body,
              pointA: { x: sx, y: above.h / 2 + SEAM / 2 },
              bodyB: it.body,
              pointB: { x: sx, y: -it.h / 2 - SEAM / 2 },
              length: 0,
              stiffness: LINK_STIFFNESS,
              damping: 0.05
            });
            M.Composite.add(engine.world, join);
          });
          above = it;
          return;
        }
        M.Composite.add(engine.world, con);
        above = it;
      });
    });

    // let them settle into their resting tilt before anyone sees them
    for (let k = 0; k < 600; k++) step();
    items.forEach(function (it) {
      M.Body.setVelocity(it.body, { x: 0, y: 0 });
      M.Body.setAngularVelocity(it.body, 0);
    });

    let bottom = 0;
    items.forEach(function (it) { bottom = Math.max(bottom, it.body.bounds.max.y); });
    stage.style.height = Math.ceil(bottom + 80) + 'px';
    render();
  }

  function addPath() {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.appendChild(p);
    return p;
  }

  /* ---------- simulation ---------- */
  function ends(t) {
    const c = t.con;
    const a = c.bodyA ? { x: c.bodyA.position.x + c.pointA.x, y: c.bodyA.position.y + c.pointA.y } : c.pointA;
    const b = { x: c.bodyB.position.x + c.pointB.x, y: c.bodyB.position.y + c.pointB.y };
    return { a: a, b: b, d: Math.hypot(b.x - a.x, b.y - a.y) };
  }

  function step() {
    // a thread only pulls; when the card is pushed up it goes slack
    threads.forEach(function (t) {
      if (t.link) return;
      t.con.stiffness = ends(t).d < t.rest ? 0.000001 : t.stiffness;
    });
    M.Engine.update(engine, STEP);
    items.forEach(function (it) {
      const v = it.body.velocity;
      const s = Math.hypot(v.x, v.y);
      if (s > MAX_SPEED) M.Body.setVelocity(it.body, { x: v.x / s * MAX_SPEED, y: v.y / s * MAX_SPEED });
    });
  }

  function render() {
    items.forEach(function (it) {
      const p = it.body.position;
      it.el.style.transform = 'translate(' + (p.x - it.w / 2).toFixed(2) + 'px,' + (p.y - it.h / 2).toFixed(2) +
        'px) rotate(' + it.body.angle.toFixed(4) + 'rad)';
    });
    threads.forEach(function (t) {
      const e = ends(t);
      if (!t.link && e.d < t.rest) {
        // slack thread hangs in a curve
        const sag = Math.sqrt(t.rest * t.rest - e.d * e.d) * 0.5;
        const mx = (e.a.x + e.b.x) / 2;
        const my = (e.a.y + e.b.y) / 2 + sag;
        t.path.setAttribute('d', 'M' + e.a.x.toFixed(1) + ' ' + e.a.y.toFixed(1) + 'Q' + mx.toFixed(1) + ' ' +
          my.toFixed(1) + ' ' + e.b.x.toFixed(1) + ' ' + e.b.y.toFixed(1));
      } else {
        t.path.setAttribute('d', 'M' + e.a.x.toFixed(1) + ' ' + e.a.y.toFixed(1) + 'L' + e.b.x.toFixed(1) + ' ' +
          e.b.y.toFixed(1));
      }
    });
  }

  function moving() {
    return items.some(function (it) {
      return Math.hypot(it.body.velocity.x, it.body.velocity.y) > 0.03 || Math.abs(it.body.angularVelocity) > 0.0006;
    });
  }

  function frame(now) {
    rafId = 0;
    if (!visible) return;
    const dt = Math.min(64, now - (lastTime || now));
    lastTime = now;
    acc += dt;
    while (acc >= STEP) { step(); acc -= STEP; }
    render();
    quiet = (drag || moving()) ? 0 : quiet + 1;
    if (quiet < 90) rafId = requestAnimationFrame(frame);
  }

  function wake() {
    quiet = 0;
    if (!rafId && visible) {
      lastTime = 0;
      acc = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  /* ---------- pointer ---------- */
  function local(e) {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function itemFor(el) {
    const card = el && el.closest ? el.closest('.wid-card') : null;
    for (let i = 0; i < items.length; i++) if (items[i].el === card) return items[i];
    return null;
  }

  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const it = itemFor(e.target);
    if (!it || drag) return;
    const p = local(e);
    const con = M.Constraint.create({
      pointA: p,
      bodyB: it.body,
      pointB: { x: p.x - it.body.position.x, y: p.y - it.body.position.y },
      length: 0,
      stiffness: 0.22,
      damping: 0.1
    });
    M.Composite.add(engine.world, con);
    drag = { item: it, con: con, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false };
    it.el.classList.add('is-held');
    items.forEach(function (o) { o.el.style.zIndex = o === it ? '3' : ''; });
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (e.pointerType === 'mouse') e.preventDefault();
    wake();
  });

  stage.addEventListener('pointermove', function (e) {
    if (drag && e.pointerId === drag.pointerId) {
      drag.con.pointA = local(e);
      if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 6) drag.moved = true;
      wake();
      return;
    }
    // brushing past a card with the mouse nudges it
    if (e.pointerType !== 'mouse' || reduceMotion || !engine) return;
    const it = itemFor(e.target);
    if (!it || !e.movementX) return;
    const b = it.body;
    M.Body.setAngularVelocity(b, Math.max(-0.06, Math.min(0.06, b.angularVelocity + e.movementX * 0.00035)));
    M.Body.setVelocity(b, { x: b.velocity.x + e.movementX * 0.025, y: b.velocity.y });
    wake();
  });

  function release(e) {
    if (!drag || (e && e.pointerId !== drag.pointerId)) return;
    const it = drag.item;
    M.Composite.remove(engine.world, drag.con);
    it.el.classList.remove('is-held');
    // a click or tap without dragging sets the card swinging
    if (!drag.moved && e && e.type === 'pointerup' && !reduceMotion) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      M.Body.setAngularVelocity(it.body, it.body.angularVelocity + dir * 0.05);
      M.Body.setVelocity(it.body, { x: it.body.velocity.x + dir * 4, y: it.body.velocity.y - 1.5 });
    }
    drag = null;
    wake();
  }

  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);

  /* ---------- start ---------- */
  function setup() {
    build();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !swungIn && !reduceMotion) {
          swungIn = true;
          items.forEach(function (it, i) {
            M.Body.setAngularVelocity(it.body, (i % 2 ? -1 : 1) * (0.012 + Math.random() * 0.01));
          });
        }
        if (visible) wake();
      }, { threshold: 0.1 }).observe(stage);
    } else {
      visible = true;
      wake();
    }

    let lastW = window.innerWidth;
    let timer = 0;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (drag) release();
        build();
        wake();
      }, 150);
    });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  else setup();
})();
