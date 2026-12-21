const CACHE_NAME = 'learnhub-pwa-v1'
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/pwa-192.png',
  '/pwa-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(cacheAppShell().then(() => self.skipWaiting()))
})

async function cacheAppShell() {
  const cache = await caches.open(CACHE_NAME)
  const response = await fetch('/index.html')
  if (!response.ok) throw new Error('Could not cache the LearnHub app shell.')

  const html = await response.clone().text()
  await cache.put('/index.html', response)

  const manifestResponse = await fetch('/vite-manifest.json')
  if (!manifestResponse.ok) throw new Error('Could not read the Vite build manifest.')
  const manifest = await manifestResponse.json()
  const builtAssets = Object.values(manifest).flatMap((entry) => [
    entry.file,
    ...(entry.css || []),
    ...(entry.assets || []),
  ]).map((path) => `/${path}`)

  const htmlAssets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((path) => path.startsWith('/') && !path.startsWith('//'))

  const resources = new Set([...APP_SHELL, ...htmlAssets, ...builtAssets])
  resources.delete('/index.html')
  await cache.addAll([...resources])
}

self.addEventListener('activate', (event) => {
  event.waitUntil(activateCurrentCache())
})

async function activateCurrentCache() {
  const cacheNames = await caches.keys()
  await Promise.all(
    cacheNames
      .filter((name) => name.startsWith('learnhub-pwa-') && name !== CACHE_NAME)
      .map((name) => caches.delete(name)),
  )
  await self.clients.claim()
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin || isBackendRequest(url.pathname)) return

  if (request.mode === 'navigate') {
    event.respondWith(loadPageOrAppShell(request))
    return
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(loadAsset(request))
  }
})

function isBackendRequest(pathname) {
  return pathname === '/api' || pathname.startsWith('/api/') ||
    pathname === '/uploads' || pathname.startsWith('/uploads/')
}

function isStaticAsset(pathname) {
  return pathname.startsWith('/assets/') ||
    pathname === '/favicon.svg' ||
    pathname === '/apple-touch-icon.png' ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/pwa-192.png' ||
    pathname === '/pwa-512.png'
}

async function loadPageOrAppShell(request) {
  try {
    return await fetch(request)
  } catch {
    return caches.match('/index.html')
  }
}

async function loadAsset(request) {
  const cached = await caches.match(request)
  if (cached) return cached

  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME)
    await cache.put(request, response.clone())
  }
  return response
}
