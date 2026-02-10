"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { SkipForward, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RestTimerProps {
  seconds: number;
  onComplete: () => void;
  autoStart?: boolean;
}

export function RestTimer({
  seconds: initialSeconds,
  onComplete,
  autoStart = true,
}: RestTimerProps) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0;
  const circumference = 2 * Math.PI * 45;
  const dashOffset = circumference * (1 - progress);

  const getColor = () => {
    if (progress > 0.5) return "text-green-500";
    if (progress > 0.2) return "text-yellow-500";
    return "text-red-500";
  };

  const cleanup = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
  }, []);

  useEffect(() => {
    if (isRunning && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            cleanup();
            setIsRunning(false);
            onComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return cleanup;
  }, [isRunning, remaining, onComplete, cleanup]);

  const handleAdjust = (delta: number) => {
    const newTotal = Math.max(0, totalSeconds + delta);
    const newRemaining = Math.max(0, remaining + delta);
    setTotalSeconds(newTotal);
    setRemaining(newRemaining);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center gap-4 py-6"
    >
      <p className="text-sm font-medium text-muted-foreground">Rest Timer</p>

      <div className="relative h-32 w-32">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            className="text-muted/30"
            strokeWidth="6"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            className={cn("transition-colors duration-500", getColor())}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("text-3xl font-bold tabular-nums", getColor())}>
            {formatTime(remaining)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleAdjust(-15)}
          className="rounded-xl"
        >
          <Minus className="mr-1 h-3 w-3" />
          15s
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleAdjust(15)}
          className="rounded-xl"
        >
          <Plus className="mr-1 h-3 w-3" />
          15s
        </Button>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          cleanup();
          setIsRunning(false);
          setRemaining(0);
          onComplete();
        }}
        className="text-muted-foreground rounded-xl"
      >
        <SkipForward className="mr-1 h-4 w-4" />
        Skip Rest
      </Button>
    </motion.div>
  );
}
