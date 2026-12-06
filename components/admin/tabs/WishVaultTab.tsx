"use client";

import { Star } from "lucide-react";
import { useMemo } from "react";
import { SenderInboxSection } from "@/components/admin/tabs/SenderInboxSection";
import type { VisitorWish } from "@/lib/types";

interface WishVaultTabProps {
  wishes: VisitorWish[];
  allowedSenders: string[];
  defaultSender: string;
  loading: boolean;
  onRefresh: () => void;
  onDeleteOne: (id: number) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export function WishVaultTab({
  wishes,
  allowedSenders,
  defaultSender,
  loading,
  onRefresh,
  onDeleteOne,
  onClearAll,
}: WishVaultTabProps) {
  const items = useMemo(
    () =>
      wishes.map((w) => ({
        id: w.id,
        visitorName: w.visitorName,
        senderName: w.senderName,
        body: w.wishText,
        createdAt: w.createdAt,
      })),
    [wishes]
  );

  return (
    <SenderInboxSection
      title="Visitor Wish Vault"
      description="Personal wishes submitted from the final gift screen (times in PKT)."
      pillPrefix="Via:"
      emptyIcon={Star}
      emptyTitle="No wishes stored in the vault yet"
      emptySubtitle="When visitors make a Christmas wish on the final screen, it will appear here."
      itemNoun="wishes"
      items={items}
      allowedSenders={allowedSenders}
      defaultSender={defaultSender}
      loading={loading}
      onRefresh={onRefresh}
      onDeleteOne={onDeleteOne}
      onClearAll={onClearAll}
    />
  );
}
