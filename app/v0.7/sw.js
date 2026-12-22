const SHELL_VER = 'hatoomi-shell-v0.7-2';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];
const PAGES = 'hatoomi-pages-v1';
const API = 'hatoomi-api-v1';
const STATIC = 'hatoomi-static-v1';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SHELL_VER).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => {
      if (k.indexOf('hatoomi-shell-') === 0 && k !== SHELL_VER) return caches.delete(k);
    }))).then(() => self.clients.claim())
  );
});

function isPageImg(url) {
  if (url.pathname.indexOf('/api/quran/pageimg/') === 0) return true;
  if (/(^|\.)jsdelivr\.net$/.test(url.hostname) && /\/p\d+\.png$/.test(url.pathname)) return true;
  if (url.hostname === 'raw.githubusercontent.com' && /\/p\d+\.png$/.test(url.pathname)) return true;
  return false;
}
function isApi(url) {
  return url.origin === self.location.origin && /^\/api\/(quran\/(page|words|tafsir|chapters|timings|surah)|manhaj|pubmed\/(search|abstract)|version)/.test(url.pathname);
}
function isAudio(url) {
  return url.pathname.indexOf('/api/quran/audio/') === 0 || url.hostname === 'download.quranicaudio.com' || /\.mp3($|\?)/.test(url.pathname);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        const c = await caches.open(SHELL_VER);
        c.put('/', res.clone()).catch(() => {});
        return res;
      } catch (err) {
        const hit = await caches.match('/');
        if (hit) return hit;
        return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>حتومي</title><body style="background:#08120f;color:#eaf2ed;font-family:sans-serif;text-align:center;padding:40px">أوفلاين — افتح حتومي أول مرة وأنت متصل عشان يتخزن التطبيق.</body></html>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  if (isPageImg(url)) {
    e.respondWith((async () => {
      const c = await caches.open(PAGES);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()).catch(() => {});
        return res;
      } catch (err) {
        return hit || Response.error();
      }
    })());
    return;
  }

  if (isAudio(url)) return;

  if (isApi(url)) {
    e.respondWith((async () => {
      const c = await caches.open(API);
      try {
        const res = await fetch(req);
        if (res && res.ok) c.put(req, res.clone()).catch(() => {});
        return res;
      } catch (err) {
        const hit = await c.match(req);
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }

  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(STATIC);
      const hit = await c.match(req);
      const net = fetch(req).then(res => {
        if (res && res.ok) c.put(req, res.clone()).catch(() => {});
        return res;
      }).catch(() => hit);
      return hit || net;
    })());
    return;
  }
});

self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  if (d.type === 'CLEAR_PAGES') caches.delete(PAGES);
});
