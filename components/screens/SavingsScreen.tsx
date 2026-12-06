"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { tomanShort, pnum } from "@/lib/utils";

interface Goal { id: number; title: string; targetAmount: number; currentAmount: number; deadline: string | null; emoji: string; color: string; }
interface Props { showToast: (msg: string) => void; refreshKey: number; onRefresh: () => void; }

const GOAL_EMOJIS = ["💰", "🎯", "✈️", "🏠", "🚗", "💻", "📱", "🎓", "💍", "🎁", "🏖️", "🏞️"];
const GOAL_COLORS = ["#30D158", "#0A84FF", "#FF9F0A", "#9D7BFF", "#FF375F", "#5AC8FA"];

export default function SavingsScreen({ showToast, refreshKey, onRefresh }: Props) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: "", targetAmount: "", emoji: "💰", color: "#30D158" });

  const load = () => { setLoading(true); api.savings.list().then(setGoals).finally(() => setLoading(false)); };
  useEffect(load, [refreshKey]);

  const addAmount = async (id: number, delta: number) => {
    const g = goals.find((x) => x.id === id);
    if (!g) return;
    const newVal = Math.max(0, g.currentAmount + delta);
    try {
      await api.savings.update(id, { currentAmount: newVal });
      setGoals((prev) => prev.map((x) => (x.id === id ? { ...x, currentAmount: newVal } : x)));
      showToast(delta > 0 ? "افزوده شد ✓" : "کاهش یافت");
    } catch { showToast("خطا"); }
  };

  const submitNew = async () => {
    const amt = parseInt(newGoal.targetAmount.replace(/[^0-9]/g, ""), 10);
    if (!newGoal.title || !amt) { showToast("عنوان و مبلغ را وارد کن"); return; }
    setAdding(true);
    try {
      await api.savings.create({ title: newGoal.title, targetAmount: amt, emoji: newGoal.emoji, color: newGoal.color });
      setShowAdd(false); setNewGoal({ title: "", targetAmount: "", emoji: "💰", color: "#30D158" }); onRefresh(); showToast("هدف ساخته شد ✓");
    } catch { showToast("خطا در ساخت"); } finally { setAdding(false); }
  };

  const removeGoal = async (id: number) => {
    if (!confirm("این هدف حذف شود؟")) return;
    await api.savings.delete(id); onRefresh(); showToast("حذف شد");
  };

  if (loading) return <div className="spinner" />;
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalCurrent = goals.reduce((s, g) => s + g.currentAmount, 0);
  const totalPct = totalTarget > 0 ? Math.round((totalCurrent / totalTarget) * 100) : 0;

  return (
    <>
      <div className="glass-nav">
        <div className="page-head">
          <div><h1>اهداف پس‌انداز</h1><div className="subtitle">{pnum(goals.length)} هدف فعال</div></div>
          <button className="chip" onClick={() => setShowAdd((v) => !v)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>هدف جدید
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="glass anim-up" style={{ margin: "0 16px 12px", padding: 16 }}>
          <div className="field" style={{ padding: 0 }}><label>عنوان هدف</label>
            <input className="input" placeholder="مثلاً سفر نوروزی" value={newGoal.title} onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })} />
          </div>
          <div className="field" style={{ padding: "0 0 8px" }}><label>مبلغ هدف (تومان)</label>
            <input className="input" type="text" inputMode="numeric" placeholder="50,000,000"
              value={newGoal.targetAmount ? pnum(parseInt(newGoal.targetAmount).toLocaleString("en-US")) : ""}
              onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value.replace(/[^0-9]/g, "") })} />
          </div>
          <div className="field" style={{ padding: "0 0 8px" }}><label>آیکون</label>
            <div className="emoji-grid" style={{ padding: 0 }}>
              {GOAL_EMOJIS.map((em) => (
                <button key={em} className={`emoji-btn ${newGoal.emoji === em ? "sel" : ""}`} onClick={() => setNewGoal({ ...newGoal, emoji: em })} style={newGoal.emoji === em ? { background: newGoal.color } : {}}>{em}</button>
              ))}
            </div>
          </div>
          <div className="field" style={{ padding: 0 }}><label>رنگ</label>
            <div style={{ display: "flex", gap: 10, padding: "4px 0" }}>
              {GOAL_COLORS.map((c) => (
                <div key={c} className={`swatch ${newGoal.color === c ? "sel" : ""}`} style={{ background: c, width: 36, height: 36 }} onClick={() => setNewGoal({ ...newGoal, color: c })} />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>انصراف</button>
            <button className="btn btn-primary" style={{ flex: 2 }} onClick={submitNew} disabled={adding}>{adding ? "در حال ساخت..." : "ساخت هدف"}</button>
          </div>
        </div>
      )}

      <div style={{ padding: "0 16px 12px" }}>
        <div className="glass glass-hero" style={{ padding: 20, borderRadius: "var(--radius-glass)" }}>
          <div style={{ fontSize: 13, color: "var(--text-3)", fontWeight: 600, marginBottom: 6 }}>کل پس‌انداز</div>
          <div className="num" style={{ fontSize: 32, fontWeight: 800, color: "var(--green)" }}>{pnum(tomanShort(totalCurrent))}</div>
          <div style={{ fontSize: 13, color: "var(--text-2)", marginTop: 4 }}>از {pnum(tomanShort(totalTarget))} هدف ({pnum(totalPct)}٪)</div>
          <div className="progress" style={{ marginTop: 12, height: 10 }}><div className="progress-fill" style={{ width: `${totalPct}%` }} /></div>
        </div>
      </div>

      {goals.length === 0 ? (
        <div className="empty"><div className="emoji">🎯</div><div className="title">هنوز هدفی نساختی</div><div className="desc">با دکمه «هدف جدید» شروع کن</div></div>
      ) : (
        goals.map((g) => {
          const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
          const done = pct >= 100;
          return (
            <div key={g.id} className="glass anim-up" style={{ margin: "0 16px 12px", padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div className="ic" style={{ background: `${g.color}22`, color: g.color, fontSize: 24, width: 52, height: 52 }}>{g.emoji}</div>
                <div style={{ flex: 1 }}><div style={{ fontSize: 16, fontWeight: 700 }}>{g.title}</div><div style={{ fontSize: 12, color: "var(--text-3)" }}>{g.deadline ? `مهلت: ${pnum(g.deadline)}` : "بدون مهلت"}</div></div>
                <button onClick={() => removeGoal(g.id)} style={{ background: "transparent", border: "none", color: "var(--text-3)", padding: 8, cursor: "pointer", fontFamily: "inherit", fontSize: 18 }}>⋯</button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 }}>
                <div><div style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 600 }}>پس‌انداز شده</div><div className="num" style={{ fontSize: 20, fontWeight: 800, color: "var(--green)" }}>{pnum(tomanShort(g.currentAmount))}</div></div>
                <div style={{ textAlign: "left" }}><div style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 600 }}>هدف</div><div className="num" style={{ fontSize: 16, fontWeight: 700, color: "var(--text-2)" }}>{pnum(tomanShort(g.targetAmount))}</div></div>
              </div>
              <div className="progress" style={{ height: 10, marginBottom: 4 }}><div className="progress-fill" style={{ width: `${pct}%`, background: g.color }} /></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-3)", fontWeight: 600, marginBottom: 12 }}>
                <span>{pnum(pct)}٪</span><span>{pnum(Math.max(0, g.targetAmount - g.currentAmount).toLocaleString("en-US"))} تومان تا هدف</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-ghost" style={{ flex: 1, padding: "10px" }} onClick={() => addAmount(g.id, -500000)}>− ۵۰۰k</button>
                <button className="btn btn-ghost" style={{ flex: 1, padding: "10px" }} onClick={() => addAmount(g.id, 500000)}>+ ۵۰۰k</button>
                <button className="btn btn-primary" style={{ flex: 1, padding: "10px", background: g.color }} onClick={() => addAmount(g.id, 1000000)}>+ ۱M</button>
              </div>
              {done && <div style={{ textAlign: "center", marginTop: 12, color: g.color, fontWeight: 700, fontSize: 14 }}>🎉 تبریک! به هدف رسیدی</div>}
            </div>
          );
        })
      )}
    </>
  );
}
