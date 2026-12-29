const prefix = 'snezhok:' + self.registration.scope + ':'
const cacheName = prefix + '1'
const files = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './icons.js',
  './pet.js',
  './sky.js',
  './manifest.webmanifest',
  './assets/golos.ttf',
  './assets/pixel.ttf',
  './assets/winter.png',
  './assets/portrait.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/maskable.png',
]
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(files)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      const hit = await cache.match(request, { ignoreSearch: true })
      return hit || fetch(request)
    })(),
  )
})
