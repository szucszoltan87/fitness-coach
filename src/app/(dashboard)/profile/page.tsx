"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  User,
  Scale,
  Target,
  Wrench,
  Calendar,
  Heart,
  Save,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CardSkeleton } from "@/components/shared/LoadingSkeleton";
import {
  GOAL_LABELS,
  EQUIPMENT_LABELS,
  EXPERIENCE_LABELS,
  DAY_LABELS,
} from "@/lib/constants";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ProfileSection {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}

function Section({ title, icon: Icon, children }: ProfileSection) {
  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-purple-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const [bodyLogOpen, setBodyLogOpen] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await fetch("/api/user/profile");
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated!");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });

  const bodyLogMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await fetch("/api/progress/body-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log body data");
      return res.json();
    },
    onSuccess: () => {
      setBodyLogOpen(false);
      toast.success("Body measurements logged!");
    },
    onError: () => {
      toast.error("Failed to log body data");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl p-4 md:p-6 space-y-4">
        <h1 className="text-2xl font-bold">Profile</h1>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6 space-y-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold"
      >
        Profile
      </motion.h1>

      <Section title="Personal Info" icon={User}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                defaultValue={profile?.name || ""}
                onBlur={(e) => updateMutation.mutate({ name: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                value={profile?.email || ""}
                disabled
                className="rounded-xl"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Age</Label>
              <Input
                type="number"
                defaultValue={profile?.age || ""}
                onBlur={(e) =>
                  updateMutation.mutate({
                    age: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <Input
                defaultValue={profile?.gender || ""}
                disabled
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Experience</Label>
              <div className="flex h-9 items-center">
                <Badge
                  variant="secondary"
                  className="bg-gradient-to-r from-purple-500/10 to-pink-500/10"
                >
                  {EXPERIENCE_LABELS[profile?.experienceLevel]?.label ||
                    profile?.experienceLevel ||
                    "Not set"}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Body Data" icon={Scale}>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                defaultValue={profile?.weightKg || ""}
                onBlur={(e) =>
                  updateMutation.mutate({
                    weightKg: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Height (cm)</Label>
              <Input
                type="number"
                defaultValue={profile?.heightCm || ""}
                onBlur={(e) =>
                  updateMutation.mutate({
                    heightCm: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Body Fat %</Label>
              <Input
                type="number"
                defaultValue={profile?.bodyFatPct || ""}
                onBlur={(e) =>
                  updateMutation.mutate({
                    bodyFatPct: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="rounded-xl"
              />
            </div>
          </div>
          <Dialog open={bodyLogOpen} onOpenChange={setBodyLogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="rounded-xl">
                <Plus className="mr-2 h-4 w-4" />
                Log Body Measurements
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Log Body Measurements</DialogTitle>
              </DialogHeader>
              <BodyLogForm
                onSubmit={(data) => bodyLogMutation.mutate(data)}
                isSubmitting={bodyLogMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </Section>

      <Section title="Goals" icon={Target}>
        <div className="flex flex-wrap gap-2">
          {(profile?.goals || []).map((goal: string) => (
            <Badge
              key={goal}
              className="rounded-full bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-3 py-1"
            >
              {GOAL_LABELS[goal]?.icon} {GOAL_LABELS[goal]?.label || goal}
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Equipment" icon={Wrench}>
        <div className="flex flex-wrap gap-2">
          {(profile?.equipment || []).map((eq: string) => (
            <Badge key={eq} variant="outline" className="rounded-full">
              {EQUIPMENT_LABELS[eq]?.label || eq}
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Schedule" icon={Calendar}>
        <div className="space-y-3">
          <div>
            <Label className="text-xs text-muted-foreground">
              Training Days
            </Label>
            <div className="mt-1 flex gap-2">
              {(profile?.preferredDays || []).map((day: string) => (
                <Badge key={day} variant="secondary" className="rounded-full">
                  {DAY_LABELS[day] || day}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>
              {profile?.trainingDaysPerWeek || 0} days/week
            </span>
            <span>
              {profile?.sessionDurationMin || 0} min/session
            </span>
          </div>
        </div>
      </Section>

      <Section title="Health" icon={Heart}>
        {profile?.healthConditions?.length > 0 ? (
          <div className="space-y-2">
            {profile.healthConditions.map(
              (
                condition: {
                  type: string;
                  description?: string;
                  severity: string;
                  bodyArea?: string;
                },
                idx: number
              ) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-xl border p-3"
                >
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full text-xs",
                      condition.severity === "SEVERE" &&
                        "border-red-500 text-red-500",
                      condition.severity === "MODERATE" &&
                        "border-orange-500 text-orange-500",
                      condition.severity === "MILD" &&
                        "border-yellow-500 text-yellow-500"
                    )}
                  >
                    {condition.severity}
                  </Badge>
                  <div>
                    <p className="text-sm font-medium">
                      {condition.type.replace(/_/g, " ")}
                    </p>
                    {condition.description && (
                      <p className="text-xs text-muted-foreground">
                        {condition.description}
                      </p>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No health conditions reported
          </p>
        )}
      </Section>
    </div>
  );
}

function BodyLogForm({
  onSubmit,
  isSubmitting,
}: {
  onSubmit: (data: Record<string, unknown>) => void;
  isSubmitting: boolean;
}) {
  const { register, handleSubmit } = useForm();

  const fields = [
    { name: "weightKg", label: "Weight (kg)" },
    { name: "bodyFatPct", label: "Body Fat %" },
    { name: "chestCm", label: "Chest (cm)" },
    { name: "waistCm", label: "Waist (cm)" },
    { name: "hipsCm", label: "Hips (cm)" },
    { name: "leftArmCm", label: "Left Arm (cm)" },
    { name: "rightArmCm", label: "Right Arm (cm)" },
    { name: "leftThighCm", label: "Left Thigh (cm)" },
    { name: "rightThighCm", label: "Right Thigh (cm)" },
    { name: "neckCm", label: "Neck (cm)" },
    { name: "shouldersCm", label: "Shoulders (cm)" },
    { name: "calfCm", label: "Calf (cm)" },
  ];

  return (
    <form
      onSubmit={handleSubmit((data) => {
        const cleaned: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(data)) {
          if (v !== "" && v !== undefined) {
            cleaned[k] = Number(v);
          }
        }
        onSubmit(cleaned);
      })}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-3">
        {fields.map((field) => (
          <div key={field.name} className="space-y-1">
            <Label className="text-xs">{field.label}</Label>
            <Input
              type="number"
              step="0.1"
              {...register(field.name)}
              className="rounded-lg h-9"
              placeholder="--"
            />
          </div>
        ))}
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Notes</Label>
        <Input {...register("notes")} className="rounded-lg" placeholder="Optional notes..." />
      </div>
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white"
      >
        <Save className="mr-2 h-4 w-4" />
        {isSubmitting ? "Saving..." : "Save Measurements"}
      </Button>
    </form>
  );
}
