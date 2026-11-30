"use client";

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

export function GeneralThemeTab({ general, onChange }: GeneralThemeTabProps) {
  const update = <K extends keyof GeneralConfig>(
    key: K,
    value: GeneralConfig[K]
  ) => {
    onChange({ ...general, [key]: value });
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Site Identity & Theme Palette"
        description="Customize the holiday color palette and browser page title."
      >
        <AdminTextInput
          label="Site Title"
          value={general.siteTitle}
          onChange={(v) => update("siteTitle", v)}
          placeholder="North Pole Express • Christmas Surprise"
        />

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
          label={`Snow Intensity (${general.snowIntensity}%)`}
          hint="0% disables snowfall; 100% creates a heavy winter blizzard."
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
