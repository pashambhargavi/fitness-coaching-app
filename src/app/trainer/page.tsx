import { redirect } from "next/navigation";
import { CheckCircle2, ClipboardList, Clock, Users } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import {
  PendingCheckIn,
  TrainerReviewQueue,
} from "@/components/TrainerReviewQueue";

export default async function TrainerDashboardPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role === "CLIENT") redirect("/dashboard");

  const clients = await prisma.user.findMany({
    where:
      session.role === "ADMIN"
        ? { role: "CLIENT" }
        : { role: "CLIENT", trainerId: session.userId },
    include: {
      clientProfile: true,
      assessments: { orderBy: { submittedAt: "desc" }, take: 1 },
      weeklyCheckIns: { orderBy: { createdAt: "desc" }, take: 5 },
    },
    orderBy: { createdAt: "desc" },
  });

  const onboardedCount = clients.filter(
    (c) => c.clientProfile?.onboardingCompleted
  ).length;

  const checkIns: PendingCheckIn[] = clients.flatMap((c) =>
    c.weeklyCheckIns.map((ci) => ({
      id: ci.id,
      clientName: c.name,
      weekStartDate: ci.weekStartDate,
      weightKg: ci.weightKg,
      adherenceScore: ci.adherenceScore,
      energyScore: ci.energyScore,
      sleepQuality: ci.sleepQuality,
      wins: ci.wins,
      challenges: ci.challenges,
      trainerReview: ci.trainerReview,
    }))
  );

  return (
    <AppShell
      user={{ name: session.name, email: session.email, role: session.role }}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Trainer Coaching Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Monitor client onboarding, nutrition targets, and weekly check-ins.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Assigned Clients
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {clients.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-emerald-700">
              Onboarded
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
              {onboardedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 col-span-2 sm:col-span-1">
            <p className="text-xs font-semibold uppercase text-amber-600">
              Pending Assessment
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">
              {clients.length - onboardedCount}
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-emerald-600" />
            <h2 className="font-bold text-slate-900">
              Weekly Check-in Review Queue
            </h2>
          </div>
          <TrainerReviewQueue initialCheckIns={checkIns} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600" />
            <h2 className="font-bold text-slate-900">Client Roster</h2>
          </div>
          <div className="divide-y divide-slate-200">
            {clients.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No clients assigned yet.
              </p>
            ) : (
              clients.map((client) => {
                const done = client.clientProfile?.onboardingCompleted;
                const assessment = client.assessments[0];
                return (
                  <div
                    key={client.id}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {client.name}
                      </p>
                      <p className="text-xs text-slate-500">{client.email}</p>
                      {done && client.clientProfile && (
                        <p className="mt-1 text-xs text-slate-700">
                          Goal:{" "}
                          <span className="font-semibold">
                            {client.clientProfile.primaryGoal?.replace("_", " ")}
                          </span>{" "}
                          • {client.clientProfile.targetCalories} kcal (P{" "}
                          {client.clientProfile.proteinGrams}g / C{" "}
                          {client.clientProfile.carbsGrams}g / F{" "}
                          {client.clientProfile.fatsGrams}g)
                          {assessment && ` • ${assessment.dietaryPreference}`}
                        </p>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 self-start sm:self-center rounded-full px-3 py-1 text-xs font-semibold ${
                        done
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {done ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Onboarded
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" />
                          Awaiting Onboarding
                        </>
                      )}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
