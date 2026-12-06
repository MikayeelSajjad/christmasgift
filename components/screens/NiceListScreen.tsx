"use client";

import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Award, Fingerprint, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TiltCard3D } from "@/components/TiltCard3D";
import { personalize } from "@/lib/personalize";
import type { NiceListConfig } from "@/lib/types";

interface NiceListScreenProps {
  config: NiceListConfig;
  visitorName: string;
  senderName: string;
  onNext: () => void;
}

const HOLD_DURATION_MS = 1150;

export function NiceListScreen({
  config,
  visitorName,
  senderName,
  onNext,
}: NiceListScreenProps) {
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [verified, setVerified] = useState(false);
  const [hintText, setHintText] = useState("Press & hold to verify your spirit");

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const stopScanLoop = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopScanLoop();
  }, []);

  const triggerSuccess = () => {
    stopScanLoop();
    setScanning(false);
    setProgress(100);
    setVerified(true);

    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.58 },
      colors: ["#F59E0B", "#FDE68A", "#DC2626", "#FFFFFF", "#10B981"],
    });
  };

  const handlePointerDown = () => {
    if (verified) return;
    setScanning(true);
    setHintText("Checking Christmas spirit...");
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setProgress(pct);

      if (pct >= 100) {
        triggerSuccess();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    stopScanLoop();
    rafRef.current = requestAnimationFrame(tick);
  };

  const handlePointerUpOrLeave = () => {
    if (verified || !scanning) return;
    stopScanLoop();
    setScanning(false);
    if (progress < 100) {
      setProgress(0);
      setHintText("Keep holding for 1 second ✨");
    }
  };

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: 14, scale: 0.94 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      exit={{ opacity: 0, rotateY: -14, scale: 0.94 }}
      transition={{ duration: 0.42 }}
      className="flex flex-1 flex-col items-center justify-center px-5 py-6 text-center"
    >
      <AnimatePresence mode="wait">
        {!verified ? (
          <motion.div
            key="scanner"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, rotateX: 25, scale: 0.9 }}
            className="flex w-full flex-col items-center"
          >
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
              <Sparkles className="h-3 w-3" />
              Christmas Star Check
            </span>

            <h2 className="font-serif text-2xl font-bold leading-snug text-amber-50 sm:text-[28px]">
              {personalize(config.heading, visitorName, senderName)}
            </h2>

            <p className="mt-2 text-sm text-slate-300/80">{hintText}</p>

            {/* Interactive 3D Gyroscope Scanner Pad */}
            <div className="perspective-1200 relative my-8 flex items-center justify-center">
              <motion.div
                animate={{
                  scale: scanning ? [1, 1.28, 1] : [1, 1.1, 1],
                  opacity: scanning ? [0.55, 0.9, 0.55] : [0.24, 0.4, 0.24],
                }}
                transition={{ duration: scanning ? 0.65 : 2.2, repeat: Infinity }}
                className="absolute h-48 w-48 rounded-full bg-amber-400/25 blur-2xl"
              />

              {/* Pulsing Radar Scan Wave while Holding */}
              {scanning && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0.7 }}
                  animate={{ scale: 1.75, opacity: 0 }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: "easeOut" }}
                  className="pointer-events-none absolute h-36 w-36 rounded-full border-2 border-amber-300/60"
                />
              )}

              {/* 3 Counter-Rotating 3D Gyroscope Rings */}
              <motion.div
                animate={{ rotateZ: 360 }}
                transition={{
                  duration: scanning ? 3.5 : 14,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{ transform: "rotateX(62deg)" }}
                className="pointer-events-none absolute h-48 w-48 rounded-full border-2 border-dashed border-amber-300/40"
              />
              <motion.div
                animate={{ rotateZ: -360 }}
                transition={{
                  duration: scanning ? 2.8 : 11,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{ transform: "rotateY(62deg)" }}
                className="pointer-events-none absolute h-44 w-44 rounded-full border border-emerald-300/35"
              />
              <motion.div
                animate={{ rotateZ: 360 }}
                transition={{
                  duration: scanning ? 4.2 : 16,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="pointer-events-none absolute h-40 w-40 rounded-full border border-amber-400/25"
              />

              <motion.button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUpOrLeave}
                onPointerLeave={handlePointerUpOrLeave}
                onPointerCancel={handlePointerUpOrLeave}
                onContextMenu={(e) => e.preventDefault()}
                whileTap={{ scale: 0.93 }}
                animate={{
                  rotateX: scanning ? 8 : 0,
                }}
                aria-label="Hold to scan Christmas Spirit status"
                className="relative flex h-36 w-36 select-none touch-none items-center justify-center overflow-hidden rounded-full border-2 border-amber-300/40 bg-gradient-to-b from-white/[0.12] to-black/50 shadow-[0_18px_40px_rgba(0,0,0,0.6),0_0_40px_rgba(245,158,11,0.25),inset_0_2px_6px_rgba(255,255,255,0.2)] backdrop-blur-xl"
              >
                <svg
                  className="absolute inset-0 h-full w-full -rotate-90"
                  viewBox="0 0 128 128"
                >
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="var(--xmas-accent)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>

                {scanning && (
                  <motion.div
                    initial={{ top: "8%" }}
                    animate={{ top: ["8%", "86%", "8%"] }}
                    transition={{
                      duration: 0.9,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute left-3 right-3 h-1 rounded-full bg-amber-300 shadow-[0_0_16px_4px_rgba(251,191,36,0.95)]"
                  />
                )}

                <div className="relative flex flex-col items-center gap-1">
                  <Fingerprint
                    className={`h-14 w-14 transition-colors duration-200 ${
                      scanning
                        ? "text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]"
                        : "text-amber-100/85"
                    }`}
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-200/85">
                    {scanning ? `${Math.round(progress)}%` : "Hold"}
                  </span>
                </div>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="certificate"
            initial={{ opacity: 0, rotateY: 160, scale: 0.78, y: 20 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 17 }}
            className="w-full"
          >
            {/* 3D Tilt Holographic Gold Foil Certificate */}
            <TiltCard3D maxTilt={11}>
              <div className="foil-sheen relative overflow-hidden rounded-3xl border-2 border-amber-300/70 bg-gradient-to-b from-amber-500/28 via-amber-950/65 to-emerald-950/92 p-6 shadow-[0_30px_70px_rgba(0,0,0,0.6),0_0_50px_rgba(245,158,11,0.26)] backdrop-blur-xl">
                <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-amber-400/25 blur-2xl" />

                <motion.div
                  animate={{ rotateY: [0, 15, -15, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                  className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-amber-200/70 bg-gradient-to-br from-amber-300/35 to-amber-600/35 shadow-[0_8px_24px_rgba(245,158,11,0.45)]"
                >
                  <Award className="h-7 w-7 text-amber-200" />
                </motion.div>

                <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-300">
                  {personalize(config.badgeTitle, visitorName, senderName)}
                </div>

                <h3 className="text-gold-shimmer mt-2 font-serif text-3xl font-bold drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]">
                  {visitorName}
                </h3>

                <div className="mx-auto mt-3 inline-block rounded-full border border-emerald-300/40 bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold tracking-wider text-emerald-200 shadow-inner">
                  {personalize(config.scoreText, visitorName, senderName)}
                </div>

                <div className="my-5 h-px w-full bg-gradient-to-r from-transparent via-amber-300/45 to-transparent" />

                <p className="font-handwriting text-2xl leading-snug text-amber-100">
                  {personalize(config.note, visitorName, senderName)}
                </p>

                <div className="mt-5 flex items-center justify-between text-[11px] uppercase tracking-widest text-amber-200/70">
                  <span>December 25</span>
                  <span>Merry Christmas</span>
                </div>
              </div>
            </TiltCard3D>

            <button
              type="button"
              onClick={onNext}
              className="btn-3d-gold mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-6 py-3.5 text-base font-semibold text-slate-950"
            >
              <span>Light Up the Tree</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
