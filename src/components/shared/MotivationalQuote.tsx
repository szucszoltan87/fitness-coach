"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const QUOTES = [
  { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
  { text: "Strength does not come from the body. It comes from the will.", author: "Unknown" },
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Success isn't always about greatness. It's about consistency.", author: "Dwayne Johnson" },
  { text: "Your body can stand almost anything. It's your mind you have to convince.", author: "Unknown" },
  { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Arnold Schwarzenegger" },
  { text: "Don't count the days. Make the days count.", author: "Muhammad Ali" },
  { text: "It never gets easier. You just get stronger.", author: "Unknown" },
  { text: "Fitness is not about being better than someone else. It's about being better than you used to be.", author: "Khloe Kardashian" },
  { text: "Take care of your body. It's the only place you have to live.", author: "Jim Rohn" },
];

interface MotivationalQuoteProps {
  className?: string;
}

export function MotivationalQuote({ className }: MotivationalQuoteProps) {
  const quote = useMemo(
    () => QUOTES[Math.floor(Math.random() * QUOTES.length)],
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className={cn(
        "rounded-2xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-orange-500/10 p-6",
        className
      )}
    >
      <p className="text-sm italic text-muted-foreground">
        &ldquo;{quote.text}&rdquo;
      </p>
      <p className="mt-2 text-xs font-medium text-muted-foreground/70">
        -- {quote.author}
      </p>
    </motion.div>
  );
}
