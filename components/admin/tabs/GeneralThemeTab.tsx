"use client";

import { Check, Copy, Link2, Plus, ShieldCheck, X } from "lucide-react";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import {
  AdminTextInput,
  ColorPickerField,
  FieldWrapper,
  MediaUploadField,
  SectionCard,
} from "@/components/admin/AdminFields";
import type { GeneralConfig } from "@/lib/types";

interface GeneralThemeTabProps {
  general: GeneralConfig;
  onChange: (next: GeneralConfig) => void;
}

const emptySubscribe = () => () => {};
const getOriginSnapshot = () => window.location.origin;
const getOriginServerSnapshot = () => "";

export function GeneralThemeTab({ general, onChange }: GeneralThemeTabProps) {
  const [newSender, setNewSender] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin = useSyncExternalStore(
    emptySubscribe,
    getOriginSnapshot,
    getOriginServerSnapshot
  );

  const update = <K extends keyof GeneralConfig>(
    key: K,
    value: GeneralConfig[K]
  ) => {
    onChange({ ...general, [key]: value });
  };

  const handleAddSender = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newSender.trim().slice(0, 30);
    if (!trimmed) return;

    const alreadyExists = general.allowedSenders.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      setNewSender("");
      return;
    }

    update("allowedSenders", [...general.allowedSenders, trimmed]);
    setNewSender("");
  };

  const handleRemoveSender = (senderToRemove: string) => {
    update(
      "allowedSenders",
      general.allowedSenders.filter((s) => s !== senderToRemove)
    );
  };

  const handleCopyLink = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const fallbackLabel = general.defaultSender.trim() || "Santa";
  const baseLink = origin ? `${origin}/` : "/";
  const baseEngLink = origin ? `${origin}/eng` : "/eng";

  return (
    <div className="space-y-6">
      <SectionCard
        title="Site Identity & Allowed Sender Whitelist"
        description="Only approved senders work in ?from= links. Unknown or missing ?from= params fall back to Santa."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminTextInput
            label="Site Title"
            value={general.siteTitle}
            onChange={(v) => update("siteTitle", v)}
            placeholder="Merry Christmas ✨ • Festive Surprise"
          />
          <AdminTextInput
            label="Default Fallback Sender"
            value={general.defaultSender}
            onChange={(v) => update("defaultSender", v)}
            placeholder="Santa"
            hint="Shown when visiting the bare URL or an unlisted ?from= name."
          />
        </div>

        {/* Allowed Senders Manager & One-Click Copy Links */}
        <div className="space-y-3 rounded-2xl border border-amber-300/25 bg-black/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-amber-300" />
              <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                Allowed Senders & Quick Share Links
              </h4>
            </div>
            <span className="text-[11px] text-slate-400">
              {general.allowedSenders.length} approved
            </span>
          </div>

          <form onSubmit={handleAddSender} className="flex gap-2">
            <input
              type="text"
              maxLength={30}
              value={newSender}
              onChange={(e) => setNewSender(e.target.value)}
              placeholder="Add allowed sender (e.g. Ali)..."
              className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>

          {/* Default Base Link Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-950/35 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                <span className="text-xs font-semibold text-emerald-100">
                  Default Link ({fallbackLabel})
                </span>
              </div>
              <p className="mt-0.5 truncate font-mono text-[11px] text-slate-300/80">
                {baseLink}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleCopyLink("default", baseLink)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
              >
                {copiedKey === "default" ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleCopyLink("default-en", baseEngLink)}
                title={`Copy English link (${baseEngLink})`}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300/30 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
              >
                {copiedKey === "default-en" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Copied</span>
                  </>
                ) : (
                  <span>Copy EN</span>
                )}
              </button>
            </div>
          </div>

          {/* Whitelisted Sender Link Rows */}
          <div className="space-y-2">
            {general.allowedSenders.map((sender) => {
              const encoded = encodeURIComponent(sender);
              const link = origin
                ? `${origin}/?from=${encoded}`
                : `/?from=${encoded}`;
              const enLink = origin
                ? `${origin}/?from=${encoded}&lang=eng`
                : `/?from=${encoded}&lang=eng`;
              const key = `sender-${sender}`;
              const enKey = `sender-en-${sender}`;

              return (
                <div
                  key={sender}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold text-amber-100">
                      {sender}
                    </span>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                      {link}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(key, link)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
                    >
                      {copiedKey === key ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyLink(enKey, enLink)}
                      title={`Copy English link (${enLink})`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.08] px-2.5 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-white/[0.15]"
                    >
                      {copiedKey === enKey ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <span>Copy EN</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveSender(sender)}
                      title={`Remove ${sender} from allowed senders`}
                      aria-label={`Remove ${sender}`}
                      className="rounded-lg border border-red-400/25 bg-red-500/10 p-1.5 text-red-300 transition hover:bg-red-500/20"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <ColorPickerField
            label="Emerald Primary"
            value={general.primaryColor}
            onChange={(v) => update("primaryColor", v)}
          />
          <ColorPickerField
            label="Warm Gold Accent"
            value={general.accentColor}
            onChange={(v) => update("accentColor", v)}
          />
          <ColorPickerField
            label="Crimson Ribbon"
            value={general.crimsonColor}
            onChange={(v) => update("crimsonColor", v)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Snowfall & Background Music"
        description="Tune particle density and upload or link festive background audio."
      >
        <FieldWrapper
          label={`Starlight & Sparkle Intensity (${general.snowIntensity}%)`}
          hint="0% disables floating golden stars; 100% creates a bright starry December sky."
        >
          <input
            type="range"
            min={0}
            max={100}
            value={general.snowIntensity}
            onChange={(e) => update("snowIntensity", Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </FieldWrapper>

        <MediaUploadField
          label="Background Music URL or Audio File"
          value={general.bgMusicUrl}
          onChange={(v) => update("bgMusicUrl", v)}
          accept="audio/*"
          allowAudio
          placeholder="https://example.com/jingle-bells.mp3 or upload audio"
          hint="If left empty, visitors hear a gentle built-in Web Audio holiday chime when toggled on."
        />

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-amber-50">
              Show Music Toggle Button
            </p>
            <p className="text-xs text-slate-400">
              Displays the floating audio button in the top-right corner.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={general.showMusicToggle}
            onClick={() => update("showMusicToggle", !general.showMusicToggle)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition ${
              general.showMusicToggle
                ? "border-amber-300/60 bg-amber-500"
                : "border-white/20 bg-white/10"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                general.showMusicToggle ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
