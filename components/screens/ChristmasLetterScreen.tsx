"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, FastForward, MailOpen } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { personalize } from "@/lib/personalize";
import type { LetterConfig } from "@/lib/types";

interface ChristmasLetterScreenProps {
  config: LetterConfig;
  visitorName: string;
  senderName: string;
  onNext: () => void;
}

export function ChristmasLetterScreen({
  config,
  visitorName,
  senderName,
  onNext,
}: ChristmasLetterScreenProps) {
  const [opened, setOpened] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const personalizedGreeting = useMemo(
    () => personalize(config.greeting, visitorName, senderName),
    [config.greeting, visitorName, senderName]
  );
  const personalizedBody = useMemo(
    () => personalize(config.body, visitorName, senderName),
    [config.body, visitorName, senderName]
  );
  const personalizedSignature = useMemo(
    () => personalize(config.signature, visitorName, senderName),
    [config.signature, visitorName, senderName]
  );

  const typingDone = opened && charCount >= personalizedBody.length;

  useEffect(() => {
    if (!opened) return;
    if (charCount >= personalizedBody.length) return;

    const speed = Math.max(10, Math.min(120, config.typingSpeed || 28));
    const timer = setTimeout(() => {
      setCharCount((prev) => Math.min(personalizedBody.length, prev + 1));
    }, speed);

    return () => clearTimeout(timer);
  }, [opened, charCount, personalizedBody, config.typingSpeed]);

  useEffect(() => {
    if (!opened || !scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTop =
      scrollContainerRef.current.scrollHeight;
  }, [charCount, opened]);

  const handleOpenEnvelope = () => {
    setOpened(true);
  };

  const handleSkip = () => {
    setCharCount(personalizedBody.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4 }}
      className="flex flex-1 flex-col items-center justify-center px-5 py-4 text-center"
    >
      <h2 className="mb-4 font-serif text-2xl font-bold text-amber-50 sm:text-[27px]">
        {personalize(config.heading, visitorName, senderName)}
      </h2>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="envelope"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05, y: -18 }}
            transition={{ duration: 0.35 }}
            className="flex w-full flex-col items-center py-6"
          >
            {/* Crimson Envelope with Golden Wax Seal */}
            <motion.button
              type="button"
              onClick={handleOpenEnvelope}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="group relative h-56 w-full max-w-[330px] overflow-hidden rounded-2xl border border-amber-300/35 bg-gradient-to-br from-[#991B1B] via-[#7F1D1D] to-[#581111] shadow-[0_24px_55px_rgba(0,0,0,0.5)] focus:outline-none"
              aria-label="Open Christmas letter envelope"
            >
              {/* Envelope Top Flap */}
              <svg
                viewBox="0 0 330 140"
                className="pointer-events-none absolute top-0 left-0 w-full"
                preserveAspectRatio="none"
              >
                <polygon
                  points="0,0 330,0 165,126"
                  fill="#B91C1C"
                  stroke="rgba(253, 230, 138, 0.35)"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Envelope Bottom Fold Lines */}
              <svg
                viewBox="0 0 330 224"
                className="pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <line
                  x1="0"
                  y1="224"
                  x2="132"
                  y2="112"
                  stroke="rgba(253, 230, 138, 0.22)"
                  strokeWidth="1.5"
                />
                <line
                  x1="330"
                  y1="224"
                  x2="198"
                  y2="112"
                  stroke="rgba(253, 230, 138, 0.22)"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Golden Star Wax Seal */}
              <div className="relative z-10 flex h-full flex-col items-center justify-center pt-5">
                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-amber-200/80 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-amber-950 shadow-[0_8px_24px_rgba(245,158,11,0.5)]"
                >
                  <svg
                    viewBox="0 0 64 64"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
                  >
                    <polygon
                      points="32,6 38,24 57,24 42,35 48,54 32,43 16,54 22,35 7,24 26,24"
                      fill="#451A03"
                    />
                  </svg>
                  <span className="relative text-[9px] font-bold uppercase tracking-widest">
                    To:
                  </span>
                  <span className="relative max-w-[64px] truncate font-serif text-sm font-bold">
                    {visitorName}
                  </span>
                </motion.div>

                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-black/30 px-3.5 py-1 text-xs font-medium text-amber-100/90 backdrop-blur-sm">
                  <MailOpen className="h-3.5 w-3.5 text-amber-300" />
                  {personalize(config.tapHint, visitorName, senderName)}
                </span>
              </div>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="stationery"
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
            className="flex w-full flex-col"
          >
            {/* Festive Parchment Letter Card */}
            <div className="relative rounded-3xl border-2 border-amber-300/45 bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] p-5 text-left text-stone-800 shadow-[0_24px_60px_rgba(0,0,0,0.48)]">
              <div className="mb-3 flex items-center justify-between border-b border-amber-900/15 pb-2.5">
                <span className="font-serif text-lg font-bold text-red-800">
                  {personalizedGreeting}
                </span>
                {!typingDone && (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-900/10 px-2.5 py-1 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-900/20"
                  >
                    <FastForward className="h-3 w-3" />
                    <span>Tap to skip</span>
                  </button>
                )}
              </div>

              <div
                ref={scrollContainerRef}
                className="letter-scroll h-[265px] overflow-y-auto pr-1"
              >
                <p className="whitespace-pre-line font-handwriting text-[23px] leading-[1.38] text-stone-800">
                  {personalizedBody.slice(0, charCount)}
                  {!typingDone && (
                    <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-red-700 align-middle" />
                  )}
                </p>

                {typingDone && (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="mt-5 font-handwriting text-2xl font-bold text-red-800"
                  >
                    {personalizedSignature}
                  </motion.p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!typingDone}
              onClick={onNext}
              className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold transition ${
                typingDone
                  ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-[0_10px_28px_rgba(245,158,11,0.35)] hover:brightness-105 active:scale-[0.98]"
                  : "cursor-not-allowed border border-white/10 bg-white/[0.06] text-slate-400"
              }`}
            >
              <span>Open Final Gift</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
