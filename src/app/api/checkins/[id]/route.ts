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
      { error: "Only trainers or admins can review check-ins." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await request.json();
  const trainerReview = String(body.trainerReview ?? "").trim();

  if (!trainerReview) {
    return NextResponse.json(
      { error: "Review feedback cannot be empty." },
      { status: 400 }
    );
  }

  const checkIn = await prisma.weeklyCheckIn.update({
    where: { id },
    data: {
      trainerReview,
      reviewedAt: new Date(),
    },
  });

  return NextResponse.json({ checkIn });
}
