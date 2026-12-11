"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Flame,
  Loader2,
} from "lucide-react";
import {
  ActivityLevel,
  calculateNutritionTargets,
  Gender,
  PrimaryGoal,
} from "@/lib/nutrition";

const STEPS = [
  "Goals & Biometrics",
  "Activity & Lifestyle",
  "Dietary Assessment",
  "Targets & Confirm",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    phone: "",
    age: 30,
    gender: "MALE" as Gender,
    heightCm: 175,
    startingWeightKg: 82,
    targetWeightKg: 75,
    primaryGoal: "FAT_LOSS" as PrimaryGoal,
    activityLevel: "MODERATE" as ActivityLevel,
    dietaryPreference: "OMNIVORE",
    allergies: "",
    medicalConditions: "",
    mealsPerDay: 3,
    cookingSkill: "INTERMEDIATE",
    waterIntakeLiters: 2.0,
    sleepHours: 7,
    stressLevel: 5,
    biggestChallenge: "",
    motivationNote: "",
  });

  const previewTargets = useMemo(() => {
    return calculateNutritionTargets({
      age: Number(form.age) || 30,
      gender: form.gender,
      heightCm: Number(form.heightCm) || 175,
      weightKg: Number(form.startingWeightKg) || 80,
      activityLevel: form.activityLevel,
      primaryGoal: form.primaryGoal,
    });
  }, [
    form.age,
    form.gender,
    form.heightCm,
    form.startingWeightKg,
    form.activityLevel,
    form.primaryGoal,
  ]);

  function updateField<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save onboarding.");
        setSubmitting(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while saving assessment.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2.5 font-bold text-slate-900">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Dumbbell className="h-5 w-5" />
          </span>
          <span className="text-lg">FitPulse Onboarding &amp; Assessment</span>
        </div>

        {/* Step indicator */}
        <div className="mt-6 grid grid-cols-4 gap-2">
          {STEPS.map((label, idx) => (
            <div key={label} className="space-y-1.5">
              <div
                className={`h-2 rounded-full transition ${
                  idx <= step ? "bg-emerald-600" : "bg-slate-200"
                }`}
              />
              <p
                className={`text-[11px] font-medium truncate ${
                  idx === step ? "text-emerald-700" : "text-slate-500"
                }`}
              >
                {idx + 1}. {label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">
                Goals &amp; Biometrics
              </h2>
              <p className="text-sm text-slate-600">
                Help your coach calibrate your starting calorie and macro
                targets.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Primary Goal
                  </label>
                  <select
                    value={form.primaryGoal}
                    onChange={(e) =>
                      updateField("primaryGoal", e.target.value as PrimaryGoal)
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="FAT_LOSS">Fat Loss</option>
                    <option value="MUSCLE_GAIN">Muscle Gain</option>
                    <option value="MAINTENANCE">Maintenance &amp; Health</option>
                    <option value="ATHLETIC_PERFORMANCE">
                      Athletic Performance
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      updateField("gender", e.target.value as Gender)
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Prefer not to say / Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Age
                  </label>
                  <input
                    type="number"
                    min={13}
                    max={100}
                    value={form.age}
                    onChange={(e) => updateField("age", Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={240}
                    value={form.heightCm}
                    onChange={(e) =>
                      updateField("heightCm", Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Current Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={30}
                    max={300}
                    value={form.startingWeightKg}
                    onChange={(e) =>
                      updateField("startingWeightKg", Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Target Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={30}
                    max={300}
                    value={form.targetWeightKg}
                    onChange={(e) =>
                      updateField("targetWeightKg", Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">
                Activity &amp; Lifestyle
              </h2>
              <p className="text-sm text-slate-600">
                Tell us about your weekly movement, sleep, and stress baseline.
              </p>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Activity Level
                </label>
                <select
                  value={form.activityLevel}
                  onChange={(e) =>
                    updateField("activityLevel", e.target.value as ActivityLevel)
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="SEDENTARY">
                    Sedentary (desk job, minimal exercise)
                  </option>
                  <option value="LIGHT">
                    Lightly Active (1-2 workouts/week)
                  </option>
                  <option value="MODERATE">
                    Moderately Active (3-4 workouts/week)
                  </option>
                  <option value="ACTIVE">Active (5-6 workouts/week)</option>
                  <option value="VERY_ACTIVE">
                    Very Active (athlete / physical job + training)
                  </option>
                </select>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Water (L/day)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={10}
                    value={form.waterIntakeLiters}
                    onChange={(e) =>
                      updateField("waterIntakeLiters", Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Sleep (hrs/night)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={2}
                    max={14}
                    value={form.sleepHours}
                    onChange={(e) =>
                      updateField("sleepHours", Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Stress (1-10)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={form.stressLevel}
                    onChange={(e) =>
                      updateField("stressLevel", Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Phone Number (optional, for reminders)
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">
                Nutrition Assessment
              </h2>
              <p className="text-sm text-slate-600">
                Used to generate your personalized AI nutrition eBook and meal
                recommendations.
              </p>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Diet Preference
                  </label>
                  <select
                    value={form.dietaryPreference}
                    onChange={(e) =>
                      updateField("dietaryPreference", e.target.value)
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="OMNIVORE">Omnivore (Balanced)</option>
                    <option value="VEGETARIAN">Vegetarian</option>
                    <option value="VEGAN">Vegan</option>
                    <option value="KETO">Keto / Low-Carb</option>
                    <option value="MEDITERRANEAN">Mediterranean</option>
                    <option value="PALEO">Paleo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Meals / Day
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={form.mealsPerDay}
                    onChange={(e) =>
                      updateField("mealsPerDay", Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Cooking Skill
                  </label>
                  <select
                    value={form.cookingSkill}
                    onChange={(e) =>
                      updateField("cookingSkill", e.target.value)
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="BEGINNER">Beginner (15-min meals)</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Food Allergies or Intolerances
                </label>
                <input
                  type="text"
                  value={form.allergies}
                  onChange={(e) => updateField("allergies", e.target.value)}
                  placeholder="e.g. Peanuts, lactose, gluten (or None)"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Biggest Nutrition Challenge
                </label>
                <input
                  type="text"
                  value={form.biggestChallenge}
                  onChange={(e) =>
                    updateField("biggestChallenge", e.target.value)
                  }
                  placeholder="e.g. Late-night cravings, busy travel schedule"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Your 90-Day Motivation
                </label>
                <textarea
                  rows={2}
                  value={form.motivationNote}
                  onChange={(e) =>
                    updateField("motivationNote", e.target.value)
                  }
                  placeholder="What does success look like for you?"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-emerald-700">
                <Flame className="h-5 w-5" />
                <h2 className="text-xl font-bold text-slate-900">
                  Your Personalized Daily Targets
                </h2>
              </div>
              <p className="text-sm text-slate-600">
                Based on your biometrics and{" "}
                <span className="font-semibold">
                  {form.primaryGoal.replace("_", " ")}
                </span>{" "}
                goal, here is your starting plan:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
                  <p className="text-xs font-semibold uppercase text-emerald-700">
                    Calories
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-950">
                    {previewTargets.targetCalories}
                  </p>
                  <p className="text-[11px] text-emerald-700">kcal / day</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Protein
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {previewTargets.proteinGrams}g
                  </p>
                  <p className="text-[11px] text-slate-500">daily target</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Carbs
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {previewTargets.carbsGrams}g
                  </p>
                  <p className="text-[11px] text-slate-500">daily target</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Fats
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {previewTargets.fatsGrams}g
                  </p>
                  <p className="text-[11px] text-slate-500">daily target</p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 space-y-1">
                <p>
                  <span className="font-semibold">Diet Style:</span>{" "}
                  {form.dietaryPreference} ({form.mealsPerDay} meals/day)
                </p>
                <p>
                  <span className="font-semibold">Estimated TDEE:</span>{" "}
                  {previewTargets.tdee} kcal/day (BMR {previewTargets.bmr})
                </p>
                <p>
                  <span className="font-semibold">Starter Habits:</span> 4 daily
                  accountability habits will be activated on your dashboard.
                </p>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="mt-8 flex items-center justify-between pt-5 border-t border-slate-200">
            <button
              type="button"
              disabled={step === 0 || submitting}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Complete Onboarding
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
