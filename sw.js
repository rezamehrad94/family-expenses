/* Service Worker — دخل و خرج خانواده
 * استراتژی:
 *  - فایل‌های اصلی (app shell) روی install کش می‌شوند.
 *  - خود صفحه (index.html): اول شبکه، اگر آفلاین بود یا کند بود از کش — تا اصلاحیه‌ها فوراً برسند.
 *  - بقیهٔ GETهای هم‌مبدأ: stale-while-revalidate.
 *  - POST/همگام‌سازی به Apps Script مستقیم می‌رود (کش نمی‌شود).
 *  - آیکون‌ها اختیاری‌اند؛ نبودشان نصب را خراب نمی‌کند.
 */
const C = "fx-v4";
const CORE = ["./", "index.html", "manifest.webmanifest"];
const OPTIONAL = ["apple-touch-icon.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(C);
      await c.addAll(CORE).catch((err) => console.warn("[sw] core cache failed:", err));
      await Promise.all(OPTIONAL.map((u) => c.add(u).catch(() => {})));
      self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== C).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);

  // فقط GET از همین مبدأ؛ بقیه (POST همگام‌سازی، cross-origin) دست‌نخورده.
  if (req.method !== "GET" || url.origin !== location.origin) return;

  const isPage = req.mode === "navigate" || req.destination === "document";

  e.respondWith(
    caches.open(C).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const net = fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      });
      net.catch(() => {}); // جلوگیری از unhandled rejection وقتی نتیجه استفاده نشد

      if (isPage) {
        // اول شبکه (حداکثر ۳٫۵ ثانیه)، بعد کش
        try {
          return await Promise.race([
            net,
            new Promise((_, rej) => setTimeout(rej, 3500)),
          ]);
        } catch (_) {
          return hit || (await cache.match("index.html")) || net;
        }
      }
      return hit || net;
    })
  );
});

// به کلاینت‌ها اطلاع بده نسخهٔ جدید فعال شد.
self.addEventListener("message", (e) => {
  if (e.data === "SKIP_WAITING") self.skipWaiting();
});
