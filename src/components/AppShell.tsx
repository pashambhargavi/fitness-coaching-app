"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  BookOpen,
  Camera,
  Dumbbell,
  LogOut,
  MessageSquare,
  Scale,
  Shield,
  Users,
} from "lucide-react";

interface AppShellProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems =
    user.role === "ADMIN"
      ? [
          { href: "/admin", label: "Admin CMS", icon: Shield },
          { href: "/trainer", label: "Trainer View", icon: Users },
          { href: "/messages", label: "Messages", icon: MessageSquare },
        ]
      : user.role === "TRAINER"
      ? [
          { href: "/trainer", label: "Clients", icon: Users },
          { href: "/messages", label: "Messages", icon: MessageSquare },
        ]
      : [
          { href: "/dashboard", label: "Dashboard", icon: Activity },
          { href: "/meals", label: "Meals", icon: Camera },
          { href: "/progress", label: "Progress", icon: Scale },
          { href: "/ebooks", label: "eBook", icon: BookOpen },
          { href: "/messages", label: "Chat", icon: MessageSquare },
          { href: "/reminders", label: "Alerts", icon: Bell },
        ];

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm shadow-emerald-600/20">
              <Dumbbell className="h-5 w-5" />
            </span>
            <div className="leading-none">
              <span className="text-lg tracking-tight font-extrabold">FitPulse</span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-emerald-600">
                Coaching Pro
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-full bg-slate-100/90 p-1 border border-slate-200/70">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-white text-xs font-bold flex items-center justify-center">
                {initials}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  {user.name}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                  {user.role}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-24 md:pb-10">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 flex justify-around py-2 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[11px] font-semibold transition ${
                active ? "text-emerald-600 bg-emerald-50" : "text-slate-500"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
