/* Homepage: the website we built from scratch. It scrolls by itself, stops at the good parts and shows them being used. Tap a line to go there */
(function () {
  var box = document.getElementById('ts'); if (!box) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, save = !!(navigator.connection && navigator.connection.saveData);
  var A = [].map.call(box.querySelectorAll('.ts-s'), function (s, i) { return { s: s, H: +s.dataset.h, k: i ? 'm' : 'd', at: 0, v: {} }; });
  var tabs = [].slice.call(document.querySelectorAll('.ts-t button')), x = box.querySelector('.ts-x');
  /* where each stop sits on the page: [computer, phone], then a slow pan or a film */
  var S = [{ d: [0], m: [0], hold: 3900 }, { d: [866, 4240], m: [752, 4700], hold: 1300, pan: 5600 }, { d: [5238], m: [6431], film: 'shark', hold: 7000 }, { d: [5980], m: [7092], film: 'say', hold: 4500 }, { d: [7126], m: [8383], film: 'book', hold: 6300, end: [9382, 11446] }];
  var now = -1, run = 0, seen = false, stop = reduce || save, T = [];
  function wait(ms) { return new Promise(function (ok) { T.push(setTimeout(ok, ms)); }); }
  function go(y, ms, ease) { A.forEach(function (a) { var t = y[a.k === 'd' ? 0 : 1], q = -t / a.H * 100; a.s.style.transition = ms ? 'transform ' + ms + 'ms ' + (ease || 'cubic-bezier(.62,.02,.2,1)') : 'none'; a.s.style.transform = 'translate3d(0,' + q.toFixed(4) + '%,0)'; a.at = t; }); }
  function films(n, on) { A.forEach(function (a) { var v = a.s.querySelector('[data-f="' + n + '"]'); if (!v) return; if (!a.v[n]) { a.v[n] = window.HXFilm ? window.HXFilm(v) : null; } var f = a.v[n]; if (!f) return; if (on) f.play(); else f.pause(); }); }
  function ready(n) { A.forEach(function (a) { var v = a.s.querySelector('[data-f="' + n + '"]'); if (v && !v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; } }); }
  function rewind(n) { A.forEach(function (a) { var v = a.s.querySelector('[data-f="' + n + '"]'); if (v && v.getAttribute('src')) { v.pause(); try { v.currentTime = 0; } catch (e) {} v.classList.remove('on'); } }); }
  function mark(i, ms) { tabs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); if (k === i) { b.style.setProperty('--d', ms + 'ms'); } }); }
  async function play(i, mine) {
    for (;;) {
      var s = S[i], from = now < 0 ? 0 : A[0].at, far = Math.abs(s.d[0] - from), ms = now < 0 ? 0 : Math.round(Math.min(1700, 700 + far * .22)), back = now === 4 && i === 0;
      if (back) ms = 1900; now = i;
      mark(i, ms * .5 + s.hold + (s.pan || 0) + (s.end ? 3600 : 0));
      ['shark', 'say', 'book'].forEach(function (n) { if (n !== s.film) films(n, false); });
      if (s.film) { rewind(s.film); ready(s.film); }
      go([s.d[0], s.m[0]], ms); if (i === 0) films('hero', true);
      var nx = S[(i + 1) % 5].film; if (nx) ready(nx);
      await wait(ms); if (mine !== run) return; if (i) films('hero', false);
      if (s.film) films(s.film, true);
      await wait(s.hold); if (mine !== run) return;
      if (s.pan) { go([s.d[1], s.m[1]], s.pan, 'cubic-bezier(.35,.05,.55,.95)'); await wait(s.pan); if (mine !== run) return; }
      if (s.end) { go(s.end, 1500); await wait(3600); if (mine !== run) return; }
      if (reduce) return; i = (i + 1) % 5;
    }
  }
  function kill() { run++; T.forEach(clearTimeout); T = []; }
  function start(i) { kill(); play(i, run); }
  function icon() { x.querySelector('path').setAttribute('d', stop ? 'M8 5v14l11-7z' : 'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z'); x.setAttribute('aria-label', stop ? 'Play the website' : 'Pause the website'); box.classList.toggle('still', stop); }
  function halt() { kill(); ['hero', 'shark', 'say', 'book'].forEach(function (n) { films(n, false); }); A.forEach(function (a) { var m = getComputedStyle(a.s).transform; a.s.style.transition = 'none'; if (m && m !== 'none') { var y = new DOMMatrix(m).m42; a.at = -y / a.s.offsetHeight * a.H; a.s.style.transform = 'translate3d(0,' + (-a.at / a.H * 100).toFixed(4) + '%,0)'; } }); }
  tabs.forEach(function (b, i) { b.addEventListener('click', function () { stop = false; icon(); start(i); }); });
  x.addEventListener('click', function () { stop = !stop; icon(); if (stop) halt(); else start(Math.max(0, now)); });
  icon(); if (reduce || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v === seen) return; seen = v; if (stop) return; if (seen) start(Math.max(0, now)); else halt(); }, { threshold: .18 }).observe(box.querySelector('.ts-w'));
})();
