import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  name: z.string().min(1, "Name is required").max(100),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const onboardingSchema = z.object({
  goals: z
    .array(
      z.enum([
        "HYPERTROPHY",
        "STRENGTH",
        "CONDITIONING",
        "ENDURANCE",
        "WEIGHT_LOSS",
        "GENERAL_FITNESS",
      ])
    )
    .min(1, "Select at least one goal"),
  weightKg: z.number().positive().optional(),
  heightCm: z.number().positive().optional(),
  age: z.number().int().min(13).max(100).optional(),
  gender: z
    .enum(["MALE", "FEMALE", "NON_BINARY", "PREFER_NOT_TO_SAY"])
    .optional(),
  bodyFatPct: z.number().min(1).max(60).optional(),
  healthConditions: z
    .array(
      z.object({
        type: z.enum([
          "INJURY",
          "SURGERY",
          "PREGNANCY",
          "CHRONIC_CONDITION",
          "MOBILITY_LIMITATION",
          "ALLERGY_MEDICAL",
          "OTHER",
        ]),
        description: z.string().optional(),
        severity: z.enum(["MILD", "MODERATE", "SEVERE"]).default("MODERATE"),
        bodyArea: z.string().optional(),
        isActive: z.boolean().default(true),
      })
    )
    .default([]),
  equipment: z
    .array(
      z.enum([
        "BARBELL",
        "DUMBBELLS",
        "KETTLEBELLS",
        "CABLE_MACHINE",
        "SMITH_MACHINE",
        "LEG_PRESS",
        "LAT_PULLDOWN",
        "CHEST_PRESS_MACHINE",
        "PULL_UP_BAR",
        "DIP_STATION",
        "HALF_RACK",
        "FULL_RACK",
        "BENCH_FLAT",
        "BENCH_INCLINE",
        "RESISTANCE_BANDS",
        "TRX_SUSPENSION",
        "ROWING_MACHINE",
        "TREADMILL",
        "STATIONARY_BIKE",
        "ASSAULT_BIKE",
        "SKI_ERG",
        "BATTLE_ROPES",
        "PLYO_BOX",
        "MEDICINE_BALL",
        "SLAM_BALL",
        "BODYWEIGHT_ONLY",
      ])
    )
    .min(1, "Select at least one equipment option"),
  trainingDaysPerWeek: z.number().int().min(1).max(7),
  sessionDurationMin: z.number().int().min(30).max(120),
  preferredDays: z
    .array(
      z.enum([
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY",
      ])
    )
    .min(1, "Select at least one day"),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
});

export const feedbackSchema = z.object({
  trainingPlanId: z.string(),
  overallDifficulty: z.number().int().min(1).max(10).optional(),
  energyLevel: z.number().int().min(1).max(5).optional(),
  sleepQuality: z.number().int().min(1).max(5).optional(),
  stressLevel: z.number().int().min(1).max(5).optional(),
  muscleSoreness: z.number().int().min(1).max(5).optional(),
  enjoymentRating: z.number().int().min(1).max(5).optional(),
  completedWorkouts: z.number().int().min(0).optional(),
  totalWorkouts: z.number().int().min(0).optional(),
  painReports: z
    .array(
      z.object({
        bodyArea: z.string(),
        painLevel: z.number().int().min(1).max(10),
        description: z.string().optional(),
        duringExercise: z.string().optional(),
      })
    )
    .default([]),
  generalNotes: z.string().optional(),
  wantMoreVolume: z.boolean().optional(),
  wantLessVolume: z.boolean().optional(),
  wantHarder: z.boolean().optional(),
  wantEasier: z.boolean().optional(),
});

export const setLogSchema = z.object({
  setNumber: z.number().int().min(1),
  weightKg: z.number().min(0).optional(),
  reps: z.number().int().min(0).optional(),
  durationSec: z.number().int().min(0).optional(),
  distanceM: z.number().min(0).optional(),
  rpe: z.number().int().min(1).max(10).optional(),
  isWarmup: z.boolean().default(false),
  isDropSet: z.boolean().default(false),
  isFailure: z.boolean().default(false),
});

export const exerciseLogSchema = z.object({
  plannedExerciseId: z.string().optional(),
  exerciseName: z.string(),
  skipped: z.boolean().default(false),
  skipReason: z.string().optional(),
  notes: z.string().optional(),
  sets: z.array(setLogSchema).default([]),
});

export const bodyLogSchema = z.object({
  weightKg: z.number().positive().optional(),
  bodyFatPct: z.number().min(1).max(60).optional(),
  chestCm: z.number().positive().optional(),
  waistCm: z.number().positive().optional(),
  hipsCm: z.number().positive().optional(),
  leftArmCm: z.number().positive().optional(),
  rightArmCm: z.number().positive().optional(),
  leftThighCm: z.number().positive().optional(),
  rightThighCm: z.number().positive().optional(),
  neckCm: z.number().positive().optional(),
  shouldersCm: z.number().positive().optional(),
  calfCm: z.number().positive().optional(),
  notes: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type FeedbackInput = z.infer<typeof feedbackSchema>;
export type SetLogInput = z.infer<typeof setLogSchema>;
export type ExerciseLogInput = z.infer<typeof exerciseLogSchema>;
export type BodyLogInput = z.infer<typeof bodyLogSchema>;
