import type { ChristmasConfig, VipOverride } from "./types";

/**
 * Replaces all `{name}` tokens (case-insensitive) in a template string
 * with the sanitized visitor name.
 */
export function personalize(text: string, name: string): string {
  const cleanName = name.trim() || "Friend";
  return text.replace(/\{name\}/gi, cleanName);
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
 * Returns an effective ChristmasConfig for the current visitor, applying any
 * matching VIP override fields when present and non-empty.
 */
export function applyVipOverrides(
  config: ChristmasConfig,
  visitorName: string
): { config: ChristmasConfig; isVip: boolean } {
  const vip = findVipOverride(config, visitorName);
  if (!vip) {
    return { config, isVip: false };
  }

  return {
    isVip: true,
    config: {
      ...config,
      niceList: {
        ...config.niceList,
        note: vip.customNote.trim() ? vip.customNote : config.niceList.note,
      },
      frostWindow: {
        ...config.frostWindow,
        revealImageUrl: vip.customImageUrl.trim()
          ? vip.customImageUrl
          : config.frostWindow.revealImageUrl,
      },
      letter: {
        ...config.letter,
        body: vip.customLetterBody.trim()
          ? vip.customLetterBody
          : config.letter.body,
      },
    },
  };
}
