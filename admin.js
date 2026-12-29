/* The admin page. It holds nothing by itself: customers only come from the script on joe@gethexara.com, and only to a device that signed in with a code from that inbox. */
(function () {
  'use strict';
  if (window.top !== window.self) return; /* never inside someone else's page */
  var API = 'https://script.google.com/macros/s/AKfycbzF_Oz1CQO9f28k2Ovyej_BU403pdtM-wA-uUza25PYic_ydr-EJ7B2rrtAUjRJmuUk/exec', STRIPE = 'https://dashboard.stripe.com/', DAY = 864e5;
  var $ = function (i) { return document.getElementById(i); }, app = $('app'), E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var box = { get: function (k) { try { return localStorage.getItem('hxa-' + k); } catch (e) { return null; } }, set: function (k, v) { try { if (v == null) localStorage.removeItem('hxa-' + k); else localStorage.setItem('hxa-' + k, v); } catch (e) {} } };
  var key = box.get('key'), D = null, at = 0, V = { tab: 'on', q: '', all: false }, busy = 0, step = null, N = null, edit = '', made = null;

  /* ---- words and numbers ---- */
  var SITES = { roof: 'Roofing website', yard: 'Landscaping website', remodel: 'Remodeling website', barber: 'Barbershop website', food: 'Restaurant website', hair: 'Salon website', gym: 'Gym website', car: 'Car detailing website', rent: 'Custom Rent Platform' };
  var WEB = [['photos', 'Waiting on photos'], ['build', 'Building it'], ['look', 'They\'re checking it'], ['live', 'Live']], DESK = [['call', 'Needs a setup call'], ['on', 'On']];
  function usd(c) { var n = c / 100; return '$' + n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2 } : {}); }
  function dt(ms, y) { var d = new Date(ms), o = { month: 'short', day: 'numeric' }; if (y || d.getFullYear() !== new Date().getFullYear() && Math.abs(ms - Date.now()) > 200 * DAY) o.year = 'numeric'; return d.toLocaleDateString('en-US', o); }
  function tm(ms) { return new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  function and(l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || ''; }
  function first(n) { return String(n || '').trim().split(/\s+/)[0]; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function plus(ms, m) { var d = new Date(ms); d.setMonth(d.getMonth() + m); return d.getTime(); }
  function called(r) { return r.biz || r.name || r.mail || 'No name yet'; }
  function per(s) { return usd(s.cents) + (s.every === 'year' ? ' a year' : s.every === 'once' ? ' once' : ' a month'); }

  /* ---- what one customer comes to ---- */
  function got(r, s) { /* what one plan is made of */
    var p = String(s.plan || '').split('+'), b = p[0], x = []; if (!b) return { t: r.got || s.says || 'Something on Stripe', x: x };
    if (r.site === 'barber' && b === 'site') x.push('booking built in'); if (b === 'growth' || b === 'autopilot' || p.indexOf('seo') > 0) x.push('Weekly SEO'); if (b === 'autopilot' || p.indexOf('front') > 0) x.push('Front Desk');
    return { t: b === 'front' ? 'Front Desk' : b === 'seo' ? 'Weekly SEO' : b === 'rent' ? SITES.rent : SITES[r.site] && r.site !== 'rent' ? SITES[r.site] : r.got || 'Website', x: x, web: b !== 'front' && b !== 'seo' };
  }
  function see(r) {
    var subs = Object.keys(r.subs || {}).map(function (k) { return Object.assign({ id: k }, r.subs[k]); }).sort(function (a, b) { return a.on - b.on; }), on = subs.filter(function (s) { return /^(active|trialing|past_due|unpaid|paused)$/.test(s.st); }), h = r.hand, o = { subs: subs, on: on, cents: 0 }, list = on.length ? on : subs.slice(-1);
    if (on.some(function (s) { return s.st === 'past_due' || s.st === 'unpaid'; })) { o.st = 'fail'; o.say = 'Card failed'; }
    else if (on.length && on.every(function (s) { return s.hold || s.st === 'paused'; })) { o.st = 'hold'; o.say = 'On hold'; }
    else if (on.length && on.every(function (s) { return s.end; })) { o.st = 'end'; o.say = 'Ends ' + dt(Math.max.apply(null, on.map(function (s) { return s.end; }))); }
    else if (on.length) { o.st = 'on'; o.say = 'Active'; } else if (h && h.on) { o.st = 'on'; o.say = 'Active'; } else if (h && !subs.length) { o.st = 'over'; o.say = 'Stopped'; }
    else if (subs.length) { o.st = 'over'; o.say = 'Ended ' + dt(Math.max.apply(null, subs.map(function (s) { return s.over || s.t; }))); } else { o.st = 'on'; o.say = 'Paid once'; }
    o.live = o.st !== 'over'; on.forEach(function (s) { if (!s.hold && s.st !== 'paused') o.cents += s.every === 'year' ? s.cents / 12 : s.cents; }); if (h && h.on) o.cents += h.every === 'year' ? h.cents / 12 : h.every === 'month' ? h.cents : 0;
    o.got = list.map(function (s) { return got(r, s); }); if (!o.got.length) o.got = [{ t: r.got || 'Website', x: [], web: 1 }]; o.what = o.got.map(function (g) { return g.t; }).concat(o.got.reduce(function (a, g) { return a.concat(g.x); }, [])).filter(function (x, i, a) { return a.indexOf(x) === i; });
    o.price = list.length ? list.map(per).join(', ') : h ? per(h) : ''; o.next = on.map(function (s) { return s.end ? 0 : s.next; }).filter(Boolean).sort()[0] || 0; o.since = Math.min.apply(null, subs.map(function (s) { return s.on; }).concat(h ? [h.since] : [], subs.length || h ? [] : [r.at]));
    o.web = o.got.some(function (g) { return g.web; }) || !!r.link; o.desk = o.what.indexOf('Front Desk') > -1; o.seo = o.what.indexOf('Weekly SEO') > -1; o.paid = (r.pays || []).reduce(function (n, p) { return n + (p[2] === 1 ? p[1] : p[2] === 2 ? -p[1] : 0); }, 0); return o;
  }
  function needs() { /* what he'd want to know first */
    var l = [], now = Date.now();
    D.people.forEach(function (r) {
      var o = see(r), go = '#c=' + r.id, w = r.prog && r.prog.web, sold = r.due ? now - o.since : 0; if (!o.live) return;
      var t = [], n = 9, add = function (k, x) { n = Math.min(n, k); t.push(x); }, bad = (r.pays || []).filter(function (p) { return p[2] === 0; }).pop();
      if (o.st === 'fail') add(0, 'Their card failed. ' + (bad ? usd(bad[1]) : 'It') + ' didn\'t go through.');
      if (r.due && w !== 'live' && now > r.due) add(1, 'It was due live around ' + dt(r.due) + '.');
      else if (r.due && w === 'photos') add(2, sold > 3 * DAY ? 'Still waiting on their logo and photos.' : 'New. Get their logo and photos.');
      else if (r.due && w === 'build' && r.files && sold < 3 * DAY) add(2, 'New. They sent ' + (r.files > 1 ? r.files + ' files' : 'a file') + ', so you can start.');
      else if (r.due && w !== 'live' && r.due - now < 3 * DAY) add(2, 'Goes live around ' + dt(r.due) + '.');
      if (o.desk && r.prog && r.prog.desk === 'call') add(2, 'Set up Front Desk with them.');
      if (o.st === 'end') add(3, 'Canceled. They\'re paid up until ' + dt(Math.max.apply(null, o.on.map(function (s) { return s.end; }))) + '.');
      if (t.length) l.push([n, n < 2 ? 'fail' : n === 3 ? 'end' : 'wait', called(r), t.join(' '), go]);
    });
    D.wait.forEach(function (w) { if (!w.mine && now - w.at < 10 * DAY) l.push([4, 'wait', called(w), 'Got to the pay page ' + dt(w.at) + ' and didn\'t finish.', '#w=' + w.ref]); });
    return l.sort(function (a, b) { return a[0] - b[0]; });
  }

  /* ---- talking to the script ---- */
  function ask(o) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ kind: 'admin', token: key || '' }, o)) }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.out) { leave(); throw new Error('out'); } if (!j) throw new Error('empty'); return j; });
  }
  function load(quiet) {
    if (busy) return; busy = 1; if (quiet) mark('Checking...');
    ask({ do: 'all' }).then(function (j) { if (!j.ok) throw new Error('no'); D = { people: j.people, wait: j.wait, full: j.full }; at = Date.now(); box.set('data', JSON.stringify(D)); busy = 0; draw(); }).catch(function (e) { busy = 0; if (e.message === 'out') return; mark('Couldn\'t reach it.'); if (!D) app.innerHTML = '<div class="app"><div class="l"><h1>Couldn\'t load your customers.</h1><p class="none">Check your internet, then try again.<br><button class="btn" type="button" data-do="again">Try again</button></p></div></div>'; });
  }
  function mark(t) { var e = $('upd'); if (e) e.textContent = t; }
  function say(t) { var e = $('toast'); e.textContent = t; e.classList.add('y'); clearTimeout(say.t); say.t = setTimeout(function () { e.classList.remove('y'); }, 2600); }
  function swap(one) { D.people = D.people.map(function (r) { return r.id === one.id ? one : r; }); box.set('data', JSON.stringify(D)); }
  function send(o, ok) { return ask(o).then(function (j) { if (!j.ok) throw j; if (j.one) swap(j.one); if (ok) say(ok); draw(); return j; }).catch(function (j) { if (j && j.message === 'out') throw j; say(j && j.full ? 'Notes are full. Delete an old one first.' : j && j.live ? 'They\'re still paying. End it on Stripe first.' : 'That didn\'t save. Try again.'); load(); throw j; }); }

  /* ---- signing in ---- */
  function leave() { key = null; D = null; box.set('key'); box.set('data'); $('hd-r').hidden = true; $('menu').hidden = true; enter(); }
  function enter(err) {
    document.body.classList.add('out'); $('hd-r').hidden = true;
    app.innerHTML = step ? '<div class="in"><form id="f-code" novalidate><h1>Check your email</h1><p>If <b>' + E(step.mail) + '</b> is right, your code is in that inbox now. It works for 15 minutes.</p><label class="f code"><span class="vh">Code</span><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="9" placeholder="0000 0000" aria-describedby="er"></label><p class="er" id="er" role="alert">' + E(err || '') + '</p><button class="btn wide" id="go">Sign in</button><div class="two"><button class="link" type="button" data-do="newcode">Send a new code</button><button class="link" type="button" data-do="other">Use another email</button></div></form></div>'
      : '<div class="in"><form id="f-mail" novalidate><h1>Sign in</h1><p>We\'ll email you a code. No password.</p><label class="f"><span>Email</span><input id="mail" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" value="' + E(box.get('mail') || '') + '" aria-describedby="er"></label><p class="er" id="er" role="alert">' + E(err || '') + '</p><button class="btn wide" id="go">Email me a code</button></form></div>';
    var i = $(step ? 'code' : 'mail'); if (matchMedia('(hover:hover)').matches || step) i.focus();
  }
  function wait(b, t) { b.disabled = true; b.dataset.was = b.dataset.was || b.textContent; b.textContent = t; }
  function un(b) { if (b) { b.disabled = false; b.textContent = b.dataset.was || b.textContent; } }
  function getCode(mail) {
    var b = $('go'); wait(b, 'Sending...'); $('er').textContent = '';
    ask({ do: 'code', email: mail }).then(function (j) { if (j.many) { un(b); $('er').textContent = 'That\'s a lot of codes. Use the last one in your inbox, or try again in an hour.'; return; } if (!j.ok) throw j; box.set('mail', mail); step = { mail: mail, id: j.id }; enter(); }).catch(function () { un(b); $('er').textContent = 'That didn\'t send. Try again.'; });
  }
  function got_in(j) { key = j.token; box.set('key', key); step = null; start(); }
  function tryCode() {
    var b = $('go'), c = $('code').value.replace(/\D/g, ''); if (c.length !== 8) { $('er').textContent = 'The code has 8 numbers.'; return; } if (b.disabled) return; wait(b, 'Signing in...'); $('er').textContent = '';
    ask({ do: 'enter', id: step.id, code: c }).then(function (j) { if (j.ok) return got_in(j); un(b); $('code').value = ''; $('code').focus(); $('er').textContent = j.left > 0 ? 'That\'s not the code. ' + j.left + (j.left === 1 ? ' try left.' : ' tries left.') : 'That code ran out. Send a new one.'; }).catch(function () { un(b); $('er').textContent = 'Couldn\'t reach it. Try again.'; });
  }

  /* ---- the page ---- */
  function start() {
    document.body.classList.remove('out'); $('hd-r').hidden = false; try { D = D || JSON.parse(box.get('data') || 'null'); } catch (e) {}
    if (D) draw(); else app.innerHTML = '<div class="app"><div class="l"><div class="load" role="status"><span class="vh">Getting your customers</span><i></i><i></i><i></i><i></i></div></div><div class="p"></div></div>';
    load(true);
  }
  function where() { var m = location.hash.match(/^#(c|w|new)(?:=([\w-]+))?$/); return m ? { v: m[1], id: m[2] || '' } : { v: '', id: '' }; }
  var wide = matchMedia('(min-width:900px)');
  function draw() {
    if (!key || !D) return; var w = where(), a = app.querySelector('.app'); if (!a || !$('l')) { app.innerHTML = '<div class="app"><section class="l" id="l" aria-label="Customers"></section><section class="p" id="p" aria-label="Details" tabindex="-1"></section></div>'; a = app.querySelector('.app'); }
    a.classList.toggle('one', !!w.v); var f = document.activeElement, typing = f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName); if (!(typing && $('l').contains(f))) left(w); else rows(w);
    if (!(typing && $('p').contains(f) && $('p').dataset.k === w.v + w.id)) pane(w);
  }
  function tabs() {
    var P = D.people.map(function (r) { return { r: r, o: see(r) }; }); return { on: P.filter(function (x) { return x.o.live; }), wait: D.wait.slice(), over: P.filter(function (x) { return !x.o.live; }), P: P };
  }
  function left(w) {
    var T = tabs(), n = T.on.length, c = T.on.reduce(function (s, x) { return s + x.o.cents; }, 0), N0 = needs(), show = V.all ? N0 : N0.slice(0, 4);
    $('l').innerHTML = '<div class="sum"><h1>' + (n ? n + (n === 1 ? ' active customer, ' : ' active customers, ') + usd(Math.round(c)) + ' a month' : 'No active customers yet') + '</h1><p><span id="upd">Updated ' + tm(at || Date.now()) + '</span> <button type="button" data-do="again">Refresh</button></p></div>'
      + (show.length ? '<div class="need"><h2>Needs you</h2>' + show.map(function (x) { return '<a href="' + x[4] + '"><i class="dot ' + x[1] + '"></i><b>' + E(x[2]) + '</b><span>' + E(x[3]) + '</span></a>'; }).join('') + (N0.length > 4 ? '<button class="link" type="button" data-do="more">' + (V.all ? 'Show less' : 'Show all ' + N0.length) + '</button>' : '') + '</div>' : '')
      + '<div class="tabs" role="group" aria-label="Which customers">' + [['on', 'Active', T.on.length], ['wait', 'Not paid yet', T.wait.length], ['over', 'Ended', T.over.length]].map(function (t) { return '<button type="button" data-tab="' + t[0] + '" aria-pressed="' + (V.tab === t[0]) + '">' + t[1] + ' ' + t[2] + '</button>'; }).join('') + '</div>'
      + (D.people.length + D.wait.length > 6 ? '<label class="find"><span class="vh">Search</span><input id="q" type="search" placeholder="Search by name, phone or email" value="' + E(V.q) + '"></label>' : '') + '<ul class="rows" id="rows"></ul>' + (D.full > 80 ? '<p class="none">Storage is ' + D.full + '% full. Tell Claude so it gets moved before it fills up.</p>' : '');
    rows(w);
  }
  function rows(w) {
    var T = tabs(), q = V.q.trim().toLowerCase(), hit = function (r) { return [r.biz, r.name, r.tel, r.mail, r.town, r.got].join(' ').toLowerCase().indexOf(q) > -1 || q.replace(/\D/g, '').length > 3 && String(r.tel).replace(/\D/g, '').indexOf(q.replace(/\D/g, '')) > -1; }, h = '';
    if (q || V.tab !== 'wait') { var l = q ? T.P : T[V.tab]; l = l.filter(function (x) { return !q || hit(x.r); }).sort(function (a, b) { return (a.o.st === 'over') - (b.o.st === 'over') || b.o.since - a.o.since; }); h = l.map(function (x) { return '<li><a href="#c=' + x.r.id + '"' + (w.v === 'c' && w.id === x.r.id || wide.matches && !w.v && x === l[0] ? ' aria-current="true"' : '') + '><b>' + E(called(x.r)) + '</b><span class="m">' + E(x.o.price) + '</span><span class="g">' + E(x.o.what.join(' + ')) + '</span><span class="s"><i class="dot ' + x.o.st + '"></i>' + E(x.o.say) + '</span></a></li>'; }).join(''); if (!w.v) V.top = l[0] && l[0].r.id; }
    if (q || V.tab === 'wait') h += T.wait.filter(function (r) { return !q || hit(r); }).sort(function (a, b) { return b.at - a.at; }).map(function (r) { return '<li><a href="#w=' + r.ref + '"' + (w.v === 'w' && w.id === r.ref ? ' aria-current="true"' : '') + '><b>' + E(called(r)) + '</b><span class="m">' + E(r.price) + '</span><span class="g">' + E(r.want || SITES[r.site] || 'Website') + '</span><span class="s"><i class="dot wait"></i>' + (r.mine ? 'Link made ' : 'Left ') + dt(r.at) + '</span></a></li>'; }).join('');
    $('rows').innerHTML = h || '<li class="none">' + (q ? 'Nobody matches that.' : V.tab === 'wait' ? 'Nobody\'s waiting to pay. People who reach the pay page and stop show up here.' : V.tab === 'over' ? 'Nobody has left.' : 'When someone buys, they show up here by themselves.<br><a class="btn" href="#new">Make a pay link</a>') + '</li>';
  }
  function one(id) { return D.people.filter(function (r) { return r.id === id; })[0]; }
  function pane(w) {
    var p = $('p'), k = w.v + w.id, fresh = p.dataset.k !== k, r; if (fresh) { edit = ''; if (w.v !== 'new') N = null; if (w.v !== 'new') made = null; } p.dataset.k = k;
    if (w.v === 'new') p.innerHTML = sale(w.id);
    else if (w.v === 'w') { r = D.wait.filter(function (x) { return x.ref === w.id; })[0]; p.innerHTML = r ? waiting(r) : gone('They\'re not waiting anymore', 'If they paid, they\'re under Active now.'); }
    else { r = w.v === 'c' ? one(w.id) : one(V.top); p.innerHTML = r ? person(r) : w.v === 'c' ? gone('That customer isn\'t here', 'They may have been removed.') : '<h1>Your first sale starts here.</h1><p class="none">Make a pay link, text it to them, and they show up here as soon as they pay.<br><a class="btn" href="#new">Make a pay link</a></p>'; }
    if (fresh) { p.scrollTop = 0; if (!wide.matches && w.v) scrollTo(0, 0); }
  }
  function gone(a, b) { return back() + '<h1>' + a + '.</h1><p class="none">' + b + '</p>'; }
  function back() { return '<a class="back" href="#"><svg width="9" height="15" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.500 1.500 1.500 7.500l6 6"/></svg>All customers</a>'; }
  function tel(t) { return String(t || '').replace(/[^\d+]/g, ''); }
  function reach(r) { return r.tel || r.mail ? '<div class="act">' + (r.tel ? '<a class="btn sm" href="tel:' + E(tel(r.tel)) + '">Call</a><a class="btn sm line" href="sms:' + E(tel(r.tel)) + '">Text</a>' : '') + (r.mail ? '<a class="btn sm line" href="mailto:' + E(r.mail) + '">Email</a>' : '') + '</div>' : ''; }
  function fact(a, b, bad) { return b ? '<div><dt>' + a + '</dt><dd' + (bad ? ' class="bad"' : '') + '>' + E(b) + '</dd></div>' : ''; }
  function seg(name, list, now) { return '<div class="seg' + (list.length > 3 ? ' four' : '') + '" role="group">' + list.map(function (x) { return '<button type="button" data-set="' + name + '" data-to="' + x[0] + '" aria-pressed="' + (now === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function said(l) { l = (l || []).filter(function (s) { return !/^(Picked from the Marketplace|ADDED): /.test(s); }); return l.length ? '<div class="card"><h2>What they told us at checkout</h2><dl class="said">' + l.map(function (s) { var i = s.indexOf(': '); return '<div><dt>' + E(i > 0 ? s.slice(0, i).replace(/^TO PRICE ON A CALL$/, 'To price on a call') : 'Note') + '</dt><dd>' + E(i > 0 ? s.slice(i + 2) : s) + '</dd></div>'; }).join('') + '</dl></div>' : ''; }

  function person(r) {
    var o = see(r), h = r.hand, cus = (r.cus || [])[0], bad = (r.pays || []).filter(function (p) { return p[2] === 0; }), late = r.due && r.prog.web !== 'live' && Date.now() > r.due, plans = (o.on.length ? o.on : o.subs.slice(-1)), con = plans.filter(function (s) { return s.plan && s.every !== 'year' && !/^(front|seo)$/.test(s.plan); })[0], pays = (r.pays || []).slice().reverse();
    return back() + '<div class="top"><div><h1>' + E(called(r)) + '</h1><p>' + E([r.biz ? r.name : '', r.town].filter(Boolean).join(', ')) + '</p></div><span class="st ' + o.st + '"><i class="dot ' + o.st + '"></i>' + E(o.say) + '</span></div>' + reach(r)
      + '<div class="card"><h2>What they have</h2>' + (plans.length ? plans.map(function (s) { var g = got(r, s); return '<div class="buy"><div><b>' + E(g.t) + '</b>' + (g.x.length ? '<span>With ' + E(and(g.x)) + '</span>' : '') + '</div><strong>' + per(s) + '</strong></div>'; }).join('') : '<div class="buy"><div><b>' + E(r.got || 'Website') + '</b></div><strong>' + (h ? per(h) : '') + '</strong></div>')
      + '<dl class="facts">' + fact('Bought', dt(o.since, 1)) + (o.st === 'over' ? '' : o.st === 'end' ? fact('Paid up until', dt(Math.max.apply(null, o.on.map(function (s) { return s.end; })), 1)) : fact(o.st === 'fail' ? 'Card failed' : 'Next payment', o.st === 'fail' ? bad.length ? dt(bad[bad.length - 1][0] * 1000) : 'Yes' : o.next ? dt(o.next) : '', o.st === 'fail')) + (con && o.live ? fact('12 months are up', dt(plus(con.on, 12), 1)) : '') + (o.paid ? fact('Paid you so far', usd(o.paid)) : '') + '</dl>'
      + '<div class="two-b">' + (cus ? '<a class="btn sm" href="' + STRIPE + 'customers/' + E(cus) + '" target="_blank" rel="noopener noreferrer">Open on Stripe</a>' : '') + (o.live && !(o.desk && o.seo) ? '<a class="btn sm line" href="#new=' + r.id + '">Sell them more</a>' : '') + (h && !o.subs.length ? '<button class="btn sm line" type="button" data-do="stop">' + (h.on ? 'They stopped paying' : 'They\'re paying again') + '</button>' : '') + '</div>'
      + '<p class="foot">' + (cus ? 'Cancel, refund or change their plan on Stripe. This page updates by itself.' : 'They don\'t pay on Stripe, so you keep this one up to date.') + '</p></div>'
      + (o.web || o.desk ? '<div class="card"><h2>Where it stands</h2>' + (o.web ? (o.desk ? '<p class="sub">Website</p>' : '') + seg('web', WEB, r.prog.web || 'live') + (r.due && r.prog.web !== 'live' ? '<p class="foot">' + (late ? 'It was due live around ' + dt(r.due) + '.' : 'They were told it goes live around ' + dt(r.due) + '.') + '</p>' : '') : '') + (o.desk ? '<p class="sub">Front Desk</p>' + seg('desk', DESK, r.prog.desk || 'on') : '')
        + (o.web ? '<form class="row" data-f="link"><label class="f"><span>Their web address</span><input name="link" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="theirwebsite.com" value="' + E((r.link || '').replace(/^https?:\/\//, '')) + '"></label><button class="btn line">Save</button></form>' + (/^https?:\/\//.test(r.link || '') ? '<p class="foot"><a href="' + E(r.link) + '" target="_blank" rel="noopener noreferrer">Open their website</a></p>' : '') : '') + '</div>' : '')
      + '<div class="card"><h2>Notes</h2>' + ((r.notes || []).length ? '<ul class="notes">' + r.notes.slice().reverse().map(function (n) { return '<li><p>' + E(n.x) + '</p><small>' + dt(n.t) + ', ' + tm(n.t) + '<button type="button" data-drop="' + n.t + '">Delete</button></small></li>'; }).join('') + '</ul>' : '') + '<label><span class="vh">New note</span><textarea class="ta" id="note" maxlength="1200" placeholder="Call after 4. Wants the blue one."></textarea></label><button class="btn sm" type="button" data-do="note">Save note</button></div>'
      + (pays.length ? '<div class="card"><h2>Payments</h2><ul class="pays">' + pays.slice(0, V.pays === r.id ? 99 : 6).map(function (p) { return '<li><b>' + dt(p[0] * 1000, 1) + '</b>' + (p[2] === 2 ? '-' : '') + usd(p[1]) + '<span' + (p[2] === 0 ? ' class="bad"' : '') + '>' + (p[2] === 1 ? 'Paid' : p[2] === 0 ? 'Failed' : 'Given back') + '</span></li>'; }).join('') + '</ul>' + (pays.length > 6 && V.pays !== r.id ? '<button class="link" type="button" data-do="pays">Show all ' + pays.length + '</button>' : '') + '</div>' : '')
      + said(r.said)
      + '<div class="card"><h2>Their details</h2>' + (edit === r.id ? details(r) : '<dl class="said">' + [['Business', r.biz], ['Name', r.name], ['Phone', r.tel], ['Email', r.mail], ['Town', r.town], ['What they do', r.what], ['Order number', r.ref], ['Files at checkout', r.files ? r.files + ', in your inbox' : '']].filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + E(x[1]) + '</dd></div>'; }).join('') + '</dl><div class="two-b"><button class="btn sm line" type="button" data-do="edit">Edit</button></div>') + '</div>'
      + (!o.live ? '<p class="fin"><button class="link red" type="button" data-do="drop">Remove from the list</button></p>' : '');
  }
  function field(n, t, v, x) { return '<label class="f' + (x && x.w ? ' w' : '') + '"><span>' + t + '</span><input name="' + n + '" value="' + E(v || '') + '"' + (x && x.t ? ' type="' + x.t + '"' : '') + (x && x.m ? ' inputmode="' + x.m + '"' : '') + (x && x.p ? ' placeholder="' + E(x.p) + '"' : '') + ' autocomplete="off"></label>'; }
  function details(r) {
    var h = r.hand && !Object.keys(r.subs || {}).length ? r.hand : null, own = !r.site && !Object.keys(r.subs || {}).some(function (k) { return /^(front|seo)$/.test(r.subs[k].plan); });
    return '<form data-f="who" class="grid">' + field('biz', 'Business', r.biz) + field('name', 'Name', r.name) + field('tel', 'Phone', r.tel, { t: 'tel' }) + field('mail', 'Email', r.mail, { t: 'email' }) + field('town', 'Town', r.town) + field('what', 'What they do', r.what) + (own ? field('got', 'What they have', r.got, { w: 1, p: 'Tattoo website' }) : '') + (h ? money(h) : '') + '<div class="two-b w"><button class="btn sm">Save</button><button class="btn sm line" type="button" data-do="unedit">Cancel</button></div></form>';
  }
  function money(h) { var d = new Date(h.since || Date.now()), iso = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); return field('cents', 'They pay', h.cents ? h.cents / 100 : '', { m: 'decimal', p: '50' }) + '<label class="f"><span>How often</span><select name="every">' + [['month', 'Every month'], ['year', 'Every year'], ['once', 'One time']].map(function (x) { return '<option value="' + x[0] + '"' + (h.every === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' + '<label class="f w"><span>Since</span><input name="since" type="date" value="' + iso + '"></label>'; }

  function waiting(r) {
    var url = r.mine ? r.url : r.url ? r.url + '?client_reference_id=' + r.ref + (r.site ? '_' + r.site : '') + (r.mail ? '&prefilled_email=' + encodeURIComponent(r.mail) : '') : '';
    return back() + '<div class="top"><div><h1>' + E(called(r)) + '</h1><p>' + E(r.biz ? r.name : '') + '</p></div><span class="st"><i class="dot wait"></i>Not paid yet</span></div>' + reach(r)
      + '<div class="card"><h2>' + (r.mine ? 'What you\'re selling them' : 'What they were buying') + '</h2><div class="buy"><div><b>' + E(r.want || SITES[r.site] || 'Website') + '</b></div><strong>' + E(r.price) + '</strong></div><dl class="facts">' + fact(r.mine ? 'You made the link' : 'Got to the pay page', dt(r.at) + ', ' + tm(r.at)) + '</dl></div>' + (url ? '<div class="card"><h2>' + (r.mine ? 'Their pay link' : 'Send them the pay link again') + '</h2>' + share(r, url) + '</div>' : '') + said(r.said) + '<p class="fin"><button class="link red" type="button" data-do="dropw">Remove from the list</button></p>';
  }
  function thing(w) { w = and(String(w || 'website').split(' + ')); return /^(Custom Rent|Front Desk|Weekly SEO)/.test(w) ? w : low(w); }
  function share(r, url) {
    var t = 'Hi' + (first(r.name) ? ' ' + first(r.name) : '') + ', here\'s the link to pay for your ' + thing(r.want) + ': ' + url;
    return '<p class="url" id="url">' + E(url) + '</p><div class="two-b">' + (r.tel ? '<a class="btn sm" href="sms:' + E(tel(r.tel)) + '?&body=' + encodeURIComponent(t) + '">Text it</a>' : '') + '<button class="btn sm' + (r.tel ? ' line' : '') + '" type="button" data-do="copy">Copy</button>' + (r.mail ? '<a class="btn sm line" href="mailto:' + E(r.mail) + '?subject=' + encodeURIComponent('Your Hexara pay link') + '&body=' + encodeURIComponent(t) + '">Email it</a>' : '') + '</div><p class="foot">When they pay, they move to Active by themselves and get the thank-you email.</p>';
  }

  /* ---- new sale ---- */
  var SELL = [['basic', '', 'Website from scratch'], ['basic', 'roof', 'Roofing website'], ['basic', 'yard', 'Landscaping website'], ['basic', 'remodel', 'Remodeling website'], ['basic', 'barber', 'Barbershop website'], ['food', 'food', 'Restaurant website'], ['hair', 'hair', 'Salon website'], ['gym', 'gym', 'Gym website'], ['car', 'car', 'Car detailing website'], ['rent', 'rent', 'Custom Rent Platform'], ['front', '', 'Front Desk only'], ['seo', '', 'Weekly SEO only']];
  function cost(n, y) { var s = SELL[n.i]; return s[0] === 'seo' ? HXA.google[y ? 'y' : 'm'] : HXU.sum(s[0], n.x, y); }
  function wants(n) { var s = SELL[n.i]; return [s[0] === 'front' ? 'Front Desk' : s[0] === 'seo' ? 'Weekly SEO' : s[1] ? SITES[s[1]] : 'Website'].concat(n.x.map(function (a) { return a === 'book' ? 'Booking built in' : HXA[a].n; })).join(' + '); }
  function sale(id) {
    var r = id && one(id); if (!N || N.id !== id) { N = { id: id, i: r ? see(r).desk ? 11 : 10 : 0, x: [], y: 0, hand: 0, w: r ? { biz: r.biz, name: r.name, tel: r.tel, mail: r.mail } : {} }; made = null; }
    if (made) return back() + '<h1>Here\'s their pay link.</h1><div class="card"><div class="buy"><div><b>' + E(made.want) + '</b><span>' + E(called(made)) + '</span></div><strong>' + E(made.price) + '</strong></div></div><div class="card"><h2>Send it to them</h2>' + share(made, made.url) + '</div><p class="fin"><button class="link" type="button" data-do="again-new">Make another one</button></p>';
    var s = SELL[N.i], web = s[0] !== 'front' && s[0] !== 'seo', y = N.y, f = y ? 'y' : 'm', o = r && see(r), opts = SELL.map(function (x, i) { return o && (i === 10 && o.desk || i === 11 && o.seo) ? '' : '<option value="' + i + '"' + (i === N.i ? ' selected' : '') + '>' + x[2] + ', ' + HXU.usd(x[0] === 'seo' ? HXA.google[f] : HXU.mo(x[0], y)) + '</option>'; }).join('');
    var tick = function (k, t, c) { return '<label class="opt"><b>' + t + '</b><span>' + c + '</span><input type="checkbox" data-x="' + k + '"' + (k === 'year' ? N.y ? ' checked' : '' : N.x.indexOf(k) > -1 ? ' checked' : '') + '></label>'; };
    return back() + '<h1>' + (r ? 'Sell ' + E(called(r)) + ' more.' : N.hand ? 'Add a customer.' : 'New sale.') + '</h1><p class="none" style="padding:6px 0 0">' + (N.hand ? 'For someone who pays you another way, not on Stripe.' : 'Pick what they\'re getting. You\'ll have a Stripe pay link to text them.') + '</p><form data-f="' + (N.hand ? 'hand' : 'sale') + '" novalidate>'
      + (r ? '' : '<div class="card"><h2>Who is it?</h2><div class="grid">' + field('biz', 'Business', N.w.biz) + field('name', 'Name', N.w.name) + field('tel', 'Phone', N.w.tel, { t: 'tel' }) + field('mail', 'Email', N.w.mail, { t: 'email' }) + '</div></div>')
      + (N.hand ? '<div class="card"><h2>What do they have?</h2><div class="grid">' + field('got', 'What it is', '', { w: 1, p: 'Contractor website' }) + money({ every: 'month' }) + '</div></div><p class="er" id="er" role="alert"></p><button class="btn wide" id="go">Add them</button>'
        : '<div class="card"><h2>What are they getting?</h2><label class="f" style="margin-top:0"><span class="vh">Website or plan</span><select id="pick">' + opts + '</select></label><div style="margin-top:8px">' + (web ? (s[1] === 'barber' ? tick('book', 'Booking built in', '+' + HXU.usd(HXA.book[f])) : '') + tick('google', 'Weekly SEO', '+' + HXU.usd(HXA.google[f])) + tick('front', 'Front Desk', '+' + HXU.usd(HXA.front[f])) : '') + tick('year', 'Pay the whole year now', '20% off') + '</div><div class="tot"><span>They pay</span><b>' + price() + '</b></div>' + (s[0] === 'rent' ? '<p class="warn">Is the landlord in Massachusetts? Don\'t send this one yet. The state wants 6.25% sales tax on it, and you\'re not registered to collect it.</p>' : '') + '</div><p class="er" id="er" role="alert"></p><button class="btn wide" id="go">Make the pay link</button>')
      + (r ? '' : '<p class="fin"><button class="link" type="button" data-do="hand">' + (N.hand ? 'They pay on Stripe' : 'They don\'t pay on Stripe? Add them here') + '</button></p>') + '</form>';
  }
  function price() { return N.y ? HXU.usd(cost(N, 1) * 12) + ' for the year' : HXU.usd(cost(N, 0)) + ' a month'; }
  function vals(f) { var o = {}; [].forEach.call(f.elements, function (e) { if (e.name) o[e.name] = e.value.trim(); }); return o; }
  function hand(v) { return { cents: Math.round(parseFloat(String(v.cents).replace(/[$,\s]/g, '')) * 100) || 0, every: v.every, since: v.since ? new Date(v.since + 'T12:00:00').getTime() : Date.now(), on: 1 }; }
  function redo() { var y = $('p').scrollTop, a = document.activeElement, k = a && (a.id ? '#' + a.id : a.dataset && a.dataset.x ? '[data-x="' + a.dataset.x + '"]' : ''); pane(where()); $('p').scrollTop = y; if (k) { var e = $('p').querySelector(k); if (e) e.focus({ preventScroll: true }); } }

  /* ---- taps ---- */
  document.addEventListener('click', function (e) {
    var m = $('menu'); if (e.target.closest('#me')) { m.hidden = !m.hidden; $('me').setAttribute('aria-expanded', String(!m.hidden)); return; } if (!m.hidden && !e.target.closest('#menu')) { m.hidden = true; $('me').setAttribute('aria-expanded', 'false'); }
    var b = e.target.closest('button'), w = where(), r = D && (w.v === 'c' ? one(w.id) : !w.v ? one(V.top) : null), d; if (!b) return; d = b.dataset;
    if (d.tab) { V.tab = d.tab; V.q = ''; left(w); if (wide.matches && !w.v) pane(w); $('l').querySelector('[data-tab="' + d.tab + '"]').focus({ preventScroll: true }); return; }
    if (d.set && r) { if (r.prog[d.set] === d.to) return; var s = {}; s[d.set] = d.to; r.prog[d.set] = d.to; draw(); var x = $('p').querySelector('[data-set="' + d.set + '"][data-to="' + d.to + '"]'); if (x) x.focus({ preventScroll: true }); send({ do: 'set', id: r.id, set: { prog: s } }, 'Saved').catch(function () {}); return; }
    if (d.drop && r) { if (!sure(b)) return; send({ do: 'note', id: r.id, drop: +d.drop }, 'Note deleted').catch(function () {}); return; }
    switch (d.do) {
      case 'again': load(true); break;
      case 'more': V.all = !V.all; left(w); break;
      case 'out': case 'outall': wait(b, 'Signing out...'); ask({ do: 'out', every: d.do === 'outall' }).catch(function () {}).then(function () { un(b); step = null; location.hash = ''; leave(); }); break;
      case 'newcode': getCode(step.mail); break;
      case 'other': step = null; enter(); break;
      case 'note': var t = $('note').value.trim(); if (!t) { $('note').focus(); return; } wait(b, 'Saving...'); send({ do: 'note', id: r.id, text: t }, 'Note saved').then(function () { redo(); }, function () { un(b); }); $('note').blur(); break;
      case 'pays': V.pays = r.id; redo(); break;
      case 'edit': edit = r.id; redo(); break;
      case 'unedit': edit = ''; redo(); break;
      case 'stop': send({ do: 'set', id: r.id, set: { hand: Object.assign({}, r.hand, { on: r.hand.on ? 0 : 1 }) } }, 'Saved').catch(function () {}); break;
      case 'drop': if (!sure(b)) return; send({ do: 'drop', id: r.id }).then(function () { D.people = D.people.filter(function (x) { return x !== r && x.id !== r.id; }); box.set('data', JSON.stringify(D)); say('Removed'); location.hash = ''; draw(); }, function () {}); break;
      case 'dropw': if (!sure(b)) return; send({ do: 'drop', ref: w.id }).then(function () { D.wait = D.wait.filter(function (x) { return x.ref !== w.id; }); box.set('data', JSON.stringify(D)); say('Removed'); location.hash = ''; draw(); }, function () {}); break;
      case 'copy': var u = $('url').textContent; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { say('Copied'); }, function () { var g = document.createRange(); g.selectNodeContents($('url')); getSelection().removeAllRanges(); getSelection().addRange(g); say('Press and hold it to copy'); }); break;
      case 'again-new': N = null; made = null; redo(); break;
      case 'hand': keepWho(); N.hand = N.hand ? 0 : 1; redo(); break;
    }
  });
  function sure(b) { if (b.dataset.sure) return true; b.dataset.sure = 1; var t = b.textContent; b.textContent = 'Tap again to ' + low(t); setTimeout(function () { delete b.dataset.sure; b.textContent = t; }, 3500); return false; }
  function keepWho() { var f = $('p').querySelector('form'); if (f && f.elements.biz) { var v = vals(f); N.w = { biz: v.biz, name: v.name, tel: v.tel, mail: v.mail }; } }
  document.addEventListener('change', function (e) {
    var t = e.target; if (t.id === 'pick') { keepWho(); N.i = +t.value; N.x = N.x.filter(function (a) { return SELL[N.i][0] !== 'front' && SELL[N.i][0] !== 'seo' && (a !== 'book' || SELL[N.i][1] === 'barber'); }); redo(); }
    else if (t.dataset.x) { keepWho(); if (t.dataset.x === 'year') N.y = t.checked ? 1 : 0; else N.x = ['book', 'google', 'front'].filter(function (a) { return a === t.dataset.x ? t.checked : N.x.indexOf(a) > -1; }); redo(); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { V.q = e.target.value; rows(where()); }
    if (e.target.id === 'code') { var c = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = c.length > 4 ? c.slice(0, 4) + ' ' + c.slice(4) : c; if (c.length === 8) tryCode(); }
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, v = vals(f), w = where(), r = D && (w.v === 'c' ? one(w.id) : !w.v ? one(V.top) : null), b = f.querySelector('button:not([type=button])');
    if (f.id === 'f-mail') { var m = $('mail').value.trim(); if (!/^\S+@\S+\.\S+$/.test(m)) { $('er').textContent = 'Type your email.'; $('mail').focus(); return; } getCode(m); return; } if (f.id === 'f-code') return tryCode();
    if (f.dataset.f === 'link') { wait(b, 'Saving...'); document.activeElement.blur(); send({ do: 'set', id: r.id, set: { link: v.link } }, 'Saved').catch(function () { un(b); }); return; }
    if (f.dataset.f === 'who') { var s = v; if (v.every) { s = { biz: v.biz, name: v.name, tel: v.tel, mail: v.mail, town: v.town, what: v.what, got: v.got, hand: Object.assign(hand(v), { on: r.hand.on }) }; } wait(b, 'Saving...'); document.activeElement.blur(); send({ do: 'set', id: r.id, set: s }, 'Saved').then(function () { edit = ''; redo(); }, function () { un(b); }); return; }
    if (f.dataset.f === 'hand') { if (!v.biz && !v.name) { $('er').textContent = 'Put in a business or a name.'; f.elements.biz.focus(); return; } if (v.cents === '' || isNaN(parseFloat(v.cents.replace(/[$,\s]/g, '')))) { $('er').textContent = 'Put in what they pay.'; f.elements.cents.focus(); return; } wait(b, 'Adding...'); ask({ do: 'add', who: v, hand: hand(v) }).then(function (j) { if (!j.ok) throw j; D.people.push(j.one); box.set('data', JSON.stringify(D)); N = null; V.tab = 'on'; say('Added'); location.hash = '#c=' + j.one.id; }).catch(function () { un(b); $('er').textContent = 'That didn\'t save. Try again.'; }); return; }
    if (f.dataset.f === 'sale') {
      keepWho(); var who = N.w, x = SELL[N.i], url = x[0] === 'seo' ? HXL.pay.seo[N.y] : HXL.of(x[0], N.x, N.y); if (!who.biz && !who.name) { $('er').textContent = 'Put in a business or a name.'; f.elements.biz.focus(); return; } if (who.mail && !/^\S+@\S+\.\S+$/.test(who.mail)) { $('er').textContent = 'Check their email.'; if (f.elements.mail) f.elements.mail.focus(); return; }
      wait(b, 'Making it...'); ask({ do: 'link', cust: N.id || '', pick: x[1], want: wants(N), price: price(), url: url, who: who }).then(function (j) { if (!j.ok) throw j; made = j.link; D.wait.push(j.link); box.set('data', JSON.stringify(D)); left(where()); pane(where()); $('p').scrollTop = 0; if (!wide.matches) scrollTo(0, 0); }).catch(function (j) { if (j && j.message === 'out') return; un(b); $('er').textContent = 'That didn\'t work. Try again.'; });
    }
  });
  addEventListener('hashchange', function () { if (location.hash.indexOf('#in=') === 0) return byLink(); draw(); if (key && D && !wide.matches && !where().v) scrollTo(0, V.y || 0); });
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#c="],a[href^="#w="],a[href="#new"]'); if (a && !wide.matches && !where().v) V.y = scrollY; }, true);
  wide.addEventListener('change', draw);
  addEventListener('visibilitychange', function () { if (!document.hidden && key && Date.now() - at > 15e3) load(true); }); /* back from Stripe: see what changed */
  setInterval(function () { if (!document.hidden && key && Date.now() - at > 3e5) load(); }, 6e4);

  /* ---- the button in the email ---- */
  function byLink() {
    var l = location.hash.slice(4); history.replaceState(null, '', location.pathname); if (key) return start(); step = null; app.innerHTML = '<div class="in"><form><h1>Signing you in...</h1></form></div>';
    ask({ do: 'enter', link: l }).then(function (j) { if (j.ok) got_in(j); else enter('That button ran out. Get a new code.'); }).catch(function () { enter('Couldn\'t reach it. Try again.'); });
  }
  if (location.hash.indexOf('#in=') === 0) byLink(); else if (key) start(); else enter();
})();
