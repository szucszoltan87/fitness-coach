import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { bodyLogSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "30")));

    const bodyLogs = await prisma.bodyLog.findMany({
      where: { userId: session.user.id },
      orderBy: { logDate: "desc" },
      take: limit,
    });

    return NextResponse.json(bodyLogs);
  } catch (error) {
    console.error("Get body logs error:", error);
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
    const parsed = bodyLogSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const bodyLog = await prisma.bodyLog.create({
      data: {
        userId: session.user.id,
        ...parsed.data,
      },
    });

    // Also update the user profile weight if provided
    if (parsed.data.weightKg) {
      await prisma.userProfile.updateMany({
        where: { userId: session.user.id },
        data: {
          weightKg: parsed.data.weightKg,
          ...(parsed.data.bodyFatPct ? { bodyFatPct: parsed.data.bodyFatPct } : {}),
        },
      });
    }

    return NextResponse.json(bodyLog, { status: 201 });
  } catch (error) {
    console.error("Create body log error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
