import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const clientIdParam = searchParams.get("clientId");

  const targetClientId =
    session.role !== "CLIENT" && clientIdParam ? clientIdParam : session.userId;

  const meals = await prisma.mealLog.findMany({
    where: { clientId: targetClientId },
    orderBy: { loggedAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ meals });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";
    let mealType = "LUNCH";
    let title = "";
    let notes: string | null = null;
    let calories: number | null = null;
    let proteinGrams: number | null = null;
    let carbsGrams: number | null = null;
    let fatsGrams: number | null = null;
    let photoUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      mealType = String(formData.get("mealType") ?? "LUNCH").toUpperCase();
      title = String(formData.get("title") ?? "").trim();
      const rawNotes = formData.get("notes");
      notes = rawNotes ? String(rawNotes).trim() : null;

      const toInt = (val: FormDataEntryValue | null) => {
        if (!val || String(val).trim() === "") return null;
        const n = Number(val);
        return Number.isFinite(n) ? Math.round(n) : null;
      };

      calories = toInt(formData.get("calories"));
      proteinGrams = toInt(formData.get("proteinGrams"));
      carbsGrams = toInt(formData.get("carbsGrams"));
      fatsGrams = toInt(formData.get("fatsGrams"));

      const file = formData.get("photo");
      if (file && file instanceof File && file.size > 0) {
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
        const uploadDir = path.join(process.cwd(), "public", "uploads", "meals");
        await mkdir(uploadDir, { recursive: true });
        const filename = `${session.userId}-${crypto.randomUUID()}${ext}`;
        const bytes = Buffer.from(await file.arrayBuffer());
        await writeFile(path.join(uploadDir, filename), bytes);
        photoUrl = `/uploads/meals/${filename}`;
      }
    } else {
      const body = await request.json();
      mealType = String(body.mealType ?? "LUNCH").toUpperCase();
      title = String(body.title ?? "").trim();
      notes = body.notes ? String(body.notes) : null;
      calories = body.calories ? Number(body.calories) : null;
      proteinGrams = body.proteinGrams ? Number(body.proteinGrams) : null;
      carbsGrams = body.carbsGrams ? Number(body.carbsGrams) : null;
      fatsGrams = body.fatsGrams ? Number(body.fatsGrams) : null;
    }

    if (!title) {
      return NextResponse.json(
        { error: "Meal title is required." },
        { status: 400 }
      );
    }

    const meal = await prisma.mealLog.create({
      data: {
        clientId: session.userId,
        mealType,
        title,
        notes,
        photoUrl,
        calories,
        proteinGrams,
        carbsGrams,
        fatsGrams,
      },
    });

    return NextResponse.json({ meal }, { status: 201 });
  } catch (error) {
    console.error("Create meal error:", error);
    return NextResponse.json(
      { error: "Failed to log meal." },
      { status: 500 }
    );
  }
}
