"use client";

import { motion } from "framer-motion";
import { RefreshCw, Send, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DayCard } from "./DayCard";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

type DayStatus = "upcoming" | "today" | "completed" | "missed" | "rest";

interface Exercise {
  id: string;
  exerciseName: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  suggestedWeightKg?: number | null;
  restSeconds?: number | null;
  category?: string | null;
  supersetGroup?: string | null;
  notes?: string | null;
  isOptional?: boolean;
  order: number;
}

interface TrainingDay {
  id: string;
  dayOfWeek: string;
  workoutName: string;
  isRestDay: boolean;
  trainingStyle?: string | null;
  muscleFocus?: string[];
  estimatedDurationMin?: number | null;
  exercises: Exercise[];
}

interface TrainingPlan {
  id: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  periodization?: string | null;
  trainingDays: TrainingDay[];
}

interface WeeklyPlanViewProps {
  plan: TrainingPlan;
  dayStatuses?: Record<string, DayStatus>;
  onStartWorkout?: (dayId: string) => void;
  onGenerateNew?: () => void;
  onSyncNotion?: () => void;
  isSyncing?: boolean;
  className?: string;
}

const PERIODIZATION_COLORS: Record<string, string> = {
  VOLUME: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  INTENSITY: "bg-red-500/10 text-red-600 dark:text-red-400",
  DELOAD: "bg-green-500/10 text-green-600 dark:text-green-400",
  PEAK: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  HYPERTROPHY: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
};

const DAY_ORDER = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

export function WeeklyPlanView({
  plan,
  dayStatuses = {},
  onStartWorkout,
  onGenerateNew,
  onSyncNotion,
  isSyncing,
  className,
}: WeeklyPlanViewProps) {
  const sortedDays = [...plan.trainingDays].sort(
    (a, b) => DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek)
  );

  const getDayStatus = (day: TrainingDay): DayStatus => {
    if (day.isRestDay) return "rest";
    return dayStatuses[day.id] || "upcoming";
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("space-y-6", className)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold">Week {plan.weekNumber}</h2>
            {plan.periodization && (
              <Badge
                className={cn(
                  "rounded-full px-3",
                  PERIODIZATION_COLORS[plan.periodization] || ""
                )}
              >
                {plan.periodization.charAt(0) +
                  plan.periodization.slice(1).toLowerCase()}
              </Badge>
            )}
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            {format(new Date(plan.startDate), "MMM d")} -{" "}
            {format(new Date(plan.endDate), "MMM d, yyyy")}
          </p>
        </div>

        <div className="flex gap-2">
          {onSyncNotion && (
            <Button
              variant="outline"
              size="sm"
              onClick={onSyncNotion}
              disabled={isSyncing}
              className="rounded-xl"
            >
              <Send className={cn("mr-2 h-4 w-4", isSyncing && "animate-spin")} />
              {isSyncing ? "Syncing..." : "Sync to Notion"}
            </Button>
          )}
          {onGenerateNew && (
            <Button
              variant="outline"
              size="sm"
              onClick={onGenerateNew}
              className="rounded-xl"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Generate New Plan
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortedDays.map((day, idx) => (
          <motion.div
            key={day.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
          >
            <DayCard
              day={day}
              status={getDayStatus(day)}
              onStartWorkout={onStartWorkout}
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
