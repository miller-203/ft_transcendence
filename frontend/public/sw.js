
const CACHE = 'learnhub-pwa-v1'

const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/pwa-192.png',
  '/pwa-512.png',
]

// INSTALL
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)

    const response = await fetch('/index.html')
    if (!response.ok) throw new Error('Failed to load app shell')

    await cache.put('/index.html', response)

    const manifest = await fetch('/vite-manifest.json').then(response => {
      if (!response.ok) throw new Error('Failed to load Vite manifest')
      return response.json()
    })

    const assets = Object.values(manifest).flatMap(entry => [
      entry.file,
      ...(entry.css || []),
      ...(entry.assets || [])
    ]).map(path => `/${path}`)

    const files = new Set([...SHELL, ...assets])
    files.delete('/index.html')

    await cache.addAll(files)
    await self.skipWaiting()
  })())
})

// ACTIVATE
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const oldCaches = (await caches.keys()).filter(
      name => name.startsWith('learnhub-pwa-') && name !== CACHE
    )

    await Promise.all(oldCaches.map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

// FETCH
self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  const path = url.pathname

  if (url.origin !== self.location.origin) return

  if (
    path === '/api' || path.startsWith('/api/') ||
    path === '/uploads' || path.startsWith('/uploads/')
  ) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html'))
    )
    return
  }

  const staticFiles = [
    '/favicon.svg',
    '/apple-touch-icon.png',
    '/manifest.webmanifest',
    '/pwa-192.png',
    '/pwa-512.png'
  ]

  if (!path.startsWith('/assets/') && !staticFiles.includes(path)) return

  event.respondWith((async () => {
    const cached = await caches.match(request)
    if (cached) return cached

    const response = await fetch(request)

    if (response.ok) {
      const cache = await caches.open(CACHE)
      await cache.put(request, response.clone())
    }

    return response
  })())
})
