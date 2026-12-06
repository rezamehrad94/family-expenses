"use client";

import { useState } from "react";
import { todayJalali, buildMonthGrid, jalaliMonthName } from "@/lib/jalali";
import { toPersianDigits } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function JalaliDatePicker({ value, onChange }: Props) {
  const today = todayJalali();
  const initial = value ? value.split("/").map((p) => parseInt(p, 10)) : [today.jy, today.jm, today.jd];
  const [jy, setJy] = useState(initial[0]);
  const [jm, setJm] = useState(initial[1]);
  const [jd, setJd] = useState(initial[2]);

  const grid = buildMonthGrid(jy, jm);

  const goPrevMonth = () => {
    let m = jm - 1;
    let y = jy;
    if (m <= 0) { m = 12; y -= 1; }
    setJm(m); setJy(y); setJd(1);
    onChange(`${y}/${String(m).padStart(2, "0")}/01`);
  };

  const goNextMonth = () => {
    let m = jm + 1;
    let y = jy;
    if (m > 12) { m = 1; y += 1; }
    setJm(m); setJy(y); setJd(1);
    onChange(`${y}/${String(m).padStart(2, "0")}/01`);
  };

  const selectDay = (day: number) => {
    setJd(day);
    onChange(`${jy}/${String(jm).padStart(2, "0")}/${String(day).padStart(2, "0")}`);
  };

  const weekdays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 20px 12px" }}>
        <button className="chip" onClick={goPrevMonth}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{jalaliMonthName(jm)} {toPersianDigits(jy)}</div>
        <button className="chip" onClick={goNextMonth}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <div className="cal-grid">
        {weekdays.map((w) => (<div key={w} className="cal-day-name">{w}</div>))}
        {grid.map((day, i) => {
          if (day === null) return <div key={i} className="cal-cell empty" />;
          const isToday = day === today.jd && jm === today.jm && jy === today.jy;
          const isSelected = day === jd;
          return (
            <button
              key={i}
              className={`cal-cell ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
              onClick={() => selectDay(day)}
            >
              {toPersianDigits(day)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
