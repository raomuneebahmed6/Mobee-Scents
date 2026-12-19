// Needed so phones offer "Install app". It never caches: the admin always loads fresh from the server.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
// tapping an order alert opens that order
self.addEventListener('notificationclick', e => {
  e.notification.close()
  const url = e.notification.data || '/admin#orders'
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus().then(c => c.navigate(url)) : self.clients.openWindow(url)))
})
