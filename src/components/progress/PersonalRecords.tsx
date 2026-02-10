"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, ArrowUpDown, Medal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PersonalRecord {
  exerciseName: string;
  bestWeightKg: number;
  bestReps: number;
  estimated1RM: number;
  date: string;
}

interface PersonalRecordsProps {
  records: PersonalRecord[];
}

type SortKey = "exerciseName" | "estimated1RM" | "date";

const MEDAL_COLORS = [
  "bg-gradient-to-r from-amber-400 to-yellow-500 text-white",
  "bg-gradient-to-r from-gray-300 to-gray-400 text-white",
  "bg-gradient-to-r from-orange-600 to-amber-700 text-white",
];

export function PersonalRecords({ records }: PersonalRecordsProps) {
  const [sortKey, setSortKey] = useState<SortKey>("estimated1RM");
  const [sortAsc, setSortAsc] = useState(false);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const sorted = [...records].sort((a, b) => {
    const multiplier = sortAsc ? 1 : -1;
    if (sortKey === "exerciseName") {
      return multiplier * a.exerciseName.localeCompare(b.exerciseName);
    }
    if (sortKey === "date") {
      return multiplier * (new Date(a.date).getTime() - new Date(b.date).getTime());
    }
    return multiplier * (a.estimated1RM - b.estimated1RM);
  });

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-5 w-5 text-amber-500" />
          Personal Records
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8">#</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("exerciseName")}
                  className="-ml-3 h-8"
                >
                  Exercise
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead className="text-right">Best Weight</TableHead>
              <TableHead className="text-right">Best Reps</TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("estimated1RM")}
                  className="-mr-3 h-8 ml-auto"
                >
                  Est. 1RM
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("date")}
                  className="-mr-3 h-8 ml-auto"
                >
                  Date
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((record, idx) => (
              <motion.tr
                key={record.exerciseName}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="border-b transition-colors hover:bg-muted/50"
              >
                <TableCell>
                  {idx < 3 ? (
                    <Badge
                      className={cn(
                        "h-6 w-6 items-center justify-center rounded-full p-0 text-xs",
                        MEDAL_COLORS[idx]
                      )}
                    >
                      {idx + 1}
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground pl-1.5">
                      {idx + 1}
                    </span>
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  {record.exerciseName}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {record.bestWeightKg} kg
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {record.bestReps}
                </TableCell>
                <TableCell className="text-right tabular-nums font-semibold">
                  {record.estimated1RM} kg
                </TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">
                  {format(new Date(record.date), "MMM d, yyyy")}
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
        {records.length === 0 && (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No personal records yet. Start training to set your first PR!
          </div>
        )}
      </CardContent>
    </Card>
  );
}
