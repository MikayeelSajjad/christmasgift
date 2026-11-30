import type { ChristmasConfig, VipOverride } from "./types";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
 * Applies matching VIP overrides and ensures legacy saved configs without
 * `{sender}` in the letter signature still adapt to the resolved sender name.
 */
export function applyVisitorAndSenderOverrides(
  config: ChristmasConfig,
  visitorName: string,
  activeSender: string
): { config: ChristmasConfig; isVip: boolean } {
  const vip = findVipOverride(config, visitorName);
  const defaultSender = config.general.defaultSender.trim() || "Santa";
  const cleanActiveSender = activeSender.trim() || defaultSender;

  let signature = config.letter.signature;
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

  const baseWithSender: ChristmasConfig =
    signature === config.letter.signature
      ? config
      : {
          ...config,
          letter: {
            ...config.letter,
            signature,
          },
        };

  if (!vip) {
    return { config: baseWithSender, isVip: false };
  }

  return {
    isVip: true,
    config: {
      ...baseWithSender,
      niceList: {
        ...baseWithSender.niceList,
        note: vip.customNote.trim()
          ? vip.customNote
          : baseWithSender.niceList.note,
      },
      frostWindow: {
        ...baseWithSender.frostWindow,
        revealImageUrl: vip.customImageUrl.trim()
          ? vip.customImageUrl
          : baseWithSender.frostWindow.revealImageUrl,
      },
      letter: {
        ...baseWithSender.letter,
        body: vip.customLetterBody.trim()
          ? vip.customLetterBody
          : baseWithSender.letter.body,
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
    config.general.defaultSender
  );
}
