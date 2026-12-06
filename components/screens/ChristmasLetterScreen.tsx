"use client";

import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, FastForward, MailOpen } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { TiltCard3D } from "@/components/TiltCard3D";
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
  const [flapOpening, setFlapOpening] = useState(false);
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
    if (flapOpening || opened) return;
    setFlapOpening(true);
    confetti({
      particleCount: 42,
      spread: 60,
      origin: { y: 0.56 },
      colors: ["#FDE047", "#F59E0B", "#FFFBEB", "#DC2626"],
    });
    setTimeout(() => {
      setOpened(true);
    }, 540);
  };

  const handleSkip = () => {
    setCharCount(personalizedBody.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: 14, scale: 0.94 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      exit={{ opacity: 0, rotateY: -14, scale: 0.94 }}
      transition={{ duration: 0.42 }}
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
            exit={{ opacity: 0, scale: 1.06, y: -18 }}
            transition={{ duration: 0.32 }}
            className="flex w-full flex-col items-center py-6"
          >
            {/* True 3D Levitating Crimson Envelope with Hinged Flap */}
            <TiltCard3D maxTilt={11} disabled={flapOpening}>
              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="group relative mx-auto block h-56 w-full max-w-[330px] cursor-pointer touch-manipulation select-none focus:outline-none active:scale-[0.98] transition-transform"
                aria-label="Open Christmas letter envelope"
              >
                <motion.div
                  animate={
                    flapOpening
                      ? { y: 12, rotateX: 8 }
                      : { y: [0, -7, 0], rotateX: [0, 2, 0] }
                  }
                  transition={{
                    duration: flapOpening ? 0.35 : 3.4,
                    repeat: flapOpening ? 0 : Infinity,
                    ease: "easeInOut",
                  }}
                  className="foil-sheen preserve-3d pointer-events-none relative h-full w-full overflow-hidden rounded-2xl border border-amber-300/45 bg-gradient-to-br from-[#991B1B] via-[#7F1D1D] to-[#581111] shadow-[0_34px_72px_rgba(0,0,0,0.68),0_0_32px_rgba(220,38,38,0.22)]"
                >
                {/* Inner Gold Foil Pocket Preview */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-2 h-24 rounded-t-xl bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A] opacity-90 shadow-inner"
                />

                {/* Envelope Front Pocket Overlay */}
                <svg
                  viewBox="0 0 330 224"
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full rounded-2xl"
                  preserveAspectRatio="none"
                >
                  <polygon
                    points="0,224 0,48 165,132 330,48 330,224"
                    fill="#881313"
                    stroke="rgba(253, 230, 138, 0.25)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="0"
                    y1="224"
                    x2="132"
                    y2="112"
                    stroke="rgba(253, 230, 138, 0.28)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="330"
                    y1="224"
                    x2="198"
                    y2="112"
                    stroke="rgba(253, 230, 138, 0.28)"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Hinged 3D Top Flap */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{ rotateX: flapOpening ? 168 : 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: "top center",
                    transformStyle: "preserve-3d",
                  }}
                  className="pointer-events-none absolute top-0 left-0 right-0 z-20 h-32"
                >
                  <svg
                    viewBox="0 0 330 140"
                    className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.4)]"
                    preserveAspectRatio="none"
                  >
                    <polygon
                      points="0,0 330,0 165,126"
                      fill="#B91C1C"
                      stroke="rgba(253, 230, 138, 0.4)"
                      strokeWidth="1.5"
                    />
                  </svg>
                </motion.div>

                {/* Raised 3D Golden Star Wax Seal */}
                <div className="relative z-30 flex h-full flex-col items-center justify-center pt-5">
                  <motion.div
                    animate={
                      flapOpening
                        ? { scale: 1.25, opacity: 0, y: -20 }
                        : { scale: [1, 1.06, 1], opacity: 1, y: 0 }
                    }
                    transition={{
                      duration: flapOpening ? 0.3 : 2.2,
                      repeat: flapOpening ? 0 : Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-amber-200/85 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-amber-950 shadow-[0_10px_28px_rgba(245,158,11,0.55),inset_0_2px_4px_rgba(255,255,255,0.65)]"
                  >
                    <svg
                      viewBox="0 0 64 64"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-22"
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

                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3.5 py-1 text-xs font-medium text-amber-100/95 backdrop-blur-sm">
                    <MailOpen className="h-3.5 w-3.5 text-amber-300" />
                    {personalize(config.tapHint, visitorName, senderName)}
                  </span>
                </div>
                </motion.div>
              </button>
            </TiltCard3D>
          </motion.div>
        ) : (
          <motion.div
            key="stationery"
            initial={{ opacity: 0, y: 95, rotateX: 32, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 165, damping: 18 }}
            className="flex w-full flex-col"
          >
            {/* 3D Tilt Parchment Letter Card */}
            <TiltCard3D maxTilt={5}>
              <div className="relative rounded-3xl border-2 border-amber-300/50 bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] p-5 text-left text-stone-800 shadow-[0_28px_65px_rgba(0,0,0,0.55)]">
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
                  className="letter-scroll h-[225px] overflow-y-auto pr-1 sm:h-[265px]"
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
            </TiltCard3D>

            <button
              type="button"
              disabled={!typingDone}
              onClick={onNext}
              className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold transition ${
                typingDone
                  ? "btn-3d-gold bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950"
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
