import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { todayJalali, jalaliMonthName, gregorianToJalali } from "@/lib/jalali";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "default";

  const expenses = await prisma.expense.findMany({
    include: { member: true, category: true },
    orderBy: { gregDate: "desc" },
  });

  const today = todayJalali();
  const currentMonthKey = `${today.jy}/${String(today.jm).padStart(2, "0")}`;

  const monthly: { month: string; income: number; expense: number; key: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    let m = today.jm - i;
    let y = today.jy;
    while (m <= 0) { m += 12; y -= 1; }
    while (m > 12) { m -= 12; y += 1; }
    const key = `${y}/${String(m).padStart(2, "0")}`;
    const label = jalaliMonthName(m);
    const monthExpenses = expenses.filter((e) => e.date.startsWith(key));
    const income = monthExpenses.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
    const expense = monthExpenses.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
    monthly.push({ month: label, income, expense, key });
  }

  const currentMonthExpenses = expenses.filter((e) => e.date.startsWith(currentMonthKey));
  const currentIncome = currentMonthExpenses.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
  const currentExpense = currentMonthExpenses.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);

  const categories = await prisma.category.findMany();
  const categoryStats = categories
    .map((c) => {
      const catExpenses = currentMonthExpenses.filter((e) => e.categoryId === c.id && e.type === "expense");
      const amount = catExpenses.reduce((s, e) => s + e.amount, 0);
      return {
        category: { id: c.id, name: c.name, icon: c.icon, color: c.color, budget: c.budget },
        amount,
        count: catExpenses.length,
        percentage: currentExpense > 0 ? Math.round((amount / currentExpense) * 100) : 0,
      };
    })
    .filter((s) => s.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const members = await prisma.familyMember.findMany();
  const memberStats = members
    .map((m) => {
      const memExpenses = currentMonthExpenses.filter((e) => e.memberId === m.id && e.type === "expense");
      const amount = memExpenses.reduce((s, e) => s + e.amount, 0);
      return {
        member: { id: m.id, name: m.name, color: m.color, emoji: m.emoji },
        amount,
        count: memExpenses.length,
        percentage: currentExpense > 0 ? Math.round((amount / currentExpense) * 100) : 0,
      };
    })
    .filter((s) => s.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const daysInMonth = 31;
  const daily: { day: number; amount: number }[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${currentMonthKey}/${String(d).padStart(2, "0")}`;
    const amount = currentMonthExpenses.filter((e) => e.date === dateKey && e.type === "expense").reduce((s, e) => s + e.amount, 0);
    if (amount > 0) daily.push({ day: d, amount });
  }

  const recent = expenses.slice(0, 5);
  const topExpense = currentMonthExpenses.filter((e) => e.type === "expense").sort((a, b) => b.amount - a.amount)[0];

  return NextResponse.json({
    currentMonth: {
      key: currentMonthKey,
      label: `${jalaliMonthName(today.jm)} ${today.jy}`,
      income: currentIncome,
      expense: currentExpense,
      balance: currentIncome - currentExpense,
      expenseCount: currentMonthExpenses.filter((e) => e.type === "expense").length,
    },
    monthly, categoryStats, memberStats, daily, recent, topExpense, today,
  });
}
