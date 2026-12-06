"use client";

import { RefreshCw, Trash2, type LucideIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionCard } from "@/components/admin/AdminFields";

export interface InboxItem {
  id: number;
  visitorName: string;
  senderName: string;
  body: string;
  createdAt: string;
}

interface SenderInboxSectionProps {
  title: string;
  description: string;
  pillPrefix: string;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptySubtitle: string;
  itemNoun: string;
  items: InboxItem[];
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

export function formatPktDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return `${pktFormatter.format(parsed)} PKT`;
}

export function SenderInboxSection({
  title,
  description,
  pillPrefix,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptySubtitle,
  itemNoun,
  items,
  allowedSenders,
  defaultSender,
  loading,
  onRefresh,
  onDeleteOne,
  onClearAll,
}: SenderInboxSectionProps) {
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
    for (const item of items) addCandidate(item.senderName);

    return Array.from(map.values());
  }, [allowedSenders, defaultSender, items]);

  const filteredItems = useMemo(() => {
    if (senderFilter === "All") return items;
    return items.filter(
      (item) =>
        item.senderName.trim().toLowerCase() === senderFilter.toLowerCase()
    );
  }, [items, senderFilter]);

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
        title={title}
        description={description}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={`Filter ${itemNoun} by sender`}
              value={senderFilter}
              onChange={(e) => setSenderFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-medium text-amber-100 focus:border-amber-400 focus:outline-none"
            >
              <option value="All">All Senders ({items.length})</option>
              {senderFilterOptions.map((sender) => (
                <option key={sender} value={sender}>
                  {pillPrefix} {sender}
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

            {items.length > 0 && (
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
              Delete all {items.length} {itemNoun} permanently?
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

        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-amber-300/20 bg-black/25 p-10 text-center">
            <EmptyIcon className="mx-auto h-9 w-9 text-amber-300/65" />
            <p className="mt-3 text-sm font-medium text-amber-100">
              {items.length === 0
                ? emptyTitle
                : `No ${itemNoun} matching "${senderFilter}"`}
            </p>
            <p className="mt-1 text-xs text-slate-400">{emptySubtitle}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-white/10 bg-black/30 p-4 transition hover:border-amber-300/25"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-serif text-lg font-bold text-amber-50">
                      {item.visitorName}
                    </h4>
                    <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                      {pillPrefix} {item.senderName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <time
                      dateTime={item.createdAt}
                      className="text-[11px] text-slate-400"
                    >
                      {formatPktDateTime(item.createdAt)}
                    </time>
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id)}
                      title={`Delete ${itemNoun}`}
                      aria-label={`Delete entry from ${item.visitorName}`}
                      className="rounded-lg border border-red-400/25 bg-red-500/10 p-1.5 text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200/95">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
