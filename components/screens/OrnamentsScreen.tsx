"use client";

import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Rotate3d, Sparkles } from "lucide-react";
import { useState } from "react";
import { ThreeChristmasTree } from "@/components/three/ThreeChristmasTree";
import { personalize } from "@/lib/personalize";
import type { OrnamentsConfig } from "@/lib/types";

interface OrnamentsScreenProps {
  config: OrnamentsConfig;
  visitorName: string;
  senderName: string;
  onNext: () => void;
}

export function OrnamentsScreen({
  config,
  visitorName,
  senderName,
  onNext,
}: OrnamentsScreenProps) {
  const [litIndices, setLitIndices] = useState<number[]>([]);

  const allLit = litIndices.length === 4;

  const handleTapOrnament = (index: number) => {
    setLitIndices((prev) => {
      if (prev.includes(index)) return prev;
      const next = [...prev, index];
      if (next.length === 4) {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.42 },
          colors: ["#FDE047", "#F59E0B", "#FFFFFF", "#34D399"],
        });
      }
      return next;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: 14, scale: 0.94 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      exit={{ opacity: 0, rotateY: -14, scale: 0.94 }}
      transition={{ duration: 0.42 }}
      className="flex flex-1 flex-col items-center justify-between px-5 py-3 text-center"
    >
      <div>
        <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-[27px]">
          {personalize(config.heading, visitorName, senderName)}
        </h2>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-amber-200/80">
          <Rotate3d className="h-3.5 w-3.5 text-amber-300" />
          <span>
            {allLit
              ? "The 3D tree is glowing! ✨"
              : `Drag to spin • Tap ornaments (${litIndices.length}/4 lit)`}
          </span>
        </p>
      </div>

      {/* Interactive 3D WebGL Christmas Tree */}
      <div className="relative flex w-full items-center justify-center">
        <ThreeChristmasTree
          litIndices={litIndices}
          onTapOrnament={handleTapOrnament}
        />
      </div>

      {/* Revealed Words Strip (also tappable as accessible ornament triggers) */}
      <div className="w-full space-y-3.5">
        <div className="flex min-h-[44px] flex-wrap items-center justify-center gap-2">
          {config.words.map((word, idx) => {
            const isLit = litIndices.includes(idx);
            const personalizedWord = personalize(word, visitorName, senderName);
            return (
              <AnimatePresence key={idx} mode="wait">
                {isLit ? (
                  <motion.span
                    key="lit"
                    initial={{ scale: 0.5, opacity: 0, rotateX: -45 }}
                    animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 18 }}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-300/45 bg-amber-400/20 px-3.5 py-1.5 text-sm font-semibold text-amber-100 shadow-[0_6px_18px_rgba(245,158,11,0.28)]"
                  >
                    {personalizedWord}
                  </motion.span>
                ) : (
                  <button
                    key="unlit"
                    type="button"
                    onClick={() => handleTapOrnament(idx)}
                    aria-label={`Light ornament ${idx + 1}`}
                    className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-slate-300/80 transition hover:border-amber-300/40 hover:bg-amber-400/10"
                  >
                    Tap #{idx + 1}
                  </button>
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
              ? "btn-3d-gold bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950"
              : "cursor-not-allowed border border-white/10 bg-white/[0.06] text-slate-400"
          }`}
        >
          {allLit ? (
            <>
              <span>Wipe the Winter Fog</span>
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
