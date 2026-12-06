import {
  ChristmasPageEntry,
  type ChristmasSearchParams,
} from "@/components/ChristmasPageEntry";

export default function EnglishHomePage({
  searchParams,
}: {
  searchParams: Promise<ChristmasSearchParams>;
}) {
  return <ChristmasPageEntry searchParams={searchParams} forcedLang="en" />;
}
