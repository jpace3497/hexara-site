/* Plans and prices. Change a price here and in the page text, and the checkout and the Marketplace follow. m: paying monthly. y: a month when the year is paid at once. */
window.HXP = {
  basic: { n: 'Basic', m: 179, y: 143, s: 'Your website, built and looked after' },
  growth: { n: 'Growth', m: 299, y: 239, s: 'Basic, plus SEO every week' },
  autopilot: { n: 'Autopilot', m: 399, y: 319, s: 'Growth, plus we catch the calls you miss' },
  front: { n: 'Front Desk', m: 149, y: 119, s: 'For the website you already have' },
  rent: { n: 'Custom Rent Platform', m: 249, y: 199, s: 'Rent app and website for property managers' },
  food: { n: 'Restaurant website', m: 249, y: 199, s: 'Your menu, orders and pickup times' },
  hair: { n: 'Salon website', m: 249, y: 199, s: 'Stylists, open chairs and reminders' },
  gym: { n: 'Gym website', m: 249, y: 199, s: 'Classes, members and monthly payments' },
  car: { n: 'Car detailing website', m: 249, y: 199, s: 'Packages, booking and pickup texts' }
};
/* What they can add to a website. Google and Front Desk together cost less, which is what makes Growth and Autopilot add up. */
window.HXA = {
  google: { n: 'Weekly SEO', m: 120, y: 96 },
  front: { n: 'Front Desk', m: 149, y: 119 },
  book: { n: 'Booking built in', m: 70, y: 56 },
  both: { m: -49, y: -39 }
};
window.HXU = {
  /* a plan plus what they added, by the month */
  sum: function (k, a, y) { var f = y ? 'y' : 'm', t = HXP[k][f]; (a || []).forEach(function (x) { t += HXA[x][f]; }); return a && a.indexOf('google') > -1 && a.indexOf('front') > -1 ? t + HXA.both[f] : t; },
  /* the same thing as a plan, when there is one: a website and Google is Growth */
  as: function (k, a) { a = a.slice(); if (k === 'basic' && a.indexOf('book') > -1) { k = 'hair'; a.splice(a.indexOf('book'), 1); } if (k === 'basic' && a.indexOf('google') > -1) { if (a.indexOf('front') > -1) return ['autopilot', []]; return ['growth', []]; } return [k, a]; },
  usd: function (n) { return '$' + Math.round(n).toLocaleString('en-US'); },
  mo: function (k, y) { var p = HXP[k]; return y ? p.y : p.m; },
  due: function (k, y) { var p = HXP[k]; return y ? p.y * 12 : p.m; },
  save: function (k) { var p = HXP[k]; return (p.m - p.y) * 12; },
  calm: matchMedia('(prefers-reduced-motion: reduce)'),
  /* a real US number: ten digits, with an area code that exists */
  phone: function (v) { var d = String(v || '').split(/x|ext/i)[0].replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return /^[2-9][0-8]\d[2-9]\d{6}$/.test(d) && !/^\d11/.test(d) && !/^(\d)\1+$/.test(d); },
  /* what form bots type: one long word that keeps switching between small and capital letters */
  junk: function (v) { v = String(v || '').trim(); return /^[A-Za-z0-9]{10,}$/.test(v) && (v.match(/[a-z][A-Z]/g) || []).length > 2; },
  /* a number that counts to its new value without changing width */
  roll: (function () { var run = new Map(); return function (el, to) {
    var from = +(el.dataset.n || to), t0; el.dataset.n = to; cancelAnimationFrame(run.get(el));
    if (from === to || HXU.calm.matches || document.hidden || !el.offsetParent) { el.textContent = HXU.usd(to); return; }
    t0 = performance.now(); (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / 600)), e = 1 - Math.pow(1 - k, 3); el.textContent = HXU.usd(from + (to - from) * e); if (k < 1) run.set(el, requestAnimationFrame(f)); })(t0);
  }; })()
};
/* the pricing section */
(function () {
  var lad = document.getElementById('pl-lad'); if (!lad) return;
  var $ = function (i) { return document.getElementById(i); }, box = document.getElementById('price'), K = ['basic', 'growth', 'autopilot'], rows = [].slice.call(lad.querySelectorAll('.pl-st')), sw = [].slice.call(box.querySelectorAll('.pl-sw button')), p = 1, y = 0, U = HXU, usd = U.usd, touched = false;
  function link(k) { return 'start.html?plan=' + k + (y ? '&pay=year' : ''); }
  function draw() {
    var k = K[p]; box.classList.toggle('pl-yr', !!y); sw.forEach(function (b, i) { b.setAttribute('aria-pressed', i === y); }); lad.style.setProperty('--p', p);
    rows.forEach(function (r, i) { r.classList.toggle('got', i <= p); r.classList.toggle('on', i === p); r.querySelector('input').checked = i === p; U.roll(r.querySelector('.pl-pr b'), U.mo(K[i], y)); r.querySelector('.pl-pr small').innerHTML = (y ? '<s>' + usd(HXP[K[i]].m) + '</s>' : '') + 'a month'; });
    $('pl-sg').className = 'pl-sg s' + p; U.roll($('pl-pm'), U.mo(k, y));
    $('pl-pd').innerHTML = y ? 'you save<br>' + usd(U.save(k)) : 'about $' + Math.round(HXP[k].m * 12 / 365) + '<br>a day';
    $('pl-sv').textContent = 'save ' + usd(U.save(k)); $('pl-fd').textContent = usd(U.mo('front', y));
    $('pl-tk').innerHTML = rows[p].querySelector('.pl-tick').innerHTML;
    $('pl-go').textContent = 'Start with ' + HXP[k].n; $('pl-go').href = $('pl-go2').href = link(k); $('pl-fdl').href = link('front');
    $('pl-f1').textContent = usd(U.due(k, y)) + (y ? ' today for the whole year.' : ' today, then monthly for 12 months.');
    $('pl-f2').textContent = 'Most websites are live in about two weeks.';
    $('pl-qm').textContent = usd(U.mo(k, y)) + ' a month'; $('pl-qn').textContent = HXP[k].n + (y ? ', ' + usd(U.due(k, 1)) + ' today' : ', $0 to build');
    /* if they'd rather talk, the call form tells Joe which plan they were looking at */
    if (touched) window.HXQ = { picked: true, summary: 'Looking at ' + HXP[k].n + (y ? ', paid for the year' : ', paid monthly'), range: '', start: '—', deposit: '—', monthly: y ? usd(U.due(k, 1)) + ' for the year' : usd(HXP[k].m) + '/mo', lines: HXP[k].n + ': ' + (y ? usd(U.due(k, 1)) + '/yr' : usd(HXP[k].m) + '/mo') };
  }
  lad.addEventListener('change', function (e) { p = +e.target.value; touched = true; draw(); });
  sw.forEach(function (b, i) { b.addEventListener('click', function () { y = i; touched = true; draw(); }); });
  /* links from other pages: #pick=seo, #plan=autopilot,year */
  function pre() { var m = /^#(pick|plan)=([a-z,]+)$/.exec(location.hash); if (!m) return; var a = m[2].split(','); if (a.indexOf('year') > -1) y = 1; K.forEach(function (k, i) { if (a.indexOf(k) > -1) p = i; }); if (/textback|booking|followup|reviews/.test(m[2])) p = 2; else if (/seo|premium/.test(m[2])) p = 1; draw(); var go = function () { box.scrollIntoView({ behavior: 'instant', block: 'start' }); }; go(); addEventListener('load', go); }
  addEventListener('hashchange', pre); draw(); pre();
  /* the small bar on phones shows while the big button is off screen */
  var pin = $('pl-pin'), big = true, near = false; function bar() { pin.classList.toggle('show', near && !big); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (a) { a.forEach(function (x) { if (x.target === $('pl-go')) big = x.isIntersecting || x.boundingClientRect.top < 0; else near = x.isIntersecting; }); bar(); }, { rootMargin: '-90px 0px -24px 0px' }); io.observe($('pl-go')); io.observe(box); }
})();
