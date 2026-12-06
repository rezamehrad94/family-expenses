import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cats = await prisma.category.findMany({
    orderBy: { id: "asc" },
    include: { expenses: { select: { id: true, amount: true, type: true } } },
  });
  return NextResponse.json(cats);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, icon, color, budget } = body;
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  const cat = await prisma.category.create({
    data: { name, icon: icon || "💳", color: color || "#0A84FF", budget: budget ?? null },
  });
  return NextResponse.json(cat, { status: 201 });
}
