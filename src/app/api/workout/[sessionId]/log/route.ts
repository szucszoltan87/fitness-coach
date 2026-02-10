import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { exerciseLogSchema } from "@/lib/validators";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;
    const body = await req.json();
    const parsed = exerciseLogSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Verify session belongs to user
    const workoutSession = await prisma.workoutSession.findFirst({
      where: { id: sessionId, userId: session.user.id },
    });

    if (!workoutSession) {
      return NextResponse.json(
        { error: "Workout session not found" },
        { status: 404 }
      );
    }

    const { sets, ...logData } = parsed.data;

    const exerciseLog = await prisma.exerciseLog.create({
      data: {
        workoutSessionId: sessionId,
        ...logData,
        sets: {
          create: sets.map((set) => ({
            setNumber: set.setNumber,
            weightKg: set.weightKg,
            reps: set.reps,
            durationSec: set.durationSec,
            distanceM: set.distanceM,
            rpe: set.rpe,
            isWarmup: set.isWarmup,
            isDropSet: set.isDropSet,
            isFailure: set.isFailure,
          })),
        },
      },
      include: {
        sets: {
          orderBy: { setNumber: "asc" },
        },
      },
    });

    return NextResponse.json(exerciseLog, { status: 201 });
  } catch (error) {
    console.error("Log exercise error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
