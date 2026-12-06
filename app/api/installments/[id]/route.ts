import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const body = await req.json();
  const data: any = {};
  for (const k of ["title", "totalAmount", "monthlyAmount", "monthsCount", "paidMonths", "startDate", "endDate"]) {
    if (body[k] !== undefined) {
      data[k] = ["totalAmount", "monthlyAmount", "monthsCount", "paidMonths"].includes(k)
        ? parseInt(body[k], 10)
        : body[k];
    }
  }
  const item = await prisma.installment.update({ where: { id }, data });
  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  await prisma.installment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
