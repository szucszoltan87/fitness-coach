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
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "10")));
    const skip = (page - 1) * limit;

    const [plans, total] = await Promise.all([
      prisma.trainingPlan.findMany({
        where: { userId: session.user.id },
        orderBy: { weekNumber: "desc" },
        skip,
        take: limit,
        include: {
          trainingDays: {
            select: {
              id: true,
              dayOfWeek: true,
              name: true,
              focus: true,
              trainingStyle: true,
              estimatedDurationMin: true,
            },
            orderBy: { sortOrder: "asc" },
          },
          feedback: {
            select: {
              id: true,
              overallDifficulty: true,
              enjoymentRating: true,
              submittedAt: true,
            },
          },
        },
      }),
      prisma.trainingPlan.count({
        where: { userId: session.user.id },
      }),
    ]);

    return NextResponse.json({
      plans,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get training plans error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
