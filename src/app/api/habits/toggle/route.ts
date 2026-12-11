import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const habitId = String(body.habitId ?? "");
  const date = String(body.date ?? new Date().toISOString().slice(0, 10));

  const habit = await prisma.habit.findUnique({ where: { id: habitId } });
  if (!habit || habit.clientId !== session.userId) {
    return NextResponse.json({ error: "Habit not found." }, { status: 404 });
  }

  const existing = await prisma.habitLog.findUnique({
    where: { habitId_date: { habitId, date } },
  });

  const nextCompleted = existing ? !existing.completed : true;

  const log = await prisma.habitLog.upsert({
    where: { habitId_date: { habitId, date } },
    update: { completed: nextCompleted },
    create: {
      habitId,
      clientId: session.userId,
      date,
      completed: true,
    },
  });

  return NextResponse.json({ log });
}
