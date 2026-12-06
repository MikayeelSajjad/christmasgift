"use client";

import { Sparkles, Trash2, Upload } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import {
  compressImageToDataUrl,
  readFileAsDataUrl,
} from "@/lib/imageCompress";

import type { LanguageMode } from "@/lib/types";

export function LanguageModeToggle({
  value,
  onChange,
}: {
  value: LanguageMode;
  onChange: (next: LanguageMode) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Content language editor"
      className="inline-flex rounded-xl border border-amber-300/25 bg-black/45 p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={value === "ur"}
        onClick={() => onChange("ur")}
        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
          value === "ur"
            ? "bg-amber-500 text-slate-950 shadow-sm"
            : "text-slate-300 hover:text-amber-100"
        }`}
      >
        Roman Urdu (Default)
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === "en"}
        onClick={() => onChange("en")}
        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
          value === "en"
            ? "bg-amber-500 text-slate-950 shadow-sm"
            : "text-slate-300 hover:text-amber-100"
        }`}
      >
        English (?lang=eng)
      </button>
    </div>
  );
}

export function NameTokenBanner({
  text = "{name} and {sender} automatically personalize to each visitor & sender",
}: {
  text?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-200">
      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
      <span>{text}</span>
    </div>
  );
}

export function SectionCard({
  title,
  description,
  rightSlot,
  children,
}: {
  title: string;
  description?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_18px_45px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
        <div>
          <h3 className="font-serif text-xl font-bold text-amber-50">
            {title}
          </h3>
          {description && (
            <p className="mt-1 text-xs text-slate-300/75">{description}</p>
          )}
        </div>
        {rightSlot}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function FieldWrapper({
  label,
  hint,
  supportsName,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  supportsName?: boolean;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold uppercase tracking-wider text-amber-200/85"
        >
          {label}
        </label>
        {supportsName && (
          <span className="rounded-md border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
            supports {"{name}"} / {"{sender}"}
          </span>
        )}
      </div>
      {children}
      {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}

export function AdminTextInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
  supportsName,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  supportsName?: boolean;
  type?: "text" | "url" | "password";
}) {
  const id = useId();
  return (
    <FieldWrapper
      label={label}
      hint={hint}
      supportsName={supportsName}
      htmlFor={id}
    >
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-base text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25 sm:text-sm"
      />
    </FieldWrapper>
  );
}

export function AdminTextArea({
  label,
  value,
  onChange,
  rows = 4,
  placeholder,
  hint,
  supportsName,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
  supportsName?: boolean;
}) {
  const id = useId();
  return (
    <FieldWrapper
      label={label}
      hint={hint}
      supportsName={supportsName}
      htmlFor={id}
    >
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-base leading-relaxed text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25 sm:text-sm"
      />
    </FieldWrapper>
  );
}

export function ColorPickerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <FieldWrapper label={label} htmlFor={id}>
      <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/35 px-3 py-2">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded-md border border-white/20 bg-transparent p-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent font-mono text-sm uppercase text-white focus:outline-none"
        />
      </div>
    </FieldWrapper>
  );
}

export function MediaUploadField({
  label,
  value,
  onChange,
  accept = "image/*",
  allowVideo = false,
  allowAudio = false,
  placeholder = "https://... or upload from device",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  accept?: string;
  allowVideo?: boolean;
  allowAudio?: boolean;
  placeholder?: string;
  hint?: string;
}) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);

    try {
      if (file.type.startsWith("image/")) {
        const compressed = await compressImageToDataUrl(file);
        onChange(compressed);
      } else if (allowVideo && file.type.startsWith("video/")) {
        if (file.size > 4 * 1024 * 1024) {
          throw new Error(
            "Video must be under 4 MB for direct upload, or paste a hosted video URL."
          );
        }
        const dataUrl = await readFileAsDataUrl(file);
        onChange(dataUrl);
      } else if (allowAudio && file.type.startsWith("audio/")) {
        if (file.size > 3.5 * 1024 * 1024) {
          throw new Error(
            "Audio file must be under 3.5 MB for direct upload, or paste an MP3 URL."
          );
        }
        const dataUrl = await readFileAsDataUrl(file);
        onChange(dataUrl);
      } else {
        throw new Error("Unsupported file format selected.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const trimmed = value.trim();
  const isVideo =
    trimmed.startsWith("data:video/") ||
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(trimmed);
  const isAudio =
    allowAudio &&
    (trimmed.startsWith("data:audio/") ||
      /\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(trimmed));

  return (
    <FieldWrapper label={label} hint={hint}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
        />

        <div className="flex items-center gap-2">
          <label
            htmlFor={inputId}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "Processing..." : "Upload"}</span>
          </label>
          <input
            id={inputId}
            type="file"
            accept={accept}
            onChange={(e) => {
              const file = e.target.files?.[0];
              void handleFileChange(file);
              e.target.value = "";
            }}
            className="hidden"
          />

          {trimmed && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Clear media"
              className="inline-flex items-center justify-center rounded-xl border border-red-400/30 bg-red-500/10 p-2.5 text-red-300 transition hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {trimmed && !allowAudio && (
        <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-black/40 p-2">
          {isVideo ? (
            <video
              src={trimmed}
              controls
              className="max-h-36 w-full rounded-lg object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={trimmed}
              alt="Uploaded preview"
              className="max-h-36 w-full rounded-lg object-contain"
            />
          )}
        </div>
      )}

      {trimmed && isAudio && (
        <audio src={trimmed} controls className="mt-2 h-9 w-full" />
      )}
    </FieldWrapper>
  );
}
