import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ActivityLevel,
  calculateNutritionTargets,
  Gender,
  PrimaryGoal,
} from "@/lib/nutrition";

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    const age = Number(body.age);
    const gender = (body.gender ?? "OTHER") as Gender;
    const heightCm = Number(body.heightCm);
    const startingWeightKg = Number(body.startingWeightKg);
    const targetWeightKg = Number(body.targetWeightKg);
    const primaryGoal = (body.primaryGoal ?? "FAT_LOSS") as PrimaryGoal;
    const activityLevel = (body.activityLevel ?? "MODERATE") as ActivityLevel;

    if (
      !Number.isFinite(age) ||
      age < 13 ||
      age > 110 ||
      !Number.isFinite(heightCm) ||
      heightCm < 100 ||
      !Number.isFinite(startingWeightKg) ||
      startingWeightKg < 30
    ) {
      return NextResponse.json(
        { error: "Please provide valid age, height, and weight values." },
        { status: 400 }
      );
    }

    const targets = calculateNutritionTargets({
      age,
      gender,
      heightCm,
      weightKg: startingWeightKg,
      activityLevel,
      primaryGoal,
    });

    const profile = await prisma.clientProfile.upsert({
      where: { userId: session.userId },
      update: {
        phone: body.phone ? String(body.phone) : null,
        age,
        gender,
        heightCm,
        startingWeightKg,
        targetWeightKg: Number.isFinite(targetWeightKg)
          ? targetWeightKg
          : startingWeightKg,
        primaryGoal,
        activityLevel,
        targetCalories: targets.targetCalories,
        proteinGrams: targets.proteinGrams,
        carbsGrams: targets.carbsGrams,
        fatsGrams: targets.fatsGrams,
        onboardingCompleted: true,
      },
      create: {
        userId: session.userId,
        phone: body.phone ? String(body.phone) : null,
        age,
        gender,
        heightCm,
        startingWeightKg,
        targetWeightKg: Number.isFinite(targetWeightKg)
          ? targetWeightKg
          : startingWeightKg,
        primaryGoal,
        activityLevel,
        targetCalories: targets.targetCalories,
        proteinGrams: targets.proteinGrams,
        carbsGrams: targets.carbsGrams,
        fatsGrams: targets.fatsGrams,
        onboardingCompleted: true,
      },
    });

    const assessment = await prisma.nutritionAssessment.create({
      data: {
        clientId: session.userId,
        dietaryPreference: String(body.dietaryPreference ?? "OMNIVORE"),
        allergies: body.allergies ? String(body.allergies) : null,
        medicalConditions: body.medicalConditions
          ? String(body.medicalConditions)
          : null,
        mealsPerDay: Number(body.mealsPerDay) || 3,
        cookingSkill: String(body.cookingSkill ?? "INTERMEDIATE"),
        waterIntakeLiters: body.waterIntakeLiters
          ? Number(body.waterIntakeLiters)
          : null,
        sleepHours: body.sleepHours ? Number(body.sleepHours) : null,
        stressLevel: body.stressLevel ? Number(body.stressLevel) : null,
        biggestChallenge: body.biggestChallenge
          ? String(body.biggestChallenge)
          : null,
        motivationNote: body.motivationNote ? String(body.motivationNote) : null,
      },
    });

    // Seed initial body measurement & starter habits if user has none yet
    const existingHabits = await prisma.habit.count({
      where: { clientId: session.userId },
    });
    if (existingHabits === 0) {
      await prisma.habit.createMany({
        data: [
          {
            clientId: session.userId,
            title: "Drink 2.5L+ Water",
            targetValue: "2.5",
            unit: "L",
          },
          {
            clientId: session.userId,
            title: `Hit ${targets.proteinGrams}g Protein Target`,
            targetValue: String(targets.proteinGrams),
            unit: "g",
          },
          {
            clientId: session.userId,
            title: "8,000+ Daily Steps",
            targetValue: "8000",
            unit: "steps",
          },
          {
            clientId: session.userId,
            title: "Log All Meals",
            targetValue: String(Number(body.mealsPerDay) || 3),
            unit: "meals",
          },
        ],
      });
    }

    await prisma.bodyMeasurement.create({
      data: {
        clientId: session.userId,
        weightKg: startingWeightKg,
      },
    });

    return NextResponse.json({ profile, assessment, targets });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to save onboarding assessment." },
      { status: 500 }
    );
  }
}
