// Keeps the whole game on the device so it opens without internet. A new version is fetched in the background and used from the next launch.
const VERSION = '5f512dbc99', CACHE = 'knuckle-mile-' + VERSION, FILES = ['manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
// While the site is being updated it can briefly serve the previous page. Only accept the page that belongs to this version; otherwise fail, and the browser tries again next time.
async function install() {
  const r = await fetch('./?v=' + VERSION, { cache: 'reload' }); if (!r.ok || !(await r.clone().text()).includes('content="' + VERSION + '"')) throw new Error('This version is not online yet');
  const c = await caches.open(CACHE); await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))); await c.put('./', r); await self.skipWaiting(); }
self.addEventListener('install', e => e.waitUntil(install()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('knuckle-mile-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request))); });
