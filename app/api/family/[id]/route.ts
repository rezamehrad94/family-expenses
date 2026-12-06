import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const body = await req.json();
  const { name, color, emoji } = body;
  const data: any = {};
  if (name !== undefined) data.name = name;
  if (color !== undefined) data.color = color;
  if (emoji !== undefined) data.emoji = emoji;
  const member = await prisma.familyMember.update({ where: { id }, data });
  return NextResponse.json(member);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const count = await prisma.expense.count({ where: { memberId: id } });
  if (count > 0) {
    return NextResponse.json({ error: "این عضو خرج ثبت شده دارد و قابل حذف نیست" }, { status: 400 });
  }
  await prisma.familyMember.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
