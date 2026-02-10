"use client";

import { useSession } from "next-auth/react";
import { ProgressDashboard } from "@/components/progress/ProgressDashboard";

export default function ProgressPage() {
  const { data: session } = useSession();

  return (
    <div className="p-4 md:p-6">
      <ProgressDashboard userId={session?.user?.id || ""} />
    </div>
  );
}
