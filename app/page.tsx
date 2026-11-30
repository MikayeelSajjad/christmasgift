import { connection } from "next/server";
import { Suspense } from "react";
import { ChristmasExperience } from "@/components/ChristmasExperience";
import { getConfig } from "@/lib/db";
import { DEFAULT_CHRISTMAS_CONFIG } from "@/lib/defaultConfig";

async function ChristmasDataGate() {
  await connection();
  let config = DEFAULT_CHRISTMAS_CONFIG;
  try {
    config = await getConfig();
  } catch (error) {
    console.error("Failed to fetch initial Christmas config:", error);
  }
  return <ChristmasExperience initialConfig={config} />;
}

function ChristmasLoadingShell() {
  return (
    <div className="flex min-h-[100dvh] w-full justify-center bg-[#060f0c]">
      <div className="flex min-h-[100dvh] w-full max-w-[430px] flex-col items-center justify-center bg-[#0B1914] px-6 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
        <p className="mt-4 font-serif text-lg text-amber-100/80">
          Preparing North Pole Express...
        </p>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<ChristmasLoadingShell />}>
      <ChristmasDataGate />
    </Suspense>
  );
}
