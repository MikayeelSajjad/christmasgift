"use client";

import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Gift, RotateCcw, UserPlus } from "lucide-react";
import { useState } from "react";
import { personalize } from "@/lib/personalize";
import type { FinaleConfig } from "@/lib/types";

interface ChristmasFinaleScreenProps {
  config: FinaleConfig;
  visitorName: string;
  onReplay: () => void;
  onResetName: () => void;
}

function isVideoUrl(url: string): boolean {
  const clean = url.trim();
  return (
    clean.startsWith("data:video/") ||
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(clean)
  );
}

export function ChristmasFinaleScreen({
  config,
  visitorName,
  onReplay,
  onResetName,
}: ChristmasFinaleScreenProps) {
  const [unwrapped, setUnwrapped] = useState(false);

  const handleUnwrap = () => {
    if (unwrapped) return;
    setUnwrapped(true);

    const colors = ["#DC2626", "#F59E0B", "#FFFFFF", "#FDE68A"];
    confetti({
      particleCount: 95,
      spread: 85,
      origin: { y: 0.55 },
      colors,
    });

    setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0.15, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 0.85, y: 0.65 },
        colors,
      });
    }, 220);
  };

  const mediaUrl = config.mediaUrl.trim();
  const ctaLabel = config.ctaLabel.trim();
  const ctaUrl = config.ctaUrl.trim();

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4 }}
      className="flex flex-1 flex-col items-center justify-center px-5 py-4 text-center"
    >
      <AnimatePresence mode="wait">
        {!unwrapped ? (
          <motion.div
            key="wrapped-gift"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.3 }}
            className="flex w-full flex-col items-center py-6"
          >
            <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-[28px]">
              {personalize(config.heading, visitorName)}
            </h2>

            <p className="mt-2 text-sm text-amber-200/80">
              {personalize(config.tapHint, visitorName)}
            </p>

            {/* Bouncing Gift Box */}
            <motion.button
              type="button"
              onClick={handleUnwrap}
              animate={{ y: [0, -10, 0], rotate: [0, -1.5, 1.5, 0] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              whileTap={{ scale: 0.92 }}
              className="relative mt-8 flex flex-col items-center focus:outline-none"
              aria-label={`Unwrap ${visitorName}'s present`}
            >
              <div className="absolute -inset-6 rounded-full bg-amber-400/20 blur-2xl" />

              <svg
                viewBox="0 0 200 200"
                className="relative h-48 w-48 drop-shadow-[0_24px_38px_rgba(0,0,0,0.5)]"
              >
                {/* Ribbon Bow */}
                <path
                  d="M100 54 C76 26, 46 38, 66 58 C78 68, 96 62, 100 54 Z"
                  fill="#F59E0B"
                  stroke="#FDE68A"
                  strokeWidth="2"
                />
                <path
                  d="M100 54 C124 26, 154 38, 134 58 C122 68, 104 62, 100 54 Z"
                  fill="#F59E0B"
                  stroke="#FDE68A"
                  strokeWidth="2"
                />
                <circle cx="100" cy="56" r="9" fill="#FDE047" />

                {/* Gift Lid */}
                <rect
                  x="30"
                  y="58"
                  width="140"
                  height="28"
                  rx="8"
                  fill="#DC2626"
                  stroke="#991B1B"
                  strokeWidth="2"
                />
                <rect x="90" y="58" width="20" height="28" fill="#F59E0B" />

                {/* Gift Box Body */}
                <rect
                  x="38"
                  y="86"
                  width="124"
                  height="90"
                  rx="10"
                  fill="#B91C1C"
                  stroke="#7F1D1D"
                  strokeWidth="2"
                />
                <rect x="90" y="86" width="20" height="90" fill="#F59E0B" />
                <rect x="38" y="122" width="124" height="16" fill="#F59E0B" />

                {/* Gift Tag */}
                <g transform="translate(116, 86) rotate(10)">
                  <rect
                    x="0"
                    y="0"
                    width="58"
                    height="32"
                    rx="6"
                    fill="#FFFBEB"
                    stroke="#D97706"
                    strokeWidth="2"
                  />
                  <text
                    x="29"
                    y="13"
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="700"
                    fill="#92400E"
                  >
                    FOR
                  </text>
                  <text
                    x="29"
                    y="25"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#991B1B"
                  >
                    {visitorName.slice(0, 9)}
                  </text>
                </g>
              </svg>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="unwrapped-finale"
            initial={{ opacity: 0, scale: 0.85, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 210, damping: 19 }}
            className="w-full"
          >
            <div className="relative overflow-hidden rounded-3xl border-2 border-amber-300/45 bg-gradient-to-b from-red-950/60 via-emerald-950/80 to-black/75 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/20 text-amber-300">
                <Gift className="h-6 w-6" />
              </div>

              <h2 className="font-serif text-3xl font-bold leading-tight text-amber-50">
                {personalize(config.title, visitorName)}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-200/90">
                {personalize(config.message, visitorName)}
              </p>

              {mediaUrl && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-black/40">
                  {isVideoUrl(mediaUrl) ? (
                    <video
                      src={mediaUrl}
                      controls
                      playsInline
                      className="max-h-56 w-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mediaUrl}
                      alt={personalize(config.title, visitorName)}
                      className="max-h-56 w-full object-cover"
                    />
                  )}
                </div>
              )}

              {ctaLabel && ctaUrl && (
                <a
                  href={ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:brightness-105"
                >
                  <span>{personalize(ctaLabel, visitorName)}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>

            {/* Replay & Switch Visitor Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-300/30 bg-white/[0.08] px-4 py-3 text-sm font-semibold text-amber-100 backdrop-blur-md transition hover:bg-white/[0.14] active:scale-[0.98]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Replay</span>
              </button>

              <button
                type="button"
                onClick={onResetName}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/35 px-4 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md transition hover:bg-black/55 active:scale-[0.98]"
              >
                <UserPlus className="h-4 w-4" />
                <span>Enter Another Name</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
