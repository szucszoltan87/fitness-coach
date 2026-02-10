"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  rotation: number;
  scale: number;
}

interface ConfettiContextType {
  fire: () => void;
}

const ConfettiContext = createContext<ConfettiContextType | null>(null);

const COLORS = [
  "#a855f7",
  "#ec4899",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#ef4444",
];

export function ConfettiProvider({ children }: { children: React.ReactNode }) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const counterRef = useRef(0);

  const fire = useCallback(() => {
    const newParticles: Particle[] = Array.from({ length: 40 }, () => {
      counterRef.current += 1;
      return {
        id: counterRef.current,
        x: Math.random() * 100,
        y: -10,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * 360,
        scale: 0.5 + Math.random() * 0.8,
      };
    });
    setParticles((prev) => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !newParticles.find((np) => np.id === p.id))
      );
    }, 3000);
  }, []);

  return (
    <ConfettiContext.Provider value={{ fire }}>
      {children}
      <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
        <AnimatePresence>
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{
                left: `${p.x}%`,
                top: "-5%",
                rotate: 0,
                scale: p.scale,
                opacity: 1,
              }}
              animate={{
                top: `${100 + Math.random() * 20}%`,
                left: `${p.x + (Math.random() - 0.5) * 30}%`,
                rotate: p.rotation + Math.random() * 720,
                opacity: 0,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2 + Math.random(), ease: "easeOut" }}
              className="absolute h-3 w-2 rounded-sm"
              style={{ backgroundColor: p.color }}
            />
          ))}
        </AnimatePresence>
      </div>
    </ConfettiContext.Provider>
  );
}

export function useConfetti() {
  const context = useContext(ConfettiContext);
  if (!context) {
    throw new Error("useConfetti must be used within a ConfettiProvider");
  }
  return context;
}
