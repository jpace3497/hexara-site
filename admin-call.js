/* Calling, one lead at a time, and the call script. The words come from the script behind the sign-in, never from this file. */
window.HXCALL = (A) => {
  'use strict';
  const { h, Raw, ic, IC, $, paint, U, one, ask, box, save, send, say, open, shut, go, draw, unsay, keepCopy, callq, did, head, views, top, pick, dayBox, dayOf, workday, noon, SCREEN, ACT, SEND, SHEET, COMPUTER, NOW, HOUR, start, fDay, fMonths, on, cap, s, first, who, called, full, nice, tel, last, KIN, heardFrom, pastRow, noteBox, seeLink, tradeOf, SLUG } = A;
  Object.assign(IC, { script: 'M6 3.500h9l4 4V20.500H6zM15 3.500v4h4M9 11.500h6M9 15h6', pen: 'M4.500 19.500h3.500L19 8.500 15.500 5 4.500 16zM13.500 7l3.500 3.500', bin: 'M5 7h14M10 7V4.500h4V7M7 7l.800 12.500h8.400L17 7M10.500 10.500v6M13.500 10.500v6', flag: 'M6 21V4M6 4.500h11l-2.500 4 2.500 4H6' });

  const API = {}; // what the rest of the page uses from here. Jess's part gets added to it when it loads.

  /* ---- his call script ---- */
  let W = null, getting = 0; try { W = JSON.parse(box.get('w') || 'null'); } catch { W = null; }
  async function getWords() { if (getting || W && NOW() - W.at < 3 * HOUR) return; getting = 1; try { const j = await ask({ do: 'words' }); if (j.ok) { W = { at: NOW(), l: j.words }; box.set('w', JSON.stringify(W)); if (/^(dial|script)$/.test(U.tab)) draw(); } } catch { /* tries again the next time the page opens */ } getting = 0; }
  const mine = () => (A.D && A.D.set.words) || {}, words = () => (W ? W.l : []).map((x) => ({ ...x, ...(mine()[x.k] || {}), own: !!mine()[x.k] })), word = (k) => words().find((x) => x.k === k) || { a: '', b: '', t: '' };
  const fill = (t, r) => String(t || '').replace(/\[name\]/g, r && first(r.name) || (r ? 'there' : '[name]'));
  const plain = (t) => String(t || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim(), SMALL = /^(a|i|im|id|the|and|you|your|for|its|it|is|that|this|they|them|are|was|with|what|dont|can|just|to|my|me|of|on|in|do|we|if|or|so|be|at|he|she|his|her|got|get|have|has|how|not|no|now)$/;
  function hunt(q) { // type "budget" and that one comes up first
    q = plain(q); if (!q) return []; const all = q.split(' '), l = all.filter((x) => !SMALL.test(x)), use = l.length ? l : all;
    return words().map((x) => { const t = plain(x.t), s1 = plain(x.s), a = plain(x.a + ' ' + x.b), hit = (y, w) => (' ' + y).includes(' ' + w); let n = 0; use.forEach((w) => { n += (x.k === w ? 12 : 0) + (hit(t, w) ? 8 : 0) + (hit(s1, w) ? 6 : 0) + (hit(a, w) ? 2 : 0); }); if (q.includes(' ')) n += (t.includes(q) ? 16 : 0) + (s1.includes(q) ? 9 : 0); return [n, x]; }).filter((y) => y[0] > 0).sort((a, b) => b[0] - a[0]).map((y) => y[1]);
  }
  const answer = (x, r, big, ed) => h`<article class="an${big ? ' one1' : ''}" data-k="${x.k}"><header><h3>${x.t}</h3>${ed ? h`<button class="ib sm" type="button" data-do="word" data-to="${x.k}" aria-label="Change what you say">${ic('pen', 19)}</button>` : ''}</header><p class="an-a">${fill(x.a, r)}</p>${x.b ? h`<p class="an-b">${/^"/.test(x.t) ? h`<b>If they say it again</b>` : ''}${fill(x.b, r)}</p>` : ''}</article>`;
  const QUICK = [['price', 'How much?'], ['budget', 'No budget'], ['busy', 'Busy'], ['have', 'Has a website'], ['guy', 'Has a guy'], ['no', 'Not interested'], ['email', 'Email me'], ['think', 'Think about it']];
  const suit = (x, r) => x.k === 'price' && r && !x.own && cost(r) ? { ...x, a: cost(r) } : x; // the price is this lead's price
  const found = (r) => { const q = U.hunt || '', x = (U.quick ? [word(U.quick)] : hunt(q).slice(0, 3)).map((y) => suit(y, r)); return h`${x.length && x[0].a ? x.map((y, i) => answer(y, r, i === 0)) : q ? h`<p class="nil-p">Nothing for that one. Try one word, like price or busy.</p>` : ''}`; };
  const peek = () => { const e = $('huntr') && $('huntr').firstElementChild; if (e) e.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const GROUPS = () => [...new Set(words().map((x) => x.g))];
  function script() {
    getWords(); const q = U.sq || '', l = q ? hunt(q) : words(), g = q ? [] : GROUPS().filter((x) => !U.sg || x === U.sg);
    return h`${head('Call script', 'Type what they said and it comes right up.', h``)}${views('script')}
      <label class="hunt big" data-k="hunt">${ic('find', 22)}<span class="vh">What did they say?</span><input id="sq" type="search" autocomplete="off" placeholder="Budget, busy, send me an email..." value="${q}"></label>
      ${words().length ? h`<div class="chips on" data-k="gs"${q ? new Raw(' hidden') : ''} role="group" aria-label="Which part">${['', ...GROUPS()].map((x) => h`<button type="button" data-k="${x || 'all'}" data-do="sgroup" data-to="${x}" aria-pressed="${String((U.sg || '') === x)}">${x || 'All of it'}</button>`)}</div>
      <div class="ans" data-k="ans" id="ans">${q ? l.length ? l.slice(0, 12).map((x, i) => answer(x, null, i === 0, 1)) : h`<p class="nil-p lone" data-k="nil">Nothing for that one. Try one word, like price or busy.</p>` : g.map((x) => h`<section data-k="${'g' + x}"><h2 class="sec">${x}</h2>${l.filter((y) => y.g === x).map((y) => answer(y, null, 0, 1))}</section>`)}</div>` : h`<div class="load" data-k="ld" role="status"><span class="vh">Getting your script</span><i></i><i></i><i></i></div>`}`;
  }
  SHEET.word = (d) => { const x = word(d.k); return h`${top(x.t)}<form data-f="word" data-k="wf" novalidate><label class="f"><span>What you say</span><textarea name="a" rows="4" maxlength="1200">${x.a}</textarea></label><label class="f"><span>${/^"/.test(x.t) ? 'If they say it again' : 'After that'}</span><textarea name="b" rows="3" maxlength="1200">${x.b}</textarea></label><button class="btn wide" id="go">Save</button>${x.own ? h`<button class="lk c" type="button" data-do="wordback">Put it back how it was</button>` : ''}</form>`; };
  const setWord = (k, w) => { const l = { ...mine() }; if (w) l[k] = w; else delete l[k]; A.D.set = { ...A.D.set, words: l }; keepCopy(); shut(); draw(); send({ do: 'pref', word: { k, ...(w || {}) } }); say(w ? 'Saved.' : 'Back how it was.'); };

  /* ---- the piles ---- */
  const RANK = 'SABCD', most = () => A.D.set.most || 5, isBack = (r) => !!r.next && / back$/.test(r.next.x || '');
  const rings = (r) => { let n = 0; for (let i = r.log.length; i--;) { const x = r.log[i]; if (KIN.test(x[1]) || x[1] === 'call' && /^We talked/.test(x[2])) break; if (x[1] === 'call') n++; } return n; }; // calls since they last talked
  const grade = (r) => r.tr ? h`<b class="gr ${r.tr}" title="${r.tr} tier">${r.tr}</b>` : '';
  function pile(r) { const now = NOW(), up = !r.next || r.next.t <= now; if (r.st === 'cold') return up ? 'go' : isBack(r) ? 'back' : 'none'; if (r.st === 'lost' && r.grp) return r.next && up ? 'go' : 'off'; return r.grp && /^(talk|link|new)$/.test(r.st) ? 'yes' : ''; }
  const PILES = [['go', 'To call'], ['back', 'Call back'], ['none', 'No answer'], ['yes', 'Interested'], ['off', 'Closed']];
  const counts = () => { const c = { go: 0, back: 0, none: 0, yes: 0, off: 0 }; A.D.people.forEach((r) => { const p = pile(r); if (p) c[p]++; }); return c; };

  /* ---- one lead on the screen ---- */
  const after = (id) => { const l = callq().go, i = l.findIndex((r) => r.id === id), x = l[i + 1] || l.find((r) => r.id !== id); return x ? x.id : ''; };
  const show = (id) => { U.dial = id || 'end'; U.hunt = ''; U.quick = ''; U.ed = 0; history.replaceState(null, '', '#dial=' + U.dial); };
  const upTop = () => { const m = document.querySelector('.dl-c'); if (m) m.scrollTop = 0; scrollTo(0, 0); };
  function finish(r, set, text, said) { // how it went. It goes in its pile and the next one comes up.
    const t = U.called && U.called.id === r.id ? U.called.t : NOW(), id = r.id, back = { st: r.st, next: r.next || null, ...(r.why ? { why: r.why } : {}) }; U.called = null; show(after(id)); if (U.sheet) shut(); save(r, set, ['call', text, t]); upTop();
    say(said, ['Undo', () => { unsay(id, t, 'call'); show(id); save(one(id), back); upTop(); }]);
  }
  const lines = (r) => { const nm = first(r.name); return { hi: r.intro || fill(word(nm ? 'intro' : 'owner').a, r), ask: r.ask || '', obj: r.obj || '', ans: r.ans || '', vm: r.vm || fill(word('vm1').a, r) }; };
  const cost = (r) => { const m = String(r.price || '').match(/^\$[\d,.]+ a month$/); return !m ? '' : /Front Desk/.test(r.cat || '') ? `It's ${m[0]}, and you can stop any month. You keep your number.` : `It's ${m[0]}. There's nothing to pay for building it, so it's 12 months to start. After that it's month to month.`; };
  const site = (r) => r.web ? h`<a class="lk" href="${/^https?:/.test(r.web) ? r.web : 'https://' + r.web}" target="_blank" rel="noopener noreferrer">${ic('out', 17)}${r.web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>` : '';
  function dial() {
    getWords(); const q = callq().go; let r = one(U.dial); if (!r && U.dial !== 'end' && q[0]) { r = q[0]; U.dial = r.id; history.replaceState(null, '', '#dial=' + r.id); } if (!r) return over(); const i = q.findIndex((x) => x.id === r.id), c = counts(), L = lines(r), busy = U.called && U.called.id === r.id, n = rings(r), saw = String(r.saw || '').split('\n').filter(Boolean), log = r.log.filter((x) => /^(note|call|text|email|got)$/.test(x[1]) && !(busy && x[0] === U.called.t)).slice().reverse(), k = r.id;
    return h`<div class="dl" data-k="dl"><header class="dl-t" data-k="t"><button class="ib back" type="button" data-do="dout">${ic('left')}<span>Done calling</span></button><p class="dl-i"><b>${i > -1 ? `${i + 1} of ${q.length}` : ''}</b></p><ul class="dl-p">${PILES.map((x) => h`<li class="p-${x[0]}"><button type="button" data-do="pile" data-to="${x[0]}">${x[1]} <b>${c[x[0]]}</b></button></li>`)}</ul><button class="nxt" type="button" data-do="dskip"><span>Skip</span>${ic('right', 18)}</button></header>
      <section class="dl-h" data-k="${'h' + k}">${grade(r)}<div class="dl-n"><h1>${called(r)}</h1><p>${[r.name ? r.name + (r.role ? ', ' + r.role.charAt(0).toLowerCase() + r.role.slice(1) : '') : 'Owner not found yet', r.what, r.town, r.stars && r.stars + ''].filter(Boolean).map((x) => h`<span>${x}</span>`)}</p></div>
        <div class="dl-b">${r.tel ? h`<button class="btn call${busy ? ' on' : ''}" type="button" data-do="dcall" data-id="${k}">${ic('call', 20)}<span>${busy ? 'On the call' : 'Call'}</span><em>${nice(r.tel)}</em></button>${API.ai ? API.ai.btn(r, '') : ''}${API.ai && API.ai.ready() ? API.ai.ring() : ''}` : ''}<button class="btn line sq" type="button" data-do="mail" data-id="${k}" aria-label="Email">${ic('mail', 20)}<span>Email</span></button>${r.tel ? h`<button class="btn line sq" type="button" data-do="text" data-id="${k}" aria-label="Text">${ic('text', 20)}<span>Text</span></button>` : ''}</div></section>
      <div class="dl-c" data-k="c"><div class="dl-l" data-k="${'l' + k}"><div class="dl-a">
          <section class="sc lead1"><h2>When they pick up</h2><p>${L.hi}</p>${L.ask ? h`<h2>Why you're calling</h2><p>${L.ask}</p>` : ''}</section>
          ${L.obj ? h`<section class="sc ob"><h2>They'll probably say</h2><p class="q">"${L.obj.replace(/^"|"$/g, '')}"</p><h2>You say</h2><p>${L.ans}</p></section>` : ''}</div><div class="dl-m">
          <section class="sc hu"><h2>They said something else?</h2><label class="hunt">${ic('find', 20)}<span class="vh">What did they say?</span><input id="hunt" type="search" autocomplete="off" placeholder="Type it. Budget, wife, too busy..." value="${U.hunt || ''}"></label><div class="qk">${QUICK.map((x) => h`<button type="button" data-k="${x[0]}" data-do="quick" data-to="${x[0]}" aria-pressed="${String(U.quick === x[0])}">${x[1]}</button>`)}</div><div id="huntr">${found(r)}</div></section>
          <section class="sc vm"><h2>If you get the voicemail</h2><p>${L.vm.split(/(\d{3}-\d{3}-\d{4})/).map((x, i) => i % 2 ? h`<span class="nw">${x}</span>` : x)}</p></section></div></div>
        <div class="dl-r" data-k="${'r' + k}">${saw.length ? h`<section class="card"><h2>What's wrong</h2><ul class="saw">${saw.map((x) => h`<li>${x}</li>`)}</ul></section>` : ''}
          ${r.idea || r.cat ? h`<section class="card"><h2>What to sell them</h2><p class="sl"><b>${r.cat || 'Website'}</b>${r.price ? h`<strong>${r.price}</strong>` : ''}</p>${r.idea ? h`<p>${r.idea}</p>` : ''}</section>` : ''}
          <section class="card"><h2>About them</h2>${r.ab ? h`<p>${r.ab}</p>` : ''}<p class="lks">${site(r)}${(r.more || []).slice(0, 2).map((x) => h`<a class="lk" href="${x.u}" target="_blank" rel="noopener noreferrer">${ic('out', 17)}${x.t}</a>`)}<a class="lk" href="#c=${k}/info">${ic('pen', 17)}Fix their info</a></p></section>
          <section class="card nts"><h2>Notes${n ? h`<small>${s(n, 'try', 'tries')} so far</small>` : ''}</h2>${noteBox(r)}${log.length ? h`<ul class="past">${log.slice(0, 12).map((x) => pastRow(r, x))}</ul>` : ''}</section></div></div>
      ${API.ai && API.ai.foot(r) || h`<footer class="dl-f" data-k="f"><p>${busy ? h`How did it go?<button class="lk" type="button" data-do="duncall" data-id="${k}">I didn't call</button>` : 'How did it go?'}</p><div>${[['none', 'missed', 'No answer'], ['vm', 'vm', 'Voicemail'], ['back', 'later', 'Call back'], ['yes', 'check', 'Interested'], ['no', 'x', 'Not interested'], ['wrong', 'flag', 'Wrong number']].map((x) => h`<button class="${x[0]}" type="button" data-do="dhow" data-id="${k}" data-to="${x[0]}">${ic(x[1], 19)}<span>${x[2]}</span></button>`)}</div></footer>`}</div>`;
  }
  function over() { // nobody left for now
    const d = did(start(NOW())), c = counts(), nx = A.D.people.filter((r) => /^(back|none)$/.test(pile(r))).sort((a, b) => a.next.t - b.next.t)[0];
    return h`<div class="dl end" data-k="end"><div class="gone"><h1>${d.call ? 'That\'s everybody for today.' : 'Nobody to call right now.'}</h1><p>${d.call ? `You made ${s(d.call, 'call')}${d.talk ? ` and talked to ${s(d.talk, 'person', 'people')}` : ''}. ` : ''}${nx ? `${called(nx)} comes back ${on(nx.next.t)}.` : c.go ? '' : 'Add a list and they\'ll line up here.'}</p><div class="two-b"><button class="btn lime" type="button" data-do="dout">Back to your leads</button>${c.go ? h`<button class="btn line" type="button" data-do="run">Go through them again</button>` : h`<button class="btn line" type="button" data-do="list">Add a list</button>`}</div></div></div>`;
  }
  Object.assign(SCREEN, { dial, script });

  /* ---- putting them away and bringing them back ---- */
  const firstMonday = (n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setHours(10, 0, 0, 0); while (d.getDay() !== 1) d.setDate(d.getDate() + 1); return d.getTime(); };
  const monthBox = (now) => h`<label class="f monf"${now ? '' : new Raw(' hidden')}><span>Which month?</span><select name="mon">${Array.from({ length: 12 }, (_, i) => { const t = firstMonday(i + 1); return h`<option value="${String(i + 1)}">${fMonths(t)}, Monday the ${new Date(t).getDate()}${['st', 'nd', 'rd'][new Date(t).getDate() - 1] || 'th'}</option>`; })}</select></label>`;
  const whenOf = (f) => { const v = f.elements.in ? f.elements.in.value : ''; return v === 'mon' ? firstMonday(+f.elements.mon.value) : v === 'never' || !v ? 0 : dayOf(f); };
  const said1 = (t) => { const n = Math.round((start(t) - start(NOW())) / 864e5); return n > 13 ? 'Put away. They come back ' + fDay(t) + '.' : `They come back ${on(t)}.`; };
  Object.assign(SHEET, {
    dback: (d) => { const r = one(d.id); return h`${top('When should you call ' + who(r) + ' back?')}<form data-f="dback" data-id="${r.id}" novalidate>${pick('in', [['1', 'Tomorrow'], ['3', 'In 3 days'], ['7', 'Next week'], ['day', 'Pick a day'], ['mon', 'Pick a month']], '1')}${dayBox()}${monthBox()}<label class="f"><span>What did they say?</span><textarea name="note" rows="2" maxlength="1200" placeholder="Call after 4. Wants it before spring."></textarea></label><button class="btn wide" id="go">Save, next one</button></form>`; },
    dyes: (d) => { const r = one(d.id), t = tradeOf(r); return h`${top('Nice. What did ' + who(r) + ' say?')}<form data-f="dyes" data-id="${r.id}" novalidate><label class="f"><span class="vh">What they said</span><textarea name="note" rows="3" maxlength="1200" placeholder="Likes it. Wants to see one with his name on it."></textarea></label><fieldset><legend>When do you talk next?</legend>${pick('in', [['1', 'Tomorrow'], ['3', 'In 3 days'], ['7', 'Next week'], ['day', 'Pick a day']], '1')}${dayBox()}</fieldset><button class="btn wide" id="go">Save, next one</button><div class="two-b c">${r.tel ? h`<button class="btn sm line" type="button" data-do="dyesmore" data-to="text">${t && SLUG[t] ? 'Save and text them a website' : 'Save and text them'}</button>` : ''}<button class="btn sm line" type="button" data-do="dyesmore" data-to="sell">Save and make a pay link</button></div></form>`; },
    dno: (d) => { const r = one(d.id); return h`${top('What was it?')}<form data-f="dno" data-id="${r.id}" novalidate>${pick('why', ['Just not interested', 'Price', 'Happy with what they have', 'Has somebody already', 'Not right now', 'Asked me not to call'].map((x) => [x, x]), 'Just not interested')}<fieldset><legend>Bring them back?</legend>${pick('in', [['never', 'No'], ['90', 'In 3 months'], ['180', 'In 6 months'], ['mon', 'Pick a month']], 'never')}${monthBox()}</fieldset><button class="btn wide" id="go">Save, next one</button></form>`; },
    dmost: () => h`${top('How many tries before they close?', 'After that many calls with no answer, they go in the Closed pile by themselves.')}<form data-f="dmost" novalidate>${pick('n', [3, 4, 5, 6, 7, 8].map((x) => [x, x]), most())}<button class="btn wide" id="go">Save</button></form>`
  });
  Object.assign(SEND, {
    dback(v, f) { const r = one(f.dataset.id), t = whenOf(f) || workday(1); finish(r, { ...(r.st === 'cold' ? {} : { st: 'cold' }), next: { t, x: `Call ${full(r)} back` } }, `We talked: Call back ${on(t)}${v.note ? '. ' + v.note : ''}`, said1(t)); },
    dyes(v, f) { yes(one(f.dataset.id), v, f); },
    dno(v, f) { const r = one(f.dataset.id), t = v.why === 'Asked me not to call' ? 0 : v.in === 'mon' ? firstMonday(+v.mon) : +v.in ? workday(+v.in) : 0; finish(r, { st: 'lost', why: v.why, next: t ? { t, x: `Call ${full(r)} again` } : null }, 'Not interested: ' + v.why, t ? said1(t) : 'Closed. They won\'t come up again.'); },
    dmost(v) { const n = +v.n || 5; A.D.set = { ...A.D.set, most: n }; keepCopy(); shut(); draw(); send({ do: 'pref', most: n }); say(`They close after ${n} tries.`); },
    word(v) { setWord(U.sheet.k, v.a ? { a: v.a, b: v.b } : null); },
    renote(v, f) { const r = one(f.dataset.id), t = +f.dataset.t, k = f.dataset.kind; U.ed = 0; if (!v.note) return ACT.unnote({ id: r.id, t: String(t), kind: k }); save(r, {}, [k, (f.dataset.pre || '') + v.note, t]); say('Saved.'); }
  });
  function yes(r, v, f) { const t = dayOf(f) || workday(1); finish(r, { st: 'talk', next: { t, x: `Call ${full(r)}` } }, 'We talked' + (v.note ? ': ' + v.note : ''), `Moved to Talking. You talk again ${on(t)}.`); }
  Object.assign(ACT, {
    run: () => { const x = callq().go[0]; go('#dial' + (x ? '=' + x.id : '=end')); }, dialat: (d) => go('#dial=' + d.id), dout: () => { U.called = null; go('#calls'); }, dskip: () => { const id = U.dial, x = after(id), l = callq().go; U.called = null; show(l.length > 1 && l[l.length - 1].id === id ? 'end' : x); draw(); upTop(); }, pile: (d) => { U.pile = d.to; go('#calls'); },
    dcall: (d) => { const r = one(d.id), t = NOW(); if (!r.tel) return; if (!(U.called && U.called.id === r.id)) { U.called = { id: r.id, t }; save(r, {}, ['call', 'Called', t]); if (COMPUTER.matches) say(`Dial ${nice(r.tel)} on your phone.`, ['Use this computer', () => { location.href = 'tel:' + tel(r.tel); }]); } if (!COMPUTER.matches) location.href = 'tel:' + tel(r.tel); },
    duncall: (d) => { const c = U.called; U.called = null; if (c) unsay(d.id, c.t, 'call'); },
    dhow: (d) => {
      const r = one(d.id), busy = U.called && U.called.id === r.id, n = rings(r) + (busy ? 0 : 1); if (d.to === 'back') return open('dback', { id: r.id }); if (d.to === 'yes') return open('dyes', { id: r.id }); if (d.to === 'no') return open('dno', { id: r.id }); if (d.to === 'wrong') return finish(r, { st: 'lost', why: 'Wrong number', next: null }, 'Wrong number', 'Closed. Wrong number.');
      const text = d.to === 'vm' ? 'Left a voicemail' : 'No answer', cold = r.st === 'cold' ? {} : { st: 'cold' }; if (n >= most()) return finish(r, { st: 'lost', why: 'Never answered', next: null }, text, `That's ${n} tries, so I closed them.`); const t = workday([1, 2, 4, 7][Math.min(3, n - 1)]); finish(r, { ...cold, next: { t, x: `Call ${full(r)}` } }, text, `They come back ${on(t)}.`);
    },
    dyesmore: (d) => { const f = $('sheet').querySelector('form'), r = one(f.dataset.id), v = A.vals(f); yes(r, v, f); setTimeout(() => d.to === 'sell' ? open('sell', { id: r.id }) : open('text', { id: r.id, m: tradeOf(r) ? 'see' : 'own', after: 'Don\'t text them' }), 260); },
    quick: (d) => { U.quick = U.quick === d.to ? '' : d.to; U.hunt = ''; const e = $('hunt'); if (e) { e.value = ''; delete e.dataset.own; } draw(); peek(); }, sgroup: (d) => { U.sg = d.to; draw(); }, word: (d) => open('word', { k: d.to }), wordback: () => setWord(U.sheet.k, null), most: () => open('dmost'),
    ednote: (d) => { U.ed = +d.t; draw(); const e = document.querySelector('.renote textarea'); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, ednot: () => { U.ed = 0; draw(); },
    unnote: (d) => { const r = one(d.id), t = +d.t, x = r.log.find((y) => y[0] === t && y[1] === d.kind); if (!x) return; const was = x[2]; U.ed = 0; unsay(r.id, t, d.kind); say('Deleted.', ['Undo', () => save(one(r.id), {}, [d.kind, was, t])]); }
  });
  Object.assign(API, { grade, pile, counts, PILES, RANK, rings, most, getWords, isBack, after });
  document.addEventListener('input', (e) => { const t = e.target; if (t.id === 'hunt') { U.hunt = t.value; U.quick = ''; document.querySelectorAll('.qk [aria-pressed=true]').forEach((x) => x.setAttribute('aria-pressed', 'false')); paint($('huntr'), h`${found(one(U.dial))}`); peek(); } if (t.id === 'sq') { U.sq = t.value; draw(); } });
  document.addEventListener('change', (e) => { if (e.target.name !== 'in' || !e.target.form) return; const m = e.target.form.querySelector('.monf'); if (m) m.hidden = e.target.value !== 'mon'; });
  return API;
};
