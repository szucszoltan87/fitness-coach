import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { ACHIEVEMENTS } from "@/lib/achievements";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId: session.user.id },
      orderBy: { unlockedAt: "desc" },
    });

    const unlockedKeys = new Set(
      userAchievements.map((a) => a.achievementKey)
    );

    const achievements = ACHIEVEMENTS.map((def) => {
      const userAch = userAchievements.find(
        (a) => a.achievementKey === def.key
      );
      return {
        ...def,
        unlocked: unlockedKeys.has(def.key),
        unlockedAt: userAch?.unlockedAt ?? null,
        metadata: userAch?.metadata ?? null,
      };
    });

    return NextResponse.json({
      achievements,
      totalUnlocked: unlockedKeys.size,
      totalAvailable: ACHIEVEMENTS.length,
    });
  } catch (error) {
    console.error("Get achievements error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
