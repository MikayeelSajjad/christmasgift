import type { ChristmasConfig } from "./types";

export const DEFAULT_CHRISTMAS_CONFIG: ChristmasConfig = {
  general: {
    siteTitle: "Merry Christmas ✨ • Festive Surprise",
    defaultSender: "Santa",
    allowedSenders: ["Mikayeel", "Zuni", "Sneha", "Zuii"],
    primaryColor: "#0A1914",
    accentColor: "#F59E0B",
    crimsonColor: "#DC2626",
    bgMusicUrl: "",
    showMusicToggle: true,
    snowIntensity: 55,
  },
  checkIn: {
    heading: "Merry Christmas ✨",
    subtitle: "Enter your name to unwrap your Christmas surprise",
    buttonText: "Open Surprise 🎄",
  },
  niceList: {
    heading: "Checking {name}'s Christmas Spirit...",
    badgeTitle: "CERTIFIED CHRISTMAS STAR ⭐",
    scoreText: "100% BLESSED • PURE VIBES",
    note: "Wishing {name} a joyful, peaceful, and unforgettable Merry Christmas!",
  },
  ornaments: {
    heading: "Light up the tree, {name} 🎄",
    words: ["Merry", "Christmas", "{name}", "✨"],
  },
  frostWindow: {
    heading: "Wipe the winter fog, {name}",
    hint: "Rub the misty glass with your finger",
    revealImageUrl: "",
    caption: "Merry Christmas & warm winter vibes, {name}! 🎄✨",
  },
  stocking: {
    heading: "Christmas Wishes for {name} ⭐",
    wishes: [
      { id: "wish-1", text: "Merry Christmas, {name}! 🎄" },
      { id: "wish-2", text: "May your home be filled with peace & joy ✨" },
      { id: "wish-3", text: "Endless blessings & good vibes your way 🤍" },
      { id: "wish-4", text: "Cake, chai & the best December memories ☕🎂" },
      { id: "wish-5", text: "Wishing you and your family a blessed Christmas ⭐" },
      { id: "wish-6", text: "So grateful to have you in my life, {name} 🎁" },
    ],
  },
  letter: {
    heading: "A Christmas Note for {name}",
    tapHint: "Tap the star seal to open",
    greeting: "Merry Christmas, {name}! 🎄",
    body: [
      "Under the quiet December stars and warm fairy lights, I wanted to send a heartfelt Christmas blessing your way, {name}.",
      "Thank you for every laugh, kind moment, and memory we shared this year. Having you around truly makes every season brighter.",
      "May this Christmas bring peace to your home, sweetness to your celebrations, and endless joy and success in the New Year ahead, {name}!",
    ].join("\n\n"),
    signature: "Warmly, {sender} 🎄",
    typingSpeed: 28,
  },
  finale: {
    heading: "One Last Gift Under the Tree",
    tapHint: "Tap {name}'s gift",
    title: "Merry Christmas, {name}! 🎁",
    message:
      "May this December wrap you in warmth, love, and unforgettable holiday blessings, {name}. Wishing you a wonderful Christmas and an amazing New Year!",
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
