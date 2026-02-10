"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
}

export function StepIndicator({
  currentStep,
  totalSteps,
  stepLabels,
}: StepIndicatorProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {Array.from({ length: totalSteps }, (_, i) => {
          const step = i + 1;
          const isCompleted = step < currentStep;
          const isCurrent = step === currentStep;

          return (
            <div key={step} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "size-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300",
                    isCompleted &&
                      "bg-gradient-to-br from-purple-500 to-pink-500 text-white",
                    isCurrent &&
                      "bg-gradient-to-br from-purple-500 to-pink-500 text-white ring-4 ring-purple-500/20",
                    !isCompleted &&
                      !isCurrent &&
                      "bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? <Check className="size-4" /> : step}
                </div>
                <span
                  className={cn(
                    "text-[10px] font-medium hidden sm:block whitespace-nowrap",
                    isCurrent
                      ? "text-purple-600 dark:text-purple-400"
                      : "text-muted-foreground"
                  )}
                >
                  {stepLabels[i]}
                </span>
              </div>
              {step < totalSteps && (
                <div
                  className={cn(
                    "h-0.5 flex-1 mx-2 rounded-full transition-colors duration-300",
                    isCompleted
                      ? "bg-gradient-to-r from-purple-500 to-pink-500"
                      : "bg-muted"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
