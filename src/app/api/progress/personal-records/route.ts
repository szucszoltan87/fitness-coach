import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all exercise logs with sets for the user
    const exerciseLogs = await prisma.exerciseLog.findMany({
      where: {
        workoutSession: {
          userId: session.user.id,
          status: "COMPLETED",
        },
        skipped: false,
      },
      include: {
        sets: true,
        workoutSession: {
          select: { completedAt: true },
        },
      },
    });

    // Calculate PRs: best weight, best volume (weight * reps), best reps
    const prMap = new Map<
      string,
      {
        exerciseName: string;
        bestWeight: { weightKg: number; reps: number; date: Date | null } | null;
        bestVolume: { weightKg: number; reps: number; volume: number; date: Date | null } | null;
        bestReps: { reps: number; weightKg: number | null; date: Date | null } | null;
      }
    >();

    for (const log of exerciseLogs) {
      const date = log.workoutSession.completedAt;

      if (!prMap.has(log.exerciseName)) {
        prMap.set(log.exerciseName, {
          exerciseName: log.exerciseName,
          bestWeight: null,
          bestVolume: null,
          bestReps: null,
        });
      }

      const pr = prMap.get(log.exerciseName)!;

      for (const set of log.sets) {
        if (set.isWarmup) continue;

        // Best weight
        if (set.weightKg && (!pr.bestWeight || set.weightKg > pr.bestWeight.weightKg)) {
          pr.bestWeight = {
            weightKg: set.weightKg,
            reps: set.reps ?? 1,
            date,
          };
        }

        // Best volume (single set)
        if (set.weightKg && set.reps) {
          const volume = set.weightKg * set.reps;
          if (!pr.bestVolume || volume > pr.bestVolume.volume) {
            pr.bestVolume = {
              weightKg: set.weightKg,
              reps: set.reps,
              volume,
              date,
            };
          }
        }

        // Best reps (at any weight)
        if (set.reps && (!pr.bestReps || set.reps > pr.bestReps.reps)) {
          pr.bestReps = {
            reps: set.reps,
            weightKg: set.weightKg,
            date,
          };
        }
      }
    }

    const personalRecords = Array.from(prMap.values()).sort((a, b) =>
      a.exerciseName.localeCompare(b.exerciseName)
    );

    return NextResponse.json(personalRecords);
  } catch (error) {
    console.error("Get personal records error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
