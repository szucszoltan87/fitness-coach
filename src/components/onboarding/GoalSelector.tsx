"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { GOAL_LABELS } from "@/lib/constants";

interface GoalSelectorProps {
  selected: string[];
  onChange: (goals: string[]) => void;
}

export function GoalSelector({ selected, onChange }: GoalSelectorProps) {
  function toggle(key: string) {
    if (selected.includes(key)) {
      onChange(selected.filter((g) => g !== key));
    } else {
      onChange([...selected, key]);
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">What are your goals?</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Select one or more goals to personalize your plan
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {Object.entries(GOAL_LABELS).map(([key, goal], index) => {
          const isSelected = selected.includes(key);
          return (
            <motion.button
              key={key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              type="button"
              onClick={() => toggle(key)}
              className={cn(
                "relative flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all duration-200",
                isSelected
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30 shadow-md shadow-purple-500/10"
                  : "border-muted hover:border-purple-300 hover:bg-muted/50"
              )}
            >
              <span className="text-2xl">{goal.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{goal.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {goal.description}
                </p>
              </div>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 size-5 rounded-full bg-purple-500 flex items-center justify-center"
                >
                  <Check className="size-3 text-white" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
