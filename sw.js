// sw.js di github
const CACHE_NAME = 'buku-kas-v1';
const ASSETS = [
  './',
  './index.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => {
    return Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Abaikan request ke chrome-extension dan API Google (biar sinkronisasi tetap live)
  if (e.request.url.startsWith('chrome-extension') || e.request.url.includes('script.google.com')) return;

  // Navigasi halaman: Network-First (Selalu coba ambil terbaru, kalau offline baru pakai cache)
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(response => {
        return caches.open(CACHE_NAME).then(cache => {
          cache.put(e.request, response.clone());
          return response;
        });
      }).catch(() => {
        return caches.match('./index.html');
      })
    );
    return;
  }

  // Aset statis (CSS, JS CDN, Gambar): Cache-First
  e.respondWith(
    caches.match(e.request).then((res) => {
      return res || fetch(e.request);
    })
  );
});
