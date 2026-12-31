/* 以馬內利 聖誕福音詩歌 — Service Worker
   每次更新內容請把 VER 加一，使用者下次開啟就會自動換成新版。
   音檔不經過 SW（交給瀏覽器直接串流，避免 iOS 拖曳進度問題）。 */
var VER="2026-12-16.2-eco1230-up1230-hub1230-td1230-gp1230-tp1230-srch1231";
var CACHE = "immanuel-" + VER;
var SHELL = ["./", "index.html", "lyrics.js", "lyricsync.js", "i18n.js", "manifest.webmanifest",
  "cover-v2.jpg", "cover-sc-v2.jpg", "cover-en-v2.jpg", "card.html", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("immanuel-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.indexOf("/audio/") !== -1 || req.headers.get("range")) return;
  e.respondWith(
    fetch(new Request(req,{cache:"no-cache"})).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req,{ignoreSearch:true}).then(function (m) { return m || caches.match("index.html"); });
    })
  );
});
