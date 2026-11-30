"use client";

import {
  AdminTextInput,
  MediaUploadField,
  NameTokenBanner,
  SectionCard,
} from "@/components/admin/AdminFields";
import type { FrostWindowConfig, OrnamentsConfig } from "@/lib/types";

interface TreeFrostTabProps {
  ornaments: OrnamentsConfig;
  frostWindow: FrostWindowConfig;
  onChangeOrnaments: (next: OrnamentsConfig) => void;
  onChangeFrostWindow: (next: FrostWindowConfig) => void;
}

export function TreeFrostTab({
  ornaments,
  frostWindow,
  onChangeOrnaments,
  onChangeFrostWindow,
}: TreeFrostTabProps) {
  const updateWord = (index: 0 | 1 | 2 | 3, value: string) => {
    const nextWords: [string, string, string, string] = [...ornaments.words];
    nextWords[index] = value;
    onChangeOrnaments({ ...ornaments, words: nextWords });
  };

  return (
    <div className="space-y-6">
      <NameTokenBanner />

      <SectionCard
        title="Screen 3 • Interactive Christmas Tree"
        description="Customize the heading and the 4 words revealed as each ornament is lit."
      >
        <AdminTextInput
          label="Tree Heading"
          value={ornaments.heading}
          onChange={(v) => onChangeOrnaments({ ...ornaments, heading: v })}
          supportsName
        />

        <div className="grid gap-3 sm:grid-cols-2">
          {([0, 1, 2, 3] as const).map((idx) => (
            <AdminTextInput
              key={idx}
              label={`Ornament ${idx + 1} Word`}
              value={ornaments.words[idx]}
              onChange={(v) => updateWord(idx, v)}
              supportsName
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Screen 4 • December Winter Fog Window"
        description="Visitors wipe away the misty fog to reveal your photo (or the built-in December night with Christmas star, cake & chai)."
      >
        <AdminTextInput
          label="Window Heading"
          value={frostWindow.heading}
          onChange={(v) =>
            onChangeFrostWindow({ ...frostWindow, heading: v })
          }
          supportsName
        />
        <AdminTextInput
          label="Instruction Hint"
          value={frostWindow.hint}
          onChange={(v) => onChangeFrostWindow({ ...frostWindow, hint: v })}
          supportsName
        />
        <MediaUploadField
          label="Reveal Photo URL or Upload"
          value={frostWindow.revealImageUrl}
          onChange={(v) =>
            onChangeFrostWindow({ ...frostWindow, revealImageUrl: v })
          }
          accept="image/*"
          hint="Uploaded images are automatically compressed client-side via <canvas> to WebP/JPEG. Leave empty for the built-in Pakistani December night scene."
        />
        <AdminTextInput
          label="Caption Below Window"
          value={frostWindow.caption}
          onChange={(v) =>
            onChangeFrostWindow({ ...frostWindow, caption: v })
          }
          supportsName
        />
      </SectionCard>
    </div>
  );
}
