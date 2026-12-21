// Star Jar offline cache. Bump VERSION when the app files change.
const VERSION = 'starjar-v23';
const ART = ["https://cdn.creativeclaw.co/u/0ce28643/images/45ebbe6d-4f99-4bb5-b531-77f1cc68b267.jpg", "https://cdn.creativeclaw.co/u/0ce28643/images/a5d7527b-410e-491b-8b80-7d0f76470d8f.jpg", "https://cdn.creativeclaw.co/u/0ce28643/images/22246f37-04fb-4584-8efe-a6a2c1de48bf.jpg"];
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).then(() =>
    // painted skies live on the image host: save a copy now so they work offline too
    Promise.all(ART.map(u => fetch(new Request(u, {mode:'no-cors'})).then(res => c.put(u, res)).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (r, res) => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  // sound files stream straight from the web (iPads ask for them in pieces)
  if (r.destination === 'audio' || r.headers.has('range') || /\.mp3($|\?)/.test(r.url)) return;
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
