"use strict";

// Un único trabajador controla el hub y las herramientas bajo /medkit/.
// Incrementar esta versión cuando cambie cualquier archivo precargado.
const CACHE = "camaco-medkit-v15";
const ASSETS = [
  "./", "./index.html", "./manifest.webmanifest", "./assets/medkit.css", "./assets/medkit.js",
  "./assets/pwa-install-prompt.js", "./assets/pwa-install-prompt.css",
  "./assets/camaco-blanco.png", "./assets/medkit-icon.svg", "./assets/medkit-apple-touch.png",
  "./assets/medkit-192.png", "./assets/medkit-512.png", "./assets/medkit-maskable-512.png",
  "../img/logo-camaco.png", "./contacto/", "./contacto/index.html", "./politica-de-uso/",
  "./politica-de-uso/index.html", "./politica-de-uso/policy.js", "./lipimed/", "./lipimed/index.html",
  "./lipimed/manifest.webmanifest", "./lipimed/assets/icon.svg", "./lipimed/assets/favicon.png",
  "./lipimed/assets/apple-touch-icon.png", "./lipimed/assets/icon-192.png", "./lipimed/assets/icon-512.png",
  "./lipimed/assets/icon-maskable-512.png", "./lipimed/assets/css/lipimed.css", "./lipimed/assets/js/clinical.js",
  "./lipimed/assets/js/data.js", "./lipimed/assets/js/app.js"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith("camaco-medkit-") && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(event.request, {ignoreSearch:true}))
    .then(cached => cached || fetch(event.request)));
});
