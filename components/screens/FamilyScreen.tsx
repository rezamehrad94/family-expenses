"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { tomanShort, pnum } from "@/lib/utils";

interface Member { id: number; name: string; color: string; emoji: string; expenses?: { id: number; amount: number; type: string }[]; }
interface Props { showToast: (msg: string) => void; refreshKey: number; onRefresh: () => void; }

const MEMBER_EMOJIS = ["👨", "👩", "🧒", "👶", "👨‍🦳", "👩‍🦳", "🧔", "👱", "👵", "👴"];
const MEMBER_COLORS = ["#0A84FF", "#FF375F", "#30D158", "#FF9F0A", "#9D7BFF", "#5AC8FA", "#FF453A", "#40C8E0"];

export default function FamilyScreen({ showToast, refreshKey, onRefresh }: Props) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", emoji: "👨", color: "#0A84FF" });

  const load = () => { setLoading(true); api.family.list().then(setMembers).finally(() => setLoading(false)); };
  useEffect(load, [refreshKey]);

  const submitNew = async () => {
    if (!newMember.name.trim()) { showToast("نام را وارد کن"); return; }
    setAdding(true);
    try {
      await api.family.create({ ...newMember });
      setShowAdd(false); setNewMember({ name: "", emoji: "👨", color: "#0A84FF" }); onRefresh(); showToast("عضو اضافه شد ✓");
    } catch { showToast("خطا"); } finally { setAdding(false); }
  };

  const removeMember = async (id: number) => {
    if (!confirm("این عضو حذف شود؟")) return;
    try { await api.family.delete(id); onRefresh(); showToast("حذف شد ✓"); }
    catch (e: any) { showToast(e.message?.includes("401") || e.message?.includes("400") ? "این عضو خرج ثبت شده دارد" : "خطا در حذف"); }
  };

  if (loading) return <div className="spinner" />;
  const totalExpense = members.reduce((s, m) => s + (m.expenses?.filter((e) => e.type === "expense").reduce((a, b) => a + b.amount, 0) || 0), 0);

  return (
    <>
      <div className="glass-nav">
        <div className="page-head">
          <div><h1>خانواده</h1><div className="subtitle">{pnum(members.length)} عضو</div></div>
          <button className="chip" onClick={() => setShowAdd((v) => !v)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>عضو جدید
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="glass anim-up" style={{ margin: "0 16px 12px", padding: 16 }}>
          <div className="field" style={{ padding: 0 }}><label>نام</label>
            <input className="input" placeholder="مثلاً علی" value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} />
          </div>
          <div className="field" style={{ padding: "8px 0" }}><label>آیکون</label>
            <div className="emoji-grid" style={{ padding: 0 }}>
              {MEMBER_EMOJIS.map((em) => (
                <button key={em} className={`emoji-btn ${newMember.emoji === em ? "sel" : ""}`} onClick={() => setNewMember({ ...newMember, emoji: em })} style={newMember.emoji === em ? { background: newMember.color } : {}}>{em}</button>
              ))}
            </div>
          </div>
          <div className="field" style={{ padding: "0 0 8px" }}><label>رنگ</label>
            <div style={{ display: "flex", gap: 10, padding: "4px 0" }}>
              {MEMBER_COLORS.map((c) => (
                <div key={c} className={`swatch ${newMember.color === c ? "sel" : ""}`} style={{ background: c }} onClick={() => setNewMember({ ...newMember, color: c })} />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>انصراف</button>
            <button className="btn btn-primary" style={{ flex: 2 }} onClick={submitNew} disabled={adding}>{adding ? "در حال افزودن..." : "افزودن عضو"}</button>
          </div>
        </div>
      )}

      <div style={{ padding: "0 16px 12px" }}>
        <div className="glass glass-hero" style={{ padding: 20, borderRadius: "var(--radius-glass)" }}>
          <div style={{ fontSize: 13, color: "var(--text-3)", fontWeight: 600, marginBottom: 6 }}>کل خرج خانواده (تاریخچه کامل)</div>
          <div className="num" style={{ fontSize: 32, fontWeight: 800, color: "var(--red)" }}>{pnum(tomanShort(totalExpense))}</div>
        </div>
      </div>

      {members.map((m) => {
        const memExpenses = m.expenses || [];
        const exp = memExpenses.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
        const inc = memExpenses.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
        const count = memExpenses.filter((e) => e.type === "expense").length;
        const pct = totalExpense > 0 ? Math.round((exp / totalExpense) * 100) : 0;
        return (
          <div key={m.id} className="glass anim-up" style={{ margin: "0 16px 12px", padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div className="ic" style={{ background: `${m.color}22`, color: m.color, fontSize: 28, width: 56, height: 56, borderRadius: 18 }}>{m.emoji}</div>
              <div style={{ flex: 1 }}><div style={{ fontSize: 18, fontWeight: 700 }}>{m.name}</div><div style={{ fontSize: 12, color: "var(--text-3)" }}>{pnum(count)} خرج ثبت شده</div></div>
              <button onClick={() => removeMember(m.id)} style={{ background: "transparent", border: "none", color: "var(--text-3)", padding: 8, cursor: "pointer", fontFamily: "inherit", fontSize: 18 }}>⋯</button>
            </div>
            <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
              <div style={{ flex: 1, padding: "10px 12px", background: "rgba(255,69,58,0.1)", borderRadius: 12 }}><div style={{ fontSize: 10, color: "var(--text-3)", fontWeight: 600 }}>خرج</div><div className="num" style={{ fontSize: 14, fontWeight: 700, color: "var(--red)" }}>{pnum(tomanShort(exp))}</div></div>
              <div style={{ flex: 1, padding: "10px 12px", background: "rgba(48,209,88,0.1)", borderRadius: 12 }}><div style={{ fontSize: 10, color: "var(--text-3)", fontWeight: 600 }}>درآمد</div><div className="num" style={{ fontSize: 14, fontWeight: 700, color: "var(--green)" }}>{pnum(tomanShort(inc))}</div></div>
            </div>
            <div className="progress" style={{ height: 8 }}><div className="progress-fill" style={{ width: `${pct}%`, background: m.color }} /></div>
            <div style={{ textAlign: "center", fontSize: 11, color: "var(--text-3)", fontWeight: 600, marginTop: 6 }}>{pnum(pct)}٪ از کل خرج خانواده</div>
          </div>
        );
      })}

      {members.length === 0 && (
        <div className="empty"><div className="emoji">👥</div><div className="title">عضوی اضافه نشده</div><div className="desc">با دکمه «عضو جدید» شروع کن</div></div>
      )}
    </>
  );
}
