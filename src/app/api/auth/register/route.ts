import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie, UserRole } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const requestedRole = body.role === "TRAINER" ? "TRAINER" : "CLIENT";

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Name, valid email, and password (8+ chars) are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const defaultTrainer =
      requestedRole === "CLIENT"
        ? await prisma.user.findFirst({ where: { role: "TRAINER" } })
        : null;

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: requestedRole,
        trainerId: defaultTrainer?.id ?? null,
        ...(requestedRole === "CLIENT"
          ? {
              clientProfile: {
                create: {
                  onboardingCompleted: false,
                },
              },
            }
          : {}),
      },
      include: { clientProfile: true },
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          onboardingCompleted: user.clientProfile?.onboardingCompleted ?? false,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Failed to register account." },
      { status: 500 }
    );
  }
}
