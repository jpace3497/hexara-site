// Hears Jess's calls while they're going on. Twilio sends the sound in, and three things happen with it:
// the first few seconds get turned into words, so a voicemail or a phone menu gets hung up on right away; the admin page can listen; and it can read along.
// Nothing is saved. The key for sending in and the one for listening are different: the listening one is made from the other and can't be turned back into it. Both are new for every list she calls.
// One room is one list. The page joins once and stays, and each call in that list comes into the same room, so there's nothing to catch up on when somebody picks up.
import { DurableObject } from 'cloudflare:workers';
import { clean, kind } from './words.js';
const KEY = /^[0-9a-f]{64}$/, PAGE = 'https://hexara.net', DESK = 'https://script.google.com/macros/s/AKfycbzF_Oz1CQO9f28k2Ovyej_BU403pdtM-wA-uUza25PYic_ydr-EJ7B2rrtAUjRJmuUk/exec';
const MOST = 7 * 60e3, FIRST = 12e3, IDLE = 40 * 60e3, LOUD = 500; // the longest call; how long it checks for a machine; how long a page can sit here with no calls; how loud counts as talking
const DAY = 10000, FAST = 10, READ = 46.63 / 60, READMOST = 3000; // what Cloudflare gives away each day, what a second of quick listening uses (9.7 by Cloudflare's own count on Dec 29), a second of reading along, and the most reading along gets
const no = (code) => new Response('', { status: code }), sha = async (key) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const MU = Int16Array.from({ length: 256 }, (_, i) => { const u = ~i & 255, e = (u >> 4) & 7, x = (((u & 15) << 3) + 132 << e) - 132; return u & 128 ? -x : x; }); // the phone company's kind of sound, turned into the regular kind

export default {
  async fetch(req, env) {
    const [way, key] = new URL(req.url).pathname.split('/').slice(1); if (way === 'ok') return new Response('hexara listen'); if (way === 'left') return Response.json(await env.ROOM.getByName('meter').left());
    if (!KEY.test(key || '') || !/^(in|out)$/.test(way)) return no(404); if ((req.headers.get('upgrade') || '').toLowerCase() !== 'websocket') return no(426);
    if (way === 'out' && req.headers.get('origin') !== PAGE) return no(403); return env.ROOM.getByName(way === 'in' ? await sha(key) : key).fetch(req);
  }
};

export class Room extends DurableObject {
  from = null; ears = new Set(); call = 0; sid = ''; idle = 0; end = 0; key = ''; t0 = 0; stt = null; hold = []; done = false; kept = []; spoke = 0; vm = false; old = ''; now = ''; line = {}; model = '';
  async fetch(req) {
    const [way, key] = new URL(req.url).pathname.split('/').slice(1); if (way === 'out' && this.ears.size >= 8) return no(409); const { 0: out, 1: me } = new WebSocketPair(); me.accept();
    if (way === 'in') { // a call. Everything about the last one gets cleared first.
      if (this.from) this.over(); const id = ++this.call; Object.assign(this, { from: me, key, sid: '', t0: Date.now(), done: false, stt: null, hold: [], kept: [], spoke: 0, vm: false, old: '', now: '', redo: 0, fed: 0, last: 0, bad: '', model: '', line: { them: { b: [], q: 0, on: 0 }, jess: { b: [], q: 0, on: 0 } } });
      clearTimeout(this.end); clearTimeout(this.idle); this.end = setTimeout(() => this.over(id), MOST); me.addEventListener('message', (e) => { if (this.from === me) this.take(e.data); }); const gone = () => this.over(id); me.addEventListener('close', gone); me.addEventListener('error', gone);
      this.tell({ on: 1 }); this.ctx.waitUntil(this.mine(id)); this.ctx.waitUntil(this.open(id)); setTimeout(() => { if (this.call === id) this.enough(); }, FIRST);
    } else { this.ears.add(me); me.send(JSON.stringify(this.from ? { on: 1 } : { wait: 1 })); if (this.from) this.kept.forEach((x) => me.send(x)); const bye = () => this.ears.delete(me); me.addEventListener('close', bye); me.addEventListener('error', bye); if (!this.from) this.rest(); }
    return new Response(null, { status: 101, webSocket: out });
  }
  rest() { clearTimeout(this.idle); this.idle = setTimeout(() => { if (this.from) return; const l = [...this.ears]; this.ears.clear(); l.forEach((w) => { try { w.close(1000, 'idle'); } catch { /* already closed */ } }); }, IDLE); }
  // ---- how much of today's free listening is gone. One room keeps count for all of them ----
  async left() { const d = new Date().toISOString().slice(0, 10), m = await this.ctx.storage.get('m'); return m && m.d === d ? m : { d, used: 0, fast: 0, read: 0, calls: 0, of: DAY }; }
  async add(o) { const m = await this.left(); m.used = Math.min(DAY, Math.round((m.used + (o.fast || 0) + (o.read || 0)) * 10) / 10); m.fast += o.fast || 0; m.read += o.read || 0; m.calls += o.calls || 0; if (o.out) m.used = DAY; await this.ctx.storage.put('m', m); return m; }
  count(o) { this.ctx.waitUntil(this.env.ROOM.getByName('meter').add(o).catch(() => {})); }
  gone(e) { const t = String(e && e.message || e); if (/neuron|daily|allocation|4006|quota/i.test(t)) this.count({ out: 1 }); return t.slice(0, 160); }

  tell(o) { const x = JSON.stringify(o); if (o.w && o.f || o.m) { this.kept.push(x); if (this.kept.length > 200) this.kept.shift(); } this.ears.forEach((w) => { try { w.send(x); } catch { this.ears.delete(w); } }); }
  async mine(id) { try { const j = await this.desk({}); if (!j.ok) this.over(id); } catch { /* the script's slow. The call goes on. */ } } // somebody else's sound gets thrown out
  desk(o) { return fetch(DESK, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ kind: 'ear', k: this.key, s: this.sid, ...o }) }).then((r) => r.json()); }

  // ---- the sound ----
  take(x) {
    if (typeof x !== 'string' || x.length > 6000) return; let m; try { m = JSON.parse(x); } catch { return; } if (m.event === 'stop') return this.over(this.call); if (m.event === 'start') { this.sid = String(m.start && m.start.callSid || '').slice(0, 40); const c = m.start && m.start.customParameters || {}; this.vm = !!c.vm; if (c.off) { this.fed = 0; this.enough(); } return; /* off: Efficiency's switched off, so it only plays the call */ } if (m.event !== 'media' || !m.media) return;
    const s = atob(m.media.payload || ''), n = s.length, us = m.media.track === 'outbound', b = new Uint8Array(n + 1); b[0] = us ? 1 : 0; let sum = 0; for (let i = 0; i < n; i++) { const c = s.charCodeAt(i), v = MU[c]; b[i + 1] = c; sum += v * v; } this.ears.forEach((w) => { try { w.send(b); } catch { this.ears.delete(w); } });
    const loud = Math.sqrt(sum / Math.max(1, n)) > LOUD, me = b.subarray(1); if (us && loud) this.spoke += n / 8; if (!us && !this.done) this.feed(me); this.read(us ? 'jess' : 'them', me, loud);
  }

  // ---- the first few seconds: a person, or a machine? ----
  async open(id) {
    for (const [model, how] of [['@cf/deepgram/flux', { encoding: 'linear16', sample_rate: '16000' }], ['@cf/deepgram/flux', { encoding: 'linear16', sample_rate: '16000' }], ['@cf/deepgram/nova-3', { encoding: 'linear16', sample_rate: '16000', interim_results: true, language: 'en' }]]) {
      if (this.done || this.call !== id) return; try {
        const r = await this.env.AI.run(model, how, { websocket: true }), w = r && r.webSocket; if (!w) { this.bad = model + ' ' + (r && r.status); continue; } w.accept(); if (this.done || this.call !== id) { w.close(); return; } w.addEventListener('message', (e) => { if (this.stt === w) this.hear(e.data); }); const gone = () => { if (this.stt !== w) return; this.stt = null; if (this.done || this.redo) return; this.redo = 1; if (this.now) { this.old = clean(this.old + ' ' + this.now); this.now = ''; } this.ctx.waitUntil(this.open(id)); }; /* dropped out: gets back on, once */ w.addEventListener('close', gone); w.addEventListener('error', gone); this.stt = w; this.model = model; this.hold.forEach((b) => w.send(b)); this.hold = []; return;
      } catch (e) { this.bad = model + ' ' + this.gone(e); }
    }
    if (this.call !== id) return; this.hold = []; this.tell({ no: this.bad || 'x' }); this.ctx.waitUntil(this.desk({ bad: this.bad || 'no answer' }).catch(() => {})); this.enough();
  }
  feed(b) { // twice as many steps a second, which is what the listener wants
    const o = new Int16Array(b.length * 2); let p = this.last || 0; for (let i = 0; i < b.length; i++) { const v = MU[b[i]]; o[i * 2] = (p + v) >> 1; o[i * 2 + 1] = v; p = v; } this.last = p; this.fed = (this.fed || 0) + b.length; if (this.stt) { try { this.stt.send(o.buffer); } catch { this.stt = null; } } else if (this.hold.length < 250) this.hold.push(o.buffer);
  }
  hear(x) {
    if (typeof x !== 'string' || this.done) return; let m; try { m = JSON.parse(x); } catch { return; } let t, f = 0; if (m.type === 'TurnInfo') { t = m.transcript; f = m.event === 'EndOfTurn'; } else if (m.type === 'Results') { t = m.channel && m.channel.alternatives && m.channel.alternatives[0] && m.channel.alternatives[0].transcript; f = m.is_final; } else return; t = clean(t); if (!t) return;
    this.now = t; const all = clean(this.old + ' ' + t), k = kind(all, this.spoke > 250); if (f) { this.old = all; this.now = ''; } this.tell({ w: t, c: 'them', f: f ? 1 : 0, t: Date.now() - this.t0 }); if (k && !(k === 'voicemail' && this.vm)) this.machine(k, all);
  }
  machine(k, words) { const o = { m: k, w: words.slice(0, 300), s: this.sid }, id = this.call; this.enough(1); this.tell({ m: k, x: words.slice(-160), t: Date.now() - this.t0 }); this.ctx.waitUntil(this.desk(o).catch(() => this.desk(o)).then(() => this.call === id && this.tell({ hung: Date.now() - this.t0 }), () => {})); }
  enough() { if (this.done) return; this.done = true; this.bill(); if (this.now) this.tell({ w: this.now, c: 'them', f: 1 }); const w = this.stt; this.stt = null; this.hold = []; if (w) try { w.close(); } catch { /* already closed */ } }

  // ---- reading along, for the page ----
  read(who, b, loud) {
    const l = this.line[who]; if (!l || who === 'them' && !this.done || !this.ears.size) { if (l) { l.b = []; l.on = 0; l.q = 0; } return; } if (loud) { l.on += b.length; l.q = 0; } else l.q += b.length; if (!l.on && !loud) { l.b = [b]; return; } l.b.push(b);
    const n = l.b.length * b.length; if (l.q >= 4000 || n >= 72000) { const c = l.b, on = l.on; l.b = []; l.on = 0; l.q = 0; if (on >= 2000) this.ctx.waitUntil(this.write(who, c)); } // half a second of quiet ends a line
  }
  async write(who, c) {
    const id = this.call;
    const n = c.reduce((s, x) => s + x.length, 0), u = new Uint8Array(44 + n * 2), v = new DataView(u.buffer), s = (at, x) => { for (let i = 0; i < x.length; i++) u[at + i] = x.charCodeAt(i); }; s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true); let at = 44; c.forEach((x) => x.forEach((y) => { v.setInt16(at, MU[y], true); at += 2; }));
    let b = ''; for (let i = 0; i < u.length; i += 8192) b += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); const t = Date.now() - this.t0; try { const m = await this.env.ROOM.getByName('meter').left(); if (m.read > READMOST) return; this.count({ read: n / 8000 * READ }); const r = await this.env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: btoa(b), language: 'en', vad_filter: true }), w = clean(r && r.text); if (w && /[a-z0-9]/i.test(w) && this.call === id) this.tell({ w, c: who, f: 1, t }); } catch (e) { this.gone(e); } // the sound still comes through
  }
  bill() { if (this.fed && this.model) this.count({ fast: this.fed / 8000 * FAST, calls: 1 }); this.fed = 0; }
  over(id) { // the call's done. Whoever's listening stays right here for the next one.
    if (!this.from || id && id !== this.call) return; this.enough(); clearTimeout(this.end); const w = this.from; this.from = null; this.kept = []; try { w.close(1000, 'done'); } catch { /* already closed */ } this.tell({ off: 1 }); this.rest();
  }
}
