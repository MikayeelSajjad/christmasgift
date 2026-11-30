import type { ChristmasConfig } from "./types";

export const DEFAULT_CHRISTMAS_CONFIG: ChristmasConfig = {
  general: {
    siteTitle: "North Pole Express • Christmas Surprise",
    defaultSender: "Santa",
    allowedSenders: ["Mikayeel", "Zuni", "Sneha", "Zuii"],
    primaryColor: "#0B1914",
    accentColor: "#F59E0B",
    crimsonColor: "#DC2626",
    bgMusicUrl: "",
    showMusicToggle: true,
    snowIntensity: 55,
  },
  checkIn: {
    heading: "North Pole Express",
    subtitle: "Enter your name to unwrap your Christmas surprise",
    buttonText: "Unwrap Magic ✨",
  },
  niceList: {
    heading: "Checking Santa's List for {name}...",
    badgeTitle: "OFFICIAL NICE LIST",
    scoreText: "99.9% NICE • 100% AWESOME",
    note: "Santa confirmed {name} deserves the best Christmas ever!",
  },
  ornaments: {
    heading: "Light up the tree, {name}",
    words: ["Wishing", "{name}", "Pure", "Magic ✨"],
  },
  frostWindow: {
    heading: "Wipe the frost away, {name}",
    hint: "Rub the frosty glass with your finger",
    revealImageUrl: "",
    caption: "Warmest holiday vibes to you, {name}! ❄️",
  },
  stocking: {
    heading: "Holiday Wishes for {name} 🧦",
    wishes: [
      { id: "wish-1", text: "May your days be merry & bright, {name} ✨" },
      { id: "wish-2", text: "Hot cocoa & good vibes only ☕" },
      { id: "wish-3", text: "So glad to have you in my life, {name} 🎄" },
      { id: "wish-4", text: "Cozy blankets & endless laughter, {name} 🕯️" },
      { id: "wish-5", text: "Peace, joy & sparkling memories ahead 🌟" },
      { id: "wish-6", text: "Here's to a magical new year, {name} 🎁" },
    ],
  },
  letter: {
    heading: "A Christmas Note for {name}",
    tapHint: "Tap the wax seal to open",
    greeting: "Merry Christmas, {name}!",
    body: [
      "As snow falls softly and the fairy lights glow, I wanted to take a moment to send something special your way, {name}.",
      "Thank you for bringing warmth, kindness, and unforgettable moments into this year. You truly make every season brighter just by being you.",
      "May your holidays be wrapped in comfort, filled with laughter, and overflowing with everything that makes your heart smile, {name}.",
    ].join("\n\n"),
    signature: "Warmly, {sender} 🎄",
    typingSpeed: 28,
  },
  finale: {
    heading: "One Last Gift Under the Tree",
    tapHint: "Tap {name}'s present",
    title: "Merry Christmas, {name}! 🎁",
    message:
      "No matter where the next year takes you, {name}, may you always feel loved, celebrated, and surrounded by holiday magic.",
    mediaUrl: "",
    ctaLabel: "",
    ctaUrl: "",
  },
  vipOverrides: [],
};

/**
 * Merges a partial or stored configuration object with DEFAULT_CHRISTMAS_CONFIG
 * so missing keys from older schemas are safely populated.
 */
export function mergeWithDefaultConfig(
  raw: Partial<ChristmasConfig> | null | undefined
): ChristmasConfig {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_CHRISTMAS_CONFIG);
  }

  const wordsRaw = raw.ornaments?.words;
  const normalizedWords: [string, string, string, string] = [
    wordsRaw?.[0] ?? DEFAULT_CHRISTMAS_CONFIG.ornaments.words[0],
    wordsRaw?.[1] ?? DEFAULT_CHRISTMAS_CONFIG.ornaments.words[1],
    wordsRaw?.[2] ?? DEFAULT_CHRISTMAS_CONFIG.ornaments.words[2],
    wordsRaw?.[3] ?? DEFAULT_CHRISTMAS_CONFIG.ornaments.words[3],
  ];

  return {
    general: {
      ...DEFAULT_CHRISTMAS_CONFIG.general,
      ...(raw.general ?? {}),
      allowedSenders: Array.isArray(raw.general?.allowedSenders)
        ? raw.general.allowedSenders
            .map((s) => (typeof s === "string" ? s.trim() : ""))
            .filter(Boolean)
        : [...DEFAULT_CHRISTMAS_CONFIG.general.allowedSenders],
    },
    checkIn: { ...DEFAULT_CHRISTMAS_CONFIG.checkIn, ...(raw.checkIn ?? {}) },
    niceList: { ...DEFAULT_CHRISTMAS_CONFIG.niceList, ...(raw.niceList ?? {}) },
    ornaments: {
      ...DEFAULT_CHRISTMAS_CONFIG.ornaments,
      ...(raw.ornaments ?? {}),
      words: normalizedWords,
    },
    frostWindow: {
      ...DEFAULT_CHRISTMAS_CONFIG.frostWindow,
      ...(raw.frostWindow ?? {}),
    },
    stocking: {
      ...DEFAULT_CHRISTMAS_CONFIG.stocking,
      ...(raw.stocking ?? {}),
      wishes: Array.isArray(raw.stocking?.wishes)
        ? raw.stocking.wishes
        : structuredClone(DEFAULT_CHRISTMAS_CONFIG.stocking.wishes),
    },
    letter: { ...DEFAULT_CHRISTMAS_CONFIG.letter, ...(raw.letter ?? {}) },
    finale: { ...DEFAULT_CHRISTMAS_CONFIG.finale, ...(raw.finale ?? {}) },
    vipOverrides: Array.isArray(raw.vipOverrides) ? raw.vipOverrides : [],
  };
}
