"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BodyData {
  weightKg?: number;
  heightCm?: number;
  age?: number;
  gender?: string;
  bodyFatPct?: number;
}

interface BodyDataFormProps {
  data: BodyData;
  onChange: (data: BodyData) => void;
}

export function BodyDataForm({ data, onChange }: BodyDataFormProps) {
  function update(field: keyof BodyData, value: string) {
    if (field === "gender") {
      onChange({ ...data, gender: value || undefined });
      return;
    }
    const num = value ? Number(value) : undefined;
    onChange({ ...data, [field]: num });
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Tell us about yourself</h2>
        <p className="text-muted-foreground text-sm mt-1">
          This helps us create better plans (all fields optional)
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="weight">Weight (kg)</Label>
          <Input
            id="weight"
            type="number"
            placeholder="75"
            className="rounded-xl"
            value={data.weightKg ?? ""}
            onChange={(e) => update("weightKg", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="height">Height (cm)</Label>
          <Input
            id="height"
            type="number"
            placeholder="175"
            className="rounded-xl"
            value={data.heightCm ?? ""}
            onChange={(e) => update("heightCm", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="age">Age</Label>
          <Input
            id="age"
            type="number"
            placeholder="25"
            className="rounded-xl"
            value={data.age ?? ""}
            onChange={(e) => update("age", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bodyFat">Body Fat % (optional)</Label>
          <Input
            id="bodyFat"
            type="number"
            placeholder="15"
            className="rounded-xl"
            value={data.bodyFatPct ?? ""}
            onChange={(e) => update("bodyFatPct", e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Gender</Label>
        <Select
          value={data.gender ?? ""}
          onValueChange={(v) => update("gender", v)}
        >
          <SelectTrigger className="rounded-xl w-full">
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MALE">Male</SelectItem>
            <SelectItem value="FEMALE">Female</SelectItem>
            <SelectItem value="NON_BINARY">Non-binary</SelectItem>
            <SelectItem value="PREFER_NOT_TO_SAY">Prefer not to say</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
