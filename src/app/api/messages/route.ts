import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const peerIdParam = searchParams.get("peerId");

  const currentUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
      trainerId: true,
      trainer: { select: { id: true, name: true, email: true, role: true } },
    },
  });

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let peers: { id: string; name: string; email: string; role: string }[] = [];
  if (currentUser.role === "CLIENT") {
    if (currentUser.trainer) peers = [currentUser.trainer];
  } else {
    peers = await prisma.user.findMany({
      where:
        currentUser.role === "ADMIN"
          ? { role: "CLIENT" }
          : { role: "CLIENT", trainerId: currentUser.id },
      select: { id: true, name: true, email: true, role: true },
      orderBy: { name: "asc" },
    });
  }

  const activePeerId = peerIdParam ?? peers[0]?.id ?? null;

  const messages = activePeerId
    ? await prisma.message.findMany({
        where: {
          OR: [
            { senderId: session.userId, receiverId: activePeerId },
            { senderId: activePeerId, receiverId: session.userId },
          ],
        },
        orderBy: { createdAt: "asc" },
        take: 100,
      })
    : [];

  return NextResponse.json({ peers, activePeerId, messages });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const receiverId = String(body.receiverId ?? "").trim();
    const content = String(body.content ?? "").trim();

    if (!receiverId || !content) {
      return NextResponse.json(
        { error: "Recipient and message content are required." },
        { status: 400 }
      );
    }

    const message = await prisma.message.create({
      data: {
        senderId: session.userId,
        receiverId,
        content,
      },
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 }
    );
  }
}
