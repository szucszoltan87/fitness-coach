"use client";

import { Slider } from "@/components/ui/slider";
import { RPE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface RPESliderProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

const RPE_EMOJIS: Record<number, string> = {
  1: "😊",
  2: "😊",
  3: "🙂",
  4: "🙂",
  5: "😐",
  6: "😐",
  7: "😣",
  8: "😰",
  9: "😫",
  10: "🤯",
};

export function RPESlider({ value, onChange, label }: RPESliderProps) {
  return (
    <div className="space-y-3">
      {label && (
        <label className="text-sm font-medium">{label}</label>
      )}

      <div className="flex flex-col items-center gap-2">
        <span className="text-4xl transition-all duration-200">
          {RPE_EMOJIS[value] || "😐"}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold tabular-nums bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent">
            {value}
          </span>
          <span className="text-sm text-muted-foreground">
            / 10
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          {RPE_LABELS[value] || ""}
        </span>
      </div>

      <div className="relative px-2">
        <div
          className="absolute inset-x-2 top-1/2 -translate-y-1/2 h-1.5 rounded-full"
          style={{
            background:
              "linear-gradient(to right, #22c55e, #eab308, #ef4444)",
          }}
        />
        <Slider
          value={[value]}
          onValueChange={([v]) => onChange(v)}
          min={1}
          max={10}
          step={1}
          className="relative"
        />
      </div>

      <div className="flex justify-between px-2 text-[10px] text-muted-foreground">
        <span>Very Light</span>
        <span>Maximum</span>
      </div>
    </div>
  );
}
