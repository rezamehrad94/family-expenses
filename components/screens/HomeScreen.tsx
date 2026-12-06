"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { todayJalali, jalaliMonthName, formatNumber, toPersianDigits, formatJalali } from "@/lib/jalali";
import { tomanShort, pnum } from "@/lib/utils";
import type { ScreenName, ExpenseWithRelations } from "@/lib/types";

interface Stats {
  currentMonth: { key: string; label: string; income: number; expense: number; balance: number; expenseCount: number };
  monthly: { month: string; income: number; expense: number; key: string }[];
  categoryStats: { category: { id: number; name: string; icon: string; color: string; budget: number | null }; amount: number; count: number; percentage: number }[];
  recent: ExpenseWithRelations[];
  topExpense: ExpenseWithRelations | null;
}

interface Props {
  onNavigate: (s: ScreenName) => void;
  onAdd: () => void;
  showToast: (msg: string) => void;
  refreshKey: number;
}

export default function HomeScreen({ onNavigate, onAdd, showToast, refreshKey }: Props) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.stats.current()
      .then((data) => active && setStats(data))
      .catch(() => active && showToast("خطا در بارگذاری"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [refreshKey, showToast]);

  if (loading) return <div className="spinner" />;
  if (!stats) return <div className="empty"><div className="emoji">📊</div><div className="title">داده‌ای یافت نشد</div></div>;

  const cm = stats.currentMonth;
  const today = todayJalali();
  const maxBar = Math.max(...stats.monthly.flatMap((m) => [m.income, m.expense]), 1);

  return (
    <>
      <div className="glass-nav">
        <div className="page-head">
          <div>
            <h1>سلام رضا 👋</h1>
            <div className="subtitle">{cm.label} — امروز {formatJalali(today.jy, today.jm, today.jd)}</div>
          </div>
          <button className="chip" onClick={() => onNavigate("settings")}">⚙️</button>
        </div>
      </div>

      <div style={{ padding: "0 16px 12px" }}>
        <div className="glass glass-hero" style={{ padding: "20px 22px", borderRadius: "var(--radius-glass)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 13, color: "var(--text-3)", fontWeight: 600, marginBottom: 4 }}>موجودی این ماه</div>
              <div className="num" style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-1px", color: cm.balance >= 0 ? "var(--green)" : "var(--red)" }}>
                {cm.balance >= 0 ? "+" : ""}{pnum(tomanShort(cm.balance))}
              </div>
            </div>
            <div className="ic ic-green" style={{ width: 48, height: 48, fontSize: 24 }}>💎</div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1, padding: "12px 14px", background: "rgba(48,209,88,0.12)", borderRadius: 16 }}>
              <div style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 600, marginBottom: 2 }}>درآمد</div>
              <div className="num" style={{ fontSize: 16, fontWeight: 700, color: "var(--green)" }}>{pnum(tomanShort(cm.income))}</div>
            </div>
            <div style={{ flex: 1, padding: "12px 14px", background: "rgba(255,69,58,0.12)", borderRadius: 16 }}>
              <div style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 600, marginBottom: 2 }}>خرج</div>
              <div className="num" style={{ fontSize: 16, fontWeight: 700, color: "var(--red)" }}>{pnum(tomanShort(cm.expense))}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="sec-title">
        <span>نمودار ۶ ماه اخیر</span>
        <button className="more" onClick={() => onNavigate("reports")}>گزارش کامل</button>
      </div>
      <div className="glass" style={{ margin: "0 16px 12px", padding: "16px 12px 8px" }}>
        <div className="bar-chart">
          {stats.monthly.map((m, i) => (
            <div key={i} className="bar-col">
              <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: "100%", justifyContent: "center" }}>
                <div className="bar income" style={{ height: `${(m.income / maxBar) * 100}%` }} title={`درآمد: ${formatNumber(m.income)}`} />
                <div className="bar expense" style={{ height: `${(m.expense / maxBar) * 100}%` }} title={`خرج: ${formatNumber(m.expense)}`} />
              </div>
              <div className="bar-label">{m.month.slice(0, 4)}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 16, padding: "8px 0 4px" }}>
          <span style={{ fontSize: 11, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--green)" }} />درآمد
          </span>
          <span style={{ fontSize: 11, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--red)" }} />خرج
          </span>
        </div>
      </div>

      <div className="sec-title">
        <span>خرج‌ها بر اساس دسته</span>
        <button className="more" onClick={() => onNavigate("reports")}>جزئیات</button>
      </div>
      <div className="glass" style={{ margin: "0 16px 12px", padding: "4px 0" }}>
        {stats.categoryStats.length === 0 ? (
          <div className="empty" style={{ padding: 20 }}><div className="desc">هنوز خرجی ثبت نشده</div></div>
        ) : (
          stats.categoryStats.map((c) => (
            <div key={c.category.id} className="row" style={{ borderBottom: "1px solid var(--sep-soft)" }}>
              <div className="ic" style={{ background: `${c.category.color}22`, color: c.category.color, fontSize: 18 }}>{c.category.icon}</div>
              <div className="row-body">
                <div className="row-title">{c.category.name}</div>
                <div className="row-sub">{pnum(c.count)} مورد — {pnum(c.percentage)}٪</div>
                <div className="progress" style={{ marginTop: 6, height: 5 }}>
                  <div className="progress-fill" style={{ width: `${c.percentage}%`, background: c.category.color }} />
                </div>
              </div>
              <div className="row-amount num" style={{ color: "var(--text)" }}>{pnum(tomanShort(c.amount))}</div>
            </div>
          ))
        )}
      </div>

      <div className="sec-title">
        <span>آخرین خرج‌ها</span>
        <button className="more" onClick={() => onNavigate("history")}>همه</button>
      </div>
      <div className="glass" style={{ margin: "0 16px 16px", padding: "4px 0" }}>
        {stats.recent.length === 0 ? (
          <div className="empty" style={{ padding: 24 }}>
            <div className="emoji">📝</div>
            <div className="title">هنوز خرجی ثبت نشده</div>
            <div className="desc">با دکمه + ثبت کن</div>
          </div>
        ) : (
          stats.recent.map((e) => (
            <div key={e.id} className="row" style={{ borderBottom: "1px solid var(--sep-soft)" }}>
              <div className="ic" style={{ background: `${e.category.color}22`, color: e.category.color, fontSize: 18 }}>{e.category.icon}</div>
              <div className="row-body">
                <div className="row-title">{e.note || e.category.name}</div>
                <div className="row-sub">{pnum(e.date)} • {e.member.name}</div>
              </div>
              <div className={`row-amount num ${e.type}`}>
                {e.type === "income" ? "+" : "−"}{pnum(tomanShort(e.amount))}
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ padding: "0 16px 16px" }}>
        <button className="btn btn-primary" style={{ width: "100%", padding: "16px" }} onClick={onAdd}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          ثبت خرج جدید
        </button>
      </div>
    </>
  );
}
