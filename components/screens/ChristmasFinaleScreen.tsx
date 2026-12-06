"use client";

import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  Gift,
  HeartHandshake,
  Rotate3d,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  UserPlus,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { TiltCard3D } from "@/components/TiltCard3D";
import { ThreeGiftBox } from "@/components/three/ThreeGiftBox";
import { personalize } from "@/lib/personalize";
import type { FinaleConfig } from "@/lib/types";

interface ChristmasFinaleScreenProps {
  config: FinaleConfig;
  visitorName: string;
  senderName: string;
  onReplay: () => void;
  onResetName: () => void;
}

type ActiveActionPanel = "none" | "wish" | "reply";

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
  senderName,
  onReplay,
  onResetName,
}: ChristmasFinaleScreenProps) {
  const [openingBox, setOpeningBox] = useState(false);
  const [unwrapped, setUnwrapped] = useState(false);
  const [activePanel, setActivePanel] = useState<ActiveActionPanel>("none");

  const [wishText, setWishText] = useState("");
  const [sendingWish, setSendingWish] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);
  const [wishSent, setWishSent] = useState(false);

  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySent, setReplySent] = useState(false);

  const cleanSender = senderName.trim() || "Santa";
  const cleanVisitor = visitorName.trim() || "Friend";

  const handleUnwrap = () => {
    if (openingBox || unwrapped) return;
    setOpeningBox(true);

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

    setTimeout(() => {
      setUnwrapped(true);
    }, 520);
  };

  const handleSendWish = async (e: FormEvent) => {
    e.preventDefault();
    if (wishSent || sendingWish) return;

    const trimmed = wishText.trim();
    if (!trimmed) {
      setWishError("Please write your wish first.");
      return;
    }

    setSendingWish(true);
    setWishError(null);

    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName: cleanVisitor,
          senderName: cleanSender,
          wishText: trimmed,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };

      if (!res.ok) {
        setWishError(data.error || "Could not send your wish right now.");
        return;
      }

      setWishSent(true);
      setActivePanel("none");
      confetti({
        particleCount: 48,
        spread: 65,
        origin: { y: 0.68 },
        colors: ["#FDE047", "#F59E0B", "#FEF3C7", "#FFFFFF"],
      });
    } catch {
      setWishError("Network error while sending your wish.");
    } finally {
      setSendingWish(false);
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (replySent || sendingReply) return;

    const trimmed = replyMessage.trim();
    if (!trimmed) {
      setReplyError("Please write a short holiday message first.");
      return;
    }

    setSendingReply(true);
    setReplyError(null);

    try {
      const res = await fetch("/api/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName: cleanVisitor,
          senderName: cleanSender,
          message: trimmed,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };

      if (!res.ok) {
        setReplyError(data.error || "Could not send your reply right now.");
        return;
      }

      setReplySent(true);
      setActivePanel("none");
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.72 },
        colors: ["#F59E0B", "#FDE68A", "#FFFFFF", "#10B981"],
      });
    } catch {
      setReplyError("Network error while sending your reply.");
    } finally {
      setSendingReply(false);
    }
  };

  const mediaUrl = config.mediaUrl.trim();
  const ctaLabel = config.ctaLabel.trim();
  const ctaUrl = config.ctaUrl.trim();

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: 14, scale: 0.94 }}
      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
      exit={{ opacity: 0, rotateY: -14, scale: 0.94 }}
      transition={{ duration: 0.42 }}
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
            className="flex w-full flex-col items-center py-4"
          >
            <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-[28px]">
              {personalize(config.heading, cleanVisitor, cleanSender)}
            </h2>

            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-amber-200/85">
              <Rotate3d className="h-4 w-4 text-amber-300" />
              <span>
                {personalize(config.tapHint, cleanVisitor, cleanSender)}
              </span>
            </p>

            {/* Interactive 3D WebGL Gift Box */}
            <div className="relative mt-5 flex flex-col items-center">
              <div className="pointer-events-none absolute inset-2 rounded-full bg-amber-400/20 blur-2xl" />
              <ThreeGiftBox
                unwrapped={openingBox}
                onTapGift={handleUnwrap}
                ariaLabel={`Unwrap ${cleanVisitor}'s 3D present`}
              />
              <button
                type="button"
                onClick={handleUnwrap}
                className="btn-3d-crimson mt-2 rounded-full bg-gradient-to-r from-red-600 to-amber-500 px-5 py-2 text-xs font-semibold text-white"
              >
                Open {cleanVisitor}&apos;s Gift 🎁
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="unwrapped-finale"
            initial={{ opacity: 0, rotateX: -14, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="w-full space-y-3.5"
          >
            {/* 3D Tilt Surprise Card */}
            <TiltCard3D maxTilt={9}>
              <div className="foil-sheen relative overflow-hidden rounded-3xl border-2 border-amber-300/55 bg-gradient-to-b from-red-950/70 via-emerald-950/88 to-black/82 p-5 shadow-[0_30px_70px_rgba(0,0,0,0.65),0_0_40px_rgba(245,158,11,0.16)] backdrop-blur-xl">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/55 bg-amber-400/20 text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.4)]">
                  <Gift className="h-6 w-6" />
                </div>

                <h2 className="text-gold-shimmer font-serif text-3xl font-bold leading-tight">
                  {personalize(config.title, cleanVisitor, cleanSender)}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-200/90">
                  {personalize(config.message, cleanVisitor, cleanSender)}
                </p>

                {mediaUrl && (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-black/40">
                    {isVideoUrl(mediaUrl) ? (
                      <video
                        src={mediaUrl}
                        controls
                        playsInline
                        className="max-h-52 w-full object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={mediaUrl}
                        alt={personalize(
                          config.title,
                          cleanVisitor,
                          cleanSender
                        )}
                        className="max-h-52 w-full object-cover"
                      />
                    )}
                  </div>
                )}

                {ctaLabel && ctaUrl && (
                  <a
                    href={ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-5 py-3 text-sm font-semibold text-slate-950"
                  >
                    <span>
                      {personalize(ctaLabel, cleanVisitor, cleanSender)}
                    </span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </TiltCard3D>

            {/* Make a Wish Section */}
            <div className="rounded-3xl border border-amber-300/35 bg-gradient-to-b from-emerald-950/70 to-black/55 p-4 text-left shadow-[0_14px_38px_rgba(0,0,0,0.4)] backdrop-blur-xl">
              {wishSent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative flex flex-col items-center overflow-hidden py-2 text-center"
                >
                  <motion.div
                    animate={{ y: [0, -6, 0], rotate: [0, 8, -8, 0] }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/60 bg-amber-400/20 text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.45)]"
                  >
                    <Star className="h-5 w-5 fill-amber-300" />
                  </motion.div>
                  <p className="font-serif text-lg font-bold text-amber-50">
                    Your wish has been sent to the stars ✨
                  </p>
                  <p className="mt-1 text-xs text-amber-200/80">
                    May every blessing find its way to you, {cleanVisitor}.
                  </p>
                </motion.div>
              ) : activePanel !== "wish" ? (
                <button
                  type="button"
                  onClick={() => setActivePanel("wish")}
                  className="btn-3d-gold shimmer-btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 px-4 py-3 text-sm font-bold text-slate-950"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>✨ Make Your Christmas Wish</span>
                </button>
              ) : (
                <motion.form
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleSendWish}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-200">
                      Write your secret wish for this season &amp; the new
                      year...
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-400">
                      {wishText.length}/500
                    </span>
                  </div>

                  <textarea
                    rows={3}
                    maxLength={500}
                    value={wishText}
                    onChange={(e) => setWishText(e.target.value)}
                    placeholder="My Christmas wish..."
                    className="w-full rounded-2xl border border-amber-300/25 bg-black/40 px-3.5 py-2.5 text-base leading-relaxed text-white placeholder:text-slate-400/75 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25 sm:text-sm"
                  />

                  {wishError && (
                    <p className="text-xs font-medium text-red-300">
                      {wishError}
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePanel("none")}
                      className="rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.1]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={sendingWish}
                      className="btn-3d-gold inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {sendingWish ? "Sending..." : "Send Wish ✨"}
                      </span>
                    </button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Reply to {sender} Section */}
            <div className="rounded-3xl border border-amber-300/30 bg-white/[0.06] p-4 text-left shadow-[0_12px_36px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              {replySent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-2 text-center"
                >
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/20 text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <p className="font-serif text-lg font-bold text-amber-50">
                    Your reply has been sent to {cleanSender}! 🎄✨
                  </p>
                  <p className="mt-1 text-xs text-slate-300/80">
                    Thank you for sharing the holiday warmth, {cleanVisitor}.
                  </p>
                </motion.div>
              ) : activePanel !== "reply" ? (
                <button
                  type="button"
                  onClick={() => setActivePanel("reply")}
                  className="shimmer-btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-r from-amber-500/25 via-red-500/20 to-amber-500/25 px-4 py-3 text-sm font-semibold text-amber-100 shadow-[0_0_24px_rgba(245,158,11,0.2)] transition hover:border-amber-300/70 hover:brightness-110 active:scale-[0.98]"
                >
                  <HeartHandshake className="h-4 w-4 text-amber-300" />
                  <span>Write a Reply to {cleanSender} 💌</span>
                </button>
              ) : (
                <motion.form
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleSendReply}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-amber-200">
                      Replying as{" "}
                      <span className="text-white">{cleanVisitor}</span> to{" "}
                      <span className="text-amber-300">{cleanSender}</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {replyMessage.length}/1000
                    </span>
                  </div>

                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Write your Christmas wish or reply..."
                    className="w-full rounded-2xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-base leading-relaxed text-white placeholder:text-slate-400/75 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25 sm:text-sm"
                  />

                  {replyError && (
                    <p className="text-xs font-medium text-red-300">
                      {replyError}
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePanel("none")}
                      className="rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.1]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={sendingReply}
                      className="btn-3d-gold inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-4 py-2.5 text-xs font-semibold text-slate-950 disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {sendingReply ? "Sending..." : "Send Reply ✨"}
                      </span>
                    </button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Replay & Switch Visitor Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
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
