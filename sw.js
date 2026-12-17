const pwaBuild = {"version":"1fbb500cd2d67a3a","files":["SYNCH-LICENSE.txt","assets/index-Decp9Dmy.js","assets/index-DgyG0dqD.css","assets/live-recovery-D2ygjkNs.js","assets/live-recovery-message-CtxwDOPk.js","icon.svg","index.html","live-recovery.html","manifest.webmanifest"]};
/* global pwaBuild */
const scope = new URL(self.registration.scope);
const cachePrefix = 'altq-mobile:' + scope.pathname + ':';
const cacheName = cachePrefix + pwaBuild.version;
const shell = new URL('index.html', scope);
const assetUrls = pwaBuild.files.map(file => new URL(file, scope).href);
const assets = new Set(assetUrls);

self.addEventListener('install', event => {
  const requests = assetUrls.map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName).map(key => caches.delete(key)),
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  const appNavigation = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === shell.pathname);
  if (!appNavigation && !assets.has(url.href)) return;
  event.respondWith(caches.open(cacheName)
    .then(cache => cache.match(appNavigation ? shell.href : request))
    .then(hit => hit ?? fetch(request)));
});
