"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WeeklyPlanView } from "@/components/training-plan/WeeklyPlanView";
import { PlanSkeleton } from "@/components/shared/LoadingSkeleton";

export default function WeekDetailPage() {
  const params = useParams();
  const router = useRouter();
  const weekId = params.weekId as string;

  const { data: plan, isLoading } = useQuery({
    queryKey: ["plan", weekId],
    queryFn: async () => {
      const res = await fetch(`/api/training-plan/${weekId}`);
      if (!res.ok) throw new Error("Failed to fetch plan");
      return res.json();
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
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <p className="text-muted-foreground">Plan not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="rounded-xl"
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back
      </Button>
      <WeeklyPlanView
        plan={plan}
        onStartWorkout={(dayId) => router.push(`/workout/${dayId}`)}
      />
    </div>
  );
}
