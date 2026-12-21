// Star Jar offline cache. Bump VERSION when the app files change.
const VERSION = 'starjar-v13';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (r, res) => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  // the app page itself: newest from the web when online, saved copy when offline
  if (r.mode === 'navigate'){
    e.respondWith(fetch(r).then(res => put(r, res)).catch(() => caches.match(r).then(h => h || caches.match('./index.html'))));
    return;
  }
  // everything else (icons, fonts): saved copy first, refreshed in the background
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => put(r, res)).catch(() => hit);
    return hit || net;
  }));
});
