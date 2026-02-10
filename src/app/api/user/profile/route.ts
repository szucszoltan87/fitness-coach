import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { onboardingSchema } from "@/lib/validators";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      include: { healthConditions: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = onboardingSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { healthConditions, ...profileData } = parsed.data;

    const existingProfile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!existingProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const profile = await tx.userProfile.update({
        where: { userId: session.user.id },
        data: profileData,
      });

      if (healthConditions !== undefined) {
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
      }

      return tx.userProfile.findUnique({
        where: { id: profile.id },
        include: { healthConditions: true },
      });
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
