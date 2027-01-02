/* Reads a list of leads however Joe has it: a PDF, a spreadsheet, a Word file, an email or plain text. The file never leaves this page. */
window.HXR = (() => {
  'use strict';
  const PDF = 'lib/pdf-4.10.38.min.js', WORK = 'lib/pdf-4.10.38.worker.min.js';
  const PHONE = /(?:\+?1[\s.-]?)?\(?([2-9]\d{2})\)?[\s.\u00b7-]?([2-9]\d{2})[\s.\u00b7-]?(\d{4})(?!\d)(\s*(?:ext\.?|x)\s*\d{1,5})?/i, MAIL = /[^\s@<>()[\],;:"“”]+@[^\s@<>()[\],;:"“”]+\.[a-z]{2,}/i;
  const WEB = /(?:https?:\/\/)?(?:www\.)?((?:[a-z0-9-]+\.)+(?:com|net|org|biz|co|us|info|io|app|shop|site|store|online|edu|gov)(?:\/[^\s,;)"”]*)?)/i, TOWN = /^[A-Z][\w .'’&()/-]{1,60},\s*(?:MA|RI|CT|NH|ME|VT|NY|NJ|Mass\.?|Massachusetts|Rhode Island|[A-Z]{2})\.?$/;
  const one = (t) => String(t == null ? '' : t).replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim(), cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : '';

  /* what a heading or a column name means. The first one that fits wins. */
  const KEYS = [
    ['ask', /how to bring it up|how to refer|open(er|ing line)|what to say|talking point|\bscript\b|\bhook\b|first line|ice ?breaker|conversation/],
    ['how', /how to (respond|apply|reply|submit)/],
    ['idea', /what to (sell|pitch|offer)|\bidea\b|^pitch|\boffer\b|solution|recommend|^sell|opportunity|upsell|suggest|selling point|fix\b/],
    ['saw', /wrong|website says|site says|issue|problem|pain\b|pain point|finding|observ|\bgaps?\b|weakness|scope|(i|we) (saw|found|noticed)|\breason|^why/],
    ['find', /find on (the )?page|exact (quote|words)/], ['src', /source|proof|evidence|where (i|we) (saw|found)/],
    ['by', /\bdue\b|deadline|clos(es|ing)|respond by/], ['bud', /budget|\bvalue\b|worth/],
    ['tel', /phone|\bcell\b|mobile|^tel\b|^number$|^call$/], ['mail', /e-?mail/], ['web', /web ?site|^site$|\burl\b|domain|web address/],
    ['rate', /rating|\bstars?\b/], ['revs', /reviews?\b/], ['pri', /priority|\btier\b|grade|score|^rank/], ['role', /^title$|\brole\b|position/],
    ['town', /\btown\b|\bcity\b|location|^area$|address|^state$/], ['what', /trade|industry|^type|categor|niche|what they do|^services?$|business type/],
    ['name', /contact|owner|^name$|person|first name|full name|decision/], ['biz', /business|company|organi[sz]ation|^shop$|^leads?$|prospect|account|^client/], ['st', /status|outcome|result/], ['note', /notes?\b|comment|detail|^about|research|next step|follow/]
  ];
  function label(t) { // [what it is, the part after the slash]
    const x = one(t).toLowerCase().replace(/[:*#_]+/g, ' ').replace(/\s+/g, ' ').trim(), [a, b] = x.split(/\s+\/\s+|\s+[-–|]\s+/); if (!a || a.length > 46) return null; const k = KEYS.find((y) => y[1].test(a)); return k ? [k[0], b && !/ctrl/.test(b) ? b : ''] : null;
  }
  const CATS = [['Missed calls', /missed.?call|voice ?mail|after.?hours|call.?back/], ['Bookings', /book|reserv|appointment|deposit/], ['Quotes', /quote|estimate/], ['Orders', /\border|cart\b|waitlist|invoice/], ['Scheduling', /schedul|pickup|route|reminder/], ['Reviews', /review/], ['Google', /\bseo\b|google|rank/], ['Website', /web ?site|\bsite\b|https|page/]];
  const SAME = { ordering: 'Orders', order: 'Orders', orders: 'Orders', booking: 'Bookings', bookings: 'Bookings', quote: 'Quotes', 'missed call': 'Missed calls', seo: 'Google' };
  function when(t) { // "Jan 14, 2027, 2 pm"
    t = one(t); if (!t || /^posted|^listed|^published/i.test(t)) return 0; const m = t.match(/([A-Z][a-z]{2,8})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})/) || t.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (!m) return 0;
    const mon = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(m[1].slice(0, 3).toLowerCase()), d = mon > -1 ? new Date(+m[3], mon, +m[2]) : /^\d/.test(m[1]) ? new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[1] - 1, +m[2]) : null; if (!d || isNaN(d)) return 0;
    const h = t.match(/(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m/i); d.setHours(h ? +h[1] % 12 + (/p/i.test(h[3]) ? 12 : 0) : 17, h && h[2] ? +h[2] : 0, 0, 0); return d.getTime();
  }
  const phone = (t) => { const m = String(t || '').match(PHONE); return m ? m.slice(1, 4).join('-') + (m[4] ? ' ext. ' + m[4].replace(/\D/g, '') : '') : ''; };
  const none = (t) => /^(none|n\/?a|no|-|unknown|not found|not listed|no website|no site)\.?$/i.test(one(t));
  function finish(r) { // one lead, cleaned up. Nothing when there's nobody to reach.
    const o = {}; for (const k in r) if (r[k] != null && r[k] !== '') o[k] = typeof r[k] === 'string' ? k === 'note' ? r[k].trim() : one(r[k]) : r[k]; const rest = [];
    if (o.tel) { const p = phone(o.tel); if (!p && !none(o.tel)) rest.push(o.tel); o.tel = p; } if (o.mail) { const m = o.mail.match(MAIL); o.mail = m ? m[0].replace(/^mailto:/i, '').replace(/\.$/, '').toLowerCase() : ''; }
    if (o.web) { if (none(o.web)) { o.web = ''; o.saw = o.saw || 'They don\'t have a website.'; } else { const m = o.web.match(WEB); if (m) o.web = m[1].replace(/\/$/, ''); } }
    if (!o.biz && o.name) { o.biz = o.name; delete o.name; } if (!o.biz) return null; o.biz = o.biz.replace(/^[\d.)#*\s-]+(?=[A-Za-z])/, '').replace(/[*_]+/g, '').replace(/\s*[-–:|,]\s*$/, '');
    if (o.rate || o.revs) { const n = parseFloat(o.rate), c = parseInt(String(o.revs || '').replace(/\D/g, ''), 10); o.stars = [n > 0 && n <= 5 ? n.toFixed(1) + ' on Google' : '', c ? c + (c === 1 ? ' review' : ' reviews') : ''].filter(Boolean).join(', '); } delete o.rate; delete o.revs;
    if (typeof o.by === 'string') { const t = when(o.by); if (!t) rest.push(o.by); o.by = t; } if (o.st && !/^(not (called|contacted)|new|open|to call|to do)$/i.test(o.st)) rest.push('Marked "' + o.st + '" on your list.'); delete o.st;
    const c = one(o.cat).toLowerCase(); o.cat = SAME[c] || cap(c) || (o.how ? '' : (CATS.find((x) => x[1].test(((o.idea || '') + ' ' + (o.saw || '')).toLowerCase())) || [''])[0]);
    o.kind = o.kind || (o.how || o.by ? 'bid' : 'cold'); if (rest.length) o.note = [o.note, ...rest].filter(Boolean).join('\n'); for (const k in o) if (o[k] === '' || o[k] === 0) delete o[k]; return o;
  }
  const good = (r) => r && r.biz && r.biz.length > 1 && (r.tel || r.mail || r.web || r.saw || r.idea || r.ask || r.town || r.via), done = (l) => { const seen = new Set(); let twice = 0; const out = l.map(finish).filter(good).filter((r) => { const k = (r.biz + '|' + (r.tel || r.mail || '')).toLowerCase(); if (seen.has(k)) { twice++; return false; } seen.add(k); return true; }); out.twice = twice; return out; };

  /* ---- tables ---- */
  function table(rows) {
    rows = rows.map((r) => r.map(one)).filter((r) => r.some(Boolean)); let at = -1, cols = null;
    for (let i = 0; i < Math.min(8, rows.length); i++) { const k = rows[i].map((c) => c.length < 47 && !PHONE.test(c) && !MAIL.test(c) ? label(c) : null), set = new Set(k.filter(Boolean).map((x) => x[0])); if (set.size > 1 && ['biz', 'name', 'tel', 'mail'].some((x) => set.has(x))) { at = i; cols = k; break; } }
    if (!cols) { // no names on the columns, so go by what's in them
      const w = Math.max(...rows.map((r) => r.length)), col = (i) => rows.map((r) => r[i] || '').filter(Boolean), most = (i, re) => { const c = col(i); return c.length && c.filter((x) => re.test(x)).length >= c.length * .6; }, used = {}, put = (i, k) => { if (used[k]) return ['note', '']; used[k] = 1; return [k, '']; };
      cols = Array.from({ length: w }, (_, i) => most(i, MAIL) ? put(i, 'mail') : most(i, PHONE) ? put(i, 'tel') : most(i, TOWN) ? put(i, 'town') : most(i, /^(https?:|www\.)|^[a-z0-9.-]+\.(com|net|org|biz|co)\b|^none$/i) ? put(i, 'web') : null);
      const long = (i) => { const c = col(i); return c.reduce((n, x) => n + x.length, 0) / (c.length || 1); }; cols.forEach((c, i) => { if (c || !col(i).length) return; cols[i] = most(i, /^\d{1,3}$|^[A-F]$/) ? ['skip', ''] : long(i) > 34 ? put(i, !used.saw ? 'saw' : !used.idea ? 'idea' : 'ask') : !used.biz ? put(i, 'biz') : put(i, !used.name ? 'name' : 'what'); });
    }
    return done(rows.slice(at + 1).map((r) => { const o = {}; r.forEach((c, i) => { const k = cols[i]; if (!c) return; if (!k) { if (at > -1 && rows[at][i] && c.length > 2) o.note = (o.note ? o.note + '\n' : '') + rows[at][i] + ': ' + c; return; } if (k[0] === 'skip') return; o[k[0]] = o[k[0]] ? o[k[0]] + (k[0] === 'town' ? ', ' : ' ') + c : c; }); return o; }));
  }
  function csv(t, sep) { const out = [[]]; let c = '', q = false; for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c.trim()) { q = true; c = ''; } else if (x === sep) { out[out.length - 1].push(c); c = ''; } else if (x === '\n') { out[out.length - 1].push(c); c = ''; out.push([]); } else if (x !== '\r') c += x; } out[out.length - 1].push(c); return out; }

  /* ---- plain text and emails ---- */
  const sign = /^\s*(sent from my|get outlook|-- ?$|best,?$|thanks,?$|regards,?$)/i, NUM = /^\s*(?:#\s*)?(\d{1,3})\s*[.)\]:]\s+(?=\S)/;
  function text(t) {
    t = String(t || '').replace(/\r/g, '').replace(/\u00a0/g, ' '); const lines = t.split('\n').map((x) => x.replace(/\s+$/, '')), full = lines.filter((x) => x.trim()); if (!full.length) return [];
    const tabs = full.filter((x) => x.includes('\t')), pipes = full.filter((x) => (x.match(/\|/g) || []).length > 1); if (tabs.length > 1 && tabs.length >= full.length * .5) return table(csv(t, '\t')); if (pipes.length > 1 && pipes.length >= full.length * .5) return table(pipes.filter((x) => !/^[\s|:-]+$/.test(x)).map((x) => x.replace(/^\s*\||\|\s*$/g, '').split('|')));
    const top = full[0].split(','); if (top.length > 2 && !PHONE.test(full[0]) && !MAIL.test(full[0]) && top.filter((c) => label(c)).length >= top.length * .6) return table(csv(t, ','));
    const nums = lines.map((x) => { const m = x.match(NUM); return m && !PHONE.test(x.slice(0, 16)) ? +m[1] : 0; }); let n = 0; const starts = []; nums.forEach((x, i) => { if (x && (x === n + 1 || !n && x < 3)) { starts.push(i); n = x; } });
    const reach = (x) => PHONE.test(x) || MAIL.test(x); let blocks;
    if (starts.length > 1) blocks = starts.map((i, j) => lines.slice(i, starts[j + 1] || lines.length));
    else { blocks = [[]]; lines.forEach((x) => { if (x.trim()) blocks[blocks.length - 1].push(x); else if (blocks[blocks.length - 1].length) blocks.push([]); }); blocks = blocks.filter((b) => b.length); if (blocks.some((b) => b.filter(reach).length > 1 && b.filter(reach).length >= b.length * .6 && !b.some((x) => /^[^:]{2,40}:\s/.test(x)))) blocks = blocks.flatMap((b) => b.filter(reach).length > 1 ? b.map((x) => [x]) : [b]);
      else if (blocks.filter((b) => !b.some(reach)).length > blocks.length * .4) { const j = []; blocks.forEach((b) => { if (j.length && !j[j.length - 1].some(reach)) j[j.length - 1].push(...b); else if (j.length && b.every((x) => { const l = x.match(/^([^:]{2,46}):/); return l && label(l[1]); })) j[j.length - 1].push(...b); else j.push(b); }); blocks = j; } }
    return done(blocks.map(block));
  }
  function bits(x, o) { // the easy parts of a line: phone, email, town, website
    const p = x.match(PHONE); if (p) { o.tel = o.tel || p[0]; x = x.replace(p[0], ' ; '); } const m = x.match(MAIL); if (m) { o.mail = o.mail || m[0]; x = x.replace(m[0], ' ; '); } const w = x.match(WEB); if (w && !/^\d/.test(w[1])) { o.web = o.web || w[1]; x = x.replace(w[0], ' ; '); }
    const c = x.match(/(?:^|[;(|–—-]|\bin\b|,)\s*([A-Z][A-Za-z.'’]+(?: [A-Z][A-Za-z.'’]+){0,2}),?\s+(MA|RI|CT|NH|Mass|Massachusetts|Rhode Island)\b\)?/); if (c && !o.town) { o.town = c[1] + ', ' + c[2]; x = x.replace(c[0], ' ; '); } return x;
  }
  function block(b) {
    const o = {}; let k = '', over = false; b.forEach((raw, i) => {
      let x = raw.replace(/^\s*[-•*–]\s+/, '').replace(/\*\*|__|^#+\s*/g, '').trim(); if (over || !x) return; if (i && sign.test(x)) { over = true; return; } if (!i) x = x.replace(NUM, ''); const m = x.match(/^([^:]{2,46}):\s*(.*)$/), l = m && !/^https?$/i.test(m[1]) ? label(m[1]) : null, bare = !m && i && x.length < 40 && x === x.toUpperCase() && /[A-Z]{4}/.test(x) ? label(x) : null;
      if (l) { k = l[0]; if (l[1] && k === 'idea') o.cat = l[1]; if (k === 'name' || k === 'biz' || k === 'tel' || k === 'mail') { const v = bits(m[2], o).split(/\s*[;|]\s*|,\s+/).map(one).filter(Boolean); if (v[0] && (k === 'name' || k === 'biz')) o[k] = v[0]; if (k === 'name' && v[1]) o.role = v[1]; } else o[k] = o[k] ? o[k] + ' ' + m[2] : m[2]; return; } if (bare) { k = bare[0]; if (bare[1]) o.cat = bare[1]; return; }
      if (k && !/^(name|biz|tel|mail|town|web)$/.test(k) && i) { o[k] = o[k] ? o[k] + ' ' + x : x; return; }
      const left = bits(x, o).split(/\s*;\s*|\s+[-–—|]\s+|,\s+(?=[^\s])/).map((y) => one(y).replace(/^[-–—|,:.(]+|[-–—|,:(]+$/g, '').trim()).filter((y) => y && !/^(tel|phone|cell|email|call|website|web|site)$/i.test(y)); left.forEach((y) => { if (TOWN.test(y)) o.town = o.town || y; else if (!o.biz) o.biz = y; else if (i < 2 && !o.name && /^[A-Z][a-z'’]+ [A-Z][a-z'’-]+$/.test(y)) o.name = y; else if (/^(pitch|sell|offer)\b/i.test(y)) o.idea = y.replace(/^(pitch|sell|offer)\s*/i, ''); else if (!o.saw && /\b(no|not|only|missing|broken|slow|old|outdated|dated|isn'?t|doesn'?t)\b/i.test(y)) o.saw = cap(y); else o.note = (o.note ? o.note + '\n' : '') + y; });
    }); return o;
  }
  function html(h) { // a table copied out of a spreadsheet, a doc or an email
    const d = new DOMParser().parseFromString(h, 'text/html'); d.querySelectorAll('style,script').forEach((x) => x.remove()); const best = [...d.querySelectorAll('table')].filter((t) => !t.querySelector('table')).map((t) => table([...t.rows].map((r) => [...r.cells].map((c) => c.textContent)))).sort((a, b) => b.length - a.length)[0]; if (best && best.length > 1) return best;
    d.querySelectorAll('br').forEach((x) => x.replaceWith('\n')); d.querySelectorAll('p,div,li,h1,h2,h3,h4,tr').forEach((x) => x.append('\n')); return text(d.body.textContent);
  }

  /* ---- PDFs ---- */
  const PART = /^(ask|how|idea|saw|find|src|by|bud|note|what)$/, part = (t) => { if (t !== t.toUpperCase() || !/[A-Z]{3}/.test(t) || /\d/.test(t)) return null; const k = label(t); return k && PART.test(k[0]) ? k : null; }; // a heading over one part of the page
  let lib; const pdfjs = () => lib = lib || import(new URL(PDF, document.baseURI).href).then((m) => { m.GlobalWorkerOptions.workerSrc = new URL(WORK, document.baseURI).href; return m; });
  async function pdf(buf) {
    const J = await pdfjs(), doc = await J.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, useWorkerFetch: false }).promise, pages = [];
    for (let n = 1; n <= Math.min(doc.numPages, 400); n++) { const p = await doc.getPage(n), v = p.getViewport({ scale: 1 }), c = await p.getTextContent(), a = await p.getAnnotations(); pages.push(lines(c.items, v.height, a.filter((x) => x.url).map((x) => ({ u: x.url, x: x.rect[0], x2: x.rect[2], y: v.height - x.rect[3], y2: v.height - x.rect[1] })))); p.cleanup(); }
    doc.destroy(); const seen = {}; pages.forEach((l) => new Set(l.map((s) => s.t.replace(/\d+/g, '0') + '|' + Math.round(s.y / 6))).forEach((k) => { seen[k] = (seen[k] || 0) + 1; })); // headers and footers say the same thing on every page
    const many = pages.length > 3, body = pages.map((l) => l.filter((s) => { if (part(s.t)) return true; if (/\b\d+ of \d+$/i.test(s.t)) return false; return !(many && seen[s.t.replace(/\d+/g, '0') + '|' + Math.round(s.y / 6)] > pages.length * .4 && !PHONE.test(s.t)); })), cards = body.map(card).filter(Boolean); if (cards.length > 1 && cards.length >= pages.length * .5) return done(cards);
    const flat = body.flatMap((l) => { const by = []; l.forEach((s) => { const b = by[by.length - 1]; if (b && Math.abs(b[0].y - s.y) < 4) b.push(s); else by.push([s]); }); return [...by.map((b) => b.map((s) => s.t)), ['']]; }), grid = flat.filter((r) => r.length > 2); if (grid.length > 2 && grid.length >= flat.filter((r) => r[0]).length * .5) { const t = table(grid); if (t.length > 1) return t; } const t = text(flat.map((r) => r.join('  ')).join('\n')); return t.length >= cards.length ? t : done(cards);
  }
  function lines(items, H, links) { // letters into words, words into lines, and which ones are links
    const it = items.filter((i) => i.str.trim()).map((i) => ({ t: i.str, x: i.transform[4], h: Math.hypot(i.transform[2], i.transform[3]) || 8, w: i.width, y: H - i.transform[5] })).sort((a, b) => Math.abs(a.y - b.y) < 2.5 ? a.x - b.x : a.y - b.y), out = [];
    it.forEach((i) => { const s = out[out.length - 1], gap = s ? i.x - s.x2 : 0; if (s && Math.abs(s.y - i.y) < 2.5 && gap < 1.4 * i.h && gap > -i.h) { s.t += (gap > .12 * i.h && !/\s$/.test(s.t) ? ' ' : '') + i.t; s.x2 = i.x + i.w; s.h = Math.max(s.h, i.h); } else out.push({ t: i.t, x: i.x, x2: i.x + i.w, y: i.y, h: i.h }); });
    return out.map((s) => { const l = links.find((k) => k.x < s.x2 - 1 && k.x2 > s.x + 1 && k.y < s.y + 1 && k.y2 > s.y - s.h * .6); return { ...s, t: one(s.t), u: l && /^https?:/i.test(l.u) ? l.u : '' }; }).filter((s) => s.t);
  }
  function card(l) { // one lead to a page: a big name on top, headings under it
    const heads = l.filter((s) => part(s.t)).map((s) => ({ ...s, k: part(s.t), b: [] })); if (!heads.length) return null; const topY = Math.min(...heads.map((s) => s.y)), above = l.filter((s) => s.y < topY - 2 && !heads.some((h) => h.y === s.y && h.x === s.x)), big = above.slice().sort((a, b) => b.h - a.h)[0]; if (!big) return null;
    const o = {}, title = above.filter((s) => Math.abs(s.h - big.h) < .6 && Math.abs(s.x - big.x) < 4); o.biz = title.map((s) => s.t).join(' '); const side = above.filter((s) => !title.includes(s)).filter((s) => { if (PHONE.test(s.t) && !o.tel) { o.tel = s.t; return false; } if (MAIL.test(s.t) && !o.mail) { o.mail = s.t; return false; } if (TOWN.test(s.t) && !o.town) { o.town = s.t; return false; } return true; });
    const bid = heads.some((h) => /SCOPE|RESPOND/.test(h.t)), min = Math.min(...side.map((s) => s.x)), who = side.filter((s) => s.x < min + 12).sort((a, b) => a.y - b.y), more = side.filter((s) => s.x >= min + 12); if (who[0]) o.name = who[0].t; if (who[1]) o[bid ? 'what' : 'role'] = who.slice(1).map((s) => s.t).join(' ');
    more.forEach((s) => { const t = when(s.t); if (t) o.by = t; else if (/\$|undisclosed/i.test(s.t)) o.bud = /undisclosed/i.test(s.t) ? '' : s.t; else if (/^ongoing$/i.test(s.t)) return; else if (/^posted/i.test(s.t)) o.note = s.t + '.'; else o.via = s.t; });
    l.filter((s) => s.y > topY - 2 && !heads.some((h) => h.y === s.y && h.x === s.x)).forEach((s) => { const c = heads.filter((h) => h.y < s.y + 1 && h.x <= s.x + 6); if (!c.length) return; const x = Math.max(...c.map((h) => h.x)), h = c.filter((y) => y.x > x - 6).sort((a, b) => b.y - a.y)[0]; h.b.push(s); });
    heads.forEach((h) => { const k = h.k[0], t = h.b.map((s) => s.t).join(' '); if (k === 'idea' && h.k[1]) o.cat = h.k[1]; if (k === 'src') { const a = h.b.find((s) => s.u); if (a) { o.src = { t: a.t, u: a.u }; } const w = h.b.find((s) => s !== a && WEB.test(s.t) && !/\s/.test(s.t)); if (w) o.web = w.t; const r = h.b.filter((s) => s !== a && s !== w && !s.u).map((s) => s.t).join(' '); if (r && o.src) o.src.w = r; o.more = [...(o.more || []), ...h.b.filter((s) => s.u && s !== a).map((s) => ({ t: s.t, u: s.u }))]; } else if (k === 'find') { const q = h.b.filter((s) => !s.u).map((s) => s.t).join(' '); if (q) o.find = q.replace(/^[“"]|[”"]$/g, ''); o.more = [...(o.more || []), ...h.b.filter((s) => s.u).map((s) => ({ t: s.t, u: s.u }))]; } else if (t) o[k] = o[k] ? o[k] + ' ' + t : t; });
    if (o.more && !o.more.length) delete o.more; if (bid) o.kind = 'bid'; return o;
  }

  /* ---- Excel and Word: both are zip files with plain text inside ---- */
  async function unzip(buf) {
    const v = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip'); const files = {}; let p = v.getUint32(e + 16, true);
    for (let i = v.getUint16(e + 10, true); i--;) { const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true); files[new TextDecoder().decode(u.subarray(p + 46, p + 46 + n))] = { how, size, at }; p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    return { names: Object.keys(files), read: async (n) => { const f = files[n]; if (!f) return ''; const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), b = u.subarray(s, s + f.size); return f.how ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(b); } };
  }
  const xml = (t) => new DOMParser().parseFromString(t, 'text/xml'), tags = (n, t) => [...n.getElementsByTagNameNS('*', t)];
  async function sheets(buf) {
    const z = await unzip(buf), out = [], str = tags(xml(await z.read('xl/sharedStrings.xml') || '<a/>'), 'si').map((x) => tags(x, 't').map((y) => y.textContent).join(''));
    for (const n of z.names.filter((x) => /^xl\/worksheets\/sheet\d+\.xml$/.test(x)).sort()) { const rows = tags(xml(await z.read(n)), 'row').map((r) => { const o = []; tags(r, 'c').forEach((c) => { const a = (c.getAttribute('r') || '').replace(/\d/g, ''), i = a ? [...a].reduce((m, x) => m * 26 + x.charCodeAt(0) - 64, 0) - 1 : o.length, t = c.getAttribute('t'), v = tags(c, 'v')[0], s = t === 's' ? str[+(v && v.textContent)] : t === 'inlineStr' ? tags(c, 't').map((y) => y.textContent).join('') : v ? v.textContent : ''; o[i] = s || ''; }); return Array.from(o, (x) => x || ''); }); out.push(rows); } return out;
  }
  async function xlsx(buf) { let best = []; for (const r of await sheets(buf)) { const l = table(r); if (l.length > best.length) best = l; } return best; }
  async function docx(buf) { const z = await unzip(buf), d = xml(await z.read('word/document.xml')), said = (n) => tags(n, 'p').map((p) => tags(p, 't').map((x) => x.textContent).join('')).join('\n'), t = tags(d, 'tbl').map((x) => table(tags(x, 'tr').map((r) => tags(r, 'tc').map(said)))).sort((a, b) => b.length - a.length)[0]; return t && t.length > 1 ? t : text(said(d)); }

  async function file(f) { // f: a File, or anything with a name and the bytes
    const buf = f.arrayBuffer ? await f.arrayBuffer() : f.buf, h = new Uint8Array(buf.slice(0, 4)), n = String(f.name || '').toLowerCase(), s = () => new TextDecoder().decode(buf);
    if (h[0] === 0x25 && h[1] === 0x50) return pdf(buf); if (h[0] === 0x50 && h[1] === 0x4b) return /\.docx$/.test(n) ? docx(buf) : /\.xlsx?$|\.xlsm$/.test(n) ? xlsx(buf) : docx(buf).catch(() => xlsx(buf)); if (h[0] === 0xff && h[1] === 0xd8 || h[0] === 0x89 && h[1] === 0x50 || /\.(heic|gif|webp)$/.test(n)) throw new Error('picture'); if (h[0] === 0xd0 && h[1] === 0xcf) throw new Error('old');
    const t = s(); return /\.csv$/.test(n) ? table(csv(t, (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',')) : /\.html?$/.test(n) || /^\s*<(!doctype|html|table)/i.test(t) ? html(t) : text(t);
  }
  async function rows(f) { // every row just as it is, one list for each sheet. For the file that comes with the inboxes he buys
    const buf = f.arrayBuffer ? await f.arrayBuffer() : f.buf, h = new Uint8Array(buf.slice(0, 4)); if (h[0] === 0xd0 && h[1] === 0xcf) throw new Error('old'); if (h[0] === 0x50 && h[1] === 0x4b) return sheets(buf);
    const t = new TextDecoder(h[0] === 0xff && h[1] === 0xfe ? 'utf-16le' : 'utf-8').decode(buf).replace(/^\ufeff/, ''), top = t.split('\n')[0], n = (c) => top.split(c).length; return [csv(t, n('\t') > n(',') ? '\t' : n(';') > n(',') ? ';' : ',')];
  }
  return { file, rows, text, html, table, when };
})();
