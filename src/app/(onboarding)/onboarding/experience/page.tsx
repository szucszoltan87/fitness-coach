"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ExperienceSelector } from "@/components/onboarding/ExperienceSelector";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function ExperiencePage() {
  const router = useRouter();
  const { update } = useSession();
  const [experience, setExperience] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("onboarding_experience") ?? "";
    }
    return "";
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleBack() {
    sessionStorage.setItem("onboarding_experience", experience);
    router.push("/onboarding/schedule");
  }

  async function handleSubmit() {
    if (!experience) {
      toast.error("Please select your experience level");
      return;
    }

    setIsSubmitting(true);

    try {
      const goals = JSON.parse(
        sessionStorage.getItem("onboarding_goals") ?? "[]"
      );
      const body = JSON.parse(
        sessionStorage.getItem("onboarding_body") ?? "{}"
      );
      const healthConditions = JSON.parse(
        sessionStorage.getItem("onboarding_health") ?? "[]"
      );
      const equipment = JSON.parse(
        sessionStorage.getItem("onboarding_equipment") ?? "[]"
      );
      const schedule = JSON.parse(
        sessionStorage.getItem("onboarding_schedule") ?? "{}"
      );

      const payload = {
        goals,
        weightKg: body.weightKg,
        heightCm: body.heightCm,
        age: body.age,
        gender: body.gender,
        bodyFatPct: body.bodyFatPct,
        healthConditions,
        equipment,
        preferredDays: schedule.preferredDays ?? [],
        sessionDurationMin: schedule.sessionDurationMin ?? 60,
        trainingDaysPerWeek: (schedule.preferredDays ?? []).length,
        experienceLevel: experience,
      };

      const res = await fetch("/api/user/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to save onboarding data");
      }

      // Clear session storage
      sessionStorage.removeItem("onboarding_goals");
      sessionStorage.removeItem("onboarding_body");
      sessionStorage.removeItem("onboarding_health");
      sessionStorage.removeItem("onboarding_equipment");
      sessionStorage.removeItem("onboarding_schedule");
      sessionStorage.removeItem("onboarding_experience");

      // Update NextAuth session to reflect onboarding completion
      await update();

      toast.success("Setup complete! Let's start training!");
      router.push("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <ExperienceSelector selected={experience} onChange={setExperience} />
      <div className="flex justify-between">
        <Button variant="ghost" onClick={handleBack} className="rounded-xl">
          <ArrowLeft className="size-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 px-6"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin mr-2" />
          ) : (
            <Sparkles className="size-4 mr-2" />
          )}
          Complete Setup
        </Button>
      </div>
    </div>
  );
}
