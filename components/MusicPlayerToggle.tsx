"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface MusicPlayerToggleProps {
  musicUrl: string;
  visible: boolean;
}

// Gentle holiday celesta notes (Hz) for built-in chime fallback when musicUrl is empty
const CHIME_NOTES = [
  523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.0,
];

export function MusicPlayerToggle({
  musicUrl,
  visible,
}: MusicPlayerToggleProps) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noteIdxRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  if (!visible) return null;

  const playChimeNote = (ctx: AudioContext, freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  };

  const toggle = async () => {
    const trimmedUrl = musicUrl.trim();

    if (trimmedUrl) {
      if (!audioRef.current) {
        const audio = new Audio(trimmedUrl);
        audio.loop = true;
        audio.volume = 0.45;
        audioRef.current = audio;
      }

      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setPlaying(true);
        } catch {
          setPlaying(false);
        }
      }
      return;
    }

    // Built-in gentle Web Audio music-box loop when no external audio URL is set
    if (playing) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setPlaying(false);
    } else {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        await audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      playChimeNote(ctx, CHIME_NOTES[noteIdxRef.current % CHIME_NOTES.length]);
      noteIdxRef.current += 1;

      timerRef.current = setInterval(() => {
        if (!audioCtxRef.current) return;
        playChimeNote(
          audioCtxRef.current,
          CHIME_NOTES[noteIdxRef.current % CHIME_NOTES.length]
        );
        noteIdxRef.current += 1;
      }, 680);

      setPlaying(true);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pause holiday music" : "Play holiday music"}
      title={playing ? "Mute holiday chime" : "Play holiday music"}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/35 text-amber-200 backdrop-blur-md transition hover:border-amber-400/50 hover:bg-black/50 active:scale-95"
    >
      {playing ? (
        <Volume2 className="h-4 w-4 text-amber-300" />
      ) : (
        <VolumeX className="h-4 w-4 text-slate-300/80" />
      )}
    </button>
  );
}
