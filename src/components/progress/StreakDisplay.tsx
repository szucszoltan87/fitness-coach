"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { cn } from "@/lib/utils";
import {
  format,
  subDays,
  startOfDay,
  isSameDay,
  eachDayOfInterval,
} from "date-fns";

interface StreakDisplayProps {
  currentStreak: number;
  workoutDates: string[];
}

export function StreakDisplay({
  currentStreak,
  workoutDates,
}: StreakDisplayProps) {
  const calendarDays = useMemo(() => {
    const today = startOfDay(new Date());
    const start = subDays(today, 89);
    const days = eachDayOfInterval({ start, end: today });

    const workoutSet = new Set(
      workoutDates.map((d) => startOfDay(new Date(d)).toISOString())
    );

    return days.map((day) => ({
      date: day,
      hasWorkout: workoutSet.has(day.toISOString()),
      isToday: isSameDay(day, today),
    }));
  }, [workoutDates]);

  const weeks = useMemo(() => {
    const result: typeof calendarDays[] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      result.push(calendarDays.slice(i, i + 7));
    }
    return result;
  }, [calendarDays]);

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-base">Training Streak</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-center gap-3">
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="text-4xl"
          >
            🔥
          </motion.span>
          <div className="text-center">
            <p className="text-5xl font-black bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent">
              <AnimatedCounter value={currentStreak} />
            </p>
            <p className="text-sm text-muted-foreground">day streak</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{format(subDays(new Date(), 89), "MMM d")}</span>
            <span>Today</span>
          </div>
          <div className="flex gap-1 overflow-x-auto pb-1">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1">
                {week.map((day) => (
                  <motion.div
                    key={day.date.toISOString()}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      delay: weekIdx * 0.02,
                      type: "spring",
                      stiffness: 300,
                    }}
                    title={`${format(day.date, "MMM d, yyyy")}${day.hasWorkout ? " - Workout" : ""}`}
                    className={cn(
                      "h-3 w-3 rounded-sm transition-colors",
                      day.hasWorkout
                        ? "bg-green-500"
                        : "bg-muted",
                      day.isToday && "ring-2 ring-purple-500 ring-offset-1 ring-offset-background"
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 justify-end text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <div className="h-2.5 w-2.5 rounded-sm bg-muted" />
              No workout
            </span>
            <span className="flex items-center gap-1">
              <div className="h-2.5 w-2.5 rounded-sm bg-green-500" />
              Completed
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
