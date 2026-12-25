/* Marketplace: the feature clips, the purchase form and the form after it. */

/* Paste the Stripe payment link for the first half here to switch payments on. While it's empty, Purchase sends Joe the order and he calls. */
var STRIPE_LINK = '';
/* Massachusetts sales tax: until ready, a Massachusetts order gets an invoice with the tax on it instead of a charge on the spot. */
var TAX = { state: 'MA', rate: .0625, ready: false };

/* ---- video: plays while it's on screen, stops when you press it, and its frame never changes size ---- */
function player(box, button, src) {
  var v = box.querySelector('video'), whole = {}, seen = false, me = { video: v, stopped: matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData) };
  var PLAY = 'M7 4.5v15l13-7.5z', PAUSE = 'M6 4.5h4v15H6zM14 4.5h4v15h-4z';
  function face() { var on = !v.paused; button.querySelector('path').setAttribute('d', on ? PAUSE : PLAY); button.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
  me.load = function (s) { src = s; v.classList.remove('on'); v.src = whole[s] || s; };
  me.play = function () { if (!v.getAttribute('src')) me.load(src); var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  // Some hosts can't send part of a video, and iPhones won't play one without that. Fetch the whole clip instead.
  v.addEventListener('error', function () {
    var s = src; if (whole[s] || !v.getAttribute('src')) return;
    fetch(s).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { whole[s] = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); if (src === s) { me.load(s); if (!me.stopped && seen) me.play(); } }).catch(function () {});
  });
  v.addEventListener('playing', function () { v.classList.add('on'); face(); });
  v.addEventListener('pause', face);
  function toggle() { if (v.paused) { me.stopped = false; me.play(); } else { me.stopped = true; v.pause(); } }
  button.addEventListener('click', toggle); box.addEventListener('click', toggle);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen && !me.stopped) me.play(); else if (!seen) v.pause(); }, { threshold: .35 }).observe(box);
  return me;
}

/* ---- the feature clips and the sign-in film ---- */
(function () {
  var film = document.getElementById('film'); if (film) player(film, document.getElementById('fp'), 'img/mk/v/film.mp4');
  var pick = document.getElementById('pick'), reel = document.getElementById('reel'); if (!pick || !reel) return;
  var p = player(reel, document.getElementById('pp'), 'img/mk/v/houses.mp4'), tell = document.getElementById('tell'), btns = [].slice.call(pick.querySelectorAll('button')), now = 'houses';
  function show(b) {
    var id = b.dataset.v; if (id === now) { p.stopped = false; p.play(); return; }
    now = id; btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    var old = reel.querySelectorAll('img'), im = new Image(); im.alt = ''; im.style.opacity = 0; im.src = 'img/mk/v/' + id + '.webp';
    var put = function () { if (id !== now) return; reel.insertBefore(im, p.video); void im.offsetWidth; im.style.opacity = 1; setTimeout(function () { [].forEach.call(old, function (o) { o.remove(); }); }, 560); }; if (im.decode) im.decode().then(put, put); else put();
    [].forEach.call(tell.children, function (d) { d.classList.toggle('on', d.dataset.v === id); }); p.video.setAttribute('aria-label', 'Recording: ' + b.dataset.t);
    p.video.pause(); p.load('img/mk/v/' + id + '.mp4'); p.stopped = false; p.play();
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { show(b); }); });
})();

/* ---- the 14 days: type a name, pick colors, and watch it become theirs ---- */
(function () {
  var porch = document.getElementById('porch'); if (!porch) return;
  function id(x) { return document.getElementById(x); }
  var line = id('line'), five = [].slice.call(document.querySelectorAll('#five li')), dots = [].slice.call(line.querySelectorAll('.dot')), DAY = [1, 3, 6, 9, 14], REST = [3000, 4200, 5200, 6400, 7000];
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, pos = 0, step = -1, seen = false, mine = false, run = 0, held = false, late = [], today = new Date();
  function on(n, o) { return new Date(today.getFullYear(), today.getMonth(), today.getDate() + n - 1).toLocaleDateString('en-US', o || { weekday: 'short', month: 'short', day: 'numeric' }); }
  var DATE = ['Today', 'By ' + on(3), on(4, { month: 'short', day: 'numeric' }) + ' to ' + on(8, { month: 'short', day: 'numeric' }), on(9), on(14)];
  id('live').textContent = on(14, { weekday: 'long', month: 'long', day: 'numeric' });
  function show(k) {
    if (k === step) return; step = k; late.forEach(clearTimeout); late = [];
    var c = 'porch now' + (k + 1); for (var i = 0; i <= k; i++) c += ' s' + (i + 1); if (k > 3 || (k === 3 && calm)) c += ' r1 r2'; porch.className = c;
    five.forEach(function (li, i) { li.classList.toggle('on', i === k); }); dots.forEach(function (d, i) { d.classList.toggle('on', i <= k); }); id('dd').textContent = DATE[k];
    [].forEach.call(porch.querySelectorAll('.pin'), function (p) { p.classList.toggle('in', calm); });
    if (k === 3 && !calm) { // two rounds of changes, one after the other
      var p = porch.querySelectorAll('.pin'), at = function (ms, f) { late.push(setTimeout(f, ms)); };
      at(500, function () { p[0].classList.add('in'); }); at(1900, function () { porch.classList.add('r1'); }); at(2900, function () { p[0].classList.remove('in'); }); at(3300, function () { p[1].classList.add('in'); }); at(4700, function () { porch.classList.add('r2'); });
    }
    line.setAttribute('aria-valuenow', DAY[k]); line.setAttribute('aria-valuetext', five[k].innerText.replace(/\s+/g, ' ').trim());
  }
  function draw() { var a = Math.min(3, Math.floor(pos)), d = DAY[a] + (DAY[a + 1] - DAY[a]) * (pos - a); line.style.setProperty('--p', pos / 4); id('dn').textContent = 'Day ' + Math.round(d); show(Math.round(pos)); }
  function go(k, ms) { var me = ++run, from = pos, t0 = performance.now(); ms = calm ? 0 : ms || 700; return new Promise(function (ok) { (function f(t) { if (me !== run) return ok(false); var p = ms ? Math.min(1, (t - t0) / ms) : 1; pos = from + (k - from) * (p < .5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2); draw(); if (p < 1) requestAnimationFrame(f); else ok(true); })(t0); }); }
  function rest(ms) { return new Promise(function (ok) { var left = ms, last = performance.now(); (function tick() { if (mine) return ok(false); var n = performance.now(); if (seen && !document.hidden) left -= Math.min(60, n - last); last = n; if (left <= 0) ok(true); else setTimeout(tick, 40); })(); }); }
  async function play() { var k = 0; for (;;) { if (!await rest(REST[k])) return; k = (k + 1) % 5; if (mine || !await go(k, k ? 1300 : 900)) return; } }
  function take() { mine = true; }
  // drag it, tap it, or use the arrow keys
  function where(e) { var r = line.getBoundingClientRect(); return Math.max(0, Math.min(4, ((e.clientX - r.left) / r.width - .1) / .2)); }
  var down = null;
  line.addEventListener('pointerdown', function (e) { if (e.button) return; take(); held = true; down = e.clientX; try { line.setPointerCapture(e.pointerId); } catch (x) {} });
  line.addEventListener('pointermove', function (e) { if (!held || Math.abs(e.clientX - down) < 5) return; down = -999; run++; pos = where(e); draw(); });
  line.addEventListener('pointerup', function (e) { if (!held) return; held = false; go(Math.round(where(e)), 500); });
  line.addEventListener('pointercancel', function () { held = false; go(Math.round(pos), 300); });
  line.addEventListener('keydown', function (e) { var k = { ArrowRight: step + 1, ArrowUp: step + 1, ArrowLeft: step - 1, ArrowDown: step - 1, Home: 0, End: 4 }[e.key]; if (k == null) return; e.preventDefault(); take(); go(Math.max(0, Math.min(4, k))); });
  five.forEach(function (li, i) { li.firstChild.addEventListener('click', function () { take(); go(i); }); });
  // their name on the sign, in the address and on the site
  var name = id('co'), signs = porch.querySelectorAll('.pic text');
  function put() {
    var n = name.value.replace(/\s+/g, ' ').trim().slice(0, 26) || 'Your Company', web = n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, 22) || 'yourcompany';
    [].forEach.call(signs, function (t) { t.textContent = n; t.setAttribute('font-size', 70); }); var w = 0; try { w = signs[0].getComputedTextLength(); } catch (e) {} var s = Math.min(70, w ? 70 * 700 / w : 1080 / n.length);
    [].forEach.call(signs, function (t) { t.setAttribute('font-size', s.toFixed(1)); t.setAttribute('y', (50 + s * .35).toFixed(1)); });
    [].forEach.call(porch.querySelectorAll('.yn'), function (e) { e.textContent = n; }); [].forEach.call(porch.querySelectorAll('.adr'), function (e) { e.textContent = web + '.com'; }); porch.querySelector('.y1').textContent = n.charAt(0).toUpperCase();
    var one = porch.querySelector('.cd-n.one'), t = one.firstElementChild; t.style.fontSize = ''; if (t.offsetWidth > one.clientWidth) t.style.fontSize = Math.floor(one.clientWidth / t.offsetWidth * 98) / 100 + 'em'; // a long name shrinks to fit, so the card never changes size
    try { sessionStorage.setItem('hx-co', name.value); } catch (e) {}
  }
  name.addEventListener('input', function () { take(); put(); if (step < 2) go(2, 900); });
  name.addEventListener('keydown', function (e) { if (e.key === 'Enter') name.blur(); });
  try { name.value = sessionStorage.getItem('hx-co') || ''; } catch (e) {}
  put(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(put);
  var INK = { gold: ['#0c2a21', '#ffc673'], blue: ['#0d2140', '#8cc0ff'], brick: ['#3d140e', '#ff9a78'] }, sw = [].slice.call(document.querySelectorAll('.sw button'));
  sw.forEach(function (b) { b.addEventListener('click', function () { take(); sw.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); porch.style.setProperty('--deep', INK[b.dataset.c][0]); porch.style.setProperty('--ac', INK[b.dataset.c][1]); if (step < 1) go(2, 900); }); });
  draw(); if (calm) { go(2); return; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: .45 }).observe(porch); else seen = true;
  play();
})();

/* ---- "We'll build ..." changes every few seconds ---- */
(function () {
  var b = [].slice.call(document.querySelectorAll('#spin b')), i = 0; if (!b.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(function () { if (document.hidden) return; b[i].classList.remove('on'); i = (i + 1) % b.length; b[i].classList.add('on'); }, 3400);
})();

/* ---- both forms send to the same place as the quote form on the home page ---- */
var MK = {
  live: /(^|\.)hexara\.net$/.test(location.hostname),
  post: function (d) { return fetch('https://script.google.com/macros/s/AKfycby3kZE0D5HBame-M38abITuFzu_fLoEqwYOR_tJ56TzE-RdixMKmtMkoQMUZs0PARncEA/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw 0; }); },
  val: function (f, n) { return (f.elements[n] && f.elements[n].value || '').trim(); },
  // Marks what's missing and puts the cursor in the first one.
  check: function (f, note, text) {
    var bad = [].filter.call(f.elements, function (e) { var no = e.willValidate && !e.checkValidity(); e.classList.toggle('bad', no); return no; });
    note.classList.toggle('err', !!bad.length); note.textContent = bad.length ? text : ''; if (bad[0]) bad[0].focus(); return !bad.length;
  },
  say: function (note, text, err) { note.classList.toggle('err', !!err); note.textContent = text; }
};
[].forEach.call(document.querySelectorAll('.form'), function (f) { f.addEventListener('input', function (e) { if (e.target.classList.contains('bad') && e.target.checkValidity()) e.target.classList.remove('bad'); }); });

/* ---- purchase ---- */
(function () {
  var f = document.getElementById('order'); if (!f) return; var note = document.getElementById('o-note'), after = document.getElementById('o-after'), state = f.elements.state, b = f.querySelector('button[type=submit]'), HALF = 4750, PAYS = after.textContent;
  function money(n) { return '$' + n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); }
  function taxed() { return state.value === TAX.state; }
  function here() { return !!STRIPE_LINK && (!taxed() || TAX.ready); } // can they pay on the spot?
  var tax = Math.round(HALF * TAX.rate * 100) / 100;
  function due() { b.textContent = here() ? 'Pay ' + money(HALF + (taxed() ? tax : 0)) : 'Place my order'; after.textContent = here() ? PAYS : 'Nothing is charged on this page. ' + (taxed() ? 'Joe emails your invoice with the Massachusetts sales tax on it.' : 'Joe calls you to take the first half and get started.'); }
  state.addEventListener('change', due); due();
  function code() { var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', d = new Date(), o = 'PR-' + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-'; for (var i = 0; i < 4; i++) o += c.charAt(Math.floor(Math.random() * c.length)); return o; }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (f.elements._honey.value) return;
    if (!MK.check(f, note, f.elements.ok.checked ? 'Fill in the boxes marked in red.' : 'Fill in every box, then tick the last one.')) return;
    if (!MK.live) { MK.say(note, here() ? 'Preview only. On hexara.net, this is where Stripe takes the $4,750.' : 'Preview only. On hexara.net, this sends Joe the order.'); return; }
    var ref = code(), pay = here() && STRIPE_LINK, owes = money(HALF) + (taxed() ? ' + ' + money(tax) + ' MA sales tax' : ''); b.disabled = true; MK.say(note, pay ? 'Taking you to Stripe...' : 'Sending...');
    MK.post({ action: 'quote', contact: { name: MK.val(f, 'name'), business: MK.val(f, 'company'), industry: 'Property management', phone: MK.val(f, 'phone'), email: MK.val(f, 'email'), message: 'MARKETPLACE PURCHASE ' + ref + '. State: ' + state.value + '. Units: ' + MK.val(f, 'units') + '. First half: ' + owes + '. ' + (pay ? 'Went to Stripe to pay.' : 'Not paid yet.') },
      quote: { summary: 'Marketplace: Custom Rent Platform', range: '$9,500', start: '$9,500', deposit: owes, monthly: '$300/mo', lines: 'Custom Rent Platform, rent app and company website: $9,500 | Hosting and support: $300/mo', files: '' }, files: [] })
      .then(function () {
        if (pay) { location.href = STRIPE_LINK + (STRIPE_LINK.indexOf('?') > -1 ? '&' : '?') + 'client_reference_id=' + ref; return; }
        var d = document.createElement('div'); d.className = 'got'; d.tabIndex = -1; d.innerHTML = '<h2>We have your order.</h2><p>Your order number is ' + ref + '. Nothing has been charged yet. ' + (taxed() ? 'Joe will email your invoice with the sales tax on it.' : 'Joe will call you to take the first half and get started.') + '</p><p>Rather call now? <a href="tel:+17742663739">774-266-3739</a></p>'; f.replaceWith(d); d.focus({ preventScroll: true });
      }).catch(function () { b.disabled = false; MK.say(note, "That didn't send. Call or text us at 774-266-3739.", true); });
  });
})();

/* ---- after paying: logo, colors, photos and changes ---- */
(function () {
  var f = document.getElementById('start'); if (!f) return; var note = document.getElementById('s-note'), b = f.querySelector('button[type=submit]'), pickr = document.getElementById('s-files'), list = document.getElementById('s-list'), files = [];
  function draw() { list.innerHTML = ''; files.forEach(function (x, i) { var li = document.createElement('li'), s = document.createElement('span'), r = document.createElement('button'); s.textContent = x.name; r.type = 'button'; r.textContent = 'Remove'; r.setAttribute('aria-label', 'Remove ' + x.name); r.onclick = function () { files.splice(i, 1); draw(); }; li.appendChild(s); li.appendChild(r); list.appendChild(li); }); }
  pickr.addEventListener('change', function () {
    var m = ''; [].forEach.call(pickr.files, function (x) {
      if (files.some(function (y) { return y.name === x.name && y.size === x.size; })) return;
      if (files.length >= 5) { m = 'You can add up to 5 files. Email the rest to joe@gethexara.com.'; return; }
      if (files.reduce(function (a, y) { return a + y.size; }, x.size) > 10485760) { m = 'Those files are over 10MB together. Email the big ones to joe@gethexara.com.'; return; }
      files.push(x); });
    pickr.value = ''; MK.say(note, m, !!m); draw();
  });
  function read() { return Promise.all(files.map(function (x) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok({ name: x.name, type: x.type, data: String(r.result).split(',')[1] || '' }); }; r.onerror = no; r.readAsDataURL(x); }); })); }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (f.elements._honey.value) return; if (!MK.check(f, note, 'Add your company name and email, then send it again.')) return;
    if (!MK.live) { MK.say(note, 'Preview only. On hexara.net, this goes to joe@gethexara.com.'); return; }
    b.disabled = true; MK.say(note, files.length ? 'Sending your files...' : 'Sending...');
    read().then(function (fs) { return MK.post({ action: 'quote', contact: { name: MK.val(f, 'company'), business: MK.val(f, 'company'), industry: 'Property management', phone: '', email: MK.val(f, 'email'), message: 'MARKETPLACE DETAILS. Web address: ' + (MK.val(f, 'web') || 'none') + '. Colors: ' + (MK.val(f, 'colors') || 'none given') + '. Changes: ' + (MK.val(f, 'changes') || 'none yet') },
      quote: { summary: 'Marketplace: details for Custom Rent Platform', range: '', start: '', deposit: '', monthly: '', lines: '', files: files.map(function (x) { return x.name; }).join(', ') }, files: fs }); })
      .then(function () { var d = document.createElement('div'); d.className = 'got'; d.tabIndex = -1; d.innerHTML = '<h2>Got it.</h2><p>We have your details. We\'ll email you when there\'s something to look at.</p>'; f.replaceWith(d); d.focus({ preventScroll: true }); })
      .catch(function () { b.disabled = false; MK.say(note, "That didn't send. Email it to joe@gethexara.com or call 774-266-3739.", true); });
  });
})();
