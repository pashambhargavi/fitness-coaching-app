export type PrimaryGoal =
  | "FAT_LOSS"
  | "MUSCLE_GAIN"
  | "MAINTENANCE"
  | "ATHLETIC_PERFORMANCE";

export type ActivityLevel =
  | "SEDENTARY"
  | "LIGHT"
  | "MODERATE"
  | "ACTIVE"
  | "VERY_ACTIVE";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface NutritionTargetInput {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  primaryGoal: PrimaryGoal;
}

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

const GOAL_CALORIE_DELTA: Record<PrimaryGoal, number> = {
  FAT_LOSS: -450,
  MUSCLE_GAIN: 300,
  MAINTENANCE: 0,
  ATHLETIC_PERFORMANCE: 200,
};

/**
 * Computes daily calorie and macro targets using Mifflin-St Jeor BMR.
 */
export function calculateNutritionTargets(
  input: NutritionTargetInput
): NutritionTargets {
  const genderOffset =
    input.gender === "MALE" ? 5 : input.gender === "FEMALE" ? -161 : -78;

  const bmr = Math.round(
    10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + genderOffset
  );

  const multiplier = ACTIVITY_MULTIPLIERS[input.activityLevel] ?? 1.55;
  const tdee = Math.round(bmr * multiplier);
  const delta = GOAL_CALORIE_DELTA[input.primaryGoal] ?? 0;
  const targetCalories = Math.max(1200, tdee + delta);

  // Protein: ~2.0g per kg body weight (capped reasonably)
  const proteinGrams = Math.round(input.weightKg * 2.0);
  // Fats: ~25% of target calories
  const fatsGrams = Math.round((targetCalories * 0.25) / 9);
  // Carbs: remaining calories
  const remainingCalories = Math.max(
    200,
    targetCalories - proteinGrams * 4 - fatsGrams * 9
  );
  const carbsGrams = Math.round(remainingCalories / 4);

  return {
    bmr,
    tdee,
    targetCalories,
    proteinGrams,
    carbsGrams,
    fatsGrams,
  };
}
