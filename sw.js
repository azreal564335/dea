const CACHE_NAME = 'dea-v11';
const ASSETS = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/css/school-3d.css',
  '/css/school-immersive.css',
  '/css/achievements.css',
  '/data/typing-drills.js',
  '/data/curriculum.js',
  '/data/school-math-gen.js',
  '/data/school-zh-en.js',
  '/data/school-sci-soc.js',
  '/js/ui-modal.js',
  '/js/typing-dojo.js',
  '/js/simulators.js',
  '/js/island-scene.js',
  '/js/school-map3d.js',
  '/js/school-adventure.js',
  '/js/achievements.js',
  '/js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/index.html')))
  );
});

