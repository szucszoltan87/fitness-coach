import { prisma } from "./prisma";

export interface AchievementDef {
  key: string;
  name: string;
  description: string;
  category: "workout" | "streak" | "strength" | "milestone" | "social";
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // Workout milestones
  {
    key: "first_workout",
    name: "First Steps",
    description: "Complete your first workout",
    category: "workout",
  },
  {
    key: "workouts_10",
    name: "Getting Started",
    description: "Complete 10 workouts",
    category: "workout",
  },
  {
    key: "workouts_25",
    name: "Consistent",
    description: "Complete 25 workouts",
    category: "workout",
  },
  {
    key: "workouts_50",
    name: "Dedicated",
    description: "Complete 50 workouts",
    category: "workout",
  },
  {
    key: "workouts_100",
    name: "Centurion",
    description: "Complete 100 workouts",
    category: "workout",
  },
  // Streak
  {
    key: "week_perfect",
    name: "Perfect Week",
    description: "Complete all planned workouts in a week",
    category: "streak",
  },
  {
    key: "weeks_4_streak",
    name: "Month Strong",
    description: "Complete 4 consecutive weeks of training",
    category: "streak",
  },
  {
    key: "weeks_12_streak",
    name: "Quarter Beast",
    description: "Complete 12 consecutive weeks of training",
    category: "streak",
  },
  // Strength
  {
    key: "bodyweight_bench",
    name: "Bodyweight Bench",
    description: "Bench press your bodyweight",
    category: "strength",
  },
  {
    key: "double_bodyweight_deadlift",
    name: "Double Bodyweight Deadlift",
    description: "Deadlift double your bodyweight",
    category: "strength",
  },
  {
    key: "first_pr",
    name: "Record Breaker",
    description: "Set your first personal record",
    category: "strength",
  },
  // Milestones
  {
    key: "plan_generated",
    name: "AI Coached",
    description: "Generate your first AI training plan",
    category: "milestone",
  },
  {
    key: "first_feedback",
    name: "Feedback Loop",
    description: "Submit your first weekly feedback",
    category: "milestone",
  },
  {
    key: "first_body_log",
    name: "Tracking Progress",
    description: "Log your first body measurement",
    category: "milestone",
  },
  {
    key: "onboarding_complete",
    name: "Profile Complete",
    description: "Complete your profile setup",
    category: "milestone",
  },
  // Social/Integration
  {
    key: "notion_connected",
    name: "Notion Ninja",
    description: "Connect your Notion workspace",
    category: "social",
  },
  {
    key: "notion_synced",
    name: "Synced Up",
    description: "Sync a training plan to Notion",
    category: "social",
  },
];

export type AchievementEvent =
  | "workout_completed"
  | "plan_generated"
  | "feedback_submitted"
  | "body_logged"
  | "onboarding_done"
  | "notion_connected"
  | "notion_synced"
  | "pr_set";

export async function checkAchievements(
  userId: string,
  event: AchievementEvent
): Promise<string[]> {
  const unlocked: string[] = [];

  // Get existing achievements
  const existing = await prisma.userAchievement.findMany({
    where: { userId },
    select: { achievementKey: true },
  });
  const has = new Set(existing.map((a) => a.achievementKey));

  async function grant(key: string, metadata?: Record<string, unknown>) {
    if (has.has(key)) return;
    await prisma.userAchievement.create({
      data: {
        userId,
        achievementKey: key,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
      },
    });
    unlocked.push(key);
    has.add(key);
  }

  if (event === "workout_completed") {
    const count = await prisma.workoutSession.count({
      where: { userId, status: "COMPLETED" },
    });

    if (count >= 1) await grant("first_workout");
    if (count >= 10) await grant("workouts_10");
    if (count >= 25) await grant("workouts_25");
    if (count >= 50) await grant("workouts_50");
    if (count >= 100) await grant("workouts_100");

    // Check for perfect week
    const latestPlan = await prisma.trainingPlan.findFirst({
      where: { userId, status: "ACTIVE" },
      include: {
        trainingDays: {
          include: {
            workoutSessions: {
              where: { userId, status: "COMPLETED" },
            },
          },
        },
      },
    });

    if (latestPlan) {
      const allDaysCompleted = latestPlan.trainingDays.every(
        (day) => day.workoutSessions.length > 0
      );
      if (allDaysCompleted) {
        await grant("week_perfect", { weekNumber: latestPlan.weekNumber });
      }
    }

    // Check consecutive weeks
    const completedPlans = await prisma.trainingPlan.findMany({
      where: { userId, status: "COMPLETED" },
      orderBy: { weekNumber: "desc" },
      select: { weekNumber: true },
    });

    let streak = 0;
    for (let i = 0; i < completedPlans.length; i++) {
      if (
        i === 0 ||
        completedPlans[i].weekNumber === completedPlans[i - 1].weekNumber - 1
      ) {
        streak++;
      } else {
        break;
      }
    }

    if (streak >= 4) await grant("weeks_4_streak");
    if (streak >= 12) await grant("weeks_12_streak");

    // Check bodyweight lifts
    const profile = await prisma.userProfile.findUnique({
      where: { userId },
      select: { weightKg: true },
    });

    if (profile?.weightKg) {
      const benchLogs = await prisma.setLog.findMany({
        where: {
          exerciseLog: {
            workoutSession: { userId, status: "COMPLETED" },
            exerciseName: { contains: "Bench Press", mode: "insensitive" },
          },
          isWarmup: false,
        },
        orderBy: { weightKg: "desc" },
        take: 1,
      });

      if (
        benchLogs.length > 0 &&
        benchLogs[0].weightKg &&
        benchLogs[0].weightKg >= profile.weightKg
      ) {
        await grant("bodyweight_bench");
      }

      const deadliftLogs = await prisma.setLog.findMany({
        where: {
          exerciseLog: {
            workoutSession: { userId, status: "COMPLETED" },
            exerciseName: { contains: "Deadlift", mode: "insensitive" },
          },
          isWarmup: false,
        },
        orderBy: { weightKg: "desc" },
        take: 1,
      });

      if (
        deadliftLogs.length > 0 &&
        deadliftLogs[0].weightKg &&
        deadliftLogs[0].weightKg >= profile.weightKg * 2
      ) {
        await grant("double_bodyweight_deadlift");
      }
    }
  }

  if (event === "plan_generated") {
    await grant("plan_generated");
  }

  if (event === "feedback_submitted") {
    await grant("first_feedback");
  }

  if (event === "body_logged") {
    await grant("first_body_log");
  }

  if (event === "onboarding_done") {
    await grant("onboarding_complete");
  }

  if (event === "notion_connected") {
    await grant("notion_connected");
  }

  if (event === "notion_synced") {
    await grant("notion_synced");
  }

  if (event === "pr_set") {
    await grant("first_pr");
  }

  return unlocked;
}
