"use client";

import { Eye, EyeOff, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

interface AdminLoginScreenProps {
  onSuccess: () => void;
}

export function AdminLoginScreen({ onSuccess }: AdminLoginScreenProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError("Please enter the admin password.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Invalid password.");
        return;
      }

      onSuccess();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center bg-gradient-to-b from-[#0B1914] via-[#07120E] to-[#050B09] px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 18%, rgba(245,158,11,0.16), transparent 50%), radial-gradient(circle at 80% 85%, rgba(220,38,38,0.12), transparent 45%)",
        }}
      />

      <div className="relative w-full max-w-md rounded-3xl border border-amber-300/25 bg-white/[0.05] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/40 bg-amber-500/15 text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.28)]">
          <Lock className="h-6 w-6" />
        </div>

        <div className="text-center">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
            <Sparkles className="h-3 w-3" />
            Christmas Control Room
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-amber-50">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-sm text-slate-300/80">
            Customize themes, messages, VIP surprises & visitor replies.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/85"
            >
              Admin Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password..."
                autoFocus
                className="w-full rounded-xl border border-white/15 bg-black/40 py-3 pl-4 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-200"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs font-medium text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_10px_26px_rgba(245,158,11,0.3)] transition hover:brightness-105 disabled:opacity-60"
          >
            {submitting ? "Verifying..." : "Unlock Admin Panel"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-amber-200/75 underline-offset-4 hover:text-amber-200 hover:underline"
          >
            ← Return to Live Christmas Experience
          </Link>
        </div>
      </div>
    </div>
  );
}
