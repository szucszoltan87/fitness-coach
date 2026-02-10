import type {
  TrainingPlan,
  TrainingDay,
  PlannedExercise,
} from "@/generated/prisma/client";

type PlanWithDays = TrainingPlan & {
  trainingDays: (TrainingDay & { exercises: PlannedExercise[] })[];
};

interface NotionBlock {
  object: "block";
  type: string;
  [key: string]: unknown;
}

function richText(content: string) {
  return [{ type: "text", text: { content } }];
}

function heading2(text: string): NotionBlock {
  return {
    object: "block",
    type: "heading_2",
    heading_2: { rich_text: richText(text) },
  };
}

function heading3(text: string): NotionBlock {
  return {
    object: "block",
    type: "heading_3",
    heading_3: { rich_text: richText(text) },
  };
}

function paragraph(text: string): NotionBlock {
  return {
    object: "block",
    type: "paragraph",
    paragraph: { rich_text: richText(text) },
  };
}

function bulletItem(text: string): NotionBlock {
  return {
    object: "block",
    type: "bulleted_list_item",
    bulleted_list_item: { rich_text: richText(text) },
  };
}

function divider(): NotionBlock {
  return {
    object: "block",
    type: "divider",
    divider: {},
  };
}

function buildExerciseText(ex: PlannedExercise): string {
  const parts: string[] = [ex.exerciseName];

  const setsReps = `${ex.sets} x ${ex.reps ?? `${ex.repsMin}-${ex.repsMax}`}`;
  parts.push(setsReps);

  if (ex.weightKg) parts.push(`@ ${ex.weightKg}kg`);
  if (ex.weightNote) parts.push(`(${ex.weightNote})`);
  if (ex.restSeconds) parts.push(`| Rest: ${ex.restSeconds}s`);
  if (ex.tempo) parts.push(`| Tempo: ${ex.tempo}`);
  if (ex.rpe) parts.push(`| RPE ${ex.rpe}`);

  return parts.join(" ");
}

export function buildTrainingPlanBlocks(plan: PlanWithDays): {
  title: string;
  blocks: NotionBlock[];
} {
  const title = `Week ${plan.weekNumber} Training Plan`;
  const blocks: NotionBlock[] = [];

  blocks.push(
    paragraph(
      `${plan.periodization ?? "Standard"} | ${plan.startDate.toLocaleDateString()} - ${plan.endDate.toLocaleDateString()}`
    )
  );

  if (plan.generationNotes) {
    blocks.push(paragraph(plan.generationNotes));
  }

  blocks.push(divider());

  for (const day of plan.trainingDays) {
    blocks.push(heading2(`${day.dayOfWeek} - ${day.name}`));

    if (day.focus) {
      blocks.push(paragraph(`Focus: ${day.focus}`));
    }
    if (day.trainingStyle) {
      blocks.push(paragraph(`Style: ${day.trainingStyle}`));
    }
    if (day.estimatedDurationMin) {
      blocks.push(paragraph(`Duration: ~${day.estimatedDurationMin} min`));
    }

    if (day.warmup) {
      blocks.push(heading3("Warmup"));
      blocks.push(paragraph(day.warmup));
    }

    blocks.push(heading3("Exercises"));

    for (const ex of day.exercises) {
      const text = buildExerciseText(ex);
      const prefix = ex.supersetGroup ? `[${ex.supersetGroup}] ` : "";
      const suffix = ex.isOptional ? " (Optional)" : "";
      blocks.push(bulletItem(`${prefix}${text}${suffix}`));

      if (ex.notes) {
        blocks.push(paragraph(`  Notes: ${ex.notes}`));
      }
    }

    if (day.cooldown) {
      blocks.push(heading3("Cooldown"));
      blocks.push(paragraph(day.cooldown));
    }

    if (day.notes) {
      blocks.push(paragraph(`Notes: ${day.notes}`));
    }

    blocks.push(divider());
  }

  return { title, blocks };
}
