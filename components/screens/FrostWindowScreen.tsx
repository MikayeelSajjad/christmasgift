"use client";

import { motion } from "framer-motion";
import { ArrowRight, Eraser, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TiltCard3D } from "@/components/TiltCard3D";
import { personalize } from "@/lib/personalize";
import type { FrostWindowConfig } from "@/lib/types";

interface FrostWindowScreenProps {
  config: FrostWindowConfig;
  visitorName: string;
  senderName: string;
  onNext: () => void;
}

function PakistaniDecemberNightSvg() {
  return (
    <svg
      viewBox="0 0 360 320"
      className="h-full w-full object-cover"
      aria-label="Cozy Pakistani December night with Christmas star, fairy lights, Christmas cake, and warm chai"
    >
      <defs>
        <linearGradient id="nightWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0A1914" />
          <stop offset="100%" stopColor="#142921" />
        </linearGradient>
        <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#07111E" />
          <stop offset="100%" stopColor="#122B3B" />
        </linearGradient>
        <radialGradient id="warmLampGlow" cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#D97706" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0A1914" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="360" height="320" fill="url(#nightWall)" />
      <rect width="360" height="320" fill="url(#warmLampGlow)" />

      {/* Arched Night Window with Starry Sky & Christmas Star */}
      <path
        d="M84 188 V92 A96 96 0 0 1 276 92 V188 Z"
        fill="url(#skyGradient)"
        stroke="#78350F"
        strokeWidth="6"
      />
      {/* Stars in December sky + Animated Shooting Star */}
      <circle cx="118" cy="78" r="1.5" fill="#FFFBEB" opacity="0.85" />
      <circle cx="144" cy="54" r="1.3" fill="#FDE68A" opacity="0.8" />
      <circle cx="232" cy="66" r="1.6" fill="#FFFBEB" opacity="0.85" />
      <circle cx="248" cy="108" r="1.4" fill="#FDE68A" opacity="0.75" />
      <circle cx="112" cy="134" r="1.4" fill="#FFFBEB" opacity="0.75" />
      <motion.line
        x1="108"
        y1="52"
        x2="132"
        y2="64"
        stroke="#FEF08A"
        strokeWidth="1.8"
        strokeLinecap="round"
        initial={{ x: -10, y: -6, opacity: 0 }}
        animate={{ x: [0, 125], y: [0, 52], opacity: [0, 0.95, 0] }}
        transition={{
          duration: 1.4,
          repeat: Infinity,
          repeatDelay: 4.5,
          ease: "easeOut",
        }}
      />

      {/* Glowing Golden Christmas Star outside window */}
      <motion.circle
        cx="180"
        cy="82"
        r="24"
        fill="rgba(251, 191, 36, 0.24)"
        animate={{ r: [22, 29, 22], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M180 54 L184 76 L206 82 L184 88 L180 112 L176 88 L154 82 L176 76 Z"
        fill="#FDE047"
        animate={{ scale: [0.96, 1.08, 0.96] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "180px 82px" }}
      />
      <circle cx="180" cy="82" r="4.5" fill="#FFFBEB" />

      {/* Window Silhouette Rooftops */}
      <path
        d="M87 185 V152 H126 V164 H172 V146 H214 V162 H246 V148 H273 V185 Z"
        fill="#0A1914"
        opacity="0.9"
      />
      <line
        x1="180"
        y1="26"
        x2="180"
        y2="188"
        stroke="#78350F"
        strokeWidth="4"
      />
      <line
        x1="84"
        y1="138"
        x2="276"
        y2="138"
        stroke="#78350F"
        strokeWidth="4"
      />

      {/* Draped Warm Fairy Lights Across Top */}
      <path
        d="M12 22 Q95 54 180 28 Q265 54 348 22"
        stroke="rgba(253, 230, 138, 0.45)"
        strokeWidth="1.6"
        fill="none"
      />
      {[
        { x: 40, y: 31, c: "#FDE047" },
        { x: 84, y: 39, c: "#EF4444" },
        { x: 132, y: 36, c: "#FBBF24" },
        { x: 180, y: 29, c: "#FEF3C7" },
        { x: 228, y: 36, c: "#10B981" },
        { x: 276, y: 39, c: "#F59E0B" },
        { x: 320, y: 31, c: "#FDE047" },
      ].map((b) => (
        <circle
          key={b.x}
          cx={b.x}
          cy={b.y + 4}
          r="4.2"
          fill={b.c}
          className="animate-twinkle"
        />
      ))}

      {/* Cozy Wooden Table */}
      <rect x="0" y="246" width="360" height="74" fill="#451A03" />
      <rect x="0" y="242" width="360" height="8" fill="#78350F" />

      {/* Festive Frosted Christmas Cake on Left-Center */}
      <ellipse cx="144" cy="252" rx="64" ry="11" fill="#E2E8F0" />
      <rect x="94" y="206" width="100" height="42" rx="8" fill="#5C2D0C" />
      {/* White Cream Frosting Drip */}
      <path
        d="M94 208 C94 198 194 198 194 208 V220 C184 228 176 216 166 223 C156 230 148 216 138 223 C128 230 120 216 110 222 C100 228 94 218 94 220 Z"
        fill="#FFFBEB"
      />
      {/* Cherries & Holly on Cake */}
      <circle cx="122" cy="202" r="4.5" fill="#DC2626" />
      <circle cx="144" cy="199" r="5" fill="#DC2626" />
      <circle cx="166" cy="202" r="4.5" fill="#DC2626" />
      <path d="M137 195 Q144 188 151 195" stroke="#15803D" strokeWidth="3" fill="none" />

      {/* Steaming Warm Cup of Chai on Right */}
      <path
        d="M276 226 C290 226 290 246 276 246"
        stroke="#F8FAFC"
        strokeWidth="4.5"
        fill="none"
      />
      <rect x="234" y="218" width="44" height="36" rx="8" fill="#F8FAFC" />
      <ellipse cx="256" cy="218" rx="22" ry="5.5" fill="#D97706" />
      <ellipse cx="256" cy="254" rx="32" ry="6" fill="#CBD5E1" />
      {/* Gentle Animated Chai Steam */}
      <motion.path
        d="M248 208 Q243 198 250 188"
        stroke="rgba(255,255,255,0.58)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        animate={{ y: [0, -8, -14], opacity: [0.2, 0.8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
      />
      <motion.path
        d="M262 208 Q267 196 260 185"
        stroke="rgba(255,255,255,0.58)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        animate={{ y: [0, -9, -15], opacity: [0.15, 0.75, 0] }}
        transition={{
          duration: 2.4,
          delay: 0.75,
          repeat: Infinity,
          ease: "easeOut",
        }}
      />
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

  const paintWinterFog = useCallback(() => {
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
    grad.addColorStop(0, "rgba(218, 232, 230, 0.96)");
    grad.addColorStop(0.5, "rgba(235, 243, 240, 0.94)");
    grad.addColorStop(1, "rgba(203, 224, 220, 0.96)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Soft misty winter fog texture
    for (let i = 0; i < 360; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const r = 1 + Math.random() * 3.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 2 === 0
          ? "rgba(255, 255, 255, 0.45)"
          : "rgba(186, 212, 206, 0.35)";
      ctx.fill();
    }

    ctx.fillStyle = "rgba(15, 45, 34, 0.55)";
    ctx.font = "600 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Rub gently to clear the fog ✨", width / 2, height / 2);
  }, []);

  useEffect(() => {
    paintWinterFog();
    const handleResize = () => {
      if (!revealed) paintWinterFog();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [paintWinterFog, revealed]);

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
    const step = 16;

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
      initial={{ opacity: 0, rotateY: 14, scale: 0.94 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      exit={{ opacity: 0, rotateY: -14, scale: 0.94 }}
      transition={{ duration: 0.42 }}
      className="flex flex-1 flex-col items-center justify-between px-5 py-4 text-center"
    >
      <div>
        <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-[27px]">
          {personalize(config.heading, visitorName, senderName)}
        </h2>
        <p className="mt-1 text-sm text-slate-300/85">
          {revealed
            ? "Warm December vibes revealed ✨"
            : personalize(config.hint, visitorName, senderName)}
        </p>
      </div>

      {/* 3D Beveled Misty December Window Frame */}
      <div className="relative my-3 w-full">
        <TiltCard3D disabled={!revealed} maxTilt={7}>
          <div
            ref={containerRef}
            className="relative h-[265px] w-full overflow-hidden rounded-3xl border-[5px] border-amber-900/85 bg-slate-900 shadow-[0_24px_55px_rgba(0,0,0,0.6),inset_0_0_24px_rgba(0,0,0,0.65)] ring-1 ring-amber-300/25 sm:h-[320px]"
          >
            {/* Subtle 3D Glass Reflection Glint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12]"
            />

            {/* Underlying Photo or Cozy Pakistani December Night SVG */}
            {config.revealImageUrl.trim() ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={config.revealImageUrl.trim()}
                alt={personalize(config.caption, visitorName, senderName)}
                className="h-full w-full object-cover"
              />
            ) : (
              <PakistaniDecemberNightSvg />
            )}

            {/* Winter Fog Canvas Overlay */}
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
                revealed
                  ? "pointer-events-none opacity-0"
                  : "cursor-crosshair opacity-100"
              }`}
            />

            {/* Clear All Helper Pill once 45% wiped */}
            {!revealed && wipedPct >= 45 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => setRevealed(true)}
                className="absolute bottom-3 right-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-slate-950/80 px-3.5 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-md transition hover:bg-slate-900"
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Clear All</span>
              </motion.button>
            )}
          </div>
          {/* 3D Wooden Window Sill */}
          <div className="mx-3 h-2.5 rounded-b-xl bg-gradient-to-b from-amber-800 to-amber-950 shadow-[0_8px_18px_rgba(0,0,0,0.5)]" />
        </TiltCard3D>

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
            ? "btn-3d-gold bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950"
            : "cursor-not-allowed border border-white/10 bg-white/[0.06] text-slate-400"
        }`}
      >
        {revealed ? (
          <>
            <span>Open Christmas Wishes</span>
            <ArrowRight className="h-4 w-4" />
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Wipe the fog to continue ({Math.min(100, wipedPct)}%)</span>
          </>
        )}
      </button>
    </motion.div>
  );
}
