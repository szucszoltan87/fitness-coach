"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import {
  Sun,
  Moon,
  Monitor,
  Link2,
  Unlink,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  const { data: notionStatus } = useQuery({
    queryKey: ["notion-status"],
    queryFn: async () => {
      const res = await fetch("/api/notion/status");
      if (!res.ok) return { connected: false };
      return res.json();
    },
  });

  const connectNotionMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/notion/connect", { method: "POST" });
      if (!res.ok) throw new Error("Failed to connect");
      const data = await res.json();
      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
    },
    onError: () => {
      toast.error("Failed to connect to Notion");
    },
  });

  const disconnectNotionMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/notion/connect", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to disconnect");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Notion disconnected");
    },
    onError: () => {
      toast.error("Failed to disconnect Notion");
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/user/profile", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete account");
      return res.json();
    },
    onSuccess: () => {
      window.location.href = "/";
    },
    onError: () => {
      toast.error("Failed to delete account");
    },
  });

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6 space-y-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold"
      >
        Settings
      </motion.h1>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base">Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {THEMES.map((t) => (
              <button
                key={t.value}
                onClick={() => setTheme(t.value)}
                className={cn(
                  "flex flex-1 flex-col items-center gap-2 rounded-xl border p-4 transition-all",
                  theme === t.value
                    ? "border-purple-500 bg-purple-500/5 ring-2 ring-purple-500/20"
                    : "hover:bg-muted/50"
                )}
              >
                <t.icon
                  className={cn(
                    "h-6 w-6",
                    theme === t.value
                      ? "text-purple-500"
                      : "text-muted-foreground"
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    theme === t.value
                      ? "text-purple-600 dark:text-purple-400"
                      : "text-muted-foreground"
                  )}
                >
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            Notion Integration
            {notionStatus?.connected ? (
              <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 rounded-full">
                Connected
              </Badge>
            ) : (
              <Badge variant="secondary" className="rounded-full">
                Not Connected
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {notionStatus?.connected
              ? "Your training plans are synced to Notion."
              : "Connect your Notion workspace to sync training plans automatically."}
          </p>
          {notionStatus?.connected ? (
            <Button
              variant="outline"
              onClick={() => disconnectNotionMutation.mutate()}
              disabled={disconnectNotionMutation.isPending}
              className="rounded-xl"
            >
              <Unlink className="mr-2 h-4 w-4" />
              Disconnect
            </Button>
          ) : (
            <Button
              onClick={() => connectNotionMutation.mutate()}
              disabled={connectNotionMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            >
              <Link2 className="mr-2 h-4 w-4" />
              Connect to Notion
            </Button>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Name</Label>
              <p className="text-sm font-medium">
                {session?.user?.name || "---"}
              </p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Email</Label>
              <p className="text-sm font-medium">
                {session?.user?.email || "---"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-red-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-red-500">
            <AlertTriangle className="h-4 w-4" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Once you delete your account, there is no going back. All your data
            will be permanently removed.
          </p>
          <Button
            variant="destructive"
            onClick={() => setDeleteDialogOpen(true)}
            className="rounded-xl"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Account
          </Button>
        </CardContent>
      </Card>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-red-500">
              Delete Account
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your
              account and remove all data.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>
              Type <strong>DELETE</strong> to confirm
            </Label>
            <Input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="rounded-xl"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setDeleteConfirm("");
              }}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteConfirm !== "DELETE" || deleteAccountMutation.isPending}
              onClick={() => deleteAccountMutation.mutate()}
              className="rounded-xl"
            >
              {deleteAccountMutation.isPending
                ? "Deleting..."
                : "Delete Account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
