import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const goals = await prisma.savingGoal.findMany({ orderBy: { id: "asc" } });
  return NextResponse.json(goals);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, targetAmount, currentAmount, deadline, emoji, color } = body;
  if (!title || !targetAmount) {
    return NextResponse.json({ error: "title & target required" }, { status: 400 });
  }
  const goal = await prisma.savingGoal.create({
    data: {
      title,
      targetAmount: parseInt(targetAmount, 10),
      currentAmount: parseInt(currentAmount || 0, 10),
      deadline: deadline || null,
      emoji: emoji || "🎯",
      color: color || "#30D158",
    },
  });
  return NextResponse.json(goal, { status: 201 });
}
