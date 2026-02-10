"use client";

import { motion } from "framer-motion";
import { Check, Dumbbell, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { EQUIPMENT_LABELS } from "@/lib/constants";

interface EquipmentSelectorProps {
  selected: string[];
  onChange: (equipment: string[]) => void;
}

export function EquipmentSelector({
  selected,
  onChange,
}: EquipmentSelectorProps) {
  const categories = Object.entries(EQUIPMENT_LABELS).reduce(
    (acc, [key, val]) => {
      if (!acc[val.category]) acc[val.category] = [];
      acc[val.category].push({ key, label: val.label });
      return acc;
    },
    {} as Record<string, { key: string; label: string }[]>
  );

  function toggle(key: string) {
    if (key === "BODYWEIGHT_ONLY") {
      onChange(["BODYWEIGHT_ONLY"]);
      return;
    }
    const without = selected.filter(
      (s) => s !== key && s !== "BODYWEIGHT_ONLY"
    );
    if (selected.includes(key)) {
      onChange(without);
    } else {
      onChange([...without, key]);
    }
  }

  function selectFullGym() {
    const allExceptBodyweight = Object.keys(EQUIPMENT_LABELS).filter(
      (k) => k !== "BODYWEIGHT_ONLY"
    );
    onChange(allExceptBodyweight);
  }

  function selectBodyweight() {
    onChange(["BODYWEIGHT_ONLY"]);
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Available equipment</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Select what you have access to
        </p>
      </div>

      <div className="flex gap-2 mb-4">
        <Button
          type="button"
          variant="outline"
          onClick={selectFullGym}
          className="flex-1 rounded-xl"
        >
          <Dumbbell className="size-4 mr-2" />
          Full Gym
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={selectBodyweight}
          className="flex-1 rounded-xl"
        >
          <User className="size-4 mr-2" />
          Bodyweight Only
        </Button>
      </div>

      <div className="space-y-5">
        {Object.entries(categories)
          .filter(([cat]) => cat !== "None")
          .map(([category, items]) => (
            <div key={category}>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                {category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => {
                  const isSelected = selected.includes(item.key);
                  return (
                    <motion.button
                      key={item.key}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggle(item.key)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium border transition-all duration-200",
                        isSelected
                          ? "border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300"
                          : "border-muted hover:border-purple-300 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {isSelected && <Check className="size-3" />}
                      {item.label}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
