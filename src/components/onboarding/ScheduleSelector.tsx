"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { DAY_LABELS, SESSION_DURATIONS } from "@/lib/constants";
import { Slider } from "@/components/ui/slider";

interface ScheduleSelectorProps {
  preferredDays: string[];
  sessionDurationMin: number;
  onChange: (data: {
    preferredDays: string[];
    sessionDurationMin: number;
  }) => void;
}

export function ScheduleSelector({
  preferredDays,
  sessionDurationMin,
  onChange,
}: ScheduleSelectorProps) {
  function toggleDay(day: string) {
    const updated = preferredDays.includes(day)
      ? preferredDays.filter((d) => d !== day)
      : [...preferredDays, day];
    onChange({ preferredDays: updated, sessionDurationMin });
  }

  function handleDurationChange(values: number[]) {
    const index = values[0];
    onChange({
      preferredDays,
      sessionDurationMin: SESSION_DURATIONS[index],
    });
  }

  const durationIndex = SESSION_DURATIONS.indexOf(sessionDurationMin);

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Training schedule</h2>
        <p className="text-muted-foreground text-sm mt-1">
          When and how long do you want to train?
        </p>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Training Days</h3>
        <div className="flex gap-2 justify-center">
          {Object.entries(DAY_LABELS).map(([key, label]) => {
            const isSelected = preferredDays.includes(key);
            return (
              <motion.button
                key={key}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleDay(key)}
                className={cn(
                  "size-12 rounded-2xl text-sm font-semibold transition-all duration-200 border-2",
                  isSelected
                    ? "border-purple-500 bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-md shadow-purple-500/20"
                    : "border-muted text-muted-foreground hover:border-purple-300"
                )}
              >
                {label}
              </motion.button>
            );
          })}
        </div>
        {preferredDays.length > 0 && (
          <p className="text-center text-sm text-muted-foreground mt-2">
            {preferredDays.length} day{preferredDays.length !== 1 ? "s" : ""}{" "}
            per week
          </p>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Session Duration</h3>
        <div className="px-2">
          <Slider
            value={[durationIndex >= 0 ? durationIndex : 2]}
            min={0}
            max={SESSION_DURATIONS.length - 1}
            step={1}
            onValueChange={handleDurationChange}
          />
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            {SESSION_DURATIONS.map((d) => (
              <span key={d}>{d}m</span>
            ))}
          </div>
        </div>
        <p className="text-center text-lg font-bold mt-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          {sessionDurationMin} minutes
        </p>
      </div>
    </div>
  );
}
