/* The phones on the Marketplace shelf. Each one plays its part while it's at the front, and anyone can take over. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  /* waits that only count while the thing is on screen, and stop for good when someone takes over */
  function Clock(box) {
    var run = 0, seen = false, c = {
      on: function () { return seen && !document.hidden; }, start: function () { return ++run; }, stop: function () { run++; },
      wait: function (ms, id) { var w = new Promise(function (ok, no) { var left = ms, last = performance.now(); (function tick() { if (id !== run) return no('stop'); var n = performance.now(); if (c.on()) left -= Math.min(80, n - last); last = n; if (left <= 0) ok(); else setTimeout(tick, Math.min(50, Math.max(8, left))); })(); }); w.catch(function () {}); return w; }
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (c.seen) c.seen(seen); }, { threshold: .2 }).observe(box); else seen = true;
    return c;
  }
  /* the rent: slide it across and the key goes in the lock */
  function Rent(hp) {
    var s = hp.querySelector('.hs'), b = s.querySelector('.h-sl'), k = 0, held = null, r = { el: s, paid: false, busy: false };
    function put(v, glide) { k = v; s.classList.toggle('glide', !!glide); s.style.setProperty('--k', v.toFixed(4)); }
    function done() { if (r.paid) return; r.paid = true; s.classList.add('turn'); setTimeout(function () { s.classList.add('paid'); r.busy = false; if (r.onpaid) r.onpaid(); }, calm ? 0 : 420); }
    r.reset = function () { r.paid = r.busy = false; s.classList.remove('turn', 'paid'); put(0); };
    r.pay = function () { if (r.busy || r.paid) return; r.busy = true; put(1, true); setTimeout(done, calm ? 0 : 940); };
    r.set = function (who, amt, due, late) { s.querySelector('.h-wh span').textContent = who; s.querySelector('.h-am').textContent = amt; s.querySelector('.h-d1').textContent = due; s.classList.toggle('late', !!late); };
    r.end = function () { put(1); r.paid = true; s.classList.add('turn', 'paid'); };
    b.addEventListener('pointerdown', function (e) { if (e.button || r.busy || r.paid) return; held = { x: e.clientX, far: 0, w: b.getBoundingClientRect().width * .694 }; if (r.onhand) r.onhand(); put(k); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
    b.addEventListener('pointermove', function (e) { if (!held) return; var d = e.clientX - held.x; held.far = Math.max(held.far, Math.abs(d)); put(Math.max(0, Math.min(1, d / held.w))); });
    function drop() { if (!held) return; var h = held; held = null; if (h.far < 6) return; b._no = Date.now(); if (k > .7) { r.busy = true; var left = 1 - k; put(1, true); setTimeout(done, calm ? 0 : 200 + left * 700); } else put(0, true); }
    b.addEventListener('pointerup', drop); b.addEventListener('pointercancel', function () { if (held) { held = null; put(0, true); } });
    b.addEventListener('click', function () { if (b._no && Date.now() - b._no < 350) return; if (r.onhand) r.onhand(); if (r.paid) { if (r.again) r.again(); return; } r.pay(); });
    return r;
  }
  /* what each phone does while it's at the front: W waits, L lights up what comes with it */
  var PLAY = {
    rent: async function (p, W, L) { await W(1500); p.rent.pay(); await W(1500); L('pay'); await W(1500); L('own'); await W(2700); },
    food: async function (p, W, L) { await W(1500); p.tap(); await W(180); p.at(1); await W(1700); p.tap(); await W(180); p.at(2); L('pay'); await W(1500); L('own'); await W(2300); },
    hair: async function (p, W, L) { await W(1400); p.at(1); await W(1500); p.tap(); await W(180); p.at(2); L('book'); await W(1200); p.s.classList.add('sent'); L('rem'); await W(3300); },
    gym: async function (p, W, L) { await W(1500); p.tap(); await W(180); p.at(1); await W(700); p.at(2); L('book'); await W(1200); L('own'); await W(2600); },
    car: async function (p, W, L) { await W(1300); p.at(1); await W(1500); p.at(2); L('rem'); await W(1500); L('rev'); for (var i = 0; i < 5; i++) { p.stars[i].classList.add('on'); await W(170); } await W(2300); }
  };
  function Phone(hp) {
    var s = hp.querySelector('.hs'), k = hp.dataset.p, go = s.querySelector('.h-go'), p = { k: k, hp: hp, s: s, stars: all('.h-rv svg', s) };
    if (k === 'rent') p.rent = Rent(hp);
    p.at = function (n) { s.dataset.s = n; };
    p.tap = function () { if (!go) return; go.classList.add('tap'); setTimeout(function () { go.classList.remove('tap'); }, 190); };
    p.reset = function () { p.at(0); s.classList.remove('sent'); p.stars.forEach(function (x) { x.classList.remove('on'); }); if (p.rent) p.rent.reset(); };
    p.end = function () { p.at(2); s.classList.add('sent'); p.stars.forEach(function (x) { x.classList.add('on'); }); if (p.rent) p.rent.end(); };
    if (go) go.addEventListener('click', function () { if (p.onhand) p.onhand(); });
    p.live = function (v) { s.toggleAttribute('inert', !v); };
    return p;
  }
  /* the screens, with their pictures and fonts, wait until someone gets close */
  all('[data-wait]').forEach(function (x) { function go() { x.removeAttribute('data-wait'); } if (!('IntersectionObserver' in window)) return go(); var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); go(); } }, { rootMargin: '1200px 0px' }); o.observe(x); });
  /* ---- the shelf on the homepage ---- */
  all('[data-shelf]').forEach(function (box) {
    var sh = box.querySelector('.shelf'), P = all('.hp', sh).map(Phone), N = P.length, cur = 0, ck = Clock(sh), idle, mine = false, cards = all('.cn', box), feats = {};
    all('[data-f]', box).forEach(function (x) { feats[x.dataset.f] = x; });
    function lit(f) { var x = feats[f]; if (x) x.classList.add('on'); } function dark() { for (var f in feats) feats[f].classList.remove('on'); }
    function spot(i) { var d = ((i - cur) % N + N) % N; return d > N / 2 ? d - N : d; }
    function place(first) {
      P.forEach(function (p, i) {
        var to = spot(i), was = +p.hp.dataset.at; p.live(to === 0); clearTimeout(p.t);
        if (first || Math.abs(to - was) <= 2) { p.hp.dataset.at = to; return; }
        p.hp.dataset.at = was < 0 ? -3 : 3; p.t = setTimeout(function () { p.hp.classList.add('now0'); p.hp.dataset.at = to < 0 ? -3 : 3; void p.hp.offsetWidth; p.hp.classList.remove('now0'); p.hp.dataset.at = to; }, 460); /* off one end, back on the other */
      });
      cards.forEach(function (c) { var on = c.dataset.c === P[cur].k; c.classList.toggle('now', on); c.toggleAttribute('inert', !on); });
    }
    function show(i, hand) { var old = P[cur]; ck.stop(); cur = (i + N) % N; mine = !!hand; dark(); place(); setTimeout(function () { if (P[cur] !== old) old.reset(); }, 700); play(hand); }
    async function play(hand) {
      var id = ck.start(), p = P[cur], W = function (ms) { return ck.wait(ms, id); };
      if (calm) { P.forEach(function (x) { x.end(); }); return; }
      try { p.reset(); await W(900); await PLAY[p.k](p, W, lit); if (mine) await W(9000); show(cur + 1); } catch (x) {}
    }
    P.forEach(function (p, i) { var b = p.hp.querySelector('.pk'); if (b) b.addEventListener('click', function () { show(i, true); }); p.onhand = function () { ck.stop(); hold(p); }; if (p.rent) { p.rent.onhand = function () { ck.stop(); clearTimeout(idle); idle = setTimeout(function () { show(cur + 1); }, 14000); }; p.rent.onpaid = function () { lit('pay'); setTimeout(function () { if (P[cur] === p) lit('own'); }, 900); }; p.rent.again = function () { p.rent.reset(); }; } });
    /* a tap on a button in the front phone plays that phone from there */
    async function hold(p) { clearTimeout(idle); var id = ck.start(), W = function (ms) { return ck.wait(ms, id); }, n = +(p.s.dataset.s || 0); if (n >= 2) { p.reset(); n = 0; dark(); return idle = setTimeout(function () { show(cur + 1); }, 14000); }
      p.tap(); p.at(n + 1); try { if (p.k === 'gym') { lit('book'); await W(600); p.at(2); } if (p.k === 'food' && n === 1) { lit('pay'); await W(900); lit('own'); } if (p.k === 'hair' && n === 1) { lit('book'); await W(1100); p.s.classList.add('sent'); lit('rem'); } } catch (x) { return; } idle = setTimeout(function () { show(cur + 1); }, 12000); }
    /* a sideways swipe moves the shelf */
    var sx = null, sy; sh.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = e.target.closest('.h-sl') ? null : t.clientX; sy = t.clientY; }, { passive: true });
    sh.addEventListener('touchend', function (e) { if (sx === null) return; var t = e.changedTouches[0], d = t.clientX - sx; if (Math.abs(d) > 44 && Math.abs(d) > Math.abs(t.clientY - sy) * 1.6) { clearTimeout(idle); show(cur + (d < 0 ? 1 : -1), true); } sx = null; }, { passive: true });
    place(true); var begun = false; ck.seen = function (v) { if (v && !begun) { begun = true; play(); } }; if (!('IntersectionObserver' in window)) play();
    box.HX = { show: function (i) { clearTimeout(idle); show(i, true); }, P: P, stop: function () { ck.stop(); clearTimeout(idle); }, lit: lit };
  });
  /* ---- the rent site's listing on the Marketplace page: three tenants pay, and your screen keeps count ---- */
  all('[data-lot]').forEach(function (box) {
    var WHO = [['Denise', 1850, 'unit 1'], ['Maria', 2000, 'unit 2'], ['Kevin', 1950, 'unit 3']], ALL = 5800, p = Phone(box.querySelector('.hp')), r = p.rent, ck = Clock(box), sum = box.querySelector('.o-sum'), bar = box.querySelector('.o-bar em'), rows = all('.o-l li', box), n = 0, shown = 0, idle;
    function money(v) { return '$' + Math.round(v).toLocaleString('en-US'); }
    function count(to) { var from = shown, t0 = performance.now(); shown = to; bar.style.transform = 'scaleX(' + to / ALL + ')'; if (calm) { sum.textContent = money(to); return; } (function f(t) { if (shown !== to) return; var q = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - q, 3); sum.textContent = money(from + (to - from) * e); if (q < 1) requestAnimationFrame(f); })(t0); }
    function row(i, m, t) { rows[i].className = m; rows[i].lastElementChild.textContent = t; }
    function face(i, late) { r.set(WHO[i][0] + ', ' + WHO[i][2], money(WHO[i][1]), late ? 'January rent, 3 days late' : 'January rent, due today', late); }
    function next() { if (n >= 3) { n = 0; count(0); [0, 1, 2].forEach(function (i) { row(i, '', 'Due'); }); } r.reset(); face(n, n === 2 && rows[2].className === 'late'); }
    r.onpaid = function () { var i = n; n++; row(i, 'paid', 'Paid'); count(WHO.slice(0, n).reduce(function (a, w) { return a + w[1]; }, 0)); };
    async function auto() { var id = ck.start(), W = function (ms) { return ck.wait(ms, id); }; try { for (;;) { if (r.paid) { next(); await W(1000); } if (n === 2 && !rows[2].className) { await W(700); row(2, 'late', '3 days late'); face(2, true); await W(2000); row(2, 'mail', 'Reminder sent'); await W(1500); } await W(900); r.pay(); await W(3300); if (n === 3) await W(1700); } } catch (x) {} }
    r.onhand = function () { ck.stop(); clearTimeout(idle); idle = setTimeout(auto, 9000); }; r.again = function () { next(); };
    if (calm) { row(0, 'paid', 'Paid'); row(1, 'paid', 'Paid'); row(2, 'late', '3 days late'); n = 2; count(3850); face(2, true); return; }
    var begun = false; ck.seen = function (v) { if (v && !begun) { begun = true; auto(); } }; if (!('IntersectionObserver' in window)) auto(); box.HX = { stop: function () { ck.stop(); clearTimeout(idle); }, r: r };
  });
  /* ---- the big phone on a listing's own page: it plays by itself until someone taps it ---- */
  all('[data-one]').forEach(function (box) {
    var p = Phone(box.querySelector('.hp')), ck = Clock(box), idle; if (calm) { p.end(); return; }
    async function auto() { var id = ck.start(), W = function (ms) { return ck.wait(ms, id); }; try { for (;;) { p.reset(); await W(700); await PLAY[p.k](p, W, function () {}); await W(900); } } catch (x) {} }
    p.onhand = async function () { clearTimeout(idle); var id = ck.start(), W = function (ms) { return ck.wait(ms, id); }, n = +(p.s.dataset.s || 0); if (n >= 2) { p.reset(); idle = setTimeout(auto, 9000); return; } p.tap(); p.at(n + 1); try { if (p.k === 'gym') { await W(600); p.at(2); } if (p.k === 'hair' && n === 1) { await W(1100); p.s.classList.add('sent'); } } catch (x) { return; } idle = setTimeout(auto, 9000); };
    var begun = false; ck.seen = function (v) { if (v && !begun) { begun = true; auto(); } }; if (!('IntersectionObserver' in window)) auto();
  });
  /* ---- the listings on the Marketplace page: one phone at a time plays its part ---- */
  all('[data-next]').forEach(function (box) {
    var P = all('.hp[data-p]', box).map(Phone), ck = Clock(box), i = 0; P.forEach(function (p) { p.live(false); if (calm) p.end(); else p.reset(); }); if (calm) return;
    var begun = false; ck.seen = async function (v) { if (!v || begun) return; begun = true; var id = ck.start(), W = function (ms) { return ck.wait(ms, id); }; try { for (;;) { var p = P[i % P.length]; await PLAY[p.k](p, W, function () {}); i++; (function (o) { setTimeout(o.reset, 2600); })(p); await W(500); } } catch (x) {} };
  });
})();
