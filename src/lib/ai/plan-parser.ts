import { prisma } from "../prisma";
import type { AiTrainingPlan } from "./schemas";
import type { Equipment, ExerciseCategory } from "@/generated/prisma/client";

function getWeekStartDate(weekNumber: number): Date {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const dayOffset = startOfYear.getDay() === 0 ? 6 : startOfYear.getDay() - 1;
  const firstMonday = new Date(startOfYear);
  firstMonday.setDate(startOfYear.getDate() + (7 - dayOffset) % 7);

  const weekStart = new Date(firstMonday);
  weekStart.setDate(firstMonday.getDate() + (weekNumber - 1) * 7);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
}

export async function savePlanToDatabase(
  userId: string,
  plan: AiTrainingPlan,
  weekNumber: number,
  promptUsed: string,
  rawResponse: string
) {
  const startDate = getWeekStartDate(weekNumber);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);
  endDate.setHours(23, 59, 59, 999);

  // Deactivate any existing active plans for this user
  await prisma.trainingPlan.updateMany({
    where: { userId, status: "ACTIVE" },
    data: { status: "COMPLETED" },
  });

  const createdPlan = await prisma.trainingPlan.create({
    data: {
      userId,
      weekNumber,
      startDate,
      endDate,
      status: "ACTIVE",
      periodization: plan.periodization,
      generationNotes: plan.generationNotes,
      aiPromptUsed: promptUsed,
      aiResponseRaw: rawResponse,
      trainingDays: {
        create: plan.trainingDays.map((day, dayIndex) => ({
          dayOfWeek: day.dayOfWeek,
          dayNumber: day.dayNumber,
          name: day.name,
          focus: day.focus,
          warmup: day.warmup,
          cooldown: day.cooldown,
          notes: day.notes,
          estimatedDurationMin: day.estimatedDurationMin,
          trainingStyle: day.trainingStyle,
          sortOrder: dayIndex,
          exercises: {
            create: day.exercises.map((ex, exIndex) => ({
              exerciseName: ex.exerciseName,
              category: ex.category as ExerciseCategory,
              muscleGroups: ex.muscleGroups,
              equipmentUsed: ex.equipmentUsed as Equipment[],
              sets: ex.sets,
              repsMin: ex.repsMin,
              repsMax: ex.repsMax,
              reps: ex.repsDisplay,
              weightKg: ex.weightKg,
              weightNote: ex.weightNote,
              restSeconds: ex.restSeconds,
              tempo: ex.tempo,
              rpe: ex.targetRpe,
              supersetGroup: ex.supersetGroup,
              notes: ex.notes,
              sortOrder: ex.sortOrder ?? exIndex,
              isOptional: ex.isOptional,
            })),
          },
        })),
      },
    },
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

  return createdPlan;
}
