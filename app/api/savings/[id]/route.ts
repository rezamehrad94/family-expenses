import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const body = await req.json();
  const data: any = {};
  for (const k of ["title", "targetAmount", "currentAmount", "deadline", "emoji", "color"]) {
    if (body[k] !== undefined) {
      data[k] = ["targetAmount", "currentAmount"].includes(k) ? parseInt(body[k], 10) : body[k];
    }
  }
  const goal = await prisma.savingGoal.update({ where: { id }, data });
  return NextResponse.json(goal);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  await prisma.savingGoal.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
