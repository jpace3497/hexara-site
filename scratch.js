/* Homepage: a website built from scratch. Blank page, layout, words, finished. Plays once when you reach it; tap a step to go to it. */
(function () {
  'use strict';
  var w = document.getElementById('bf-w'); if (!w) return;
  var B = [].slice.call(document.querySelectorAll('.bf-s button')), v = w.querySelector('video'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, t = 0, seen = false, at = 0;
  function film(on) { if (!v) return; if (on && !v.src) v.src = innerWidth <= 640 ? v.dataset.m : v.dataset.d; if (on && seen && !calm) { v.muted = true; var r = v.play(); if (r && r.catch) r.catch(function () {}); } else v.pause(); }
  function go(i) { var back = i < at; at = i; w.classList.remove('on1', 'on2', 'on3'); if (i) w.classList.add('on' + i); B.forEach(function (b, n) { b.setAttribute('aria-pressed', (n + 1 === i) + ''); b.parentNode.classList.toggle('was', n + 1 < i); }); if (i === 3) { if (v && v.src && !back) try { v.currentTime = 0; } catch (e) {} film(true); } else film(false); }
  function run() { clearTimeout(t); if (calm) { go(3); return; } (function n(i, d) { t = setTimeout(function () { go(i); if (i < 3) n(i + 1, 2700); }, d); })(1, 700); }
  B.forEach(function (b, i) { b.addEventListener('click', function () { clearTimeout(t); go(i + 1); }); });
  var began = false;
  new IntersectionObserver(function (e) { seen = e[e.length - 1].intersectionRatio >= .3; if (seen && !began) { began = true; if (v && !v.src) { v.src = innerWidth <= 640 ? v.dataset.m : v.dataset.d; } run(); } else if (at === 3) film(seen); }, { threshold: [0, .3] }).observe(w);
})();
