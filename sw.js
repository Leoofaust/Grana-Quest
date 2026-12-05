// Service worker do Grana Quest: deixa o app instalável e abre o "casco" mesmo sem internet.
// Estratégia: rede primeiro (você sempre recebe a versão mais nova) e cache como reserva.
// Os dados do Supabase NÃO passam por aqui: só arquivos do próprio site são guardados.
const V = "grana-quest-v2";
const SHELL = ["./", "index.html", "style.css", "app.js", "config.js", "manifest.webmanifest",
  "vendor/supabase.js", "vendor/591.supabase.js", "vendor/pdf.min.js", "vendor/pdf.worker.min.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(r.url, { cache: "no-cache" })
      .then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r.url, cp)); } return res; })
      .catch(() => caches.match(r.url).then(m => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
