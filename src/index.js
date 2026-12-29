// Lets the admin page hear a call while it's going on. Twilio sends the sound in, the page listens. Nothing is kept.
// The key for sending in and the one for listening are different: the listening one is made from the other, and can't be turned back into it. Both are new for every call.
import { DurableObject } from 'cloudflare:workers';
const KEY = /^[0-9a-f]{64}$/, PAGE = 'https://hexara.net', MOST = 12 * 60e3, ALONE = 25e3; // MOST: longest a room stays open. ALONE: with nobody listening for this long, it tells Twilio to stop sending, so it stops costing.
const no = (code) => new Response('', { status: code });
const room = async (key) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map((b) => b.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env) {
    const [way, key] = new URL(req.url).pathname.split('/').slice(1); if (way === 'ok') return new Response('hexara listen');
    if (!KEY.test(key || '') || !/^(in|out)$/.test(way)) return no(404); if ((req.headers.get('upgrade') || '').toLowerCase() !== 'websocket') return no(426);
    if (way === 'out' && req.headers.get('origin') !== PAGE) return no(403); return env.ROOM.getByName(way === 'in' ? await room(key) : key).fetch(req);
  }
};

export class Room extends DurableObject {
  from = null; ears = new Set(); quiet = 0; end = 0;
  async fetch(req) {
    const way = new URL(req.url).pathname.split('/')[1]; if (way === 'in' ? this.from : this.ears.size >= 4) return no(409); const { 0: out, 1: me } = new WebSocketPair(); me.accept(); if (!this.end) this.end = setTimeout(() => this.shut(), MOST);
    if (way === 'in') {
      this.from = me; this.alone(); me.addEventListener('message', (e) => {
        if (typeof e.data !== 'string' || e.data.length > 6000) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.event === 'stop') return this.shut(); if (m.event !== 'media' || !m.media || !this.ears.size) return;
        const s = atob(m.media.payload || ''), b = new Uint8Array(s.length + 1); b[0] = m.media.track === 'outbound' ? 1 : 0; for (let i = 0; i < s.length; i++) b[i + 1] = s.charCodeAt(i); this.ears.forEach((w) => { try { w.send(b); } catch { this.ears.delete(w); } });
      }); const gone = () => this.shut(); me.addEventListener('close', gone); me.addEventListener('error', gone); this.ears.forEach((w) => w.send('on'));
    } else { this.ears.add(me); clearTimeout(this.quiet); me.send(this.from ? 'on' : 'wait'); const bye = () => { this.ears.delete(me); this.alone(); }; me.addEventListener('close', bye); me.addEventListener('error', bye); this.alone(); }
    return new Response(null, { status: 101, webSocket: out });
  }
  alone() { clearTimeout(this.quiet); if (!this.ears.size) this.quiet = setTimeout(() => this.shut(), this.from ? ALONE / 5 : ALONE); }
  shut() { clearTimeout(this.quiet); clearTimeout(this.end); this.end = 0; const f = this.from; this.from = null; [...this.ears, f].forEach((w) => { if (w) try { w.close(1000, 'done'); } catch { /* already closed */ } }); this.ears.clear(); }
}
