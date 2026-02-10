import { openai } from "../openai";
import { FEEDBACK_ANALYSIS_PROMPT } from "./prompts";
import {
  AiFeedbackAnalysisSchema,
  type AiFeedbackAnalysis,
} from "./schemas";
import { prisma } from "../prisma";
import type { WeeklyFeedback, UserProfile } from "@/generated/prisma/client";

export async function analyzeFeedback(
  feedback: WeeklyFeedback & {
    painReports: {
      bodyArea: string;
      painLevel: number;
      description: string | null;
      duringExercise: string | null;
    }[];
  },
  userProfile: UserProfile
): Promise<AiFeedbackAnalysis> {
  const feedbackSummary = `=== FEEDBACK DATA ===
Overall Difficulty: ${feedback.overallDifficulty ?? "N/A"}/10
Energy Level: ${feedback.energyLevel ?? "N/A"}/5
Sleep Quality: ${feedback.sleepQuality ?? "N/A"}/5
Stress Level: ${feedback.stressLevel ?? "N/A"}/5
Muscle Soreness: ${feedback.muscleSoreness ?? "N/A"}/5
Enjoyment: ${feedback.enjoymentRating ?? "N/A"}/5
Completed Workouts: ${feedback.completedWorkouts ?? "N/A"}/${feedback.totalWorkouts ?? "N/A"}
Wants More Volume: ${feedback.wantMoreVolume ?? "N/A"}
Wants Less Volume: ${feedback.wantLessVolume ?? "N/A"}
Wants Harder: ${feedback.wantHarder ?? "N/A"}
Wants Easier: ${feedback.wantEasier ?? "N/A"}
Notes: ${feedback.generalNotes ?? "None"}

${
  feedback.painReports.length > 0
    ? `=== PAIN REPORTS ===\n${feedback.painReports
        .map(
          (p) =>
            `- ${p.bodyArea}: ${p.painLevel}/10${p.description ? ` - ${p.description}` : ""}${p.duringExercise ? ` (during ${p.duringExercise})` : ""}`
        )
        .join("\n")}`
    : "No pain reports"
}

=== CLIENT PROFILE ===
Experience Level: ${userProfile.experienceLevel}
Goals: ${userProfile.goals.join(", ")}
Training Days Per Week: ${userProfile.trainingDaysPerWeek}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.5,
    max_tokens: 1000,
    messages: [
      { role: "system", content: FEEDBACK_ANALYSIS_PROMPT },
      { role: "user", content: feedbackSummary },
    ],
    response_format: { type: "json_object" },
  });

  const rawContent = completion.choices[0].message.content;

  if (!rawContent) {
    throw new Error("AI returned empty feedback analysis");
  }

  const parsed = AiFeedbackAnalysisSchema.safeParse(JSON.parse(rawContent));

  if (!parsed.success) {
    throw new Error(
      `AI returned invalid feedback analysis: ${parsed.error.message}`
    );
  }

  // Save analysis to the feedback record
  await prisma.weeklyFeedback.update({
    where: { id: feedback.id },
    data: { aiAnalysis: JSON.stringify(parsed.data) },
  });

  return parsed.data;
}
