import { prisma } from "../prisma";
import { buildTrainingPlanBlocks } from "./page-builder";
import type {
  TrainingPlan,
  TrainingDay,
  PlannedExercise,
} from "@/generated/prisma/client";

type PlanWithDays = TrainingPlan & {
  trainingDays: (TrainingDay & { exercises: PlannedExercise[] })[];
};

export async function syncPlanToNotion(
  userId: string,
  planId: string
): Promise<{ notionPageId: string }> {
  // Get the Notion connection
  const connection = await prisma.notionConnection.findUnique({
    where: { userId },
  });

  if (!connection) {
    throw new Error("Notion not connected");
  }

  // Get the plan with full data
  const plan = await prisma.trainingPlan.findFirst({
    where: { id: planId, userId },
    include: {
      trainingDays: {
        include: {
          exercises: {
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!plan) {
    throw new Error("Training plan not found");
  }

  const { title, blocks } = buildTrainingPlanBlocks(plan as PlanWithDays);

  // Create or update the Notion page
  const parentPayload = connection.databaseId
    ? { database_id: connection.databaseId }
    : { page_id: connection.templatePageId! };

  let notionPageId = plan.notionPageId;

  if (notionPageId) {
    // Update existing page: clear children and add new blocks
    // First, get existing block children to delete them
    const existingBlocks = await notionFetch(
      connection.accessToken,
      `blocks/${notionPageId}/children`,
      "GET"
    );

    for (const block of existingBlocks.results ?? []) {
      await notionFetch(
        connection.accessToken,
        `blocks/${block.id}`,
        "DELETE"
      );
    }

    // Add new blocks
    await notionFetch(
      connection.accessToken,
      `blocks/${notionPageId}/children`,
      "PATCH",
      { children: blocks }
    );
  } else {
    // Create new page
    const response = await notionFetch(
      connection.accessToken,
      "pages",
      "POST",
      {
        parent: parentPayload,
        properties: {
          title: {
            title: [{ text: { content: title } }],
          },
        },
        children: blocks,
      }
    );

    notionPageId = response.id;
  }

  // Update plan with Notion page ID and sync time
  await prisma.trainingPlan.update({
    where: { id: planId },
    data: {
      notionPageId,
      notionSyncedAt: new Date(),
    },
  });

  return { notionPageId: notionPageId! };
}

async function notionFetch(
  accessToken: string,
  endpoint: string,
  method: string,
  body?: unknown
) {
  const response = await fetch(`https://api.notion.com/v1/${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "Notion-Version": "2022-06-28",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Notion API error (${response.status}): ${error}`);
  }

  if (method === "DELETE") return {};
  return response.json();
}
