"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { personalize } from "@/lib/personalize";
import type { StockingConfig } from "@/lib/types";

interface StockingScreenProps {
  config: StockingConfig;
  visitorName: string;
  senderName: string;
  onNext: () => void;
}

export function StockingScreen({
  config,
  visitorName,
  senderName,
  onNext,
}: StockingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4 }}
      className="flex flex-1 flex-col items-center justify-between px-5 py-4 text-center"
    >
      <div className="w-full">
        <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-[27px]">
          {personalize(config.heading, visitorName, senderName)}
        </h2>

        {/* Glowing Golden Christmas Star & Decorated Pine Wreath */}
        <div className="relative mx-auto mt-2 flex w-full max-w-[240px] flex-col items-center">
          <motion.svg
            viewBox="0 0 180 175"
            className="h-36 w-36 drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)]"
            animate={{ scale: [1, 1.025, 1] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="wreathHalo" cx="50%" cy="48%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="90" cy="84" r="72" fill="url(#wreathHalo)" />

            {/* Outer & Inner Pine Wreath Rings */}
            <circle
              cx="90"
              cy="84"
              r="52"
              fill="none"
              stroke="#14532D"
              strokeWidth="22"
            />
            <circle
              cx="90"
              cy="84"
              r="52"
              fill="none"
              stroke="#16A34A"
              strokeWidth="12"
              strokeDasharray="10 7"
            />
            <circle
              cx="90"
              cy="84"
              r="52"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="1.8"
              strokeDasharray="3 9"
              opacity="0.75"
            />

            {/* Wreath Baubles & Berries */}
            <circle cx="46" cy="64" r="5" fill="#DC2626" />
            <circle cx="134" cy="64" r="5" fill="#F59E0B" />
            <circle cx="44" cy="102" r="5" fill="#FDE047" />
            <circle cx="136" cy="102" r="5" fill="#DC2626" />
            <circle cx="64" cy="39" r="4" fill="#FDE68A" />
            <circle cx="116" cy="39" r="4" fill="#EF4444" />

            {/* Glowing Golden Christmas Star in Center */}
            <path
              d="M90 46 L96 76 L126 84 L96 92 L90 122 L84 92 L54 84 L84 76 Z"
              fill="#FDE047"
              stroke="#F59E0B"
              strokeWidth="1.5"
              style={{
                filter: "drop-shadow(0 0 10px rgba(251, 191, 36, 0.9))",
              }}
            />
            <circle cx="90" cy="84" r="6" fill="#FFFBEB" />

            {/* Crimson Bow & Ribbon Name Banner at Bottom */}
            <path
              d="M90 132 C72 118, 58 128, 72 140 C80 146, 88 138, 90 132 Z"
              fill="#DC2626"
            />
            <path
              d="M90 132 C108 118, 122 128, 108 140 C100 146, 92 138, 90 132 Z"
              fill="#DC2626"
            />
            <circle cx="90" cy="133" r="5.5" fill="#F59E0B" />

            <rect
              x="44"
              y="142"
              width="92"
              height="24"
              rx="12"
              fill="#FFFBEB"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text
              x="90"
              y="158"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#991B1B"
            >
              {visitorName.slice(0, 12)}
            </text>
          </motion.svg>
        </div>
      </div>

      {/* Sequentially Animated Holiday Wish Pills */}
      <div className="my-3 flex w-full flex-col gap-2.5">
        {config.wishes.map((wish, idx) => (
          <motion.div
            key={wish.id || idx}
            initial={{ opacity: 0, x: idx % 2 === 0 ? -22 : 22, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
              delay: 0.16 + idx * 0.14,
              type: "spring",
              stiffness: 240,
              damping: 20,
            }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2.5 rounded-2xl border border-amber-200/20 bg-white/[0.07] px-4 py-3 text-left shadow-[0_8px_20px_rgba(0,0,0,0.22)] backdrop-blur-md"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <p className="text-sm font-medium leading-snug text-amber-50/95">
              {personalize(wish.text, visitorName, senderName)}
            </p>
          </motion.div>
        ))}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-[0_10px_28px_rgba(245,158,11,0.35)] transition hover:brightness-105 active:scale-[0.98]"
      >
        <span>Read Your Christmas Note</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
