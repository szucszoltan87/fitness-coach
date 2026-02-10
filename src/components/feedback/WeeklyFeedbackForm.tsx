"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Plus, Trash2, Send, Brain, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { RPESlider } from "./RPESlider";
import { cn } from "@/lib/utils";
import type { FeedbackInput } from "@/lib/validators";

interface PainReport {
  bodyArea: string;
  painLevel: number;
  description?: string;
  duringExercise?: string;
}

interface PlannedExercise {
  id: string;
  exerciseName: string;
}

interface TrainingPlan {
  id: string;
  weekNumber: number;
}

interface WorkoutSession {
  id: string;
  exercises: PlannedExercise[];
}

interface WeeklyFeedbackFormProps {
  plan: TrainingPlan;
  workoutSessions: WorkoutSession[];
  onSubmit: (data: FeedbackInput) => void;
  isSubmitting?: boolean;
  aiSummary?: string | null;
}

const BODY_AREAS = [
  "Neck",
  "Shoulder (Left)",
  "Shoulder (Right)",
  "Upper Back",
  "Lower Back",
  "Chest",
  "Elbow (Left)",
  "Elbow (Right)",
  "Wrist (Left)",
  "Wrist (Right)",
  "Hip (Left)",
  "Hip (Right)",
  "Knee (Left)",
  "Knee (Right)",
  "Ankle (Left)",
  "Ankle (Right)",
];

const WELLNESS_CATEGORIES = [
  { key: "energyLevel" as const, label: "Energy", emoji: "⚡" },
  { key: "sleepQuality" as const, label: "Sleep", emoji: "😴" },
  { key: "stressLevel" as const, label: "Stress", emoji: "🧠" },
  { key: "muscleSoreness" as const, label: "Soreness", emoji: "💪" },
  { key: "enjoymentRating" as const, label: "Enjoyment", emoji: "🎉" },
];

function StarRating({
  value,
  onChange,
  label,
  emoji,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  emoji: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-lg">{emoji}</span>
      <span className="text-sm font-medium w-20">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                "h-6 w-6 transition-colors",
                star <= value
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/30"
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function WeeklyFeedbackForm({
  plan,
  workoutSessions,
  onSubmit,
  isSubmitting,
  aiSummary,
}: WeeklyFeedbackFormProps) {
  const [difficulty, setDifficulty] = useState(5);
  const [wellness, setWellness] = useState<Record<string, number>>({
    energyLevel: 3,
    sleepQuality: 3,
    stressLevel: 3,
    muscleSoreness: 3,
    enjoymentRating: 3,
  });
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(
    new Set()
  );
  const [painReports, setPainReports] = useState<PainReport[]>([]);
  const [wantMoreVolume, setWantMoreVolume] = useState(false);
  const [wantLessVolume, setWantLessVolume] = useState(false);
  const [wantHarder, setWantHarder] = useState(false);
  const [wantEasier, setWantEasier] = useState(false);
  const [notes, setNotes] = useState("");

  const allExercises = workoutSessions.flatMap((s) => s.exercises);

  const toggleExercise = (id: string) => {
    setCompletedExercises((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addPainReport = () => {
    setPainReports((prev) => [
      ...prev,
      { bodyArea: "", painLevel: 3, description: "", duringExercise: "" },
    ]);
  };

  const updatePainReport = (idx: number, partial: Partial<PainReport>) => {
    setPainReports((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, ...partial } : p))
    );
  };

  const removePainReport = (idx: number) => {
    setPainReports((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = () => {
    const data: FeedbackInput = {
      trainingPlanId: plan.id,
      overallDifficulty: difficulty,
      energyLevel: wellness.energyLevel,
      sleepQuality: wellness.sleepQuality,
      stressLevel: wellness.stressLevel,
      muscleSoreness: wellness.muscleSoreness,
      enjoymentRating: wellness.enjoymentRating,
      completedWorkouts: completedExercises.size,
      totalWorkouts: allExercises.length,
      painReports: painReports.filter((p) => p.bodyArea),
      generalNotes: notes || undefined,
      wantMoreVolume,
      wantLessVolume,
      wantHarder,
      wantEasier,
    };
    onSubmit(data);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Overall Difficulty
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RPESlider
            value={difficulty}
            onChange={setDifficulty}
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Wellness Check</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {WELLNESS_CATEGORIES.map((cat) => (
            <StarRating
              key={cat.key}
              value={wellness[cat.key] || 3}
              onChange={(v) =>
                setWellness((prev) => ({ ...prev, [cat.key]: v }))
              }
              label={cat.label}
              emoji={cat.emoji}
            />
          ))}
        </CardContent>
      </Card>

      {allExercises.length > 0 && (
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Exercise Completion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {allExercises.map((ex) => (
              <label
                key={ex.id}
                className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted/50 cursor-pointer"
              >
                <Checkbox
                  checked={completedExercises.has(ex.id)}
                  onCheckedChange={() => toggleExercise(ex.id)}
                />
                <span className="text-sm">{ex.exerciseName}</span>
              </label>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            Pain Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {painReports.map((report, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border p-3"
            >
              <div className="flex items-center gap-2">
                <Select
                  value={report.bodyArea}
                  onValueChange={(v) =>
                    updatePainReport(idx, { bodyArea: v })
                  }
                >
                  <SelectTrigger className="flex-1 rounded-lg">
                    <SelectValue placeholder="Body area" />
                  </SelectTrigger>
                  <SelectContent>
                    {BODY_AREAS.map((area) => (
                      <SelectItem key={area} value={area}>
                        {area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={report.painLevel}
                  onChange={(e) =>
                    updatePainReport(idx, {
                      painLevel: Number(e.target.value),
                    })
                  }
                  className="w-16 rounded-lg text-center"
                  placeholder="1-10"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removePainReport(idx)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
              <Input
                placeholder="Description (optional)"
                value={report.description || ""}
                onChange={(e) =>
                  updatePainReport(idx, { description: e.target.value })
                }
                className="rounded-lg"
              />
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={addPainReport}
            className="rounded-xl"
          >
            <Plus className="mr-1 h-4 w-4" />
            Add Pain Entry
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Want more volume?</Label>
            <Switch
              checked={wantMoreVolume}
              onCheckedChange={setWantMoreVolume}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-sm">Want less volume?</Label>
            <Switch
              checked={wantLessVolume}
              onCheckedChange={setWantLessVolume}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <Label className="text-sm">Want it harder?</Label>
            <Switch checked={wantHarder} onCheckedChange={setWantHarder} />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-sm">Want it easier?</Label>
            <Switch checked={wantEasier} onCheckedChange={setWantEasier} />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Anything else you want to share about this week..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded-xl resize-none"
            rows={4}
          />
        </CardContent>
      </Card>

      {aiSummary && (
        <Card className="rounded-2xl border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" />
              AI Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {aiSummary}
            </p>
          </CardContent>
        </Card>
      )}

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white hover:opacity-90 h-12 text-base"
      >
        <Send className="mr-2 h-4 w-4" />
        {isSubmitting ? "Submitting..." : "Submit Feedback"}
      </Button>
    </motion.div>
  );
}
