import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const expense = await prisma.expense.findUnique({
    where: { id },
    include: { member: true, category: true, installment: true },
  });
  if (!expense) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(expense);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const body = await req.json();
  const { amount, note, date, type, categoryId, memberId, installmentId, receipt } = body;
  const data: any = {};
  if (amount !== undefined) data.amount = parseInt(amount, 10);
  if (note !== undefined) data.note = note;
  if (date !== undefined) data.date = date;
  if (type !== undefined) data.type = type;
  if (categoryId !== undefined) data.categoryId = parseInt(categoryId, 10);
  if (memberId !== undefined) data.memberId = parseInt(memberId, 10);
  if (installmentId !== undefined) data.installmentId = installmentId ? parseInt(installmentId, 10) : null;
  if (receipt !== undefined) data.receipt = receipt;
  const expense = await prisma.expense.update({ where: { id }, data, include: { member: true, category: true, installment: true } });
  return NextResponse.json(expense);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  await prisma.expense.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
