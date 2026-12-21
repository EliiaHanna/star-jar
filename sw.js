// Star Jar offline cache. Bump VERSION when the app files change.
const VERSION = 'starjar-v19';
const ART = ["https://cdn.creativeclaw.co/u/0ce28643/images/5a314527-73d2-4053-be2c-cb05d069fb40.png", "https://cdn.creativeclaw.co/u/0ce28643/images/46b4dff5-a93f-4ff1-9e2d-c1d4b9fcf6cb.png", "https://cdn.creativeclaw.co/u/0ce28643/images/002c127d-9880-41c0-a4f4-e737f9a57278.png", "https://cdn.creativeclaw.co/u/0ce28643/images/8bad9a29-82e2-4e89-b379-0c6cb1ee6ab8.png", "https://cdn.creativeclaw.co/u/0ce28643/images/e87846a0-aabc-4f4f-b089-47c75c401cea.png", "https://cdn.creativeclaw.co/u/0ce28643/images/ed064e51-b075-4fed-84e7-253cfd9abfc0.png", "https://cdn.creativeclaw.co/u/0ce28643/images/45ebbe6d-4f99-4bb5-b531-77f1cc68b267.jpg", "https://cdn.creativeclaw.co/u/0ce28643/images/a5d7527b-410e-491b-8b80-7d0f76470d8f.jpg", "https://cdn.creativeclaw.co/u/0ce28643/images/22246f37-04fb-4584-8efe-a6a2c1de48bf.jpg", "https://cdn.creativeclaw.co/u/0ce28643/images/18a63a95-aefa-4d12-9cda-4e5b43d6203d.jpg"];
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).then(() =>
    // painted art lives on the image host: save a copy now so it works offline too
    Promise.all(ART.map(u => fetch(new Request(u, {mode:'no-cors'})).then(res => c.put(u, res)).catch(() => {}))))).then(() => self.skipWaiting()));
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
