import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Flame,
  LineChart,
  MessageSquare,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";

export default async function HomePage() {
  const session = await getSessionUser();
  if (session) {
    if (session.role === "ADMIN") redirect("/admin");
    if (session.role === "TRAINER") redirect("/trainer");
    redirect("/dashboard");
  }

  const features = [
    {
      icon: ClipboardList,
      title: "Smart Onboarding & Assessments",
      desc: "Multi-step intake calculates Mifflin-St Jeor BMR, TDEE, and daily macro targets automatically.",
      span: "sm:col-span-2 lg:col-span-1",
    },
    {
      icon: BookOpen,
      title: "AI Nutrition eBook Engine",
      desc: "Generates a personalized nutrition playbook, 3-day meal plan, and grocery list with PDF export.",
      span: "",
    },
    {
      icon: Camera,
      title: "Meal Tracking with Photos",
      desc: "Snap meals in seconds, track macros against daily targets, and receive direct trainer feedback.",
      span: "",
    },
    {
      icon: CheckCircle2,
      title: "Daily Habit Accountability",
      desc: "1-tap daily habit check-offs with completion percentage and custom habit creation.",
      span: "",
    },
    {
      icon: LineChart,
      title: "Body Composition & Check-ins",
      desc: "Structured weekly check-ins, weight trend charts, and side-by-side transformation photo gallery.",
      span: "",
    },
    {
      icon: Users,
      title: "Trainer & Admin Portals",
      desc: "Coach review queues, client roster compliance, real-time messaging, reminders, and CMS.",
      span: "",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Navigation */}
      <header className="max-w-6xl w-full mx-auto px-4 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/25">
            <Dumbbell className="h-5 w-5" />
          </span>
          <div>
            <span className="text-xl font-extrabold tracking-tight">FitPulse</span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Coaching Platform
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-semibold text-slate-300 hover:text-white px-3 py-2 transition"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-400 transition"
          >
            Start Free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-20 sm:pt-14 sm:pb-24">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[700px] rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-12 gap-10 items-center relative">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Custom-Branded Fitness &amp; Nutrition Coaching PWA
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Turn Client Goals Into{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                Measurable Results
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              An all-in-one mobile-first coaching platform uniting AI-generated
              nutrition eBooks, photo meal logs, daily habit streaks, weekly
              check-ins, transformation galleries, and coach messaging.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm sm:text-base font-bold text-slate-950 shadow-xl shadow-emerald-500/25 hover:bg-emerald-400 transition"
              >
                Launch Client Onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:border-slate-500 transition"
              >
                Explore Demo Portals
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-white">11</p>
                <p className="text-xs text-slate-400">Core Coaching Modules</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-emerald-400">3</p>
                <p className="text-xs text-slate-400">Role Portals (Client/Coach/Admin)</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">PWA</p>
                <p className="text-xs text-slate-400">Installable Mobile Web App</p>
              </div>
            </div>
          </div>

          {/* Live App Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl shadow-emerald-950/50 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Client Command Center
                  </p>
                  <h2 className="text-lg font-bold text-white">
                    Today&rsquo;s Nutrition &amp; Habits
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Flame className="h-3.5 w-3.5" /> 92% Streak
                </span>
              </div>

              <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-300 font-medium">Daily Calorie Target</span>
                  <span className="font-bold text-white">1,840 / 2,250 kcal</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-xl bg-slate-950/70 p-2 border border-slate-800">
                    <p className="text-[11px] text-slate-400">Protein</p>
                    <p className="text-sm font-bold text-emerald-400">154 / 172g</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 p-2 border border-slate-800">
                    <p className="text-[11px] text-slate-400">Carbs</p>
                    <p className="text-sm font-bold text-white">190 / 245g</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 p-2 border border-slate-800">
                    <p className="text-[11px] text-slate-400">Fats</p>
                    <p className="text-sm font-bold text-white">51 / 63g</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-semibold text-white">AI eBook Ready</p>
                    <p className="text-slate-400">PDF &amp; Grocery List</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-semibold text-white">Coach Maya</p>
                    <p className="text-slate-400">&ldquo;Great macro hit!&rdquo;</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-emerald-400" />
                  Automated Check-in Reminders Active
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                  <Shield className="h-3.5 w-3.5" />
                  Role-Secured
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section className="bg-slate-50 text-slate-900 py-16 sm:py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Complete Platform Architecture
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Everything Coaches &amp; Clients Need in One Place
            </h2>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-emerald-300 transition ${item.span}`}
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
