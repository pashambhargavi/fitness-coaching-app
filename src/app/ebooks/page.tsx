"use client";

import { useEffect, useState } from "react";
import { BookOpen, Loader2, Printer, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import type { EbookContent } from "@/lib/ebook";

interface EbookRecord {
  id: string;
  title: string;
  summary: string | null;
  contentJson: string;
  generatedAt: string;
}

export default function EbooksPage() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [ebooks, setEbooks] = useState<EbookRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const [meRes, ebRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/ebooks"),
      ]);
      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user);
      }
      if (ebRes.ok) {
        const ebData = await ebRes.json();
        const list = ebData.ebooks ?? [];
        setEbooks(list);
        if (list[0]) setSelectedId(list[0].id);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleGenerate() {
    setError("");
    setGenerating(true);
    try {
      const res = await fetch("/api/ebooks", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to generate eBook.");
        setGenerating(false);
        return;
      }
      setEbooks((prev) => [data.ebook, ...prev]);
      setSelectedId(data.ebook.id);
    } catch {
      setError("Network error while generating eBook.");
    } finally {
      setGenerating(false);
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  const activeBook = ebooks.find((b) => b.id === selectedId) ?? ebooks[0];
  let parsed: EbookContent | null = null;
  if (activeBook) {
    try {
      parsed = JSON.parse(activeBook.contentJson) as EbookContent;
    } catch {
      parsed = null;
    }
  }

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              AI Nutrition eBook
            </h1>
            <p className="text-sm text-slate-600">
              Automatically tailored to your assessment, macros, and diet
              preferences.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeBook && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </button>
            )}
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {ebooks.length > 0 ? "Regenerate eBook" : "Generate My eBook"}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!activeBook || !parsed ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
            <BookOpen className="h-10 w-10 text-emerald-600 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">
              No Nutrition eBook Generated Yet
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Click &ldquo;Generate My eBook&rdquo; above to create your custom
              nutrition playbook, 3-day sample meal plan, and grocery list.
            </p>
          </div>
        ) : (
          <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm space-y-8">
            <header className="border-b border-slate-200 pb-6">
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                FitPulse Personalized Nutrition Playbook
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
                {activeBook.title}
              </h2>
              <p className="mt-1 text-base font-medium text-emerald-700">
                {parsed.subtitle}
              </p>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {parsed.coachNote}
              </p>
            </header>

            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-center">
                <p className="text-xs font-semibold uppercase text-emerald-700">
                  Calories
                </p>
                <p className="text-xl font-extrabold text-emerald-950">
                  {parsed.dailyTargets.calories}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Protein
                </p>
                <p className="text-xl font-extrabold text-slate-900">
                  {parsed.dailyTargets.proteinGrams}g
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Carbs
                </p>
                <p className="text-xl font-extrabold text-slate-900">
                  {parsed.dailyTargets.carbsGrams}g
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Fats
                </p>
                <p className="text-xl font-extrabold text-slate-900">
                  {parsed.dailyTargets.fatsGrams}g
                </p>
              </div>
            </section>

            {parsed.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {sec.heading}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {sec.body}
                </p>
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                    {sec.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900">
                3-Day Sample Meal Plan
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                {parsed.sampleMealPlan.map((day) => (
                  <div
                    key={day.day}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                  >
                    <h4 className="font-bold text-sm text-emerald-800">
                      {day.day}
                    </h4>
                    <div className="space-y-2.5">
                      {day.meals.map((m) => (
                        <div key={m.slot} className="text-xs">
                          <p className="font-semibold text-slate-900">
                            {m.slot}: {m.name}
                          </p>
                          <p className="text-slate-500">
                            {m.calories} kcal • P {m.protein}g / C {m.carbs}g /
                            F {m.fats}g
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Weekly Grocery Checklist
              </h3>
              <ul className="grid sm:grid-cols-2 gap-2 text-sm text-slate-700">
                {parsed.groceryList.map((item) => (
                  <li
                    key={item}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        )}
      </div>
    </AppShell>
  );
}
