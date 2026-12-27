// Increase VERSION with every release: installed apps fetch the files again only when this file changes.
const VERSION = 1;
const PREFIX = 'arbeitszeit-';
const CACHE = PREFIX + VERSION;
const FILES = ['./', 'logic.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
));

// Cache storage is shared by all pages on the same github.io domain, so only this app's caches are removed.
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))
  ))
));

self.addEventListener('fetch', event => event.respondWith(
  caches.open(CACHE)
    .then(cache => cache.match(event.request, { ignoreSearch: true }))
    .then(hit => hit ?? fetch(event.request))
));
