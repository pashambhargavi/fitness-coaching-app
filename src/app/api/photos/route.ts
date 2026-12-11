import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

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

    if (file.size > MAX_PHOTO_BYTES) {
      return NextResponse.json(
        { error: "Photo must be 5MB or smaller." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, or WebP images are supported." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "transformations"
    );
    await mkdir(uploadDir, { recursive: true });
    const filename = `${session.userId}-${crypto.randomUUID()}${ext}`;
    await writeFile(
      path.join(uploadDir, filename),
      Buffer.from(await file.arrayBuffer())
    );

    const photo = await prisma.transformationPhoto.create({
      data: {
        clientId: session.userId,
        angle,
        phase,
        photoUrl: `/uploads/transformations/${filename}`,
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
