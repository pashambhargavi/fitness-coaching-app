import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const reminders = await prisma.reminder.findMany({
    where: { userId: session.userId },
    orderBy: { timeOfDay: "asc" },
  });

  return NextResponse.json({ reminders });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const type = String(body.type ?? "HABIT").toUpperCase();
    const title = String(body.title ?? "").trim();
    const timeOfDay = String(body.timeOfDay ?? "09:00").trim();
    const channel = String(body.channel ?? "IN_APP").toUpperCase();

    if (!title) {
      return NextResponse.json(
        { error: "Reminder title is required." },
        { status: 400 }
      );
    }

    const reminder = await prisma.reminder.create({
      data: {
        userId: session.userId,
        type,
        title,
        timeOfDay,
        channel,
        enabled: true,
      },
    });

    return NextResponse.json({ reminder }, { status: 201 });
  } catch (error) {
    console.error("Create reminder error:", error);
    return NextResponse.json(
      { error: "Failed to create reminder." },
      { status: 500 }
    );
  }
}
