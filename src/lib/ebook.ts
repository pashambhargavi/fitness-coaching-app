import { prisma } from "@/lib/prisma";

export interface EbookSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface EbookMealDay {
  day: string;
  meals: {
    slot: string;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  }[];
}

export interface EbookContent {
  subtitle: string;
  coachNote: string;
  dailyTargets: {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
  };
  sections: EbookSection[];
  sampleMealPlan: EbookMealDay[];
  groceryList: string[];
}

interface GenerateInput {
  clientName: string;
  primaryGoal: string;
  dietaryPreference: string;
  allergies: string | null;
  mealsPerDay: number;
  cookingSkill: string;
  targetCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  biggestChallenge: string | null;
}

function buildMealTemplates(diet: string, mealsPerDay: number, cals: number, p: number, c: number, f: number): EbookMealDay[] {
  const isVegan = diet === "VEGAN";
  const isVeg = diet === "VEGETARIAN" || isVegan;
  const isKeto = diet === "KETO";

  const breakfast = isVegan
    ? "Tofu Scramble with Spinach & Ezekiel Toast"
    : isKeto
    ? "3-Egg Avocado & Smoked Salmon Omelet"
    : "Greek Yogurt Parfait with Berries & Whey/Chia";

  const lunch = isVegan
    ? "Quinoa, Black Bean & Roasted Sweet Potato Bowl"
    : isVeg
    ? "Paneer / Halloumi Mediterranean Quinoa Salad"
    : isKeto
    ? "Grilled Chicken Caesar Bowl (No Croutons, Extra Olive Oil)"
    : "Grilled Chicken Breast, Jasmine Rice & Steamed Broccoli";

  const dinner = isVegan
    ? "Lentil & Chickpea Coconut Curry with Brown Rice"
    : isVeg
    ? "Herb-Baked Tempeh with Roasted Veggies & Farro"
    : isKeto
    ? "Pan-Seared Salmon with Asparagus & Garlic Butter"
    : "Lean Sirloin / Salmon, Roasted Potatoes & Green Beans";

  const snack = isVegan
    ? "Roasted Edamame & Almond Butter Apple Slices"
    : "Protein Shake & Handful of Almonds";

  const perMealFactor = mealsPerDay >= 4 ? 0.25 : 0.33;
  const makeMeal = (slot: string, name: string, factor: number) => ({
    slot,
    name,
    calories: Math.round(cals * factor),
    protein: Math.round(p * factor),
    carbs: Math.round(c * factor),
    fats: Math.round(f * factor),
  });

  const days = ["Day 1 — Reset & Hydrate", "Day 2 — High-Protein Focus", "Day 3 — Recovery & Balance"];
  return days.map((day) => {
    const meals = [
      makeMeal("Breakfast", breakfast, perMealFactor),
      makeMeal("Lunch", lunch, perMealFactor),
      makeMeal("Dinner", dinner, perMealFactor),
    ];
    if (mealsPerDay >= 4) {
      meals.push(makeMeal("Snack", snack, 0.25));
    }
    return { day, meals };
  });
}

function buildDeterministicEbook(input: GenerateInput): EbookContent {
  const goalLabel = input.primaryGoal.replace(/_/g, " ");
  const allergyText = input.allergies && input.allergies.toLowerCase() !== "none"
    ? `Allergy exclusions applied: ${input.allergies}.`
    : "No food allergies reported.";

  return {
    subtitle: `Personalized ${input.dietaryPreference} Blueprint for ${goalLabel}`,
    coachNote: `Prepared for ${input.clientName}. This guide is calibrated to ${input.targetCalories} kcal/day (${input.proteinGrams}g protein) and ${input.mealsPerDay} meals/day at a ${input.cookingSkill.toLowerCase()} prep level. ${allergyText}`,
    dailyTargets: {
      calories: input.targetCalories,
      proteinGrams: input.proteinGrams,
      carbsGrams: input.carbsGrams,
      fatsGrams: input.fatsGrams,
    },
    sections: [
      {
        heading: "1. Your Core Nutrition Strategy",
        body: `Your plan prioritizes hitting ${input.proteinGrams}g of protein daily while keeping total intake around ${input.targetCalories} kcal. Consistent meal timing across ${input.mealsPerDay} meals/day stabilizes energy and reduces cravings.`,
        bullets: [
          `Anchor every meal with 30–45g of bioavailable protein.`,
          `Hydrate with 2.5–3.5L of water daily before reaching for snacks.`,
          `Aim for 80/20 adherence: 80% whole foods, 20% flexible enjoyment.`,
        ],
      },
      {
        heading: "2. Overcoming Your Biggest Challenge",
        body: input.biggestChallenge
          ? `You noted your main hurdle is: "${input.biggestChallenge}". Pre-logging tomorrow's meals the night before and keeping high-protein grab-and-go options ready removes decision fatigue.`
          : "Pre-logging your meals and batch-prepping proteins twice a week eliminates weekday decision fatigue.",
        bullets: [
          "Keep a 200-kcal emergency protein snack available.",
          "Use the Meal Photo Log daily so your coach can give fast feedback.",
        ],
      },
    ],
    sampleMealPlan: buildMealTemplates(
      input.dietaryPreference,
      input.mealsPerDay,
      input.targetCalories,
      input.proteinGrams,
      input.carbsGrams,
      input.fatsGrams
    ),
    groceryList: [
      input.dietaryPreference === "VEGAN" ? "Extra-firm tofu, tempeh, lentils" : "Chicken breast, salmon fillets, eggs, Greek yogurt",
      "Jasmine rice, quinoa, oats, sweet potatoes",
      "Spinach, broccoli, asparagus, mixed berries",
      "Extra virgin olive oil, almonds, chia seeds",
    ],
  };
}

async function tryGeminiEbook(input: GenerateInput): Promise<EbookContent | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = `Create a personalized nutrition coaching eBook JSON for ${input.clientName}.
Goal: ${input.primaryGoal}, Diet: ${input.dietaryPreference}, Allergies: ${input.allergies ?? "None"}, Meals/day: ${input.mealsPerDay}, Cooking skill: ${input.cookingSkill}, Targets: ${input.targetCalories} kcal, ${input.proteinGrams}g protein, ${input.carbsGrams}g carbs, ${input.fatsGrams}g fats. Challenge: ${input.biggestChallenge ?? "Consistency"}.
Return ONLY valid JSON matching: { "subtitle": string, "coachNote": string, "dailyTargets": { "calories": number, "proteinGrams": number, "carbsGrams": number, "fatsGrams": number }, "sections": [{ "heading": string, "body": string, "bullets": string[] }], "sampleMealPlan": [{ "day": string, "meals": [{ "slot": string, "name": string, "calories": number, "protein": number, "carbs": number, "fats": number }] }], "groceryList": string[] }`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text) as EbookContent;
  } catch {
    return null;
  }
}

export async function generatePersonalizedEbook(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      clientProfile: true,
      assessments: { orderBy: { submittedAt: "desc" }, take: 1 },
    },
  });

  if (!user || !user.clientProfile?.onboardingCompleted) {
    throw new Error("Complete client onboarding before generating an eBook.");
  }

  const profile = user.clientProfile;
  const assessment = user.assessments[0];

  const input: GenerateInput = {
    clientName: user.name,
    primaryGoal: profile.primaryGoal ?? "FAT_LOSS",
    dietaryPreference: assessment?.dietaryPreference ?? "OMNIVORE",
    allergies: assessment?.allergies ?? null,
    mealsPerDay: assessment?.mealsPerDay ?? 3,
    cookingSkill: assessment?.cookingSkill ?? "INTERMEDIATE",
    targetCalories: profile.targetCalories ?? 2000,
    proteinGrams: profile.proteinGrams ?? 150,
    carbsGrams: profile.carbsGrams ?? 200,
    fatsGrams: profile.fatsGrams ?? 60,
    biggestChallenge: assessment?.biggestChallenge ?? null,
  };

  const aiContent = await tryGeminiEbook(input);
  const content = aiContent ?? buildDeterministicEbook(input);

  const ebook = await prisma.ebook.create({
    data: {
      clientId: user.id,
      title: `${user.name.split(" ")[0]}'s Personalized Nutrition Playbook`,
      summary: content.subtitle,
      contentJson: JSON.stringify(content),
      status: "READY",
    },
  });

  return { ebook, content, source: aiContent ? "gemini" : "template" };
}
