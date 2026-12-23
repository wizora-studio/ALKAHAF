"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Lock, Mail, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { ADMIN_BASE_PATH, adminHref } from "@/lib/admin-routes";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        user?: { name?: string };
      };

      if (!response.ok) {
        const msg = data.error || "Invalid email or password.";
        setErrorMsg(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      toast.success(`Welcome back, ${data.user?.name || "Admin"}!`);
      const params = new URLSearchParams(window.location.search);
      const nextParam = params.get("next");
      const safeTarget =
        nextParam && nextParam.startsWith(ADMIN_BASE_PATH)
          ? nextParam
          : adminHref("/workspace");
      window.location.href = safeTarget;
    } catch {
      const msg = "Network error while signing in. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-gradient-to-br from-[#1a0a05] via-[#2D1C13] to-[#120703]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto w-32 h-24 rounded-2xl bg-[#FCFBF8] px-3 py-2 shadow-xl border border-[#C5A059]/40 flex items-center justify-center">
            <Image
              src="/images/alkahaf-logo.png"
              alt="Al Kahaf Academy"
              width={128}
              height={93}
              className="object-contain w-full h-full"
              priority
            />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#FCFBF8] tracking-tight">
              Al Kahaf Academy
            </h1>
            <p className="text-sm text-[#C5A059] font-medium mt-1">
              Main Admin Panel &amp; Visual Page Builder
            </p>
          </div>
        </div>

        <div className="bg-[#FCFBF8] text-[#2D1C13] rounded-2xl border border-[#EAE3D6] shadow-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#2D1C13]">
              Administrator Sign In
            </h2>
            <p className="text-xs text-[#6B5E55] mt-1">
              Restricted area for authorized Al Kahaf Academy administrators only.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#2D1C13]"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#9D8D7F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@alkahafacademy.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EAE3D6] text-sm text-[#2D1C13] placeholder:text-[#9D8D7F] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#2D1C13]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9D8D7F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-white border border-[#EAE3D6] text-sm text-[#2D1C13] placeholder:text-[#9D8D7F] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9D8D7F] hover:text-[#2D1C13]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#2D1C13] hover:bg-[#1a0a05] text-[#FCFBF8] font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In to Choose Workspace</span>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-[#EAE3D6] flex items-center justify-between text-xs text-[#6B5E55]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 hover:text-[#2D1C13] font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </Link>
            <span>Protected Session</span>
          </div>
        </div>
      </div>
    </div>
  );
}
