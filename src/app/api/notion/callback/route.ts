import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { exchangeCodeForToken } from "@/lib/notion/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");
    const error = searchParams.get("error");
    const state = searchParams.get("state");

    if (error) {
      return NextResponse.redirect(
        new URL(`/settings?notion_error=${error}`, req.url)
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL("/settings?notion_error=no_code", req.url)
      );
    }

    // Validate state
    if (state) {
      try {
        const decoded = JSON.parse(
          Buffer.from(state, "base64url").toString()
        );
        if (decoded.userId !== session.user.id) {
          return NextResponse.redirect(
            new URL("/settings?notion_error=invalid_state", req.url)
          );
        }
      } catch {
        return NextResponse.redirect(
          new URL("/settings?notion_error=invalid_state", req.url)
        );
      }
    }

    const tokenData = await exchangeCodeForToken(code);

    // Upsert the Notion connection
    await prisma.notionConnection.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        accessToken: tokenData.access_token,
        workspaceId: tokenData.workspace_id,
        workspaceName: tokenData.workspace_name,
        workspaceIcon: tokenData.workspace_icon,
        botId: tokenData.bot_id,
      },
      update: {
        accessToken: tokenData.access_token,
        workspaceId: tokenData.workspace_id,
        workspaceName: tokenData.workspace_name,
        workspaceIcon: tokenData.workspace_icon,
        botId: tokenData.bot_id,
      },
    });

    return NextResponse.redirect(
      new URL("/settings?notion_connected=true", req.url)
    );
  } catch (error) {
    console.error("Notion callback error:", error);
    return NextResponse.redirect(
      new URL("/settings?notion_error=exchange_failed", req.url)
    );
  }
}
