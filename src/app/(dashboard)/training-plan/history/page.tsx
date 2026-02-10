"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Calendar, ChevronRight, History } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { ListSkeleton } from "@/components/shared/LoadingSkeleton";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PlanSummary {
  id: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  periodization?: string;
  status: string;
  completedWorkouts: number;
  totalWorkouts: number;
}

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: "bg-green-500/10 text-green-600 dark:text-green-400",
  ACTIVE: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  UPCOMING: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  MISSED: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export default function PlanHistoryPage() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["plan-history"],
    queryFn: async () => {
      const res = await fetch("/api/training-plan/current?history=true");
      if (!res.ok) throw new Error("Failed to fetch history");
      return res.json();
    },
  });

  const plans: PlanSummary[] = data?.plans || [];

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <h1 className="text-2xl font-bold">Plan History</h1>
        <ListSkeleton rows={6} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <h1 className="text-2xl font-bold">Plan History</h1>

      {plans.length === 0 ? (
        <EmptyState
          title="No Past Plans"
          description="Your training plan history will appear here once you generate your first plan."
          icon={History}
          actionLabel="Generate Plan"
          onAction={() => router.push("/training-plan")}
        />
      ) : (
        <div className="space-y-3">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card
                className="cursor-pointer rounded-2xl transition-shadow hover:shadow-md"
                onClick={() => router.push(`/training-plan/${plan.id}`)}
              >
                <CardContent className="flex items-center gap-4 py-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                    <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
                      W{plan.weekNumber}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">
                        Week {plan.weekNumber}
                      </p>
                      <Badge
                        className={cn(
                          "rounded-full text-[10px]",
                          STATUS_COLORS[plan.status] || ""
                        )}
                      >
                        {plan.status?.charAt(0) +
                          plan.status?.slice(1).toLowerCase()}
                      </Badge>
                      {plan.periodization && (
                        <Badge variant="outline" className="text-[10px]">
                          {plan.periodization}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(plan.startDate), "MMM d")} -{" "}
                      {format(new Date(plan.endDate), "MMM d, yyyy")}
                      <span className="ml-2">
                        {plan.completedWorkouts}/{plan.totalWorkouts} workouts
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
