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

  const measurements = await prisma.bodyMeasurement.findMany({
    where: { clientId: targetClientId },
    orderBy: { recordedAt: "asc" },
    take: 60,
  });

  return NextResponse.json({ measurements });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const weightKg = Number(body.weightKg);
    if (!Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350) {
      return NextResponse.json(
        { error: "Valid weight (kg) is required." },
        { status: 400 }
      );
    }

    const toOptFloat = (val: unknown) => {
      if (val === undefined || val === null || val === "") return null;
      const n = Number(val);
      return Number.isFinite(n) ? n : null;
    };

    const measurement = await prisma.bodyMeasurement.create({
      data: {
        clientId: session.userId,
        weightKg,
        bodyFatPct: toOptFloat(body.bodyFatPct),
        waistCm: toOptFloat(body.waistCm),
        chestCm: toOptFloat(body.chestCm),
        hipsCm: toOptFloat(body.hipsCm),
        armsCm: toOptFloat(body.armsCm),
        thighsCm: toOptFloat(body.thighsCm),
      },
    });

    return NextResponse.json({ measurement }, { status: 201 });
  } catch (error) {
    console.error("Measurement error:", error);
    return NextResponse.json(
      { error: "Failed to save body measurement." },
      { status: 500 }
    );
  }
}
