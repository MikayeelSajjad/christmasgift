"use client";

import { Inbox, RefreshCw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionCard } from "@/components/admin/AdminFields";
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

const pktFormatter = new Intl.DateTimeFormat("en-PK", {
  timeZone: "Asia/Karachi",
  dateStyle: "medium",
  timeStyle: "short",
  hour12: true,
});

function formatPktDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return `${pktFormatter.format(parsed)} PKT`;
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
  const [senderFilter, setSenderFilter] = useState<string>("All");
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [clearingAll, setClearingAll] = useState(false);

  const senderFilterOptions = useMemo(() => {
    const map = new Map<string, string>();
    const addCandidate = (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!map.has(key)) map.set(key, clean);
    };

    addCandidate("Santa");
    addCandidate(defaultSender);
    for (const s of allowedSenders) addCandidate(s);
    for (const r of replies) addCandidate(r.senderName);

    return Array.from(map.values());
  }, [allowedSenders, defaultSender, replies]);

  const filteredReplies = useMemo(() => {
    if (senderFilter === "All") return replies;
    return replies.filter(
      (r) => r.senderName.trim().toLowerCase() === senderFilter.toLowerCase()
    );
  }, [replies, senderFilter]);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await onDeleteOne(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleConfirmClearAll = async () => {
    setClearingAll(true);
    try {
      await onClearAll();
      setConfirmClearAll(false);
    } finally {
      setClearingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Visitor Replies Inbox"
        description="Heartfelt Christmas wishes sent by visitors from the final gift screen (times in PKT)."
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter replies by sender"
              value={senderFilter}
              onChange={(e) => setSenderFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-medium text-amber-100 focus:border-amber-400 focus:outline-none"
            >
              <option value="All">All Senders ({replies.length})</option>
              {senderFilterOptions.map((sender) => (
                <option key={sender} value={sender}>
                  To: {sender}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.12] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            {replies.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        }
      >
        {confirmClearAll && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-950/50 p-4">
            <p className="text-xs font-medium text-red-100">
              Delete all {replies.length} replies permanently?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.12]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={clearingAll}
                onClick={handleConfirmClearAll}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
              >
                {clearingAll ? "Clearing..." : "Confirm Clear All"}
              </button>
            </div>
          </div>
        )}

        {filteredReplies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-amber-300/20 bg-black/25 p-10 text-center">
            <Inbox className="mx-auto h-9 w-9 text-amber-300/65" />
            <p className="mt-3 text-sm font-medium text-amber-100">
              {replies.length === 0
                ? "No replies received yet"
                : `No replies addressed to "${senderFilter}"`}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              When visitors unwrap their final gift and send a reply, it will
              appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReplies.map((reply) => (
              <article
                key={reply.id}
                className="rounded-2xl border border-white/10 bg-black/30 p-4 transition hover:border-amber-300/25"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-serif text-lg font-bold text-amber-50">
                      {reply.visitorName}
                    </h4>
                    <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                      To: {reply.senderName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <time
                      dateTime={reply.createdAt}
                      className="text-[11px] text-slate-400"
                    >
                      {formatPktDateTime(reply.createdAt)}
                    </time>
                    <button
                      type="button"
                      disabled={deletingId === reply.id}
                      onClick={() => handleDelete(reply.id)}
                      title="Delete reply"
                      aria-label={`Delete reply from ${reply.visitorName}`}
                      className="rounded-lg border border-red-400/25 bg-red-500/10 p-1.5 text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200/95">
                  {reply.message}
                </p>
              </article>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
