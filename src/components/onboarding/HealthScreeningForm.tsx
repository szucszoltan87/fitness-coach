"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface HealthCondition {
  type: string;
  description?: string;
  severity: string;
  bodyArea?: string;
  isActive: boolean;
}

interface HealthScreeningFormProps {
  conditions: HealthCondition[];
  onChange: (conditions: HealthCondition[]) => void;
}

const CONDITION_TYPES = [
  { value: "INJURY", label: "Injury" },
  { value: "SURGERY", label: "Surgery" },
  { value: "PREGNANCY", label: "Pregnancy" },
  { value: "CHRONIC_CONDITION", label: "Chronic Condition" },
  { value: "MOBILITY_LIMITATION", label: "Mobility Limitation" },
  { value: "ALLERGY_MEDICAL", label: "Allergy / Medical" },
  { value: "OTHER", label: "Other" },
];

const SEVERITIES = [
  { value: "MILD", label: "Mild" },
  { value: "MODERATE", label: "Moderate" },
  { value: "SEVERE", label: "Severe" },
];

export function HealthScreeningForm({
  conditions,
  onChange,
}: HealthScreeningFormProps) {
  const hasConditions = conditions.length > 0;

  function toggleHasConditions(checked: boolean) {
    if (checked && conditions.length === 0) {
      addCondition();
    } else if (!checked) {
      onChange([]);
    }
  }

  function addCondition() {
    onChange([
      ...conditions,
      {
        type: "INJURY",
        description: "",
        severity: "MODERATE",
        bodyArea: "",
        isActive: true,
      },
    ]);
  }

  function removeCondition(index: number) {
    onChange(conditions.filter((_, i) => i !== index));
  }

  function updateCondition(
    index: number,
    field: keyof HealthCondition,
    value: string | boolean
  ) {
    const updated = conditions.map((c, i) =>
      i === index ? { ...c, [field]: value } : c
    );
    onChange(updated);
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Health screening</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Help us keep your workouts safe and effective
        </p>
      </div>

      <div className="flex items-center justify-between rounded-2xl border p-4">
        <div>
          <p className="font-medium text-sm">
            Do you have any health conditions?
          </p>
          <p className="text-xs text-muted-foreground">
            Injuries, surgeries, limitations, etc.
          </p>
        </div>
        <Switch
          checked={hasConditions}
          onCheckedChange={toggleHasConditions}
        />
      </div>

      <AnimatePresence>
        {hasConditions && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 overflow-hidden"
          >
            {conditions.map((condition, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="rounded-2xl border p-4 space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Condition {index + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCondition(index)}
                    className="size-8 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Type</Label>
                    <Select
                      value={condition.type}
                      onValueChange={(v) =>
                        updateCondition(index, "type", v)
                      }
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CONDITION_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Severity</Label>
                    <Select
                      value={condition.severity}
                      onValueChange={(v) =>
                        updateCondition(index, "severity", v)
                      }
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SEVERITIES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Body Area</Label>
                  <Input
                    placeholder="e.g., Left knee, Lower back"
                    className="rounded-xl"
                    value={condition.bodyArea ?? ""}
                    onChange={(e) =>
                      updateCondition(index, "bodyArea", e.target.value)
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Description (optional)</Label>
                  <Input
                    placeholder="Brief description of the condition"
                    className="rounded-xl"
                    value={condition.description ?? ""}
                    onChange={(e) =>
                      updateCondition(index, "description", e.target.value)
                    }
                  />
                </div>
              </motion.div>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={addCondition}
              className="w-full rounded-xl"
            >
              <Plus className="size-4 mr-2" />
              Add another condition
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
