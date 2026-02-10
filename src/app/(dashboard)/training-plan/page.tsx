"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WeeklyPlanView } from "@/components/training-plan/WeeklyPlanView";
import { EmptyState } from "@/components/shared/EmptyState";
import { PlanSkeleton } from "@/components/shared/LoadingSkeleton";
import { toast } from "sonner";

export default function TrainingPlanPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: plan, isLoading } = useQuery({
    queryKey: ["current-plan"],
    queryFn: async () => {
      const res = await fetch("/api/training-plan/current");
      if (!res.ok) return null;
      return res.json();
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/training-plan/generate", {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to generate plan");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["current-plan"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("New training plan generated!");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/notion/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan?.id }),
      });
      if (!res.ok) throw new Error("Sync failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Plan synced to Notion!");
    },
    onError: () => {
      toast.error("Failed to sync to Notion");
    },
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-6">
        <PlanSkeleton />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4 md:p-6">
        <div className="max-w-md w-full space-y-6">
          <EmptyState
            title="No Training Plan Yet"
            description="Let our AI create a personalized training plan based on your goals, equipment, and schedule."
            icon={Sparkles}
            actionLabel={
              generateMutation.isPending
                ? "Generating..."
                : "Generate Your First Plan"
            }
            onAction={() => generateMutation.mutate()}
          />
          {generateMutation.isPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating your personalized plan... This may take a moment.
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <WeeklyPlanView
        plan={plan}
        onStartWorkout={(dayId) => router.push(`/workout/${dayId}`)}
        onGenerateNew={() => generateMutation.mutate()}
        onSyncNotion={() => syncMutation.mutate()}
        isSyncing={syncMutation.isPending}
      />
    </div>
  );
}
