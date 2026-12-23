"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { ADMIN_LOGIN_PATH } from "@/lib/admin-routes";

export default function WorkspaceLogoutButton() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        toast.error("Failed signing out");
        setLoggingOut(false);
        return;
      }
      toast.success("Signed out safely");
      router.push(ADMIN_LOGIN_PATH);
      router.refresh();
    } catch {
      toast.error("Failed signing out");
      setLoggingOut(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loggingOut}
      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-200 hover:text-white bg-red-500/12 hover:bg-red-500/25 border border-red-400/25 transition-colors cursor-pointer disabled:opacity-60"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span>{loggingOut ? "Signing out..." : "Logout"}</span>
    </button>
  );
}
