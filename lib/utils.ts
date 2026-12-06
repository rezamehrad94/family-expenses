import { formatNumber, toPersianDigits } from "./jalali";

export function cn(...classes: (string | false | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function toman(n: number): string {
  return `${formatNumber(n)} تومان`;
}

export function tomanShort(n: number): string {
  if (n >= 1_000_000_000) return `${toPersianDigits((n / 1_000_000_000).toFixed(1))} میلیارد`;
  if (n >= 1_000_000) return `${toPersianDigits((n / 1_000_000).toFixed(1))} میلیون`;
  if (n >= 1_000) return `${toPersianDigits((n / 1_000).toFixed(0))} هزار`;
  return formatNumber(n);
}

export function pnum(n: number | string): string {
  return toPersianDigits(n);
}

export function colorForAmount(amount: number): string {
  if (amount > 0) return "#30D158";
  return "#FF453A";
}

export function hexToRgba(hex: string, alpha: number = 1): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
