/* Makro: zeigt die Supplement-Erinnerung an. Welche noch offen sind, steht nur auf dem Gerät (Cache "kal-state"). */
const text = async () => {
  try {
    const r = await (await caches.open('kal-state')).match('supps'), s = await r.json();
    const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const open = s.list.filter(x => s.day !== day || !x.done).map(x => x.n);
    if (!open.length) return 'Heute ist schon alles abgehakt 🎉';
    return 'Noch offen: ' + open.slice(0, 5).join(', ') + (open.length > 5 ? ' und ' + (open.length - 5) + ' weitere' : '');
  } catch { return 'Du hast heute noch nicht alles abgehakt.'; }
};
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil(text().then(body => self.registration.showNotification('Supplemente nicht vergessen 💊', { body, icon: 'avocado-192.png', tag: 'supps' }))));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => !new URL(x.url).pathname.includes('/repup/'));
    return c ? c.focus() : self.clients.openWindow('./');
  }));
});
