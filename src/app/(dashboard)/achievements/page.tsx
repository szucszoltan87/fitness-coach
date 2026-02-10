"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CardSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

interface Achievement {
  type: string;
  unlockedAt?: string | null;
  progress?: number;
  target?: number;
}

const ACHIEVEMENT_DEFS: Record<
  string,
  { title: string; description: string; icon: string }
> = {
  FIRST_WORKOUT: {
    title: "First Steps",
    description: "Complete your first workout",
    icon: "🏋️",
  },
  STREAK_3: {
    title: "Getting Started",
    description: "Maintain a 3-day workout streak",
    icon: "🔥",
  },
  STREAK_7: {
    title: "Week Warrior",
    description: "Maintain a 7-day workout streak",
    icon: "⚡",
  },
  STREAK_30: {
    title: "Unstoppable",
    description: "Maintain a 30-day workout streak",
    icon: "💫",
  },
  PLAN_GENERATED_1: {
    title: "Plan Maker",
    description: "Generate your first training plan",
    icon: "📋",
  },
  PR_FIRST: {
    title: "Record Breaker",
    description: "Set your first personal record",
    icon: "🏆",
  },
  PR_10: {
    title: "PR Machine",
    description: "Set 10 personal records",
    icon: "👑",
  },
  FEEDBACK_FIRST: {
    title: "Voice Heard",
    description: "Submit your first weekly feedback",
    icon: "💬",
  },
  TOTAL_VOLUME_10000: {
    title: "Volume King",
    description: "Lift 10,000 kg total volume",
    icon: "💪",
  },
  WORKOUT_COMPLETE_50: {
    title: "Gym Rat",
    description: "Complete 50 workouts",
    icon: "🐀",
  },
  NOTION_CONNECTED: {
    title: "Synced Up",
    description: "Connect your Notion workspace",
    icon: "🔗",
  },
};

export default function AchievementsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["achievements"],
    queryFn: async () => {
      const res = await fetch("/api/user/profile?include=achievements");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const achievements: Achievement[] = data?.achievements || [];
  const achievementMap = new Map(achievements.map((a) => [a.type, a]));

  const allAchievements = Object.entries(ACHIEVEMENT_DEFS).map(
    ([type, def]) => ({
      type,
      ...def,
      achievement: achievementMap.get(type),
      unlocked: !!achievementMap.get(type)?.unlockedAt,
    })
  );

  const unlockedCount = allAchievements.filter((a) => a.unlocked).length;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <h1 className="text-2xl font-bold">Achievements</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-2xl font-bold">Achievements</h1>
        <p className="text-sm text-muted-foreground">
          {unlockedCount} of {allAchievements.length} unlocked
        </p>
        <Progress
          value={(unlockedCount / allAchievements.length) * 100}
          className="h-2"
        />
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allAchievements.map((ach, idx) => (
          <motion.div
            key={ach.type}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card
              className={cn(
                "relative overflow-hidden rounded-2xl transition-all",
                ach.unlocked
                  ? "border-amber-500/30 bg-gradient-to-br from-amber-500/5 via-transparent to-yellow-500/5"
                  : "opacity-60 grayscale"
              )}
            >
              {ach.unlocked && (
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-amber-500/5 animate-shimmer" />
              )}
              <CardContent className="relative flex items-start gap-4 pt-6">
                <div
                  className={cn(
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl",
                    ach.unlocked
                      ? "bg-gradient-to-br from-amber-400/20 to-yellow-500/20"
                      : "bg-muted"
                  )}
                >
                  {ach.unlocked ? ach.icon : <Lock className="h-6 w-6 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{ach.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {ach.description}
                  </p>
                  {ach.unlocked && ach.achievement?.unlockedAt && (
                    <p className="mt-2 text-[10px] text-amber-600 dark:text-amber-400">
                      Unlocked{" "}
                      {new Date(
                        ach.achievement.unlockedAt
                      ).toLocaleDateString()}
                    </p>
                  )}
                  {!ach.unlocked &&
                    ach.achievement?.progress !== undefined &&
                    ach.achievement?.target !== undefined && (
                      <div className="mt-2 space-y-1">
                        <Progress
                          value={
                            (ach.achievement.progress /
                              ach.achievement.target) *
                            100
                          }
                          className="h-1.5"
                        />
                        <p className="text-[10px] text-muted-foreground">
                          {ach.achievement.progress} / {ach.achievement.target}
                        </p>
                      </div>
                    )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
