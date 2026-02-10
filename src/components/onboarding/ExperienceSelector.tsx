"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { EXPERIENCE_LABELS } from "@/lib/constants";

interface ExperienceSelectorProps {
  selected: string;
  onChange: (level: string) => void;
}

const ICONS: Record<string, string> = {
  BEGINNER: "🌱",
  INTERMEDIATE: "🔥",
  ADVANCED: "🏆",
};

export function ExperienceSelector({
  selected,
  onChange,
}: ExperienceSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Experience level</h2>
        <p className="text-muted-foreground text-sm mt-1">
          This helps us set the right intensity for you
        </p>
      </div>

      <div className="space-y-3">
        {Object.entries(EXPERIENCE_LABELS).map(([key, level], index) => {
          const isSelected = selected === key;
          return (
            <motion.button
              key={key}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onChange(key)}
              className={cn(
                "relative flex items-center gap-4 w-full rounded-2xl border-2 p-5 text-left transition-all duration-200",
                isSelected
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30 shadow-md shadow-purple-500/10"
                  : "border-muted hover:border-purple-300 hover:bg-muted/50"
              )}
            >
              <span className="text-3xl">{ICONS[key]}</span>
              <div className="flex-1">
                <p className="font-semibold">{level.label}</p>
                <p className="text-sm text-muted-foreground">
                  {level.description}
                </p>
              </div>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="size-6 rounded-full bg-purple-500 flex items-center justify-center"
                >
                  <Check className="size-4 text-white" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
