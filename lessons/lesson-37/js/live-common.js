/* ════════════════════════════════════════════════════════════════════
   LESSON 37 (з уроку 36) · LIVE — спільний транспорт і криптографія (вчитель + учень)
   Supabase Realtime (broadcast + presence) — лише публічний ключ, без таблиць.
   Повідомлення вчителя підписані ECDSA P-256; приватне — ECDH P-256 + AES-GCM.
   Без Supabase — лише локальна демо між вкладками одного браузера.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const enc = s => new TextEncoder().encode(s);
const canCrypto = () => !!(window.crypto && crypto.subtle && window.isSecureContext !== false);
const fpOf = async pk => hex(await crypto.subtle.digest('SHA-256', enc('P256.' + pk.x + '.' + pk.y))).slice(0, 20);
const ECDH = { name: 'ECDH', namedCurve: 'P-256' }, ECDSA = { name: 'ECDSA', namedCurve: 'P-256' };
const importPub = (pk, alg, use) => crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: pk.x, y: pk.y, ext: true }, alg, false, use);
const derive = (priv, pub) => crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
async function seal(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
async function unseal(key, e) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(e.iv) }, key, unb64(e.ct)); return JSON.parse(new TextDecoder().decode(pt)); }
const configured = cfg => /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test((cfg.SUPABASE_URL || '').trim()) && !!(cfg.SUPABASE_KEY || '').trim();

function makeNet(cfg, channel) {
  return {
    kind: null, status: 'off', ch: null, sb: null, bc: null, me: null, peers: {}, timers: [],
    async connect(o) {
      this.stop(); this.me = { id: o.id || ('c' + Math.random().toString(36).slice(2, 10)), role: o.role, name: o.name || '' };
      this.onEvent = o.onEvent; this.onPeers = o.onPeers || (() => {}); this.onStatus = o.onStatus || (() => {});
      this.set('connecting');
      if (configured(cfg) && !o.localOnly) {
        try {
          const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
          this.sb = createClient(cfg.SUPABASE_URL.trim(), cfg.SUPABASE_KEY.trim(), { auth: { persistSession: false } });
          this.ch = this.sb.channel(channel + '-' + o.room, { config: { presence: { key: this.me.id }, broadcast: { self: false } } });
          this.ch.on('broadcast', { event: 'm' }, ({ payload }) => this.onEvent(payload));
          this.ch.on('presence', { event: 'sync' }, () => { const st = this.ch.presenceState(), list = []; Object.values(st).forEach(v => v[0] && list.push(v[0])); this.onPeers(list); });
          let first = true;
          await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error('timeout')), 9000);
            this.ch.subscribe(async st => {
              if (st === 'SUBSCRIBED') { try { await this.ch.track(this.me); } catch (e) { /* */ } this.set('live'); if (first) { first = false; clearTimeout(to); res(); } }
              else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { if (first) { first = false; clearTimeout(to); rej(new Error(st)); } else this.set('reconnecting'); } }); });
          this.kind = 'supabase'; return this.kind;
        } catch (e) { console.warn('Supabase realtime unavailable:', e.message || e); try { this.sb && this.ch && this.sb.removeChannel(this.ch); } catch (_) { /* */ } this.sb = null; this.ch = null; }
      }
      try {
        this.bc = new BroadcastChannel(channel + '-local-' + o.room);
        this.bc.onmessage = ev => { const m = ev.data; if (!m || !m.from) return; this.peers[m.from.id] = Object.assign({}, m.from, { ts: Date.now() }); this.onPeers(Object.values(this.peers)); if (m.t !== '__hb') this.onEvent(m); };
        this.timers.push(setInterval(() => this.send({ t: '__hb' }), 2500));
        this.timers.push(setInterval(() => { const n = Date.now(); let ch = false; for (const k in this.peers) if (n - this.peers[k].ts > 9000) { delete this.peers[k]; ch = true; } if (ch) this.onPeers(Object.values(this.peers)); }, 3000));
        this.send({ t: '__hb' }); this.kind = 'local'; this.set('local'); return 'local';
      } catch (e) { this.kind = 'none'; this.set('off'); return 'none'; }
    },
    set(s) { this.status = s; this.onStatus(s); },
    send(p) { const m = Object.assign({}, p, { from: this.me }); try { if (this.kind === 'supabase' && this.ch) this.ch.send({ type: 'broadcast', event: 'm', payload: m }); else if (this.bc) this.bc.postMessage(m); } catch (e) { /* */ } },
    stop() { this.timers.forEach(clearInterval); this.timers = []; if (this.ch) { try { this.sb.removeChannel(this.ch); } catch (e) { /* */ } } if (this.bc) { try { this.bc.close(); } catch (e) { /* */ } } this.kind = null; this.ch = null; this.bc = null; this.peers = {}; this.status = 'off'; }
  };
}
const STATUS = { live: 'Connected (Supabase Realtime)', local: 'Setup required — local demo (tabs in this browser only)', reconnecting: 'Reconnecting…', connecting: 'Connecting…', off: 'Offline' };

window.AKLive = { b64, unb64, enc, canCrypto, fpOf, ECDH, ECDSA, importPub, derive, seal, unseal, configured, makeNet, STATUS };
})();
