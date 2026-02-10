"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BodyDataForm } from "@/components/onboarding/BodyDataForm";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface BodyData {
  weightKg?: number;
  heightCm?: number;
  age?: number;
  gender?: string;
  bodyFatPct?: number;
}

export default function BodyDataPage() {
  const router = useRouter();
  const [data, setData] = useState<BodyData>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("onboarding_body");
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });

  function handleNext() {
    sessionStorage.setItem("onboarding_body", JSON.stringify(data));
    router.push("/onboarding/health");
  }

  function handleBack() {
    sessionStorage.setItem("onboarding_body", JSON.stringify(data));
    router.push("/onboarding/goals");
  }

  return (
    <div className="space-y-6">
      <BodyDataForm data={data} onChange={setData} />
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
