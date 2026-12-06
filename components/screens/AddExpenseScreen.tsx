"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { todayJalali, formatJalali } from "@/lib/jalali";
import { tomanShort, pnum } from "@/lib/utils";
import JalaliDatePicker from "../JalaliDatePicker";

interface Props {
  show: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const ACCENTS = ["#0A84FF", "#5AC8FA", "#30D158", "#FF9F0A", "#FF453A", "#9D7BFF", "#FF375F", "#40C8E0", "#FFD60A"];
const EMOJIS = ["💸", "🍔", "🚗", "🏠", "📅", "✨", "💰", "🎁", "🛒", "💊", "⚡", "📱", "🎨", "🎓", "✈️", "💪", "👕", "🔧"];

export default function AddExpenseSheet({ show, onClose, onSaved }: Props) {
  const [members, setMembers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [installments, setInstallments] = useState<any[]>([]);
  const [type, setType] = useState<"expense" | "income">("expense");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(formatJalali(...Object.values(todayJalali()) as [number, number, number]));
  const [memberId, setMemberId] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [installmentId, setInstallmentId] = useState<number | null>(null);
  const [showCal, setShowCal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!show) return;
    api.family.list().then((m) => {
      setMembers(m);
      if (m.length && memberId === null) setMemberId(m[0].id);
    });
    api.categories.list().then((c) => {
      setCategories(c);
      if (c.length && categoryId === null) setCategoryId(c[0].id);
    });
    api.installments.list().then(setInstallments);
    setAmount("");
    setNote("");
    setError("");
    setShowCal(false);
    setType("expense");
    setInstallmentId(null);
    setDate(formatJalali(...Object.values(todayJalali()) as [number, number, number]));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const submit = async () => {
    setError("");
    const amt = parseInt(amount.replace(/[,،\s]/g, ""), 10);
    if (!amt || amt <= 0) {
      setError("مبلغ را درست وارد کن");
      return;
    }
    if (!categoryId) {
      setError("دسته را انتخاب کن");
      return;
    }
    if (!memberId) {
      setError("عضو خانواده را انتخاب کن");
      return;
    }
    setSubmitting(true);
    try {
      await api.expenses.create({ amount: amt, note, date, type, categoryId, memberId, installmentId: installmentId || undefined });
      onSaved();
    } catch (e: any) {
      setError(e.message || "خطا در ثبت");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className={`sheet-overlay ${show ? "show" : ""}`} onClick={onClose} />
      <div className={`sheet ${show ? "show" : ""}`}>
        <div className="sheet-handle" />
        <div className="sheet-title">ثبت خرج جدید</div>

        <div className="seg">
          <button className={type === "expense" ? "active" : ""} onClick={() => setType("expense")}>خرج</button>
          <button className={type === "income" ? "active" : ""} onClick={() => setType("income")}>درآمد</button>
        </div>

        <div className="field">
          <label>مبلغ (تومان)</label>
          <input className="input" type="text" inputMode="numeric" placeholder="مثلاً ۵۰۰،۰۰۰"
            value={amount ? pnum(parseInt(amount.replace(/[^0-9]/g, "") || "0").toLocaleString("en-US")) : ""}
            onChange={(e) => { const raw = e.target.value.replace(/[^0-9]/g, ""); setAmount(raw); }}
            style={{ fontSize: 22, fontWeight: 800, textAlign: "center" }}
          />
        </div>

        <div className="field">
          <label>تاریخ</label>
          <button className="input" style={{ textAlign: "center", cursor: "pointer" }} onClick={() => setShowCal((v) => !v)}>{pnum(date)}</button>
          {showCal && <div style={{ marginTop: 8 }}><JalaliDatePicker value={date} onChange={setDate} /></div>}
        </div>

        <div className="field">
          <label>عضو خانواده</label>
          <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "4px 0" }}>
            {members.map((m) => (
              <button key={m.id} className={`chip ${memberId === m.id ? "active" : ""}`} onClick={() => setMemberId(m.id)} style={{ borderColor: memberId === m.id ? m.color : undefined }}>
                <span>{m.emoji}</span><span>{m.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>دسته</label>
          <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "4px 0" }}>
            {categories.map((c) => (
              <button key={c.id} className={`chip ${categoryId === c.id ? "active" : ""}`} onClick={() => setCategoryId(c.id)} style={categoryId === c.id ? { background: c.color, color: "#fff" } : { borderColor: c.color }}>
                <span>{c.icon}</span><span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {type === "expense" && installments.length > 0 && (
          <div className="field">
            <label>قسط (اختیاری)</label>
            <select className="select" value={installmentId ?? ""} onChange={(e) => setInstallmentId(e.target.value ? parseInt(e.target.value, 10) : null)}>
              <option value="">بدون قسط</option>
              {installments.map((i) => (
                <option key={i.id} value={i.id}>{i.title} — {pnum(i.paidMonths)}/{pnum(i.monthsCount)}</option>
              ))}
            </select>
          </div>
        )}

        <div className="field">
          <label>یادداشت</label>
          <textarea className="textarea" placeholder="توضیحات اختیاری..." value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        {error && (
          <div style={{ padding: "0 20px 12px", color: "var(--red)", fontSize: 13, fontWeight: 600 }}>{error}</div>
        )}

        <div style={{ padding: "0 20px 24px", display: "flex", gap: 12 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>انصراف</button>
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={submit} disabled={submitting}>
            {submitting ? "در حال ثبت..." : "ثبت خرج"}
          </button>
        </div>
      </div>
    </>
  );
}
