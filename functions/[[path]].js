// go.hexara.net/roofing/Smith-Roofing: the link you text. Messages shows a picture of the website with their name on it,
// and whoever taps it lands on hexara.net with their name already typed in.
import wasm from './pic.wasm';
import SITES from './sites.json';

const HOME = 'https://hexara.net/', BOT = /facebookexternalhit|facebot|twitterbot|whatsapp|slackbot|discordbot|telegrambot|linkedinbot|skypeuripreview|pinterest|redditbot|applebot|googlebot|google-|bingbot|embedly|iframely|vkshare|snapchat|viber|line\/|kakaotalk|preview|crawler|spider|bot\b/i;
const clean = (v) => v.replace(/[<>~\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28).trim();
const read = (seg) => { try { seg = decodeURIComponent(seg); } catch { return ''; } return clean(seg.replace(/[-+]/g, ' ').replace(/~/g, '-')); };
const write = (n) => encodeURIComponent(n.replace(/-/g, '~').replace(/ /g, '-')).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/\.$/, '%2E');
const esc = (v) => v.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c'); // words going inside a script
const go = (to, code = 302) => new Response(null, { status: code, headers: { location: to, 'cache-control': 'public, max-age=300' } });

/* Somebody opened it in a real browser, so the admin page gets to say so. Previews and robots don't run the page's script, so they never get here.
   Joe's own computers carry a cookie from the admin page and don't count. Only which website and the name in the link go on, nothing about whoever opened it. */
const TELL = 'https://script.google.com/macros/s/AKfycbzF_Oz1CQO9f28k2Ovyej_BU403pdtM-wA-uUza25PYic_ydr-EJ7B2rrtAUjRJmuUk/exec', ok = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
async function opened(c) {
  const { request } = c; if (!/^https:\/\/(go\.)?hexara\.net$/.test(request.headers.get('origin') ?? '') || BOT.test(request.headers.get('user-agent') ?? '')) return ok();
  let d; try { d = JSON.parse((await request.text()).slice(0, 400)); } catch { return ok(); }
  const s = typeof d?.s === 'string' && Object.hasOwn(SITES, d.s) ? d.s : '', n = s ? clean(String(d.n ?? '')) : '', p = !s && typeof d?.p === 'string' && /^[a-z0-9][a-z0-9-]{1,39}$/.test(d.p) ? d.p : '';
  if (p || n) c.waitUntil(fetch(TELL, { method: 'POST', redirect: 'manual', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kind: 'seen', ...(p ? { p } : { s, n }) }) }).then((r) => r.body?.cancel(), (e) => console.error(e)));
  return ok();
}

let pic; // stays loaded between visits
function draw(bin, name) {
  pic ??= new WebAssembly.Instance(wasm, {}).exports;
  const cp = [...name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].map((c) => c.codePointAt(0)).filter((c) => c < 65536);
  pic.reset(); const b = pic.room(bin.byteLength); new Uint8Array(pic.memory.buffer, b, bin.byteLength).set(new Uint8Array(bin));
  const t = pic.room(cp.length * 2 + 2); new Uint16Array(pic.memory.buffer, t, cp.length).set(cp);
  const n = pic.draw(b, t, cp.length); if (!n) throw new Error('no picture'); const at = pic.where();
  return new Uint8Array(pic.memory.buffer).slice(at, at + n);
}

function page(s, slug, name, origin, bot) {
  const to = HOME + s.f + (name ? '?for=' + encodeURIComponent(name) : ''), t = name || s.t + ', with your name on it';
  const im = name ? `${origin}/i/${slug}/${write(name)}.jpg?v=${s.v}` : `${HOME}img/og/${s.k}.jpg?v=${s.v}`, me = `${origin}/${slug}${name ? '/' + write(name) : ''}`;
  return `<!DOCTYPE html>
<html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(s.d)}"><meta name="robots" content="noindex">
<link rel="icon" href="${HOME}favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="Hexara">
<meta property="og:url" content="${esc(me)}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(s.d)}">
<meta property="og:image" content="${esc(im)}"><meta property="og:image:secure_url" content="${esc(im)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(s.t + (name ? ' for ' + name : ''))}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(t)}"><meta name="twitter:description" content="${esc(s.d)}"><meta name="twitter:image" content="${esc(im)}">
${bot ? '' : `<script>${name ? `try{if(!/(^|; )hxme=/.test(document.cookie))navigator.sendBeacon('/o',${js(JSON.stringify({ s: slug, n: name }))})}catch(e){}` : ''}location.replace(${js(to)})</script><noscript><meta http-equiv="refresh" content="0;url=${esc(to)}"></noscript>`}
<style>body{margin:0;min-height:100vh;background:#F6F7F5;font:500 18px/1.5 system-ui,sans-serif}a{position:absolute;left:-9999px}</style></head>
<body><a href="${esc(to)}">${esc(t)}</a></body></html>
`;
}

// the picture for one name: kept once it's made, so most of the time it's only handed over
const at = (o, slug, name, v) => new Request(`${o}/i/${slug}/${write(name)}.jpg?v=${v}`);
async function picture(c, u, slug, s, name) {
  const cache = caches.default, key = at(u.origin, slug, name, s.v), old = await cache.match(key); if (old) return old;
  const f = await c.env.ASSETS.fetch(new URL(`/d/${slug}.bin`, u)); if (!f.ok) throw new Error('file ' + f.status);
  const out = draw(await f.arrayBuffer(), name), r = new Response(out, { headers: { 'content-type': 'image/jpeg', 'content-length': String(out.byteLength), 'cache-control': 'public, max-age=31536000, immutable', 'access-control-allow-origin': '*' } });
  c.waitUntil(cache.put(key, r.clone())); return r;
}

export async function onRequest(c) {
  const { request } = c, u = new URL(request.url), p = u.pathname.split('/').filter(Boolean);
  if (u.hostname === 'gethexara.pages.dev') return new Response(null, { status: 301, headers: { location: 'https://go.hexara.net' + u.pathname + u.search, 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=3600' } }); // everything lives on hexara.net
  if (p[0] === 'o' && request.method === 'POST') return opened(c);
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Not here', { status: 405, headers: { allow: 'GET, HEAD' } });
  if (p[0] === 'ok') return new Response('hexara links', { headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
  if (p[0] === 'i') { // the picture
    const slug = p[1], s = Object.hasOwn(SITES, slug ?? '') && SITES[slug]; if (!s) return go(HOME + 'img/og/market.jpg');
    const name = read((p[2] ?? '').replace(/\.jpg$/i, '')), plain = `${HOME}img/og/${s.k}.jpg?v=${s.v}`; if (!name) return go(plain);
    try { return await picture(c, u, slug, s, name); } catch (e) { console.error(e); return go(plain); }
  }
  const slug = (p[0] ?? '').toLowerCase(), s = Object.hasOwn(SITES, slug) && SITES[slug]; if (!s) return go(HOME + (p.length ? 'marketplace.html' : ''));
  const name = read(p[1] ?? '') || clean(u.searchParams.get('for') ?? ''), bot = BOT.test(request.headers.get('user-agent') ?? '');
  if (bot && name) c.waitUntil(picture(c, u, slug, s, name).then((r) => r.body?.cancel(), (e) => console.error(e))); // Messages asks for the picture next, so make it now
  return new Response(page(s, slug, name, u.origin, bot), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', vary: 'User-Agent', 'x-robots-tag': 'noindex', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-content-type-options': 'nosniff' } });
}
