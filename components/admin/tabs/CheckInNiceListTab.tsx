"use client";

import {
  AdminTextArea,
  AdminTextInput,
  NameTokenBanner,
  SectionCard,
} from "@/components/admin/AdminFields";
import type { CheckInConfig, NiceListConfig } from "@/lib/types";

interface CheckInNiceListTabProps {
  checkIn: CheckInConfig;
  niceList: NiceListConfig;
  onChangeCheckIn: (next: CheckInConfig) => void;
  onChangeNiceList: (next: NiceListConfig) => void;
}

export function CheckInNiceListTab({
  checkIn,
  niceList,
  onChangeCheckIn,
  onChangeNiceList,
}: CheckInNiceListTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <NameTokenBanner />
      </div>

      <SectionCard
        title="Screen 1 • North Pole Check-In"
        description="First screen visitors see when they enter their name."
      >
        <AdminTextInput
          label="Welcome Heading"
          value={checkIn.heading}
          onChange={(v) => onChangeCheckIn({ ...checkIn, heading: v })}
          supportsName
        />
        <AdminTextInput
          label="Subtitle"
          value={checkIn.subtitle}
          onChange={(v) => onChangeCheckIn({ ...checkIn, subtitle: v })}
          supportsName
        />
        <AdminTextInput
          label="Submit Button Text"
          value={checkIn.buttonText}
          onChange={(v) => onChangeCheckIn({ ...checkIn, buttonText: v })}
        />
      </SectionCard>

      <SectionCard
        title="Screen 2 • Official Nice List Scanner"
        description="Fingerprint-snowflake scan prompt and certificate text."
      >
        <AdminTextInput
          label="Scanner Heading"
          value={niceList.heading}
          onChange={(v) => onChangeNiceList({ ...niceList, heading: v })}
          supportsName
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminTextInput
            label="Certificate Badge Title"
            value={niceList.badgeTitle}
            onChange={(v) =>
              onChangeNiceList({ ...niceList, badgeTitle: v })
            }
            supportsName
          />
          <AdminTextInput
            label="Score Banner Text"
            value={niceList.scoreText}
            onChange={(v) => onChangeNiceList({ ...niceList, scoreText: v })}
            supportsName
          />
        </div>
        <AdminTextArea
          label="Universal Nice List Note"
          value={niceList.note}
          onChange={(v) => onChangeNiceList({ ...niceList, note: v })}
          rows={3}
          supportsName
          hint="Tip: VIP People Overrides can replace this note for specific names."
        />
      </SectionCard>
    </div>
  );
}
