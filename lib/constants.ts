// Default categories & member colors — kept in sync with seed.ts
export const CATEGORY_PRESETS = [
  { name: "ساختمان", icon: "🏠", color: "#0A84FF" },
  { name: "خوراک", icon: "🍔", color: "#FF9F0A" },
  { name: "ماشین", icon: "🚗", color: "#30D158" },
  { name: "اقساط", icon: "📅", color: "#9D7BFF" },
  { name: "سایر", icon: "✨", color: "#FF375F" },
];

export const MEMBER_PRESETS = [
  { name: "رضا", color: "#0A84FF", emoji: "👨" },
  { name: "مینا", color: "#FF375F", emoji: "👩" },
  { name: "مهراد", color: "#30D158", emoji: "🧒" },
];

export const THEME_PRESETS = [
  { id: "light", name: "روشن", mesh: ["#B4D4FF", "#FFB4D4", "#B4F4D4"], card: "rgba(255,255,255,.7)", ac: "#0A84FF" },
  { id: "dark", name: "لوکس تاریک", mesh: ["#1A2A4A", "#3A2A1A", "#2A1A3A"], card: "rgba(28,28,38,.6)", ac: "#D4AF37" },
  { id: "ruby", name: "روبی", mesh: ["#4A0A1A", "#6A1A2A", "#3A0A2A"], card: "rgba(80,22,38,.5)", ac: "#FF375F" },
] as const;

// iOS 27 system accent palette
export const ACCENT_COLORS = [
  "#0A84FF", "#5AC8FA", "#30D158", "#FF9F0A", "#FF453A",
  "#9D7BFF", "#FF375F", "#40C8E0", "#FFD60A",
] as const;
