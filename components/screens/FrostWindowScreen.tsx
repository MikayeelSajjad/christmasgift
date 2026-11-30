"use client";

import { motion } from "framer-motion";
import { ArrowRight, Eraser, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { personalize } from "@/lib/personalize";
import type { FrostWindowConfig } from "@/lib/types";

interface FrostWindowScreenProps {
  config: FrostWindowConfig;
  visitorName: string;
  senderName: string;
  onNext: () => void;
}

function CozyFireplaceSvg() {
  return (
    <svg
      viewBox="0 0 360 320"
      className="h-full w-full object-cover"
      aria-label="Cozy winter fireplace illustration"
    >
      <defs>
        <linearGradient id="cabinWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E1B18" />
          <stop offset="100%" stopColor="#2D1B14" />
        </linearGradient>
        <radialGradient id="hearthGlow" cx="50%" cy="68%" r="55%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#DC2626" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#1E1B18" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nightWindow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E3A5F" />
        </linearGradient>
      </defs>

      <rect width="360" height="320" fill="url(#cabinWall)" />
      <rect width="360" height="320" fill="url(#hearthGlow)" />

      {/* Moonlit Snowy Window on Left */}
      <rect
        x="26"
        y="34"
        width="104"
        height="112"
        rx="8"
        fill="url(#nightWindow)"
        stroke="#78350F"
        strokeWidth="6"
      />
      <circle cx="98" cy="60" r="11" fill="#FEF3C7" opacity="0.9" />
      <circle cx="52" cy="54" r="1.5" fill="#FFF" opacity="0.8" />
      <circle cx="74" cy="70" r="1.8" fill="#FFF" opacity="0.7" />
      <circle cx="44" cy="90" r="1.4" fill="#FFF" opacity="0.8" />
      <path d="M29 124 Q78 112 127 126 V143 H29 Z" fill="#E2E8F0" />
      <line x1="78" y1="34" x2="78" y2="146" stroke="#78350F" strokeWidth="4" />
      <line x1="26" y1="90" x2="130" y2="90" stroke="#78350F" strokeWidth="4" />

      {/* Mini Christmas Tree on Right */}
      <polygon points="295,92 252,190 338,190" fill="#14532D" />
      <polygon points="295,60 262,140 328,140" fill="#166534" />
      <rect x="287" y="190" width="16" height="26" fill="#5C2D0C" />
      <circle cx="295" cy="56" r="6" fill="#FBBF24" />
      <circle cx="282" cy="122" r="4" fill="#EF4444" />
      <circle cx="308" cy="146" r="4" fill="#F59E0B" />
      <circle cx="275" cy="166" r="4" fill="#38BDF8" />
      <circle cx="316" cy="172" r="4" fill="#FDE047" />

      {/* Brick Fireplace & Wooden Mantel */}
      <rect x="86" y="170" width="188" height="122" rx="6" fill="#57261C" />
      <rect x="74" y="156" width="212" height="18" rx="4" fill="#78350F" />

      {/* Garland on Mantel */}
      <path
        d="M84 172 Q128 190 180 174 Q232 190 276 172"
        stroke="#15803D"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="118" cy="180" r="3.5" fill="#FBBF24" />
      <circle cx="180" cy="175" r="3.5" fill="#EF4444" />
      <circle cx="242" cy="180" r="3.5" fill="#FBBF24" />

      {/* Firebox */}
      <path
        d="M124 292 V222 A56 56 0 0 1 236 222 V292 Z"
        fill="#1C1917"
      />
      {/* Logs */}
      <rect x="142" y="272" width="76" height="12" rx="6" fill="#5C2D0C" />
      <rect
        x="150"
        y="264"
        width="60"
        height="10"
        rx="5"
        fill="#451A03"
        transform="rotate(-8 180 269)"
      />

      {/* Animated Flames */}
      <path
        d="M180 206 C198 228 206 248 196 266 C190 276 170 276 164 266 C154 248 162 228 180 206 Z"
        fill="#EA580C"
        className="animate-pulse"
      />
      <path
        d="M180 222 C192 238 195 252 188 265 C184 272 176 272 172 265 C165 252 168 238 180 222 Z"
        fill="#FACC15"
      />

      {/* Floor Rug */}
      <rect x="20" y="290" width="320" height="30" fill="#3B1D12" />
      <ellipse cx="180" cy="304" rx="115" ry="12" fill="#991B1B" opacity="0.85" />
    </svg>
  );
}

export function FrostWindowScreen({
  config,
  visitorName,
  senderName,
  onNext,
}: FrostWindowScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastCheckRef = useRef(0);

  const [wipedPct, setWipedPct] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const paintFrost = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "rgba(219, 234, 254, 0.96)");
    grad.addColorStop(0.5, "rgba(241, 245, 249, 0.94)");
    grad.addColorStop(1, "rgba(191, 219, 254, 0.96)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle crystalline frost speckles
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const r = 0.8 + Math.random() * 2.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 2 === 0 ? "rgba(255,255,255,0.65)" : "rgba(147,197,253,0.45)";
      ctx.fill();
    }

    // Prompt watermark on frost
    ctx.fillStyle = "rgba(30, 58, 138, 0.42)";
    ctx.font = "600 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("❄️ Rub gently to clear frost ❄️", width / 2, height / 2);
  }, []);

  useEffect(() => {
    paintFrost();
    const handleResize = () => {
      if (!revealed) paintFrost();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [paintFrost, revealed]);

  const measureCleared = useCallback(() => {
    const now = performance.now();
    if (now - lastCheckRef.current < 120) return;
    lastCheckRef.current = now;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    if (!width || !height) return;

    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let sampled = 0;
    const step = 16; // sample every 4th pixel (4 * 4 bytes)

    for (let i = 3; i < data.length; i += step) {
      sampled += 1;
      if (data[i] < 45) cleared += 1;
    }

    const pct = sampled > 0 ? Math.round((cleared / sampled) * 100) : 0;
    setWipedPct(pct);
    if (pct >= 75) {
      setRevealed(true);
    }
  }, []);

  const eraseAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = "destination-out";
    const brushRadius = 30;
    const radial = ctx.createRadialGradient(x, y, 4, x, y, brushRadius);
    radial.addColorStop(0, "rgba(0,0,0,1)");
    radial.addColorStop(0.65, "rgba(0,0,0,0.85)");
    radial.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
    ctx.fill();

    measureCleared();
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
        <p className="mt-1 text-sm text-slate-300/85">
          {revealed
            ? "Warmth & cozy vibes revealed ✨"
            : personalize(config.hint, visitorName, senderName)}
        </p>
      </div>

      {/* Frost Window Frame */}
      <div className="relative my-3 w-full">
        <div
          ref={containerRef}
          className="relative h-[320px] w-full overflow-hidden rounded-3xl border-4 border-amber-900/70 bg-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        >
          {/* Underlying Photo or Cozy Animated Fireplace SVG */}
          {config.revealImageUrl.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.revealImageUrl.trim()}
              alt={personalize(config.caption, visitorName, senderName)}
              className="h-full w-full object-cover"
            />
          ) : (
            <CozyFireplaceSvg />
          )}

          {/* Frosted Glass Canvas Overlay */}
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              isDrawingRef.current = true;
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              eraseAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              eraseAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
            }}
            className={`absolute inset-0 z-10 h-full w-full touch-none select-none transition-opacity duration-700 ${
              revealed ? "pointer-events-none opacity-0" : "cursor-crosshair opacity-100"
            }`}
          />

          {/* Clear All Helper Pill once 45% wiped */}
          {!revealed && wipedPct >= 45 && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => setRevealed(true)}
              className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-slate-950/75 px-3.5 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-md transition hover:bg-slate-900"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </motion.button>
          )}
        </div>

        {/* Personalized Caption */}
        <motion.p
          animate={{ opacity: revealed ? 1 : 0.45 }}
          className="mt-3 font-handwriting text-2xl text-amber-200"
        >
          {personalize(config.caption, visitorName, senderName)}
        </motion.p>
      </div>

      <button
        type="button"
        disabled={!revealed}
        onClick={onNext}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold transition ${
          revealed
            ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-[0_10px_28px_rgba(245,158,11,0.35)] hover:brightness-105 active:scale-[0.98]"
            : "cursor-not-allowed border border-white/10 bg-white/[0.06] text-slate-400"
        }`}
      >
        {revealed ? (
          <>
            <span>Check Your Stocking</span>
            <ArrowRight className="h-4 w-4" />
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Wipe frost to continue ({Math.min(100, wipedPct)}%)</span>
          </>
        )}
      </button>
    </motion.div>
  );
}
