import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import {
  generateTrainingPlan,
  type PlanGenerationContext,
} from "@/lib/ai/plan-generator";
import { savePlanToDatabase } from "@/lib/ai/plan-parser";

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      include: { healthConditions: true },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Complete onboarding first" },
        { status: 400 }
      );
    }

    // Get recent plans (last 4 weeks)
    const recentPlans = await prisma.trainingPlan.findMany({
      where: { userId: session.user.id },
      orderBy: { weekNumber: "desc" },
      take: 4,
      include: { feedback: true },
    });

    // Get latest feedback
    const latestFeedback = await prisma.weeklyFeedback.findFirst({
      where: { userId: session.user.id },
      orderBy: { submittedAt: "desc" },
    });

    // Get personal records (best weight for each exercise)
    const exerciseLogs = await prisma.exerciseLog.findMany({
      where: {
        workoutSession: { userId: session.user.id },
        skipped: false,
      },
      include: {
        sets: {
          orderBy: { weightKg: "desc" },
          take: 1,
        },
      },
    });

    const prMap = new Map<string, { exerciseName: string; weightKg: number; reps: number }>();
    for (const log of exerciseLogs) {
      if (log.sets.length > 0 && log.sets[0].weightKg) {
        const existing = prMap.get(log.exerciseName);
        if (!existing || (log.sets[0].weightKg > existing.weightKg)) {
          prMap.set(log.exerciseName, {
            exerciseName: log.exerciseName,
            weightKg: log.sets[0].weightKg,
            reps: log.sets[0].reps ?? 1,
          });
        }
      }
    }
    const personalRecords = Array.from(prMap.values());

    // Calculate week number
    const lastPlan = recentPlans[0];
    const weekNumber = lastPlan ? lastPlan.weekNumber + 1 : 1;

    // Build context and generate plan
    const context: PlanGenerationContext = {
      profile,
      recentPlans,
      latestFeedback,
      personalRecords,
      weekNumber,
    };

    const { plan, prompt, rawResponse } = await generateTrainingPlan(context);

    // Save to database
    const savedPlan = await savePlanToDatabase(
      session.user.id,
      plan,
      weekNumber,
      prompt,
      rawResponse
    );

    return NextResponse.json(savedPlan, { status: 201 });
  } catch (error) {
    console.error("Generate plan error:", error);
    return NextResponse.json(
      { error: "Failed to generate training plan" },
      { status: 500 }
    );
  }
}
