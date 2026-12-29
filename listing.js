/* A website's own page on the Marketplace. The demo itself is in look-<name>.js, the prices are in plans.js. */
(function () {
  'use strict';
  var D = document, main = D.querySelector('main[data-k]'); if (!main) return;
  var K = main.dataset.k, PLAN = main.dataset.plan, U = HXU, calm = U.calm.matches, HX = window.HXD, S = HX && HX.S[K];
  var all = function (q, r) { return [].slice.call((r || D).querySelectorAll(q)); }, $ = function (i) { return D.getElementById(i); };
  var name = '', live = []; /* every demo that's running, so a typed name reaches all of them */
  D.documentElement.classList.add('js');

  /* ---- the price, with whatever they added ---- */
  var ORDER = ['book', 'google', 'front'], asked = (new URLSearchParams(location.search).get('add') || '').split(','), adds = ORDER.filter(function (a) { return asked.indexOf(a) > -1 && D.querySelector('.ad input[value=' + a + ']'); });
  function yr() { return D.body.classList.contains('pl-yr'); }
  function link() { var p = U.as(PLAN, adds), y = yr(); return 'start.html?plan=' + p[0] + (PLAN === 'basic' || p[0] !== PLAN ? '&site=' + K : '') + (p[1].length ? '&add=' + p[1].join(',') : '') + (y ? '&pay=year' : ''); }
  function price() {
    var y = yr(), t = U.sum(PLAN, adds, y), g = adds.indexOf('google') > -1, f = adds.indexOf('front') > -1;
    all('[data-sum]').forEach(function (e) { U.roll(e, t); });
    all('[data-due]').forEach(function (e) { e.textContent = U.usd(y ? t * 12 : t) + (y ? ', for 12 months' : ''); });
    all('[data-buy]').forEach(function (a) { a.href = link(); });
    all('[data-plus]').forEach(function (e) { e.textContent = '+' + U.usd(HXA[e.dataset.plus][y ? 'y' : 'm']); });
    all('[data-save-both]').forEach(function (e) { var s = U.usd(-HXA.both[y ? 'y' : 'm']); e.textContent = g && f ? 'You save ' + s + ' a month with both.' : 'Add both and save ' + s + ' a month.'; });
    all('.ad input').forEach(function (i) { i.checked = adds.indexOf(i.value) > -1; });
    all('.sw').forEach(function (b) { b.setAttribute('aria-checked', (adds.indexOf(b.dataset.a) > -1) + ''); });
    all('.jr-l li[data-a]').forEach(function (l) { l.classList.toggle('off', adds.indexOf(l.dataset.a) < 0); });
    all('[data-list]').forEach(function (e) { e.textContent = adds.length ? 'Website with ' + adds.map(function (a) { return HXA[a].n; }).join(' and ') : 'Just the website'; });
    phone();
  }
  function flip(a, on) { adds = ORDER.filter(function (x) { return x === a ? on : adds.indexOf(x) > -1; }); price(); }
  all('.ad input').forEach(function (i) { i.addEventListener('change', function () { flip(i.value, i.checked); }); });
  all('.sw').forEach(function (b) { b.addEventListener('click', function () { flip(b.dataset.a, adds.indexOf(b.dataset.a) < 0); }); });
  all('.pl-sw button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(price, 0); }); });

  /* ---- the owner's phone: what lands on it as they read down the list ---- */
  var steps = all('.jr-l li'), cards = all('.ow-c'), now = -1;
  function phone() {
    if (!cards.length) return; var at = 0;
    for (var i = steps.length - 1; i >= 0; i--) cards.forEach(function (c) { /* a missed call shows up either way: with the text back, or just missed */
      if (+c.dataset.s !== i) return; var off = steps[i].classList.contains('off'), on = i <= now && off === c.classList.contains('no'); c.classList.toggle('in', on);
      if (on) { c.style.setProperty('--at', at); if (at > 3) c.setAttribute('data-far', ''); else c.removeAttribute('data-far'); at++; }
    });
    var t = steps[Math.max(0, now)]; $('ow-t').textContent = t.dataset.t; $('ow-d').textContent = t.dataset.d;
  }
  if (cards.length && 'IntersectionObserver' in window) {
    var pick = function () { var m = innerHeight * .62, n = 0; steps.forEach(function (l, i) { if (l.getBoundingClientRect().top < m) n = i; }); if (n !== now) { now = n; phone(); } };
    var watch = false; new IntersectionObserver(function (e) { watch = e[0].isIntersecting; if (watch) pick(); }).observe($('jobs')); addEventListener('scroll', function () { if (watch) requestAnimationFrame(pick); }, { passive: true });
  }

  /* ---- the demos ---- */
  function site(n) { return (n || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '') || ''; }
  function url(p) { return (name ? site(name) + '.com' : S.url) + (p ? '/' + p : ''); }
  function made(t) { live.push(t); if (name) t.brand(name); return t; }
  function gone(t) { live = live.filter(function (x) { return x !== t; }); t.end(); }
  if (S) { hero(); tour(); zoom(); }
  function hero() {
    var box = $('scene'), dw = $('ex-d'), pw = $('ex-m'), bar = $('t-url'), note = $('note'), tabs = all('.pgs button'), on = [], seen = false, seq = 0, nt, was;
    function small() { return !dw.offsetParent; }
    function mark(n) { tabs.forEach(function (b, i) { b.setAttribute('aria-pressed', (i === n) + ''); }); bar.textContent = url(tabs[n] && tabs[n].dataset.u); }
    function toast(d, a, b) { clearTimeout(nt); note.classList.remove('up'); $('n-ini').textContent = (name || d.name).charAt(0).toUpperCase(); $('n-app').textContent = name || d.name; $('n-title').textContent = a; $('n-sub').textContent = b; void note.offsetWidth; note.classList.add('up'); nt = setTimeout(function () { note.classList.remove('up'); }, 5200); }
    function build() {
      var id = ++seq, old = on, sm = small(), T = []; was = sm;
      function next() { if (id === seq) T.forEach(function (t) { t.go(0); t.play(); }); }
      function add(host, ph, lead) { var t = made(HX.mount(host, K, ph, lead ? next : function () {})); if (lead) { t.onnote = toast; t.onsec = mark; } t.onhand = function () { T.forEach(function (o) { if (o !== t) o.stop(); }); }; t.see(seen); T.push(t); }
      if (!sm) add(dw, false, true); add(pw, true, sm); on = T;
      Promise.all(T.map(function (t) { return t.ready; })).then(function () {
        if (id !== seq) return; T.forEach(function (t) { void t.el.offsetWidth; t.el.classList.add('live'); t.play(); });
        setTimeout(function () { old.forEach(gone); all('.ex-pre', box).forEach(function (x) { x.remove(); }); }, 900);
      });
    }
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { note.classList.remove('up'); mark(i); on.forEach(function (t) { t.one(i); }); }); });
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; on.forEach(function (t) { t.see(seen); }); }, { threshold: .12 }).observe(box);
    var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (small() !== was) build(); }, 260); });
    build(); window.HXL = { on: function () { return on; }, live: function () { return live; } };
  }
  /* enlarge: the same website, as big as the screen allows, with their name on it */
  function zoom() {
    var dl = $('zm'), v = $('z-v'), bar = $('z-url'), tabs = all('.zm-g button'), Z = null, from = null; if (!dl || !dl.showModal) { all('[data-zoom],.nm .btn').forEach(function (b) { b.hidden = true; }); return; }
    function mark(i) { tabs.forEach(function (b, n) { b.setAttribute('aria-pressed', (n === i) + ''); }); bar.textContent = url(tabs[i].dataset.u); }
    function rest(on) { HXL.live().forEach(function (t) { if (t !== Z) t.see(on); }); }
    function open(i, b) {
      if (Z) return; from = b; D.body.style.setProperty('--sb', innerWidth - D.documentElement.clientWidth + 'px'); D.documentElement.classList.add('zmd'); dl.showModal(); rest(false); dl.scrollTop = 0;
      var t = Z = made(HX.mount(v, K, matchMedia('(max-width:760px)').matches, function () {}, true)); t.onsec = mark; t.go(i, true); mark(i); t.see(true);
      t.ready.then(function () { if (Z !== t) return; void t.el.offsetWidth; t.el.classList.add('live'); t.one(i, true); });
    }
    function done() { D.documentElement.classList.remove('zmd'); if (Z) { gone(Z); Z = null; } v.textContent = ''; rest(true); if (from) from.focus({ preventScroll: true }); dispatchEvent(new Event('scroll')); }
    function at() { var n = 0; all('.pgs button').forEach(function (b, i) { if (b.getAttribute('aria-pressed') === 'true') n = i; }); return n; }
    all('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { var h = b.classList.contains('tz') ? all('.tr-t li').indexOf(D.querySelector('.tr-t li.here')) : at(); open(Math.max(0, h), b); }); });
    window.HXZ = open; dl.addEventListener('close', done); $('zx').addEventListener('click', function () { dl.close(); });
    dl.addEventListener('click', function (e) { if (e.target === dl || e.target.classList.contains('zm-i')) dl.close(); });
    ['wheel', 'touchmove'].forEach(function (n) { dl.addEventListener(n, function (e) { if (dl.scrollHeight <= dl.clientHeight + 1 && e.cancelable) e.preventDefault(); }, { passive: false }); });
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { if (Z) { mark(i); Z.one(i); } }); });
  }
  /* look inside: on a computer one window turns its pages as they scroll, on a phone each page has its own */
  function tour() {
    var li = all('.tr-t li'), host = $('tr-v'), bar = $('tr-url'), T = null, at = -1, seen = false, tm;
    function wide() { return host.offsetParent !== null; }
    function set(i) {
      if (i === at) return; at = i; li.forEach(function (l, n) { l.classList.toggle('here', n === i); }); if (i < 0) return;
      if (wide()) { bar.textContent = url(li[i].dataset.u); if (T && T.big) T.one(i); return; }
      clearTimeout(tm); var o = T; T = null; if (o) { o.el.classList.remove('live'); setTimeout(function () { gone(o); }, 500); }
      tm = setTimeout(function () { /* they stopped here: bring this page to life */
        var h = li[i].querySelector('.ph-v'), t = made(HX.mount(h, K, true, function () {}, true)); T = t; t.go(i, true); t.see(true); t.ready.then(function () { if (T !== t) return; void t.el.offsetWidth; t.el.classList.add('live'); t.one(i, true); });
      }, 260);
    }
    function pick() {
      if (wide()) { var m = innerHeight / 2, n = 0; li.forEach(function (l, i) { if (l.getBoundingClientRect().top < m) n = i; }); return set(n); }
      var best = -1, d = innerHeight * .62; li.forEach(function (l, i) { var r = l.querySelector('.ph').getBoundingClientRect(), c = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2); if (c < d) { d = c; best = i; } }); if (best > -1) set(best);
    }
    function start() { if (T || !wide()) return; T = made(HX.mount(host, K, false, function () {}, true)); T.big = true; var t = T; t.go(Math.max(0, at), true); t.see(seen); t.ready.then(function () { if (T !== t) return; void t.el.offsetWidth; t.el.classList.add('live'); t.one(Math.max(0, at), true); }); }
    var sec = $('inside');
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (T) T.see(seen); if (seen) { start(); pick(); } }, { rootMargin: '120px 0px' }).observe(sec);
    addEventListener('scroll', function () { if (seen) requestAnimationFrame(pick); }, { passive: true });
    var was = wide(), rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (wide() !== was) { was = wide(); if (T) { gone(T); T = null; } at = -1; if (seen) { start(); pick(); } } }, 300); });
  }

  /* ---- their own name on it ---- */
  var nm = $('nm'), n2 = $('nm2'), forr = clean(new URLSearchParams(location.search).get('for') || '');
  function clean(v) { return v.replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28); }
  function call(v) { name = v.replace(/\s+/g, ' ').trim(); live.forEach(function (t) { t.brand(name); }); all('[data-ini]').forEach(function (e) { e.textContent = (name || (S ? S.name : e.dataset.ini)).charAt(0).toUpperCase(); }); if (S) { var n = all('.pgs [aria-pressed=true]')[0]; $('t-url').textContent = url(n && n.dataset.u); var o = all('.tr-t li.here')[0]; $('tr-url').textContent = url(o && o.dataset.u); var z = all('.zm-g [aria-pressed=true]')[0]; $('z-url').textContent = url(z && z.dataset.u); } try { sessionStorage.setItem('hx-name', name); } catch (e) {} }
  if (nm) { nm.addEventListener('input', function () { call(nm.value); if (n2) n2.value = nm.value; }); if (n2) { n2.addEventListener('input', function () { nm.value = n2.value; call(n2.value); }); n2.addEventListener('keydown', function (e) { if (e.key === 'Enter') n2.blur(); }); }
    nm.form.addEventListener('submit', function (e) { e.preventDefault(); nm.blur(); if (window.HXZ) HXZ(0, nm.form.querySelector('.btn')); }); try { var was = forr || sessionStorage.getItem('hx-name'); if (was) { nm.value = was; if (n2) n2.value = was; call(was); } } catch (e) {} }

  /* somebody sent them this page with their name on it */
  if (forr) { var h1 = main.querySelector('h1'); h1.textContent = 'Here\u2019s your website, ' + forr.replace(/\.$/, '') + '.'; h1.style.textWrap = 'balance'; D.title = forr + ' | ' + D.title; }

  /* ---- the share window: type a name, see the picture that goes with it, send it ---- */
  (function () {
    var dl = $('sh'), b = $('shr'); if (!dl || !dl.showModal || !b) { if (b) b.hidden = true; return; }
    var inp = $('sh-n'), img = $('sh-p'), t = $('sh-t'), uu = $('sh-u'), go = $('sh-go'), cp = $('sh-cp'), em = $('sh-em'), KEY = dl.dataset.k, SLUG = dl.dataset.s, Q = JSON.parse(dl.dataset.og), plain = img.getAttribute('src'), kind = t.textContent, base = null, ft = null, file = null, seq = 0, tm, ct, HOST = 'gethexara.pages.dev', up = false, asked = false, pre;
    var touch = matchMedia('(pointer:coarse)').matches && !!navigator.share; if (touch) em.hidden = true; else go.hidden = true;
    // the link server draws the same picture with their name on it. if it doesn't answer, the picture goes along as a photo instead
    function ask() { if (asked || !window.fetch) return; asked = true; fetch('https://' + HOST + '/ok', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (x) { if (x === 'hexara links') { up = true; draw(); } }).catch(function () {}); }
    function seg(n) { return encodeURIComponent(n.replace(/~/g, '').replace(/-/g, '~').replace(/ /g, '-')).replace(/[!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); }).replace(/\.$/, '%2E'); }
    function link() { var n = clean(inp.value); if (n && up) return 'https://' + HOST + '/' + SLUG + '/' + seg(n); return 'https://hexara.net/' + SLUG + '/' + (n ? '?for=' + encodeURIComponent(n).replace(/%20/g, '+').replace(/'/g, '%27') : ''); }
    function words() { var n = clean(inp.value); return n ? 'Take a look at this website for ' + n + '.' : 'Take a look at this ' + kind.toLowerCase() + '.'; }
    function load() {
      if (!base) base = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = 'img/og/' + KEY + '-base.jpg'; });
      if (!ft) { var f = new FontFace('OG ' + KEY, 'url(fonts/og-' + KEY + '.woff2)'); ft = f.load().then(function (x) { D.fonts.add(x); }); }
      return Promise.all([base, ft]).then(function (a) { return a[0]; });
    }
    function draw() {
      var n = clean(inp.value), id = ++seq; t.textContent = n || kind; uu.textContent = n && up ? HOST + '/' + SLUG + '/' + n.replace(/-/g, '~').replace(/ /g, '-') : 'hexara.net/' + SLUG + (n ? '?for=' + n.replace(/ /g, '+') : ''); t.nextElementSibling.textContent = n && up ? HOST : 'hexara.net'; em.href = 'mailto:?subject=' + encodeURIComponent(n ? 'A website for ' + n : kind) + '&body=' + encodeURIComponent(words() + '\n\n' + link()); cp.textContent = 'Copy the link'; cp.classList.remove('ok');
      clearTimeout(pre); if (!n) { img.src = plain; file = null; return; }
      if (up) pre = setTimeout(function () { new Image().src = 'https://' + HOST + '/i/' + SLUG + '/' + seg(n) + '.jpg'; }, 500); // so it's ready before they send it
      load().then(function (im) {
        if (id !== seq) return; var c = D.createElement('canvas'), x = c.getContext('2d'), z = Q.size; c.width = 1200; c.height = 630; x.drawImage(im, 0, 0, 1200, 630); x.fillStyle = Q.color; x.textBaseline = 'alphabetic'; x.textAlign = Q.align;
        function set() { x.font = '400 ' + z + 'px "OG ' + KEY + '"'; if ('letterSpacing' in x) x.letterSpacing = Q.ls * z + 'px'; return x.measureText(n).width; } while (set() > Q.max && z > 24) z--;
        x.fillText(n, Q.x, Q.y + (Q.size - z) * Q.mid);
        c.toBlob(function (bl) { if (id !== seq || !bl) return; var o = img.dataset.o; img.dataset.o = img.src = URL.createObjectURL(bl); if (o) URL.revokeObjectURL(o); try { file = new File([bl], n.replace(/[^A-Za-z0-9 ]/g, '') + ' website.jpg', { type: 'image/jpeg' }); } catch (e) { file = null; } }, 'image/jpeg', .9);
      }).catch(function () { img.src = plain; });
    }
    function type() { clearTimeout(tm); tm = setTimeout(draw, 140); }
    function lab() { var n = nm ? clean(nm.value) : ''; b.querySelector('span').textContent = n ? 'Share it as ' + n : 'Share this website'; }
    b.addEventListener('click', function () { inp.value = nm ? clean(nm.value) : ''; D.body.style.setProperty('--sb', innerWidth - D.documentElement.clientWidth + 'px'); D.documentElement.classList.add('zmd'); dl.showModal(); dl.scrollTop = 0; draw(); ask(); if (!inp.value && !touch) inp.focus(); });
    inp.addEventListener('input', function () { if (nm) { nm.value = inp.value; if (n2) n2.value = inp.value; call(inp.value); lab(); } type(); }); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    if (nm) nm.addEventListener('input', lab); if (n2) n2.addEventListener('input', lab); lab();
    $('sh-x').addEventListener('click', function () { dl.close(); }); dl.addEventListener('click', function (e) { if (e.target === dl) dl.close(); }); dl.addEventListener('close', function () { D.documentElement.classList.remove('zmd'); b.focus({ preventScroll: true }); });
    go.addEventListener('click', function () { var d = { text: words(), url: link() }; if (!up && file && navigator.canShare && navigator.canShare({ files: [file] })) d = { text: words() + ' ' + link(), files: [file] }; navigator.share(d).catch(function (e) { if (e && e.name !== 'AbortError') copy(); }); });
    function copy() { var u = link(), ok = function () { cp.textContent = 'Copied'; cp.classList.add('ok'); clearTimeout(ct); ct = setTimeout(function () { cp.textContent = 'Copy the link'; cp.classList.remove('ok'); }, 2400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, old); else old();
      function old() { var a = D.createElement('textarea'); a.value = u; a.style.cssText = 'position:fixed;opacity:0'; dl.appendChild(a); a.select(); try { D.execCommand('copy'); ok(); } catch (e) {} a.remove(); } }
    cp.addEventListener('click', copy);
  })();

  /* ---- the bar with the price, once the box is out of sight ---- */
  var bar = $('bar'), buy = $('buy'), foot = D.querySelector('.ft') || D.querySelector('footer'), end = $('buy2');
  if ('IntersectionObserver' in window) {
    var above = false, low = false, mid = false, io = new IntersectionObserver(function (a) { a.forEach(function (x) { if (x.target === buy) above = !x.isIntersecting && x.boundingClientRect.top < 0; else if (x.target === foot) low = x.isIntersecting; else mid = x.isIntersecting; }); var s = above && !low && !mid; bar.classList.toggle('show', s); bar.setAttribute('aria-hidden', (!s) + ''); bar.querySelector('a').tabIndex = s ? 0 : -1; }, { rootMargin: '-70px 0px 0px 0px' });
    [buy, foot, end].forEach(function (e) { if (e) io.observe(e); });
  }
  price();
})();
