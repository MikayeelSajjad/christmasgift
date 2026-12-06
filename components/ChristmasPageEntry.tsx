import { connection } from "next/server";
import { Suspense } from "react";
import { ChristmasExperience } from "@/components/ChristmasExperience";
import { getConfig } from "@/lib/db";
import { DEFAULT_CHRISTMAS_CONFIG } from "@/lib/defaultConfig";
import {
  resolveAllowedSender,
  resolveLanguageMode,
} from "@/lib/personalize";
import type { LanguageMode } from "@/lib/types";

export interface ChristmasSearchParams {
  from?: string | string[];
  lang?: string | string[];
}

interface ChristmasPageEntryProps {
  searchParams: Promise<ChristmasSearchParams>;
  forcedLang?: LanguageMode;
}

function extractFromParam(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 30);
}

async function ChristmasDataGate({
  searchParams,
  forcedLang,
}: ChristmasPageEntryProps) {
  await connection();
  const resolvedParams = await searchParams;
  const rawFrom = extractFromParam(resolvedParams?.from);
  const resolvedLang = forcedLang ?? resolveLanguageMode(resolvedParams?.lang);

  let config = DEFAULT_CHRISTMAS_CONFIG;
  try {
    config = await getConfig();
  } catch (error) {
    console.error("Failed to fetch initial Christmas config:", error);
  }

  const resolvedSender = resolveAllowedSender(
    rawFrom,
    config.general.allowedSenders,
    config.general.defaultSender || "Santa"
  );

  return (
    <ChristmasExperience
      initialConfig={config}
      initialResolvedSender={resolvedSender}
      initialLang={resolvedLang}
    />
  );
}

function ChristmasLoadingShell() {
  return (
    <div className="flex min-h-[100dvh] w-full justify-center bg-[#060f0c]">
      <div className="flex min-h-[100dvh] w-full max-w-[430px] flex-col items-center justify-center bg-[#0A1914] px-6 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
        <p className="mt-4 font-serif text-lg text-amber-100/80">
          Lighting the Christmas stars...
        </p>
      </div>
    </div>
  );
}

export function ChristmasPageEntry({
  searchParams,
  forcedLang,
}: ChristmasPageEntryProps) {
  return (
    <Suspense fallback={<ChristmasLoadingShell />}>
      <ChristmasDataGate searchParams={searchParams} forcedLang={forcedLang} />
    </Suspense>
  );
}
