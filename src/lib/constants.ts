export const APP_NAME = "FitCoach";
export const APP_DESCRIPTION = "Your AI-powered personal fitness coach";

export const GOAL_LABELS: Record<string, { label: string; description: string; icon: string }> = {
  HYPERTROPHY: {
    label: "Hypertrophy",
    description: "Build muscle size and volume",
    icon: "💪",
  },
  STRENGTH: {
    label: "Strength",
    description: "Get stronger and lift heavier",
    icon: "🏋️",
  },
  CONDITIONING: {
    label: "Conditioning",
    description: "Improve cardiovascular fitness",
    icon: "❤️‍🔥",
  },
  ENDURANCE: {
    label: "Endurance",
    description: "Build stamina for long workouts",
    icon: "🏃",
  },
  WEIGHT_LOSS: {
    label: "Weight Loss",
    description: "Burn fat and get lean",
    icon: "🔥",
  },
  GENERAL_FITNESS: {
    label: "General Fitness",
    description: "All-around health and wellness",
    icon: "⭐",
  },
};

export const EQUIPMENT_LABELS: Record<string, { label: string; category: string }> = {
  BARBELL: { label: "Barbell", category: "Free Weights" },
  DUMBBELLS: { label: "Dumbbells", category: "Free Weights" },
  KETTLEBELLS: { label: "Kettlebells", category: "Free Weights" },
  CABLE_MACHINE: { label: "Cable Machine", category: "Machines" },
  SMITH_MACHINE: { label: "Smith Machine", category: "Machines" },
  LEG_PRESS: { label: "Leg Press", category: "Machines" },
  LAT_PULLDOWN: { label: "Lat Pulldown", category: "Machines" },
  CHEST_PRESS_MACHINE: { label: "Chest Press Machine", category: "Machines" },
  PULL_UP_BAR: { label: "Pull-up Bar", category: "Racks & Bars" },
  DIP_STATION: { label: "Dip Station", category: "Racks & Bars" },
  HALF_RACK: { label: "Half Rack", category: "Racks & Bars" },
  FULL_RACK: { label: "Full Rack", category: "Racks & Bars" },
  BENCH_FLAT: { label: "Flat Bench", category: "Racks & Bars" },
  BENCH_INCLINE: { label: "Incline Bench", category: "Racks & Bars" },
  RESISTANCE_BANDS: { label: "Resistance Bands", category: "Accessories" },
  TRX_SUSPENSION: { label: "TRX / Suspension", category: "Accessories" },
  ROWING_MACHINE: { label: "Rowing Machine", category: "Cardio" },
  TREADMILL: { label: "Treadmill", category: "Cardio" },
  STATIONARY_BIKE: { label: "Stationary Bike", category: "Cardio" },
  ASSAULT_BIKE: { label: "Assault / Air Bike", category: "Cardio" },
  SKI_ERG: { label: "Ski Erg", category: "Cardio" },
  BATTLE_ROPES: { label: "Battle Ropes", category: "Accessories" },
  PLYO_BOX: { label: "Plyo Box", category: "Accessories" },
  MEDICINE_BALL: { label: "Medicine Ball", category: "Accessories" },
  SLAM_BALL: { label: "Slam Ball", category: "Accessories" },
  BODYWEIGHT_ONLY: { label: "Bodyweight Only", category: "None" },
};

export const EXPERIENCE_LABELS: Record<string, { label: string; description: string }> = {
  BEGINNER: {
    label: "Beginner",
    description: "New to training or less than 6 months experience",
  },
  INTERMEDIATE: {
    label: "Intermediate",
    description: "6 months to 2 years of consistent training",
  },
  ADVANCED: {
    label: "Advanced",
    description: "2+ years of serious training experience",
  },
};

export const DAY_LABELS: Record<string, string> = {
  MONDAY: "Mon",
  TUESDAY: "Tue",
  WEDNESDAY: "Wed",
  THURSDAY: "Thu",
  FRIDAY: "Fri",
  SATURDAY: "Sat",
  SUNDAY: "Sun",
};

export const TRAINING_STYLE_LABELS: Record<string, string> = {
  TRADITIONAL_STRENGTH: "Traditional Strength",
  HYPERTROPHY: "Hypertrophy",
  HIIT: "HIIT",
  CROSSFIT_STYLE: "CrossFit Style",
  HYROX_STYLE: "Hyrox Style",
  CIRCUIT: "Circuit Training",
  SUPERSET: "Supersets",
  EMOM: "EMOM",
  AMRAP: "AMRAP",
  TABATA: "Tabata",
  ENDURANCE: "Endurance",
  FUNCTIONAL: "Functional",
  POWERLIFTING: "Powerlifting",
};

export const SESSION_DURATIONS = [30, 45, 60, 75, 90, 120];

export const RPE_LABELS: Record<number, string> = {
  1: "Very Light",
  2: "Light",
  3: "Light-Moderate",
  4: "Moderate",
  5: "Moderate",
  6: "Moderate-Hard",
  7: "Hard",
  8: "Very Hard",
  9: "Near Max",
  10: "Maximum",
};
