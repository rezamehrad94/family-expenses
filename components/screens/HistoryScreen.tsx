"use client";

import { useEffect, useState, useMemo } from "react";
import { api } from "@/lib/api";
import { jalaliMonthName } from "@/lib/jalali";
import { tomanShort, pnum } from "@/lib/utils";
import type { ExpenseWithRelations } from "@/lib/types";

interface Props {
  onAdd: () => void;
  showToast: (msg: string) => void;
  refreshKey: number;
}

export default function HistoryScreen({ onAdd, showToast, refreshKey }: Props) {
  const [expenses, setExpenses] = useState<ExpenseWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "expense" | "income">("all");
  const [memberFilter, setMemberFilter] = useState<number | "all">("all");
  const [members, setMembers] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => { api.family.list().then(setMembers); }, []);

  useEffect(() => {
    setLoading(true);
    api.expenses.list().then(setExpenses).catch(() => showToast("خطا در بارگذاری")).finally(() => setLoading(false));
  }, [refreshKey, showToast]);

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (filter !== "all" && e.type !== filter) return false;
      if (memberFilter !== "all" && e.memberId !== memberFilter) return false;
      if (search && !(e.note?.includes(search) || e.category.name.includes(search))) return false;
      return true;
    });
  }, [expenses, filter, memberFilter, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, ExpenseWithRelations[]> = {};
    for (const e of filtered) {
      const month = e.date.slice(0, 7);
      if (!groups[month]) groups[month] = [];
      groups[month].push(e);
    }
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const deleteExpense = async (id: number) => {
    if (!confirm("این خرج حذف شود؟")) return;
    try {
      await api.expenses.delete(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      showToast("حذف شد ✓");
    } catch { showToast("خطا در حذف"); }
  };

  if (loading) return <div className="spinner" />;

  return (
    <>
      <div className="glass-nav">
        <div className="page-head">
          <div><h1>تاریخچه</h1><div className="subtitle">{pnum(filtered.length)} مورد</div></div>
        </div>
      </div>

      <div style={{ padding: "0 16px 12px" }}>
        <input className="input" placeholder="جستجو در یادداشت یا دسته..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ padding: "12px 16px" }} />
      </div>

      <div className="seg">
        <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>همه</button>
        <button className={filter === "expense" ? "active" : ""} onClick={() => setFilter("expense")}>خرج‌ها</button>
        <button className={filter === "income" ? "active" : ""} onClick={() => setFilter("income")}>درآمدها</button>
      </div>

      <div style={{ padding: "0 16px 12px", display: "flex", gap: 8, overflowX: "auto" }}>
        <button className={`chip ${memberFilter === "all" ? "active" : ""}`} onClick={() => setMemberFilter("all")}>همه اعضا</button>
        {members.map((m) => (
          <button key={m.id} className={`chip ${memberFilter === m.id ? "active" : ""}`} onClick={() => setMemberFilter(m.id)}
            style={memberFilter === m.id ? { background: m.color, color: "#fff" } : { borderColor: m.color }}>
            <span>{m.emoji}</span><span>{m.name}</span>
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <div className="empty"><div className="emoji">🔍</div><div className="title">موردی یافت نشد</div><div className="desc">فیلتر را تغییر بده یا خرج جدید ثبت کن</div></div>
      ) : (
        grouped.map(([month, items]) => {
          const [jy, jm] = month.split("/").map((p) => parseInt(p, 10));
          const totalExpense = items.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
          const totalIncome = items.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
          return (
            <div key={month} style={{ marginBottom: 12 }}>
              <div className="sec-title" style={{ paddingTop: 8 }}>
                <span>{jalaliMonthName(jm)} {pnum(jy)}</span>
                <span style={{ fontSize: 12, color: "var(--text-3)" }}>{pnum(items.length)} مورد</span>
              </div>
              <div className="glass" style={{ margin: "0 16px 12px", padding: "4px 0" }}>
                {items.map((e) => (
                  <div key={e.id} className="row" style={{ borderBottom: "1px solid var(--sep-soft)" }}>
                    <div className="ic" style={{ background: `${e.category.color}22`, color: e.category.color, fontSize: 18 }}>{e.category.icon}</div>
                    <div className="row-body">
                      <div className="row-title">{e.note || e.category.name}</div>
                      <div className="row-sub">{pnum(e.date)} • {e.member.name} {e.installment ? `• ${e.installment.title}` : ""}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <div className={`row-amount num ${e.type}`}>{e.type === "income" ? "+" : "−"}{pnum(tomanShort(e.amount))}</div>
                      <button onClick={() => deleteExpense(e.id)} style={{ background: "transparent", border: "none", color: "var(--text-3)", fontSize: 11, padding: 2, cursor: "pointer", fontFamily: "inherit" }}>حذف</button>
                    </div>
                  </div>
                ))}
                <div style={{ padding: "8px 16px", display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--sep-soft)", fontSize: 12 }}>
                  <span style={{ color: "var(--green)", fontWeight: 700 }}>+: {pnum(tomanShort(totalIncome))}</span>
                  <span style={{ color: "var(--red)", fontWeight: 700 }}>−: {pnum(tomanShort(totalExpense))}</span>
                </div>
              </div>
            </div>
          );
        })
      )}

      <div style={{ padding: "0 16px 16px" }}>
        <button className="btn btn-primary" style={{ width: "100%" }} onClick={onAdd}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          ثبت خرج جدید
        </button>
      </div>
    </>
  );
}
