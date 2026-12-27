/* The growth tools, the results and the pricing. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function watch(e, f, th) { if (!('IntersectionObserver' in window)) return f(true); new IntersectionObserver(function (n) { f(n[n.length - 1].isIntersecting); }, { threshold: th || .3 }).observe(e); }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }

  /* ---- pick a problem: the phone plays the text, the card shows what it does for the business ---- */
  each(document.querySelectorAll('[data-grow]'), function (g) {
    var D = JSON.parse(g.querySelector('script[type="application/json"]').textContent), btn = g.querySelectorAll('.gr-l button'), card = g.querySelectorAll('.oc'), thread = g.querySelector('.thread'), who = g.querySelector('.who'), n = btn.length;
    var run = 0, mine = false, on = false, begun = false, TYPE = 1150, HOLD = 4600;
    function gap(m) { return m[0].indexOf('out') === 0 ? 1550 : m[0] === 'sys' ? 1350 : 1650; }
    function len(t) { return t.reduce(function (a, m, i) { return a + (m[0].indexOf('out') === 0 ? TYPE : 0) + (i < t.length - 1 ? gap(m) : 0); }, 0) + HOLD; }
    function wait(ms, id, f) { setTimeout(function again() { if (id !== run) return; if (!on || document.hidden) return setTimeout(again, 350); f(); }, ms); }
    function down() { var d = thread.scrollHeight - thread.clientHeight; if (d > 0) thread.scrollTo({ top: d, behavior: reduce ? 'auto' : 'smooth' }); }
    function bubble(m) { return el('div', 'msg ' + m[0], m[1]); }
    function play(i) {
      var k = btn[i].dataset.k, d = D[k], id = ++run, c = null, j = 0;
      each(btn, function (b, x) { b.setAttribute('aria-pressed', x === i); });
      each(card, function (x) { var y = x.dataset.k === k; x.classList.toggle('on', y); x.classList.remove('done'); if (y) c = x; });
      g.style.setProperty('--d', len(d.t) + 'ms'); who.firstChild.textContent = d.who; thread.innerHTML = '';
      if (reduce) { d.t.forEach(function (m) { thread.appendChild(bubble(m)); }); c.classList.add('done'); return; }
      (function next() {
        if (j >= d.t.length) { wait(HOLD, id, function () { play(mine ? i : (i + 1) % n); }); return; }
        var m = d.t[j++];
        function put() { thread.appendChild(bubble(m)); down(); if (m[0] === 'win') c.classList.add('done'); if (j >= d.t.length) next(); else wait(gap(m), id, next); }
        if (m[0].indexOf('out') === 0) { var ty = el('div', 'typing'); ty.innerHTML = '<i></i><i></i><i></i>'; thread.appendChild(ty); down(); wait(TYPE, id, function () { ty.remove(); put(); }); }
        else put();
      })();
    }
    each(btn, function (b, i) { b.addEventListener('click', function () { mine = true; on = true; g.classList.add('mine'); play(i); }); });
    watch(g.querySelector('.dev'), function (v) { on = v; if (v && !begun) { begun = true; play(0); } }, .25);
    var dev = g.querySelector('.dev');
    if (fine && !reduce) {
      dev.addEventListener('pointermove', function (e) { var r = dev.getBoundingClientRect(); dev.classList.add('hot'); dev.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 5).toFixed(2) + 'deg'); dev.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 3.5).toFixed(2) + 'deg'); });
      dev.addEventListener('pointerleave', function () { dev.classList.remove('hot'); dev.style.removeProperty('--ry'); dev.style.removeProperty('--rx'); });
    }
  });

  /* ---- results: the bars grow and the numbers count up once ---- */
  each(document.querySelectorAll('.res-n,.pj-n'), function (r) {
    if (reduce || !('IntersectionObserver' in window)) return;
    r.classList.add('js-res'); var nums = r.querySelectorAll('[data-n]'), ran = false;
    function show(e, v) { e.textContent = (e.dataset.f || '') + Math.round(v).toLocaleString('en-US'); }
    watch(r, function (v) {
      if (!v || ran) return; ran = true; r.classList.add('go');
      each(nums, function (e) { var to = +e.dataset.n, s = performance.now(), ms = to > 100 ? 1700 : 1300; (function f(t) { var p = Math.min(1, Math.max(0, (t - s) / ms)), q = 1 - Math.pow(1 - p, 3); show(e, to * q); if (p < 1) requestAnimationFrame(f); })(s); });
    }, .35);
  });

  /* ---- a client's website, filmed: it plays while it's on screen, and the round button stops it ---- */
  function film(v) {
    var saved = false, want = false;
    function go() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    v.addEventListener('playing', function () { v.classList.add('on'); });
    // Some hosts can't send part of a video, and iPhones won't play one without that. Fetch the whole film instead.
    v.addEventListener('error', function () {
      if (saved || !v.getAttribute('src')) return; saved = true;
      fetch(v.dataset.src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { v.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); if (want) go(); }).catch(function () {});
    });
    return { v: v, play: function () { want = true; if (!v.getAttribute('src')) v.src = v.dataset.src; go(); }, pause: function () { want = false; v.pause(); } };
  }
  window.HXFilm = film;
  each(document.querySelectorAll('[data-tour]'), function (box) {
    var fs = [].map.call(box.querySelectorAll('video'), film), b = box.querySelector('.res-p'), seen = false, stop = reduce || !!(navigator.connection && navigator.connection.saveData);
    function run() { var on = seen && !stop; fs.forEach(function (f) { if (on) f.play(); else f.pause(); }); b.querySelector('path').setAttribute('d', stop ? 'M8 5v14l11-7z' : 'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z'); b.setAttribute('aria-label', stop ? 'Play the video' : 'Pause the video'); }
    if (fs[1]) fs[1].v.addEventListener('playing', function () { var a = fs[0].v, c = fs[1].v; if (!a.paused && Math.abs(a.currentTime - c.currentTime) > .35) try { c.currentTime = a.currentTime; } catch (e) {} });
    b.addEventListener('click', function () { stop = !stop; seen = true; run(); });
    if ('IntersectionObserver' in window) watch(box, function (v) { seen = v; run(); }, .3); else { stop = true; run(); }
  });

  /* ---- header alerts on the trade, town and service pages: each new one slides in and lifts the rest ---- */
  each(document.querySelectorAll('[data-feed]'), function (f) {
    var tr = f.firstElementChild, src = [].slice.call(tr.children), live = [], n = 0, seen = true; if (!src.length) return; tr.innerHTML = ''; tr.classList.add('live');
    function push(pop) {
      var e = src[n % src.length].cloneNode(true); if (n++ % 2) e.classList.add('r'); if (pop) e.classList.add('new'); tr.appendChild(e); live.unshift(e);
      if (pop) { void e.offsetWidth; e.classList.remove('new'); }
      live.forEach(function (x, k) { x.style.setProperty('--k', k); }); while (live.length > 5) live.pop().remove();
    }
    for (var k = 0; k < 4; k++) push(false); if (reduce) return;
    watch(f, function (v) { seen = v; }, .1); setInterval(function () { if (seen && !document.hidden) push(true); }, 2700);
  });

  /* ---- pricing: pick what you want fixed, see what lands on your phone, and the price adds up ---- */
  var pay = document.getElementById('pay'); if (!pay) return;
  var $ = function (id) { return document.getElementById(id); }, cfg = $('cfg'), list = $('lk'), empty = $('lk-e'), bar = $('pay-s'), box = document.querySelector('.chose');
  var P = {
    textback: { n: 'Missed-call text back', m: 149, t: ['Missed call saved', 'Roof leak, 9 AM tomorrow'] },
    reviews: { n: 'Google review requests', m: 99, t: ['New Google review', '5 stars. “Great work.”'] },
    booking: { n: 'Online booking and reminders', m: 99, t: ['Dana confirmed', 'Tomorrow at 10:30 AM'] },
    followup: { n: 'Quote follow-ups', m: 129, t: ['Quote accepted', 'Patio install, $8,400'] },
    seo: { n: 'Local SEO growth', m: 249, t: ['New call from Google', 'Searched “roofer near me”'] },
    basic: { n: 'Basic website', b: 1500, m: 99, t: ['New website lead', 'Kitchen remodel'] },
    premium: { n: 'Premium website', b: 4500, m: 199, t: ['New website lead', 'Kitchen remodel'] },
    tool: { n: 'Tool or customer portal', b: 7500, m: 300, t: ['Quote approved', 'In your customer portal'] },
    custom: { n: 'Custom app (iOS or Android)', b: 15000, m: 500, from: true, t: ['New booking in your app', 'Saturday at 11 AM'] }
  };
  function top(n) { return Math.round(n * 1.5 / 50) * 50; } // builds are quoted as a range until the call
  function range(n, f) { return f ? 'from ' + money(n) : money(n) + '–' + money(top(n)); }
  var OFF = 20, year = false; // the 12-month plan: 20% off every monthly price, rounded down to a whole dollar, and the year is paid once
  function mo(n) { return year ? Math.floor(n * (100 - OFF) / 100) : n; }
  function bill(n) { return year ? n * 12 : n; } // what's billed each time: a month, or the whole year
  function per() { return year ? '/yr' : '/mo'; }
  function line(i) { var p = money(bill(mo(i.m))) + per(); return i.b ? (i.from ? 'from ' : '') + money(i.b) + ', then ' + p : p; }
  var shown = 0, order = [];
  function count(to) {
    var a = $('pm'), b = $('ps-m'), from = shown; shown = to; if (reduce || from === to) { a.textContent = money(to); b.textContent = money(to) + per(); return; }
    var s = performance.now(); (function f(t) { if (shown !== to) return; var p = Math.min(1, Math.max(0, (t - s) / 420)), v = money(from + (to - from) * (1 - Math.pow(1 - p, 3))); a.textContent = v; b.textContent = v + per(); if (p < 1) requestAnimationFrame(f); })(s);
  }
  function lay() { order.forEach(function (o, i) { o.e.style.setProperty('--i', i); }); empty.classList.toggle('off', order.length > 0); }
  function alertFor(k, on) {
    var at = order.findIndex(function (o) { return o.k === k; });
    if (on && at < 0) {
      var li = el('li', reduce ? '' : 'new'), i = el('i'), d = el('div'), src = cfg.querySelector('[value="' + k + '"]').closest('label').querySelector('svg'); i.appendChild((src || $('ico-site')).cloneNode(true)); i.firstChild.removeAttribute('id');
      d.appendChild(el('b', '', P[k].t[0])); d.appendChild(el('span', '', P[k].t[1])); li.appendChild(i); li.appendChild(d); li.appendChild(el('time', '', 'now')); list.appendChild(li); order.unshift({ k: k, e: li }); lay();
      if (!reduce) { void li.offsetWidth; li.classList.remove('new'); }
    } else if (!on && at > -1) { var o = order.splice(at, 1)[0]; o.e.classList.add('out'); setTimeout(function () { o.e.remove(); }, reduce ? 0 : 420); lay(); }
  }
  function row(ul, a, b) { var li = el('li'); li.appendChild(el('span', '', a)); if (b) li.appendChild(el('span', '', b)); ul.appendChild(li); }
  function update() {
    var items = [], keep = false; pay.classList.toggle('yr', year);
    each(pay.querySelectorAll('[data-m]'), function (e) { e.textContent = money(mo(+e.dataset.m)); });
    each(cfg.querySelectorAll('input'), function (c) { var k = c.value; if (k === 'keep') { keep = c.checked; return; } alertFor(k, c.checked); if (c.checked) items.push(P[k]); });
    items.sort(function (a, b) { return (b.b || 0) - (a.b || 0); });
    var build = 0, month = 0, full = 0, less = 0, from = false; items.forEach(function (i) { build += i.b || 0; month += mo(i.m); full += i.m; less += Math.floor(i.m * (100 - OFF) / 100); if (i.from) from = true; }); var save = (full - less) * 12, plus = from ? '+' : '';
    var any = items.length > 0, bt = build ? range(build, from) : any ? '$0' : '—', dt = build ? (from ? 'from ' + money(build / 2) : money(build / 2) + '–' + money(top(build) / 2)) : any ? '$0' : '—', mt = (from ? 'from ' : '') + money(bill(month)), biggest = bill(full);
    $('ps').textContent = money(biggest); pay.classList.toggle('k', biggest >= 1000); pay.classList.toggle('kk', biggest >= 10000); $('pt-l').innerHTML = year ? '12 months,<br>paid once' : 'Every month'; $('pk-l').textContent = year ? '12 months, paid once' : 'Every month'; $('sw12').setAttribute('aria-checked', year);
    $('sw-t').textContent = !any ? 'Paid once for the year' : (year ? money(month) + '/mo' : items.indexOf(P.seo) > -1 ? 'Best for SEO' : 'Paid once') + ', saves ' + money(save) + plus;
    count(bill(month)); $('pb').textContent = bt; $('pd').textContent = dt;
    $('ps-t').textContent = !any ? 'Pick what you want fixed' : build ? '+ ' + bt + ' to build' : year ? 'Paid once, 20% off' : items.length === 1 ? items[0].n : 'for ' + items.length + ' tools';
    var ul = $('pick-lines'); ul.innerHTML = ''; if (!any) row(ul, 'Nothing picked yet'); items.forEach(function (i) { row(ul, i.n, line(i)); }); if (any && keep) row(ul, 'Your current website', 'Stays'); if (any && year) row(ul, '12-month plan, renews yearly', '20% off');
    $('pk-month').textContent = any ? mt : '—'; $('pk-build').textContent = bt; box.classList.toggle('empty', !any); $('pk-change').textContent = any ? 'Change' : 'Pick what to fix';
    window.HXQ = { picked: any, summary: any ? items.map(function (i) { return i.n; }).join(' + ') + (keep ? ' (keeps current website)' : '') + (year ? ' (12-month plan, 20% off)' : '') : "Didn't pick anything yet", range: !any ? '' : build ? bt + ' build, ' + mt + per() : mt + per() + ', no build', start: build ? (from ? 'from ' : '') + money(build) : '—', deposit: build ? dt : '—', monthly: any ? (year ? mt + ' for 12 months, paid once, 20% off (' + money(month) + '/mo, regular ' + money(full) + '/mo). Renews each year.' : mt + '/mo, month to month') : '—', lines: any ? items.map(function (i) { return i.n + ': ' + line(i); }).join(' | ') + (keep ? ' | Keeps their current website' : '') + (year ? ' | Plan: 12 months paid once, 20% off, renews each year until they cancel' : ' | Plan: month to month') : '—' };
  }
  /* pressing a chosen website option again clears it */
  each(cfg.querySelectorAll('input[name=site]'), function (r) { var was = false; r.closest('label').addEventListener('pointerdown', function () { was = r.checked; }); r.addEventListener('click', function () { if (was) { r.checked = false; was = false; update(); } }); });
  /* coming from another page with something already picked: hexara.net/#pick=textback,reviews */
  function pre() {
    var m = /^#pick=([a-z,]+)$/.exec(location.hash); if (!m) return false;
    m[1].split(',').forEach(function (k) { if (k === 'year') year = true; var c = cfg.querySelector('input[value="' + k + '"]'); if (!c) return; c.checked = true; if (c.closest('details')) c.closest('details').open = true; });
    var go = function () { document.getElementById('price').scrollIntoView({ behavior: 'instant', block: 'start' }); }; go(); addEventListener('load', go); return true;
  }
  addEventListener('hashchange', function () { if (pre()) update(); }); pre();
  cfg.addEventListener('change', update); cfg.addEventListener('submit', function (e) { e.preventDefault(); }); update();
  /* 12 months or month to month: one switch, right under the total */
  $('sw12').addEventListener('click', function () { year = !year; update(); });
  /* on a phone the alerts follow you while you pick, then step aside for the total */
  var lk = pay.querySelector('.lk'), total = pay.querySelector('.pt'), small = matchMedia('(max-width:700px)'), due = false;
  function aside() { due = false; lk.classList.toggle('off', small.matches && total.getBoundingClientRect().top < 330); }
  addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(aside); } }, { passive: true });
  /* the small total at the bottom of a phone steps aside while the full one is on screen */
  if (bar && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { var r = e[e.length - 1].intersectionRatio; if (r >= .35) bar.classList.add('off'); else if (r <= .04) bar.classList.remove('off'); }, { threshold: [0, .04, .35, 1] }).observe(pay.querySelector('.pt'));
})();
