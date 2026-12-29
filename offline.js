/* Offline-Start: wird von sw.js und repup/sw.js eingebunden. Mit Netz kommt immer die neue Fassung,
   ohne Netz (oder wenn es länger als 2,5 s dauert) die zuletzt gespeicherte. */
const OFF = 'makro-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.txt') || q.headers.has('range')) return;
  const nav = q.mode === 'navigate', ver = !nav && u.searchParams.has('v'), big = !nav && (/\.(csv|bin|png|svg)$/.test(u.pathname) || u.pathname.includes('/lib/')), key = nav ? u.origin + u.pathname : q.url;
  e.respondWith((async () => {
    const c = await caches.open(OFF), old = await c.match(key);
    if (old && ver) return old;
    const net = fetch(q).then(async r => {
      if (r.ok && r.type === 'basic' && !r.redirected) {
        await c.put(key, r.clone());
        /* ältere Versionen derselben Datei aufräumen */
        if (ver) for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname && k.url !== key) await c.delete(k);
      }
      return r;
    });
    e.waitUntil(net.catch(() => {}));
    if (old && big) return old;
    const any = () => old || c.match(key, { ignoreSearch: true });
    try {
      const r = old ? await Promise.race([net, new Promise(ok => setTimeout(ok, 2500))]) : await net;
      return r && (r.ok || !old) ? r : old;
    } catch (err) { const r = await any(); if (r) return r; throw err }
  })());
});
