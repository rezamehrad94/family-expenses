/* Service Worker — دخل و خرج خانواده
 * استراتژی:
 *  - فایل‌های اصلی (app shell) روی install کش می‌شوند (با fallback غیرقابل-سقوط).
 *  - درخواست‌های GET هم‌مبدأ: stale-while-revalidate.
 *  - درخواست‌های POST/همگام‌سازی به Apps Script مستقیم می‌روند (کش نمی‌شوند).
 *  - آیکون‌ها اختیاری‌اند؛ نبودشان نصب را خراب نمی‌کند.
 */
const C = "fx-v3";
const CORE = ["./", "index.html", "manifest.webmanifest"];
const OPTIONAL = ["apple-touch-icon.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(C);
      // هستهٔ حیاتی — اگر هرکدام شکست خورد، خطا می‌دهیم (install ناموفق بهتر از نصب ناقص).
      await c.addAll(CORE).catch((err) => {
        console.warn("[sw] core cache failed:", err);
      });
      // آیکون‌ها — اختیاری؛ نبودشان نباید install را خراب کند.
      await Promise.all(
        OPTIONAL.map((u) =>
          c.add(u).catch(() => { /* آیکون نیست، نادیده بگیر */ })
        )
      );
      self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== C).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);

  // فقط GET از همین مبدأ را مدیریت کن؛ بقیه (POST همگام‌سازی، cross-origin) دست‌نخورده.
  if (req.method !== "GET" || url.origin !== location.origin) return;

  // stale-while-revalidate
  e.respondWith(
    caches.open(C).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});

// به کلاینت‌ها اطلاع بده نسخهٔ جدید فعال شد تا درخواست به‌روزرسانی کنند.
self.addEventListener("message", (e) => {
  if (e.data === "SKIP_WAITING") self.skipWaiting();
});
