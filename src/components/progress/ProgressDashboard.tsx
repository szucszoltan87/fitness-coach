"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { WeightChart } from "./WeightChart";
import { StrengthChart } from "./StrengthChart";
import { VolumeChart } from "./VolumeChart";
import { PersonalRecords } from "./PersonalRecords";
import { StreakDisplay } from "./StreakDisplay";
import { ChartSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { BarChart3, Dumbbell, Scale, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProgressDashboardProps {
  userId: string;
}

const DATE_RANGES = [
  { label: "30d", value: 30 },
  { label: "90d", value: 90 },
  { label: "1y", value: 365 },
  { label: "All", value: 0 },
];

export function ProgressDashboard({ userId }: ProgressDashboardProps) {
  const [dateRange, setDateRange] = useState(90);
  const [selectedExercise, setSelectedExercise] = useState<string>("");

  const { data: progressData, isLoading } = useQuery({
    queryKey: ["progress", userId, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange > 0) params.set("days", dateRange.toString());
      const res = await fetch(`/api/progress/body-log?${params}`);
      if (!res.ok) throw new Error("Failed to fetch progress");
      return res.json();
    },
  });

  const { data: records } = useQuery({
    queryKey: ["personal-records", userId],
    queryFn: async () => {
      const res = await fetch("/api/progress/personal-records");
      if (!res.ok) throw new Error("Failed to fetch records");
      return res.json();
    },
  });

  const weightData = progressData?.weightHistory || [];
  const volumeData = progressData?.volumeHistory || [];
  const strengthData = progressData?.strengthHistory || [];
  const exerciseOptions = progressData?.exerciseNames || [];
  const streakData = progressData?.streak || { current: 0, workoutDates: [] };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Progress</h1>
        <div className="flex gap-1 rounded-xl bg-muted p-1">
          {DATE_RANGES.map((range) => (
            <button
              key={range.value}
              onClick={() => setDateRange(range.value)}
              className={cn(
                "rounded-lg px-3 py-1 text-xs font-medium transition-colors",
                dateRange === range.value
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg">
            <BarChart3 className="mr-1.5 h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="strength" className="rounded-lg">
            <Dumbbell className="mr-1.5 h-4 w-4" />
            Strength
          </TabsTrigger>
          <TabsTrigger value="body" className="rounded-lg">
            <Scale className="mr-1.5 h-4 w-4" />
            Body
          </TabsTrigger>
          <TabsTrigger value="records" className="rounded-lg">
            <Trophy className="mr-1.5 h-4 w-4" />
            Records
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {isLoading ? (
            <>
              <ChartSkeleton />
              <ChartSkeleton />
            </>
          ) : (
            <>
              <StreakDisplay
                currentStreak={streakData.current}
                workoutDates={streakData.workoutDates}
              />
              <VolumeChart data={volumeData} />
            </>
          )}
        </TabsContent>

        <TabsContent value="strength" className="space-y-4">
          {isLoading ? (
            <ChartSkeleton />
          ) : strengthData.length > 0 ? (
            <StrengthChart
              exerciseName={selectedExercise || exerciseOptions[0] || ""}
              data={strengthData}
              exerciseOptions={exerciseOptions}
              onExerciseChange={setSelectedExercise}
            />
          ) : (
            <EmptyState
              title="No strength data yet"
              description="Complete workouts to track your strength progression"
              icon={Dumbbell}
            />
          )}
        </TabsContent>

        <TabsContent value="body" className="space-y-4">
          {isLoading ? (
            <ChartSkeleton />
          ) : weightData.length > 0 ? (
            <WeightChart data={weightData} />
          ) : (
            <EmptyState
              title="No body data yet"
              description="Log your body measurements to track changes"
              icon={Scale}
            />
          )}
        </TabsContent>

        <TabsContent value="records">
          <PersonalRecords records={records?.records || []} />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
