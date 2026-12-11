import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@fitpulse.io" },
    update: {},
    create: {
      email: "admin@fitpulse.io",
      name: "Jordan Vance (Admin)",
      passwordHash,
      role: "ADMIN",
    },
  });

  const trainer = await prisma.user.upsert({
    where: { email: "coach@fitpulse.io" },
    update: {},
    create: {
      email: "coach@fitpulse.io",
      name: "Coach Maya Lin",
      passwordHash,
      role: "TRAINER",
    },
  });

  const alex = await prisma.user.upsert({
    where: { email: "alex@fitpulse.io" },
    update: {},
    create: {
      email: "alex@fitpulse.io",
      name: "Alex Rivera",
      passwordHash,
      role: "CLIENT",
      trainerId: trainer.id,
      clientProfile: {
        create: {
          age: 31,
          gender: "MALE",
          heightCm: 178,
          startingWeightKg: 86,
          targetWeightKg: 78,
          primaryGoal: "FAT_LOSS",
          activityLevel: "MODERATE",
          targetCalories: 2250,
          proteinGrams: 172,
          carbsGrams: 245,
          fatsGrams: 63,
          onboardingCompleted: true,
        },
      },
      assessments: {
        create: {
          dietaryPreference: "OMNIVORE",
          allergies: "None",
          mealsPerDay: 4,
          cookingSkill: "INTERMEDIATE",
          waterIntakeLiters: 2.5,
          sleepHours: 7,
          stressLevel: 5,
          biggestChallenge: "Late-night snacking after work",
          motivationNote: "Feel energetic and drop 8kg before summer",
        },
      },
      habits: {
        create: [
          { title: "Drink 3L Water", targetValue: "3", unit: "L" },
          { title: "10,000 Daily Steps", targetValue: "10000", unit: "steps" },
          { title: "Hit Protein Goal (170g)", targetValue: "170", unit: "g" },
          { title: "7+ Hours Sleep", targetValue: "7", unit: "hrs" },
        ],
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "taylor@fitpulse.io" },
    update: {},
    create: {
      email: "taylor@fitpulse.io",
      name: "Taylor Brooks",
      passwordHash,
      role: "CLIENT",
      trainerId: trainer.id,
      clientProfile: {
        create: {
          onboardingCompleted: false,
        },
      },
    },
  });

  const existingContentCount = await prisma.contentItem.count();
  if (existingContentCount === 0) {
    await prisma.contentItem.createMany({
      data: [
        {
          authorId: admin.id,
          title: "High-Protein Meal Prep Blueprint",
          category: "NUTRITION",
          body: "Batch-cook 2 lean proteins, 2 complex carbs, and 3 fibrous veggies every Sunday to stay 90% adherent all week.",
        },
        {
          authorId: trainer.id,
          title: "How to Take Accurate Progress Photos",
          category: "MINDSET",
          body: "Use consistent morning lighting, same distance from the camera, and relaxed posture every 2 weeks.",
        },
      ],
    });
  }

  console.log("Seeded demo accounts:", {
    admin: admin.email,
    trainer: trainer.email,
    clientOnboarded: alex.email,
    clientNew: "taylor@fitpulse.io",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
