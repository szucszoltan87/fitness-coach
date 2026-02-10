import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import type { Mood } from "@/generated/prisma/client";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;

    const workoutSession = await prisma.workoutSession.findFirst({
      where: {
        id: sessionId,
        userId: session.user.id,
      },
      include: {
        trainingDay: {
          include: {
            exercises: {
              orderBy: { sortOrder: "asc" },
            },
          },
        },
        exerciseLogs: {
          include: {
            sets: {
              orderBy: { setNumber: "asc" },
            },
          },
        },
      },
    });

    if (!workoutSession) {
      return NextResponse.json(
        { error: "Workout session not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(workoutSession);
  } catch (error) {
    console.error("Get workout session error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

const completeWorkoutSchema = z.object({
  overallRpe: z.number().int().min(1).max(10).optional(),
  durationMin: z.number().int().min(1).optional(),
  notes: z.string().optional(),
  mood: z.enum(["GREAT", "GOOD", "OKAY", "TIRED", "TERRIBLE"]).optional(),
});

export async function PATCH(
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
    const parsed = completeWorkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existingSession = await prisma.workoutSession.findFirst({
      where: { id: sessionId, userId: session.user.id },
    });

    if (!existingSession) {
      return NextResponse.json(
        { error: "Workout session not found" },
        { status: 404 }
      );
    }

    const workoutSession = await prisma.workoutSession.update({
      where: { id: sessionId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        overallRpe: parsed.data.overallRpe,
        durationMin: parsed.data.durationMin,
        notes: parsed.data.notes,
        mood: parsed.data.mood as Mood | undefined,
      },
    });

    return NextResponse.json(workoutSession);
  } catch (error) {
    console.error("Complete workout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
