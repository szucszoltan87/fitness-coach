"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Timer,
  X,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ExerciseLogger } from "./ExerciseLogger";
import { RestTimer } from "./RestTimer";
import { WorkoutComplete } from "./WorkoutComplete";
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
  order: number;
}

interface WorkoutSession {
  id: string;
  workoutName: string;
}

interface ExerciseResult {
  exerciseId: string;
  exerciseName: string;
  sets: SetData[];
  skipped: boolean;
  skipReason?: string;
}

interface ActiveWorkoutProps {
  session: WorkoutSession;
  exercises: PlannedExercise[];
  previousBests?: Record<string, { weightKg: number; reps: number; date: string }>;
  onFinish: (results: ExerciseResult[], duration: number) => void;
}

export function ActiveWorkout({
  session,
  exercises: rawExercises,
  previousBests = {},
  onFinish,
}: ActiveWorkoutProps) {
  const exercises = [...rawExercises].sort((a, b) => a.order - b.order);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [showRest, setShowRest] = useState(false);
  const [showFinishDialog, setShowFinishDialog] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [startTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  const formatElapsed = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0)
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const progress =
    exercises.length > 0
      ? ((results.length) / exercises.length) * 100
      : 0;

  const currentExercise = exercises[currentIndex];

  const handleComplete = useCallback(
    (sets: SetData[]) => {
      setResults((prev) => [
        ...prev,
        {
          exerciseId: currentExercise.id,
          exerciseName: currentExercise.exerciseName,
          sets,
          skipped: false,
        },
      ]);

      if (currentIndex < exercises.length - 1) {
        if (currentExercise.restSeconds) {
          setShowRest(true);
        } else {
          setCurrentIndex((prev) => prev + 1);
        }
      } else {
        setIsComplete(true);
      }
    },
    [currentExercise, currentIndex, exercises.length]
  );

  const handleSkip = useCallback(
    (reason: string) => {
      setResults((prev) => [
        ...prev,
        {
          exerciseId: currentExercise.id,
          exerciseName: currentExercise.exerciseName,
          sets: [],
          skipped: true,
          skipReason: reason,
        },
      ]);

      if (currentIndex < exercises.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setIsComplete(true);
      }
    },
    [currentExercise, currentIndex, exercises.length]
  );

  const handleRestComplete = () => {
    setShowRest(false);
    setCurrentIndex((prev) => prev + 1);
  };

  const durationMin = Math.round(elapsed / 60);

  const stats = {
    exercisesDone: results.filter((r) => !r.skipped).length,
    totalSets: results.reduce((acc, r) => acc + r.sets.filter((s) => s.isCompleted).length, 0),
    totalVolumeKg: results.reduce(
      (acc, r) =>
        acc +
        r.sets
          .filter((s) => s.isCompleted)
          .reduce(
            (setAcc, s) => setAcc + (s.weightKg || 0) * (s.reps || 0),
            0
          ),
      0
    ),
    durationMin,
  };

  if (isComplete) {
    return (
      <WorkoutComplete
        session={session}
        stats={stats}
        newPRs={[]}
        onSave={(data) =>
          onFinish(
            results,
            durationMin
          )
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">{session.workoutName}</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Timer className="h-3.5 w-3.5" />
            <span className="tabular-nums">{formatElapsed(elapsed)}</span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowFinishDialog(true)}
          className="rounded-xl text-muted-foreground"
        >
          <X className="mr-1 h-4 w-4" />
          Finish
        </Button>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            Exercise {currentIndex + 1} of {exercises.length}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2 rounded-full" />
      </div>

      <AnimatePresence mode="wait">
        {showRest ? (
          <motion.div
            key="rest"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <RestTimer
              seconds={currentExercise?.restSeconds || 60}
              onComplete={handleRestComplete}
              autoStart
            />
          </motion.div>
        ) : (
          <motion.div
            key={`exercise-${currentIndex}`}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            {currentExercise && (
              <ExerciseLogger
                exercise={currentExercise}
                previousBest={previousBests[currentExercise.id] || null}
                onComplete={handleComplete}
                onSkip={handleSkip}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0 || showRest}
          className="rounded-xl"
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          Prev
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setCurrentIndex((prev) =>
              Math.min(exercises.length - 1, prev + 1)
            )
          }
          disabled={currentIndex >= exercises.length - 1 || showRest}
          className="rounded-xl"
        >
          Next
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      <Dialog open={showFinishDialog} onOpenChange={setShowFinishDialog}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Finish Workout?</DialogTitle>
            <DialogDescription>
              You have completed {results.length} of {exercises.length} exercises.
              Are you sure you want to finish?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowFinishDialog(false)}
              className="rounded-xl"
            >
              Continue Workout
            </Button>
            <Button
              onClick={() => setIsComplete(true)}
              className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Finish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
