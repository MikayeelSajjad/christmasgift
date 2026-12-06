import type { ChristmasConfig } from "./types";

const DEFAULT_LETTER_UR = {
  heading: "{name} ke liye ek Christmas Note",
  greeting: "Merry Christmas, {name}! 🎄",
  body: [
    "December ki is pyari thandi raat aur roshniyon ke darmiyan, dil kiya ke {name} ko ek khaas Christmas wish bhejoon.",
    "Is saal ki har hansi, har achi yaad aur har khoobsurat pal ke liye dil se shukriya. Tumhari maujoodgi har season ko aur bhi bright aur khaas bana deti hai.",
    "Dua hai ke ye Christmas tumhare ghar mein sukoon, khushiyan aur dher saari barkatein le kar aaye, aur aane wala naya saal bhi tumhare liye khushiyon se bhara ho, {name}! ✨",
  ].join("\n\n"),
  signature: "Dil se duaon ke saath, {sender} 🎄",
};

const DEFAULT_LETTER_EN = {
  heading: "A Christmas Note for {name}",
  greeting: "Merry Christmas, {name}! 🎄",
  body: [
    "Under the quiet December stars and warm fairy lights, I wanted to send a heartfelt Christmas blessing your way, {name}.",
    "Thank you for every laugh, kind moment, and memory we shared this year. Having you around truly makes every season brighter.",
    "May this Christmas bring peace to your home, sweetness to your celebrations, and endless joy and success in the New Year ahead, {name}!",
  ].join("\n\n"),
  signature: "Warmly, {sender} 🎄",
};

const DEFAULT_FINALE_UR = {
  title: "Merry Christmas, {name}! 🎁",
  message:
    "Dua hai ke ye December tumhari zindagi mein sukoon, muskurahatein aur hamesha yaad rehne wali khushiyan le kar aaye, {name}. Merry Christmas & Happy New Year! ✨",
};

const DEFAULT_FINALE_EN = {
  title: "Merry Christmas, {name}! 🎁",
  message:
    "May this December wrap you in warmth, love, and unforgettable holiday blessings, {name}. Wishing you a wonderful Christmas and an amazing New Year!",
};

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
    heading: DEFAULT_LETTER_UR.heading,
    tapHint: "Tap the star seal to open",
    greeting: DEFAULT_LETTER_UR.greeting,
    body: DEFAULT_LETTER_UR.body,
    signature: DEFAULT_LETTER_UR.signature,
    typingSpeed: 28,
    ur: { ...DEFAULT_LETTER_UR },
    en: { ...DEFAULT_LETTER_EN },
  },
  finale: {
    heading: "One Last Gift Under the Tree",
    tapHint: "Tap {name}'s gift",
    title: DEFAULT_FINALE_UR.title,
    message: DEFAULT_FINALE_UR.message,
    mediaUrl: "",
    ctaLabel: "",
    ctaUrl: "",
    ur: { ...DEFAULT_FINALE_UR },
    en: { ...DEFAULT_FINALE_EN },
  },
  vipOverrides: [],
};

/**
 * Merges a partial or stored configuration object with DEFAULT_CHRISTMAS_CONFIG
 * so missing keys (including ur/en sub-objects from older DB rows) are safely populated.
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

  const rawLetter = raw.letter;
  const letterUr = {
    ...DEFAULT_LETTER_UR,
    ...(rawLetter?.ur ?? {}),
  };
  const letterEn = rawLetter?.en
    ? { ...DEFAULT_LETTER_EN, ...rawLetter.en }
    : {
        heading: rawLetter?.heading ?? DEFAULT_LETTER_EN.heading,
        greeting: rawLetter?.greeting ?? DEFAULT_LETTER_EN.greeting,
        body: rawLetter?.body ?? DEFAULT_LETTER_EN.body,
        signature: rawLetter?.signature ?? DEFAULT_LETTER_EN.signature,
      };

  const rawFinale = raw.finale;
  const finaleUr = {
    ...DEFAULT_FINALE_UR,
    ...(rawFinale?.ur ?? {}),
  };
  const finaleEn = rawFinale?.en
    ? { ...DEFAULT_FINALE_EN, ...rawFinale.en }
    : {
        title: rawFinale?.title ?? DEFAULT_FINALE_EN.title,
        message: rawFinale?.message ?? DEFAULT_FINALE_EN.message,
      };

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
    letter: {
      ...DEFAULT_CHRISTMAS_CONFIG.letter,
      ...(rawLetter ?? {}),
      heading: letterUr.heading,
      greeting: letterUr.greeting,
      body: letterUr.body,
      signature: letterUr.signature,
      ur: letterUr,
      en: letterEn,
    },
    finale: {
      ...DEFAULT_CHRISTMAS_CONFIG.finale,
      ...(rawFinale ?? {}),
      title: finaleUr.title,
      message: finaleUr.message,
      ur: finaleUr,
      en: finaleEn,
    },
    vipOverrides: Array.isArray(raw.vipOverrides) ? raw.vipOverrides : [],
  };
}
