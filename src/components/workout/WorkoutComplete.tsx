"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Dumbbell, Timer, Weight, Flame, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { cn } from "@/lib/utils";

interface WorkoutStats {
  exercisesDone: number;
  totalSets: number;
  totalVolumeKg: number;
  durationMin: number;
}

interface PR {
  exerciseName: string;
  weightKg: number;
  reps: number;
  type: string;
}

interface WorkoutCompleteProps {
  session: { id: string };
  stats: WorkoutStats;
  newPRs: PR[];
  onSave: (data: { overallRpe?: number; mood?: string; notes?: string }) => void;
}

const MOODS = [
  { emoji: "😆", label: "Great", value: "GREAT" },
  { emoji: "😊", label: "Good", value: "GOOD" },
  { emoji: "😐", label: "Okay", value: "OKAY" },
  { emoji: "😓", label: "Tired", value: "TIRED" },
  { emoji: "😩", label: "Terrible", value: "TERRIBLE" },
];

const RPE_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1);

export function WorkoutComplete({
  stats,
  newPRs,
  onSave,
}: WorkoutCompleteProps) {
  const [overallRpe, setOverallRpe] = useState<number | undefined>();
  const [mood, setMood] = useState<string | undefined>();
  const [notes, setNotes] = useState("");

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6 py-4"
    >
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          className="text-5xl"
        >
          🎉
        </motion.div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent">
          Workout Complete!
        </h2>
        <p className="text-sm text-muted-foreground">Great job crushing it today!</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={Dumbbell}
          label="Exercises"
          value={stats.exercisesDone}
          color="from-purple-500 to-blue-500"
        />
        <StatCard
          icon={Flame}
          label="Total Sets"
          value={stats.totalSets}
          color="from-orange-500 to-red-500"
        />
        <StatCard
          icon={Weight}
          label="Volume"
          value={stats.totalVolumeKg}
          suffix=" kg"
          color="from-green-500 to-emerald-500"
        />
        <StatCard
          icon={Timer}
          label="Duration"
          value={stats.durationMin}
          suffix=" min"
          color="from-pink-500 to-rose-500"
        />
      </div>

      {newPRs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <h3 className="flex items-center gap-2 font-semibold">
            <Trophy className="h-5 w-5 text-amber-500" />
            New Personal Records!
          </h3>
          <div className="space-y-2">
            {newPRs.map((pr, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + idx * 0.1 }}
                className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"
              >
                <Badge className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-full">
                  PR
                </Badge>
                <div className="flex-1">
                  <p className="text-sm font-medium">{pr.exerciseName}</p>
                  <p className="text-xs text-muted-foreground">
                    {pr.weightKg}kg x {pr.reps} ({pr.type})
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Overall RPE</h3>
        <div className="flex gap-1.5 flex-wrap">
          {RPE_OPTIONS.map((rpe) => (
            <button
              key={rpe}
              onClick={() => setOverallRpe(rpe)}
              className={cn(
                "h-9 w-9 rounded-xl text-sm font-medium transition-all",
                overallRpe === rpe
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white scale-110"
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              {rpe}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">How do you feel?</h3>
        <div className="flex gap-2 justify-center">
          {MOODS.map((m) => (
            <button
              key={m.value}
              onClick={() => setMood(m.value)}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl p-3 transition-all",
                mood === m.value
                  ? "bg-gradient-to-br from-purple-500/20 to-pink-500/20 scale-110 ring-2 ring-purple-500/30"
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-[10px] text-muted-foreground">
                {m.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Notes</h3>
        <Textarea
          placeholder="How was your workout? Any thoughts..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="rounded-xl resize-none"
          rows={3}
        />
      </div>

      <Button
        className="w-full rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white hover:opacity-90 h-12 text-base"
        onClick={() => onSave({ overallRpe, mood, notes })}
      >
        Save & Close
      </Button>
    </motion.div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix = "",
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  suffix?: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border p-4 space-y-2">
      <div
        className={cn(
          "inline-flex rounded-xl bg-gradient-to-r p-2 text-white",
          color
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-2xl font-bold">
          <AnimatedCounter value={value} suffix={suffix} />
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
