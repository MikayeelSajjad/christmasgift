"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AdminTextArea,
  AdminTextInput,
  FieldWrapper,
  LanguageModeToggle,
  NameTokenBanner,
  SectionCard,
} from "@/components/admin/AdminFields";
import type {
  LanguageMode,
  LetterConfig,
  LetterCopy,
  StockingConfig,
  StockingWish,
} from "@/lib/types";

interface StockingLetterTabProps {
  stocking: StockingConfig;
  letter: LetterConfig;
  onChangeStocking: (next: StockingConfig) => void;
  onChangeLetter: (next: LetterConfig) => void;
}

export function StockingLetterTab({
  stocking,
  letter,
  onChangeStocking,
  onChangeLetter,
}: StockingLetterTabProps) {
  const [letterLang, setLetterLang] = useState<LanguageMode>("ur");

  const addWish = () => {
    const nextWish: StockingWish = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: "Wishing you warmth and joy, {name} 🎄",
    };
    onChangeStocking({
      ...stocking,
      wishes: [...stocking.wishes, nextWish],
    });
  };

  const updateWish = (index: number, text: string) => {
    const next = stocking.wishes.map((w, i) =>
      i === index ? { ...w, text } : w
    );
    onChangeStocking({ ...stocking, wishes: next });
  };

  const moveWish = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= stocking.wishes.length) return;
    const next = [...stocking.wishes];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChangeStocking({ ...stocking, wishes: next });
  };

  const deleteWish = (index: number) => {
    onChangeStocking({
      ...stocking,
      wishes: stocking.wishes.filter((_, i) => i !== index),
    });
  };

  const activeCopy = letterLang === "en" ? letter.en : letter.ur;

  const updateLocalizedLetter = <K extends keyof LetterCopy>(
    key: K,
    value: LetterCopy[K]
  ) => {
    const updatedCopy: LetterCopy = { ...activeCopy, [key]: value };
    if (letterLang === "ur") {
      onChangeLetter({
        ...letter,
        [key]: value,
        ur: updatedCopy,
      });
    } else {
      onChangeLetter({
        ...letter,
        en: updatedCopy,
      });
    }
  };

  return (
    <div className="space-y-6">
      <NameTokenBanner />

      <SectionCard
        title="Screen 5 • Christmas Wishes & Wreath"
        description="Manage the floating holiday wish pills displayed beneath the golden Christmas star wreath."
        rightSlot={
          <button
            type="button"
            onClick={addWish}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Wish</span>
          </button>
        }
      >
        <AdminTextInput
          label="Wishes Screen Heading"
          value={stocking.heading}
          onChange={(v) => onChangeStocking({ ...stocking, heading: v })}
          supportsName
        />

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-200/85">
              Holiday Wishes ({stocking.wishes.length})
            </span>
          </div>

          {stocking.wishes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-4 text-center text-xs text-slate-400">
              No wishes yet. Click &ldquo;Add Wish&rdquo; to create one.
            </div>
          ) : (
            <div className="space-y-2">
              {stocking.wishes.map((wish, idx) => (
                <div
                  key={wish.id || idx}
                  className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 p-2.5"
                >
                  <span className="w-6 text-center font-mono text-xs text-amber-300/70">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={wish.text}
                    onChange={(e) => updateWish(idx, e.target.value)}
                    placeholder="Holiday wish with {name}..."
                    className="flex-1 rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveWish(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveWish(idx, 1)}
                      disabled={idx === stocking.wishes.length - 1}
                      title="Move down"
                      className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWish(idx)}
                      title="Delete wish"
                      className="rounded-lg border border-red-400/25 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="Screen 6 • Crimson Envelope & Letter"
        description="Edit both Roman Urdu (default) and English (?lang=eng) letter copy."
        rightSlot={
          <LanguageModeToggle value={letterLang} onChange={setLetterLang} />
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminTextInput
            label={`Screen Heading (${letterLang === "ur" ? "Roman Urdu" : "English"})`}
            value={activeCopy.heading}
            onChange={(v) => updateLocalizedLetter("heading", v)}
            supportsName
          />
          <AdminTextInput
            label="Envelope Tap Hint (Shared)"
            value={letter.tapHint}
            onChange={(v) => onChangeLetter({ ...letter, tapHint: v })}
            supportsName
          />
        </div>

        <AdminTextInput
          label={`Letter Greeting (${letterLang === "ur" ? "Roman Urdu" : "English"})`}
          value={activeCopy.greeting}
          onChange={(v) => updateLocalizedLetter("greeting", v)}
          supportsName
        />

        <AdminTextArea
          label={`Letter Body (${letterLang === "ur" ? "Roman Urdu" : "English"})`}
          value={activeCopy.body}
          onChange={(v) => updateLocalizedLetter("body", v)}
          rows={7}
          supportsName
          hint="Blank lines create new paragraphs. VIP overrides prioritize custom VIP letter text regardless of language."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminTextInput
            label={`Signature (${letterLang === "ur" ? "Roman Urdu" : "English"})`}
            value={activeCopy.signature}
            onChange={(v) => updateLocalizedLetter("signature", v)}
            supportsName
          />

          <FieldWrapper
            label={`Typing Speed (${letter.typingSpeed} ms / char)`}
            hint="Lower is faster (10ms–100ms)."
          >
            <input
              type="range"
              min={10}
              max={100}
              step={2}
              value={letter.typingSpeed}
              onChange={(e) =>
                onChangeLetter({
                  ...letter,
                  typingSpeed: Number(e.target.value),
                })
              }
              className="mt-2 w-full accent-amber-400"
            />
          </FieldWrapper>
        </div>
      </SectionCard>
    </div>
  );
}
