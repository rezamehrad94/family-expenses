export type ExpenseType = "expense" | "income";

export interface ExpenseWithRelations {
  id: number;
  amount: number;
  note: string;
  date: string;
  type: ExpenseType;
  receipt: string | null;
  categoryId: number;
  memberId: number;
  installmentId: number | null;
  member: { id: number; name: string; color: string; emoji: string };
  category: { id: number; name: string; icon: string; color: string };
  installment?: { id: number; title: string } | null;
}

export interface MonthlyStats {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryStats {
  category: { id: number; name: string; icon: string; color: string };
  amount: number;
  count: number;
  percentage: number;
}

export interface MemberStats {
  member: { id: number; name: string; color: string; emoji: string };
  amount: number;
  count: number;
  percentage: number;
}

export interface ScreenState {
  current: string;
  theme: "light" | "dark" | "ruby";
  selectedMonth: { jy: number; jm: number };
}

export const SCREENS = ["home", "history", "savings", "family", "reports", "settings"] as const;
export type ScreenName = (typeof SCREENS)[number];
