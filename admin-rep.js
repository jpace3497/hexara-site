/* Reports: what all the calls, texts and emails add up to. Everything is counted from what's saved on each person, and every number opens the people behind it. */
window.HXREP = (A) => {
  'use strict';
  const { h, Raw, ic, IC, U, one, head, open, draw, top, s, called, usd, see, on, cap, NOW, DAY, start, plus, monday, months, fDay, fWk, fMonths, wonOf, SCREEN, ACT, SHEET, X2, X7 } = A;
  Object.assign(IC, { rep: 'M4.500 20v-7M9.500 20V9M14.500 20v-5M19.500 20V4.500' });
  const pl = (n, w, p) => s(n, w, p), pct = (a, b) => b ? Math.round(a / b * 100) : 0, a1 = (c) => usd(Math.round(c / 100) * 100);

  /* ---- which days ---- */
  function span(k) { // from, up to, and the same stretch before it
    const now = NOW(), m = monday(now), mo = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), 1).getTime(), end = plus(start(now), 1);
    return k === 'lw' ? { a: plus(m, -7), b: m, pa: plus(m, -14), w: 'the week before' } : k === 'mo' ? { a: mo, b: end, pa: months(mo, -1), w: fMonths(months(mo, -1)), p: 'in ' + fMonths(months(mo, -1)) } : k === 'd30' ? { a: plus(end, -30), b: end, pa: plus(end, -60), w: 'the 30 days before' } : k === 'all' ? { a: 0, b: end, pa: 0, w: '' } : { a: m, b: end, pa: plus(m, -7), w: 'last week' };
  }
  const SPANS = [['wk', 'This week'], ['lw', 'Last week'], ['mo', 'This month'], ['d30', 'Last 30 days'], ['all', 'Everything']];

  /* ---- what counts ---- */
  const TALK = /^(We talked|Not interested)/, FOUND = /^(hung|out|off)$/; // somebody picked up, even if they hung up or the owner was out
  const said = (x) => !!x[5] && X2.YES.test(x[5].o), picked = (x) => TALK.test(x[2]) || said(x) || !!x[5] && FOUND.test(x[5].o);
  function every() { // every call there's been, once
    const l = []; A.D.people.forEach((r) => {
      const c = r.log.filter((x) => x[1] === 'call').map((x) => ({ r, t: x[0], g: x[5], talk: TALK.test(x[2]) || said(x), up: picked(x), yes: said(x), x }));
      r.log.forEach((y) => { if (y[1] !== 'move' || y[2] !== 'Moved to Talking') return; const k = c.filter((z) => z.talk && z.t <= y[0] + 1000).pop(); if (k && y[0] - k.t < 7 * DAY) k.yes = true; }); // he moved them to Talking after that call, so he thinks they're interested
      l.push(...c);
    }); return l;
  }
  const signed = (a, b) => wonOf().map((r) => ({ r, o: see(r) })).filter((x) => x.o.since >= a && x.o.since < b), uniq = (l) => [...new Set(l.map((c) => c.r))];
  function sum(l, a, b) { const c = l.filter((x) => x.t >= a && x.t < b), w = signed(a, b); return { c, n: c.length, up: c.filter((x) => x.up).length, talk: c.filter((x) => x.talk).length, yes: uniq(c.filter((x) => x.yes)).length, won: w.length, cents: w.reduce((n, x) => n + x.o.cents, 0), w }; }

  /* ---- the lists behind the numbers. A press opens the people. ---- */
  let L = {}; const keep = (k, t, l) => { L[k] = [t, l.map((r) => r.id)]; return k; }, press = (k, inner, c, label) => h`<button type="button" class="${c || ''}" data-do="rpwho" data-to="${k}"${L[k][1].length ? '' : new Raw(' disabled')}${label ? new Raw(` aria-label="${label.replace(/"/g, '&quot;')}"`) : ''}>${inner}</button>`;
  SHEET.rpwho = (d) => { const [t, ids] = L[d.k] || ['', []], l = ids.map(one).filter(Boolean); return h`${top(t, pl(l.length, 'person', 'people'))}<ul class="list rp-w">${l.slice(0, 200).map((r) => { const c = r.log.filter((x) => x[1] === 'call').pop(); return h`<li data-k="${r.id}"><a href="#c=${r.id}"><span><b>${called(r)}</b>${[r.town, c ? c[5] ? (X2.OUT[c[5].o === 'vm' && c[5].m || c[5].o] || X2.OUT.open)[0] : c[2].split(/[:.]/)[0] : ''].filter(Boolean).join('. ')}</span><small>${c ? cap(on(c[0])) : ''}</small></a></li>`; })}</ul>`; };

  /* ---- five numbers ---- */
  function strip(z, p, sp) {
    const than = (v, w) => !sp.w ? '' : v === w ? `Same as ${sp.w}` : `${w} ${sp.p || sp.w}`, me = z.c.filter((x) => !x.g).length, cell = (k, t, v, small, c) => h`<div data-k="${k}"><p>${t}</p><strong class="${c || ''}">${v}</strong><small>${small}</small></div>`;
    return h`<section class="rp-5" data-k="five">${cell('n', 'Calls', z.n, sp.w ? than(z.n, p.n) : z.n ? `You ${me}, AI ${z.n - me}` : 'None yet')}${cell('up', 'Picked up', z.n ? pct(z.up, z.n) + '%' : '0%', z.n ? `${z.up} of ${pl(z.n, 'call')}` : 'No calls yet')}${cell('yes', 'Interested', z.yes, sp.w ? than(z.yes, p.yes) : z.talk ? `Out of ${z.talk} you talked to` : 'Nobody yet')}${cell('won', 'Signed', z.won, sp.w ? than(z.won, p.won) : pl(z.won, 'customer'))}${cell('in', 'New money a month', a1(z.cents), sp.w ? p.cents === z.cents ? `Same as ${sp.w}` : `${a1(p.cents)} ${sp.p || sp.w}` : 'From everybody who signed', 'g')}</section>`;
  }

  /* ---- how far people get ---- */
  function funnel(z) {
    const P = uniq(z.c), up = uniq(z.c.filter((x) => x.up)), talk = uniq(z.c.filter((x) => x.talk)), yes = uniq(z.c.filter((x) => x.yes)), won = z.w.map((x) => x.r), rows = [['Called', P, 'People you called'], ['Picked up', up, 'People who picked up'], ['Talked to', talk, 'People you talked to'], ['Interested', yes, 'People who are interested'], ['Signed', won, 'People who signed']];
    return h`<section class="dk-p rp-fn" data-k="fn"><header><h2>How far people get</h2><span>${pl(P.length, 'person', 'people')} called</span></header><ul>${rows.map(([t, l, title], i) => h`<li data-k="${t}">${press(keep('f' + i, title, l), h`<span>${t}</span><i><u class="s${i}" style="width:${P.length ? l.length ? Math.max(1.5, l.length / P.length * 100) : 0 : 0}%"></u></i><b>${l.length}</b><em>${i && P.length ? pct(l.length, P.length) + '%' : ''}</em>`, '', `${title}: ${l.length}`)}</li>`)}</ul>${P.length ? h`<p class="dim">Press one to see who.</p>` : ''}</section>`;
  }

  /* ---- calls, one bar a day. A long stretch goes by week. ---- */
  function chart(z, sp, k) {
    const a = k === 'all' ? monday(z.c.length ? Math.min(...z.c.map((x) => x.t)) : NOW()) : sp.a, b = k === 'wk' ? plus(sp.a, 7) : k === 'mo' ? months(sp.a, 1) : sp.b, days = Math.round((b - a) / DAY), week = days > 45, L1 = []; for (let t = week ? monday(a) : a; t < b; t = plus(t, week ? 7 : 1)) L1.push({ t, e: plus(t, week ? 7 : 1), n: 0, talk: 0, ai: 0 }); z.c.forEach((x) => { const d = L1.find((y) => x.t >= y.t && x.t < y.e); if (!d) return; d.n++; if (x.talk) d.talk++; if (x.g) d.ai++; });
    const most = Math.max(5, ...L1.map((d) => d.n)), step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((x) => x * 2 >= most - .01 && x >= 3) || most / 2, max = step * 2, lab = (d, i) => week ? i % Math.ceil(L1.length / 8) ? '' : fDay(d.t) : L1.length < 9 ? fWk(d.t) : new Date(d.t).getDate() % 5 && i ? '' : String(new Date(d.t).getDate());
    return h`<section class="dk-p dk-g rp-ch" data-k="ch"><header><h2>${week ? 'Calls by week' : 'Calls by day'}</h2><span>${k === 'mo' ? fMonths(sp.a) : ''}</span></header><div class="dk-ch"><div class="dk-ax" aria-hidden="true"><span>${max}</span><span>${step}</span><span>0</span></div><div class="dk-pl">${L1.map((d, i) => h`<button type="button" class="dk-b${d.t === start(NOW()) ? ' now' : ''}" data-k="${String(d.t)}" aria-label="${fDay(d.t)}: ${pl(d.n, 'call')}, ${d.talk} talked to"><span class="tip"><b>${pl(d.n, 'call')}</b>${week ? 'Week of ' + fDay(d.t) : `${fWk(d.t)}, ${fDay(d.t)}`}${d.n ? h`<em>Talked to ${d.talk}</em><em>You ${d.n - d.ai}, AI ${d.ai}</em>` : ''}</span><span class="dk-bs">${d.n - d.talk ? h`<i class="lo" style="height:${(d.n - d.talk) / max * 100}%"></i>` : ''}${d.talk ? h`<i style="height:${d.talk / max * 100}%"></i>` : ''}</span><small>${lab(d, i)}</small></button>`)}</div></div><p class="dk-k"><span><i></i>Talked to</span><span><i class="lo"></i>Didn't get them</span></p></section>`;
  }

  /* ---- one table, split however he wants ---- */
  const HRS = [[0, 10, 'Before 10'], [10, 12, '10 to noon'], [12, 14, 'Noon to 2'], [14, 16, '2 to 4'], [16, 24, 'After 4']], WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], WEBS = { no: 'Nothing online', soc: 'Only Instagram or Facebook', book: 'Only a booking page', yes: 'Has a website' };
  const caller = (c) => !c.g ? 'You' : c.g.vn || (c.g.va ? 'AI' : 'The first Jess'), CUT = {
    who: ['Who called', 'Who called', caller], tr: ['Trade', 'Trade', (c) => X7.trade(c.r)], tn: ['Town', 'Town', (c) => c.r.town || 'No town'], hr: ['Time of day', 'Time', (c) => { const x = new Date(c.t).getHours(); return HRS.find((y) => x >= y[0] && x < y[1])[2]; }, HRS.map((x) => x[2])], dy: ['Day', 'Day', (c) => WEEK[new Date(c.t).getDay()], [...WEEK.slice(1), WEEK[0]]], wb: ['Website', 'What they have', (c) => WEBS[X7.site(c.r)] || 'Not sure'], gr: ['Letter', 'Letter', (c) => c.r.tr ? c.r.tr + ' tier' : 'No letter', ['S tier', 'A tier', 'B tier', 'C tier', 'D tier', 'No letter']]
  };
  function table(z, ever) { // ever: every call there's been, because somebody can sign weeks after the call
    const k = CUT[U.rk] ? U.rk : 'who', [, name, f, order] = CUT[k], G = new Map(); z.c.forEach((c) => { const g = f(c); if (!G.has(g)) G.set(g, []); G.get(g).push(c); });
    const wins = z.w.map((x) => { const c = ever.filter((y) => y.r === x.r && y.t <= x.o.since + DAY).pop(); return c ? f(c) : k === 'tr' || k === 'tn' ? f({ r: x.r, t: x.o.since }) : ''; }); wins.forEach((w) => { if (w && !G.has(w)) G.set(w, []); }); const all = [...G].map(([g, l]) => ({ g, l: [...new Set([...uniq(l), ...z.w.filter((x, i) => wins[i] === g).map((x) => x.r)])], n: l.length, up: l.filter((c) => c.up).length, talk: l.filter((c) => c.talk).length, yes: uniq(l.filter((c) => c.yes)).length, won: wins.filter((w) => w === g).length })), base = z.talk / Math.max(1, z.n), fair = (x) => (x.talk + 6 * base) / (x.n + 6);
    const by = U.rs || (order ? 'g' : 'n'), dir = U.rd || (by === 'g' ? 1 : -1), val = (x) => by === 'up' ? x.up / (x.n || 1) : by === 'talk' ? x.talk / (x.n || 1) : by === 'g' ? order ? order.indexOf(x.g) : x.g : x[by]; all.sort((a, b) => { const x = val(a), y = val(b); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir || b.n - a.n; });
    const good = all.filter((x) => x.n > 9 && x.talk > 2).sort((a, b) => fair(b) - fair(a)), best = good.length > 1 && fair(good[0]) > fair(good[1]) * 1.15 ? good[0] : null, rows = U.rm ? all : all.slice(0, 8), th = (c, t) => h`<button type="button" data-do="rpsort" data-to="${c}" aria-pressed="${String(by === c)}" title="Sort by ${t.toLowerCase()}">${t}${by === c ? h`<i class="${dir > 0 ? 'up' : ''}">${ic('sort', 13)}</i>` : ''}</button>`, rate = (n, x) => h`<span class="rp-r"><i><u style="width:${pct(n, x.n)}%"></u></i><b>${pct(n, x.n)}%</b><small>${n}</small></span>`;
    return h`<section class="dk-p rp-t" data-k="tb"><header><h2>What's working</h2></header><div class="chips" data-k="cut" role="group" aria-label="Split it by">${Object.entries(CUT).map(([c, x]) => h`<button type="button" data-k="${c}" data-do="rpcut" data-to="${c}" aria-pressed="${String(c === k)}">${x[0]}</button>`)}</div>
      ${all.length ? h`<div class="rp-h" data-k="h">${th('g', name)}${th('n', 'Calls')}${th('up', 'Picked up')}${th('talk', 'Talked to')}${th('yes', 'Interested')}${th('won', 'Signed')}</div><ul data-k="${'l' + k}">${rows.map((x) => h`<li data-k="${x.g}">${press(keep(k + x.g, `${x.g}, ${pl(x.n, 'call')}`, x.l), h`<span class="rp-n">${x.g}${best === x ? h`<em>Best so far</em>` : ''}</span><b>${x.n}</b>${rate(x.up, x)}${rate(x.talk, x)}<b class="${x.yes ? 'y' : 'z'}">${x.yes}</b><b class="${x.won ? 'y' : 'z'}">${x.won}</b>`)}</li>`)}</ul>${all.length > 8 ? h`<button class="lk" type="button" data-do="rpmore" aria-expanded="${String(!!U.rm)}">${U.rm ? 'Show less' : `Show all ${all.length}`}</button>` : ''}` : h`<p class="nil-p">No calls in these days.</p>`}</section>`;
  }

  /* ---- why they say no, and what the texts and emails did ---- */
  function nos(z) {
    const o = {}; z.c.forEach((c) => { const m = c.x[2].match(/^Not interested: (.+)/), w = m ? m[1].split('. ')[0] : c.g && /^(no|off)$/.test(c.g.o) ? c.g.o === 'off' ? 'Asked not to be called' : 'Just not interested' : c.g && c.g.o === 'hung' ? 'Hung up' : ''; if (w) (o[w] = o[w] || []).push(c.r); }); const l = Object.entries(o).sort((a, b) => b[1].length - a[1].length).slice(0, 6), most = l.length ? l[0][1].length : 1;
    return h`<section class="dk-p rp-no" data-k="no"><header><h2>Why they say no</h2></header>${l.length ? h`<ul>${l.map(([w, r]) => h`<li data-k="${w}">${press(keep('w' + w, w, [...new Set(r)]), h`<span>${w}</span><b>${r.length}</b><i><u style="width:${r.length / most * 100}%"></u></i>`)}</li>`)}</ul>` : h`<p class="nil-p">Nobody's said no in these days.</p>`}</section>`;
  }
  function sent(sp) {
    const P = A.D.people, inn = (x) => x[0] >= sp.a && x[0] < sp.b, LINK = /hexara\.net\/[a-z]/i, em = P.filter((r) => r.log.some((x) => x[1] === 'email' && inn(x))), ans = em.filter((r) => { const f = r.log.find((x) => x[1] === 'email' && inn(x)); return r.log.some((x) => x[1] === 'got' && x[0] > f[0]); }), web = P.filter((r) => r.st !== 'won' && r.log.some((x) => /^(text|email)$/.test(x[1]) && inn(x) && LINK.test(x[2]))), op = P.filter((r) => r.log.some((x) => x[1] === 'seen' && inn(x))), row = (k, t, l) => h`<li data-k="${k}">${press(keep(k, t, l), h`<span>${t}</span><b>${l.length}</b>`)}</li>`;
    return h`<section class="dk-p rp-s" data-k="st"><header><h2>Texts and emails</h2></header><ul>${row('em', 'People you emailed', em)}${row('an', 'Wrote back', ans)}${row('wb1', 'Sent them a website', web)}${row('op', 'Opened the website', op)}</ul></section>`;
  }

  Object.assign(IC, { sort: 'M12 5v14M6 13l6 6 6-6' });
  SCREEN.reports = () => {
    L = {}; const l = every(), first1 = l.some((x) => x.t >= monday(NOW())) ? 'wk' : l.some((x) => x.t >= plus(monday(NOW()), -7)) ? 'lw' : 'd30', k = SPANS.some((x) => x[0] === U.rg) ? U.rg : first1, sp = span(k), z = sum(l, sp.a, sp.b), p = sum(l, sp.pa, sp.a);
    return h`${head('Reports', 'Counted from every call, text and email in here. Press any row to see who.', h``)}<div class="chips on rp-sp" data-k="sp" role="group" aria-label="Which days">${SPANS.map((x) => h`<button type="button" data-k="${x[0]}" data-do="rpspan" data-to="${x[0]}" aria-pressed="${String(x[0] === k)}">${x[1]}</button>`)}</div>
      ${strip(z, p, sp)}<div class="rp-2" data-k="two">${funnel(z)}${chart(z, sp, k)}</div><div class="rp-3" data-k="three">${table(z, l)}<div data-k="r">${nos(z)}${sent(sp)}</div></div>`;
  };
  Object.assign(ACT, { rpspan: (d) => { U.rg = d.to; draw(); }, rpcut: (d) => { U.rk = d.to; U.rs = ''; U.rd = 0; U.rm = 0; draw(); }, rpsort: (d) => { const k = CUT[U.rk] ? U.rk : 'who', now = U.rs || (CUT[k][3] ? 'g' : 'n'); U.rd = now === d.to ? -(U.rd || (d.to === 'g' ? 1 : -1)) : d.to === 'g' ? 1 : -1; U.rs = d.to; draw(); }, rpmore: () => { U.rm = !U.rm; draw(); }, rpwho: (d) => open('rpwho', { k: d.to }) });
  return { every, span, sum, picked };
};
