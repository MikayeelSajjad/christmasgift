"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { personalize } from "@/lib/personalize";
import type { CheckInConfig } from "@/lib/types";

interface CheckInScreenProps {
  config: CheckInConfig;
  initialName: string;
  senderName: string;
  onSubmitName: (name: string) => void;
}

export function CheckInScreen({
  config,
  initialName,
  senderName,
  onSubmitName,
}: CheckInScreenProps) {
  const [draftName, setDraftName] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const name = draftName ?? initialName;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    onSubmitName(trimmed);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="flex flex-1 flex-col items-center justify-center px-5 py-6 text-center"
    >
      {/* Glowing Golden Christmas Star & Fairy-Lights Crest */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        className="relative mb-5"
      >
        <div
          className="absolute -inset-5 rounded-full blur-2xl opacity-45"
          style={{
            background:
              "radial-gradient(circle, var(--xmas-accent) 0%, transparent 70%)",
          }}
        />
        <svg
          viewBox="0 0 180 180"
          className="relative h-36 w-36 drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="decemberSky" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#13382B" />
              <stop offset="65%" stopColor="#0A1914" />
              <stop offset="100%" stopColor="#06100C" />
            </radialGradient>
            <linearGradient id="starGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="48%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Outer Medallion Frame */}
          <circle
            cx="90"
            cy="90"
            r="68"
            fill="url(#decemberSky)"
            stroke="url(#starGold)"
            strokeWidth="3"
          />
          <circle
            cx="90"
            cy="90"
            r="60"
            fill="none"
            stroke="rgba(253, 230, 138, 0.25)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Starry Sky Dots */}
          <circle cx="52" cy="54" r="1.7" fill="#FEF08A" opacity="0.9" />
          <circle cx="128" cy="56" r="1.6" fill="#FEF3C7" opacity="0.85" />
          <circle cx="46" cy="96" r="1.4" fill="#FDE68A" opacity="0.7" />
          <circle cx="134" cy="98" r="1.5" fill="#FFFBEB" opacity="0.75" />
          <circle cx="64" cy="128" r="1.3" fill="#FDE68A" opacity="0.75" />
          <circle cx="118" cy="126" r="1.6" fill="#FEF08A" opacity="0.8" />

          {/* Radiant Star Halo */}
          <circle
            cx="90"
            cy="84"
            r="34"
            fill="rgba(245, 158, 11, 0.16)"
            className="animate-pulse"
          />

          {/* 8-Point Christmas Star Rays */}
          <path
            d="M90 30 L96 76 L142 84 L96 92 L90 144 L84 92 L38 84 L84 76 Z"
            fill="url(#starGold)"
            style={{
              filter: "drop-shadow(0 0 12px rgba(251, 191, 36, 0.85))",
            }}
          />
          <path
            d="M66 60 L90 77 L114 60 L97 84 L114 108 L90 91 L66 108 L83 84 Z"
            fill="#FEF08A"
            opacity="0.9"
          />
          <circle cx="90" cy="84" r="7" fill="#FFFBEB" />

          {/* Draped Fairy Lights Garland at Bottom of Crest */}
          <path
            d="M42 122 Q90 146 138 122"
            stroke="rgba(253, 230, 138, 0.5)"
            strokeWidth="1.5"
            fill="none"
          />
          <circle cx="56" cy="129" r="3" fill="#FDE047" />
          <circle cx="72" cy="134" r="3" fill="#EF4444" />
          <circle cx="90" cy="135" r="3.4" fill="#FBBF24" />
          <circle cx="108" cy="134" r="3" fill="#10B981" />
          <circle cx="124" cy="129" r="3" fill="#FDE047" />
        </svg>
      </motion.div>

      {/* Festive Invite Card */}
      <div className="w-full rounded-3xl border border-amber-300/20 bg-white/[0.06] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
          <Sparkles className="h-3 w-3" />
          <span>December Surprise</span>
        </div>

        <h1 className="font-serif text-3xl font-bold tracking-tight text-amber-50 sm:text-[34px]">
          {personalize(config.heading, name, senderName)}
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-200/80">
          {personalize(config.subtitle, name, senderName)}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <motion.div
            animate={shake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="text-left"
          >
            <label
              htmlFor="visitor-name"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-amber-200/80"
            >
              Your First Name
            </label>
            <input
              id="visitor-name"
              type="text"
              value={name}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="e.g. Zuni, Sneha, Mikayeel..."
              maxLength={40}
              autoComplete="given-name"
              className="w-full rounded-2xl border border-white/15 bg-black/35 px-4 py-3.5 text-base font-medium text-white placeholder:text-slate-400/70 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 transition"
            />
          </motion.div>

          <button
            type="submit"
            className="shimmer-btn relative w-full overflow-hidden rounded-2xl px-6 py-3.5 text-base font-semibold text-white shadow-[0_10px_28px_rgba(220,38,38,0.38)] transition hover:brightness-110 active:scale-[0.98]"
            style={{
              background:
                "linear-gradient(135deg, var(--xmas-crimson) 0%, #B91C1C 48%, var(--xmas-accent) 125%)",
            }}
          >
            {config.buttonText}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
