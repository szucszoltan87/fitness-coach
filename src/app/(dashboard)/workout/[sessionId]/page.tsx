"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActiveWorkout } from "@/components/workout/ActiveWorkout";
import { CardSkeleton } from "@/components/shared/LoadingSkeleton";
import { ConfettiProvider } from "@/components/shared/ConfettiEffect";
import { toast } from "sonner";

export default function WorkoutPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const { data, isLoading } = useQuery({
    queryKey: ["workout-session", sessionId],
    queryFn: async () => {
      const res = await fetch(`/api/workout/${sessionId}`);
      if (!res.ok) throw new Error("Failed to load workout");
      return res.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: {
      results: Array<{
        exerciseId: string;
        exerciseName: string;
        sets: Array<{
          setNumber: number;
          weightKg?: number;
          reps?: number;
          rpe?: number;
          isCompleted: boolean;
          isDropSet: boolean;
          isFailure: boolean;
        }>;
        skipped: boolean;
        skipReason?: string;
      }>;
      durationMin: number;
    }) => {
      const res = await fetch(`/api/workout/${sessionId}/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save workout");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Workout saved! Great job! 💪");
      router.push("/dashboard");
    },
    onError: () => {
      toast.error("Failed to save workout. Please try again.");
    },
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-4">
        <p className="text-muted-foreground">Workout not found</p>
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="rounded-xl"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <ConfettiProvider>
      <div className="mx-auto max-w-2xl p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <ActiveWorkout
            session={{
              id: sessionId,
              workoutName: data.workoutName || "Workout",
            }}
            exercises={data.exercises || []}
            previousBests={data.previousBests || {}}
            onFinish={(results, duration) =>
              saveMutation.mutate({ results, durationMin: duration })
            }
          />
        </motion.div>
      </div>
    </ConfettiProvider>
  );
}
