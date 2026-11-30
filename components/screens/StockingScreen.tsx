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

        {/* Cozy Fireplace Stocking Illustration */}
        <div className="relative mx-auto mt-3 flex w-full max-w-[240px] flex-col items-center">
          <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-amber-900 via-amber-700 to-amber-900 shadow-lg" />
          <motion.svg
            viewBox="0 0 180 175"
            className="-mt-1 h-36 w-36 drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
            animate={{ rotate: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "90px 10px" }}
            aria-hidden="true"
          >
            {/* Hanging Loop */}
            <path
              d="M84 6 C84 -2, 96 -2, 96 6 V22 H84 Z"
              fill="#F59E0B"
            />
            {/* Stocking Body */}
            <path
              d="M60 28 H118 V96 C118 118, 146 118, 152 138 C157 156, 138 168, 114 164 L74 156 C56 152, 52 136, 56 114 Z"
              fill="#DC2626"
              stroke="#991B1B"
              strokeWidth="2.5"
            />
            {/* Heel & Toe Accent */}
            <path
              d="M126 116 C144 121, 154 134, 150 148 C144 160, 128 164, 118 160 C128 144, 130 130, 126 116 Z"
              fill="#15803D"
            />
            <path
              d="M58 100 C74 106, 78 124, 68 142 C58 134, 54 118, 58 100 Z"
              fill="#15803D"
            />
            {/* Knit Pattern Dots */}
            <circle cx="78" cy="74" r="3" fill="#FDE68A" opacity="0.85" />
            <circle cx="94" cy="74" r="3" fill="#FDE68A" opacity="0.85" />
            <circle cx="108" cy="74" r="3" fill="#FDE68A" opacity="0.85" />
            <circle cx="86" cy="90" r="3" fill="#FDE68A" opacity="0.85" />
            <circle cx="102" cy="90" r="3" fill="#FDE68A" opacity="0.85" />

            {/* Fluffy White Cuff */}
            <rect
              x="52"
              y="18"
              width="74"
              height="26"
              rx="11"
              fill="#F8FAFC"
              stroke="#E2E8F0"
              strokeWidth="2"
            />
            <text
              x="89"
              y="35"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#991B1B"
            >
              {visitorName.slice(0, 10)}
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
        <span>Continue</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
