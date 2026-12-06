"use client";

import {
  CheckCircle2,
  Database,
  Download,
  KeyRound,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import {
  AdminTextArea,
  AdminTextInput,
  LanguageModeToggle,
  MediaUploadField,
  NameTokenBanner,
  SectionCard,
} from "@/components/admin/AdminFields";
import { mergeWithDefaultConfig } from "@/lib/defaultConfig";
import type {
  ChristmasConfig,
  FinaleConfig,
  FinaleCopy,
  LanguageMode,
} from "@/lib/types";

interface FinaleSecurityTabProps {
  finale: FinaleConfig;
  fullConfig: ChristmasConfig;
  dbMode: "turso" | "local";
  usingCustomPassword: boolean;
  onChangeFinale: (next: FinaleConfig) => void;
  onImportConfig: (imported: ChristmasConfig) => void;
  onNotify: (message: string, type?: "success" | "error") => void;
  onPasswordChanged: () => void;
}

export function FinaleSecurityTab({
  finale,
  fullConfig,
  dbMode,
  usingCustomPassword,
  onChangeFinale,
  onImportConfig,
  onNotify,
  onPasswordChanged,
}: FinaleSecurityTabProps) {
  const [finaleLang, setFinaleLang] = useState<LanguageMode>("ur");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPwd, setUpdatingPwd] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const activeFinaleCopy = finaleLang === "en" ? finale.en : finale.ur;
  const updateLocalizedFinale = <K extends keyof FinaleCopy>(
    key: K,
    value: FinaleCopy[K]
  ) => {
    const updatedCopy: FinaleCopy = { ...activeFinaleCopy, [key]: value };
    if (finaleLang === "ur") {
      onChangeFinale({
        ...finale,
        [key]: value,
        ur: updatedCopy,
      });
    } else {
      onChangeFinale({
        ...finale,
        en: updatedCopy,
      });
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      onNotify("New password must be at least 6 characters.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify("New password and confirmation do not match.", "error");
      return;
    }

    setUpdatingPwd(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: currentPassword || undefined,
          newPassword: newPassword.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to update password.", "error");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onPasswordChanged();
      onNotify("Admin password updated & hashed in database.", "success");
    } catch {
      onNotify("Network error updating password.", "error");
    } finally {
      setUpdatingPwd(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(fullConfig, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `christmas-config-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Configuration JSON backup exported.", "success");
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ChristmasConfig>;
      if (!parsed || typeof parsed !== "object") {
        throw new Error("Invalid configuration JSON.");
      }
      const merged = mergeWithDefaultConfig(parsed);
      onImportConfig(merged);
      onNotify(
        "JSON backup imported into editor. Click 'Save Changes' to publish.",
        "success"
      );
    } catch {
      onNotify("Could not parse JSON backup file.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <NameTokenBanner />

      <SectionCard
        title="Screen 7 • Final Gift Box Surprise"
        description="Edit both Roman Urdu (default) and English (?lang=eng) final surprise copy."
        rightSlot={
          <LanguageModeToggle value={finaleLang} onChange={setFinaleLang} />
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminTextInput
            label="Screen Heading"
            value={finale.heading}
            onChange={(v) => onChangeFinale({ ...finale, heading: v })}
            supportsName
          />
          <AdminTextInput
            label="Tap Hint"
            value={finale.tapHint}
            onChange={(v) => onChangeFinale({ ...finale, tapHint: v })}
            supportsName
          />
        </div>

        <AdminTextInput
          label={`Reveal Card Title (${finaleLang === "ur" ? "Roman Urdu" : "English"})`}
          value={activeFinaleCopy.title}
          onChange={(v) => updateLocalizedFinale("title", v)}
          supportsName
        />

        <AdminTextArea
          label={`Final Surprise Message (${finaleLang === "ur" ? "Roman Urdu" : "English"})`}
          value={activeFinaleCopy.message}
          onChange={(v) => updateLocalizedFinale("message", v)}
          rows={4}
          supportsName
        />

        <MediaUploadField
          label="Optional Photo or Video (URL or Upload)"
          value={finale.mediaUrl}
          onChange={(v) => onChangeFinale({ ...finale, mediaUrl: v })}
          accept="image/*,video/*"
          allowVideo
          hint="Images are auto-compressed client-side; videos up to 4 MB can be uploaded directly or linked via URL."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminTextInput
            label="Optional CTA Button Label"
            value={finale.ctaLabel}
            onChange={(v) => onChangeFinale({ ...finale, ctaLabel: v })}
            placeholder="e.g. Claim Gift Card"
            supportsName
          />
          <AdminTextInput
            label="Optional CTA Destination URL"
            value={finale.ctaUrl}
            onChange={(v) => onChangeFinale({ ...finale, ctaUrl: v })}
            type="url"
            placeholder="https://..."
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Database & Backup"
        description="Verify storage mode and export or restore your full site configuration."
      >
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/30 p-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                dbMode === "turso"
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                  : "border-amber-400/40 bg-amber-500/15 text-amber-300"
              }`}
            >
              <Database className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {dbMode === "turso"
                  ? "Turso Cloud LibSQL Connected"
                  : "Local SQLite Fallback (file:local.db)"}
              </p>
              <p className="text-xs text-slate-400">
                {dbMode === "turso"
                  ? "Persisting directly to TURSO_DATABASE_URL."
                  : "Set TURSO_DATABASE_URL & TURSO_AUTH_TOKEN to sync with Turso Cloud."}
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              dbMode === "turso"
                ? "bg-emerald-500/20 text-emerald-200"
                : "bg-amber-500/20 text-amber-200"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {dbMode === "turso" ? "Cloud Active" : "Local Active"}
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Download className="h-4 w-4" />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.12]"
          >
            <Upload className="h-4 w-4" />
            <span>Import JSON Backup</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              void handleImportFile(file);
              e.target.value = "";
            }}
            className="hidden"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Admin Password & Security"
        description="Update the admin password stored with salted scrypt hashing in Turso."
        rightSlot={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[11px] font-medium text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            {usingCustomPassword
              ? "Using custom DB password"
              : "Using env default password"}
          </span>
        }
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <AdminTextInput
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={setCurrentPassword}
            placeholder="Enter current password"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminTextInput
              label="New Password (min 6 chars)"
              type="password"
              value={newPassword}
              onChange={setNewPassword}
              placeholder="Enter new password"
            />
            <AdminTextInput
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Confirm new password"
            />
          </div>

          <button
            type="submit"
            disabled={updatingPwd}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-md transition hover:brightness-105 disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            <span>
              {updatingPwd ? "Updating Password..." : "Update Admin Password"}
            </span>
          </button>
        </form>
      </SectionCard>
    </div>
  );
}
