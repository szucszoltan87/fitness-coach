import { openai } from "../openai";
import { SYSTEM_PROMPT } from "./prompts";
import { AiTrainingPlanSchema, type AiTrainingPlan } from "./schemas";
import type {
  UserProfile,
  HealthCondition,
  TrainingPlan,
  WeeklyFeedback,
} from "@/generated/prisma/client";

export interface PlanGenerationContext {
  profile: UserProfile & { healthConditions: HealthCondition[] };
  recentPlans: (TrainingPlan & { feedback: WeeklyFeedback | null })[];
  latestFeedback: WeeklyFeedback | null;
  personalRecords: { exerciseName: string; weightKg: number; reps: number }[];
  weekNumber: number;
}

export function buildUserPrompt(ctx: PlanGenerationContext): string {
  const { profile, recentPlans, latestFeedback, personalRecords, weekNumber } =
    ctx;

  const sections: string[] = [];

  sections.push(`=== CLIENT PROFILE ===
Week Number: ${weekNumber}
Experience Level: ${profile.experienceLevel}
Goals: ${profile.goals.join(", ")}
Training Days Per Week: ${profile.trainingDaysPerWeek}
Session Duration: ${profile.sessionDurationMin} minutes
Preferred Days: ${profile.preferredDays.join(", ")}
Available Equipment: ${profile.equipment.join(", ")}`);

  if (profile.weightKg || profile.heightCm || profile.age || profile.gender) {
    sections.push(`=== BODY STATS ===
${profile.weightKg ? `Weight: ${profile.weightKg} kg` : ""}
${profile.heightCm ? `Height: ${profile.heightCm} cm` : ""}
${profile.age ? `Age: ${profile.age}` : ""}
${profile.gender ? `Gender: ${profile.gender}` : ""}
${profile.bodyFatPct ? `Body Fat: ${profile.bodyFatPct}%` : ""}`);
  }

  if (profile.healthConditions.length > 0) {
    const conditions = profile.healthConditions
      .filter((c) => c.isActive)
      .map(
        (c) =>
          `- ${c.type}: ${c.description ?? "N/A"} (Severity: ${c.severity}${c.bodyArea ? `, Area: ${c.bodyArea}` : ""})`
      )
      .join("\n");
    sections.push(`=== HEALTH CONDITIONS (MUST RESPECT) ===\n${conditions}`);
  }

  if (recentPlans.length > 0) {
    const planSummaries = recentPlans
      .map((p) => {
        const feedbackInfo = p.feedback
          ? ` | Difficulty: ${p.feedback.overallDifficulty}/10, Energy: ${p.feedback.energyLevel}/5, Enjoyment: ${p.feedback.enjoymentRating}/5`
          : " | No feedback";
        return `- Week ${p.weekNumber}: ${p.periodization ?? "Standard"} (${p.status})${feedbackInfo}`;
      })
      .join("\n");
    sections.push(
      `=== RECENT TRAINING HISTORY (last 4 weeks) ===\n${planSummaries}`
    );
  }

  if (latestFeedback) {
    const fb = latestFeedback;
    sections.push(`=== LATEST FEEDBACK ===
Overall Difficulty: ${fb.overallDifficulty ?? "N/A"}/10
Energy Level: ${fb.energyLevel ?? "N/A"}/5
Sleep Quality: ${fb.sleepQuality ?? "N/A"}/5
Stress Level: ${fb.stressLevel ?? "N/A"}/5
Muscle Soreness: ${fb.muscleSoreness ?? "N/A"}/5
Enjoyment: ${fb.enjoymentRating ?? "N/A"}/5
Completed Workouts: ${fb.completedWorkouts ?? "N/A"}/${fb.totalWorkouts ?? "N/A"}
Wants More Volume: ${fb.wantMoreVolume ?? "N/A"}
Wants Less Volume: ${fb.wantLessVolume ?? "N/A"}
Wants Harder: ${fb.wantHarder ?? "N/A"}
Wants Easier: ${fb.wantEasier ?? "N/A"}
Notes: ${fb.generalNotes ?? "None"}
${fb.aiAnalysis ? `AI Analysis: ${fb.aiAnalysis}` : ""}`);
  }

  if (personalRecords.length > 0) {
    const prs = personalRecords
      .map((pr) => `- ${pr.exerciseName}: ${pr.weightKg}kg x ${pr.reps}`)
      .join("\n");
    sections.push(`=== PERSONAL RECORDS ===\n${prs}`);
  }

  sections.push(
    `=== INSTRUCTIONS ===
Generate a complete training plan for Week ${weekNumber}.
The plan must have exactly ${profile.trainingDaysPerWeek} training days on the preferred days.
Each session must fit within ${profile.sessionDurationMin} minutes including warmup and cooldown.
Apply progressive overload based on the training history and feedback.
Set weekNumber to ${weekNumber}.`
  );

  return sections.join("\n\n");
}

export async function generateTrainingPlan(
  context: PlanGenerationContext
): Promise<{ plan: AiTrainingPlan; prompt: string; rawResponse: string }> {
  const userPrompt = buildUserPrompt(context);

  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.7,
    max_tokens: 4000,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
  });

  const rawContent = completion.choices[0].message.content;

  if (!rawContent) {
    throw new Error("AI returned empty response");
  }

  const parsed = AiTrainingPlanSchema.safeParse(JSON.parse(rawContent));

  if (!parsed.success) {
    throw new Error(
      `AI returned invalid plan structure: ${parsed.error.message}`
    );
  }

  return {
    plan: parsed.data,
    prompt: userPrompt,
    rawResponse: rawContent,
  };
}
