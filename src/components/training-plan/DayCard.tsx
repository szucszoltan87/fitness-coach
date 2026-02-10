"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Play, Check, X, Moon, Dumbbell, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DAY_LABELS, TRAINING_STYLE_LABELS } from "@/lib/constants";
import { ExerciseRow } from "./ExerciseRow";
import { cn } from "@/lib/utils";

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

interface DayCardProps {
  day: TrainingDay;
  status: DayStatus;
  onStartWorkout?: (dayId: string) => void;
}

const STATUS_STYLES: Record<DayStatus, string> = {
  upcoming: "border-border",
  today: "border-purple-500 ring-2 ring-purple-500/20",
  completed: "border-green-500/50 bg-green-500/5",
  missed: "border-red-500/50 bg-red-500/5",
  rest: "border-border bg-muted/30",
};

export function DayCard({ day, status, onStartWorkout }: DayCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (day.isRestDay) {
    return (
      <Card className={cn("overflow-hidden rounded-2xl", STATUS_STYLES.rest)}>
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Moon className="mb-3 h-10 w-10 text-muted-foreground/50" />
          </motion.div>
          <p className="font-medium text-muted-foreground">
            {DAY_LABELS[day.dayOfWeek] || day.dayOfWeek}
          </p>
          <p className="mt-1 text-sm text-muted-foreground/70">Rest Day</p>
          <p className="mt-2 text-xs text-muted-foreground/50">
            Recovery is part of the process
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "overflow-hidden rounded-2xl transition-all",
        STATUS_STYLES[status],
        status === "today" && "animate-pulse-slow"
      )}
    >
      <CardHeader
        className="cursor-pointer pb-2"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">
                {DAY_LABELS[day.dayOfWeek] || day.dayOfWeek}
              </CardTitle>
              {status === "completed" && (
                <Check className="h-4 w-4 text-green-500" />
              )}
              {status === "missed" && (
                <X className="h-4 w-4 text-red-500" />
              )}
            </div>
            <p className="text-sm text-muted-foreground">{day.workoutName}</p>
          </div>
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </motion.div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          {day.trainingStyle && (
            <Badge
              variant="secondary"
              className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-xs"
            >
              {TRAINING_STYLE_LABELS[day.trainingStyle] || day.trainingStyle}
            </Badge>
          )}
          {day.muscleFocus?.map((muscle) => (
            <Badge key={muscle} variant="outline" className="text-[10px]">
              {muscle}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Dumbbell className="h-3 w-3" />
            {day.exercises.length} exercises
          </span>
          {day.estimatedDurationMin && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              ~{day.estimatedDurationMin} min
            </span>
          )}
        </div>
      </CardHeader>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <CardContent className="pt-0">
              <div className="space-y-1 border-t pt-3">
                {day.exercises
                  .sort((a, b) => a.order - b.order)
                  .map((exercise, idx) => (
                    <ExerciseRow
                      key={exercise.id}
                      exercise={exercise}
                      index={idx}
                      isSuperset={
                        !!exercise.supersetGroup &&
                        idx > 0 &&
                        day.exercises[idx - 1]?.supersetGroup ===
                          exercise.supersetGroup
                      }
                    />
                  ))}
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>

      {status === "today" && onStartWorkout && (
        <div className="px-6 pb-4">
          <Button
            onClick={() => onStartWorkout(day.id)}
            className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white hover:opacity-90 rounded-xl"
          >
            <Play className="mr-2 h-4 w-4" />
            Start Workout
          </Button>
        </div>
      )}
    </Card>
  );
}
