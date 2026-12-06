import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "ساختمان", icon: "🏠", color: "#0A84FF", budget: 8000000 },
  { name: "خوراک", icon: "🍔", color: "#FF9F0A", budget: 6000000 },
  { name: "ماشین", icon: "🚗", color: "#30D158", budget: 4000000 },
  { name: "اقساط", icon: "📅", color: "#9D7BFF", budget: 5000000 },
  { name: "سایر", icon: "✨", color: "#FF375F", budget: 2000000 },
];

const MEMBERS = [
  { name: "رضا", color: "#0A84FF", emoji: "👨" },
  { name: "مینا", color: "#FF375F", emoji: "👩" },
  { name: "مهراد", color: "#30D158", emoji: "🧒" },
];

const GOALS = [
  { title: "پس‌انداز ماهانه", targetAmount: 10000000, currentAmount: 4200000, emoji: "💰", color: "#30D158" },
  { title: "سفر نوروزی", targetAmount: 50000000, currentAmount: 18500000, deadline: "1404/01/20", emoji: "✈️", color: "#0A84FF" },
  { title: "خرید لپ‌تاپ", targetAmount: 35000000, currentAmount: 28000000, deadline: "1404/03/01", emoji: "💻", color: "#9D7BFF" },
];

async function main() {
  console.log("🌱 Seeding database...");

  for (const c of CATEGORIES) {
    await prisma.category.upsert({ where: { name: c.name }, update: {}, create: c });
  }
  console.log("✓ Categories seeded");

  for (const m of MEMBERS) {
    const existing = await prisma.familyMember.findFirst({ where: { name: m.name } });
    if (!existing) await prisma.familyMember.create({ data: m });
  }
  console.log("✓ Family members seeded");

  for (const g of GOALS) {
    const existing = await prisma.savingGoal.findFirst({ where: { title: g.title } });
    if (!existing) await prisma.savingGoal.create({ data: g });
  }
  console.log("✓ Saving goals seeded");

  const cats = await prisma.category.findMany();
  const mems = await prisma.familyMember.findMany();
  const sampleExpenses = [
    { amount: 450000, note: "کرایه خانه", catName: "ساختمان", memName: "رضا", day: 2 },
    { amount: 180000, note: "میوه و سبزی", catName: "خوراک", memName: "مینا", day: 3 },
    { amount: 920000, note: "بنزین", catName: "ماشین", memName: "رضا", day: 5 },
    { amount: 2500000, note: "قسط ماشین", catName: "اقساط", memName: "رضا", day: 6 },
    { amount: 320000, note: "دارو", catName: "سایر", memName: "مهراد", day: 8 },
    { amount: 540000, note: "خرید هفتگی", catName: "خوراک", memName: "مینا", day: 10 },
    { amount: 150000, note: "شیرینی", catName: "خوراک", memName: "مهراد", day: 11 },
    { amount: 780000, note: "تعویض روغن", catName: "ماشین", memName: "رضا", day: 12 },
  ];

  for (const e of sampleExpenses) {
    const cat = cats.find((c) => c.name === e.catName)!;
    const mem = mems.find((m) => m.name === e.memName)!;
    const date = `1403/09/${String(e.day).padStart(2, "0")}`;
    await prisma.expense.create({
      data: { amount: e.amount, note: e.note, date, gregDate: new Date(2024, 11, e.day), type: "expense", memberId: mem.id, categoryId: cat.id },
    });
  }
  console.log("✓ Sample expenses seeded");

  const rza = mems.find((m) => m.name === "رضا")!;
  const mina = mems.find((m) => m.name === "مینا")!;
  await prisma.expense.create({
    data: { amount: 18000000, note: "حقوق ماهانه", date: "1403/09/01", gregDate: new Date(2024, 11, 1), type: "income", memberId: rza.id, categoryId: cats[0].id },
  });
  await prisma.expense.create({
    data: { amount: 12000000, note: "حقوق مینا", date: "1403/09/01", gregDate: new Date(2024, 11, 1), type: "income", memberId: mina.id, categoryId: cats[0].id },
  });
  console.log("✓ Income seeded");

  await prisma.setting.upsert({ where: { key: "theme" }, update: {}, create: { key: "theme", value: "light" } });
  await prisma.setting.upsert({ where: { key: "monthlyGoal" }, update: {}, create: { key: "monthlyGoal", value: "10000000" } });
  console.log("✓ Settings seeded");

  console.log("🎉 Seed complete!");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
