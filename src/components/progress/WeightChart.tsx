"use client";

import { Line, LineChart, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

interface WeightDataPoint {
  date: string;
  weightKg: number;
}

interface WeightChartProps {
  data: WeightDataPoint[];
}

const chartConfig: ChartConfig = {
  weightKg: {
    label: "Weight (kg)",
    color: "hsl(280, 80%, 60%)",
  },
};

export function WeightChart({ data }: WeightChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    dateLabel: format(new Date(d.date), "MMM d"),
  }));

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-base">Body Weight</CardTitle>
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
              dot={{ r: 4, fill: "var(--color-weightKg)" }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
