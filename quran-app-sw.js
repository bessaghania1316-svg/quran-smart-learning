'use strict';
const CACHE = 'quran-pwa-v10';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'app-icon-192.png',
  'app-icon-512.png',
  'qasas-audio.html',
  'qasas-app.webmanifest',
  'qasas-icon-192.png',
  'qasas-icon-512.png',
  'hud.html',
  'hud-app.webmanifest',
  'hud-icon-192.png',
  'hud-icon-512.png',
  'mushaf.html',
  'data/surahs.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith('quran-pwa-') && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const isCached = FILES.some(path => new URL(path, self.location.href).href === request.url);
  if (!isCached) return;
  event.respondWith(
    fetch(request).then(async response => {
      if (response.ok) {
        try {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        } catch {}
      }
      return response;
    }).catch(() => caches.match(request))
  );
});