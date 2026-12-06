// Jalali (Shamsi) date utilities — pure JS, no deps

const JD_EPOCH = 1948320.5; // Julian Day of 1 Farvardin 1

const G_DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const J_DAYS_IN_MONTH = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];

function div(a: number, b: number) {
  return Math.floor(a / b);
}

function isLeapGregorian(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function isLeapJalali(year: number) {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
    2192, 2268, 2324, 2364, 2383, 2396, 2432, 2447, 2467, 2483, 2490, 2510,
    2526, 2541, 2548, 2555,
  ];
  let gy = year + 621;
  let leapJ = false;
  let jump = 0;
  for (let i = 0; i < breaks.length; i++) {
    const jm = breaks[i];
    jump = jm - breaks[i - 1] || 0;
    if (year <= jm) {
      leapJ = div(jump, 33) * 4 + div(div(jump, 33) + 1, 4) * 4 - (div(jump, 33) + 1) * 3 >= jump % 33;
      break;
    }
  }
  let leapG = isLeapGregorian(gy);
  return leapJ && (gy % 4 === 3 || (leapG && jump < 32 && (jump % 33) % 4 === 1));
}

export function gregorianToJalali(gy: number, gm: number, gd: number) {
  const g_d_m = G_DAYS_IN_MONTH;
  if (isLeapGregorian(gy)) g_d_m[1] = 29;
  let jy = gy <= 1600 ? 0 : 979;
  gy -= gy <= 1600 ? 621 : 1600;
  let gy2 = gy > 0 ? gy - 1 : 0;
  let days =
    365 * gy +
    div(gy2, 4) -
    div(gy2, 100) +
    div(gy2, 400) -
    div(gy2, 1) +
    gd;
  for (let i = 0; i < gm - 1; i++) days += g_d_m[i];
  jy += 33 * div(days, 12053);
  days %= 12053;
  jy += 4 * div(days, 1461);
  days %= 1461;
  if (days > 365) {
    jy += div(days - 1, 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + div(days, 31) : 7 + div(days - 186, 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { jy, jm, jd };
}

export function jalaliToGregorian(jy: number, jm: number, jd: number) {
  let gy = jy <= 979 ? 621 : 1600;
  jy -= jy <= 979 ? 0 : 979;
  let days =
    365 * jy +
    div(jy, 33) * 8 +
    div((jy % 33) + 3, 4) +
    78 +
    jd;
  for (let i = 0; i < jm; ++i) days += J_DAYS_IN_MONTH[i];
  if (jy < 10 && isLeapJalali(jy + 979)) days += 1;
  gy += 400 * div(days, 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * div(--days, 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * div(days, 1461);
  days %= 1461;
  if (days > 365) {
    gy += div(days - 1, 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const sal_a = [
    0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
    31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
  ];
  let gm = 0;
  for (gm = 0; gm < 13; gm++) {
    if (gd <= sal_a[gm]) break;
    gd -= sal_a[gm];
  }
  return { gy, gm, gd };
}

const PERSIAN_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

const PERSIAN_WEEKDAYS = [
  "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه",
];

const PERSIAN_WEEKDAYS_SHORT = ["ی", "د", "س", "چ", "پ", "ج", "ش"];

export function todayJalali(): { jy: number; jm: number; jd: number } {
  const now = new Date();
  return gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function formatJalali(jy: number, jm: number, jd: number): string {
  return `${jy}/${String(jm).padStart(2, "0")}/${String(jd).padStart(2, "0")}`;
}

export function formatJalaliPretty(jy: number, jm: number, jd: number): string {
  return `${jd} ${PERSIAN_MONTHS[jm - 1]} ${jy}`;
}

export function jalaliMonthName(jm: number): string {
  return PERSIAN_MONTHS[jm - 1] || "";
}

export function weekdayShort(jy: number, jm: number, jd: number): string {
  const g = jalaliToGregorian(jy, jm, jd);
  const d = new Date(g.gy, g.gm - 1, g.gd);
  return PERSIAN_WEEKDAYS_SHORT[d.getDay()];
}

export function weekdayName(jy: number, jm: number, jd: number): string {
  const g = jalaliToGregorian(jy, jm, jd);
  const d = new Date(g.gy, g.gm - 1, g.gd);
  return PERSIAN_WEEKDAYS[d.getDay()];
}

export function daysInJalaliMonth(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalali(jy) ? 30 : 29;
}

// Build calendar grid for a month (6 weeks × 7 days, RTL: Saturday first)
export function buildMonthGrid(jy: number, jm: number): (number | null)[] {
  const dim = daysInJalaliMonth(jy, jm);
  const g = jalaliToGregorian(jy, jm, 1);
  const d = new Date(g.gy, g.gm - 1, g.gd);
  const dayOfWeek = (d.getDay() + 1) % 7; // Saturday=0, Sunday=1, ..., Friday=6
  const cells: (number | null)[] = [];
  for (let i = 0; i < dayOfWeek; i++) cells.push(null);
  for (let day = 1; day <= dim; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  while (cells.length < 42) cells.push(null);
  return cells;
}

export function parseJalaliDate(str: string): { jy: number; jm: number; jd: number } {
  const parts = str.split("/");
  return {
    jy: parseInt(parts[0], 10),
    jm: parseInt(parts[1], 10),
    jd: parseInt(parts[2], 10),
  };
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("fa-IR").format(n);
}

export function formatToman(n: number): string {
  return `${formatNumber(n)} تومان`;
}

// Persian digit conversion
const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
export function toPersianDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[parseInt(d, 10)]);
}
