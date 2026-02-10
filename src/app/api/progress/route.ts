import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (from) dateFilter.gte = new Date(from);
    if (to) dateFilter.lte = new Date(to);

    const [workoutSessions, bodyLogs, feedbacks] = await Promise.all([
      // Workout history
      prisma.workoutSession.findMany({
        where: {
          userId: session.user.id,
          status: "COMPLETED",
          ...(from || to ? { completedAt: dateFilter } : {}),
        },
        orderBy: { completedAt: "asc" },
        select: {
          id: true,
          startedAt: true,
          completedAt: true,
          durationMin: true,
          overallRpe: true,
          mood: true,
          trainingDay: {
            select: {
              name: true,
              focus: true,
              trainingStyle: true,
            },
          },
          exerciseLogs: {
            select: {
              exerciseName: true,
              sets: {
                select: {
                  weightKg: true,
                  reps: true,
                },
              },
            },
          },
        },
      }),

      // Body measurements over time
      prisma.bodyLog.findMany({
        where: {
          userId: session.user.id,
          ...(from || to ? { logDate: dateFilter } : {}),
        },
        orderBy: { logDate: "asc" },
      }),

      // Feedback / wellness over time
      prisma.weeklyFeedback.findMany({
        where: {
          userId: session.user.id,
          ...(from || to ? { submittedAt: dateFilter } : {}),
        },
        orderBy: { submittedAt: "asc" },
        select: {
          submittedAt: true,
          overallDifficulty: true,
          energyLevel: true,
          sleepQuality: true,
          stressLevel: true,
          muscleSoreness: true,
          enjoymentRating: true,
          completedWorkouts: true,
          totalWorkouts: true,
        },
      }),
    ]);

    // Calculate volume per workout (total sets * reps * weight)
    const workoutVolume = workoutSessions.map((ws) => {
      let totalVolume = 0;
      let totalSets = 0;
      for (const log of ws.exerciseLogs) {
        for (const set of log.sets) {
          totalSets++;
          if (set.weightKg && set.reps) {
            totalVolume += set.weightKg * set.reps;
          }
        }
      }
      return {
        date: ws.completedAt,
        name: ws.trainingDay.name,
        durationMin: ws.durationMin,
        rpe: ws.overallRpe,
        mood: ws.mood,
        totalVolume,
        totalSets,
      };
    });

    return NextResponse.json({
      workoutVolume,
      bodyLogs,
      wellness: feedbacks,
      summary: {
        totalWorkouts: workoutSessions.length,
        totalBodyLogs: bodyLogs.length,
      },
    });
  } catch (error) {
    console.error("Get progress error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
