import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const type = searchParams.get("type");
  const memberId = searchParams.get("memberId");
  const categoryId = searchParams.get("categoryId");

  const where: any = {};
  if (type) where.type = type;
  if (memberId) where.memberId = parseInt(memberId, 10);
  if (categoryId) where.categoryId = parseInt(categoryId, 10);
  if (month) where.date = { startsWith: month };

  const expenses = await prisma.expense.findMany({
    where,
    include: { member: true, category: true, installment: true },
    orderBy: [{ gregDate: "desc" }, { id: "desc" }],
  });

  return NextResponse.json(expenses);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { amount, note, date, type, categoryId, memberId, installmentId, receipt } = body;

  if (!amount || !categoryId || !memberId || !date) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  let gregDate = new Date();
  const parts = String(date).split("/");
  if (parts.length === 3) {
    const jy = parseInt(parts[0], 10);
    const jm = parseInt(parts[1], 10);
    const jd = parseInt(parts[2], 10);
    gregDate = new Date(jy + 621, jm - 1, jd > 28 ? 28 : jd);
  }

  const expense = await prisma.expense.create({
    data: {
      amount: parseInt(amount, 10),
      note: note || "",
      date,
      type: type || "expense",
      gregDate,
      receipt: receipt || null,
      categoryId: parseInt(categoryId, 10),
      memberId: parseInt(memberId, 10),
      installmentId: installmentId ? parseInt(installmentId, 10) : null,
    },
    include: { member: true, category: true, installment: true },
  });

  return NextResponse.json(expense, { status: 201 });
}
