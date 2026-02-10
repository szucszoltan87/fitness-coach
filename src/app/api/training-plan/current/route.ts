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

    const plan = await prisma.trainingPlan.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
      include: {
        trainingDays: {
          include: {
            exercises: {
              orderBy: { sortOrder: "asc" },
            },
            workoutSessions: {
              where: { userId: session.user.id },
              select: {
                id: true,
                status: true,
                startedAt: true,
                completedAt: true,
              },
            },
          },
          orderBy: { sortOrder: "asc" },
        },
        feedback: true,
      },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "No active training plan" },
        { status: 404 }
      );
    }

    return NextResponse.json(plan);
  } catch (error) {
    console.error("Get current plan error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
