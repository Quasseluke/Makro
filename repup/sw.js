importScripts('../offline.js');
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('Pause vorbei 💪', { body: 'Weiter mit dem nächsten Satz.', icon: 'icon.png', tag: 'pause' })));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(x => x.frameType === 'top-level'); return c ? c.focus() : clients.openWindow('../#training'); })); });
