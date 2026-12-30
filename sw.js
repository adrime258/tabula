// Guarda la app para usarla sin conexión. Al publicar cambios, sube el número de versión.
const V = 'tabula-20';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const big = /\.webp$/.test(new URL(e.request.url).pathname);
  const net = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(s => s.put(e.request, c)); } return r; });
  e.respondWith(big ? caches.match(e.request).then(r => r || net()) : net().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
