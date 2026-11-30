"use client";

import { Plus, Trash2, UserCheck } from "lucide-react";
import {
  AdminTextArea,
  AdminTextInput,
  MediaUploadField,
  NameTokenBanner,
  SectionCard,
} from "@/components/admin/AdminFields";
import type { VipOverride } from "@/lib/types";

interface VipOverridesTabProps {
  overrides: VipOverride[];
  onChange: (next: VipOverride[]) => void;
}

export function VipOverridesTab({ overrides, onChange }: VipOverridesTabProps) {
  const addVip = () => {
    const newEntry: VipOverride = {
      id: `vip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      matchName: "",
      customImageUrl: "",
      customNote: "",
      customLetterBody: "",
    };
    onChange([...overrides, newEntry]);
  };

  const updateVip = (index: number, patch: Partial<VipOverride>) => {
    onChange(
      overrides.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const removeVip = (index: number) => {
    onChange(overrides.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <NameTokenBanner text="Name matching is case-insensitive & trimmed (e.g. 'Mom' matches 'mom ')" />
        <button
          type="button"
          onClick={addVip}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-md transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          <span>Add VIP Person</span>
        </button>
      </div>

      {overrides.length === 0 ? (
        <SectionCard
          title="VIP People Overrides"
          description="Create tailored photos, Nice List notes, and heartfelt letters for specific loved ones."
        >
          <div className="rounded-2xl border border-dashed border-amber-300/25 bg-black/25 p-8 text-center">
            <UserCheck className="mx-auto h-9 w-9 text-amber-300/70" />
            <p className="mt-3 text-sm font-medium text-amber-100">
              No VIP overrides configured yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Add people like &ldquo;Mom&rdquo;, &ldquo;Sara&rdquo;, or
              &ldquo;Ahmed&rdquo; to give them a personal surprise when they
              enter their name on Screen 1.
            </p>
            <button
              type="button"
              onClick={addVip}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create First VIP Override</span>
            </button>
          </div>
        </SectionCard>
      ) : (
        <div className="space-y-4">
          {overrides.map((vip, idx) => (
            <SectionCard
              key={vip.id || idx}
              title={
                vip.matchName.trim()
                  ? `VIP: ${vip.matchName.trim()}`
                  : `VIP Person #${idx + 1}`
              }
              description="Leave any optional field blank to keep the default content for that section."
              rightSlot={
                <button
                  type="button"
                  onClick={() => removeVip(idx)}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              }
            >
              <AdminTextInput
                label="Match Visitor Name"
                value={vip.matchName}
                onChange={(v) => updateVip(idx, { matchName: v })}
                placeholder="e.g. Mom, Sara, Ahmed"
              />

              <MediaUploadField
                label="Custom Fog Window Photo (URL or Upload)"
                value={vip.customImageUrl}
                onChange={(v) => updateVip(idx, { customImageUrl: v })}
                accept="image/*"
                hint="Overrides Screen 4's hidden photo when this person visits."
              />

              <AdminTextArea
                label="Custom Star Check Note"
                value={vip.customNote}
                onChange={(v) => updateVip(idx, { customNote: v })}
                rows={2}
                supportsName
                placeholder="Leave blank to use default Christmas Spirit note"
              />

              <AdminTextArea
                label="Custom Christmas Letter Body"
                value={vip.customLetterBody}
                onChange={(v) => updateVip(idx, { customLetterBody: v })}
                rows={5}
                supportsName
                placeholder="Leave blank to use default letter body"
              />
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  );
}
