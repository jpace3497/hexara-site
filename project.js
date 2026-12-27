/* A project page: the before and after line, the clips, and the little houses. The film itself runs from grow.js. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, saver = !!(navigator.connection && navigator.connection.saveData), IO = 'IntersectionObserver' in window;
  function each(l, f) { Array.prototype.forEach.call(l, f); }

  /* ---- before and after: drag anywhere on the picture, or use the arrow keys ---- */
  each(document.querySelectorAll('.ba'), function (ba) {
    var h = ba.querySelector('button'), x = 50, held = false, mine = false;
    function set(v) { x = Math.max(4, Math.min(96, v)); ba.style.setProperty('--x', x.toFixed(2) + '%'); h.setAttribute('aria-valuenow', Math.round(x)); }
    function at(e) { var r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    ba.addEventListener('pointerdown', function (e) { if (e.button) return; held = true; mine = true; ba.classList.remove('go'); if (e.pointerType === 'mouse') { at(e); e.preventDefault(); h.focus({ preventScroll: true }); } try { ba.setPointerCapture(e.pointerId); } catch (x) {} });
    ba.addEventListener('pointermove', function (e) { if (held) at(e); });
    ba.addEventListener('pointerup', function (e) { if (held) at(e); held = false; });
    ba.addEventListener('pointercancel', function () { held = false; });
    h.addEventListener('keydown', function (e) { var d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 }[e.key]; if (!d) return; e.preventDefault(); mine = true; ba.classList.remove('go'); set(x + d); });
    // the first time it comes into view, the old site gives way to the new one
    if (reduce || !IO) return set(50); set(96);
    var o = new IntersectionObserver(function (n) {
      if (!n[n.length - 1].isIntersecting) return; o.disconnect();
      [[700, 5], [3300, 50]].forEach(function (s) { setTimeout(function () { if (mine) return; ba.classList.add('go'); set(s[1]); }, s[0]); }); setTimeout(function () { ba.classList.remove('go'); }, 5000);
    }, { threshold: .55 }); o.observe(ba);
  });

  /* ---- what's on it, on a computer: pick one, or let them play through ---- */
  var on = document.getElementById('wt'); if (!on || !window.HXFilm) return;
  var btns = on.querySelectorAll('.wt-l button'), sc = on.querySelectorAll('.wt-v>div'), films = [].map.call(sc, function (d) { return window.HXFilm(d.querySelector('video')); }), now = 0, seen = false, wide = matchMedia('(min-width:701px)'), still = reduce || saver, T = 0;
  function show(n, tap) {
    if (tap) still = false; if (n !== now) { films[now].pause(); now = n; try { if (films[n].v.readyState) films[n].v.currentTime = 0; } catch (e) {} }
    each(btns, function (b, i) { b.setAttribute('aria-pressed', i === n); b.style.setProperty('--k', 0); }); each(sc, function (d, i) { d.classList.toggle('on1', i === n); }); run();
  }
  function run() { if (seen && wide.matches && !still) films[now].play(); else films[now].pause(); }
  each(btns, function (b, i) { b.addEventListener('click', function () { show(i, true); }); });
  films.forEach(function (f, i) {
    f.v.addEventListener('timeupdate', function () { if (i === now && f.v.duration) btns[i].style.setProperty('--k', (f.v.currentTime / f.v.duration).toFixed(3)); });
    f.v.addEventListener('ended', function () { if (i === now) show((now + 1) % films.length); });
  });
  if (IO) new IntersectionObserver(function (n) { seen = n[n.length - 1].isIntersecting; run(); }, { threshold: .4 }).observe(on.querySelector('.wt-v'));

  /* ---- and on a phone: the one you swipe to plays ---- */
  var row = on.querySelector('.wt-p'); if (!row || !IO || reduce || saver) return;
  each(row.querySelectorAll('figure'), function (fig) { var f = window.HXFilm(fig.querySelector('video')); new IntersectionObserver(function (n) { if (n[n.length - 1].intersectionRatio >= .6) f.play(); else f.pause(); }, { threshold: [0, .6] }).observe(fig.querySelector('.sc')); });
})();
