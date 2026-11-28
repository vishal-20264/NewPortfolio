/* ============================================================
   PROJECT PAGE (project.html?id=…)
   Builds the page for one project from its entry in projects.js:
   title, details row, write-up, links, then the photos and videos.
   ============================================================ */
(function () {
  'use strict';

  const PROJECTS = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const normalizeMedia = window.VBMedia.normalizeMedia;

  const LINK_META = {
    doi: { label: 'View publication', icon: 'fas fa-arrow-up-right-from-square' },
    paper: { label: 'Read the paper', icon: 'fas fa-file-lines' },
    github: { label: 'Source code', icon: 'fab fa-github' },
    demo: { label: 'Live demo', icon: 'fas fa-arrow-up-right-from-square' },
    video: { label: 'Watch the video', icon: 'fas fa-play' },
    quest: { label: 'Try it on Meta Quest', icon: 'fab fa-meta' }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // text with **bold** parts and [linked words](https://…) → text nodes, <strong>s and <a>s
  // (never HTML, so nothing in the text can inject markup)
  function rich(node, str) {
    String(str).split(/\*\*(.+?)\*\*/g).forEach(function (part, i) {
      if (!part) return;
      node.appendChild(i % 2 ? linkify(el('strong'), part) : linkify(document.createDocumentFragment(), part));
    });
    return node;
  }

  function linkify(node, str) {
    const re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
    let last = 0, m;
    while ((m = re.exec(str))) {
      if (m.index > last) node.appendChild(document.createTextNode(str.slice(last, m.index)));
      const a = el('a', '', m[1]);
      a.href = m[2];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      node.appendChild(a);
      last = re.lastIndex;
    }
    if (last < str.length) node.appendChild(document.createTextNode(str.slice(last)));
    return node;
  }

  function icon(cls) {
    const i = document.createElement('i');
    i.className = cls;
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  const id = new URLSearchParams(window.location.search).get('id');
  const index = PROJECTS.findIndex(function (p) { return p.id === id; });
  const p = PROJECTS[index];

  const title = document.getElementById('pjTitle');
  const meta = document.getElementById('pjMeta');
  const text = document.getElementById('pjText');
  const links = document.getElementById('pjLinks');
  const gallery = document.getElementById('pjGallery');
  const nav = document.getElementById('pjNav');

  initChrome();

  if (!p) {
    title.textContent = 'Project not found';
    text.appendChild(el('p', '', 'This project doesn’t exist or has been renamed.'));
    const back = el('a', 'pj-link', 'See all projects');
    back.href = 'index.html#projects';
    links.appendChild(back);
    return;
  }

  /* ---------- heading ---------- */
  document.title = p.title + ' — Vishal Bharti';
  const desc = document.querySelector('meta[name="description"]');
  if (desc && p.description) desc.setAttribute('content', p.description);

  title.textContent = p.title;

  /* ---------- the row under the title: tagline | tags | Mentors: … | Collaborator: … ---------- */
  if (p.tagline) meta.appendChild(el('p', 'pj-meta-lead', p.tagline));
  if (Array.isArray(p.tags) && p.tags.length) meta.appendChild(el('p', '', p.tags.join(' / ')));
  let credits = Array.isArray(p.credits) ? p.credits.slice() : [];
  if (!credits.length && p.collaborators) credits = [{ label: 'Collaborators', names: p.collaborators }];
  credits.forEach(function (c) {
    const names = Array.isArray(c.names) ? c.names : [c.names];
    const line = el('p', '', c.label ? c.label + ': ' : '');
    // a name is 'Plain Name' or { name: 'Name', url: 'https://…' } (shown as a link)
    names.forEach(function (n, i) {
      if (i) line.appendChild(document.createTextNode(', '));
      if (n && typeof n === 'object') {
        const a = el(n.url ? 'a' : 'span', '', n.name);
        if (n.url) { a.href = n.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        line.appendChild(a);
      } else line.appendChild(document.createTextNode(n));
    });
    meta.appendChild(line);
  });
  if (!meta.children.length) meta.remove();

  /* ---------- write-up: `details` (a list of paragraphs) or the card description ---------- */
  const paragraphs = Array.isArray(p.details) && p.details.length ? p.details : [p.description || ''];
  paragraphs.forEach(function (para) {
    if (!para) return;
    // a paragraph string; wrap words in **double stars** to make them bold
    if (typeof para === 'string') { text.appendChild(rich(el('p'), para)); return; }
    // { list: [ ['Bold lead', 'rest of the line'], 'or a plain line', … ] }
    if (Array.isArray(para.list)) {
      const ul = el('ul', 'pj-list');
      para.list.forEach(function (item) {
        const li = el('li');
        if (Array.isArray(item)) {
          li.appendChild(el('strong', '', item[0]));
          if (item[1]) li.appendChild(document.createTextNode(' ' + item[1]));
        } else li.textContent = item;
        ul.appendChild(li);
      });
      text.appendChild(ul);
    }
  });

  /* ---------- links ---------- */
  const L = p.links || {};
  Object.keys(L).forEach(function (key) {
    if (!L[key]) return;
    const m = LINK_META[key] || { label: key, icon: 'fas fa-link' };
    const a = el('a', 'pj-link');
    a.href = L[key];
    a.target = '_blank';
    a.rel = 'noopener';
    a.appendChild(icon(m.icon));
    a.appendChild(el('span', '', m.label));
    links.appendChild(a);
  });
  if (!links.children.length) links.remove();

  /* ---------- slide deck: every slide, one under another; videos play on their slides ---------- */
  if (Array.isArray(p.slides) && p.slides.length) {
    const deck = document.getElementById('pjDeck');
    const list = document.getElementById('pjDeckList');
    const players = [];
    deck.hidden = false;
    p.slides.forEach(function (item, i) {
      const slideItem = typeof item === 'string' ? { src: item, videos: [] } : item;
      const wrap = el('div', 'pj-slide');
      const im = el('img');
      im.src = slideItem.src;
      im.alt = p.title + ' presentation, slide ' + (i + 1) + ' of ' + p.slides.length;
      im.loading = i < 2 ? 'eager' : 'lazy';
      im.decoding = 'async';
      im.width = 1920;
      im.height = 1080;
      wrap.appendChild(im);
      (slideItem.videos || []).forEach(function (v) {
        const vid = el('video', 'pj-slide-video');
        vid.src = v.src;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.controls = true;
        vid.preload = 'none';
        vid.setAttribute('playsinline', '');
        const b = v.box || [0, 0, 100, 100];
        vid.style.left = b[0] + '%';
        vid.style.top = b[1] + '%';
        vid.style.width = b[2] + '%';
        vid.style.height = b[3] + '%';
        wrap.appendChild(vid);
        players.push(vid);
      });
      list.appendChild(wrap);
    });

    // slide videos play (muted) while they're on screen, like in the presentation
    if (players.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { const pr = e.target.play(); if (pr && pr.catch) pr.catch(function () { }); }
          else e.target.pause();
        });
      }, { threshold: 0.4 });
      players.forEach(function (v) { io.observe(v); });
    }
  }

  /* ---------- photos & videos: the first video (or photo) large, the rest in pairs ---------- */
  const photos = [];   // every photo on the page, in order, for the full-size viewer

  function renderGallery(container, list, withHero) {
    const items = (list || []).map(normalizeMedia).filter(Boolean);
    let order = items;
    if (withHero) {
      let lead = items.findIndex(function (m) { return m.type !== 'image'; });
      if (lead < 0) lead = 0;
      order = [items[lead]].concat(items.filter(function (_, i) { return i !== lead; }));
    }
    order.forEach(function (m, i) {
      const tile = m.type === 'image' ? photoTile(m) : videoTile(m);
      if (withHero && i === 0) tile.classList.add('ws-photo--hero');
      container.appendChild(tile);
    });
    return items.length;
  }

  if (!renderGallery(gallery, p.media, true)) {
    const banner = el('div', 'pj-banner');
    banner.style.background = p.gradient || 'var(--bg-secondary)';
    banner.appendChild(el('span', '', p.tagline || p.title));
    gallery.appendChild(banner);
  }

  /* ---------- extra sections (e.g. a workshop): a heading, optional text, then photos ---------- */
  const sectionsBox = document.getElementById('pjSections');
  (p.sections || []).forEach(function (sec) {
    const box = el('section', 'pj-section');
    if (sec.title) box.appendChild(el('h2', 'pj-section-title', sec.title));
    (Array.isArray(sec.text) ? sec.text : (sec.text ? [sec.text] : [])).forEach(function (t) {
      box.appendChild(el('p', 'pj-section-text', t));
    });
    const g = el('div', 'ws-gallery');
    renderGallery(g, sec.media, !!sec.hero);
    box.appendChild(g);
    sectionsBox.appendChild(box);
  });

  function figure(child, m) {
    const fig = el('figure', 'pj-item');
    fig.appendChild(child);
    if (m.caption) fig.appendChild(el('figcaption', 'pj-caption', m.caption));
    return fig;
  }

  function photoTile(m) {
    const btn = el('button', 'ws-photo');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'View photo' + (m.caption ? ': ' + m.caption : ''));
    const img = el('img');
    img.alt = m.alt || m.caption || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';   // Google Drive refuses images when another site is the referrer
    img.src = (m.thumb && /drive\.google\.com\/thumbnail/.test(m.thumb)) ? m.thumb : m.src;
    img.addEventListener('error', function () { fig.remove(); });
    // upright photos get an upright frame instead of being cropped to a wide one
    img.addEventListener('load', function () {
      if (img.naturalHeight > img.naturalWidth * 1.05) btn.classList.add('is-portrait');
    });
    btn.appendChild(img);
    const at = photos.push(m) - 1;
    btn.addEventListener('click', function () { openViewer(at); });
    const fig = figure(btn, m);
    return fig;
  }

  // Videos start by themselves (muted, looping, with a seek bar) when they come on screen and
  // pause when scrolled away. YouTube shows its thumbnail straight away and loads the player
  // just before it's reached, so the page still opens instantly.
  // Google Drive's player can't autoplay, mute or loop, so Drive videos stay click-to-play.
  function playerUrl(m) {
    if (m.type === 'youtube') return 'https://www.youtube-nocookie.com/embed/' + m.id +
      '?rel=0&modestbranding=1&playsinline=1&autoplay=1&mute=1&loop=1&playlist=' + m.id + '&controls=1&enablejsapi=1';
    if (m.type === 'drive') return 'https://drive.google.com/file/d/' + m.id + '/preview?autoplay=1';
    return 'https://player.vimeo.com/video/' + m.id + '?dnt=1&autoplay=1&muted=1&loop=1';
  }

  // call onIn / onOut as an element comes on / goes off screen
  // (made on first use: the gallery is built before this part of the file runs)
  var watched, seenObserver;   // no "= null": that line runs after the gallery has already set them
  function seen() {
    if (!('IntersectionObserver' in window)) return null;
    if (!seenObserver) {
      watched = new Map();
      seenObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          const cb = watched.get(e.target);
          if (!cb) return;
          if (e.isIntersecting) cb.onIn(); else if (cb.onOut) cb.onOut();
        });
      }, { threshold: 0.35 });
    }
    return seenObserver;
  }
  function onScreen(target, onIn, onOut) {
    const io = seen();
    if (!io) { onIn(); return; }
    watched.set(target, { onIn: onIn, onOut: onOut });
    io.observe(target);
  }

  // play / pause a YouTube player without loading YouTube's API script
  function ytCommand(f, func) {
    try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: [] }), '*'); } catch (e) { }
  }

  const warmed = {};
  function warmUp(m) {   // open the connection while the pointer is on its way to the button
    const hosts = m.type === 'youtube' ? ['https://www.youtube-nocookie.com', 'https://www.google.com', 'https://i.ytimg.com']
      : m.type === 'drive' ? ['https://drive.google.com'] : ['https://player.vimeo.com'];
    hosts.forEach(function (h) {
      if (warmed[h]) return;
      warmed[h] = true;
      const l = document.createElement('link');
      l.rel = 'preconnect';
      l.href = h;
      l.crossOrigin = '';
      document.head.appendChild(l);
    });
  }

  function videoTile(m) {
    const box = el('div', 'pj-video');
    if (m.type === 'video') {
      const v = el('video');
      v.controls = true;          // the seek bar, volume and fullscreen
      v.muted = true;             // starts muted; unmute from the controls
      v.defaultMuted = true;
      v.loop = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('muted', '');
      v.preload = 'metadata';
      if (m.poster) v.poster = m.poster;
      v.src = m.src;
      // fit the frame to the video's own shape (no black bands)
      v.addEventListener('loadedmetadata', function () {
        if (v.videoWidth && v.videoHeight) box.style.aspectRatio = v.videoWidth + ' / ' + v.videoHeight;
      });
      box.appendChild(v);
      if (seen()) v.autoplay = false;   // the observer starts it once it's on screen
      onScreen(box, function () {
        const pr = v.play();
        if (pr && pr.catch) pr.catch(function () { });
      }, function () { v.pause(); });
      return figure(box, m);
    }

    const btn = el('button', 'pj-video-cover');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Play ' + (m.caption || p.title + ' video'));
    let thumb = m.thumb || '';
    if (m.type === 'youtube') thumb = 'https://i.ytimg.com/vi/' + m.id + '/maxresdefault.jpg';
    if (thumb) {
      const img = el('img');
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.src = thumb;
      img.addEventListener('load', function () {
        // YouTube serves a tiny grey placeholder when there's no high-res thumbnail
        if (m.type === 'youtube' && img.naturalWidth <= 120) img.src = 'https://i.ytimg.com/vi/' + m.id + '/hqdefault.jpg';
        // upright videos (phone recordings) are shown whole instead of cropped
        if (img.naturalHeight > img.naturalWidth) img.classList.add('is-upright');
      });
      img.addEventListener('error', function () { img.remove(); });
      btn.appendChild(img);
    }
    const play = el('span', 'pj-play');
    play.appendChild(icon('fas fa-play'));
    btn.appendChild(play);
    box.appendChild(btn);

    function makePlayer() {
      const f = document.createElement('iframe');
      f.src = playerUrl(m);
      f.title = m.caption || p.title + ' video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = m.type === 'drive' ? 'no-referrer' : 'strict-origin-when-cross-origin';
      return f;
    }

    if (m.type === 'drive') {
      btn.addEventListener('pointerenter', function () { warmUp(m); });
      btn.addEventListener('focus', function () { warmUp(m); });
      btn.addEventListener('click', function () {
        const f = makePlayer();
        box.replaceChild(f, btn);
        f.focus();
      });
      return figure(box, m);
    }

    // YouTube / Vimeo: load the player as the video comes on screen; the thumbnail stays
    // underneath until it's ready, then play / pause with scrolling
    box.classList.add('is-auto');
    btn.tabIndex = -1;
    btn.setAttribute('aria-hidden', 'true');
    let f = null;
    let visible = false;
    onScreen(box, function () {
      visible = true;
      if (!f) {
        warmUp(m);
        f = makePlayer();
        f.classList.add('pj-video-player');
        f.addEventListener('load', function () {
          box.classList.add('is-playing');
          if (m.type === 'youtube') {
            // tell the player we're listening, then make sure it plays (or stays paused if scrolled away)
            try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: m.id }), '*'); } catch (e) { }
            setTimeout(function () { ytCommand(f, visible ? 'playVideo' : 'pauseVideo'); }, 600);
          }
        });
        box.appendChild(f);
      } else if (m.type === 'youtube') ytCommand(f, 'playVideo');
    }, function () {
      visible = false;
      if (f && m.type === 'youtube') ytCommand(f, 'pauseVideo');
    });
    return figure(box, m);
  }


  /* ---------- previous / next project ---------- */
  [[index - 1, 'Previous project'], [index + 1, 'Next project']].forEach(function (pair) {
    const q = PROJECTS[pair[0]];
    if (!q) { nav.appendChild(el('span')); return; }
    const a = el('a', 'pj-next-link' + (pair[0] > index ? ' is-next' : ''));
    a.href = 'project.html?id=' + encodeURIComponent(q.id);
    a.appendChild(el('span', 'pj-next-label', pair[1]));
    a.appendChild(el('span', 'pj-next-title', q.title));
    nav.appendChild(a);
  });

  /* ---------- full-size photo viewer ---------- */
  const viewer = document.getElementById('wsViewer');
  const big = viewer.querySelector('img');
  const cap = viewer.querySelector('.ws-viewer-caption');
  let at = 0;

  function show(i) {
    at = (i + photos.length) % photos.length;
    big.src = photos[at].src;
    big.alt = photos[at].alt || photos[at].caption || '';
    cap.textContent = photos[at].caption || '';
    cap.hidden = !photos[at].caption;
  }

  function openViewer(i) {
    if (!viewer.showModal || !photos.length) return;
    show(i);
    const single = photos.length < 2;
    viewer.querySelector('.ws-prev').hidden = single;
    viewer.querySelector('.ws-next').hidden = single;
    viewer.showModal();
  }

  viewer.querySelector('.ws-prev').addEventListener('click', function () { show(at - 1); });
  viewer.querySelector('.ws-next').addEventListener('click', function () { show(at + 1); });
  viewer.querySelector('.ws-close').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  /* ---------- light/dark switch and back-to-top ---------- */
  function initChrome() {
    document.getElementById('wsTheme').addEventListener('click', function () {
      const d = document.documentElement;
      const next = d.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      d.setAttribute('data-theme', next);
      try { localStorage.setItem('vb-theme', next); } catch (e) { /* ignore */ }
    });
    document.querySelector('.ws-top').addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
