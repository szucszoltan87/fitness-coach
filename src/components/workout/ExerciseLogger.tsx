"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, SkipForward, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SetRow } from "./SetRow";
import { cn } from "@/lib/utils";

interface SetData {
  setNumber: number;
  weightKg?: number;
  reps?: number;
  rpe?: number;
  isCompleted: boolean;
  isDropSet: boolean;
  isFailure: boolean;
}

interface PlannedExercise {
  id: string;
  exerciseName: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  targetRpe?: number | null;
  suggestedWeightKg?: number | null;
  restSeconds?: number | null;
}

interface PreviousBest {
  weightKg: number;
  reps: number;
  date: string;
}

interface ExerciseLoggerProps {
  exercise: PlannedExercise;
  previousBest?: PreviousBest | null;
  onComplete: (sets: SetData[]) => void;
  onSkip: (reason: string) => void;
}

export function ExerciseLogger({
  exercise,
  previousBest,
  onComplete,
  onSkip,
}: ExerciseLoggerProps) {
  const repsDisplay =
    exercise.repsMin === exercise.repsMax
      ? `${exercise.repsMin}`
      : `${exercise.repsMin}-${exercise.repsMax}`;

  const [sets, setSets] = useState<SetData[]>(() =>
    Array.from({ length: exercise.sets }, (_, i) => ({
      setNumber: i + 1,
      weightKg: exercise.suggestedWeightKg ?? undefined,
      reps: undefined,
      rpe: undefined,
      isCompleted: false,
      isDropSet: false,
      isFailure: false,
    }))
  );
  const [showSkip, setShowSkip] = useState(false);
  const [skipReason, setSkipReason] = useState("");

  const updateSet = (index: number, data: SetData) => {
    const updated = [...sets];
    updated[index] = data;
    setSets(updated);
  };

  const addSet = () => {
    setSets([
      ...sets,
      {
        setNumber: sets.length + 1,
        weightKg: sets[sets.length - 1]?.weightKg,
        reps: undefined,
        rpe: undefined,
        isCompleted: false,
        isDropSet: false,
        isFailure: false,
      },
    ]);
  };

  const allCompleted = sets.every((s) => s.isCompleted);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="space-y-2">
        <h3 className="text-lg font-bold">{exercise.exerciseName}</h3>
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="secondary"
            className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full"
          >
            Target: {exercise.sets} x {repsDisplay}
            {exercise.targetRpe ? ` @ RPE ${exercise.targetRpe}` : ""}
          </Badge>
          {exercise.restSeconds && (
            <Badge variant="outline" className="rounded-full">
              Rest: {exercise.restSeconds}s
            </Badge>
          )}
        </div>
      </div>

      {previousBest && (
        <div className="flex items-center gap-2 rounded-xl bg-amber-500/10 px-4 py-2 text-sm">
          <Trophy className="h-4 w-4 text-amber-500" />
          <span className="text-muted-foreground">
            Previous best: <strong>{previousBest.weightKg}kg</strong> x{" "}
            <strong>{previousBest.reps}</strong>
          </span>
        </div>
      )}

      <div className="space-y-2">
        {sets.map((set, idx) => (
          <SetRow
            key={idx}
            setNumber={set.setNumber}
            targetReps={repsDisplay}
            previousWeight={previousBest?.weightKg}
            data={set}
            onChange={(d) => updateSet(idx, d)}
          />
        ))}
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={addSet}
          className="rounded-xl"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Set
        </Button>

        {allCompleted ? (
          <Button
            size="sm"
            onClick={() => onComplete(sets)}
            className="rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white"
          >
            Complete Exercise
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSkip(!showSkip)}
            className="rounded-xl text-muted-foreground"
          >
            <SkipForward className="mr-1 h-4 w-4" />
            Skip
          </Button>
        )}
      </div>

      {showSkip && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="flex gap-2"
        >
          <Input
            placeholder="Reason for skipping (optional)"
            value={skipReason}
            onChange={(e) => setSkipReason(e.target.value)}
            className="rounded-xl"
          />
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onSkip(skipReason)}
            className="shrink-0 rounded-xl"
          >
            Confirm Skip
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
