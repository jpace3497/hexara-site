/* Homepage: Helping Hand, from an idea to a website and an app. The website scrolls by itself and the phone follows along. Tap a line to go there */
(function () {
  var box = document.getElementById('ts'); if (!box) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, save = !!(navigator.connection && navigator.connection.saveData);
  var strip = box.querySelector('.ts-s'), H = +strip.dataset.h, ph = box.querySelector('.hh-a'), scr = [].slice.call(ph.children), tabs = [].slice.call(document.querySelectorAll('.ts-t button')), x = box.querySelector('.ts-x');
  /* where the website stops for each line, and how long it stays */
  var S = [[0, 4700], [334, 4600], [1345, 4900], [3324, 4800], [3997, 5000]], now = -1, at = 0, run = 0, seen = false, stop = reduce || save, T = [];
  function wait(ms) { return new Promise(function (ok) { T.push(setTimeout(ok, ms)); }); }
  function go(y, ms) { strip.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.62,.02,.2,1)' : 'none'; strip.style.transform = 'translate3d(0,' + (-y / H * 100).toFixed(4) + '%,0)'; at = y; }
  function screen(i) { scr.forEach(function (e, k) { e.classList.toggle('on', k === i); e.classList.toggle('was', k < i); }); }
  function mark(i, ms) { tabs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); if (k === i) b.style.setProperty('--d', ms + 'ms'); }); }
  async function play(i, mine) {
    for (;;) {
      var ms = now < 0 || now === i ? 0 : Math.round(Math.min(1900, 800 + Math.abs(S[i][0] - at) * .3)); now = i; mark(i, ms * .5 + S[i][1]); go(S[i][0], ms); screen(i);
      await wait(ms * .5 + S[i][1] - 620); if (mine !== run) return;
      ph.classList.add('tap'); await wait(620); ph.classList.remove('tap'); if (mine !== run || reduce) return; i = (i + 1) % S.length;
    }
  }
  function kill() { run++; T.forEach(clearTimeout); T = []; ph.classList.remove('tap'); }
  function start(i) { kill(); play(i, run); }
  function icon() { x.querySelector('path').setAttribute('d', stop ? 'M8 5v14l11-7z' : 'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z'); x.setAttribute('aria-label', stop ? 'Play the website' : 'Pause the website'); box.classList.toggle('still', stop); }
  function halt() { kill(); var m = getComputedStyle(strip).transform; strip.style.transition = 'none'; if (m && m !== 'none') { at = -new DOMMatrix(m).m42 / strip.offsetHeight * H; strip.style.transform = 'translate3d(0,' + (-at / H * 100).toFixed(4) + '%,0)'; } }
  tabs.forEach(function (b, i) { b.addEventListener('click', function () { if (reduce) { now = i; mark(i, 0); go(S[i][0], 0); screen(i); return; } stop = false; icon(); start(i); }); });
  x.addEventListener('click', function () { stop = !stop; icon(); if (stop) halt(); else start(Math.max(0, now)); });
  icon(); if (stop) { screen(0); } if (reduce || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v === seen) return; seen = v; if (stop) return; if (seen) start(Math.max(0, now)); else halt(); }, { threshold: .18 }).observe(box.querySelector('.ts-w'));
})();
