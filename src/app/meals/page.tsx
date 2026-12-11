"use client";

import { useEffect, useState } from "react";
import { Camera, Loader2, Trash2, Utensils } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface MealLog {
  id: string;
  mealType: string;
  title: string;
  notes: string | null;
  photoUrl: string | null;
  calories: number | null;
  proteinGrams: number | null;
  carbsGrams: number | null;
  fatsGrams: number | null;
  trainerFeedback: string | null;
  loggedAt: string;
}

export default function MealsPage() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [mealType, setMealType] = useState("LUNCH");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [calories, setCalories] = useState("");
  const [proteinGrams, setProteinGrams] = useState("");
  const [carbsGrams, setCarbsGrams] = useState("");
  const [fatsGrams, setFatsGrams] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [meRes, mealsRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/meals"),
      ]);
      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user);
      }
      if (mealsRes.ok) {
        const mealsData = await mealsRes.json();
        setMeals(mealsData.meals ?? []);
      }
      setLoading(false);
    }
    load();
  }, []);

  function handleFileChange(file: File | null) {
    setPhoto(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("mealType", mealType);
      formData.append("title", title);
      if (notes) formData.append("notes", notes);
      if (calories) formData.append("calories", calories);
      if (proteinGrams) formData.append("proteinGrams", proteinGrams);
      if (carbsGrams) formData.append("carbsGrams", carbsGrams);
      if (fatsGrams) formData.append("fatsGrams", fatsGrams);
      if (photo) formData.append("photo", photo);

      const res = await fetch("/api/meals", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to log meal.");
        setSubmitting(false);
        return;
      }

      setMeals((prev) => [data.meal, ...prev]);
      setTitle("");
      setNotes("");
      setCalories("");
      setProteinGrams("");
      setCarbsGrams("");
      setFatsGrams("");
      handleFileChange(null);
    } catch {
      setError("Network error while logging meal.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/meals/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMeals((prev) => prev.filter((m) => m.id !== id));
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const todayMeals = meals.filter((m) => m.loggedAt.slice(0, 10) === today);
  const todayCalories = todayMeals.reduce((acc, m) => acc + (m.calories ?? 0), 0);
  const todayProtein = todayMeals.reduce(
    (acc, m) => acc + (m.proteinGrams ?? 0),
    0
  );

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Meal Tracking &amp; Photo Log
            </h1>
            <p className="text-sm text-slate-600">
              Snap your meals and log macros for quick coach feedback.
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm">
            <span className="font-semibold text-emerald-900">Today:</span>{" "}
            {todayCalories} kcal • {todayProtein}g protein
          </div>
        </div>

        {/* Log Meal Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Utensils className="h-5 w-5 text-emerald-600" />
            <h2>Log a Meal</h2>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Meal Type
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="BREAKFAST">Breakfast</option>
                <option value="LUNCH">Lunch</option>
                <option value="DINNER">Dinner</option>
                <option value="SNACK">Snack</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Meal Name
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Grilled Chicken Quinoa Bowl"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              type="number"
              min={0}
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="Calories (kcal)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0}
              value={proteinGrams}
              onChange={(e) => setProteinGrams(e.target.value)}
              placeholder="Protein (g)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0}
              value={carbsGrams}
              onChange={(e) => setCarbsGrams(e.target.value)}
              placeholder="Carbs (g)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0}
              value={fatsGrams}
              onChange={(e) => setFatsGrams(e.target.value)}
              placeholder="Fats (g)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3 items-center">
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 hover:border-emerald-500 cursor-pointer">
              <Camera className="h-4 w-4 text-emerald-600" />
              <span>{photo ? photo.name : "Upload Meal Photo (JPG/PNG)"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFileChange(e.target.files?.[0] ?? null)
                }
              />
            </label>

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes (portion size, hunger level)"
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>

          {previewUrl && (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Meal preview"
                className="h-20 w-20 rounded-xl object-cover border border-slate-200"
              />
              <button
                type="button"
                onClick={() => handleFileChange(null)}
                className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
              >
                Remove photo
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Meal Log
          </button>
        </form>

        {/* Meal Feed */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Recent Meals ({meals.length})
          </h2>
          {meals.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              No meals logged yet. Add your first meal above!
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col"
                >
                  {meal.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={meal.photoUrl}
                      alt={meal.title}
                      className="h-44 w-full object-cover bg-slate-100"
                    />
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          {meal.mealType}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(meal.loggedAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="mt-2 font-bold text-slate-900">
                        {meal.title}
                      </h3>
                      {meal.notes && (
                        <p className="mt-1 text-xs text-slate-600">
                          {meal.notes}
                        </p>
                      )}
                      {(meal.calories || meal.proteinGrams) && (
                        <p className="mt-2 text-xs font-semibold text-slate-700">
                          {meal.calories ?? 0} kcal • P {meal.proteinGrams ?? 0}g
                          / C {meal.carbsGrams ?? 0}g / F {meal.fatsGrams ?? 0}g
                        </p>
                      )}
                      {meal.trainerFeedback && (
                        <div className="mt-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                          <span className="font-semibold">Coach Feedback:</span>{" "}
                          {meal.trainerFeedback}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDelete(meal.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
