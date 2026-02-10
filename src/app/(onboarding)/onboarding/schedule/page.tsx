"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ScheduleSelector } from "@/components/onboarding/ScheduleSelector";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function SchedulePage() {
  const router = useRouter();
  const [preferredDays, setPreferredDays] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("onboarding_schedule");
      if (saved) return JSON.parse(saved).preferredDays ?? [];
    }
    return [];
  });
  const [sessionDurationMin, setSessionDurationMin] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("onboarding_schedule");
      if (saved) return JSON.parse(saved).sessionDurationMin ?? 60;
    }
    return 60;
  });

  function handleChange(data: {
    preferredDays: string[];
    sessionDurationMin: number;
  }) {
    setPreferredDays(data.preferredDays);
    setSessionDurationMin(data.sessionDurationMin);
  }

  function handleNext() {
    if (preferredDays.length === 0) {
      toast.error("Please select at least one training day");
      return;
    }
    sessionStorage.setItem(
      "onboarding_schedule",
      JSON.stringify({ preferredDays, sessionDurationMin })
    );
    router.push("/onboarding/experience");
  }

  function handleBack() {
    sessionStorage.setItem(
      "onboarding_schedule",
      JSON.stringify({ preferredDays, sessionDurationMin })
    );
    router.push("/onboarding/equipment");
  }

  return (
    <div className="space-y-6">
      <ScheduleSelector
        preferredDays={preferredDays}
        sessionDurationMin={sessionDurationMin}
        onChange={handleChange}
      />
      <div className="flex justify-between">
        <Button variant="ghost" onClick={handleBack} className="rounded-xl">
          <ArrowLeft className="size-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 px-6"
        >
          Next
          <ArrowRight className="size-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
