import { redirect } from "next/navigation";
import { Shield } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { AdminContentManager } from "@/components/AdminContentManager";

export default async function AdminPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN") redirect("/dashboard");

  const [usersCount, trainersCount, clientsCount, contentItems] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "TRAINER" } }),
      prisma.user.count({ where: { role: "CLIENT" } }),
      prisma.contentItem.findMany({
        orderBy: { createdAt: "desc" },
        include: { author: { select: { name: true } } },
      }),
    ]);

  return (
    <AppShell
      user={{ name: session.name, email: session.email, role: session.role }}
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2.5">
          <Shield className="h-6 w-6 text-emerald-600" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Admin Panel &amp; Content Management
            </h1>
            <p className="text-sm text-slate-600">
              Platform-wide user overview and coaching content library.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Total Users
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {usersCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Trainers
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
              {trainersCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Clients
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {clientsCount}
            </p>
          </div>
        </div>

        <AdminContentManager initialItems={contentItems} />
      </div>
    </AppShell>
  );
}
