/* Service worker for secretary.html only (its scope is that one page, so the app's own sw.js is not affected).
   Android shows page notifications only through a service worker, and a press on one must open the page.
   Files come from the network first, so an update is never hidden by an old copy. */
const CACHE = 'hatoomi-secretary-v1';
const FILES = ['secretary.html', 'secretary-logic.js'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), name = FILES.find(f => url.href.split(/[?#]/)[0] === new URL(f, self.location).href);
  if (e.request.method !== 'GET' || !name) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(cache.put(name, res.clone()));
      return res;
    } catch (err) {
      return (await cache.match(name)) || Response.error();
    }
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const page = new URL('secretary.html', self.location).href;
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => c.url.startsWith(page));
    return open ? open.focus() : self.clients.openWindow(page);
  })());
});
