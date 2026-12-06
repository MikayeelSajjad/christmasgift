import type { ChristmasConfig, LanguageMode, VipOverride } from "./types";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Resolves `?lang=` query parameter (`eng` / `en` -> `"en"`, otherwise `"ur"`).
 */
export function resolveLanguageMode(
  rawLang: string | string[] | undefined | null
): LanguageMode {
  const value = Array.isArray(rawLang) ? rawLang[0] : rawLang;
  if (typeof value !== "string") return "ur";
  const normalized = value.trim().toLowerCase();
  if (normalized === "eng" || normalized === "en") return "en";
  return "ur";
}

/**
 * Resolves a raw `?from=` or sender input strictly against `allowedSenders`
 * (case-insensitive trimmed match, returning canonical casing from the list).
 * Falls back to `fallbackSender` ("Santa") when missing, empty, or unlisted.
 */
export function resolveAllowedSender(
  rawFrom: string | null | undefined,
  allowedSenders: string[],
  fallbackSender = "Santa"
): string {
  const cleanFallback = fallbackSender.trim() || "Santa";
  const trimmed = typeof rawFrom === "string" ? rawFrom.trim() : "";
  if (!trimmed) return cleanFallback;

  const lower = trimmed.toLowerCase();
  const matched = allowedSenders.find(
    (entry) => entry.trim().toLowerCase() === lower
  );

  return matched ? matched.trim() : cleanFallback;
}

/**
 * Replaces all `{name}` and `{sender}` tokens (case-insensitive) in a
 * template string with sanitized visitor and sender names.
 */
export function personalize(
  text: string,
  name: string,
  sender = "Santa"
): string {
  const cleanName = name.trim() || "Friend";
  const cleanSender = sender.trim() || "Santa";
  return text
    .replace(/\{name\}/gi, cleanName)
    .replace(/\{sender\}/gi, cleanSender);
}

/**
 * Finds a matching VIP override (case-insensitive trimmed name comparison).
 */
export function findVipOverride(
  config: ChristmasConfig,
  visitorName: string
): VipOverride | undefined {
  const normalized = visitorName.trim().toLowerCase();
  if (!normalized) return undefined;

  return config.vipOverrides.find(
    (entry) => entry.matchName.trim().toLowerCase() === normalized
  );
}

/**
 * Selects the active language copy (`ur` Roman Urdu or `en` English) for
 * Screen 6 (Letter) and Screen 7 (Finale), adapts legacy sender signatures,
 * and prioritizes matching VIP overrides regardless of language mode.
 */
export function applyVisitorAndSenderOverrides(
  config: ChristmasConfig,
  visitorName: string,
  activeSender: string,
  lang: LanguageMode = "ur"
): { config: ChristmasConfig; isVip: boolean } {
  const vip = findVipOverride(config, visitorName);
  const defaultSender = config.general.defaultSender.trim() || "Santa";
  const cleanActiveSender = activeSender.trim() || defaultSender;

  const activeLetterCopy = lang === "en" ? config.letter.en : config.letter.ur;
  const activeFinaleCopy = lang === "en" ? config.finale.en : config.finale.ur;

  let signature = activeLetterCopy.signature;
  if (!/\{sender\}/i.test(signature)) {
    const legacyCandidates = Array.from(
      new Set([defaultSender, "Mikayeel"].filter(Boolean))
    );
    for (const candidate of legacyCandidates) {
      if (candidate.toLowerCase() !== cleanActiveSender.toLowerCase()) {
        const pattern = new RegExp(`\\b${escapeRegExp(candidate)}\\b`, "gi");
        signature = signature.replace(pattern, cleanActiveSender);
      }
    }
  }

  const localizedConfig: ChristmasConfig = {
    ...config,
    letter: {
      ...config.letter,
      heading: activeLetterCopy.heading,
      greeting: activeLetterCopy.greeting,
      body: activeLetterCopy.body,
      signature,
    },
    finale: {
      ...config.finale,
      title: activeFinaleCopy.title,
      message: activeFinaleCopy.message,
    },
  };

  if (!vip) {
    return { config: localizedConfig, isVip: false };
  }

  return {
    isVip: true,
    config: {
      ...localizedConfig,
      niceList: {
        ...localizedConfig.niceList,
        note: vip.customNote.trim()
          ? vip.customNote
          : localizedConfig.niceList.note,
      },
      frostWindow: {
        ...localizedConfig.frostWindow,
        revealImageUrl: vip.customImageUrl.trim()
          ? vip.customImageUrl
          : localizedConfig.frostWindow.revealImageUrl,
      },
      letter: {
        ...localizedConfig.letter,
        body: vip.customLetterBody.trim()
          ? vip.customLetterBody
          : localizedConfig.letter.body,
      },
    },
  };
}

/**
 * Backward-compatible alias for applying VIP overrides.
 */
export function applyVipOverrides(
  config: ChristmasConfig,
  visitorName: string
): { config: ChristmasConfig; isVip: boolean } {
  return applyVisitorAndSenderOverrides(
    config,
    visitorName,
    config.general.defaultSender,
    "ur"
  );
}
