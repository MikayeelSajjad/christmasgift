"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { ThreeWreath } from "@/components/three/ThreeWreath";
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
      initial={{ opacity: 0, rotateY: 14, scale: 0.94 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      exit={{ opacity: 0, rotateY: -14, scale: 0.94 }}
      transition={{ duration: 0.42 }}
      className="flex flex-1 flex-col items-center justify-between px-5 py-3 text-center"
    >
      <div className="w-full">
        <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-[27px]">
          {personalize(config.heading, visitorName, senderName)}
        </h2>

        {/* Interactive 3D WebGL Pine Wreath & Spinning Golden Star */}
        <ThreeWreath visitorName={visitorName} />
      </div>

      {/* 3D Cascading Flip-In Holiday Wish Cards */}
      <div className="perspective-1200 my-2.5 flex w-full flex-col gap-2">
        {config.wishes.map((wish, idx) => (
          <motion.div
            key={wish.id || idx}
            initial={{
              opacity: 0,
              rotateX: -48,
              rotateY: idx % 2 === 0 ? -10 : 10,
              y: 16,
              scale: 0.92,
            }}
            animate={{ opacity: 1, rotateX: 0, rotateY: 0, y: 0, scale: 1 }}
            transition={{
              delay: 0.1 + idx * 0.11,
              type: "spring",
              stiffness: 220,
              damping: 18,
            }}
            whileHover={{ scale: 1.025, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2.5 rounded-2xl border border-amber-200/25 bg-gradient-to-r from-white/[0.1] to-white/[0.04] px-4 py-2.5 text-left shadow-[0_10px_24px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.14)] backdrop-blur-md"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-300 shadow-inner">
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
        className="btn-3d-gold mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-6 py-3.5 text-base font-semibold text-slate-950"
      >
        <span>Read Your Christmas Note</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
