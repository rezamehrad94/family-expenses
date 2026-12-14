/**
 * دخل و خرج خانواده — Backend همگام‌سازی (Google Apps Script)
 * ------------------------------------------------------------------
 * این فایل را در یک پروژهٔ جدید Apps Script بچسبان، Deploy > New deployment >
 * نوع Web app، «Execute as: Me» و «Who has access: Anyone».
 * آدرس /exec که می‌گیرد را همراه با KEY در برنامه وارد کن.
 *
 * کلید را به یک رشتهٔ تصادفی طولانی تغییر بده؛ همان را در برنامه بگذار.
 * ------------------------------------------------------------------ */
const KEY = "reza-change-me-123";

// نام فایل‌ها
const FILE_NAME   = "family-expenses.json";
const BACKUP_DIR  = "backups";        // پوشهٔ پشتیبان‌ها (اتومات ساخته می‌شود)
const MAX_BACKUPS = 10;               // حداکثر تعداد پشتیبان نگه‌داری‌شده
const MAX_BYTES   = 9 * 1024 * 1024;  // ۹ مگابایت — حد مجاز payload برای doPost

/* ---------- helpers ---------- */
function _file() {
  const it = DriveApp.getFilesByName(FILE_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFile(FILE_NAME, "{}");
}
function _out(o) {
  return ContentService
    .createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
function _backupDir() {
  const its = DriveApp.getFoldersByName(BACKUP_DIR);
  return its.hasNext() ? its.next() : DriveApp.createFolder(BACKUP_DIR);
}
/** یک نسخهٔ پشتیبان از وضعیت فعلی می‌گیرد و نگهداری MAX_BACKUPS را اعمال می‌کند. */
function _saveBackup(content) {
  try {
    const dir = _backupDir();
    const ts = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || "Asia/Tehran",
      "yyyy-MM-dd_HH-mm-ss"
    );
    dir.createFile("backup-" + ts + ".json", content);
    // پاک کردن قدیمی‌ترها
    const files = [];
    const it = dir.getFiles();
    while (it.hasNext()) files.push(it.next());
    files.sort((a, b) => b.getLastUpdated() - a.getLastUpdated());
    for (let i = MAX_BACKUPS; i < files.length; i++) {
      try { files[i].setTrashed(true); } catch (e) {}
    }
  } catch (e) {
    // پشتیبان نباید جلوی پاسخ‌دهی را بگیرد؛ فقط لاگ می‌شود
    console.warn("backup failed", e && e.message);
  }
}
/** tombstoneهای قدیمی (بیش از ۹۰ روز) را پاک می‌کند تا فایل بی‌جهت بزرگ نشود. */
function _prune(del) {
  const cutoff = Date.now() - 90 * 24 * 3600 * 1000;
  let changed = false;
  for (const k in del) {
    if (typeof del[k] === "number" && del[k] < cutoff) {
      delete del[k];
      changed = true;
    }
  }
  return changed;
}
/** اعتبارسنجی سادهٔ شکل دادهٔ ورودی — جلوی خراب شدن فایل اصلی را می‌گیرد. */
function _valid(s) {
  if (!s || typeof s !== "object") return false;
  if (Array.isArray(s.txs)) {
    for (let i = 0; i < s.txs.length; i++) {
      const t = s.txs[i];
      if (!t || typeof t !== "object" || typeof t.amount !== "number") return false;
    }
  }
  return true;
}
/** merge دو snapshot با قانون «جدیدتر برنده» بر اساس نسخهٔ u (timestamp). */
function _merge(a, b) {
  const r = {
    cfg: a.cfg, cu: a.cu || 0,
    goal: a.goal || 0, gu: a.gu || 0,
    kala: a.kala, ku: a.ku || 0
  };
  if ((b.cu || 0) > r.cu || (!r.cfg && b.cfg)) { r.cfg = b.cfg; r.cu = b.cu || 0; }
  if ((b.gu || 0) > r.gu) { r.goal = b.goal; r.gu = b.gu; }
  if ((b.ku || 0) > r.ku) { r.kala = b.kala; r.ku = b.ku; }

  const del = Object.assign({}, a.del || {});
  for (const k in (b.del || {})) del[k] = Math.max(del[k] || 0, b.del[k]);

  const m = {};
  [].concat(a.txs || [], b.txs || []).forEach(function (t) {
    if (!t || !t.id) return;
    if (!m[t.id] || (t.u || 0) > (m[t.id].u || 0)) m[t.id] = t;
  });
  for (const k in del) {
    if (m[k] && (m[k].u || 0) <= del[k]) delete m[k];
  }

  _prune(del);

  r.txs = Object.keys(m).map(function (k) { return m[k]; });
  r.del = del;
  return r;
}

/* ---------- entry points ---------- */
function doGet() {
  return _out({ ok: true, name: "family-expenses", v: 1 });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); }
  catch (err) { return _out({ ok: false, error: "busy" }); }

  try {
    // اعتبارسنجی اندازهٔ payload
    const raw = (e && e.postData && e.postData.contents) || "";
    if (raw.length > MAX_BYTES) return _out({ ok: false, error: "payload_too_large" });

    let q;
    try { q = JSON.parse(raw); }
    catch (err) { return _out({ ok: false, error: "bad_json" }); }

    if (q.k !== KEY) return _out({ ok: false, error: "bad_key" });

    // خواندن وضعیت موجود
    const f = _file();
    let a = {};
    try { a = JSON.parse(f.getBlob().getDataAsString()) || {}; }
    catch (err) { a = {}; }

    // اگر کلاینت درخواست پشتیبان کرد، قبل از merge بگیر
    if (q.backup) _saveBackup(f.getBlob().getDataAsString());

    const incoming = (q.s && _valid(q.s)) ? q.s : {};
    const merged = _merge(a, incoming);

    const newContent = JSON.stringify(merged);
    f.setContent(newContent);

    return _out({ ok: true, s: merged });
  } catch (err) {
    console.error("doPost error", err && err.stack);
    return _out({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/* ---------- تابع کمکی (اختیاری) — اجرای دستی برای دیدن/ریست داده ---------- */
function _status() {
  const f = _file();
  const s = JSON.parse(f.getBlob().getDataAsString() || "{}");
  console.log("txs:", (s.txs || []).length,
              "goal:", s.goal,
              "del tombstones:", Object.keys(s.del || {}).length);
}
function _hardReset() {
  // احتیاط: همهٔ داده‌ها را پاک می‌کند (فقط با اجرای دستی از editor)
  const f = _file();
  f.setContent("{}");
  console.log("reset done");
}
