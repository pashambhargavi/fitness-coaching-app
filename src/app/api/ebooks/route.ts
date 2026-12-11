import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generatePersonalizedEbook } from "@/lib/ebook";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ebooks = await prisma.ebook.findMany({
    where: { clientId: session.userId },
    orderBy: { generatedAt: "desc" },
  });

  return NextResponse.json({ ebooks });
}

export async function POST() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await generatePersonalizedEbook(session.userId);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate eBook.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
