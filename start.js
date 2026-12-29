/* The checkout. Loads after plans.js, which holds the prices. */
(function () {
  'use strict';
  /* Stripe payment links: [paid monthly, paid for the year]. Every order is paid on Stripe. */
  var PAY = { basic: ['https://buy.stripe.com/9B69AT57085I2Kx5cK0Fi07', 'https://buy.stripe.com/4gM8wPbvo1Hkbh3eNk0Fi08'], growth: ['https://buy.stripe.com/bJe7sLeHAdq2gBn7kS0Fi09', 'https://buy.stripe.com/6oUcN5ark4Tw70NbB80Fi0a'], autopilot: ['https://buy.stripe.com/dRm3cv7f81Hkcl70Wu0Fi0b', 'https://buy.stripe.com/aFadR942W71E3OBcFc0Fi0c'], front: ['https://buy.stripe.com/3cI28r2YS99MdpbeNk0Fi0d', 'https://buy.stripe.com/fZu4gz2YSclY98V8oW0Fi0e'], site: ['https://buy.stripe.com/8x2fZhbvo0Dg3OB34C0Fi0f', 'https://buy.stripe.com/eVq4gz7f8clY3OBcFc0Fi0g'], rent: ['https://buy.stripe.com/28EdR9dDw4Tw3OBcFc0Fi0h', 'https://buy.stripe.com/6oUdR92YSgCecl748G0Fi0i'] };
  /* the same, for a website plus what they added */
  var PLUS = { basic: { front: ['https://buy.stripe.com/9B6fZharkfya3OBgVs0Fi0j', 'https://buy.stripe.com/5kQ14n2YS4Twbh35cK0Fi0k'] }, site: { google: ['https://buy.stripe.com/9B64gz42Weu6gBneNk0Fi0l', 'https://buy.stripe.com/3cIeVd7f82LoetfbB80Fi0m'], front: ['https://buy.stripe.com/4gM14n9ng5XA98V6gO0Fi0n', 'https://buy.stripe.com/00wdR91UO4Tw84R8oW0Fi0o'], both: ['https://buy.stripe.com/9B63cv2YS4Twbh3cFc0Fi0p', 'https://buy.stripe.com/6oU28rczsadQ3OB34C0Fi0q'] }, rent: { google: ['https://buy.stripe.com/fZu4gz0QKeu6cl70Wu0Fi0r', 'https://buy.stripe.com/6oUdR90QKdq2etf9t00Fi0s'], front: ['https://buy.stripe.com/fZubJ1fLE5XAetffRo0Fi0t', 'https://buy.stripe.com/28E4gzgPIdq2dpbbB80Fi0u'], both: ['https://buy.stripe.com/28E7sL7f871E4SFbB80Fi0v', 'https://buy.stripe.com/dRmbJ15703Ps84RbB80Fi0w'] } };
  /* Massachusetts sales tax on the rent platform. Until ready, a Massachusetts order gets an invoice with the tax on it. */
  var TAX = { ready: false, rate: .0625 };
  var LIVE = /(^|\.)hexara\.net$/.test(location.hostname);
  var $ = function (i) { return document.getElementById(i); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); }, usd = HXU.usd;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var put = function (q, t) { all(q).forEach(function (e) { e.textContent = t; }); };
  if (!LIVE) document.body.classList.add('demo');

  /* ---- what we ask. x marks something that can cost extra, b is booking, which comes with Autopilot ---- */
  var SITE = [
    { k: 'goals', t: 'What do you want from your website?', s: 'Pick all that fit', many: 1, need: 1, o: ['More calls', 'More quote requests', 'Online bookings', 'To be found on Google', 'To show off our work', 'To look more professional', 'To hire people', 'Online orders'] },
    { k: 'needs', t: 'What does it need?', s: 'Skip any you\'re not sure about', many: 1, o: ['Photo gallery', 'Before and after photos', 'Google reviews', 'Quote request form', 'b:Online booking', 'Price list or menu', 'Map of towns you serve', 'Videos', 'Job applications', 'x:Second language', 'x:Payments or deposits', 'x:Online store', 'x:Customer login', 'x:Price calculator'], hint: 'A plus means it can cost extra. We call you with a price before we build it.' }
  ];
  function made(needs, goals) { return [{ k: 'goals', t: 'What do you want from it?', s: 'Pick all that fit', many: 1, need: 1, o: goals }, { k: 'needs', t: 'What does it need?', s: 'Skip any you\'re not sure about', many: 1, o: needs }]; }
  var ASK = {
    front: [
      { k: 'goals', t: 'What do you want handled first?', s: 'Pick all that fit', many: 1, need: 1, o: ['Missed calls', 'Online booking', 'Reminders', 'Quotes that go quiet', 'More Google reviews'] },
      { k: 'answers', t: 'Who answers your phone now?', need: 1, o: ['Me', 'Someone in the office', 'Whoever is free', 'Mostly voicemail'] },
      { k: 'calendar', t: 'Where do you keep your schedule?', need: 1, o: ['Google Calendar', 'My phone\'s calendar', 'Jobber', 'Housecall Pro', 'Square', 'Paper', 'Something else'] }
    ],
    rent: [
      { k: 'units', t: 'How many units do you have?', need: 1, o: ['1 to 5', '6 to 14', '15 to 49', '50 or more'] },
      { k: 'paynow', t: 'How do tenants pay you now?', s: 'Pick all that fit', many: 1, need: 1, o: ['Zelle or Venmo', 'Checks', 'Cash', 'Another website'] },
      { k: 'goals', t: 'What do you want it to fix?', s: 'Pick all that fit', many: 1, need: 1, o: ['Late rent', 'Lost repair requests', 'Too many texts', 'No company website', 'Too much paperwork'] }
    ],
    food: made(['Menu with photos', 'Pickup orders', 'Delivery orders', 'Tips', 'Catering requests', 'Table booking', 'Coupons', 'Gift cards'], ['Online orders', 'Fewer order app fees', 'To be found on Google', 'To show off the food', 'Repeat customers', 'Busier slow nights']),
    roof: made(['Price tool', 'Visit booking', 'Storm message', 'Photos of our jobs', 'Google reviews', 'Map of towns you serve', 'Financing info', 'Job applications'], ['More calls', 'More quote requests', 'Better jobs', 'To be found on Google', 'To show off our work', 'To hire people']),
    yard: made(['Yard designer', 'Visit booking', 'Weekly mowing sign-up', 'Snow plowing page', 'Before and after photos', 'Google reviews', 'Map of towns you serve', 'Job applications'], ['More calls', 'Bigger jobs', 'Weekly customers', 'To be found on Google', 'Work in the slow months', 'To hire people']),
    remodel: made(['Week-by-week build', 'Color picker', 'Visit booking', 'Before and after photos', 'Google reviews', 'Map of towns you serve', 'Financing info', 'Job applications'], ['More calls', 'Bigger jobs', 'Better jobs', 'To be found on Google', 'To show off our work', 'To hire people']),
    barber: made(['Meet the barbers', 'Price list', 'Book button', 'Hours and directions', 'Photos of the cuts', 'Google reviews', 'Gift cards', 'Sell products'], ['Fuller chairs', 'Fewer calls to answer', 'New customers', 'To be found on Google', 'To show off our cuts', 'To hire barbers']),
    hair: made(['Pick a stylist', 'Text reminders', 'Deposits', 'Price list', 'Before and after photos', 'Google reviews', 'Gift cards', 'Sell products'], ['Online bookings', 'Fewer no-shows', 'Fuller chairs', 'To be found on Google', 'To show off our work', 'To hire people']),
    gym: made(['Class schedule', 'Class sign-up', 'Monthly payments', 'Free trial sign-up', 'Trainer pages', 'Waivers', 'Check-in', 'Sell products'], ['New members', 'Fuller classes', 'Easier payments', 'To be found on Google', 'To show off the gym', 'To hire people']),
    car: made(['Packages and prices', 'Pickup texts', 'Deposits', 'Review requests', 'Before and after photos', 'Memberships', 'Map of towns you serve', 'Gift cards'], ['Online bookings', 'Bigger packages sold', 'More reviews', 'To be found on Google', 'To show off our work', 'Repeat customers'])
  };
  var LOOKS = [['clean', 'Clean and simple'], ['bold', 'Bold and modern'], ['dark', 'Dark and premium'], ['warm', 'Warm and homey'], ['classic', 'Classic and trusted'], ['pick', 'You decide']];
  /* a: buttons, d: dark, t: tint, l: on black */
  var COLORS = [['logo', 'Match my logo', 'conic-gradient(#E4572E,#F3A712,#76B041,#2E86AB,#7B4B94,#E4572E)'], ['blue', 'Blue', '#1F5FD6', '#1F5FD6', '#0F2A5C', '#E6EFFD', '#8DB8FF'], ['green', 'Green', '#1E7A46', '#1E7A46', '#0F3B25', '#E4F3E8', '#7FD9A5'], ['red', 'Red', '#C8322B', '#C8322B', '#4A1512', '#FBEAE7', '#FF9086'], ['orange', 'Orange or gold', '#E08A1E', '#D97A12', '#4A2C0A', '#FDF0DD', '#FFBE66'], ['bw', 'Black and white', 'linear-gradient(135deg,#111416 50%,#fff 50%)', '#111416', '#111416', '#EFF0EE', '#FFFFFF'], ['earth', 'Earth tones', '#8A6A4A', '#7C5A3A', '#3B2D20', '#F2E9DC', '#D9B48C'], ['any', 'No preference', 'repeating-linear-gradient(45deg,#E3E7E1 0 5px,#fff 5px 10px)']];
  var PICS = [[/roof|gutter|siding/, 'roof'], [/lawn|landscap|yard|garden|tree|snow|mason|patio|fence|hardscap/, 'yard'], [/barber/, 'barber'], [/salon|hair|nail|spa|lash|beauty|brow/, 'salon'], [/pizza|restaurant|food|cafe|bakery|cater|deli|bar\b|kitchen and/, 'food'], [/gym|fitness|train|yoga|martial|crossfit/, 'gym'], [/detail|auto|car\b|truck|mechanic|tire/, 'auto'], [/kitchen|bath|remodel|cabinet|counter/, 'room']];
  var TRADE = { roof: 'Roofing', yard: 'Landscaping', remodel: 'Remodeling', barber: 'Barbershop', food: 'Restaurant', hair: 'Salon', gym: 'Gym', car: 'Auto detailing', rent: 'Rentals' };
  var LOOK_OF = { food: 'food', hair: 'salon', gym: 'gym', car: 'auto', roof: 'roof', yard: 'yard', remodel: 'room', barber: 'barber', rent: 'home' };

  /* ---- what they've told us so far, kept in this browser until they're done ---- */
  var q = new URLSearchParams(location.search), F = ['name', 'biz', 'tel', 'mail', 'what', 'web', 'like', 'avoid', 'notes'], S = { k: 'growth', y: 0, up: 0, site: '', x: [], a: {}, f: {}, ok: false, v: 'business' };
  try { var old = JSON.parse(sessionStorage.getItem('hx-start') || 'null'); if (old && old.k) S = Object.assign(S, old, { ok: false }); } catch (e) {}
  if (HXP[q.get('plan')]) { if (S.k !== q.get('plan')) S.up = 0; S.k = q.get('plan'); S.y = q.get('pay') === 'year' ? 1 : 0; S.site = TRADE[q.get('site')] ? q.get('site') : ''; S.x = (q.get('add') || '').split(',').filter(function (a) { return a === 'google' || a === 'front'; }); }
  if (!S.x || S.k === 'front') S.x = [];
  function per(y) { return HXU.sum(S.k, S.x, y); }
  function total() { return S.y ? per(1) * 12 : per(0); }
  var SHOP = { roof: 'Roofing website', yard: 'Landscaping website', remodel: 'Remodeling website', barber: 'Barbershop website' };
  /* what we call the order: the website they picked, or the plan */
  function title() { return SHOP[S.site] || HXP[S.k].n; }
  function about() { if (S.x.length) return 'With ' + (S.site === 'barber' && S.k === 'hair' ? ['the booking built in'] : []).concat(S.x.map(function (a) { return HXA[a].n; })).join(', ').replace(/, ([^,]*)$/, ' and $1'); return !SHOP[S.site] ? HXP[S.k].s : S.k === 'growth' ? 'With Weekly SEO' : S.k === 'autopilot' ? 'With Weekly SEO and Front Desk' : S.k === 'hair' ? 'With the booking built in' : 'With your name, photos and prices on it'; }
  function order() { return title() + (S.k === 'growth' || S.k === 'autopilot' ? SHOP[S.site] ? ' (' + HXP[S.k].n + ')' : '' : '') + S.x.map(function (a) { return ' + ' + HXA[a].n; }).join(''); }
  var CHAIN = ['basic', 'growth', 'autopilot'];
  function site() { return S.site || (LOOK_OF[S.k] ? S.k : ''); }
  function web() { return S.k !== 'front'; }
  function base() { return S.up ? S.fd ? 'basic' : CHAIN[CHAIN.indexOf(S.k) - 1] : S.k; }
  function steps() { return web() ? ['business', 'want', 'look', 'next'] : ['business', 'want', 'next']; }
  var NAMES = { business: 'Business', want: 'Goals', look: 'Look', next: 'Pay' };
  function save() { try { F.forEach(function (k) { S.f[k] = $('c-' + k).value; }); S.f.state = $('c-state').value; sessionStorage.setItem('hx-start', JSON.stringify(S)); } catch (e) {} }

  /* ---- the questions ---- */
  var TICK = '<svg class="pl-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.800 4.600 4.700L19 7.500"/></svg>';
  function groups() { return S.site === 'barber' && S.k === 'hair' ? ASK.barber : ASK[S.k] || ASK[S.site] || SITE; }
  function bare(o) { return o.replace(/^[xb]:/, ''); }
  function extra(o) { return o[0] === 'x' && o[1] === ':' || (o.slice(0, 2) === 'b:' && S.k !== 'autopilot'); }
  function ask() {
    $('ask').innerHTML = groups().map(function (g) {
      var on = S.a[g.k] || [];
      return '<fieldset class="g" data-g="' + g.k + '"><legend><span><b>' + g.t + '</b>' + (g.s ? '<small>' + g.s + '</small>' : '') + '</span><span class="er" aria-live="polite"></span></legend><div class="ch">' + g.o.map(function (o) {
        var t = bare(o); return '<label class="c"><input type="' + (g.many ? 'checkbox' : 'radio') + '" name="g-' + g.k + '" value="' + esc(t) + '"' + (on.indexOf(t) > -1 ? ' checked' : '') + '><span>' + t + (extra(o) ? '<span class="vh">, can cost extra</span>' : '') + '</span><i aria-hidden="true">' + (extra(o) ? '<span>+</span>' : '') + TICK + '</i></label>';
      }).join('') + '</div>' + (g.hint ? '<p class="hint">' + g.hint + '</p>' : '') + '</fieldset>';
    }).join('');
  }
  $('ask').addEventListener('change', function (e) { var g = e.target.closest('.g'); S.a[g.dataset.g] = all('input:checked', g).map(function (i) { return i.value; }); g.querySelector('.er').textContent = ''; save(); });

  /* ---- the looks: small websites with their own name on them ---- */
  function pic() { var t = (S.f.what || '').toLowerCase() + ' ' + (S.f.biz || '').toLowerCase(), s = site(); for (var i = 0; i < PICS.length; i++) if (PICS[i][0].test(t)) return PICS[i][1]; return LOOK_OF[s] || 'home'; }
  function mark() { return '<svg viewBox="0 0 200 173.200" aria-hidden="true"><path d="M50 0 0 86.600 50 173.200h43v-24H63.800L27.700 86.600 63.800 24H93V0ZM71.900 38 43.800 86.600l28.100 48.600H93v-24h-7.200L71.500 86.600 85.800 62H93V38Z" fill="#0F1412"/><path d="M107 0v24h29.100l36.100 62.600-36.100 62.600H107v24h43l50-86.600L150 0Zm0 38v24h7.200l14.200 24.600-14.200 24.600H107v24h21l28.100-48.600L128 38Z" fill="#6F9100"/></svg>'; }
  function mock(k, photo) {
    if (k === 'pick') return '<span class="mk mk-pick">' + mark() + '<b>We pick what fits your business</b></span>';
    var n = esc((S.f.biz || '').trim() || 'Your Business'), w = esc((S.f.what || '').trim() || 'What you do, and where'), c = COLORS.filter(function (x) { return x[0] === S.a.color; })[0], st = '--pic:url(' + (photo || 'img/look/' + pic() + '.webp') + ')' + (c && c[3] ? ';--a:' + c[3] + ';--d:' + c[4] + ';--t:' + c[5] + ';--l:' + c[6] : ''), cta = { food: 'Order now', hair: 'Book now', barber: 'Book now', gym: 'Join today', car: 'Book now', rent: 'Pay rent' }[site()] || 'Get a quote';
    var T = '<span class="m-t"><span class="m-n">' + n + '</span></span>', H = '<span class="m-h">' + n + '</span><span class="m-s">' + w + '</span><span class="m-b">' + cta + '</span>', I = '<span class="m-i"></span>';
    return '<span class="mk mk-' + k + '" style="' + st + '">' + (k === 'dark' || k === 'classic' ? (k === 'dark' ? I + T : T + I) + '<span class="m-g">' + H + '</span>' + (k === 'classic' ? '<span class="m-r"><span>Our work</span><span>Reviews</span><span>Call us</span></span>' : '') : T + H + I) + '</span>';
  }
  /* the photo that goes on the sample websites: the first real picture they add, never the logo */
  function mine() { var x = FILES.filter(function (f) { return f.pic && !/logo/i.test(f.name) && f.type !== 'image/png' && f.type !== 'image/svg+xml'; })[0]; return x ? x.view : ''; }
  function looks() {
    if (S.k === 'rent') { $('stys').parentNode.hidden = true; } else { $('stys').parentNode.hidden = false; $('stys').innerHTML = LOOKS.map(function (l) { return '<label class="sty"><input type="radio" name="style" value="' + l[0] + '"' + (S.a.style === l[0] ? ' checked' : '') + '>' + mock(l[0], mine()) + '<b>' + l[1] + '</b></label>'; }).join(''); }
    if (!$('cols').children.length) $('cols').innerHTML = COLORS.map(function (c) { return '<label class="col"><input type="radio" name="color" value="' + c[0] + '"' + (S.a.color === c[0] ? ' checked' : '') + '><i style="--s:' + c[2] + '"></i><span>' + c[1] + '</span></label>'; }).join('');
  }
  $('stys').addEventListener('change', function (e) { S.a.style = e.target.value; $('e-style').textContent = ''; save(); });
  $('cols').addEventListener('change', function (e) {
    S.a.color = e.target.value; $('e-color').textContent = ''; save();
    var c = COLORS.filter(function (x) { return x[0] === S.a.color; })[0];
    all('#stys .mk').forEach(function (m) { ['--a', '--d', '--t', '--l'].forEach(function (v, i) { if (c[3]) m.style.setProperty(v, c[3 + i]); else m.style.removeProperty(v); }); });
  });

  /* ---- their logo, photos and files: sent along when they get to the last step ---- */
  var FILES = [], sending = Promise.resolve(), OKX = /\.(png|jpe?g|gif|webp|heic|heif|svg|pdf|docx?|xlsx?|csv|txt|pptx?)$/i, MOST = 10, ROOM = 10485760;
  function read(f) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok({ name: f.name, type: f.type, size: f.size, url: r.result }); }; r.onerror = function () { ok(null); }; r.readAsDataURL(f); }); }
  /* big phone photos are made smaller first, so ten of them still go through */
  function ready(f) {
    var big = /^image\/(jpeg|webp|heic|heif)$/.test(f.type) ? 1300000 : f.type === 'image/png' ? 4000000 : 0; if (!big || f.size < big) return read(f);
    return new Promise(function (ok) {
      var im = new Image(), u = URL.createObjectURL(f); im.onerror = function () { read(f).then(ok); };
      im.onload = function () { var k = Math.min(1, 2200 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'), x; c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); var d = c.toDataURL('image/jpeg', .86); ok({ name: f.name.replace(/\.\w+$/, '') + '.jpg', type: 'image/jpeg', size: Math.round(d.length * .75), url: d }); };
      im.src = u;
    });
  }
  function take(list) {
    var bad = '', fs = [].filter.call(list, function (f) { if (OKX.test(f.name) || /^image\//.test(f.type)) return true; bad = 'Pictures, PDFs and documents only.'; return false; });
    return Promise.all(fs.map(function (f) { return ready(f).then(function (x) { if (x) { x.pic = /^image\//.test(f.type); x.view = x.pic ? URL.createObjectURL(f) : ''; } return x; }); })).then(function (a) { return { files: a.filter(Boolean), bad: bad }; });
  }
  function drawFiles(note) {
    var u = $('fll'); u.innerHTML = '';
    FILES.forEach(function (x) {
      var li = document.createElement('li'), th = document.createElement('i'), n = document.createElement('span'), b = document.createElement('button'), ext = (x.name.split('.').pop() || 'file').slice(0, 4).toUpperCase();
      if (x.pic) { var im = new Image(); im.alt = ''; im.onerror = function () { th.textContent = ext; }; im.src = x.view; th.appendChild(im); } else th.textContent = ext;
      n.textContent = x.name; b.type = 'button'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove ' + x.name); b.addEventListener('click', function () { FILES.splice(FILES.indexOf(x), 1); drawFiles(); if (S.v === 'look') looks(); $('files').focus({ preventScroll: true }); });
      li.appendChild(th); li.appendChild(n); li.appendChild(b); u.appendChild(li);
    });
    $('fu-n').textContent = note || (FILES.length ? FILES.length === 1 ? 'Got it. Add more if you like.' : 'Got ' + FILES.length + '. Add more if you like.' : 'Nothing handy? You can send them after you order.');
  }
  function addFiles(list) {
    if (!list.length) return; $('fu-n').textContent = 'Adding...';
    take(list).then(function (r) {
      var note = r.bad; r.files.forEach(function (x) {
        if (FILES.some(function (y) { return y.name === x.name && y.size === x.size; })) return;
        if (FILES.length >= MOST) { note = 'That\'s ten. You can send the rest after you order.'; return; }
        if (FILES.reduce(function (n, y) { return n + y.size; }, 0) + x.size > ROOM) { note = 'That\'s as much as we can take here. Send the rest after you order.'; return; }
        FILES.push(x);
      }); drawFiles(note); if (S.v === 'look') looks();
    });
  }
  $('files').addEventListener('change', function (e) { var l = [].slice.call(e.target.files); e.target.value = ''; addFiles(l); });
  ['dragover', 'dragleave', 'drop'].forEach(function (t) { $('dz').addEventListener(t, function (e) { e.preventDefault(); $('dz').classList.toggle('over', t === 'dragover'); if (t === 'drop') addFiles(e.dataTransfer.files); }); });
  /* five at a time, the way the inbox likes them */
  function mail(list, head) {
    if (!LIVE) return Promise.resolve();
    var p = Promise.resolve(); for (var i = 0; i < list.length; i += 5) (function (part) { p = p.then(function () { var d = letter(head, S.ref); d.files = part.map(function (x) { return { name: x.name, type: x.type, data: x.url.split(',')[1] || '' }; }); d.quote.files = part.map(function (x) { return x.name; }).join(', '); return post(d); }); })(list.slice(i, i + 5)); return p;
  }
  function sendFiles() {
    var l = FILES.filter(function (x) { return !x.sent; }); if (!l.length) return; l.forEach(function (x) { x.sent = 1; });
    sending = sending.then(function () { return mail(l, 'FILES from the checkout'); }).then(function () { S.got = (S.got || 0) + l.length; save(); }, function () { l.forEach(function (x) { x.sent = 0; }); });
  }

  /* ---- the order ---- */
  function day(n) { var d = new Date(); d.setDate(d.getDate() + n); return d; }
  function sd(n) { return day(n).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function ld(n) { return day(n).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }
  function days() { return ASK[S.k] && S.k !== 'rent' && web() ? [3, 17, 24] : [3, 9, 14]; }
  function first(n) { return (n || '').trim().split(/\s+/)[0]; }
  function low(t) { return /^(Google|Jobber|Housecall|Square|Zelle)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function list(a, n) { a = (a || []).map(low); if (a.length > n) a = a.slice(0, n - 1).concat(a.length - n + 1 + ' more'); var t = a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; return t.charAt(0).toUpperCase() + t.slice(1); }
  function named(L, k) { var x = L.filter(function (l) { return l[0] === k; })[0]; return x ? x[1] : ''; }
  function plus() { var g = groups().filter(function (x) { return x.k === 'needs'; })[0]; return g ? g.o.filter(function (o) { return extra(o) && (S.a.needs || []).indexOf(bare(o)) > -1; }).map(bare) : []; }
  function taxed() { return S.k === 'rent' && $('c-state').value === 'MA'; }
  function payLink() {
    var z = HXU.as(S.k, S.x), k = z[0], x = z[1], l = x.length ? (PLUS[k] || PLUS.site)[x.length > 1 ? 'both' : x[0]] : PAY[k] || PAY.site;
    return !l || taxed() && !TAX.ready ? '' : l[S.y];
  }
  function err(on) { $('order').classList.toggle('no', on); $('e-ok').textContent = on ? 'Tick the box first.' : !LIVE || payLink() ? 'Your card goes in on Stripe\'s secure page.' : 'Nothing is charged on this page.'; }
  function draw() {
    var k = S.k, p = HXP[k], due = total(), pm = per(0), D = days(), st = steps(), at = st.indexOf(S.v), b = base(), i = CHAIN.indexOf(b), can = i > -1 && i < 2, bk = (S.a.needs || []).indexOf('Online booking') > -1;
    all('.pro').forEach(function (o) { o.innerHTML = st.map(function (x, n) { return '<li' + (n <= at ? ' class="y"' : '') + (n === at ? ' aria-current="step"' : '') + '>' + NAMES[x] + '</li>'; }).join(''); });
    put('[data-t]', title()); put('[data-b]', about()); put('[data-k]', web() ? 'To build your website' : 'To set it up'); put('[data-then]', S.y ? 'covers 12 months' : 'then ' + usd(pm) + ' a month'); all('[data-due]').forEach(function (e) { HXU.roll(e, due); });
    all('[data-change]').forEach(function (a) { a.href = ASK[k] && web() || S.site ? 'marketplace.html' : './#price'; });
    $('tg-u').hidden = !can; $('up').checked = !!S.up; $('yy').checked = !!S.y;
    if (can) { var nx = CHAIN[i + 1]; $('ub').textContent = i ? (bk ? 'Booking comes with Autopilot' : 'Catch the calls you miss too') : 'Add SEO every week'; $('us').innerHTML = '<u>+' + usd(S.fd && nx !== 'growth' || S.x.length && !S.up ? HXU.mo('autopilot', S.y) - HXU.sum('basic', ['front'], S.y) : HXU.mo(nx, S.y) - HXU.mo(b, S.y)) + ' a month</u>, ' + (S.site ? i ? 'texts them back in seconds' : 'weekly work to move you up' : i && bk ? 'missed calls too' : 'makes it ' + HXP[nx].n); }
    extras();
    $('ys').textContent = (S.y ? 'You save ' : 'Save ') + usd((per(0) - per(1)) * 12);
    var work = k === 'growth' || k === 'autopilot' || S.x.indexOf('google') > -1, keep = { growth: 'A new page every month and Google work every week.', autopilot: 'Google work every week, and missed calls get a text back.', front: 'Missed calls get a text back and finished jobs ask for a review.' }[k] || 'We host it, keep it running and make your updates.';
    var L = web() ? [['Today', 'You pay ' + usd(due) + ' and we start', 'You get a receipt and the next steps.'], FILES.length || S.got ? ['By ' + sd(D[0]), 'You send anything we\'re missing', 'We have what you added already.'] : ['By ' + sd(D[0]), 'You send your logo and photos', 'The page for that opens right after you pay.'], ['Around ' + sd(D[1]), 'You look it over on your phone', 'Tell us what to change. You get two rounds.'], ['Around ' + sd(D[2]), 'Your website goes live', work ? 'The Google work starts the same day.' : 'We connect your web address for you.', 1], ['After that', 'It keeps working for you', keep]]
      : [['Today', 'You pay ' + usd(due) + ' and we start', 'You get a receipt and the next steps.'], ['This week', 'We set it up with you', 'One call to connect your number, calendar and Google reviews.'], ['Around ' + sd(7), 'Front Desk is on', 'The next call you miss gets a text back.', 1], ['After that', 'It keeps working for you', keep]];
    if (LIVE && !payLink()) L[0] = ['Today', 'You send us your order', 'Your Stripe invoice comes by email, with the Massachusetts sales tax on it.'];
    $('tl').innerHTML = L.map(function (x) { return '<li' + (x[3] ? ' class="go"' : '') + '><time>' + x[0] + '</time><div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></li>'; }).join('');
    var X = plus(), H = [[S.k === 'rent' ? 'To fix' : S.k === 'front' ? 'First' : 'You want', list(S.a.goals, 4)]]; if (S.a.units) H.unshift(['Units', S.a.units[0]]); if (S.a.calendar) H.push(['Schedule', list(S.a.calendar, 2)]); if (S.a.answers) H.push(['Phone', list(S.a.answers, 2)]);
    if (web()) { var lk = [S.k === 'rent' ? '' : named(LOOKS, S.a.style), S.a.color === 'any' ? '' : named(COLORS, S.a.color).toLowerCase()].filter(Boolean).join(', '); H.push(['The look', lk || 'You decide']); }
    var nd = (S.a.needs || []).filter(function (o) { return X.indexOf(o) < 0; }); if (nd.length) H.push(['It needs', list(nd, 4)]); X = X.filter(function (o) { return o !== 'Online booking'; }); if (X.length) H.push(['On a call', list(X, 3) + ', priced before we build']);
    if (FILES.length || S.got) H.push(['Files', (FILES.length || S.got) + (FILES.length ? ' added' : ' sent')]);
    $('heard').innerHTML = H.filter(function (h) { return h[1]; }).map(function (h) { return '<dt>' + h[0] + '</dt><dd>' + esc(h[1]) + '</dd>'; }).join('');
    $('ok-t').innerHTML = (S.y ? 'I agree to pay ' + usd(due) + ' today for 12 months. It renews each year until I cancel.' : k === 'front' ? 'I agree to pay ' + usd(p.m) + ' a month. I can cancel any month.' : 'I agree to pay ' + usd(pm) + ' a month for 12 months (' + usd(pm * 12) + '). After that it\'s month to month.') + ' <a href="plan-terms.html" target="_blank" rel="noopener">Terms</a>';
    $('f3').textContent = 'We start on it the day you order.';
    $('c-ok').checked = S.ok; $('pay').textContent = !LIVE || payLink() ? 'Pay ' + usd(due) : 'Place my order'; $('cd').textContent = usd(due); err(false);
    /* after paying */
    var biz = (S.f.biz || '').trim() || 'Your website'; $('w-n').textContent = first(S.f.name) || 'thank you'; $('w-b').textContent = web() ? biz : 'Front Desk'; $('w-d').textContent = web() ? 'goes live around ' + ld(D[2]) : 'will be on around ' + ld(7);
    $('w-r').textContent = web() ? 'Two quick things and we\'ll take it from here.' : 'Pick a time and we\'ll set it up together.'; $('w-k').textContent = web() ? '15 minutes to get it right.' : 'One call to connect everything.'; $('w-p').hidden = !web(); $('mn').hidden = web(); $('mk').hidden = !web(); $('w-note').hidden = !web();
  }
  function shown() { if (web()) $('mk').innerHTML = mock(S.a.style && S.a.style !== 'pick' ? S.a.style : 'bold', mine()); var n = S.got || FILES.length; if (n) { $('w-l').textContent = 'Add more photos or files'; $('w-c').textContent = n === 1 ? 'We have the one you added.' : 'We have the ' + n + ' you added.'; } }

  /* ---- add-ons on a Marketplace website: Google work and Front Desk, each with its own switch ---- */
  function extras() {
    var on = site() && S.k !== 'front' && CHAIN.indexOf(S.k) < 0, f = S.y ? 'y' : 'm', both = S.x.length > 1; $('xs').hidden = !on; if (!on) return;
    all('#xs input').forEach(function (i) { i.checked = S.x.indexOf(i.value) > -1; }); $('x-g').textContent = '+' + usd(HXA.google[f]) + ' a month'; $('x-f').textContent = '+' + usd(HXA.front[f]) + ' a month'; $('x-b').textContent = both ? 'You save ' + usd(-HXA.both[f]) + ' a month with both.' : 'Add both and save ' + usd(-HXA.both[f]) + ' a month.';
  }
  all('#xs input').forEach(function (i) { i.addEventListener('change', function () { S.x = ['google', 'front'].filter(function (a) { return a === i.value ? i.checked : S.x.indexOf(a) > -1; }); S.ok = false; save(); draw(); }); });

  /* ---- moving through the steps ---- */
  function show(v, quiet) {
    if (v !== 'welcome' && steps().indexOf(v) < 0) v = 'business'; S.v = v; save(); all('.view').forEach(function (e) { e.hidden = e.id !== 'v-' + v; }); if (v === 'want') ask(); if (v === 'look') looks(); if (v === 'next') sendFiles(); draw(); if (v === 'welcome') shown();
    if (!quiet) { scrollTo(0, 0); document.querySelector('#v-' + v + ' h2').focus({ preventScroll: true }); }
    try { if (location.hash.slice(1) !== v) history[quiet ? 'replaceState' : 'pushState'](null, '', location.pathname + location.search + '#' + v); } catch (e) {}
  }
  function onward() { var st = steps(); show(st[st.indexOf(S.v) + 1]); }
  function back() { var st = steps(); show(st[Math.max(0, st.indexOf(S.v) - 1)]); }
  all('[data-back]').forEach(function (b) { b.addEventListener('click', back); });
  $('edit').addEventListener('click', function () { show('want'); });
  addEventListener('popstate', function () { var h = location.hash.slice(1); if (h && h !== S.v) show(h, true); });
  function bad(id, box, text) { $(id).textContent = text || ''; box.classList.toggle('bad', !!text); return !!text; }
  F.concat('state').forEach(function (k) { $('c-' + k).addEventListener('input', function () { var e = $('e-' + k); if (e) { e.textContent = ''; $('c-' + k).parentNode.classList.remove('bad'); } save(); }); });
  $('f-business').addEventListener('submit', function (e) {
    e.preventDefault(); var need = { name: 1, biz: 1, tel: 1, mail: 1, what: 1 }, f0; if (S.k === 'front') need.web = 1; if (S.k === 'rent') need.state = 1;
    F.concat('state').forEach(function (k) { if (!need[k]) return; var f = $('c-' + k), v = f.value.trim(), m = !v ? 'Fill this in' : k === 'mail' && !/^\S+@\S+\.\S+$/.test(v) ? 'Check the email' : k === 'tel' && !HXU.phone(v) ? 'Check the number' : k === 'name' && HXU.junk(v) ? 'Check the name' : ''; if (bad('e-' + k, f.parentNode, m) && !f0) f0 = f; });
    if (f0) return f0.focus(); save(); started(); onward();
  });
  $('f-want').addEventListener('submit', function (e) {
    e.preventDefault(); var g0; groups().forEach(function (g) { if (!g.need) return; var x = $('ask').querySelector('[data-g="' + g.k + '"]'), no = !(S.a[g.k] || []).length; x.querySelector('.er').textContent = no ? (g.many ? 'Pick at least one' : 'Pick one') : ''; if (no && !g0) g0 = x; });
    if (g0) { g0.scrollIntoView({ block: 'center', behavior: HXU.calm.matches ? 'auto' : 'smooth' }); g0.querySelector('input').focus({ preventScroll: true }); return; } onward();
  });
  $('f-look').addEventListener('submit', function (e) {
    e.preventDefault(); var no = [];
    if (S.k !== 'rent' && !S.a.style) { $('e-style').textContent = 'Pick one'; no.push($('stys')); } if (!S.a.color) { $('e-color').textContent = 'Pick one'; no.push($('cols')); }
    if (no[0]) { no[0].parentNode.scrollIntoView({ block: 'start', behavior: HXU.calm.matches ? 'auto' : 'smooth' }); no[0].querySelector('input').focus({ preventScroll: true }); return; } onward();
  });
  $('up').addEventListener('change', function (e) { var i = CHAIN.indexOf(S.k); S.up = e.target.checked ? 1 : 0;
    if (S.up && S.x.length) { S.k = 'autopilot'; S.x = []; S.fd = 1; } else if (!S.up && S.fd) { S.k = 'basic'; S.x = ['front']; S.fd = 0; } /* they came with Front Desk: Google on top of it is Autopilot */
    else S.k = CHAIN[i + (S.up ? 1 : -1)]; S.ok = false; save(); draw(); });
  $('yy').addEventListener('change', function (e) { S.y = e.target.checked ? 1 : 0; S.ok = false; save(); draw(); });
  $('c-ok').addEventListener('change', function (e) { S.ok = e.target.checked; err(false); });

  /* ---- what Joe gets ---- */
  function post(d) { return fetch('https://script.google.com/macros/s/AKfycby3kZE0D5HBame-M38abITuFzu_fLoEqwYOR_tJ56TzE-RdixMKmtMkoQMUZs0PARncEA/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw 0; }); }
  function answers() {
    var o = []; groups().forEach(function (g) { if ((S.a[g.k] || []).length) o.push(g.t.replace(/\?$/, '') + ': ' + S.a[g.k].join(', ')); });
    if (web()) { if (S.k !== 'rent') o.push('Look: ' + (named(LOOKS, S.a.style) || 'not picked')); o.push('Colors: ' + (named(COLORS, S.a.color) || 'not picked')); if (S.f.like) o.push('Likes: ' + S.f.like); if (S.f.avoid) o.push('Doesn\'t want: ' + S.f.avoid); }
    if (plus().length) o.push('TO PRICE ON A CALL: ' + plus().join(', ')); if (S.f.notes) o.push('Notes: ' + S.f.notes); if (site()) o.push('Picked from the Marketplace: ' + (TRADE[site()] || site())); if (S.x.length) o.push('ADDED: ' + S.x.map(function (a) { return HXA[a].n; }).join(' and ')); return o;
  }
  function letter(head, ref) {
    var pm = per(0), due = total();
    return { action: 'quote', contact: { name: S.f.name, business: S.f.biz, industry: S.f.what, phone: S.f.tel, email: S.f.mail, message: head + (ref ? ' ' + ref : '') + '. Website now: ' + (S.f.web || 'none') + (S.f.state ? '. State: ' + S.f.state : '') + '. ' + answers().join('. ') },
      quote: { summary: order() + (S.y ? ', paid for the year' : ', paid monthly'), range: S.y ? usd(due) + ' for the year' : usd(pm) + '/mo', start: '$0 to build', deposit: usd(due) + ' today', monthly: S.y ? usd(due) + '/yr, renews each year' : S.k === 'front' ? usd(pm) + '/mo, month to month' : usd(pm) + '/mo for 12 months, then month to month', lines: answers().join(' | '), files: '' }, files: [] };
  }
  /* once per visit, so Joe can reach someone who fills in the first page and stops */
  function started() { if (!LIVE || S.sent || $('c-hp').value || performance.now() < 4000) return; S.sent = 1; save(); post(letter('STARTED CHECKOUT, NOT PAID YET')).catch(function () {}); }
  /* the order waits with the email script. When Stripe says it's paid, the buyer gets their steps and Joe gets what they bought. */
  function keep(ref) { return fetch('https://script.google.com/macros/s/AKfycbzF_Oz1CQO9f28k2Ovyej_BU403pdtM-wA-uUza25PYic_ydr-EJ7B2rrtAUjRJmuUk/exec', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kind: 'hexara', ref: ref, pick: site(), name: S.f.name, biz: S.f.biz, tel: S.f.tel, mail: S.f.mail, what: S.f.what, web: S.f.web, state: S.f.state, files: S.got || FILES.length, said: answers() }) }).catch(function () {}); }
  function code() { var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', d = new Date(), o = 'HX-' + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-'; for (var i = 0; i < 4; i++) o += c.charAt(Math.floor(Math.random() * c.length)); return o; }
  $('pay').addEventListener('click', function () {
    if (!S.ok) { err(true); $('c-ok').focus({ preventScroll: true }); return; }
    if (!LIVE) { $('card').showModal(); return; }
    if ($('c-hp').value) { $('order').classList.add('no'); $('e-ok').textContent = 'That didn\'t send. Call or text 774-266-3739.'; return; }
    var b = $('pay'), ref = code(), l = payLink(); b.disabled = true; $('e-ok').textContent = FILES.length && !S.got ? 'Sending your files...' : l ? 'Taking you to Stripe...' : 'Sending...'; S.ref = ref; save();
    var kept = l ? keep(ref) : 0;
    post(letter(l ? 'NEW ORDER, went to Stripe to pay' : 'NEW ORDER, NOT PAID YET', ref)).then(function () { return sending; }).then(function () { return Promise.race([kept, new Promise(function (ok) { setTimeout(ok, 3000); })]); }).then(function () {
      if (l) { location.href = l + (l.indexOf('?') > -1 ? '&' : '?') + 'client_reference_id=' + ref + (site() ? '_' + site() : '') + '&prefilled_email=' + encodeURIComponent(S.f.mail); return; }
      b.disabled = false; $('w-r').dataset.owe = 1; show('welcome'); $('w-r').textContent = 'Nothing is charged yet. Your Stripe invoice comes by email, with the Massachusetts sales tax on it.';
    }).catch(function () { b.disabled = false; $('order').classList.add('no'); $('e-ok').textContent = 'That didn\'t send. Call or text 774-266-3739.'; });
  });
  $('nope').addEventListener('click', function () { $('card').close(); });
  $('paid').addEventListener('click', function () { $('card').close(); show('welcome'); });

  /* ---- after paying: anything else they want to send ---- */
  $('pics').addEventListener('change', function (e) {
    var l = [].slice.call(e.target.files, 0, MOST); e.target.value = ''; if (!l.length) return; $('w-c').textContent = 'Adding...';
    take(l).then(function (r) {
      var sorry = 'That didn\'t send. Email them to joe@gethexara.com.'; if (!r.files.length) { $('w-c').textContent = r.bad || sorry; return; }
      if (r.files.reduce(function (n, x) { return n + x.size; }, 0) > ROOM * 2) { $('w-c').textContent = 'Those are too big to send here. Email them to joe@gethexara.com.'; return; }
      FILES = r.files.concat(FILES); mail(r.files, 'FILES for order').then(function () { S.got = (S.got || 0) + r.files.length; save(); shown(); $('w-c').textContent = r.files.length === 1 ? 'Got it. Add more any time.' : 'Got ' + r.files.length + '. Add more any time.'; }, function () { $('w-c').textContent = sorry; });
    });
  });

  /* ---- start ---- */
  var DEMO = { name: 'Mike Alves', biz: 'Northline Roofing', tel: '508-555-0142', mail: 'mike@example.com', what: 'Roofing in the Attleboro area' }, SAMPLE = { yard: ['Fieldstone Yards', 'Landscaping in Mansfield'], remodel: ['Harbor Remodeling', 'Kitchens and baths in Norton'], barber: ['Fade House', 'Barbershop in Attleboro'], food: ['Two Ovens', 'Pizza in Plainville'], hair: ['Lune', 'Hair salon in Wrentham'], gym: ['Anvil', 'Gym in Foxborough'], car: ['Gloss Bay', 'Auto detailing in Seekonk'], rent: ['Elm & Park Realty', 'Rentals in Pawtucket'] };
  if (!LIVE && !S.f.name) { S.f = Object.assign({}, DEMO); var sm = SAMPLE[site()]; if (sm) { S.f.biz = sm[0]; S.f.what = sm[1]; } if (S.k === 'rent') S.f.state = 'RI'; if (S.k === 'front') S.f.web = 'northlineroofing.com'; }
  try { var nm = sessionStorage.getItem('hx-name'); if (nm && LIVE && !S.f.biz) S.f.biz = nm; } catch (e) {} /* the name they tried on the demo */
  F.forEach(function (k) { if (S.f[k]) $('c-' + k).value = S.f[k]; }); if (S.f.state) $('c-state').value = S.f.state;
  $('row-state').hidden = S.k !== 'rent'; $('web-s').textContent = S.k === 'front' ? '' : 'if you have one'; if (S.k === 'rent') { $('l-look').textContent = 'Make it look like yours.'; $('p-look').textContent = 'Your logo comes after you pay. For now, just the colors.'; }
  if (!web()) { $('fu-want').appendChild($('fu')); $('fu-t').textContent = 'Your logo and price list'; $('fu-s').textContent = 'It helps us word the texts. A photo or a PDF is fine.'; } if (S.k === 'rent') { $('fu-t').textContent = 'Your logo and house photos'; $('fu-s').textContent = 'Phone pictures are fine. A list of your units works too.'; $('p-look').textContent = 'Add your logo if you have it, then pick the colors.'; }
  save(); show(q.get('paid') ? 'welcome' : location.hash.slice(1) || 'business', true);
})();
