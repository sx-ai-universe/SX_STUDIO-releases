/* Keeps the app on the phone, so it opens without internet. The app's own files are asked for anew each time there is a
   connection (a new version comes by itself); designs and sounds are kept once they were used. */
const APP = "sx-app-c05f2d3f", DATA = "sx-data-bacd16be";
const FIRST = ["./","app.webmanifest","a/index-D8jl1ChR.css","a/index-DYmJzA_E.js","a/__vite-browser-external-BIHI7g3E.js","ui/anek-bn.woff2","ui/anek-la.woff2","ui/apple-touch-icon.png","ui/icon-192.png","ui/icon-512.png","ui/icon-mask.png","ui/logo.webp","data/index.json","data/sx-logo.png","data/fonts/hind.woff2","data/fonts/noto.woff2","data/fonts/serif.woff2","data/fonts/galada.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(APP).then((c) => c.addAll(FIRST.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("sx-") && k !== APP && k !== DATA).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const page = e.request.mode === "navigate", key = page ? new URL("./", self.registration.scope).href : e.request, still = /\/(data|a|ui)\//.test(u.pathname);
  const fresh = async (store) => { const r = await fetch(page ? new Request(e.request.url, { cache: "no-cache" }) : e.request); if (r.ok && r.status === 200) await (await caches.open(store)).put(key, r.clone()); return r; };
  e.respondWith(still ? caches.match(key).then((h) => h ?? fresh(u.pathname.includes("/data/") ? DATA : APP)) : fresh(APP).catch(async () => (await caches.match(key)) ?? Response.error()));
});
