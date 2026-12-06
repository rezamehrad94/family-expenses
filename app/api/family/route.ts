import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const members = await prisma.familyMember.findMany({
    orderBy: { id: "asc" },
    include: { expenses: { select: { id: true, amount: true, type: true } } },
  });
  return NextResponse.json(members);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, color, emoji } = body;
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  const member = await prisma.familyMember.create({
    data: { name, color: color || "#0A84FF", emoji: emoji || "👤" },
  });
  return NextResponse.json(member, { status: 201 });
}
