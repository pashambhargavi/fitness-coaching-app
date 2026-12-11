"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Plus, Sparkles } from "lucide-react";

export interface HabitItem {
  id: string;
  title: string;
  targetValue: string | null;
  unit: string | null;
  completedToday: boolean;
  totalCompleted: number;
}

export function HabitTracker({
  initialHabits,
  todayDate,
}: {
  initialHabits: HabitItem[];
  todayDate: string;
}) {
  const [habits, setHabits] = useState<HabitItem[]>(initialHabits);
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);

  const completedCount = habits.filter((h) => h.completedToday).length;

  async function toggleHabit(habitId: string) {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId
          ? {
              ...h,
              completedToday: !h.completedToday,
              totalCompleted: h.completedToday
                ? Math.max(0, h.totalCompleted - 1)
                : h.totalCompleted + 1,
            }
          : h
      )
    );

    await fetch("/api/habits/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ habitId, date: todayDate }),
    });
  }

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.habit) {
        setHabits((prev) => [
          ...prev,
          {
            id: data.habit.id,
            title: data.habit.title,
            targetValue: data.habit.targetValue,
            unit: data.habit.unit,
            completedToday: false,
            totalCompleted: 0,
          },
        ]);
        setNewTitle("");
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-500">
          {completedCount} of {habits.length} completed today ({todayDate})
        </p>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" />
          {habits.length > 0
            ? Math.round((completedCount / habits.length) * 100)
            : 0}
          % Today
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {habits.map((habit) => (
          <button
            key={habit.id}
            type="button"
            onClick={() => toggleHabit(habit.id)}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition cursor-pointer ${
              habit.completedToday
                ? "border-emerald-300 bg-emerald-50/70"
                : "border-slate-200 bg-slate-50 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {habit.completedToday ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-slate-400 shrink-0" />
              )}
              <div>
                <p
                  className={`text-sm font-medium ${
                    habit.completedToday
                      ? "text-emerald-950 line-through decoration-emerald-500/60"
                      : "text-slate-800"
                  }`}
                >
                  {habit.title}
                </p>
                <p className="text-[11px] text-slate-500">
                  {habit.totalCompleted} total check-ins
                </p>
              </div>
            </div>
            {habit.targetValue && (
              <span className="text-xs font-semibold text-slate-500">
                {habit.targetValue} {habit.unit}
              </span>
            )}
          </button>
        ))}
      </div>

      <form onSubmit={addHabit} className="flex gap-2 pt-1">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a custom daily habit (e.g. 15-min stretch)"
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={adding || !newTitle.trim()}
          className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>
    </div>
  );
}
