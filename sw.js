const pwaBuild = {"version":"fc2c4b03d792ab5f","files":["SYNCH-LICENSE.txt","assets/drive-badge-z4bDkuJV.png","assets/index-C9Iv9BKD.css","assets/index-DJpWUIja.js","assets/live-recovery-DhA-8IAB.js","assets/live-recovery-message-CtxwDOPk.js","icon.svg","index.html","live-recovery.html","manifest.webmanifest"]};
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
