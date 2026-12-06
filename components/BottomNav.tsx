"use client";

import type { ScreenName } from "@/lib/types";

interface Props {
  current: ScreenName;
  onChange: (s: ScreenName) => void;
  onAdd: () => void;
}

const ICONS = {
  home: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1V10.5z" />
    </svg>
  ),
  history: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  savings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 9V7a2 2 0 00-2-2H7a4 4 0 00-4 4v6a2 2 0 002 2h2a2 2 0 002-2v-1h6v1a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2z" />
      <circle cx="15" cy="11" r="1" fill="currentColor" />
    </svg>
  ),
  family: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="8" r="3" />
      <path d="M3 21v-1a4 4 0 014-4h4a4 4 0 014 4v1" />
      <path d="M14 21v-1a4 4 0 014-4h1a4 4 0 014 4v1" opacity="0.5" />
    </svg>
  ),
  reports: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18" />
      <rect x="5" y="11" width="3" height="7" rx="1" />
      <rect x="10.5" y="7" width="3" height="11" rx="1" />
      <rect x="16" y="13" width="3" height="5" rx="1" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  ),
};

const LABELS: Record<ScreenName, string> = {
  home: "خانه",
  history: "تاریخچه",
  savings: "هدف",
  family: "خانواده",
  reports: "گزارش",
  settings: "تنظیم",
};

export default function BottomNav({ current, onChange, onAdd }: Props) {
  const left = ["home", "history"] as ScreenName[];
  const right = ["savings", "family", "settings"] as ScreenName[];

  return (
    <div className="tab-bar">
      {left.map((name) => (
        <button key={name} className={`tab-btn ${current === name ? "active" : ""}`} onClick={() => onChange(name)}>
          {ICONS[name]}
          <span>{LABELS[name]}</span>
        </button>
      ))}
      <button className="tab-btn fab" onClick={onAdd} aria-label="افزودن خرج">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      {right.map((name) => (
        <button key={name} className={`tab-btn ${current === name ? "active" : ""}`} onClick={() => onChange(name)}>
          {ICONS[name]}
          <span>{LABELS[name]}</span>
        </button>
      ))}
    </div>
  );
}
