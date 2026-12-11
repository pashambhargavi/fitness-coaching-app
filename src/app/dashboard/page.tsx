import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  Camera,
  Flame,
  MessageSquare,
  Scale,
  Sparkles,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { HabitTracker, HabitItem } from "@/components/HabitTracker";

export default async function ClientDashboardPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (session.role === "TRAINER") redirect("/trainer");
  if (session.role === "ADMIN") redirect("/admin");

  const todayDate = new Date().toISOString().slice(0, 10);

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      clientProfile: true,
      trainer: { select: { name: true, email: true } },
      habits: {
        where: { isActive: true },
        include: {
          logs: {
            where: { completed: true },
            orderBy: { date: "desc" },
            take: 30,
          },
        },
        orderBy: { createdAt: "asc" },
      },
      assessments: { orderBy: { submittedAt: "desc" }, take: 1 },
      ebooks: { orderBy: { generatedAt: "desc" }, take: 1 },
      mealLogs: { orderBy: { loggedAt: "desc" }, take: 20 },
      reminders: { where: { enabled: true } },
    },
  });

  if (!user) redirect("/login");
  if (!user.clientProfile?.onboardingCompleted) {
    redirect("/onboarding");
  }

  const profile = user.clientProfile;
  const assessment = user.assessments[0];

  const habitItems: HabitItem[] = user.habits.map((h) => ({
    id: h.id,
    title: h.title,
    targetValue: h.targetValue,
    unit: h.unit,
    completedToday: h.logs.some((l) => l.date === todayDate),
    totalCompleted: h.logs.length,
  }));

  const todayMeals = user.mealLogs.filter(
    (m) => m.loggedAt.toISOString().slice(0, 10) === todayDate
  );

  const consumedCalories = todayMeals.reduce((s, m) => s + (m.calories ?? 0), 0);
  const consumedProtein = todayMeals.reduce((s, m) => s + (m.proteinGrams ?? 0), 0);
  const consumedCarbs = todayMeals.reduce((s, m) => s + (m.carbsGrams ?? 0), 0);
  const consumedFats = todayMeals.reduce((s, m) => s + (m.fatsGrams ?? 0), 0);

  const targetCal = profile.targetCalories ?? 2000;
  const calPct = Math.min(100, Math.round((consumedCalories / targetCal) * 100));

  const macroBars = [
    {
      label: "Protein",
      consumed: consumedProtein,
      target: profile.proteinGrams ?? 150,
      color: "bg-emerald-400",
    },
    {
      label: "Carbs",
      consumed: consumedCarbs,
      target: profile.carbsGrams ?? 200,
      color: "bg-sky-400",
    },
    {
      label: "Fats",
      consumed: consumedFats,
      target: profile.fatsGrams ?? 60,
      color: "bg-amber-400",
    },
  ];

  return (
    <AppShell user={{ name: user.name, email: user.email, role: user.role }}>
      <div className="space-y-6">
        {/* Dark Command Center Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                {profile.primaryGoal?.replace("_", " ")} •{" "}
                {assessment?.dietaryPreference ?? "BALANCED"}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Let&rsquo;s crush today, {user.name.split(" ")[0]}
              </h1>
              <p className="text-sm text-slate-300">
                {user.trainer
                  ? `Coached by ${user.trainer.name}`
                  : "Personal Coaching Active"}{" "}
                • {user.reminders.length} active reminder
                {user.reminders.length === 1 ? "" : "s"}
              </p>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  href="/meals"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Log Meal Photo
                </Link>
                <Link
                  href="/ebooks"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {user.ebooks.length > 0 ? "Open AI eBook" : "Generate eBook"}
                </Link>
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
                >
                  Update Assessment
                </Link>
              </div>
            </div>

            {/* Live Calorie & Macro Card */}
            <div className="w-full lg:w-96 rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-300">
                  <Flame className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Today&rsquo;s Intake
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  {calPct}% of goal
                </span>
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-white">
                    {consumedCalories}
                  </span>
                  <span className="text-xs text-slate-400">
                    / {targetCal} kcal target
                  </span>
                </div>
                <div className="mt-2 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all"
                    style={{ width: `${calPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {macroBars.map((m) => {
                  const pct = Math.min(
                    100,
                    Math.round((m.consumed / Math.max(1, m.target)) * 100)
                  );
                  return (
                    <div
                      key={m.label}
                      className="rounded-xl bg-slate-950/60 border border-white/10 p-2.5"
                    >
                      <p className="text-[11px] text-slate-400">{m.label}</p>
                      <p className="text-sm font-bold text-white">
                        {m.consumed}
                        <span className="text-[11px] font-normal text-slate-400">
                          /{m.target}g
                        </span>
                      </p>
                      <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${m.color}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Quick Navigation Bento */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Link
            href="/meals"
            className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-emerald-400 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Camera className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
            </div>
            <h3 className="mt-3 font-bold text-slate-900 text-sm">
              Meal Photo Log
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {todayMeals.length} logged today
            </p>
          </Link>

          <Link
            href="/progress"
            className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-emerald-400 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Scale className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
            </div>
            <h3 className="mt-3 font-bold text-slate-900 text-sm">
              Check-ins &amp; Body
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Charts &amp; transformation gallery
            </p>
          </Link>

          <Link
            href="/messages"
            className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-emerald-400 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <MessageSquare className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
            </div>
            <h3 className="mt-3 font-bold text-slate-900 text-sm">
              Coach Messaging
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Direct feedback &amp; support
            </p>
          </Link>

          <Link
            href="/reminders"
            className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-emerald-400 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Bell className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
            </div>
            <h3 className="mt-3 font-bold text-slate-900 text-sm">
              Smart Reminders
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {user.reminders.length} active schedules
            </p>
          </Link>
        </section>

        {/* Interactive Daily Habit Tracker */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <CalendarCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="font-bold text-slate-900">
              Daily Habit &amp; Accountability Tracker
            </h2>
          </div>
          <HabitTracker initialHabits={habitItems} todayDate={todayDate} />
        </section>
      </div>
    </AppShell>
  );
}
