"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EquipmentSelector } from "@/components/onboarding/EquipmentSelector";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function EquipmentPage() {
  const router = useRouter();
  const [equipment, setEquipment] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("onboarding_equipment");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  function handleNext() {
    if (equipment.length === 0) {
      toast.error("Please select at least one equipment option");
      return;
    }
    sessionStorage.setItem("onboarding_equipment", JSON.stringify(equipment));
    router.push("/onboarding/schedule");
  }

  function handleBack() {
    sessionStorage.setItem("onboarding_equipment", JSON.stringify(equipment));
    router.push("/onboarding/health");
  }

  return (
    <div className="space-y-6">
      <EquipmentSelector selected={equipment} onChange={setEquipment} />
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
