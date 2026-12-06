"use client";

import { AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { MusicPlayerToggle } from "@/components/MusicPlayerToggle";
import { StringLights } from "@/components/StringLights";
import { ThreeBackdrop } from "@/components/ThreeBackdrop";
import { CheckInScreen } from "@/components/screens/CheckInScreen";
import { ChristmasFinaleScreen } from "@/components/screens/ChristmasFinaleScreen";
import { ChristmasLetterScreen } from "@/components/screens/ChristmasLetterScreen";
import { FrostWindowScreen } from "@/components/screens/FrostWindowScreen";
import { NiceListScreen } from "@/components/screens/NiceListScreen";
import { OrnamentsScreen } from "@/components/screens/OrnamentsScreen";
import { StockingScreen } from "@/components/screens/StockingScreen";
import { applyVisitorAndSenderOverrides } from "@/lib/personalize";
import type { ChristmasConfig, LanguageMode } from "@/lib/types";

const VISITOR_NAME_KEY = "xmas_visitor_name";
const SENDER_NAME_KEY = "xmas_sender_name";
const LANG_MODE_KEY = "xmas_lang_mode";

function createSessionStore(storageKey: string, eventName: string) {
  return {
    subscribe(callback: () => void) {
      window.addEventListener("storage", callback);
      window.addEventListener(eventName, callback);
      return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(eventName, callback);
      };
    },
    getSnapshot(): string {
      try {
        return sessionStorage.getItem(storageKey)?.trim() ?? "";
      } catch {
        return "";
      }
    },
    getServerSnapshot(): string {
      return "";
    },
  };
}

const visitorStore = createSessionStore(VISITOR_NAME_KEY, "xmas-name-change");

interface ChristmasExperienceProps {
  initialConfig: ChristmasConfig;
  initialResolvedSender: string;
  initialLang: LanguageMode;
}

export function ChristmasExperience({
  initialConfig,
  initialResolvedSender,
  initialLang,
}: ChristmasExperienceProps) {
  const [baseConfig] = useState<ChristmasConfig>(initialConfig);
  const [step, setStep] = useState<number>(1);
  const [sessionId, setSessionId] = useState<number>(0);
  const [activeLang] = useState<LanguageMode>(initialLang);

  const visitorName = useSyncExternalStore(
    visitorStore.subscribe,
    visitorStore.getSnapshot,
    visitorStore.getServerSnapshot
  );

  // Always sync resolved sender and language mode to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(SENDER_NAME_KEY, initialResolvedSender);
      sessionStorage.setItem(LANG_MODE_KEY, activeLang);
      window.dispatchEvent(new Event("xmas-sender-change"));
    } catch {
      // ignore storage errors
    }
  }, [initialResolvedSender, activeLang]);

  const activeSender = initialResolvedSender;

  useEffect(() => {
    document.title = baseConfig.general.siteTitle;
  }, [baseConfig.general.siteTitle]);

  const { config } = useMemo(
    () =>
      applyVisitorAndSenderOverrides(
        baseConfig,
        visitorName,
        activeSender,
        activeLang
      ),
    [baseConfig, visitorName, activeSender, activeLang]
  );

  const handleCheckIn = (name: string) => {
    const clean = name.trim();
    try {
      sessionStorage.setItem(VISITOR_NAME_KEY, clean);
      window.dispatchEvent(new Event("xmas-name-change"));
    } catch {
      // ignore storage errors
    }
    setStep(2);
  };

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleReplay = () => {
    setSessionId((prev) => prev + 1);
    setStep(2);
  };

  const handleResetName = () => {
    try {
      sessionStorage.removeItem(VISITOR_NAME_KEY);
      window.dispatchEvent(new Event("xmas-name-change"));
    } catch {
      // ignore storage errors
    }
    setSessionId((prev) => prev + 1);
    setStep(1);
  };

  const themeVars = {
    "--xmas-primary": config.general.primaryColor || "#0B1914",
    "--xmas-accent": config.general.accentColor || "#F59E0B",
    "--xmas-crimson": config.general.crimsonColor || "#DC2626",
  } as CSSProperties;

  return (
    <div
      style={themeVars}
      className="relative flex min-h-[100dvh] w-full justify-center bg-[#060f0c]"
    >
      {/* Subtle outer desktop ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, rgba(245,158,11,0.16), transparent 55%), radial-gradient(circle at 20% 80%, rgba(220,38,38,0.14), transparent 50%)",
        }}
      />

      {/* Mobile-First Centered Frame */}
      <main
        className="relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden shadow-[0_0_90px_rgba(0,0,0,0.85)] sm:border-x sm:border-white/10"
        style={{
          background: `radial-gradient(circle at 50% 0%, rgba(245,158,11,0.18) 0%, transparent 45%), linear-gradient(180deg, var(--xmas-primary) 0%, #0D1F18 55%, #07120E 100%)`,
        }}
      >
        {/* Animated 3D Aurora Glows */}
        <div
          aria-hidden="true"
          className="animate-aurora pointer-events-none absolute -top-12 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-aurora pointer-events-none absolute bottom-12 -right-12 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl"
          style={{ animationDelay: "2.5s" }}
        />

        <ThreeBackdrop intensity={config.general.snowIntensity} />
        <StringLights />

        {/* Persistent Top Navigation Bar */}
        <header className="relative z-30 flex shrink-0 items-center justify-between px-4 pt-[max(2.6rem,calc(env(safe-area-inset-top)+2rem))] pb-2">
          <div className="w-20">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-xs font-medium text-amber-100 backdrop-blur-md transition hover:border-amber-300/40 hover:bg-black/55 active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            )}
          </div>

          {/* Step Dots */}
          <div
            aria-label={`Screen ${step} of 7`}
            className="flex items-center gap-1.5"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === step
                    ? "w-5 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                    : idx < step
                    ? "w-1.5 bg-amber-300/60"
                    : "w-1.5 bg-white/20"
                }`}
              />
            ))}
          </div>

          <div className="flex w-20 justify-end">
            <MusicPlayerToggle
              key={config.general.bgMusicUrl}
              musicUrl={config.general.bgMusicUrl}
              visible={config.general.showMusicToggle}
            />
          </div>
        </header>

        {/* Active Screen Stage (Scrollable on compact phones, 3D Perspective Container) */}
        <div className="perspective-1200 relative z-20 flex flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <CheckInScreen
                key={`step-1-${sessionId}`}
                config={config.checkIn}
                initialName={visitorName}
                senderName={activeSender}
                onSubmitName={handleCheckIn}
              />
            )}
            {step === 2 && (
              <NiceListScreen
                key={`step-2-${sessionId}`}
                config={config.niceList}
                visitorName={visitorName}
                senderName={activeSender}
                onNext={() => setStep(3)}
              />
            )}
            {step === 3 && (
              <OrnamentsScreen
                key={`step-3-${sessionId}`}
                config={config.ornaments}
                visitorName={visitorName}
                senderName={activeSender}
                onNext={() => setStep(4)}
              />
            )}
            {step === 4 && (
              <FrostWindowScreen
                key={`step-4-${sessionId}`}
                config={config.frostWindow}
                visitorName={visitorName}
                senderName={activeSender}
                onNext={() => setStep(5)}
              />
            )}
            {step === 5 && (
              <StockingScreen
                key={`step-5-${sessionId}`}
                config={config.stocking}
                visitorName={visitorName}
                senderName={activeSender}
                onNext={() => setStep(6)}
              />
            )}
            {step === 6 && (
              <ChristmasLetterScreen
                key={`step-6-${sessionId}`}
                config={config.letter}
                visitorName={visitorName}
                senderName={activeSender}
                onNext={() => setStep(7)}
              />
            )}
            {step === 7 && (
              <ChristmasFinaleScreen
                key={`step-7-${sessionId}`}
                config={config.finale}
                visitorName={visitorName}
                senderName={activeSender}
                onReplay={handleReplay}
                onResetName={handleResetName}
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
