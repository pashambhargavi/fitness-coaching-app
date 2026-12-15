import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fileToDataUrl } from "@/lib/upload";

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const clientIdParam = searchParams.get("clientId");
  const isTrainerView = session.role !== "CLIENT" && Boolean(clientIdParam);
  const targetClientId = isTrainerView ? clientIdParam! : session.userId;

  const photos = await prisma.transformationPhoto.findMany({
    where: {
      clientId: targetClientId,
      ...(isTrainerView ? { isVisibleToTrainer: true } : {}),
    },
    orderBy: { takenAt: "asc" },
  });

  return NextResponse.json({ photos });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const angle = String(formData.get("angle") ?? "FRONT").toUpperCase();
    const phase = String(formData.get("phase") ?? "PROGRESS").toUpperCase();
    const rawWeight = formData.get("weightKg");
    const weightKg =
      rawWeight && String(rawWeight).trim() !== "" ? Number(rawWeight) : null;
    const rawNotes = formData.get("notes");
    const notes = rawNotes ? String(rawNotes).trim() : null;
    const isVisibleToTrainer = formData.get("isVisibleToTrainer") !== "false";

    const file = formData.get("photo");
    if (!file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please select a photo to upload." },
        { status: 400 }
      );
    }

    let photoUrl: string;
    try {
      photoUrl = await fileToDataUrl(file);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid photo upload." },
        { status: 400 }
      );
    }

    const photo = await prisma.transformationPhoto.create({
      data: {
        clientId: session.userId,
        angle,
        phase,
        photoUrl,
        weightKg: weightKg && Number.isFinite(weightKg) ? weightKg : null,
        notes,
        isVisibleToTrainer,
      },
    });

    return NextResponse.json({ photo }, { status: 201 });
  } catch (error) {
    console.error("Transformation photo error:", error);
    return NextResponse.json(
      { error: "Failed to upload transformation photo." },
      { status: 500 }
    );
  }
}
