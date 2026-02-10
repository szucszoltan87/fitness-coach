"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain,
  TrendingUp,
  BookOpen,
  Trophy,
  ArrowRight,
  Dumbbell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Plans",
    description:
      "Get personalized weekly training plans crafted by AI based on your goals, equipment, and experience.",
    gradient: "from-purple-500 to-indigo-500",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description:
      "Log your workouts, track PRs, and see your strength gains over time with beautiful charts.",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: BookOpen,
    title: "Notion Sync",
    description:
      "Export your training plans directly to Notion for seamless integration with your workflow.",
    gradient: "from-orange-500 to-amber-500",
  },
  {
    icon: Trophy,
    title: "Achievements",
    description:
      "Unlock badges and milestones as you progress. Stay motivated with streaks and challenges.",
    gradient: "from-emerald-500 to-teal-500",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-purple-50 dark:to-purple-950/20 overflow-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Dumbbell className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold">{APP_NAME}</span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button
            asChild
            className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0"
          >
            <Link href="/register">Get Started</Link>
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-32 text-center relative">
        <div className="absolute top-10 left-10 size-72 bg-purple-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 size-72 bg-pink-400/20 rounded-full blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 dark:bg-purple-900/40 px-4 py-1.5 text-sm font-medium text-purple-700 dark:text-purple-300 mb-6">
            <Dumbbell className="size-4" />
            Powered by AI
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent">
            Your AI-Powered{" "}
            <br className="hidden sm:block" />
            Personal Trainer
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Personalized training plans that adapt to your goals, track your
            progress with precision, and keep you motivated every step of the
            way.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              asChild
              className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 px-8 h-12 text-base shadow-lg shadow-purple-500/25"
            >
              <Link href="/register">
                Get Started Free
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="rounded-full px-8 h-12 text-base"
            >
              <Link href="/login">I have an account</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 pb-32">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group relative rounded-2xl border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div
                className={`inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} mb-4`}
              >
                <feature.icon className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-3xl mx-auto px-6 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 p-px"
        >
          <div className="rounded-3xl bg-background/95 backdrop-blur p-10">
            <h2 className="text-3xl font-bold mb-3">
              Ready to transform your fitness?
            </h2>
            <p className="text-muted-foreground mb-6">
              Join now and get your first AI-generated plan in minutes.
            </p>
            <Button
              size="lg"
              asChild
              className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 px-8"
            >
              <Link href="/register">
                Start Training
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
