/* PLMUN Go service worker: lets the site open with weak or no signal.
   - Pages, scripts and styles: network first (so updates show), but if the network is slow or gone it uses the saved copy.
   - Main pictures (map, backgrounds, logo) are saved on the first visit; other pictures are saved when you view them. */
const CACHE = 'plmun-go-v3';
const IMG = 'plmun-go-img-v1';
const MAX_IMAGES = 60;       // keep the phone's storage small: oldest viewed pictures are dropped first
const WAIT_MS = 4000;        // on a weak signal, use the saved copy after this long
const CORE = ["index.html", "about.html", "contact.html", "student.html", "organization.html", "admissions.html", "programs.html", "news.html", "campuslife.html", "campusmap.html", "privacy.html", "map3d.html", "ar.html", "style.css", "script.js", "routes.js", "directions.js", "enhancements.js", "interactive.js", "markers.js", "aruco.js", "manifest.webmanifest"];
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

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))),
    caches.open(IMG).then(c => Promise.all(IMAGES.map(u => c.add(encodeURI(u)).catch(() => {}))))
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMG).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function trimImages(cache) {
  return cache.keys().then(keys => { if (keys.length > MAX_IMAGES) return Promise.all(keys.slice(0, keys.length - MAX_IMAGES).map(k => cache.delete(k))); });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;   // maps/fonts/etc. go straight to the network
  const isImage = req.destination === 'image' || /\.(png|jpe?g|webp|gif|svg|ico)(\?|$)/i.test(req.url);

  if (isImage) {   // pictures: saved copy first, otherwise fetch and save it
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(IMG).then(c => c.put(req, copy).then(() => trimImages(c))); }
      return res;
    })));
    return;
  }

  // pages, scripts, styles: network first, saved copy when the network is slow or offline
  e.respondWith((() => {
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    });
    const wait = new Promise((_, reject) => setTimeout(reject, WAIT_MS));
    return Promise.race([net, wait]).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(hit => hit || net.catch(() => caches.match('index.html'))));
  })());
});
