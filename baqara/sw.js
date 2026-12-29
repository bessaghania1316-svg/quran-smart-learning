'use strict';
const CACHE = 'qsl-baqara-app-v2';
const scope = new URL(self.registration.scope);
const shell = new URL('./', scope).href;
const allowed = new Set(['manifest.webmanifest', 'install.js', 'icon-192.png', 'icon-512.png']
  .map(path => new URL(path, scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([shell, ...allowed])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('qsl-baqara-app-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html')) {
    event.respondWith(fetch(request).then(async response => {
      if (response.ok) {
        try { await (await caches.open(CACHE)).put(shell, response.clone()); } catch {}
      }
      return response;
    }).catch(() => caches.open(CACHE).then(cache => cache.match(shell))));
    return;
  }
  const path = url.pathname.slice(scope.pathname.length);
  if (!allowed.has(url.href) && !/^pages\/(?:[2-9]|[1-4][0-9])\.webp$/.test(path)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) {
      try { await cache.put(request, response.clone()); } catch {}
    }
    return response;
  }));
});
