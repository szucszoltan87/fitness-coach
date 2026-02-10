"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WeeklyFeedbackForm } from "@/components/feedback/WeeklyFeedbackForm";
import { CardSkeleton } from "@/components/shared/LoadingSkeleton";
import { toast } from "sonner";
import type { FeedbackInput } from "@/lib/validators";

export default function FeedbackFormPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const weekId = params.weekId as string;

  const { data, isLoading } = useQuery({
    queryKey: ["feedback-context", weekId],
    queryFn: async () => {
      const [planRes, sessionsRes, feedbackRes] = await Promise.all([
        fetch(`/api/training-plan/${weekId}`),
        fetch(`/api/workout/${weekId}/sessions`),
        fetch(`/api/feedback/${weekId}`),
      ]);
      const plan = planRes.ok ? await planRes.json() : null;
      const sessions = sessionsRes.ok ? await sessionsRes.json() : [];
      const existingFeedback = feedbackRes.ok
        ? await feedbackRes.json()
        : null;
      return { plan, sessions, existingFeedback };
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (feedbackData: FeedbackInput) => {
      const res = await fetch(`/api/feedback/${weekId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedbackData),
      });
      if (!res.ok) throw new Error("Failed to submit feedback");
      return res.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["feedback-list"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Feedback submitted! AI is analyzing your week...");
    },
    onError: () => {
      toast.error("Failed to submit feedback. Please try again.");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl p-4 md:p-6 space-y-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!data?.plan) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-4">
        <p className="text-muted-foreground">Plan not found</p>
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
    <div className="mx-auto max-w-2xl p-4 md:p-6 space-y-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="rounded-xl"
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold">
          Week {data.plan.weekNumber} Feedback
        </h1>
        <p className="text-sm text-muted-foreground">
          Help us optimize your next training plan
        </p>
      </motion.div>

      <WeeklyFeedbackForm
        plan={data.plan}
        workoutSessions={data.sessions || []}
        onSubmit={(feedbackData) => submitMutation.mutate(feedbackData)}
        isSubmitting={submitMutation.isPending}
        aiSummary={
          submitMutation.data?.aiAnalysis ||
          data.existingFeedback?.aiAnalysis ||
          null
        }
      />
    </div>
  );
}
