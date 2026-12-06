import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [members, categories, expenses, goals, installments, settings] = await Promise.all([
    prisma.familyMember.findMany(),
    prisma.category.findMany(),
    prisma.expense.findMany({ include: { member: true, category: true, installment: true } }),
    prisma.savingGoal.findMany(),
    prisma.installment.findMany(),
    prisma.setting.findMany(),
  ]);
  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    members, categories, expenses, goals, installments, settings,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body.wipe) {
    await prisma.expense.deleteMany();
    await prisma.installment.deleteMany();
    await prisma.savingGoal.deleteMany();
    await prisma.category.deleteMany();
    await prisma.familyMember.deleteMany();
    await prisma.setting.deleteMany();
  }

  const data = body.data || body;
  let count = 0;

  for (const m of data.members || []) {
    await prisma.familyMember.upsert({
      where: { id: m.id },
      update: { name: m.name, color: m.color, emoji: m.emoji },
      create: { id: m.id, name: m.name, color: m.color, emoji: m.emoji },
    });
  }

  for (const c of data.categories || []) {
    await prisma.category.upsert({
      where: { id: c.id },
      update: { name: c.name, icon: c.icon, color: c.color, budget: c.budget },
      create: { id: c.id, name: c.name, icon: c.icon, color: c.color, budget: c.budget },
    });
  }

  for (const e of data.expenses || []) {
    await prisma.expense.create({
      data: {
        amount: e.amount, note: e.note, date: e.date,
        gregDate: new Date(e.gregDate), type: e.type, receipt: e.receipt,
        categoryId: e.categoryId, memberId: e.memberId, installmentId: e.installmentId || null,
      },
    });
    count++;
  }

  for (const g of data.goals || []) {
    await prisma.savingGoal.create({
      data: { title: g.title, targetAmount: g.targetAmount, currentAmount: g.currentAmount, deadline: g.deadline, emoji: g.emoji, color: g.color },
    });
  }

  for (const i of data.installments || []) {
    await prisma.installment.create({
      data: { title: i.title, totalAmount: i.totalAmount, monthlyAmount: i.monthlyAmount, monthsCount: i.monthsCount, paidMonths: i.paidMonths, startDate: i.startDate, endDate: i.endDate },
    });
  }

  for (const s of data.settings || []) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value },
    });
  }

  return NextResponse.json({ ok: true, imported: count });
}
