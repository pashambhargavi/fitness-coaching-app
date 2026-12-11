import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.role === "CLIENT") {
    return NextResponse.json(
      { error: "Only trainers or admins can add feedback." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await request.json();
  const feedback = String(body.trainerFeedback ?? "").trim();

  const updated = await prisma.mealLog.update({
    where: { id },
    data: { trainerFeedback: feedback || null },
  });

  return NextResponse.json({ meal: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.mealLog.findUnique({ where: { id } });
  if (!existing || existing.clientId !== session.userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.mealLog.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
