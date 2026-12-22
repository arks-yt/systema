// Система — робота без інтернету і сповіщення.
const V = "systema-202612220621";
const SHELL = ["./", "index.html", "app.js", "style.css", "config.js", "fb.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("systema-") && k !== V && k !== "systema-state").map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
// сервер лише будить; текст складаємо тут, з даних цього пристрою
async function text() {
  let s = null; try { const r = await (await caches.open("systema-state")).match("state"); s = r && await r.json(); } catch (e) { }
  const d = new Date(), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const h = d.getHours();
  if (!s || s.day !== k) return h < 12 ? "Новий щоденний квест чекає. Почни зі склянки води." : "Сьогодні квест ще не розпочато. Зроби хоча б мінімум.";
  if (s.wo && h >= 12 && h < 20) return "Сьогодні день тренування. Кілька вправ, і бос тижня втратить здоров'я.";
  if (s.left > 0) return `Лишилось завдань: ${s.left}. Мінімум теж рахується.`;
  return "Щоденний квест виконано. Відпочивай, ти молодець.";
}
self.addEventListener("push", e => e.waitUntil(text().then(b => self.registration.showNotification("Система", { body: b, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "systema", lang: "uk" }))));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then(w => w[0] ? w[0].focus() : self.clients.openWindow("./"))); });
