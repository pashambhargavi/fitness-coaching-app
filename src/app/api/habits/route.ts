import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? getTodayDateString();

  const habits = await prisma.habit.findMany({
    where: { clientId: session.userId, isActive: true },
    include: {
      logs: {
        where: { completed: true },
        orderBy: { date: "desc" },
        take: 30,
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const formatted = habits.map((habit) => {
    const completedToday = habit.logs.some((log) => log.date === date);
    return {
      id: habit.id,
      title: habit.title,
      targetValue: habit.targetValue,
      unit: habit.unit,
      completedToday,
      totalCompleted: habit.logs.length,
    };
  });

  return NextResponse.json({ date, habits: formatted });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const title = String(body.title ?? "").trim();
  const targetValue = body.targetValue ? String(body.targetValue).trim() : null;
  const unit = body.unit ? String(body.unit).trim() : null;

  if (!title) {
    return NextResponse.json(
      { error: "Habit title is required." },
      { status: 400 }
    );
  }

  const habit = await prisma.habit.create({
    data: {
      clientId: session.userId,
      title,
      targetValue,
      unit,
    },
  });

  return NextResponse.json({ habit }, { status: 201 });
}
