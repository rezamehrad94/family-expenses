"use client";

import { useEffect, useState, useCallback } from "react";
import HomeScreen from "./screens/HomeScreen";
import HistoryScreen from "./screens/HistoryScreen";
import SavingsScreen from "./screens/SavingsScreen";
import FamilyScreen from "./screens/FamilyScreen";
import ReportsScreen from "./screens/ReportsScreen";
import SettingsScreen from "./screens/SettingsScreen";
import AddExpenseSheet from "./screens/AddExpenseScreen";
import BottomNav from "./BottomNav";
import type { ScreenName } from "@/lib/types";

export default function PhoneFrame() {
  const [current, setCurrent] = useState<ScreenName>("home");
  const [history, setHistory] = useState<ScreenName[]>(["home"]);
  const [theme, setTheme] = useState<"light" | "dark" | "ruby">("light");
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("fe27-theme")) as "light" | "dark" | "ruby" | null;
    if (saved) setTheme(saved);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (typeof window !== "undefined") localStorage.setItem("fe27-theme", theme);
  }, [theme]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  const navigate = (screen: ScreenName) => {
    if (screen === current) return;
    setHistory((h) => [...h, screen]);
    setCurrent(screen);
  };

  const screens: Record<ScreenName, React.ReactNode> = {
    home: <HomeScreen onNavigate={navigate} onAdd={() => setShowAdd(true)} showToast={showToast} refreshKey={refreshKey} />,
    history: <HistoryScreen onAdd={() => setShowAdd(true)} showToast={showToast} refreshKey={refreshKey} />,
    savings: <SavingsScreen showToast={showToast} refreshKey={refreshKey} onRefresh={() => setRefreshKey((k) => k + 1)} />,
    family: <FamilyScreen showToast={showToast} refreshKey={refreshKey} onRefresh={() => setRefreshKey((k) => k + 1)} />,
    reports: <ReportsScreen refreshKey={refreshKey} />,
    settings: <SettingsScreen theme={theme} setTheme={setTheme} showToast={showToast} onRefresh={() => setRefreshKey((k) => k + 1)} />,
  };

  return (
    <div className="phone">
      <div className="mesh-bg" />
      <div className="dynamic-island">
        <span className="di-time">۹:۴۱</span>
        <span className="di-icons">
          <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
            <path d="M1 4v2a1 1 0 001 1h10a1 1 0 001-1V4" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M4 7v2M7 7v2M10 7v2" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <svg width="16" height="11" viewBox="0 0 16 11" fill="none">
            <rect x="1" y="2" width="11" height="7" rx="2" stroke="white" strokeWidth="1" />
            <rect x="13" y="4" width="2" height="3" rx="1" fill="white" />
            <rect x="2" y="3" width="8" height="5" rx="1" fill="white" />
          </svg>
        </span>
      </div>

      <div className="screens">
        {(Object.keys(screens) as ScreenName[]).map((name) => (
          <div key={name} className={`screen ${current === name ? "active" : ""}`} aria-hidden={current !== name}>
            {screens[name]}
          </div>
        ))}
      </div>

      <AddExpenseSheet
        show={showAdd}
        onClose={() => setShowAdd(false)}
        onSaved={() => {
          setShowAdd(false);
          setRefreshKey((k) => k + 1);
          showToast("خرج ثبت شد ✓");
        }}
      />

      <BottomNav current={current} onChange={navigate} onAdd={() => setShowAdd(true)} />

      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}
