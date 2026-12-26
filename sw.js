// 온라인이면 항상 최신 파일을 받고, 끊겼을 때만 보관해 둔 것을 쓴다
const C = "monun-v3", FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "favicon-48.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("monun-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== "GET" || (u.origin !== location.origin && !font) || u.pathname.endsWith("/version.json")) return;
  const keep = r => { if (r.ok || r.type === "opaque") { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; };
  e.respondWith(font && u.hostname.endsWith("gstatic.com")
    ? caches.match(e.request).then(m => m || fetch(e.request).then(keep))
    : fetch(e.request.mode === "navigate" ? new Request(e.request.url, { cache: "no-cache" }) : e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: !font }).then(m => m || Response.error())));
});
