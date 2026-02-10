"use client";

import { usePathname } from "next/navigation";
import { Dumbbell } from "lucide-react";
import { StepIndicator } from "@/components/onboarding/StepIndicator";
import { APP_NAME } from "@/lib/constants";

const STEP_LABELS = [
  "Goals",
  "Body Data",
  "Health",
  "Equipment",
  "Schedule",
  "Experience",
];

const STEP_PATHS = [
  "/onboarding/goals",
  "/onboarding/body-data",
  "/onboarding/health",
  "/onboarding/equipment",
  "/onboarding/schedule",
  "/onboarding/experience",
];

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentIndex = STEP_PATHS.findIndex((p) => pathname.startsWith(p));
  const currentStep = currentIndex >= 0 ? currentIndex + 1 : 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-pink-50 dark:from-purple-950/20 dark:via-background dark:to-pink-950/20">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="size-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Dumbbell className="size-4 text-white" />
          </div>
          <span className="text-lg font-bold">{APP_NAME}</span>
        </div>

        <div className="mb-8">
          <StepIndicator
            currentStep={currentStep}
            totalSteps={6}
            stepLabels={STEP_LABELS}
          />
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
