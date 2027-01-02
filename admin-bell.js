/* When somebody opens the website he sent, and telling him about it: a line on this page, and a note from the computer if he turned those on. */
window.HXBELL = (A) => {
  'use strict';
  const { h, ic, IC, box, say, go, draw, unsay, called, short, words, stamp, ago, on, s, NOW, MIN, HOUR, last, ACT, X2 } = A;
  Object.assign(IC, { seen: 'M2.500 12s3.500-6.250 9.500-6.250S21.500 12 21.500 12s-3.500 6.250-9.500 6.250S2.500 12 2.500 12ZM12 14.750a2.750 2.750 0 1 0 0-5.500 2.750 2.750 0 0 0 0 5.500Z' });
  const SINCE = new Date(2026, 11, 31).getTime(), LINK = /hexara\.net\/[a-z]/i; // it started counting on this day. Anything he sent before it could have been opened without it knowing.
  const sentIt = (r) => { for (let i = r.log.length; i--;) if (/^(text|email)$/.test(r.log[i][1]) && LINK.test(r.log[i][2])) return r.log[i]; return null; }; // the last time he sent them a website
  const at = (t) => stamp(t).replace(/^(Today|Yesterday)/, (x) => x.toLowerCase());
  const line = (r) => r.op ? r.op.n > 1 ? `They opened the website ${r.op.n} times. Last time was ${at(r.op.t)}.` : `They opened the website ${at(r.op.t)}.` : (() => { const x = sentIt(r); return x && x[0] >= SINCE ? `Not opened yet. You ${x[1] === 'text' ? 'texted' : 'emailed'} it ${on(x[0])}.` : ''; })();
  const brief = (r) => r.op ? `Opened the website ${on(r.op.t)}${r.op.n > 1 ? `, ${r.op.n} times so far` : ''}` : '';
  const why = (r, t) => { const x = ago(t); return `${x === 'just now' ? 'They just opened the website you sent.' : `${x.charAt(0).toUpperCase() + x.slice(1)}, they opened the website you sent.`}${r.op.n > 1 ? ` That's ${r.op.n} times so far.` : ''}`; };
  const hot = (r) => { // they came back to look at it after he'd last been in touch. Opening it while he's still on the phone with them doesn't count
    const x = last(r, /^(call|text|email)$/), t = x ? x[0] : 0; return r.op && r.op.t > t + 10 * MIN && r.op.t > NOW() - 48 * HOUR ? r.op.t : 0;
  };

  /* ---- telling him right away ---- */
  const can = 'Notification' in window, live = () => can && Notification.permission === 'granted' && box.get('bell') === '1';
  const what = (r, x) => x[1] === 'seen' ? [`${called(r)} is looking at the website`, x[2].replace(/^Opened the /, 'They opened the ').replace(/^Opened their /, 'They opened their ') + (r.op && r.op.n > 1 ? `. ${r.op.n} times so far.` : '.')] : x[1] === 'got' ? [`${called(r)} wrote back`, short(words(x)[1].replace(/\s+/g, ' ').trim(), 120)] : x[1] === 'form' ? [`${called(r)} filled out your form`, 'Call them first.'] : x[1] === 'book' ? [`${called(r)} booked a call`, x[2]] : x[1] === 'won' || x[1] === 'pay' ? [`${called(r)} paid`, short(x[2], 120)] : [`${called(r)} said yes`, `${(x[5] && x[5].vn) || 'Your agent'} just talked to them.`];
  const to = (r, x) => (/^(got|form)$/.test(x[1]) ? '#inbox=' : '#c=') + r.id; // what they wrote opens in the inbox
  const news = (x) => /^(seen|got|form|book|pay|won)$/.test(x[1]) || x[1] === 'call' && !!x[5] && X2.YES.test(x[5].o);
  let told = +box.get('belt') || 0; if (!told) { told = NOW(); box.set('belt', String(told)); } // the newest thing he's heard about. The first time, that's right now, so old news doesn't ring.
  function check(quiet) { // quiet: something else already said it on the page
    if (!A.D) return; const l = []; A.D.people.forEach((r) => r.log.forEach((x) => { if (x[0] > told && x[0] <= NOW() + MIN && news(x)) l.push([r, x]); })); if (!l.length) return; l.sort((a, b) => a[1][0] - b[1][0]); const newest = l[l.length - 1][1][0], other = +box.get('belt') || 0; told = newest; if (other >= newest) return; box.set('belt', String(newest)); // another tab already told him
    const fresh = l.filter(([, x]) => x[0] > NOW() - 12 * HOUR); if (!fresh.length) return; const [r, x] = fresh[fresh.length - 1], w = what(r, x);
    if (live() && (document.hidden || !document.hasFocus())) fresh.slice(-4).forEach(([r1, x1]) => { const y = what(r1, x1); try { const n = new Notification(y[0], { body: y[1], tag: 'hx' + r1.id + x1[1], icon: 'img/logo.png' }); n.onclick = () => { window.focus(); go(to(r1, x1)); n.close(); }; } catch { /* the page still says it */ } });
    if (!(quiet && x[1] === 'got') && x[1] !== 'call') say(fresh.length > 1 ? `${w[0]}. ${s(fresh.length - 1, 'more thing')} happened too.` : w[0] + '.', ['See them', () => go(to(r, x))]);
  }
  const btn = () => !can ? '' : h`<button class="lk bl-b" type="button" data-do="bell" aria-pressed="${String(live())}">${ic('bell', 17)}<span>${live() ? 'Alerts are on' : 'Alert me on this computer'}</span></button>`;
  Object.assign(ACT, {
    async bell() {
      if (live()) { box.set('bell', null); draw(); return say('Alerts are off. Everything still shows up here.'); } if (Notification.permission === 'denied') return say('Chrome is blocking them. Click the icon left of the address, then allow notifications.');
      const p = await Notification.requestPermission(); if (p !== 'granted') return say('They\'re still off. Press it again if you change your mind.'); box.set('bell', '1'); draw(); say('Alerts are on. Keep this tab open, even in the background.');
    },
    notme: (d) => { unsay(d.id, +d.t, 'seen'); say('Okay, that one doesn\'t count.'); }
  });
  const row = (r, x) => h`<li class="seen" data-k="${String(x[0])}seen"><i>${ic('seen', 17)}</i><div><p><b>They ${x[2].charAt(0).toLowerCase() + x[2].slice(1)}.</b></p><small>${stamp(x[0])}<button type="button" data-do="notme" data-id="${r.id}" data-t="${x[0]}">That was me</button></small></div></li>`;
  return { line, brief, why, hot, live, check, btn, row, sentIt };
};
