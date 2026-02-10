import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { feedbackSchema } from "@/lib/validators";
import { analyzeFeedback } from "@/lib/ai/feedback-analyzer";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const feedbacks = await prisma.weeklyFeedback.findMany({
      where: { userId: session.user.id },
      orderBy: { submittedAt: "desc" },
      include: {
        painReports: true,
        trainingPlan: {
          select: {
            id: true,
            weekNumber: true,
            periodization: true,
          },
        },
      },
    });

    return NextResponse.json(feedbacks);
  } catch (error) {
    console.error("Get feedback error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = feedbackSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { painReports, ...feedbackData } = parsed.data;

    // Verify plan belongs to user
    const plan = await prisma.trainingPlan.findFirst({
      where: {
        id: feedbackData.trainingPlanId,
        userId: session.user.id,
      },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "Training plan not found" },
        { status: 404 }
      );
    }

    // Check if feedback already exists for this plan
    const existingFeedback = await prisma.weeklyFeedback.findUnique({
      where: { trainingPlanId: feedbackData.trainingPlanId },
    });

    if (existingFeedback) {
      return NextResponse.json(
        { error: "Feedback already submitted for this plan" },
        { status: 409 }
      );
    }

    const feedback = await prisma.weeklyFeedback.create({
      data: {
        userId: session.user.id,
        ...feedbackData,
        painReports: {
          create: painReports.map((pr) => ({
            bodyArea: pr.bodyArea,
            painLevel: pr.painLevel,
            description: pr.description,
            duringExercise: pr.duringExercise,
          })),
        },
      },
      include: {
        painReports: true,
      },
    });

    // Trigger AI analysis in the background
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (userProfile) {
      analyzeFeedback(feedback, userProfile).catch((err) =>
        console.error("Feedback analysis failed:", err)
      );
    }

    return NextResponse.json(feedback, { status: 201 });
  } catch (error) {
    console.error("Create feedback error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
