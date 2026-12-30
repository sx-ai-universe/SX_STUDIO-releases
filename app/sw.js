/* Keeps the app on the phone, so it opens without internet. The app's own files are asked for anew each time there is a
   connection (a new version comes by itself); designs and sounds are kept once they were used. */
const APP = "sx-app-e249e422", DATA = "sx-data-5529ddfa-free";
const FIRST = ["./","app.webmanifest","a/BigSubs-DNpNIDb-.js","a/cards-worker-BC8-Ldfy.js","a/cut.worker-C1yRGnPt.js","a/ear.worker-DM6joSyc.js","a/index-DG1BrqoE.js","a/index-pjagvoI2.css","a/MotionMore-D_ZZNhlk.js","a/thumb-BgG4PXda.js","a/Thumb-BxtVyR4p.js","a/thumb-D-i--EDS.css","a/ThumbColour-DOrOPZjt.js","a/__vite-browser-external-BIHI7g3E.js","ui/anek-bn.woff2","ui/anek-la.woff2","ui/apple-touch-icon.png","ui/icon-192.png","ui/icon-512.png","ui/icon-mask.png","ui/logo.webp","ui/yt-cover.webp","ui/yt-thumb-2.webp","data/index.json","data/sx-logo.png","data/fonts/hind.woff2","data/fonts/noto.woff2","data/fonts/serif.woff2","data/fonts/galada.woff2","ear2/ear.js","ear2/ear.wasm","ear2/vad.bin"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(APP).then((c) => c.addAll(FIRST.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("sx-") && k !== APP && k !== DATA).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
/* The speech engine (iPhone, ear.ts) needs threads, and browsers allow them only on a page with these two lines; so they are there on every server and offline too. */
const seal = (r) => { if (!r || !r.status || r.type === "opaque" || r.headers.has("Cross-Origin-Embedder-Policy")) return r; const h = new Headers(r.headers); h.delete("Content-Encoding"); h.delete("Content-Length"); h.set("Cross-Origin-Opener-Policy", "same-origin"); h.set("Cross-Origin-Embedder-Policy", "require-corp"); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const page = e.request.mode === "navigate", key = page ? new URL("./", self.registration.scope).href : e.request, still = /\/(data|a|ui|thumbs)\//.test(u.pathname);
  const fresh = async (store) => { const r = await fetch(page ? new Request(e.request.url, { cache: "no-cache" }) : e.request); if (r.ok && r.status === 200) await (await caches.open(store)).put(key, r.clone()); return r; };
  e.respondWith((still ? caches.match(key).then((h) => h ?? fresh(/\/(data|thumbs)\//.test(u.pathname) ? DATA : APP)) : fresh(APP).catch(async () => (await caches.match(key)) ?? Response.error())).then(seal));
});
