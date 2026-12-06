"use client";

import { Inbox } from "lucide-react";
import { useMemo } from "react";
import { SenderInboxSection } from "@/components/admin/tabs/SenderInboxSection";
import type { VisitorReply } from "@/lib/types";

interface RepliesTabProps {
  replies: VisitorReply[];
  allowedSenders: string[];
  defaultSender: string;
  loading: boolean;
  onRefresh: () => void;
  onDeleteOne: (id: number) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export function RepliesTab({
  replies,
  allowedSenders,
  defaultSender,
  loading,
  onRefresh,
  onDeleteOne,
  onClearAll,
}: RepliesTabProps) {
  const items = useMemo(
    () =>
      replies.map((r) => ({
        id: r.id,
        visitorName: r.visitorName,
        senderName: r.senderName,
        body: r.message,
        createdAt: r.createdAt,
      })),
    [replies]
  );

  return (
    <SenderInboxSection
      title="Visitor Replies Inbox"
      description="Heartfelt Christmas wishes sent by visitors from the final gift screen (times in PKT)."
      pillPrefix="To:"
      emptyIcon={Inbox}
      emptyTitle="No replies received yet"
      emptySubtitle="When visitors unwrap their final gift and send a reply, it will appear here."
      itemNoun="replies"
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
