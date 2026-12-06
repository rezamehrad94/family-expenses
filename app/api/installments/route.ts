import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.installment.findMany({
    orderBy: { id: "asc" },
    include: { expenses: { select: { id: true, amount: true } } },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, totalAmount, monthlyAmount, monthsCount, startDate, endDate } = body;
  if (!title || !totalAmount || !monthsCount) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }
  const item = await prisma.installment.create({
    data: {
      title,
      totalAmount: parseInt(totalAmount, 10),
      monthlyAmount: parseInt(monthlyAmount || 0, 10),
      monthsCount: parseInt(monthsCount, 10),
      startDate: startDate || "",
      endDate: endDate || null,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
