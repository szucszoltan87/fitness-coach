"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Flame,
  Dumbbell,
  Weight,
  Trophy,
  ChevronRight,
  Sparkles,
  MessageSquare,
  Play,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { MotivationalQuote } from "@/components/shared/MotivationalQuote";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardSkeleton } from "@/components/shared/LoadingSkeleton";
import { DAY_LABELS, TRAINING_STYLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [planRes, statsRes] = await Promise.all([
        fetch("/api/training-plan/current"),
        fetch("/api/progress/body-log?days=7"),
      ]);
      const plan = planRes.ok ? await planRes.json() : null;
      const stats = statsRes.ok ? await statsRes.json() : null;
      return { plan, stats };
    },
  });

  const plan = dashboardData?.plan;
  const stats = dashboardData?.stats;
  const userName = session?.user?.name?.split(" ")[0] || "Athlete";

  const todayDay = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ][new Date().getDay()];

  const todaysWorkout = plan?.trainingDays?.find(
    (d: { dayOfWeek: string; isRestDay: boolean }) =>
      d.dayOfWeek === todayDay && !d.isRestDay
  );

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        <h1 className="text-3xl font-bold">
          Hey {userName}! 👋
        </h1>
        <p className="text-muted-foreground">
          {todaysWorkout
            ? "You have a workout scheduled today. Let's crush it!"
            : "Rest day today. Recovery is progress too!"}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="rounded-2xl">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-xl bg-gradient-to-br from-orange-500 to-red-500 p-3 text-white">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  <AnimatedCounter value={stats?.streak?.current || 0} />
                </p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="rounded-2xl">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 p-3 text-white">
                <Dumbbell className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  <AnimatedCounter value={stats?.workoutsThisWeek || 0} />
                </p>
                <p className="text-xs text-muted-foreground">
                  Workouts This Week
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="rounded-2xl">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 p-3 text-white">
                <Weight className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  <AnimatedCounter
                    value={stats?.volumeThisWeek || 0}
                    suffix=" kg"
                  />
                </p>
                <p className="text-xs text-muted-foreground">
                  Volume This Week
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {plan ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {todaysWorkout && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="rounded-2xl border-purple-500/30 ring-2 ring-purple-500/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Play className="h-4 w-4 text-purple-500" />
                    Today&apos;s Workout
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <h3 className="text-lg font-bold">
                    {todaysWorkout.workoutName}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {todaysWorkout.trainingStyle && (
                      <Badge
                        variant="secondary"
                        className="bg-gradient-to-r from-purple-500/10 to-pink-500/10"
                      >
                        {TRAINING_STYLE_LABELS[todaysWorkout.trainingStyle] ||
                          todaysWorkout.trainingStyle}
                      </Badge>
                    )}
                    {todaysWorkout.muscleFocus?.map((m: string) => (
                      <Badge key={m} variant="outline" className="text-xs">
                        {m}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {todaysWorkout.exercises?.length || 0} exercises
                    {todaysWorkout.estimatedDurationMin &&
                      ` ~ ${todaysWorkout.estimatedDurationMin} min`}
                  </p>
                  <Button
                    onClick={() =>
                      router.push(`/workout/${todaysWorkout.id}`)
                    }
                    className="w-full rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white hover:opacity-90"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Start Workout
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="rounded-2xl">
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-base">This Week&apos;s Plan</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push("/training-plan")}
                  className="rounded-lg"
                >
                  View All
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {plan.trainingDays
                  ?.sort(
                    (a: { dayOfWeek: string }, b: { dayOfWeek: string }) => {
                      const order = [
                        "MONDAY",
                        "TUESDAY",
                        "WEDNESDAY",
                        "THURSDAY",
                        "FRIDAY",
                        "SATURDAY",
                        "SUNDAY",
                      ];
                      return (
                        order.indexOf(a.dayOfWeek) -
                        order.indexOf(b.dayOfWeek)
                      );
                    }
                  )
                  .map(
                    (day: {
                      id: string;
                      dayOfWeek: string;
                      workoutName: string;
                      isRestDay: boolean;
                    }) => (
                      <div
                        key={day.id}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm",
                          day.dayOfWeek === todayDay &&
                            "bg-purple-500/5 border border-purple-500/20"
                        )}
                      >
                        <span className="w-10 text-xs font-medium text-muted-foreground">
                          {DAY_LABELS[day.dayOfWeek]}
                        </span>
                        <span
                          className={cn(
                            day.isRestDay && "text-muted-foreground"
                          )}
                        >
                          {day.isRestDay ? "Rest Day 😴" : day.workoutName}
                        </span>
                      </div>
                    )
                  )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      ) : (
        <EmptyState
          title="No Training Plan Yet"
          description="Generate your first AI-powered training plan to get started on your fitness journey!"
          icon={Sparkles}
          actionLabel="Generate Your First Plan"
          onAction={() => router.push("/training-plan")}
        />
      )}

      {stats?.recentAchievements?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="rounded-2xl">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Trophy className="h-4 w-4 text-amber-500" />
                Recent Achievements
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/achievements")}
                className="rounded-lg"
              >
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {stats.recentAchievements
                  .slice(0, 3)
                  .map(
                    (
                      ach: { id: string; type: string; unlockedAt: string },
                      idx: number
                    ) => (
                      <div
                        key={ach.id}
                        className="flex shrink-0 items-center gap-3 rounded-xl border bg-gradient-to-r from-amber-500/5 to-yellow-500/5 p-3"
                      >
                        <span className="text-2xl">🏆</span>
                        <div>
                          <p className="text-sm font-medium">
                            {ach.type.replace(/_/g, " ")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(ach.unlockedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )
                  )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {stats?.pendingFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="rounded-2xl border-orange-500/30 bg-gradient-to-r from-orange-500/5 to-yellow-500/5">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 p-3 text-white">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Weekly Feedback Pending</p>
                <p className="text-sm text-muted-foreground">
                  Share how your week went so the AI can optimize your next plan
                </p>
              </div>
              <Button
                onClick={() =>
                  router.push(`/feedback/${stats.pendingFeedback}`)
                }
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:opacity-90"
              >
                Give Feedback
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <MotivationalQuote />
    </div>
  );
}
