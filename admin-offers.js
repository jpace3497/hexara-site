/* What Jess is offering: picking it before a list, the list of them, and how each one is doing side by side. Every word of an offer comes from the script behind the sign-in, never from this file. */
window.HXOF = (A) => {
  'use strict';
  const { h, ic, U, ask, box, say, open, draw, stamp, s } = A; let O = null, off0 = 0, busy = 0, at = 0, lost = 0, had = -1, turn = 0, putting = 0; try { O = JSON.parse(box.get('of') || 'null'); } catch { O = null; }
  const calls = () => A.D ? A.D.people.reduce((n, r) => n + r.log.filter((x) => x[5]).length, 0) : 0, keep = (j) => { O = j; lost = 0; had = calls(); box.set('of', JSON.stringify(j)); }; // had: how many calls were in it, so side by side catches up after every one
  const all = () => (O && O.l) || [], up = () => all().filter((o) => !o.x), of = (i) => all().find((o) => o.i === +i) || null, free = (o) => o && /\bfree\b/i.test(o.s), site = (o) => /\bwebsites?\b/i.test(`${o.n} ${o.s}`), low = (x) => x.charAt(0).toLowerCase() + x.slice(1), end = (x) => /[.!?]$/.test(x) ? x : x + '.';
  const picked = () => { const l = (U.of || []).filter((i) => { const o = of(i); return o && !o.x; }); return l.length ? l : [1]; }; // nothing picked is always the main one, and it goes back to that after every list
  async function pull(fresh) { if (busy) return; busy = 1; at = Date.now(); const was = JSON.stringify(O), l0 = lost, t0 = turn; let j; try { j = await ask({ do: 'joffs', fresh: fresh ? 1 : 0 }); } catch { j = null; } busy = 0; if (t0 !== turn) return; if (j && j.ok) keep(j); else { lost = 1; if (j && !O) off0 = 1; } if (was !== JSON.stringify(O) || l0 !== lost) draw(); }
  const need = () => { if (off0) return; if (had !== calls() && !busy && Date.now() - at > (had < 0 && !lost ? 0 : 5000)) setTimeout(pull, 0); };

  /* ---- before a list ---- */
  function pick() {
    need(); if (!O) return ''; const l = up(); if (l.length < 2) return ''; const p = picked(), two = !!U.of2, a = of(p[0]) || l[0], b = p[1] && of(p[1]), the = (o) => /^(the|our|a|an) /i.test(o.n) ? low(o.n) : 'the ' + low(o.n);
    const about = (a) => a.i === 1 ? 'She looks at each business and offers what fits. She only says the price when they ask.' : h`${end(a.w || 'Everybody on the list')} <b>${end(a.p)}</b>${site(a) ? ' If they already have a good website, she uses the main one for that call.' : ''}`, what = two ? b ? h`Half the list hears <b>${the(a)}</b> and half hears <b>${the(b)}</b>, taking turns.` : 'Pick one more to split it with.' : about(a);
    return h`<div class="ofp" data-k="ofp"><div><h3>What she offers</h3><div class="chips on" role="group" aria-label="What she offers">${l.map((o) => h`<button type="button" data-k="${'of' + o.i}" data-do="ofpick" data-i="${String(o.i)}" aria-pressed="${String(p.includes(o.i))}">${o.n}</button>`)}</div></div>
      <div><button class="kd-sw" type="button" role="switch" aria-checked="${String(two)}" data-do="of2"><i></i><span>Split it between two</span></button><div class="ofp-w"><p class="dim" data-k="now">${what}</p>${l.map((o) => h`<p class="dim" data-k="${'w' + o.i}" aria-hidden="true">${about(o)}</p>`)}</div></div></div>`; // the hidden ones hold the space for the longest, so picking one never moves the page
  }

  /* ---- the list of them ---- */
  const card = (o) => h`<li class="ofc${o.x ? ' off' : ''}" data-k="${'oc' + o.i}"><header><h3>${o.n}</h3><span class="ofc-p">${o.p}</span></header><p class="ofc-w">${end(o.w || 'Anybody on the list')}</p>${o.lock ? h`<p>${o.s}</p>` : h`<div class="ofc-s">${o.s.split(/\n\s*\n/).map((x, i) => h`<p data-k="${'p' + i}">${x}</p>`)}</div>`}
    <footer>${o.lock ? h`<span class="dim">${ic('check', 17)}She uses this one unless you pick another.</span>` : h`${o.x ? '' : h`<button class="btn sm" type="button" data-do="ofedit" data-i="${String(o.i)}">Change it</button>`}<button class="btn sm line" type="button" data-do="ofput" data-i="${String(o.i)}" data-x="${o.x ? '' : '1'}">${o.x ? 'Use it again' : 'Put it away'}</button>`}</footer></li>`;
  function list() {
    need(); if (!O) return lost ? h`<section class="iq ofs" data-k="ofx"><header><div><h2>Couldn't load your offers.</h2><p>Check your internet, then try again.</p></div><button class="btn" type="button" data-do="ofagain">Try again</button></header></section>` : h`<div class="load" data-k="ld" role="status"><span class="vh">One second</span><i></i><i></i><i></i></div>`; const on1 = up(), off = all().filter((o) => o.x);
    return h`<section class="iq ofs" data-k="ofs"><header><div><h2>Offers</h2><p>How she talks is the same on every one. Only what she's selling changes.</p></div><button class="btn" type="button" data-do="ofedit" data-i="0">Add an offer</button></header><ul class="ofl">${on1.map(card)}</ul>${off.length ? h`<h3 class="ofs-h">Put away</h3><ul class="ofl">${off.map(card)}</ul>` : ''}</section>`;
  }
  A.SHEET.jof = (d) => {
    const o = of(d.i) || {}, m = (O && O.max) || {}, box1 = (n, t, rows, sm, p) => h`<label class="f"><span>${t}</span><textarea name="${n}" rows="${String(rows)}" maxlength="${String(m[n] || 600)}" placeholder="${p || ''}">${o[n] || ''}</textarea>${sm ? h`<small>${sm}</small>` : ''}</label>`, line1 = (n, t, p) => h`<label class="f"><span>${t}</span><input name="${n}" value="${o[n] || ''}" maxlength="${String(m[n] || 160)}" placeholder="${p || ''}" autocomplete="off"></label>`;
    return h`${A.top(o.i ? o.n : 'Add an offer', 'How she talks stays the same. This is only what she\'s selling.')}<form data-f="jof" data-i="${String(o.i || 0)}" novalidate><div class="grid">${line1('n', 'Name', 'Spring deal')}${line1('p', 'Price', '$100 a month')}</div>${box1('w', 'Who it\'s for', 2, '', 'Any local business that needs a website')}${box1('s', 'The selling point, the way you\'d say it', 9, 'Leave an empty line where she should stop and let them talk. [their town] turns into their town.')}
      <details class="ofm"${o.i ? new A.Raw(' open') : ''}><summary>More she might need</summary>${box1('a', 'When they ask what it costs', 2, 'Leave it empty and she just says the price.')}${box1('c', 'When they ask what the catch is', 3)}${box1('r', 'Anything she has to know, one on each line', 4)}${box1('t', 'What your text says after a yes', 3)}</details>
      <p class="er" id="er" role="alert"></p><button class="btn wide" id="go">${o.i ? 'Save' : 'Add it'}</button></form>`;
  };

  /* ---- side by side ---- */
  function board() {
    need(); if (!O) return ''; const n = (O.s && O.s.n) || {}, l = all().filter((o) => n[o.i] || !o.x), pc = (a, b) => b ? `${Math.round(a / b * 100)}%` : '', cell = (t, a, b) => h`<div><small>${t}</small><b>${String(a)}</b><em>${pc(a, b)}</em></div>`;
    return h`<section class="iq ofb" data-k="ofb"><header><h2>Offers, side by side</h2><p>${Object.keys(n).length > 1 ? 'Every call counts for the one they heard' : 'It fills in once she\'s used more than one'}</p></header><ul>${l.map((o) => { const x = n[o.i] || { c: 0, k: 0, t: 0, m: 0, no: 0, f: 0, w: [] }; return h`<li data-k="${'ob' + o.i}"><h3>${o.n}</h3><div class="ofb-n">${cell('Calls', x.c, 0)}${cell('Talked', x.k, x.c)}${cell('Wanted the text', x.t, x.k)}</div><p class="ofb-m">${[x.m ? `${s(x.m, 'person', 'people')} wanted you to call` : '', x.f ? `${s(x.f, 'call')} went back to the main one` : ''].filter(Boolean).join('. ')}</p><h4>Why they said no</h4>${x.w.length ? h`<ul class="wy">${x.w.map((w) => h`<li data-k="${w[0]}"><span>${why(w[0])}</span><b>${String(w[1])}</b></li>`)}</ul>` : h`<p class="dim">${x.c ? 'Nobody\'s given a reason yet.' : 'No calls yet.'}</p>`}</li>`; })}</ul></section>${log()}`;
  }
  const why = (k) => { const t = O.why && O.why[k] || k; return (t.charAt(0).toUpperCase() + t.slice(1)).replace(/\bai\b/i, 'AI'); };
  function log() { // changes to an offer only. Changes to how she talks have their own list
    const l = O.log || []; if (!l.length) return ''; const since = (e) => { const x = (O.s && O.s.a || {})[e.t]; if (!x) return h`<p>No calls since</p>`; const [c, k, y, c0, k0, y0] = x; return h`<p>${c ? h`<b>${y} of ${s(k, 'person', 'people')} said yes</b>` : 'No calls since'}</p>${c0 ? h`<small>Before: ${y0} of ${k0} said yes</small>` : ''}`; };
    return h`<section class="iq lg ofg" data-k="ofg"><header><h2>Changes to an offer</h2><p>Only that offer's own calls count here</p></header><div class="lg-h" aria-hidden="true"><span>Offer</span><span>What changed</span><span>What happened after</span></div><ul class="lg-l">${l.slice(0, U.ofg ? 30 : 5).map((e) => h`<li data-k="${'og' + e.t}"><div><b>${e.n}</b><small>${stamp(e.t)}</small></div><p>${e.w}</p><div>${since(e)}</div></li>`)}</ul>${!U.ofg && l.length > 5 ? h`<button class="lk" type="button" data-do="ofgall">Show all ${l.length}</button>` : ''}</section>`;
  }

  /* ---- pressing things ---- */
  Object.assign(A.ACT, {
    ofpick(d) { const i = +d.i, p = picked(); if (!U.of2) U.of = [i]; else U.of = p.includes(i) ? p.length > 1 ? p.filter((x) => x !== i) : p : p.concat(i).slice(-2); draw(); },
    of2() { U.of2 = U.of2 ? 0 : 1; const p = picked(), l = up(); if (U.of2 && p.length < 2) { const o = l.find((x) => x.i !== p[0]); U.of = o ? [p[0], o.i] : p; } else if (!U.of2) U.of = [p[0]]; draw(); },
    ofagain: () => { at = 0; pull(); }, ofedit: (d) => open('jof', { i: +d.i }), ofgall: () => { U.ofg = 1; draw(); },
    async ofput(d) { const o = of(d.i); if (!o || putting) return; putting = 1; let j; try { j = await ask({ do: 'joffset', i: o.i, x: d.x ? 1 : 0 }); } catch { j = null; } putting = 0; if (j && j.ok) { turn++; keep(j.of); say(d.x ? 'Put away. You can bring it back any time.' : 'It\'s back.'); } else say((j && j.no) || 'That didn\'t go through. Try again.'); draw(); }
  });
  A.SEND.jof = async (v, f) => {
    const er = f.querySelector('#er'), b = f.querySelector('#go'), was = b.textContent, i = +f.dataset.i; er.style.visibility = 'hidden'; b.disabled = true; b.textContent = 'Saving...'; let j; try { j = await ask({ do: 'joffset', i, o: { n: v.n || '', w: (v.w || '').replace(/\s+/g, ' '), s: v.s || '', p: v.p || '', a: v.a || '', c: v.c || '', r: v.r || '', t: v.t || '' } }); } catch { j = null; }
    b.disabled = false; b.textContent = was; if (!j || !j.ok) { er.style.visibility = ''; er.textContent = (j && j.no) || 'That didn\'t go through. Check your internet and try again.'; return; } turn++; keep(j.of); A.shut(); say(i ? 'Saved. She\'ll use it on the next call.' : 'Added. Pick it before you start a list.'); draw();
  };
  document.addEventListener('input', (e) => { const f = e.target.form; if (f && f.dataset.f === 'jof') f.querySelector('#er').style.visibility = 'hidden'; }); // he's fixing it. The line keeps its place, so nothing moves
  return { has: () => !!O, need, pick, list, board, pull, picked, one: () => { const p = picked(); return p[p.length - 1]; }, main: () => { const p = picked(); return p.length === 1 && p[0] === 1; }, ok: () => !U.of2 || picked().length === 2, name: (i) => { const o = of(i); return o ? o.n : ''; }, reset: () => { U.of = null; U.of2 = 0; }, free };
};
