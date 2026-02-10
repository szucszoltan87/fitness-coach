import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createWorkoutSchema = z.object({
  trainingDayId: z.string(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createWorkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Verify the training day belongs to the user's plan
    const trainingDay = await prisma.trainingDay.findFirst({
      where: {
        id: parsed.data.trainingDayId,
        plan: { userId: session.user.id },
      },
    });

    if (!trainingDay) {
      return NextResponse.json(
        { error: "Training day not found" },
        { status: 404 }
      );
    }

    const workoutSession = await prisma.workoutSession.create({
      data: {
        userId: session.user.id,
        trainingDayId: parsed.data.trainingDayId,
      },
      include: {
        trainingDay: {
          include: {
            exercises: {
              orderBy: { sortOrder: "asc" },
            },
          },
        },
      },
    });

    return NextResponse.json(workoutSession, { status: 201 });
  } catch (error) {
    console.error("Create workout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
