/* RepUp: schickt nach Ablauf der Satzpause eine Web-Push-Nachricht.
   Makro: schickt täglich zur gewählten Uhrzeit eine, wenn die Supplemente nicht alle abgehakt sind.
   Keine Geheimnisse im Repo: das VAPID-Schlüsselpaar entsteht beim ersten Aufruf im Durable Object. */
import { DurableObject } from 'cloudflare:workers';

const ORIGIN = 'https://quasseluke.github.io';
const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
const reply = (body, status = 200) => new Response(body, { status, headers: cors });
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/* nur echte Push-Dienste als Ziel zulassen */
const okEndpoint = (u, env) => { try { const x = new URL(u); if (env.TEST_HOST && x.host === env.TEST_HOST) return true;
  return x.protocol === 'https:' && /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(x.hostname); } catch { return false; } };

/* Datum (JJJJ-MM-TT) und Minuten seit Mitternacht in einer Zeitzone */
const local = (ms, tz) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ms).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute }; };
/* nächster Zeitpunkt mit dieser Ortszeit nach "now", auch über die Zeitumstellung hinweg */
function nextAt(now, min, tz) {
  const start = Math.floor(now / 60000) * 60000;
  let t = start + (((min - local(start, tz).min) % 1440 + 1440) % 1440) * 60000;
  if (t <= now) t += 86400000;
  const off = min - local(t, tz).min;
  if (off) t += (Math.abs(off) > 720 ? off - Math.sign(off) * 1440 : off) * 60000;
  return t <= now ? t + 86400000 : t;
}

export class Pause extends DurableObject {
  async keys() {
    let k = await this.ctx.storage.get('vapid');
    if (!k) {
      const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
      k = { priv: await crypto.subtle.exportKey('jwk', p.privateKey), pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)) };
      await this.ctx.storage.put('vapid', k);
    }
    return k;
  }
  async schedule(endpoint, seconds) {
    await this.ctx.storage.put('endpoint', endpoint);
    await this.ctx.storage.setAlarm(Date.now() + seconds * 1000);
  }
  async cancel() { await this.ctx.storage.deleteAlarm(); }
  /* tägliche Erinnerung; done = Tag, an dem schon alles abgehakt ist */
  async daily(endpoint, min, tz, done) {
    await this.ctx.storage.put({ endpoint, daily: { min, tz, done } });
    await this.ctx.storage.setAlarm(nextAt(Date.now(), min, tz));
  }
  async stop() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async alarm() {
    const endpoint = await this.ctx.storage.get('endpoint');
    if (!endpoint) return;
    const daily = await this.ctx.storage.get('daily');
    if (daily) {
      await this.ctx.storage.setAlarm(nextAt(Date.now() + 60000, daily.min, daily.tz));
      if (daily.done === local(Date.now(), daily.tz).day) return;
    }
    const k = await this.env.PAUSE.get(this.env.PAUSE.idFromName('keys')).keys();
    const enc = o => b64(new TextEncoder().encode(JSON.stringify(o)));
    const data = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: ORIGIN });
    const key = await crypto.subtle.importKey('jwk', k.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(data));
    const r = await fetch(endpoint, { method: 'POST', headers: { TTL: daily ? '10800' : '120', Urgency: 'high', Authorization: `vapid t=${data}.${b64(sig)}, k=${k.pub}` } });
    if (!r.ok) console.log('Push abgelehnt', r.status, await r.text());
    if (daily && (r.status === 404 || r.status === 410)) await this.stop(); /* Gerät abgemeldet */
  }
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (req.method === 'OPTIONS') return reply(null, 204);
    if (req.method === 'GET' && path === '/key') return reply((await env.PAUSE.get(env.PAUSE.idFromName('keys')).keys()).pub);
    if (req.method === 'GET') return reply('RepUp Push läuft');
    if (req.headers.get('Origin') !== ORIGIN) return reply('nicht erlaubt', 403);
    const { endpoint, seconds, min, tz, done } = (await req.json().catch(() => null)) || {};
    if (!okEndpoint(endpoint, env)) return reply('ungültig', 400);
    if (path === '/daily' || path === '/daily/off') {
      const day = env.PAUSE.get(env.PAUSE.idFromName('daily:' + endpoint));
      if (path === '/daily/off') { await day.stop(); return reply('ok'); }
      let zone = typeof tz === 'string' && tz.length < 60; try { if (zone) local(0, tz); } catch { zone = false; }
      if (!zone || !Number.isInteger(min) || min < 0 || min > 1439 || !(done == null || /^\d{4}-\d\d-\d\d$/.test(done))) return reply('ungültig', 400);
      await day.daily(endpoint, min, tz, done ?? null);
      return reply('ok');
    }
    const obj = env.PAUSE.get(env.PAUSE.idFromName(endpoint));
    if (path === '/cancel') await obj.cancel();
    else if (path === '/schedule' && seconds > 0 && seconds <= 3600) await obj.schedule(endpoint, seconds);
    else return reply('ungültig', 400);
    return reply('ok');
  }
};
