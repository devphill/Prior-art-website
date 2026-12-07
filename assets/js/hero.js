/* Hero: words converge into the ¹ on scroll.
   Built to specs/hero-animation.md (Devon, 2026-12-06). Plain JS, no libraries.
   Variants: ?words=red (default) or ?words=black. */
(function () {
  'use strict';

  var stage = document.querySelector('.hero-stage');
  if (!stage) return;
  var hero = stage.closest('.hero');
  var mark = document.getElementById('stage-mark');
  var cloud = stage.querySelector('.word-cloud');
  if (!hero || !mark || !cloud) return;

  var allWords = Array.prototype.slice.call(cloud.querySelectorAll('.word'));
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMQ = window.matchMedia('(max-width: 900px)');

  var params = new URLSearchParams(window.location.search);
  var variant = params.get('words') === 'black' ? 'black' : 'red';
  stage.setAttribute('data-words', variant);

  // Starting slots as fractions of the stage: [x, y, scale, opacity].
  var SLOTS_DESKTOP = [
    [0.30, 0.10, 1.00, 0.80], [0.72, 0.08, 1.05, 0.90], [0.12, 0.30, 1.00, 0.85],
    [0.46, 0.30, 1.00, 0.70], [0.14, 0.54, 0.95, 0.75], [0.40, 0.52, 1.10, 0.90],
    [0.20, 0.76, 1.00, 0.80], [0.44, 0.74, 0.95, 0.65], [0.24, 0.92, 1.00, 0.85],
    [0.90, 0.24, 1.00, 0.70]
  ];
  var SLOTS_MOBILE = [
    [0.18, 0.12, 1.00, 0.85], [0.62, 0.08, 1.00, 0.90], [0.14, 0.42, 1.00, 0.80],
    [0.22, 0.72, 1.00, 0.85], [0.50, 0.30, 1.00, 0.75]
  ];

  // Centre of the ¹ glyph in the symbol file (viewBox 0 0 100 118):
  // the glyph spans x 66–87 and y 8–58, so its centre sits at 76.5% / 28%.
  var TARGET_X = 0.765, TARGET_Y = 0.28;

  var STAGGER = 0.05, RUN = 0.55, FADE_FROM = 0.62;
  var INK = [17, 17, 16], RED = [229, 53, 43];

  var items = [];
  var target = { x: 0, y: 0 };
  var landed = false;
  var rafId = 0;

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function layout() {
    var W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    var ml = mark.offsetLeft, mt = mark.offsetTop, mw = mark.offsetWidth, mh = mark.offsetHeight;
    var pad = 20;
    var keep = { l: ml - pad, t: mt - pad, r: ml + mw + pad, b: mt + mh + pad };
    target = { x: ml + mw * TARGET_X, y: mt + mh * TARGET_Y };

    var slots = mobileMQ.matches ? SLOTS_MOBILE : SLOTS_DESKTOP;
    var visible = allWords.filter(function (el) { return getComputedStyle(el).display !== 'none'; });

    items = visible.map(function (el, k) {
      var s = slots[k % slots.length];
      el.style.transform = 'none';
      return { el: el, w: el.offsetWidth, h: el.offsetHeight, cx: s[0] * W, cy: s[1] * H, scale: s[2], op: s[3] };
    });

    // Relaxation: out of the keep-out box, apart from each other, inside the stage.
    for (var pass = 0; pass < 80; pass++) {
      items.forEach(function (a) {
        var l = a.cx - a.w / 2, r = a.cx + a.w / 2, t = a.cy - a.h / 2, b = a.cy + a.h / 2;
        if (r > keep.l && l < keep.r && b > keep.t && t < keep.b) {
          var left = r - keep.l, up = b - keep.t, right = keep.r - l;
          if (up <= left && up <= right) a.cy -= up;
          else if (left <= right) a.cx -= left;
          else a.cx += right;
        }
      });
      for (var i = 0; i < items.length; i++) {
        for (var j = i + 1; j < items.length; j++) {
          var a = items[i], b = items[j];
          var ox = (a.w + b.w) / 2 + 10 - Math.abs(a.cx - b.cx);
          var oy = (a.h + b.h) / 2 + 8 - Math.abs(a.cy - b.cy);
          if (ox > 0 && oy > 0) {
            if (oy < ox) { var dy = oy / 2 * (a.cy <= b.cy ? -1 : 1); a.cy += dy; b.cy -= dy; }
            else { var dx = ox / 2 * (a.cx <= b.cx ? -1 : 1); a.cx += dx; b.cx -= dx; }
          }
        }
      }
      items.forEach(function (a) {
        a.cx = Math.max(a.w / 2, Math.min(W - a.w / 2, a.cx));
        a.cy = Math.max(a.h / 2, Math.min(H - 24 - a.h / 2, a.cy));
      });
    }
  }

  function update() {
    if (!items.length) return;
    var heroH = hero.offsetHeight || 1;
    var p = clamp01(window.scrollY / (heroH * 0.7));
    var reduced = reduceMQ.matches;
    var red = variant === 'red';
    var tx = target.x, ty = target.y;

    items.forEach(function (it, i) {
      var t = reduced ? 0 : clamp01((p - i * STAGGER) / RUN);
      var m = t * t * (3 - 2 * t);   // smoothstep: travel
      var e = t * t * t;             // cubic ease-in: shrink and colour
      var x = it.cx + (tx - it.cx) * m;
      var y = it.cy + (ty - it.cy) * m;
      var sc = it.scale + (0.06 - it.scale) * e;
      var o = it.op * (t < FADE_FROM ? 1 : 1 - (t - FADE_FROM) / (1 - FADE_FROM));
      if (reduced && p > 0) o = 0;

      it.el.style.transform = 'translate3d(' + (x - it.w / 2) + 'px,' + (y - it.h / 2) + 'px,0) scale(' + sc + ')';
      it.el.style.opacity = o;
      it.el.style.setProperty('--drift', Math.max(0, 1 - t * 8));
      var k = red ? e : 0;
      it.el.style.color = 'rgb(' +
        Math.round(INK[0] + (RED[0] - INK[0]) * k) + ',' +
        Math.round(INK[1] + (RED[1] - INK[1]) * k) + ',' +
        Math.round(INK[2] + (RED[2] - INK[2]) * k) + ')';
    });

    var end = (items.length - 1) * STAGGER + RUN;
    if (p >= end - 0.001 && !reduced) {
      if (!landed && mark.animate) {
        mark.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.045)' }, { transform: 'scale(1)' }],
          { duration: 700, easing: 'ease-out' }
        );
      }
      landed = true;
    } else {
      landed = false;
    }
  }

  function relayout() { layout(); update(); }

  function onScroll() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () { rafId = 0; update(); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', relayout);
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', relayout);
  if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', relayout);
  if (!mark.complete) mark.addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  relayout();
})();
