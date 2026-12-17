(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Embedding-space scatter ---------- */
  var seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  function el(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(node);
    return node;
  }

  var clusters = [
    [150, 330, 90, '#9CAF88'], [290, 450, 70, '#C9D4BC'], [405, 205, 80, '#9CAF88'],
    [520, 390, 60, '#F7F5EF'], [200, 165, 55, '#C9D4BC']
  ];
  var clusterLayer = document.getElementById('clusters');
  if (clusterLayer) {
    clusters.forEach(function (c) {
      var g = el('g', { 'class': 'cluster' }, clusterLayer);
      for (var i = 0; i < 26; i++) {
        var a = rnd() * Math.PI * 2, d = Math.pow(rnd(), 0.7) * c[2];
        el('circle', {
          cx: (c[0] + Math.cos(a) * d).toFixed(1),
          cy: (c[1] + Math.sin(a) * d * 0.8).toFixed(1),
          r: (1.6 + rnd() * 2.6).toFixed(1),
          fill: c[3],
          'fill-opacity': (0.35 + rnd() * 0.6).toFixed(2)
        }, g);
      }
    });
  }

  var projects = [
    { id: 'project-fraud', label: 'Fraud detection', name: 'Fraud detection project', x: 345, y: 160, ly: 136 },
    { id: 'project-credit', label: 'Credit risk', name: 'Credit risk project', x: 440, y: 182, ly: 158 },
    { id: 'project-taxi', label: 'Taxi demand', name: 'Taxi demand forecasting project', x: 350, y: 238, ly: 266 },
    { id: 'project-rag', label: 'Compliance RAG', name: 'Compliance assistant project', x: 470, y: 252, ly: 280 }
  ];
  var projLayer = document.getElementById('projects');
  if (projLayer) {
    projects.forEach(function (p) {
      var a = el('a', { href: '#' + p.id, 'class': 'proj', 'aria-label': p.name }, projLayer);
      el('circle', { cx: p.x, cy: p.y, r: 13, 'class': 'ring' }, a);
      el('circle', { cx: p.x, cy: p.y, r: 7, 'class': 'core' }, a);
      var t = el('text', { x: p.x, y: p.ly, 'text-anchor': 'middle' }, a);
      t.textContent = p.label;
      a.addEventListener('click', function () {
        var card = document.getElementById(p.id);
        if (!card) return;
        card.classList.remove('flash');
        void card.offsetWidth;
        card.classList.add('flash');
      });
    });
  }

  // On narrow screens, keep the right-hand side of the plot (where the projects are) in view.
  var scatter = document.getElementById('scatter');
  var narrow = window.matchMedia('(max-width: 640px)');
  function fitScatter() {
    if (scatter) scatter.setAttribute('preserveAspectRatio', narrow.matches ? 'xMaxYMid slice' : 'xMidYMid slice');
  }
  fitScatter();
  if (narrow.addEventListener) narrow.addEventListener('change', fitScatter);

  /* ---------- Drift card ---------- */
  var data = {
    pre: { gru: 0.950, lgbm: 0.956, note: 'Before the attacker adapts, the two are neck and neck — LightGBM is marginally ahead.' },
    post: { gru: 0.765, lgbm: 0.615, note: 'The attacker adapts. The sequence model holds; the tree model drops.' }
  };
  var buttons = document.querySelectorAll('.seg button');
  function setPeriod(period) {
    var d = data[period];
    document.getElementById('bar-gru').style.width = (d.gru * 100) + '%';
    document.getElementById('bar-lgbm').style.width = (d.lgbm * 100) + '%';
    document.getElementById('val-gru').textContent = d.gru.toFixed(3);
    document.getElementById('val-lgbm').textContent = d.lgbm.toFixed(3);
    document.getElementById('drift-note').textContent = d.note;
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.period === period)); });
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { setPeriod(b.dataset.period); });
  });
  if (buttons.length) setPeriod('post');

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    reveals.forEach(function (r) { r.classList.add('in'); });
  } else {
    // Items that come into view together rise in one after another.
    // Once an item has arrived, drop the reveal classes so its own hover transitions apply again.
    var io = new IntersectionObserver(function (entries) {
      var step = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var node = e.target, delay = Math.min(step++ * 90, 360);
        io.unobserve(node);
        node.style.setProperty('--reveal-delay', delay + 'ms');
        node.classList.add('in');
        setTimeout(function () {
          node.classList.remove('reveal', 'in');
          node.style.removeProperty('--reveal-delay');
        }, delay + 700);
      });
    }, { rootMargin: '0px 0px 6% 0px', threshold: 0 });
    reveals.forEach(function (r) { io.observe(r); });
  }

  /* ---------- Sticky nav: float it over the page once scrolling starts ---------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

/* ---------- Light / dark theme toggle ---------- */
(function () {
  'use strict';
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');
  var meta = document.querySelector('meta[name="theme-color"]');
  function apply(t) {
    root.setAttribute('data-theme', t);
    var dark = t === 'dark';
    if (btn) {
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (meta) meta.setAttribute('content', dark ? '#121811' : '#9CAF88');
  }
  apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
  // Follow the system setting until the visitor picks one.
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', function (e) {
    try { if (localStorage.getItem('theme')) return; } catch (err) {}
    apply(e.matches ? 'dark' : 'light');
  });
})();

/* ---------- Redraw the hero underline each time it comes back into view ---------- */
(function () {
  'use strict';
  var swash = document.getElementById('swash');
  if (!swash) return;
  if (!('IntersectionObserver' in window)) { swash.classList.add('on'); return; }
  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) swash.classList.add('on');
      else swash.classList.remove('on');
    });
  }, { threshold: 0 }).observe(swash);
})();

/* ---------- Project plates: draw each one in, as if by hand, when it scrolls into view ---------- */
(function () {
  'use strict';
  var plates = document.querySelectorAll('.thumb-plate svg');
  if (!plates.length || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SPREAD = 1100;   // ms over which strokes start, in drawing order
  var STROKE = 520;    // ms for one stroke to draw
  var FADE = 340;      // ms for fills and labels to ink in
  var EASE = 'cubic-bezier(.45,.05,.35,1)';

  function has(el, attr) { var v = el.getAttribute(attr); return v && v !== 'none'; }

  function prepare(svg) {
    var all = svg.querySelectorAll('path, line, rect, circle, ellipse, polyline, polygon, text');
    var ink = [];
    var bg = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest('defs')) continue;
      // The first three rects are the paper, the grid and the grain: they stay put.
      if (bg < 3 && el.tagName === 'rect' && el.parentNode === svg) { bg++; continue; }
      var stroked = has(el, 'stroke') && !has(el, 'stroke-dasharray') && el.tagName !== 'text';
      var filled = el.tagName === 'text' || has(el, 'fill') || !el.hasAttribute('fill');
      if (el.getAttribute('fill') === 'none') filled = false;
      var item = { el: el, draw: false, len: 0 };
      if (stroked && !filled && el.getTotalLength) {
        try { item.len = el.getTotalLength(); } catch (e) { item.len = 0; }
        if (item.len > 0) {
          item.draw = true;
          el.style.strokeDasharray = item.len + ' ' + item.len;
          el.style.strokeDashoffset = item.len;
        }
      }
      if (!item.draw) el.style.opacity = 0;
      ink.push(item);
    }
    return ink;
  }

  function draw(ink) {
    var n = ink.length;
    ink.forEach(function (item, i) {
      var el = item.el;
      var delay = n > 1 ? Math.round((i / (n - 1)) * SPREAD) : 0;
      var anim;
      if (item.draw) {
        anim = el.animate(
          [{ strokeDashoffset: item.len }, { strokeDashoffset: 0 }],
          { duration: Math.max(260, Math.min(STROKE + 300, item.len * 1.1)), delay: delay, easing: EASE, fill: 'forwards' }
        );
      } else {
        anim = el.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: FADE, delay: delay + 120, easing: 'ease-out', fill: 'forwards' }
        );
      }
      anim.onfinish = function () {
        el.style.strokeDasharray = el.style.strokeDashoffset = el.style.opacity = '';
        anim.cancel();
      };
    });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      draw(e.target.__ink);
    });
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });

  plates.forEach(function (svg) {
    svg.__ink = prepare(svg);
    io.observe(svg);
  });
})();
