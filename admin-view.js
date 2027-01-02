/* Leads, narrowed down: by trade, town, website and calls. He can save that as a view, pick a bunch of people, and do one thing to all of them. */
window.HXVIEW = (A) => {
  'use strict';
  const { h, Raw, ic, IC, U, one, box, send, say, open, shut, go, draw, glide, load, swap, change, keepCopy, csv, top, pick, dayBox, dayOf, workday, called, full, on, NOW, worth, last, s, ACT, SEND, SHEET, X, X2, X4 } = A;
  Object.assign(IC, { down: 'M12 4v11M7 10.500l5 5 5-5M5 20h14', back2: 'M9 5 4.500 9.500 9 14M4.500 9.500H14a5.250 5.250 0 0 1 0 10.500h-3' });

  /* ---- what they do: what it says they do, then their name. The first one that fits wins. ---- */
  const TRADE = [[/barber/i, 'Barbershops'], [/tattoo/i, 'Tattoo shops'], [/paint/i, 'Painters'], [/roof/i, 'Roofers'], [/landscap|lawn|mason|hardscape|\btree\b/i, 'Landscapers'], [/plumb|heat|hvac|cooling|electric/i, 'Plumbing and heating'], [/remodel|carpent|construct|contractor|basement|builder/i, 'Remodelers'], [/detail/i, 'Detail shops'], [/salon|hair|nail|spa\b|groom/i, 'Salons and groomers'], [/pizza|restaurant|cafe|\bdeli\b|cake|baker/i, 'Restaurants and bakeries'], [/charter|\btours?\b|boat/i, 'Charters and tours'], [/clean|junk|septic|\bpools?\b|\bpest\b/i, 'Cleaning, junk and pools'], [/auto ?body|collision|\bauto\b|mechanic/i, 'Auto body'], [/fence|paving|driveway|garage door|\bglass\b|locksmith/i, 'Fences, driveways and doors'], [/kitchens? (and|&) bath/i, 'Remodelers']], REST = 'Everything else';
  const fit = (t) => t && (TRADE.find((y) => y[0].test(t)) || [])[1], trade = (r, none) => fit(r.what) || fit(r.biz) || (none ? '' : REST), state = (r) => (String(r.town || '').match(/,\s*([A-Z]{2})\b/) || [])[1] || '', STATE = { MA: 'Massachusetts', RI: 'Rhode Island', CT: 'Connecticut', NH: 'New Hampshire' }, site = (r) => X2.kind(r), rang = (r) => r.log.reduce((n, x) => n + (x[1] === 'call' ? 1 : 0), 0);

  /* ---- the four ways to narrow it down, and the order ---- */
  const SITE = { n: 'No website', no: 'Nothing online', soc: 'Only Instagram or Facebook', book: 'Only a booking page', yes: 'Has a website' }, DID = { 0: 'Not called yet', 1: 'Called once', 2: 'Called 2 or more times', op: 'Opened the website you sent', e2: '2 emails, no answer' }, SORT = { '': 'Best first', wait: 'Waiting the longest', new: 'Newest', pay: 'Pays the most', name: 'A to Z', town: 'By town' };
  const mail2 = (r) => !r.no && r.log.filter((x) => x[1] === 'email').length > 1 && !r.log.some((x) => /^(got|call|text)$/.test(x[1])); // they've heard from him twice by email, and nobody's called
  const F = {
    tr: ['Any trade', (r, v) => trade(r) === v], tn: ['Any town', (r, v) => v.charAt(0) === '~' ? state(r) === v.slice(1) : r.town === v],
    wb: ['Any website', (r, v) => { const k = site(r); return v === 'n' ? /^(no|soc|book)$/.test(k) : k === v; }], tm: ['Any calls', (r, v) => v === 'e2' ? mail2(r) : v === 'op' ? !!r.op : v === '2' ? rang(r) > 1 : rang(r) === +v]
  }, KEYS = Object.keys(F), lastCall = (r) => { const x = last(r, /^call$/); return x ? x[0] : 0; };
  const BY = { wait: (a, b) => lastCall(a) - lastCall(b) || a.at - b.at, new: (a, b) => b.at - a.at, pay: (a, b) => worth(b) - worth(a), name: (a, b) => called(a).localeCompare(called(b)), town: (a, b) => (a.town || '~').localeCompare(b.town || '~') || called(a).localeCompare(called(b)) };
  const mem = { get: () => { try { return JSON.parse(sessionStorage.getItem('hxa-vf')) || {}; } catch { return {}; } }, set: () => { try { sessionStorage.setItem('hxa-vf', JSON.stringify({ f: U.vf, p: U.pile || '', g: U.gr || '' })); } catch { /* it just starts over */ } } }; // still there after the page gets a new version
  { const m = mem.get(); U.vf = m.f || {}; if (m.p) U.pile = m.p; if (m.g) U.gr = m.g; }
  const has = (f) => KEYS.some((k) => f[k]), fits = (r, f, skip) => KEYS.every((k) => k === skip || !f[k] || F[k][1](r, f[k])) && (!f.gr || skip === 'gr' || r.tr === f.gr), now1 = () => ({ ...U.vf, gr: U.gr || '' }), narrowed = () => has(U.vf) || !!U.gr;
  const use = (l) => { const f = now1(), x = l.filter((r) => fits(r, f)); return U.vf.so && BY[U.vf.so] ? x.slice().sort(BY[U.vf.so]) : x; };

  /* ---- views he saved ---- */
  const views = () => (A.D.set || {}).vw || [], same = (v) => v.p === (U.pile || 'go') && [...KEYS, 'gr', 'so'].every((k) => (v.f[k] || '') === (now1()[k] || '')), cur = () => views().find(same) || null, inPile = (p) => p === 'go' ? A.callq().go : A.D.people.filter((r) => X.pile(r) === p), size = (v) => inPile(v.p).filter((r) => fits(r, v.f)).length;
  const put = (l) => { A.D.set = { ...A.D.set, vw: l }; keepCopy(); draw(); return send({ do: 'pref', vw: l }); };
  function sayIt(f) { // "Barbershops in Attleboro, no website"
    const a = f.tr || '', t = f.tn ? f.tn.charAt(0) === '~' ? STATE[f.tn.slice(1)] || f.tn.slice(1) : f.tn.replace(/, [A-Z]{2}$/, '') : '', low1 = (x) => x.charAt(0).toLowerCase() + x.slice(1), l = [f.gr ? `${f.gr} tier` : '', f.wb ? low1(SITE[f.wb] || '') : '', f.tm ? low1(DID[f.tm] || '') : ''].filter(Boolean), b = a && t ? `${a} in ${t}` : a || t; const x = [b, ...l].filter(Boolean).join(', '); return x.charAt(0).toUpperCase() + x.slice(1);
  }
  const chips = () => { const l = views(), c = cur(); return l.length ? h`<div class="vw-v" data-k="vv" role="group" aria-label="Your views">${l.map((v) => h`<button type="button" data-k="${v.id}" data-do="vwgo" data-to="${v.id}" aria-pressed="${String(v === c)}">${v.n} <b>${size(v)}</b></button>`)}</div>` : ''; };

  /* ---- the row under the piles ---- */
  function bar(all1, l, at) { // all1: the whole pile. l: what's left of it
    const f = now1(), box1 = (k, name, opts) => h`<label class="vw-s${f[k] ? ' on' : ''}" data-k="${k}"><span class="vh">${name}</span><select data-vf="${k}"><option value="">${F[k][0]}</option>${opts}</select></label>`, opt = (k, v, t, n) => h`<option value="${v}"${f[k] === v ? new Raw(' selected') : ''}>${t} (${n})</option>`;
    const tally = (k, g) => { const o = {}; all1.forEach((r) => { if (!fits(r, f, k)) return; const v = g(r); if (v) o[v] = (o[v] || 0) + 1; }); if (f[k] && !o[f[k]]) o[f[k]] = 0; return o; }, big = (o) => Object.entries(o).sort((a, b) => (a[0] === REST) - (b[0] === REST) || b[1] - a[1] || a[0].localeCompare(b[0]));
    const tr = tally('tr', (r) => trade(r)), tn = tally('tn', (r) => r.town), st = tally('tn', (r) => state(r) && '~' + state(r)), wb = tally('wb', site), tm = tally('tm', (r) => String(Math.min(2, rang(r)))), opened = all1.filter((r) => r.op && fits(r, f, 'tm')).length, twice = all1.filter((r) => mail2(r) && fits(r, f, 'tm')).length; delete tn[f.tn && f.tn.charAt(0) === '~' ? f.tn : '']; Object.keys(st).forEach((k) => { if (k.charAt(0) !== '~') delete st[k]; });
    const bare = (wb.no || 0) + (wb.soc || 0) + (wb.book || 0), c = cur(), n = l.filter((r) => U.pk.has(r.id)).length;
    return h`<div class="vw-f" data-k="vf"><label class="ck vw-all" data-k="all"><input type="checkbox" data-pkall="1"${n && n === l.length ? new Raw(' checked') : ''}><i>${ic('check', 15)}</i><span>${n ? `${n} picked` : l.length ? 'Pick all' : 'Nobody'}</span></label>
      ${box1('tr', 'Trade', big(tr).map((x) => opt('tr', x[0], x[0], x[1])))}${box1('tn', 'Town', [...(Object.keys(st).length > 1 || f.tn && f.tn.charAt(0) === '~' ? big(st).map((x) => opt('tn', x[0], 'All of ' + (STATE[x[0].slice(1)] || x[0].slice(1)), x[1])) : []), ...big(tn).map((x) => opt('tn', x[0], x[0], x[1]))])}
      ${box1('wb', 'Website', [...(bare || f.wb === 'n' ? [opt('wb', 'n', SITE.n, bare)] : []), ...['no', 'soc', 'book', 'yes'].filter((k) => wb[k] || f.wb === k).map((k) => opt('wb', k, SITE[k], wb[k] || 0))])}${box1('tm', 'Calls so far', [...['0', '1', '2'].filter((k) => tm[k] || f.tm === k).map((k) => opt('tm', k, DID[k], tm[k] || 0)), ...(opened || f.tm === 'op' ? [opt('tm', 'op', DID.op, opened)] : []), ...(twice || f.tm === 'e2' ? [opt('tm', 'e2', DID.e2, twice)] : [])])}
      <label class="vw-s so${U.vf.so ? ' on' : ''}" data-k="so"><span class="vh">Order</span><select data-vf="so">${Object.entries(SORT).map(([k, t]) => h`<option value="${k}"${(U.vf.so || '') === k ? new Raw(' selected') : ''}>${k || at === 'go' ? t : 'Usual order'}</option>`)}</select></label>
      ${narrowed() || U.vf.so ? h`<p class="vw-n" data-k="n">${narrowed() ? h`<b>${l.length}</b> of ${all1.length}` : ''}</p><button class="lk" type="button" data-k="cl" data-do="vwclear">Clear</button>${c ? h`<button class="lk" type="button" data-k="dl" data-do="vwdrop" data-to="${c.id}">Delete this view</button>` : h`<button class="lk" type="button" data-k="sv" data-do="vwsave">Save this view</button>`}` : ''}</div>`;
  }

  /* ---- picking people ---- */
  U.pk = new Set(); let shown = [], from = ''; // shown: the ones on the page, in order. from: the last box he touched, so shift picks everybody in between
  const tick = (r) => h`<label class="ck vw-ck"><input type="checkbox" data-pk="${r.id}"${U.pk.has(r.id) ? new Raw(' checked') : ''}><i>${ic('check', 15)}</i><span class="vh">Pick ${called(r)}</span></label>`;
  const onPage = (l) => { shown = l.map((r) => r.id); const s1 = new Set(shown); [...U.pk].forEach((id) => { if (!s1.has(id)) U.pk.delete(id); }); }; // somebody who isn't on the page can't stay picked
  const people = () => shown.filter((id) => U.pk.has(id)).map(one).filter(Boolean), who = (n) => n === 1 ? 'them' : `all ${n}`;
  let was = { n: 0, at: 'go' };
  function tray() { // comes up from the bottom while somebody's picked. It keeps its words on the way down.
    const n = U.tab === 'leads' && !U.id ? U.pk.size : 0; if (n) was = { n, at: U.pile || 'go' }; const at = was.at, b = (go1, i, t, c) => h`<button type="button" class="${c || ''}" data-do="${go1}">${ic(i, 19)}<span>${t}</span></button>`, live = /^(go|hand|chk|cad|back|none|fut)$/.test(at);
    return h`<div class="vw-b${n ? ' on' : ''}" data-k="tray"${n ? '' : new Raw(' aria-hidden="true"')} role="toolbar" aria-label="The ones you picked"><p><b>${was.n}</b> picked</p>${/^(no|off)$/.test(at) ? b('pkback', 'back2', 'Put them back') : b('pkcall', 'call', 'Call them')}${live ? h`${at === 'go' || at === 'cad' ? b('pkai', 'ai', 'Have AI call them', 'ai') : ''}${at === 'cad' || at === 'hand' || at === 'chk' ? '' : b('pkcad', 'cad', 'Put in a cadence')}${at === 'fut' ? '' : b('pkfut', 'later', 'Future interest')}${b('pkoff', 'x', 'Take them off', 'off')}` : ''}${b('pkcsv', 'down', 'Download')}<button class="ib" type="button" data-do="pkno" aria-label="Pick nobody">${ic('x', 20)}</button></div>`;
  }

  /* ---- doing it to all of them ---- */
  const back = (r) => ({ st: r.st, next: r.next || null, fut: r.fut ? 1 : 0, ...(r.why ? { why: r.why } : {}) });
  function many(each, said, undo, then) { // it shows right away, and one message does it for everybody
    Object.keys(each).forEach((id) => { const r = one(id); if (r) swap(change(r, each[id])); }); U.pk.clear(); keepCopy(); glide(); if (said) say(said, undo ? ['Undo', undo] : null); send({ do: 'many', each }).then((j) => { if (j && j.ok) { if (then) then(); else load(); } }, () => {});
  }
  function moveAll(l, make, said, out) { // an undo puts everybody back where they were, in their cadence too. out: closing somebody takes them out of a cadence by itself, putting them off doesn't
    const was1 = Object.fromEntries(l.map((r) => [r.id, back(r)])), each = Object.fromEntries(l.map((r) => [r.id, make(r)])), cads = l.filter((r) => X4.inn(r)).map((r) => r.id), cad = (op) => send({ do: 'cad', op, ids: cads }).then(() => load(), () => {});
    many(each, said, () => many(was1, 'Everybody\'s back where they were.', null, cads.length ? () => cad('back') : null), cads.length && out ? () => cad('out') : null);
  }
  const today1 = () => { const d = new Date(NOW()); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  const picksForAI = () => { try { const x = JSON.parse(box.get('jp') || 'null'); return x && x.d === today1() && x.ids.length ? x.ids : []; } catch { return []; } }; // only good for today
  function run(ids, name) { const l = ids.filter((id) => one(id)); if (!l.length) return; U.only = { n: name, ids: l, done: new Set() }; U.pk.clear(); go('#dial=' + l[0]); }
  const line = () => { const o = U.only; return o ? o.ids.filter((id) => !o.done.has(id)).map(one).filter(Boolean) : null; }; // who's left to call, when he's going through a view or a few people he picked
  function ai(l) { const a = new Set(X2.able().map((r) => r.id)), yes = l.filter((r) => a.has(r.id)); if (!yes.length) return say(l.length === 1 ? 'AI can\'t call that one right now. It\'s a cell phone, or it was called today.' : 'AI can\'t call any of those right now. They\'re cell phones, or they were called today.'); box.set('jp', JSON.stringify({ d: today1(), ids: yes.map((r) => r.id) })); box.set('jwho', 'p'); U.jx = {}; U.aigo = 'go'; U.pk.clear(); go('#ai'); say(yes.length === l.length ? `${s(yes.length, 'person', 'people')} on the list. Nothing calls until you press Start.` : `${yes.length} of ${l.length} are on the list. The rest are cell phones or were called today.`); }
  const cad = (ids) => { U.pk = new Set(ids); shown = ids.slice(); ACT.pkcad(); };
  Object.assign(ACT, {
    vwgo: (d) => { const v = views().find((y) => y.id === d.to), was2 = v && cur() === v; if (!v) return; U.many = 0; U.pk.clear(); if (was2) { U.vf = {}; U.gr = ''; } else { U.vf = { ...v.f }; delete U.vf.gr; U.gr = v.f.gr || ''; U.pile = v.p; } mem.set(); draw(); },
    vwclear: () => { U.vf = {}; U.gr = ''; U.many = 0; mem.set(); draw(); }, vwsave: () => open('vwsave', {}), vwdrop: (d) => { const l = views(), v = l.find((y) => y.id === d.to); put(l.filter((y) => y !== v)); say(`Deleted ${v.n}.`, ['Undo', () => put(l)]); },
    vwrun: () => { const l = use(A.callq().go); run(l.map((r) => r.id), (cur() || {}).n || sayIt(now1())); }, vwall: () => { U.only = null; go('#calls'); },
    pkno: () => { U.pk.clear(); draw(); }, pkcall: () => { const l = people().filter((r) => r.tel); if (!l.length) return say('None of them have a phone number.'); run(l.map((r) => r.id), l.length === 1 ? called(l[0]) : `The ${l.length} you picked`); },
    pkai: () => ai(people()),
    pkcad: () => { const c = X4.all(); if (!c.length) return go('#cadences'); if (c.length > 1) return open('pkcad', {}); ACT.pkcad1({ to: c[0].id }); }, pkcad1: (d) => { const l = people(), can = new Set(X4.can().map((r) => r.id)), ids = l.filter((r) => can.has(r.id)).map((r) => r.id); if (U.sheet) shut(); if (!ids.length) return say(l.length === 1 ? 'They can\'t go in one right now.' : 'None of them can go in one right now.'); U.ad = { c: d.to, w: '', g: '', k: '', q: '', pk: new Set(ids), me: 1 }; U.pk.clear(); go(`#cad=${d.to}/add`); if (ids.length < l.length) say(`${ids.length} of ${l.length} can go in. The rest are in one already, or asked not to be emailed.`); },
    pkfut: () => open('pkfut', {}), pkoff: () => { const l = people(); if (l.length) moveAll(l, () => ({ st: 'lost', why: 'Not a fit', next: null }), `Took ${l.length === 1 ? called(l[0]) : s(l.length, 'person', 'people')} off your call list.`); },
    pkback: () => { const l = people(); if (l.length) moveAll(l, () => ({ st: 'cold', fut: 0, next: null }), `Put ${l.length === 1 ? called(l[0]) : s(l.length, 'person', 'people')} back on your call list.`); }, pkcsv: () => { const l = people(); if (l.length) csv('people', l); }
  });
  Object.assign(SHEET, {
    vwsave: () => h`${top('Name this view', 'It stays at the top of your call list. Press it any time to see just these.')}<form data-f="vwsave" novalidate><label class="f"><span>Name</span><input name="n" maxlength="40" autocomplete="off" value="${sayIt(now1()).slice(0, 40)}"></label><p class="er" id="er" role="alert"></p><button class="btn wide" id="go">Save it</button></form>`,
    pkcad: () => h`${top('Which cadence?', `${s(U.pk.size, 'person', 'people')} picked. You see everybody before it starts.`)}<div class="opts dk-mo">${X4.all().map((c) => h`<button type="button" data-do="pkcad1" data-to="${c.id}"><i>${ic('cad', 20)}</i><span><b>${c.n}</b>${X4.size(c)}</span></button>`)}</div>`,
    pkfut: () => h`${top(`When should you try ${who(U.pk.size)} again?`, 'They wait in Future interest until then.')}<form data-f="pkfut" novalidate>${pick('in', [['30', 'In a month'], ['90', 'In 3 months'], ['180', 'In 6 months'], ['day', 'Pick a day']], '90')}${dayBox()}<button class="btn wide" id="go">Save</button></form>`
  });
  Object.assign(SEND, {
    vwsave(v, f) { if (!v.n) return A.bad(f, 'Give it a name.', 'n'); const l = views(), x = { id: NOW().toString(36).slice(-7), n: v.n, p: U.pile || 'go', f: Object.fromEntries([...KEYS, 'gr', 'so'].filter((k) => now1()[k]).map((k) => [k, now1()[k]])) }; if (l.length > 11) return A.bad(f, 'That\'s 12 already. Delete one first.', 'n'); shut(); put([...l, x]); say(`Saved ${v.n}.`); },
    pkfut(v, f) { const l = people(), t = (v.in === 'day' ? dayOf(f) : workday(+v.in)) || workday(90); shut(); if (l.length) moveAll(l, (r) => ({ st: 'cold', fut: 1, next: { t, x: `Call ${full(r)} back` } }), `${s(l.length, 'person', 'people')} in Future interest. They come back ${on(t)}.`, 1); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target, d = t.dataset || {}; if (d.vf) { if (t.value) U.vf[d.vf] = t.value; else delete U.vf[d.vf]; U.many = 0; mem.set(); draw(); return; } if (d.pkall) { shown.forEach((id) => t.checked ? U.pk.add(id) : U.pk.delete(id)); from = ''; return draw(); } if (!d.pk) return;
    const a = shown.indexOf(from), b = shown.indexOf(d.pk); (held && a > -1 && b > -1 ? shown.slice(Math.min(a, b), Math.max(a, b) + 1) : [d.pk]).forEach((id) => t.checked ? U.pk.add(id) : U.pk.delete(id)); from = d.pk; draw();
  });
  let held = false; document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.vw-ck')) held = e.shiftKey; }, true); document.addEventListener('mousedown', (e) => { if (e.shiftKey && e.target.closest && e.target.closest('.vw-ck')) e.preventDefault(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && U.pk.size && !U.sheet && !U.id && U.tab === 'leads') { e.stopImmediatePropagation(); ACT.pkno(); } }, true);
  const forAI = () => { const p = picksForAI(), s1 = new Set(p); return [...(p.length ? [['p', p.length === 1 ? 'The one you picked' : `The ${p.length} you picked`, (r) => s1.has(r.id)]] : []), ...views().filter((v) => v.p === 'go').map((v) => ['v' + v.id, v.n, (r) => fits(r, v.f)])]; }; // on AI calls, step 4
  return { run, ai: (ids) => ai(ids.map(one).filter(Boolean)), cad, trade, state, site, use, bar, chips, tick, onPage, tray, narrowed, line, forAI, sayIt, views, mem, done: (id) => { if (U.only) U.only.done.add(id); }, name: () => (cur() || {}).n || sayIt(now1()), REST };
};
