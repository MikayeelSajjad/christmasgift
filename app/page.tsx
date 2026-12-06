import {
  ChristmasPageEntry,
  type ChristmasSearchParams,
} from "@/components/ChristmasPageEntry";

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<ChristmasSearchParams>;
}) {
  return <ChristmasPageEntry searchParams={searchParams} />;
}
