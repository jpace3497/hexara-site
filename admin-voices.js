/* Who does the talking: Jess on ElevenLabs, or the five Gemini voices taking turns, and which one gets hung up on the least. What they say lives in the script behind the sign-in, never in this file. */
window.HXVO = (A) => {
  'use strict';
  const { h, Raw, ic, U, ask, box, say, draw, s } = A; let V = null, busy = 0, at = 0, lost = 0, had = -1, turn = 0; try { V = JSON.parse(box.get('vo') || 'null'); } catch { V = null; }
  const calls = () => A.D ? A.D.people.reduce((n, r) => n + r.log.filter((x) => x[5]).length, 0) : 0, keep = (j) => { V = j; lost = 0; had = calls(); box.set('vo', JSON.stringify(j)); };
  const five = [['daro', 'Daro'], ['koda', 'Koda'], ['rami', 'Rami'], ['hali', 'Hali'], ['zuri', 'Zuri']].map(([id, voice]) => ({ id, voice, on: 1 })); // only for the first second, so the row is there from the start and nothing jumps
  const all = () => (V && V.l) || [], of = (i) => all().find((a) => a.id === i) || null, on1 = () => all().filter((a) => a.on), mmss = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  async function pull() { if (busy) return; busy = 1; at = Date.now(); const was = JSON.stringify(V), l0 = lost, t0 = turn; let j; try { j = await ask({ do: 'jvo' }); } catch { j = null; } busy = 0; if (t0 !== turn) return; if (j && j.ok) keep(j); else lost = 1; if ((was !== JSON.stringify(V) || l0 !== lost) && !(document.activeElement && document.activeElement.dataset.vn)) draw(); }
  const need = () => { if (!busy && (had !== calls() || Date.now() - at > 6e4) && Date.now() - at > (had < 0 && !lost ? 0 : 5000)) setTimeout(pull, 0); };
  async function put(o, done) { // one change at a time, and the page shows it right away
    turn++; const t = turn; let j; try { j = await ask(o); } catch { j = null; } if (j && j.ok) { if (t === turn) keep(j); if (done) say(done); } else { say((j && j.no) || 'That didn\'t go through. Try again.'); at = 0; if (t === turn) had = -1; pull(); } draw(); return !!(j && j.ok);
  }

  /* ---- hearing one: Google's own free clip, straight from Google. It never touches his key, his credits or our script ---- */
  const clip = (a) => `https://www.gstatic.com/aistudio/voices/samples/daikon/en-us-${a.voice.toLowerCase()}.wav`; let au = null, playing = ''; const hush = () => { if (au) au.pause(); if (playing) { playing = ''; draw(); } };
  function play(d) { const a = of(d.i); if (!a) return; if (playing === a.id) return hush(); if (!au) { au = new Audio(); au.onended = hush; au.ontimeupdate = () => { if (playing && !document.querySelector('.vo-r')) hush(); }; } au.pause(); playing = a.id; au.src = clip(a); draw(); au.play().catch((e) => { if (e.name === 'AbortError' || playing !== a.id) return; hush(); say('Google\'s sample didn\'t load. Try it again.'); }); }

  /* ---- before a list ---- */
  function pick(on) { // on: the Gemini voices are the ones calling. Jess is in the same row, so who calls is always one press
    need(); const l = V ? all() : five; if (U.vto != null) on = U.vto !== 'jess'; const v = !on ? 'jess' : U.vto != null ? U.vto : U.va && of(U.va) ? U.va : '', a = of(v), n = l.filter((x) => x.on);
    return h`<div class="ofp" data-k="vop"><div><h3>Who calls</h3><div class="chips on" role="group" aria-label="Who calls">${[{ id: 'jess', voice: 'Jess' }, { id: '', voice: 'Take turns' }, ...l].map((x) => h`<button type="button" data-k="${'va' + x.id}" data-do="vopick" data-i="${x.id}" aria-pressed="${String(x.id === v)}">${x.voice}</button>`)}</div></div>
      <div class="vop-w"><p class="dim">${!on ? 'Jess makes the calls, on ElevenLabs. The other five are the Gemini voices.' : a ? h`<b>${a.voice}</b> makes every call on this list. These don't count in the score, because the others didn't get the same people.` : h`${n.length > 1 ? h`<b>${n.map((x) => x.voice).join(', ')}</b> get the same number of calls each.` : h`Only <b>${n[0] ? n[0].voice : 'nobody'}</b> is on.`}`}</p></div></div>`;
  }

  /* ---- the tab ---- */
  function row(a, i, on, busy1) {
    const x = V.s.a.find((y) => y.id === a.id) || { n: 0 }, best = V.s.k === 'won' && V.s.w === a.id, none = !x.n, cell = (t, b, sm) => h`<div class="vo-n"><b${none ? new Raw(' class="dim"') : ''}>${none ? '0' : b}</b>${none ? '' : h`<small>${sm || ''}</small>`}</div>`;
    return h`<li class="vo-r${a.on ? '' : ' off'}${best ? ' top' : ''}" data-k="${'vr' + a.id}"><button class="kd-sw" type="button" role="switch" aria-checked="${String(!!a.on)}" aria-label="${a.voice}" data-do="voon" data-i="${a.id}"><i></i></button>
      <div class="vo-w"><button class="vo-p" type="button" data-do="voplay" data-i="${a.id}" aria-pressed="${String(playing === a.id)}" aria-label="${playing === a.id ? 'Stop' : 'Hear'} ${a.voice}"><i></i></button><div><b>${a.voice}</b><small>${best ? 'In the lead' : a.sex === 'f' ? 'Female' : 'Male'}</small></div></div><label class="vo-s"><span class="vh">The name ${a.voice} says</span><input data-vn="${a.id}" value="${a.name}" maxlength="20" autocomplete="off" spellcheck="false"></label>
      ${cell('Reached', x.n)}${cell('Hung up', x.h === 0 ? '0%' : `${x.pc}%`, `${x.h} of ${x.n}`)}${cell('When', x.h1, `then ${x.h2}`)}${cell('Stayed', mmss(x.s || 0))}${cell('Yes', x.t)}
      <button class="btn sm line" type="button" data-do="vocell" data-i="${a.id}"${on && !busy1 ? '' : new Raw(' disabled')}>${ic('call', 17)}<span>Call my cell</span></button></li>`;
  }
  function page(live) {
    need(); if (!V) return lost ? h`<section class="iq vo" data-k="vox"><header><div><h2>Couldn't load the voices.</h2><p>Check your internet, then try again.</p></div><button class="btn" type="button" data-do="voagain">Try again</button></header></section>` : h`<div class="load" data-k="ld" role="status"><span class="vh">One second</span><i></i><i></i><i></i></div>`;
    const on = !!V.on, c = V.cost;
    return h`<section class="iq vo" data-k="vo"><header><div><h2>Who makes the calls</h2><p>${on ? 'The Gemini voices are on. The next list uses them.' : V.no ? `Jess is. ${V.no}` : 'Jess is. The Gemini voices are ready when you are.'}</p></div>
        <div class="seg vo-g" role="group" aria-label="Who makes the calls"><button type="button" data-do="voway" data-to="0" aria-pressed="${String(!on)}">Jess</button><button type="button" data-do="voway" data-to="1" aria-pressed="${String(on)}">Gemini voices</button></div></header>
      <p class="vo-t">${V.x.top}</p>
      <div class="vo-h" aria-hidden="true"><span></span><span>Voice</span><span>Name they say</span><span>Talked to</span><span>Hung up</span><span>Before and after<br>saying who it is</span><span>Stayed</span><span>Said yes<br>to a text</span><span></span></div>
      <ul class="vo-l">${all().map((a, i) => row(a, i, on, live))}</ul>
      <p class="vo-f">${['The play buttons are Google\'s own free samples. They never use your key or your credits.', V.x.note, c && c.n ? `Google has cost about ${c.c < 100 ? `${Math.max(1, Math.round(c.c))}\u00a2` : `$${(c.c / 100).toFixed(2)}`} so far, for ${s(c.n, 'call')}. The phone line is on top of that.` : 'Same script for all of them. Everybody who\'s on gets the same number of calls.'].filter(Boolean).join(' ')}</p></section>`;
  }

  /* ---- pressing things ---- */
  Object.assign(A.ACT, {
    async vopick(d) { const on = !!(V && V.on), to = d.i !== 'jess'; if (U.vto != null || !V) return; if (on === to) { if (to) U.va = d.i; draw(); return; } U.vto = d.i; draw(); await A.ACT.voway({ to: to ? 1 : 0 }); if (!!(V && V.on) === to) { U.va = to ? d.i : ''; await A.now(); } U.vto = null; draw(); },
    voplay: play, voagain: () => { at = 0; pull(); },
    voon(d) { const a = of(d.i); if (!a) return; if (a.on && on1().length < 2) return say('Leave at least one on.'); a.on = a.on ? 0 : 1; draw(); put({ do: 'jvoset', id: a.id, on: a.on }); },
    async voway(d) { const to = +d.to; if (!V || !!V.on === !!to || U.vog) return; if (to && V.no) { say(V.no); at = 0; pull(); return; } U.vog = 1; const ok = await put({ do: 'jvoway', on: to }, to ? 'The Gemini voices are on. Nothing gets called until you hit Start.' : 'Jess is back on.'); U.vog = 0; if (ok) A.again(); },
    async vocell(d) { if (U.voc) return; hush(); U.voc = 1; try { await A.ACT.jme({ id: 'try', va: d.i }); } finally { U.voc = 0; } }
  });
  const name = (t) => { const a = of(t.dataset.vn), v = t.value.trim(); if (!a || v === a.name) { if (a) t.value = a.name; return; } if (!v) { t.value = a.name; return; } const was = a.name; a.name = v; put({ do: 'jvoset', id: a.id, name: v }, `${a.voice} says ${v} now.`).then((ok) => { if (!ok) { a.name = was; t.value = was; draw(); } }); };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.vn) name(e.target); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.vn) { e.preventDefault(); e.target.blur(); } });
  const link = () => { need(); return !V ? ['', 0] : [V.no || '', V.no ? 0 : 1]; }; // under Connections
  return { page, pick, link, picked: () => U.va && of(U.va) ? U.va : '', reset: () => { U.va = ''; }, cost: () => V && V.cost, voice: (i) => { const a = of(i); return a ? a.voice : ''; } };
};
