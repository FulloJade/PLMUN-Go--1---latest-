/* PLMUN Go service worker: lets the site open with weak or no signal.
   Works with the host's "clean URLs" (about.html is served as /about) by saving every page under its clean address.
   - Pages: network first (so updates show); if the network is slow (4 s) or gone, the saved copy is used.
   - Scripts, styles and main pictures are saved on the first visit; other pictures are saved when viewed. */
const CACHE = 'plmun-go-v4';
const IMG = 'plmun-go-img-v1';
const EXT = 'plmun-go-ext-v1';          // icon fonts from the CDN
const MAX_IMAGES = 60;                   // oldest viewed pictures are dropped first
const WAIT_MS = 4000;
const PAGES = ["index", "about", "contact", "student", "organization", "admissions", "programs", "news", "campuslife", "campusmap", "privacy", "map3d", "ar"];
const ASSETS = ["style.css", "script.js", "routes.js", "directions.js", "enhancements.js", "interactive.js", "markers.js", "aruco.js", "manifest.webmanifest"];
const IMAGES = [
 "images/Building2.png",
 "images/Building3.png",
 "images/Research Building.png",
 "images/icon-192.png",
 "images/icon-512.png",
 "images/admin.png",
 "images/campus-1.jpeg",
 "images/campus-3.jpeg",
 "images/campus-4.jpg",
 "images/campus-5.jpg",
 "images/campus-6.jpg",
 "images/campus-7.jpg",
 "images/campus-8.jpeg",
 "images/campus-9.jpeg",
 "images/finalmap(updated).PNG",
 "images/gate.jpg",
 "images/gazebo.jpg",
 "images/gym.jpg",
 "images/mappreview.jpg",
 "images/plmun.png",
 "images/plmunlogo.png",
 "images/registrar.jpg",
 "images/treasury.jpg"
];
const ORIGIN = self.location.origin;

// "/about.html", "/about", "/about/" -> "/about"; "/", "/index.html" -> "/"
function cleanPath(p) {
  p = p.replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '');
  return (p === '' || p === '/index') ? '/' : p;
}
function pageKey(url) { return new Request(ORIGIN + cleanPath(new URL(url).pathname)); }

// A response that came through a redirect cannot be used for a page load, so save a plain copy.
function plain(res) {
  if (!res.redirected) return Promise.resolve(res);
  return res.blob().then(b => new Response(b, { status: 200, statusText: 'OK', headers: res.headers }));
}
function savePage(url, res) { return plain(res).then(r => caches.open(CACHE).then(c => c.put(pageKey(url), r))); }

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    ...PAGES.map(p => { const u = ORIGIN + (p === 'index' ? '/' : '/' + p + '.html'); return fetch(u).then(r => { if (r.ok) return savePage(u, r); }).catch(() => {}); }),
    caches.open(CACHE).then(c => Promise.all(ASSETS.map(u => c.add(u).catch(() => {})))),
    caches.open(IMG).then(c => Promise.all(IMAGES.map(u => c.add(encodeURI(u)).catch(() => {}))))
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMG && k !== EXT).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function trimImages(cache) {
  return cache.keys().then(keys => { if (keys.length > MAX_IMAGES) return Promise.all(keys.slice(0, keys.length - MAX_IMAGES).map(k => cache.delete(k))); });
}
function withTimeout(net, ms) { return Promise.race([net, new Promise((_, rej) => setTimeout(rej, ms))]); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin !== ORIGIN) {   // icon fonts / icon CSS from the CDN: keep a copy so icons still show offline
    if (url.hostname === 'cdnjs.cloudflare.com') {
      e.respondWith(caches.open(EXT).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    }
    return;
  }

  const isPage = req.mode === 'navigate' || req.destination === 'document';
  const isImage = req.destination === 'image' || /\.(png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname);

  if (isPage) {
    const key = pageKey(req.url);
    const net = fetch(req).then(res => { if (res.ok && res.type !== 'opaqueredirect') savePage(req.url, res.clone()); return res; });
    e.respondWith(withTimeout(net, WAIT_MS).catch(() =>
      caches.open(CACHE).then(c => c.match(key)).then(hit => hit || net.catch(() => caches.open(CACHE).then(c => c.match(ORIGIN + '/'))))));
    return;
  }

  if (isImage) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(IMG).then(c => c.put(req, copy).then(() => trimImages(c))); }
      return res;
    })));
    return;
  }

  // scripts, styles, data: network first, saved copy when slow or offline
  const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; });
  e.respondWith(withTimeout(net, WAIT_MS).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || net)));
});
