"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RPE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SetData {
  setNumber: number;
  weightKg?: number;
  reps?: number;
  rpe?: number;
  isCompleted: boolean;
  isDropSet: boolean;
  isFailure: boolean;
}

interface SetRowProps {
  setNumber: number;
  targetReps?: string;
  previousWeight?: number;
  data: SetData;
  onChange: (data: SetData) => void;
}

export function SetRow({
  setNumber,
  targetReps,
  previousWeight,
  data,
  onChange,
}: SetRowProps) {
  const update = (partial: Partial<SetData>) =>
    onChange({ ...data, ...partial });

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: setNumber * 0.05 }}
      className={cn(
        "flex items-center gap-2 rounded-xl p-2 transition-colors",
        data.isCompleted
          ? "bg-green-500/5 border border-green-500/20"
          : "bg-muted/30"
      )}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
        {setNumber}
      </span>

      <div className="flex flex-1 items-center gap-2">
        <div className="flex-1 min-w-0">
          <Input
            type="number"
            placeholder={previousWeight ? `${previousWeight}` : "kg"}
            value={data.weightKg ?? ""}
            onChange={(e) =>
              update({ weightKg: e.target.value ? Number(e.target.value) : undefined })
            }
            className="h-8 rounded-lg text-center text-sm"
          />
          <p className="mt-0.5 text-[10px] text-center text-muted-foreground">
            Weight
          </p>
        </div>

        <div className="flex-1 min-w-0">
          <Input
            type="number"
            placeholder={targetReps || "reps"}
            value={data.reps ?? ""}
            onChange={(e) =>
              update({ reps: e.target.value ? Number(e.target.value) : undefined })
            }
            className="h-8 rounded-lg text-center text-sm"
          />
          <p className="mt-0.5 text-[10px] text-center text-muted-foreground">
            Reps
          </p>
        </div>

        <div className="w-20 shrink-0">
          <Select
            value={data.rpe?.toString() || ""}
            onValueChange={(val) => update({ rpe: val ? Number(val) : undefined })}
          >
            <SelectTrigger className="h-8 rounded-lg text-sm">
              <SelectValue placeholder="RPE" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(RPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {value} - {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-0.5 text-[10px] text-center text-muted-foreground">
            RPE
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant={data.isDropSet ? "default" : "ghost"}
          size="sm"
          className={cn(
            "h-7 px-1.5 text-[10px] rounded-lg",
            data.isDropSet &&
              "bg-orange-500 hover:bg-orange-600 text-white"
          )}
          onClick={() => update({ isDropSet: !data.isDropSet })}
        >
          Drop
        </Button>
        <Button
          variant={data.isFailure ? "default" : "ghost"}
          size="sm"
          className={cn(
            "h-7 px-1.5 text-[10px] rounded-lg",
            data.isFailure &&
              "bg-red-500 hover:bg-red-600 text-white"
          )}
          onClick={() => update({ isFailure: !data.isFailure })}
        >
          Fail
        </Button>
      </div>

      <div className="shrink-0">
        <Checkbox
          checked={data.isCompleted}
          onCheckedChange={(checked) =>
            update({ isCompleted: checked === true })
          }
          className={cn(
            "h-6 w-6 rounded-lg",
            data.isCompleted && "bg-green-500 border-green-500"
          )}
        />
        {data.isCompleted && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="pointer-events-none absolute"
          >
            <Check className="h-3 w-3 text-white" />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
