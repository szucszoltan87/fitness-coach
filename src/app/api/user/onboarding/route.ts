import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { onboardingSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      goals,
      weightKg,
      heightCm,
      age,
      gender,
      bodyFatPct,
      healthConditions,
      equipment,
      trainingDaysPerWeek,
      sessionDurationMin,
      preferredDays,
      experienceLevel,
    } = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      // Upsert user profile
      const profile = await tx.userProfile.upsert({
        where: { userId: session.user.id },
        create: {
          userId: session.user.id,
          goals,
          weightKg,
          heightCm,
          age,
          gender,
          bodyFatPct,
          equipment,
          trainingDaysPerWeek,
          sessionDurationMin,
          preferredDays,
          experienceLevel,
        },
        update: {
          goals,
          weightKg,
          heightCm,
          age,
          gender,
          bodyFatPct,
          equipment,
          trainingDaysPerWeek,
          sessionDurationMin,
          preferredDays,
          experienceLevel,
        },
      });

      // Delete old health conditions and create new ones
      await tx.healthCondition.deleteMany({
        where: { profileId: profile.id },
      });

      if (healthConditions.length > 0) {
        await tx.healthCondition.createMany({
          data: healthConditions.map((hc) => ({
            profileId: profile.id,
            type: hc.type,
            description: hc.description,
            severity: hc.severity,
            bodyArea: hc.bodyArea,
            isActive: hc.isActive,
          })),
        });
      }

      // Mark onboarding as complete
      await tx.user.update({
        where: { id: session.user.id },
        data: { onboardingComplete: true },
      });

      return tx.userProfile.findUnique({
        where: { id: profile.id },
        include: { healthConditions: true },
      });
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
