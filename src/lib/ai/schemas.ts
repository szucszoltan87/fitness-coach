import { z } from "zod";

export const AiExerciseSchema = z.object({
  exerciseName: z.string().describe("Standard exercise name"),
  category: z.enum([
    "COMPOUND",
    "ISOLATION",
    "CARDIO",
    "PLYOMETRIC",
    "MOBILITY",
    "CORE",
    "OLYMPIC_LIFT",
    "FUNCTIONAL",
  ]),
  muscleGroups: z
    .array(z.string())
    .describe("Primary and secondary muscle groups"),
  equipmentUsed: z.array(z.string()).describe("Equipment required"),
  sets: z.number().int().min(1).max(10),
  repsMin: z.number().int().nullable().describe("Min reps or null for timed"),
  repsMax: z.number().int().nullable().describe("Max reps or null for timed"),
  repsDisplay: z
    .string()
    .describe("Display string like '8-12' or '30 sec' or 'AMRAP'"),
  weightKg: z.number().nullable().describe("Suggested weight in kg or null"),
  weightNote: z
    .string()
    .nullable()
    .describe("e.g., 'RPE 7', '70% 1RM', 'moderate'"),
  restSeconds: z.number().int().describe("Rest between sets in seconds"),
  tempo: z.string().nullable().describe("Tempo notation e.g., '3-1-1-0'"),
  targetRpe: z.number().int().min(1).max(10).nullable(),
  supersetGroup: z
    .string()
    .nullable()
    .describe("Group ID for supersets, null if standalone"),
  notes: z.string().nullable().describe("Form cues, modifications"),
  isOptional: z.boolean(),
  sortOrder: z.number().int(),
});

export const AiTrainingDaySchema = z.object({
  dayOfWeek: z.enum([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
  ]),
  dayNumber: z.number().int().min(1).max(7),
  name: z.string().describe("Workout name, e.g., 'Upper Body Push'"),
  focus: z.string().describe("Muscle focus summary"),
  trainingStyle: z.enum([
    "TRADITIONAL_STRENGTH",
    "HYPERTROPHY",
    "HIIT",
    "CROSSFIT_STYLE",
    "HYROX_STYLE",
    "CIRCUIT",
    "SUPERSET",
    "EMOM",
    "AMRAP",
    "TABATA",
    "ENDURANCE",
    "FUNCTIONAL",
    "POWERLIFTING",
  ]),
  warmup: z.string().describe("Warmup instructions, 5-10 minutes"),
  cooldown: z.string().describe("Cooldown instructions, 5 minutes"),
  notes: z.string().nullable().describe("General session notes"),
  estimatedDurationMin: z.number().int(),
  exercises: z.array(AiExerciseSchema),
});

export const AiTrainingPlanSchema = z.object({
  weekNumber: z.number().int(),
  periodization: z.enum([
    "DELOAD",
    "VOLUME",
    "INTENSITY",
    "PEAK",
    "RECOVERY",
    "TESTING",
  ]),
  generationNotes: z
    .string()
    .describe("Explain your programming rationale for this week"),
  trainingDays: z.array(AiTrainingDaySchema),
});

export const AiFeedbackAnalysisSchema = z.object({
  volumeAdjustment: z.enum(["increase", "maintain", "decrease"]),
  intensityAdjustment: z.enum(["increase", "maintain", "decrease"]),
  exercisesToAvoid: z.array(z.string()),
  exercisesToModify: z.array(z.string()),
  suggestedPeriodization: z.string(),
  recoveryNotes: z.string(),
  summaryForClient: z.string(),
});

export type AiExercise = z.infer<typeof AiExerciseSchema>;
export type AiTrainingDay = z.infer<typeof AiTrainingDaySchema>;
export type AiTrainingPlan = z.infer<typeof AiTrainingPlanSchema>;
export type AiFeedbackAnalysis = z.infer<typeof AiFeedbackAnalysisSchema>;
