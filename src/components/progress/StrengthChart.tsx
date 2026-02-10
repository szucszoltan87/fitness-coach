"use client";

import { useState } from "react";
import { Line, LineChart, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";

interface StrengthDataPoint {
  date: string;
  weightKg: number;
  estimated1RM?: number;
}

interface StrengthChartProps {
  exerciseName: string;
  data: StrengthDataPoint[];
  exerciseOptions?: string[];
  onExerciseChange?: (name: string) => void;
}

const chartConfig: ChartConfig = {
  weightKg: {
    label: "Weight (kg)",
    color: "hsl(280, 80%, 60%)",
  },
  estimated1RM: {
    label: "Est. 1RM (kg)",
    color: "hsl(330, 80%, 60%)",
  },
};

export function StrengthChart({
  exerciseName,
  data,
  exerciseOptions,
  onExerciseChange,
}: StrengthChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    dateLabel: format(new Date(d.date), "MMM d"),
  }));

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Strength Progress</CardTitle>
          {exerciseOptions && exerciseOptions.length > 0 && onExerciseChange && (
            <Select value={exerciseName} onValueChange={onExerciseChange}>
              <SelectTrigger className="w-48 rounded-xl">
                <SelectValue placeholder="Select exercise" />
              </SelectTrigger>
              <SelectContent>
                {exerciseOptions.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <LineChart data={formatted}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="dateLabel"
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              domain={["auto", "auto"]}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line
              type="monotone"
              dataKey="weightKg"
              stroke="var(--color-weightKg)"
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="estimated1RM"
              stroke="var(--color-estimated1RM)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
