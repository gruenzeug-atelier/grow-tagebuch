"use strict";
const NAME = "grow-tagebuch-v6";
const DATEIEN = ["./", "index.html", "app.js", "gestaltung.js", "extras.js", "layouts.js", "render.js", "texte.js",
  "style.css", "android.css", "inter.woff2", "growapi-web.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(DATEIEN.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
/* Erst das Netz fragen (so kommen Updates an), ohne Netz den gespeicherten Stand nehmen */
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then((r) => {
      if (r && r.ok) { const kopie = r.clone(); caches.open(NAME).then((c) => c.put(e.request, kopie)); }
      return r;
    }).catch(() => caches.open(NAME).then((c) => c.match(e.request, { ignoreSearch: true })))
  );
});
