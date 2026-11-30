"use client";

import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { personalize } from "@/lib/personalize";
import type { OrnamentsConfig } from "@/lib/types";

interface OrnamentsScreenProps {
  config: OrnamentsConfig;
  visitorName: string;
  senderName: string;
  onNext: () => void;
}

const ORNAMENT_SPOTS = [
  { id: 0, x: 150, y: 122, color: "#EF4444", glow: "rgba(239, 68, 68, 0.9)" },
  { id: 1, x: 108, y: 174, color: "#F59E0B", glow: "rgba(245, 158, 11, 0.9)" },
  { id: 2, x: 192, y: 184, color: "#38BDF8", glow: "rgba(56, 189, 248, 0.9)" },
  { id: 3, x: 146, y: 234, color: "#EC4899", glow: "rgba(236, 72, 153, 0.9)" },
];

export function OrnamentsScreen({
  config,
  visitorName,
  senderName,
  onNext,
}: OrnamentsScreenProps) {
  const [litIndices, setLitIndices] = useState<number[]>([]);

  const allLit = litIndices.length === 4;

  const handleTapOrnament = (index: number) => {
    if (litIndices.includes(index)) return;
    const next = [...litIndices, index];
    setLitIndices(next);

    if (next.length === 4) {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.45 },
        colors: ["#FDE047", "#F59E0B", "#FFFFFF", "#34D399"],
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4 }}
      className="flex flex-1 flex-col items-center justify-between px-5 py-4 text-center"
    >
      <div>
        <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-[27px]">
          {personalize(config.heading, visitorName, senderName)}
        </h2>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-amber-200/75">
          {allLit
            ? "The tree is glowing! ✨"
            : `Tap all 4 ornaments (${litIndices.length}/4 lit)`}
        </p>
      </div>

      {/* Interactive SVG Christmas Tree */}
      <div className="relative my-2 flex w-full max-w-[320px] items-center justify-center">
        <svg
          viewBox="0 0 300 320"
          className="h-auto w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
        >
          <defs>
            <linearGradient id="treeTop" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
            <linearGradient id="treeMid" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="100%" stopColor="#0F3D22" />
            </linearGradient>
            <linearGradient id="treeBase" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#0A2E1A" />
            </linearGradient>
          </defs>

          {/* Star Aura when all 4 lit */}
          {allLit && (
            <circle
              cx="150"
              cy="34"
              r="30"
              fill="rgba(251, 191, 36, 0.32)"
              className="animate-pulse"
            />
          )}

          {/* Trunk */}
          <rect x="134" y="264" width="32" height="36" rx="5" fill="#78350F" />
          <ellipse
            cx="150"
            cy="302"
            rx="72"
            ry="10"
            fill="rgba(255,255,255,0.12)"
          />

          {/* Tree Boughs */}
          <polygon points="150,124 44,268 256,268" fill="url(#treeBase)" />
          <polygon points="150,82 62,205 238,205" fill="url(#treeMid)" />
          <polygon points="150,42 84,142 216,142" fill="url(#treeTop)" />

          {/* Gold Tinsel Garland */}
          <path
            d="M108 118 Q150 138 192 120"
            stroke="#FBBF24"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            fill="none"
            opacity={allLit ? 0.95 : 0.45}
          />
          <path
            d="M84 180 Q150 208 216 180"
            stroke="#FBBF24"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            fill="none"
            opacity={allLit ? 0.95 : 0.45}
          />
          <path
            d="M64 242 Q150 272 236 242"
            stroke="#FBBF24"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            fill="none"
            opacity={allLit ? 0.95 : 0.45}
          />

          {/* Top Tree Star */}
          <g
            style={{
              filter: allLit
                ? "drop-shadow(0 0 14px rgba(251,191,36,0.95))"
                : "none",
            }}
          >
            <polygon
              points="150,14 156,28 171,29 159,39 163,53 150,45 137,53 141,39 129,29 144,28"
              fill={allLit ? "#FDE047" : "#64748B"}
              stroke={allLit ? "#F59E0B" : "#94A3B8"}
              strokeWidth="1.5"
              className="transition-all duration-500"
            />
          </g>

          {/* 4 Interactive Ornaments */}
          {ORNAMENT_SPOTS.map((spot) => {
            const isLit = litIndices.includes(spot.id);
            return (
              <g
                key={spot.id}
                onClick={() => handleTapOrnament(spot.id)}
                role="button"
                tabIndex={0}
                aria-label={`Light ornament ${spot.id + 1}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleTapOrnament(spot.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                {/* Larger invisible hit area for touch comfort */}
                <circle cx={spot.x} cy={spot.y} r="24" fill="transparent" />

                {/* Ornament Cap */}
                <rect
                  x={spot.x - 4}
                  y={spot.y - 17}
                  width="8"
                  height="5"
                  rx="1"
                  fill="#FDE68A"
                />

                {/* Glow Halo */}
                {isLit && (
                  <circle
                    cx={spot.x}
                    cy={spot.y}
                    r="21"
                    fill={spot.glow}
                    opacity="0.35"
                  />
                )}

                {/* Ornament Bauble */}
                <circle
                  cx={spot.x}
                  cy={spot.y}
                  r="14"
                  fill={isLit ? spot.color : "#334155"}
                  stroke={isLit ? "#FFFBEB" : "rgba(255,255,255,0.35)"}
                  strokeWidth={isLit ? "2" : "1.5"}
                  style={{
                    filter: isLit ? `drop-shadow(0 0 10px ${spot.glow})` : "none",
                  }}
                />
                {/* Specular Shine */}
                <circle
                  cx={spot.x - 4}
                  cy={spot.y - 4}
                  r="3.2"
                  fill="rgba(255,255,255,0.65)"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Revealed Words Strip */}
      <div className="w-full space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2 min-h-[44px]">
          {config.words.map((word, idx) => {
            const isLit = litIndices.includes(idx);
            const personalizedWord = personalize(word, visitorName, senderName);
            return (
              <AnimatePresence key={idx}>
                {isLit ? (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0, y: 8 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 18 }}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-400/15 px-3.5 py-1.5 text-sm font-semibold text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.25)]"
                  >
                    {personalizedWord}
                  </motion.span>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-400/60">
                    •••
                  </span>
                )}
              </AnimatePresence>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!allLit}
          onClick={onNext}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold transition ${
            allLit
              ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-[0_10px_28px_rgba(245,158,11,0.35)] hover:brightness-105 active:scale-[0.98]"
              : "cursor-not-allowed border border-white/10 bg-white/[0.06] text-slate-400"
          }`}
        >
          {allLit ? (
            <>
              <span>Peek Through the Frost</span>
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Light all 4 ornaments to continue</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
