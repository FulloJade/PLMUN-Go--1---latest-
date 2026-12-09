/* PLMUN Go service worker: lets the site open with weak or no signal.
   Works with the host's "clean URLs" (about.html is served as /about) by saving every page under its clean address.
   - Pages: network first (so updates show); if the network is slow (4 s) or gone, the saved copy is used.
   - Scripts, styles and main pictures are saved on the first visit; other pictures are saved when viewed. */
HEAD
const CACHE = 'plmun-go-v30';

const CACHE = 'plmun-go-v26';
 2e7db4c1205072f3dd1e7911a95683f9f0a60229
const IMG = 'plmun-go-img-v2';
const EXT = 'plmun-go-ext-v1';          // icon fonts from the CDN
const MAX_IMAGES = 300;                   // oldest viewed pictures are dropped first
const WAIT_MS = 4000;
const PAGES = ["index", "about", "contact", "student", "organization", "admissions", "programs", "news", "campuslife", "campusmap", "privacy", "map3d", "ar"];
const ASSETS = ["style.css", "script.js", "routes.js", "directions.js", "enhancements.js", "interactive.js", "markers.js", "aruco.js", "manifest.webmanifest", "voice.js"];
const IMAGES = [
 "images/Building2.webp",
 "images/Building3.webp",
 "images/IMG_3497.webp",
 "images/IMG_3498.webp",
 "images/IMG_3500.webp",
 "images/IMG_3502.webp",
 "images/Research Building.webp",
 "images/admin.png",
 "images/admin.webp",
 "images/boni201(1).webp",
 "images/boni202.webp",
 "images/boni2ACR.webp",
 "images/boni301.webp",
 "images/boni302.webp",
 "images/boni303.webp",
 "images/boni304.webp",
 "images/boni305.webp",
 "images/boni306.webp",
 "images/boni307.webp",
 "images/boni308.webp",
 "images/boni3SCR.webp",
 "images/boni401.webp",
 "images/boni402.webp",
 "images/boni403.webp",
 "images/boni404.webp",
 "images/boni405.webp",
 "images/boni4ACR.webp",
 "images/boni4SCR.webp",
 "images/boniACR.webp",
 "images/boniAO.webp",
 "images/boniAVR.png",
 "images/boniBAPOL_BAPAD(T).webp",
 "images/boniBC.webp",
 "images/boniCAS(TF).webp",
 "images/boniCCJ(T).webp",
 "images/boniCITCS(1).webp",
 "images/boniCITCS.webp",
 "images/boniCL1.webp",
 "images/boniCL2.webp",
 "images/boniCL3.webp",
 "images/boniCL4.webp",
 "images/boniCTE(1).webp",
 "images/boniCTE(T).webp",
 "images/boniCTE.webp",
 "images/boniDC(UC).webp",
 "images/boniHRDMO.webp",
 "images/boniICT(HD).webp",
 "images/boniICT.webp",
 "images/boniMC(UC).webp",
 "images/boniRO(RR).webp",
 "images/boniSIA(1).webp",
 "images/boniSIA.webp",
 "images/boniSL.webp",
 "images/boniSLibrary.png",
 "images/boniSO.webp",
 "images/campus-1.jpeg",
 "images/campus-3.jpeg",
 "images/campus-4.jpg",
 "images/campus-5.jpg",
 "images/campus-6.jpg",
 "images/campus-7.jpg",
 "images/campus-8.jpeg",
 "images/campus-9.jpeg",
 "images/dp cr right.webp",
 "images/dp217.webp",
 "images/dp218.webp",
 "images/dp219.webp",
 "images/dp220.webp",
 "images/dp221.webp",
 "images/dp222.webp",
 "images/dp223.webp",
 "images/dp224.webp",
 "images/dp2SCR.webp",
 "images/dp309.webp",
 "images/dp310.webp",
 "images/dp311.webp",
 "images/dp312.webp",
 "images/dp313.webp",
 "images/dp314.webp",
 "images/dp315.webp",
 "images/dp316.webp",
 "images/dp3SCR.webp",
 "images/dp406.webp",
 "images/dp407.webp",
 "images/dp408.webp",
 "images/dp409.webp",
 "images/dp410.webp",
 "images/dp411.webp",
 "images/dp4SCR.webp",
 "images/dp501.webp",
 "images/dp502.webp",
 "images/dp503.webp",
 "images/dp504.webp",
 "images/dp505.webp",
 "images/dp506.webp",
 "images/dp507.webp",
 "images/dp508.webp",
 "images/dp509.webp",
 "images/dp510.webp",
 "images/dp5SCR.webp",
 "images/dpBL.webp",
 "images/dpCAFE.webp",
 "images/dpCBA.webp",
 "images/dpCCJ.webp",
 "images/dpCL.webp",
 "images/dpCL5.webp",
 "images/dpCL6.webp",
 "images/dpCOA.webp",
 "images/dpO12.webp",
 "images/dpO6.webp",
 "images/dpPL.webp",
 "images/dpUBR.webp",
 "images/dpVPAA.webp",
 "images/dpVPFRG.webp",
 "images/gate.jpg",
 "images/gazebo.jpg",
 "images/gym.jpg",
 "images/icon-192.png",
 "images/icon-512.png",
 "images/mappreview.jpg",
 "images/plmun.webp",
 "images/plmunlogo.png",
 "images/redcarpet.jpg",
 "images/registrar.jpg",
 "images/rlrc1CR.webp",
 "images/rlrc201.webp",
 "images/rlrc202.webp",
 "images/rlrc2CR.webp",
 "images/rlrc301.webp",
 "images/rlrc302.webp",
 "images/rlrc303.webp",
 "images/rlrc304.webp",
 "images/rlrc305.webp",
 "images/rlrc3FCR.webp",
 "images/rlrc403.webp",
 "images/rlrc404CY1.webp",
 "images/rlrc405NAL_LDR_OC.webp",
 "images/rlrc4CR.webp",
 "images/rlrcAL.webp",
 "images/rlrcB_P.webp",
 "images/rlrcCGS.webp",
 "images/rlrcCSC.webp",
 "images/rlrcCY2.webp",
 "images/rlrcEH.webp",
 "images/rlrcFIH.webp",
 "images/rlrcFO.webp",
 "images/rlrcGSOMH.webp",
 "images/rlrcLRA.webp",
 "images/rlrcOD(CCPD).webp",
 "images/rlrcOD.webp",
 "images/rlrcOR.webp",
 "images/rlrcOR_NAL_ERICU.webp",
 "images/rlrcRCWO.webp",
 "images/rlrcULRC.webp",
 "images/scCC.webp",
 "images/scCGC.webp",
 "images/scCIPAA.webp",
 "images/scDCNB.webp",
 "images/scOSA.webp",
 "images/scOSACH.webp",
 "images/scPD.webp",
 "images/scPLMUNC.webp",
 "images/scROTCO.webp",
 "images/scTWP.webp",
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
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.pathname.startsWith('/api/')) return;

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
