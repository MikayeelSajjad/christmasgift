"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { TiltCard3D } from "@/components/TiltCard3D";
import { ThreeStarCrest } from "@/components/three/ThreeStarCrest";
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
      initial={{ opacity: 0, rotateY: 14, scale: 0.94 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      exit={{ opacity: 0, rotateY: -14, scale: 0.94 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="flex flex-1 flex-col items-center justify-center px-5 py-4 text-center"
    >
      {/* Interactive 3D Golden Bethlehem Star */}
      <ThreeStarCrest />

      {/* 3D Tilt Festive Invite Card */}
      <TiltCard3D maxTilt={8}>
        <div className="foil-sheen relative w-full overflow-hidden rounded-3xl border border-amber-300/30 bg-gradient-to-b from-white/[0.11] via-emerald-950/55 to-black/50 p-6 shadow-[0_30px_70px_rgba(0,0,0,0.6),0_0_40px_rgba(245,158,11,0.12)] backdrop-blur-xl">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200 shadow-[0_4px_14px_rgba(245,158,11,0.22)]">
            <Sparkles className="h-3 w-3 text-amber-300" />
            <span>December Surprise</span>
          </div>

          <h1 className="text-gold-shimmer font-serif text-3xl font-bold tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] sm:text-[35px]">
            {personalize(config.heading, name, senderName)}
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-200/85">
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
                placeholder="Type your first name..."
                maxLength={40}
                autoComplete="given-name"
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3.5 text-base font-medium text-white shadow-inner placeholder:text-slate-400/70 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 transition"
              />
            </motion.div>

            <button
              type="submit"
              className="btn-3d-crimson shimmer-btn relative w-full overflow-hidden rounded-2xl px-6 py-3.5 text-base font-semibold text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--xmas-crimson) 0%, #B91C1C 48%, var(--xmas-accent) 125%)",
              }}
            >
              {config.buttonText}
            </button>
          </form>
        </div>
      </TiltCard3D>
    </motion.div>
  );
}
