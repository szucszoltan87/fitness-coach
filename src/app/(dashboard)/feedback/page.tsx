"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  MessageSquare,
  ChevronRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { ListSkeleton } from "@/components/shared/LoadingSkeleton";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface FeedbackEntry {
  id: string;
  trainingPlanId: string;
  weekNumber: number;
  status: string;
  createdAt: string;
  overallDifficulty?: number;
}

export default function FeedbackPage() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["feedback-list"],
    queryFn: async () => {
      const res = await fetch("/api/feedback/list");
      if (!res.ok) return { feedbacks: [], pending: null };
      return res.json();
    },
  });

  const feedbacks: FeedbackEntry[] = data?.feedbacks || [];
  const pendingPlanId: string | null = data?.pending || null;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <h1 className="text-2xl font-bold">Feedback</h1>
        <ListSkeleton rows={4} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <h1 className="text-2xl font-bold">Weekly Feedback</h1>

      {pendingPlanId && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card
            className="cursor-pointer rounded-2xl border-orange-500/30 bg-gradient-to-r from-orange-500/5 to-amber-500/5 transition-shadow hover:shadow-md"
            onClick={() => router.push(`/feedback/${pendingPlanId}`)}
          >
            <CardContent className="flex items-center gap-4 py-4">
              <div className="rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 p-3 text-white">
                <Clock className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Feedback Pending</p>
                <p className="text-sm text-muted-foreground">
                  Share how your week went to help optimize your next plan
                </p>
              </div>
              <Badge className="bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-full">
                Action Needed
              </Badge>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {feedbacks.length === 0 && !pendingPlanId ? (
        <EmptyState
          title="No Feedback Yet"
          description="Once you complete a week of training, you'll be able to submit feedback here."
          icon={MessageSquare}
        />
      ) : (
        <div className="space-y-3">
          {feedbacks.map((fb, idx) => (
            <motion.div
              key={fb.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card
                className="cursor-pointer rounded-2xl transition-shadow hover:shadow-md"
                onClick={() =>
                  router.push(`/feedback/${fb.trainingPlanId}`)
                }
              >
                <CardContent className="flex items-center gap-4 py-4">
                  <div className="rounded-xl bg-green-500/10 p-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Week {fb.weekNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      Submitted{" "}
                      {format(new Date(fb.createdAt), "MMM d, yyyy")}
                    </p>
                  </div>
                  {fb.overallDifficulty && (
                    <Badge variant="outline" className="rounded-full">
                      RPE {fb.overallDifficulty}
                    </Badge>
                  )}
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
