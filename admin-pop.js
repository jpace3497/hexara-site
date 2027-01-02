/* One small menu for the whole admin. It opens under the button he pressed, and one tap picks. Filters, order, stages and what to do with somebody all use this one. */
window.HXPOP = (A) => {
  'use strict';
  const { h, Raw, ic, paint, ACT } = A, MENU = {}; let el = null, cur = null, q = '', at = -1;
  // MENU.name = (what was on the button) => ({ t: what it's called, l: [[value, words, how many, small words]], now: the one that's picked, find: shows a search box with this in it, pick: (value, button data) => {} })
  const shown = () => { const x = q.trim().toLowerCase(), l = cur.o.l; return x ? l.filter((y) => String(y[1]).toLowerCase().split(/[\s,]+/).some((w) => w.startsWith(x)) || String(y[1]).toLowerCase().includes(x)) : l; };
  function view() {
    const o = cur.o, l = shown().slice(0, 400); return h`${o.find ? h`<label class="pp-f" data-k="f">${ic('find', 18)}<input id="ppq" type="text" autocomplete="off" spellcheck="false" placeholder="${o.find}" aria-label="${o.find}"></label>` : ''}<ul data-k="l" role="listbox" aria-label="${o.t || 'Pick one'}">${l.length ? l.map((x, i) => x[0] === '-' ? h`<li class="pp-l" data-k="${'-' + i}" role="presentation">${x[1]}</li>` : h`<li data-k="${'o' + x[0]}" role="presentation"><button type="button" role="option" tabindex="-1" data-pp="${x[0]}" aria-selected="${String(String(o.now == null ? '' : o.now) === String(x[0]))}" class="${i === at ? 'is' : ''}${x[4] ? ' ' + x[4] : ''}"><span>${x[1]}${x[3] ? h`<small>${x[3]}</small>` : ''}</span>${x[2] != null && x[2] !== '' ? h`<b>${x[2]}</b>` : ''}</button></li>`) : h`<li class="pp-n">Nothing like that</li>`}</ul>`;
  }
  const put = () => { paint(el, view()); };
  function place() {
    const b = cur.b.getBoundingClientRect(), w = Math.max(cur.o.w || 232, Math.min(b.width, 340)), low = innerHeight - b.bottom - 14, up = b.top - 14, over = low < 240 && up > low; el.style.width = w + 'px'; el.style.left = Math.max(10, Math.min(innerWidth - w - 10, cur.o.end ? b.right - w : b.left)) + 'px'; el.style.maxHeight = Math.min(420, over ? up : low) + 'px';
    if (over) { el.style.top = ''; el.style.bottom = innerHeight - b.top + 6 + 'px'; } else { el.style.bottom = ''; el.style.top = b.bottom + 6 + 'px'; }
  }
  function close(back) { if (!cur) return; const b = cur.b; b.setAttribute('aria-expanded', 'false'); cur = null; q = ''; at = -1; el.hidden = true; el.textContent = ''; if (back && document.contains(b)) b.focus({ preventScroll: true }); }
  function openAt(b, d) {
    const f = MENU[d.pop]; if (!f) return; if (!el) { el = document.createElement('div'); el.id = 'pop'; document.body.append(el); el.addEventListener('click', (e) => { const x = e.target.closest('[data-pp]'); if (x) pick(x.dataset.pp); }); } close(); const o = f(d); if (!o) return; cur = { b, d: { ...d }, o }; (document.querySelector('dialog[open]') || document.body).append(el); el.hidden = false; b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-haspopup', 'listbox'); put(); place(); const s = el.querySelector('[aria-selected=true]'); if (s) s.scrollIntoView({ block: 'nearest' }); const i = document.getElementById('ppq'); if (i && matchMedia('(hover:hover)').matches) i.focus({ preventScroll: true });
  }
  function pick(v) { const c = cur; if (!c) return; close(1); c.o.pick(v, c.d); }
  ACT.pop = (d, e, b) => { if (cur && cur.b === b) return close(1); openAt(b, d); };
  document.addEventListener('pointerdown', (e) => { if (cur && !el.contains(e.target) && !cur.b.contains(e.target)) close(); }, true);
  document.addEventListener('input', (e) => { if (e.target.id !== 'ppq' || !cur) return; q = e.target.value; at = q ? 0 : -1; put(); const u = el.querySelector('ul'); if (u) u.scrollTop = 0; });
  document.addEventListener('keydown', (e) => {
    if (!cur) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return close(1); } if (e.key === 'Tab') return close(); const l = shown().slice(0, 400), ok = l.map((x, i) => x[0] === '-' ? -1 : i).filter((i) => i > -1);
    if (/^Arrow(Down|Up)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); const i = ok.indexOf(at); at = ok[Math.max(0, Math.min(ok.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; put(); const x = el.querySelector('.is'); if (x) x.scrollIntoView({ block: 'nearest' }); return; }
    if (e.key === 'Enter' && at > -1 && l[at]) { e.preventDefault(); e.stopImmediatePropagation(); pick(l[at][0]); }
  }, true);
  document.addEventListener('scroll', (e) => { if (cur && !el.contains(e.target)) close(); }, true); addEventListener('resize', () => close()); addEventListener('hashchange', () => close());
  // the button that opens one: what it's for, and what's picked now
  const btn = (name, label, now, x) => h`<button type="button" class="pb-b${now ? ' on' : ''}" data-k="${name + ((x && x.id) || '')}" data-do="pop" data-pop="${name}"${x && x.id ? new Raw(` data-id="${A.esc(x.id)}"`) : ''} aria-haspopup="listbox" aria-expanded="false"><span>${now || x && x.soft ? h`<em>${label}</em>${now || x.soft}` : label}</span>${ic('down1', 15)}</button>`;
  A.IC.down1 = 'M6 9.500 12 15.500 18 9.500'; return { MENU, btn, close, on: () => !!cur };
};
