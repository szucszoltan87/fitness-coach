"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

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

interface ExerciseRowProps {
  exercise: Exercise;
  index: number;
  isSuperset?: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  COMPOUND: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  ISOLATION: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  CARDIO: "bg-green-500/10 text-green-600 dark:text-green-400",
  WARMUP: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  COOLDOWN: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
};

export function ExerciseRow({ exercise, index, isSuperset }: ExerciseRowProps) {
  const [showNotes, setShowNotes] = useState(false);

  const repsDisplay =
    exercise.repsMin === exercise.repsMax
      ? exercise.repsMin
      : `${exercise.repsMin}-${exercise.repsMax}`;

  return (
    <div className="relative">
      {isSuperset && (
        <div className="absolute -left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full" />
      )}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        className={cn(
          "flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/50",
          isSuperset && "ml-1"
        )}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-xs font-bold">
          {index + 1}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm truncate">
              {exercise.exerciseName}
            </span>
            {exercise.isOptional && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                Optional
              </Badge>
            )}
            {exercise.category && (
              <Badge
                variant="secondary"
                className={cn(
                  "text-[10px] px-1.5 py-0",
                  CATEGORY_COLORS[exercise.category] || ""
                )}
              >
                {exercise.category.charAt(0) +
                  exercise.category.slice(1).toLowerCase()}
              </Badge>
            )}
            {isSuperset && (
              <Badge
                variant="secondary"
                className="text-[10px] px-1.5 py-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10"
              >
                Superset
              </Badge>
            )}
          </div>

          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="font-mono">
              {exercise.sets} x {repsDisplay}
            </span>
            {exercise.suggestedWeightKg && (
              <span>@ {exercise.suggestedWeightKg}kg</span>
            )}
            {exercise.restSeconds && <span>Rest: {exercise.restSeconds}s</span>}
          </div>
        </div>

        {exercise.notes && (
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted"
          >
            {showNotes ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <Info className="h-4 w-4" />
            )}
          </button>
        )}
      </motion.div>

      <AnimatePresence>
        {showNotes && exercise.notes && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mx-3 mb-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
              {exercise.notes}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
