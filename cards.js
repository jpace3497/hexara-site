/* The phones in the Marketplace list. One plays at a time: the one nearest the middle of the screen, then the next one down. Pointing at one plays that one. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var ROOF = [['Slate gray', '$14,200'], ['Barn red', '$14,200'], ['Harbor blue', '$29,400'], ['Forest', '$29,400'], ['New cedar', '$24,600']], WEEK = [['Before', 'Old oak'], ['Week 1', 'Down to the studs'], ['Week 2', 'Pipes and wires'], ['Week 3', 'Walls and floor'], ['Week 4', 'Cabinets in'], ['Week 5', 'Dinner at home']];
  var PLAY = {
    roof: async function (p, W) { for (var i of [1, 2, 3, 4, 2]) { await W(1350); p.swap(i); p.say(ROOF[i][0], ROOF[i][1]); } await W(1500); await p.book(W); },
    hair: async function (p, W) { try { p.s.querySelector('video').currentTime = 0; } catch (e) {} await W(2000); p.say('Cut', '$70'); await W(2300); p.say('Color', '$140'); await W(1500); p.bits('.c-ti i', 1, 1); p.go.textContent = 'Book 2:30'; p.go.classList.add('rdy'); await W(1200); await p.book(W); },
    yard: async function (p, W) { await W(1000); p.on('s1'); p.say('Patio', '$14,800'); await W(1500); p.on('s2'); p.say('Patio, plants', '$22,000'); await W(1400); p.on('s3'); p.say('And a fire pit', '$27,600'); await W(1400); p.on('s4'); await W(1700); await p.book(W); },
    remodel: async function (p, W) { for (var i = 1; i < 6; i++) { await W(i === 1 ? 900 : 1350); p.swap(i); p.say(WEEK[i][0], WEEK[i][1]); p.bits('.c-wk i', i); } await W(1700); await p.book(W); },
    gym: async function (p, W) { var s = all('.sp', p.s); await W(500); s[0].classList.add('on'); await W(500); s[4].classList.add('on'); await W(500); s[2].classList.add('on'); await W(1000); s[5].classList.add('on'); p.say('6:00 AM', '2 spots left'); await W(1000); p.go.textContent = 'Take spot 4'; await W(600); p.press(); await W(200); s[3].classList.add('on'); p.say('6:00 AM', '1 spot left'); p.go.textContent = 'Spot 4 is yours'; await W(1500); p.on('go2'); },
    car: async function (p, W) { var i = all('.c-im img', p.s), b = p.s.querySelector('.c1 .c-bar'); await W(1100); i[1].classList.add('up'); b.style.setProperty('--v', .45); p.say('Soap on'); await W(1700); p.swap(2); p.s.querySelector('.c-ln').classList.add('run'); b.style.setProperty('--v', 1); p.say('Like new'); await W(500); i[1].classList.remove('up'); await W(1900); await p.book(W); },
    food: async function (p, W) { try { p.s.querySelector('video').currentTime = 0; } catch (e) {} await W(800); p.say('Pepperoni', '$16'); await W(650); p.press(); await W(300); p.go.textContent = 'Paid'; p.say('In the oven', '$16'); await W(3500); p.say('Hot and boxed', '$16'); await W(2200); p.on('go2'); await W(1500); },
    barber: async function (p, W) { await W(1300); p.bits('.c-ti i', 1, 1); p.go.textContent = 'Book 3:30'; p.go.classList.add('rdy'); await W(1300); await p.book(W); },
    rent: async function (p, W) { await W(1500); p.pay(true); await W(3600); }
  };
  var CARDS = [], cur = null, held = null, tmr = 0;
  all('.mp').forEach(function (hp) {
    var s = hp.querySelector('.hs'), k = hp.dataset.c, go = s.querySelector('.c-go'), t0 = go ? go.textContent : '', nm = s.querySelector('.c-n'), pr = s.querySelector('.c-p'), n0 = nm && nm.textContent, p0 = pr && pr.textContent, vid = s.querySelector('video'), run = 0, seen = false;
    s.setAttribute('inert', '');
    var p = { s: s, go: go,
      on: function (c) { s.classList.add(c); },
      say: function (a, b) { [[nm, a], [pr, b]].forEach(function (x) { if (x[1] === undefined || x[0].textContent === x[1]) return; x[0].textContent = x[1]; x[0].classList.remove('sw'); void x[0].offsetWidth; x[0].classList.add('sw'); }); },
      swap: function (i) { var l = all('.c-im img', s), c = s.querySelector('.c-im img.on'); if (l[i] === c) return; l.forEach(function (x) { x.classList.remove('in'); if (x !== c) x.classList.remove('on'); }); c.classList.remove('on'); c.style.visibility = 'visible'; l[i].classList.add('in', 'on'); clearTimeout(p.t); p.t = setTimeout(function () { l.forEach(function (x) { x.style.visibility = ''; x.classList.remove('in'); }); }, 1090); all('.c-dt i', s).forEach(function (d, j) { d.classList.toggle('on', j === i); }); },
      bits: function (q, i, one) { all(q, s).forEach(function (x, j) { x.classList.toggle('on', one ? j === i : j < i); }); },
      press: function () { go.classList.add('tap'); setTimeout(function () { go.classList.remove('tap'); }, 210); },
      book: async function (W) { p.press(); await W(320); p.on('go2'); },
      pay: function (v) { if (!v) { s.classList.remove('turn', 'paid', 'glide'); s.style.setProperty('--k', 0); return; } s.classList.add('glide'); s.style.setProperty('--k', 1); p.t1 = setTimeout(function () { s.classList.add('turn'); p.t2 = setTimeout(function () { s.classList.add('paid'); }, 420); }, 940); },
      reset: function () { clearTimeout(p.t1); clearTimeout(p.t2); if (k === 'rent') { p.pay(false); return; } clearTimeout(p.t); ['s1', 's2', 's3', 's4', 'go2'].forEach(function (c) { s.classList.remove(c); }); all('.sp,.c-wk i,.c-ti i', s).forEach(function (x) { x.classList.remove('on'); }); all('.c-im img', s).forEach(function (x, i) { x.style.visibility = ''; x.classList.remove('in', 'up'); x.classList.toggle('on', !i); }); all('.c-dt i', s).forEach(function (x, i) { x.classList.toggle('on', !i); }); var l = s.querySelector('.c-ln'); if (l) l.classList.remove('run'); all('.c-bar', s).forEach(function (b) { b.style.removeProperty('--v'); }); go.textContent = t0; go.classList.remove('rdy'); nm.textContent = n0; pr.textContent = p0; }
    };
    if (calm) return;
    function wait(ms, id) { return new Promise(function (ok, no) { var left = ms, last = performance.now(); (function f() { if (id !== run) return no('stop'); var t = performance.now(); if (!document.hidden) left -= Math.min(90, t - last); last = t; if (left <= 0) ok(); else setTimeout(f, Math.min(60, Math.max(8, left))); })(); }); }
    var me = { el: hp, vis: 0, fresh: true,
      play: async function (first) { var id = ++run, W = function (ms) { return wait(ms, id); }; hp.classList.add('live'); if (vid) { var r = vid.play(); if (r && r.catch) r.catch(function () {}); }
        try { await W(first); if (!me.fresh) { p.reset(); await W(k === 'rent' ? 500 : 800); } me.fresh = false; await PLAY[k](p, W); await W(held === me ? 2600 : 1700); if (held === me) me.play(0); else next(me); } catch (x) {} },
      rest: function () { run++; hp.classList.remove('live'); if (vid) vid.pause(); } };
    if (vid) vid.muted = true;
    CARDS.push(me);
    new IntersectionObserver(function (e) { me.vis = e[e.length - 1].intersectionRatio; clearTimeout(tmr); tmr = setTimeout(pick, 160); }, { threshold: [0, .3, .6, .9] }).observe(hp);
    var row = hp.closest('.li') || hp;
    if (matchMedia('(hover:hover)').matches) { row.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = me; if (cur !== me) turn(me, 0); } }); row.addEventListener('pointerleave', function () { if (held === me) held = null; }); }
  });
  function far(c) { var r = c.el.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - innerHeight / 2); }
  function shown() { return CARDS.filter(function (c) { return c.vis >= .6; }); }
  function turn(c, first) { if (cur && cur !== c) cur.rest(); cur = c; if (c) c.play(first); }
  function pick() { if (held) return; var l = shown(); if (!l.length) { if (cur && cur.vis < .3) turn(null); return; } var b = l.reduce(function (a, c) { return far(c) < far(a) ? c : a; }); if (!cur || cur.vis < .6 || (cur !== b && far(cur) - far(b) > innerHeight * .28)) turn(b, 350); }
  function next(c) { var l = shown(); if (!l.length) return; var i = l.indexOf(c); turn(l[(i + 1) % l.length], l.length > 1 ? 200 : 900); }
  addEventListener('scroll', function () { clearTimeout(tmr); tmr = setTimeout(pick, 160); }, { passive: true });
})();
