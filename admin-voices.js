/* Step 1, who does the talking: every agent, under the company it comes from, with a button to hear it. What they say lives in the script behind the sign-in, never in this file. */
window.HXVO = (A) => {
  'use strict';
  const { h, Raw, ic, U, ask, box, say, draw, s } = A; let V = null, busy = 0, at = 0, lost = 0, had = -1, turn = 0; try { V = JSON.parse(box.get('vo') || 'null'); } catch { V = null; }
  const calls = () => A.D ? A.D.people.reduce((n, r) => n + r.log.filter((x) => x[5]).length, 0) : 0, keep = (j) => { V = j; lost = 0; had = calls(); box.set('vo', JSON.stringify(j)); };
  const all = () => (V && V.l) || [], of = (i) => all().find((a) => a.id === i) || null, on1 = () => all().filter((a) => a.on), mmss = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  async function pull() { if (busy) return; busy = 1; at = Date.now(); const was = JSON.stringify(V), l0 = lost, t0 = turn; let j; try { j = await ask({ do: 'jvo' }); } catch { j = null; } busy = 0; if (t0 !== turn) return; if (j && j.ok) keep(j); else lost = 1; if ((was !== JSON.stringify(V) || l0 !== lost) && !(document.activeElement && document.activeElement.dataset.vn)) draw(); }
  const need = () => { if (!busy && (had !== calls() || Date.now() - at > 6e4) && Date.now() - at > (had < 0 && !lost ? 0 : 5000)) setTimeout(pull, 0); };
  async function put(o, done) { // one change at a time, and the page shows it right away
    turn++; const t = turn; let j; try { j = await ask(o); } catch { j = null; } if (j && j.ok) { if (t === turn) keep(j); if (done) say(done); } else { say((j && j.no) || 'That didn\'t go through. Try again.'); at = 0; if (t === turn) had = -1; pull(); } draw(); return !!(j && j.ok);
  }

  /* ---- hearing one: the company's own free clip, straight from them. It never touches his credits ---- */
  const clip = (a) => a.el ? a.clip || '' : `https://www.gstatic.com/aistudio/voices/samples/daikon/en-us-${a.voice.toLowerCase()}.wav`; let au = null, playing = ''; const hush = () => { if (au) au.pause(); if (playing) { playing = ''; draw(); } };
  function play(d) { const a = of(d.i); if (!a) return; if (playing === a.id) return hush(); if (!au) { au = new Audio(); au.onended = hush; au.ontimeupdate = () => { if (playing && !document.querySelector('.vo-r')) hush(); }; } au.pause(); playing = a.id; au.src = clip(a); draw(); au.play().catch((e) => { if (e.name === 'AbortError' || playing !== a.id) return; hush(); at = 0; pull(); say('That sample didn\'t load. Try it again.'); }); }

  /* ---- who's picked. It stays picked until he changes it ---- */
  const noEl = () => !!(V && V.noel), els = () => all().filter((a) => a.el), goo = () => all().filter((a) => !a.el); // noEl: the old way of using ElevenLabs is off. The ones he picked go through the same program as Google's
  const isOn = () => U.vto != null ? U.vto !== 'jess' : !!(V && (V.on || V.noel)), mine = () => { const v = U.vto != null && U.vto !== 'jess' ? U.vto : box.get('va') || ''; return v && of(v) ? v : ''; }, now = () => isOn() ? mine() : 'jess';
  const sum = (on) => { const v = V || U.vto != null ? now() : on ? '' : 'jess'; return v === 'jess' ? 'Jess' : v ? of(v).name : `All ${['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][on1().length] || on1().length}, taking turns`; }; // for the row of steps at the top
  const rad = (id, name) => h`<button class="vo-c" type="button" role="radio" aria-checked="${String(now() === id)}" aria-label="Use ${name}" data-do="vopick" data-i="${id}"><i></i></button>`;

  /* ---- the step ---- */
  function row(a, on, busy1) {
    const x = V.s.a.find((y) => y.id === a.id) || { n: 0 }, best = V.s.k === 'won' && V.s.w === a.id, none = !x.n, cell = (b, sm) => h`<div class="vo-n"><b${none ? new Raw(' class="dim"') : ''}>${none ? '0' : b}</b>${none ? '' : h`<small>${sm || ''}</small>`}</div>`;
    return h`<li class="vo-r${now() === a.id ? ' sel' : ''}" data-k="${'vr' + a.id}">${rad(a.id, a.voice)}
      <div class="vo-w">${clip(a) ? h`<button class="vo-p" type="button" data-do="voplay" data-i="${a.id}" aria-pressed="${String(playing === a.id)}" aria-label="${playing === a.id ? 'Stop' : 'Hear'} ${a.voice}"><i></i></button>` : h`<span class="vo-0"></span>`}<div><b>${a.voice}</b><small>${best ? 'In the lead' : a.sex === 'f' ? 'Female' : 'Male'}</small></div></div><label class="vo-s"><span class="vh">The name ${a.voice} says</span><input data-vn="${a.id}" value="${a.name}" maxlength="20" autocomplete="off" spellcheck="false"></label>
      ${cell(x.n)}${cell(x.h === 0 ? '0%' : `${x.pc}%`, `${x.h} of ${x.n}`)}${cell(mmss(x.s || 0))}${cell(x.t)}
      <button class="kd-sw" type="button" role="switch" aria-checked="${String(!!a.on)}" aria-label="${a.voice} takes turns" data-do="voon" data-i="${a.id}"><i></i></button>
      <button class="btn sm line" type="button" data-do="vocell" data-i="${a.id}"${on && !busy1 ? '' : new Raw(' disabled')}>${ic('call', 17)}<span>Call my cell</span></button></li>`;
  }
  function page(live, j) { // j: what the calls page knows about Jess. clip: one of her own calls, left: her minutes, off: Retell's doing the calls
    need(); if (!V) return lost ? h`<section class="iq vo" data-k="vox"><header><div><h2>Couldn't load the voices.</h2><p>Check your internet, then try again.</p></div><button class="btn" type="button" data-do="voagain">Try again</button></header></section>` : h`<div class="load" data-k="ld" role="status"><span class="vh">One second</span><i></i><i></i><i></i></div>`;
    const on = isOn(), c = V.cost, up1 = on1().map((x) => x.voice), group = (n, r, b) => h`<div class="vo-co"><h3>${n}</h3><p>${r}</p></div>${b}`, heads = () => h`<div class="vo-h" aria-hidden="true"><span></span><span>Voice</span><span>Name they say</span><span>Talked to</span><span>Hung up</span><span>Stayed</span><span>Said yes</span><span>Takes turns</span><span></span></div>`;
    return h`<section class="iq vo" data-k="vo" role="radiogroup" aria-label="Who makes the calls"><header><div><h2>Pick who calls</h2><p>Hit play to hear one. It's free, and it doesn't touch your credits.</p></div></header>
      <ul class="vo-l vo-t"><li class="vo-r j${now() === '' ? ' sel' : ''}" data-k="vrall">${rad('', 'all of them, taking turns')}<div class="vo-w"><div><b>Take turns</b><small>Same number of calls each</small></div></div><p class="vo-d">${V.x.top}</p></li></ul>
      ${group('ElevenLabs', j.left || '', els().length ? h`${heads()}<ul class="vo-l" data-k="vo4">${els().map((a) => row(a, on, live))}</ul>` : noEl() ? h`<ul class="vo-l"><li class="vo-r j" data-k="vrnone"><span></span><div class="vo-w"><span class="vo-0"></span><div><b>Nobody yet</b></div></div><p class="vo-d">Sieu Muoi, Ms. Walker, Jack John and Eryn go in here next. They'll say the same things as everybody else.</p></li></ul>` : h`<ul class="vo-l"><li class="vo-r j${now() === 'jess' ? ' sel' : ''}" data-k="vrjess">${rad('jess', 'Jess')}<div class="vo-w">${j.clip ? h`<button class="vo-p" type="button" data-do="jplay" data-c="${j.clip}" aria-pressed="${String(!!j.on)}" aria-label="${j.on ? 'Stop' : 'Hear'} Jess"><i></i></button>` : h`<span class="vo-0"></span>`}<div><b>Jess</b><small>Female</small></div></div><p class="vo-d">${j.clip ? 'Play is one of her real calls.' : 'You can hear her here after her first call.'} She says she's Joe's AI assistant right at the start.</p></li></ul>`)}
      ${group('Google', V.no || (c && c.n ? `About ${c.c < 100 ? `${Math.max(1, Math.round(c.c))}\u00a2` : `$${(c.c / 100).toFixed(2)}`} so far, for ${s(c.n, 'call')}` : ''), h`${els().length ? '' : heads()}<ul class="vo-l" data-k="vo5">${goo().map((a) => row(a, on, live))}</ul>`)}
      <p class="vo-f">${[els().length ? 'The play buttons are Google\'s and ElevenLabs\' own free samples.' : 'The play buttons are Google\'s own free samples.', V.x.note, up1.length < all().length ? `Only ${up1.join(', ')} ${up1.length === 1 ? 'is' : 'are'} taking turns right now.` : ''].filter(Boolean).join(' ')}</p></section>`;
  }

  /* ---- pressing things ---- */
  Object.assign(A.ACT, {
    async vopick(d) { const to = d.i !== 'jess'; if (U.vto != null || !V || !to && noEl()) return; if (!!V.on === to) { if (to) box.set('va', d.i); draw(); return; } U.vto = d.i; draw(); await A.ACT.voway({ to: to ? 1 : 0 }); if (!!V.on === to) { if (to) box.set('va', d.i); await A.now(); } U.vto = null; draw(); },
    voplay: play, voagain: () => { at = 0; pull(); },
    voon(d) { const a = of(d.i); if (!a) return; if (a.on && on1().length < 2) return say('Leave at least one on.'); a.on = a.on ? 0 : 1; draw(); put({ do: 'jvoset', id: a.id, on: a.on }); },
    async voway(d) { const to = +d.to; if (!V || !!V.on === !!to || U.vog) return; if (to && V.no) { say(V.no); at = 0; pull(); return; } U.vog = 1; const ok = await put({ do: 'jvoway', on: to }, to ? 'Got it. Nobody gets called until you hit Start.' : 'Jess it is.'); U.vog = 0; if (ok) A.again(); },
    async vocell(d) { if (U.voc) return; hush(); U.voc = 1; try { await A.ACT.jme({ id: 'try', va: d.i }); } finally { U.voc = 0; } }
  });
  const name = (t) => { const a = of(t.dataset.vn), v = t.value.trim(); if (!a || v === a.name) { if (a) t.value = a.name; return; } if (!v) { t.value = a.name; return; } const was = a.name; a.name = v; put({ do: 'jvoset', id: a.id, name: v }, `${a.voice} says ${v} now.`).then((ok) => { if (!ok) { a.name = was; t.value = was; draw(); } }); };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.vn) name(e.target); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.vn) { e.preventDefault(); e.target.blur(); } });
  const link = () => { need(); return !V ? ['', 0] : [V.no || '', V.no ? 0 : 1]; }; // under Connections
  const names = (el) => { const l = all().filter((a) => !!a.el === !!el).map((a) => a.name); return l.length < 2 ? l.join('') || (el ? '' : 'The Google voices') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`; };
  return { el: (i) => { const a = of(i); return a ? !!a.el : /^(muoi|walk|jack|eryn)$/.test(i); }, page, sum, link, who: names, from: () => { const a = of(mine()); return !a ? '' : a.el ? 'ElevenLabs' : 'Google'; }, picked: () => mine(), cost: () => V && V.cost, said: () => { const a = of(mine()) || on1()[0]; return a ? a.name : 'Mike'; }, voice: (i) => { const a = of(i); return a ? a.voice : ''; } };
};
