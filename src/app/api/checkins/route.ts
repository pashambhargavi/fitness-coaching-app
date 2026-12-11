import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const clientIdParam = searchParams.get("clientId");

  const targetClientId =
    session.role !== "CLIENT" && clientIdParam ? clientIdParam : session.userId;

  const checkIns = await prisma.weeklyCheckIn.findMany({
    where: { clientId: targetClientId },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return NextResponse.json({ checkIns });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const weekStartDate = String(
      body.weekStartDate ?? new Date().toISOString().slice(0, 10)
    );
    const weightKg = body.weightKg ? Number(body.weightKg) : null;
    const adherenceScore = Math.min(10, Math.max(1, Number(body.adherenceScore) || 7));
    const energyScore = Math.min(10, Math.max(1, Number(body.energyScore) || 7));
    const sleepQuality = Math.min(10, Math.max(1, Number(body.sleepQuality) || 7));
    const wins = body.wins ? String(body.wins).trim() : null;
    const challenges = body.challenges ? String(body.challenges).trim() : null;

    const checkIn = await prisma.weeklyCheckIn.create({
      data: {
        clientId: session.userId,
        weekStartDate,
        weightKg,
        adherenceScore,
        energyScore,
        sleepQuality,
        wins,
        challenges,
      },
    });

    if (weightKg && Number.isFinite(weightKg)) {
      await prisma.bodyMeasurement.create({
        data: {
          clientId: session.userId,
          weightKg,
        },
      });
    }

    return NextResponse.json({ checkIn }, { status: 201 });
  } catch (error) {
    console.error("Create check-in error:", error);
    return NextResponse.json(
      { error: "Failed to submit weekly check-in." },
      { status: 500 }
    );
  }
}
