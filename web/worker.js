// The build injects a content digest and only the public files.
const prefix = 'quick-quiz:' + self.registration.scope + ':'
const cacheName = prefix + VERSION
const urls = FILES.map(path => new URL(path, self.registration.scope).href)
self.addEventListener('install', event => {
  // Never evict the active release if the new download is incomplete.
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})))))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  if (url.href === self.registration.scope) url.pathname += 'index.html'
  if (!urls.includes(url.href)) return
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(url.href)) || fetch(event.request)))
})
