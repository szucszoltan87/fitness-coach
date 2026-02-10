"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoalSelector } from "@/components/onboarding/GoalSelector";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function GoalsPage() {
  const router = useRouter();
  const [goals, setGoals] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("onboarding_goals");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  function handleNext() {
    if (goals.length === 0) {
      toast.error("Please select at least one goal");
      return;
    }
    sessionStorage.setItem("onboarding_goals", JSON.stringify(goals));
    router.push("/onboarding/body-data");
  }

  return (
    <div className="space-y-6">
      <GoalSelector selected={goals} onChange={setGoals} />
      <div className="flex justify-end">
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
