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
      {/* Festive Snow-Globe / North Pole Crest */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        className="relative mb-5"
      >
        <div
          className="absolute -inset-4 rounded-full blur-2xl opacity-35"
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
            <radialGradient id="globeSky" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#1E3A5F" />
              <stop offset="60%" stopColor="#0F2922" />
              <stop offset="100%" stopColor="#081511" />
            </radialGradient>
            <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Outer Glass Globe */}
          <circle
            cx="90"
            cy="78"
            r="60"
            fill="url(#globeSky)"
            stroke="url(#goldRim)"
            strokeWidth="3.5"
          />

          {/* Stars inside globe */}
          <circle cx="56" cy="48" r="1.5" fill="#FDE68A" opacity="0.9" />
          <circle cx="118" cy="44" r="1.8" fill="#FFFBEB" opacity="0.85" />
          <circle cx="72" cy="36" r="1.2" fill="#FDE68A" opacity="0.7" />
          <circle cx="130" cy="68" r="1.3" fill="#FFFBEB" opacity="0.75" />

          {/* Snowy Ground */}
          <path
            d="M36 104 Q90 92 144 104 A60 60 0 0 1 36 104 Z"
            fill="#F1F5F9"
          />

          {/* Little Pine Tree */}
          <polygon points="62,70 48,96 76,96" fill="#15803D" />
          <polygon points="62,56 51,78 73,78" fill="#16A34A" />
          <circle cx="62" cy="54" r="2.8" fill="#FBBF24" />

          {/* Cozy Cabin */}
          <rect x="84" y="76" width="32" height="24" rx="2" fill="#7C2D12" />
          <polygon points="80,78 100,60 120,78" fill="#DC2626" />
          <polygon points="83,76 100,61 117,76" fill="#F8FAFC" opacity="0.85" />
          <rect x="94" y="84" width="10" height="10" rx="1.5" fill="#FDE047" />
          <rect x="108" y="61" width="5" height="9" fill="#475569" />

          {/* Glass Highlight */}
          <path
            d="M46 58 A48 48 0 0 1 88 26"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Pedestal Base */}
          <path
            d="M48 134 H132 L140 154 H40 Z"
            fill="#7F1D1D"
            stroke="url(#goldRim)"
            strokeWidth="2.5"
          />
          <rect
            x="56"
            y="139"
            width="68"
            height="10"
            rx="3"
            fill="url(#goldRim)"
            opacity="0.9"
          />
          <text
            x="90"
            y="146.5"
            textAnchor="middle"
            fontSize="7"
            fontWeight="700"
            fill="#451A03"
            letterSpacing="1.2"
          >
            NORTH POLE
          </text>
        </svg>
      </motion.div>

      {/* North Pole Ticket Card */}
      <div className="w-full rounded-3xl border border-amber-300/20 bg-white/[0.06] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
          <Sparkles className="h-3 w-3" />
          <span>Special Delivery</span>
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
              placeholder="e.g. Sarah, Alex, Mia..."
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
