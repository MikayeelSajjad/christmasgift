"use client";

import {
  CheckCircle2,
  ExternalLink,
  Gift,
  Inbox,
  LogOut,
  Mail,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Star,
  Trees,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckInNiceListTab } from "@/components/admin/tabs/CheckInNiceListTab";
import { FinaleSecurityTab } from "@/components/admin/tabs/FinaleSecurityTab";
import { GeneralThemeTab } from "@/components/admin/tabs/GeneralThemeTab";
import { RepliesTab } from "@/components/admin/tabs/RepliesTab";
import { StockingLetterTab } from "@/components/admin/tabs/StockingLetterTab";
import { TreeFrostTab } from "@/components/admin/tabs/TreeFrostTab";
import { VipOverridesTab } from "@/components/admin/tabs/VipOverridesTab";
import { WishVaultTab } from "@/components/admin/tabs/WishVaultTab";
import { DEFAULT_CHRISTMAS_CONFIG } from "@/lib/defaultConfig";
import type { ChristmasConfig, VisitorReply, VisitorWish } from "@/lib/types";

type AdminTabId =
  | "general"
  | "checkin"
  | "tree"
  | "letter"
  | "vip"
  | "finale"
  | "replies"
  | "wishes";

interface ToastState {
  id: number;
  message: string;
  type: "success" | "error";
}

interface AdminDashboardProps {
  dbMode: "turso" | "local";
  usingCustomPassword: boolean;
  onLoggedOut: () => void;
  onRefreshStatus: () => void;
}

const TABS: Array<{
  id: AdminTabId;
  label: string;
  icon: typeof Palette;
}> = [
  { id: "general", label: "General & Theme", icon: Palette },
  { id: "checkin", label: "Check-In & Star Check", icon: Sparkles },
  { id: "tree", label: "Tree & Fog Window", icon: Trees },
  { id: "letter", label: "Wishes & Letter", icon: Mail },
  { id: "vip", label: "VIP People", icon: Users },
  { id: "finale", label: "Finale & Security", icon: Gift },
  { id: "replies", label: "Replies", icon: Inbox },
  { id: "wishes", label: "Wish Vault", icon: Star },
];

export function AdminDashboard({
  dbMode,
  usingCustomPassword,
  onLoggedOut,
  onRefreshStatus,
}: AdminDashboardProps) {
  const [config, setConfig] = useState<ChristmasConfig>(
    DEFAULT_CHRISTMAS_CONFIG
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>("");
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabId>("general");
  const [replies, setReplies] = useState<VisitorReply[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [wishes, setWishes] = useState<VisitorWish[]>([]);
  const [loadingWishes, setLoadingWishes] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), message, type });
      toastTimerRef.current = setTimeout(() => setToast(null), 4000);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [configRes, repliesRes, wishesRes] = await Promise.all([
          fetch("/api/config", { cache: "no-store" }),
          fetch("/api/replies", { cache: "no-store" }),
          fetch("/api/wishes", { cache: "no-store" }),
        ]);

        if (!configRes.ok) throw new Error("Failed to load config");
        const configData = (await configRes.json()) as {
          config?: ChristmasConfig;
        };
        if (!cancelled && configData.config) {
          setConfig(configData.config);
          setSavedSnapshot(JSON.stringify(configData.config));
        }

        if (!cancelled && repliesRes.ok) {
          const repliesData = (await repliesRes.json()) as {
            replies?: VisitorReply[];
          };
          if (Array.isArray(repliesData.replies)) {
            setReplies(repliesData.replies);
          }
        }

        if (!cancelled && wishesRes.ok) {
          const wishesData = (await wishesRes.json()) as {
            wishes?: VisitorWish[];
          };
          if (Array.isArray(wishesData.wishes)) {
            setWishes(wishesData.wishes);
          }
        }
      } catch {
        if (!cancelled) {
          notify("Could not load configuration from database.", "error");
        }
      } finally {
        if (!cancelled) setLoadingConfig(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const refreshReplies = useCallback(async () => {
    setLoadingReplies(true);
    try {
      const res = await fetch("/api/replies", { cache: "no-store" });
      if (res.status === 401) {
        onLoggedOut();
        return;
      }
      if (!res.ok) throw new Error("Failed to load replies");
      const data = (await res.json()) as { replies?: VisitorReply[] };
      setReplies(Array.isArray(data.replies) ? data.replies : []);
    } catch {
      notify("Could not refresh replies.", "error");
    } finally {
      setLoadingReplies(false);
    }
  }, [notify, onLoggedOut]);

  const handleDeleteReply = async (id: number) => {
    try {
      const res = await fetch(`/api/replies?id=${id}`, { method: "DELETE" });
      if (res.status === 401) {
        onLoggedOut();
        return;
      }
      if (!res.ok) throw new Error("Delete failed");
      setReplies((prev) => prev.filter((r) => r.id !== id));
      notify("Reply deleted.", "success");
    } catch {
      notify("Failed to delete reply.", "error");
    }
  };

  const handleClearAllReplies = async () => {
    try {
      const res = await fetch("/api/replies?all=true", { method: "DELETE" });
      if (res.status === 401) {
        onLoggedOut();
        return;
      }
      if (!res.ok) throw new Error("Clear all failed");
      setReplies([]);
      notify("All replies cleared.", "success");
    } catch {
      notify("Failed to clear replies.", "error");
    }
  };

  const refreshWishes = useCallback(async () => {
    setLoadingWishes(true);
    try {
      const res = await fetch("/api/wishes", { cache: "no-store" });
      if (res.status === 401) {
        onLoggedOut();
        return;
      }
      if (!res.ok) throw new Error("Failed to load wishes");
      const data = (await res.json()) as { wishes?: VisitorWish[] };
      setWishes(Array.isArray(data.wishes) ? data.wishes : []);
    } catch {
      notify("Could not refresh wishes.", "error");
    } finally {
      setLoadingWishes(false);
    }
  }, [notify, onLoggedOut]);

  const handleDeleteWish = async (id: number) => {
    try {
      const res = await fetch(`/api/wishes/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        onLoggedOut();
        return;
      }
      if (!res.ok) throw new Error("Delete failed");
      setWishes((prev) => prev.filter((w) => w.id !== id));
      notify("Wish deleted.", "success");
    } catch {
      notify("Failed to delete wish.", "error");
    }
  };

  const handleClearAllWishes = async () => {
    try {
      const res = await fetch("/api/wishes", { method: "DELETE" });
      if (res.status === 401) {
        onLoggedOut();
        return;
      }
      if (!res.ok) throw new Error("Clear all failed");
      setWishes([]);
      notify("All wishes cleared.", "success");
    } catch {
      notify("Failed to clear wishes.", "error");
    }
  };

  const isDirty =
    savedSnapshot.length > 0 && JSON.stringify(config) !== savedSnapshot;

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      });

      if (res.status === 401) {
        onLoggedOut();
        return;
      }

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        notify(err.error || "Failed to save changes.", "error");
        return;
      }

      const data = (await res.json()) as { config?: ChristmasConfig };
      if (data.config) {
        setConfig(data.config);
        setSavedSnapshot(JSON.stringify(data.config));
      } else {
        setSavedSnapshot(JSON.stringify(config));
      }
      notify("Changes saved to database!", "success");
    } catch {
      notify("Network error while saving changes.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/config/reset", { method: "POST" });
      if (res.status === 401) {
        onLoggedOut();
        return;
      }
      if (!res.ok) {
        notify("Failed to reset configuration.", "error");
        return;
      }
      const data = (await res.json()) as { config?: ChristmasConfig };
      const resetValue = data.config ?? DEFAULT_CHRISTMAS_CONFIG;
      setConfig(resetValue);
      setSavedSnapshot(JSON.stringify(resetValue));
      setShowResetConfirm(false);
      notify("Configuration reset to factory defaults.", "success");
    } catch {
      notify("Network error while resetting.", "error");
    } finally {
      setResetting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    onLoggedOut();
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-[#0B1914] via-[#07120E] to-[#050B09] text-slate-100">
      {/* Sticky Top Action Bar */}
      <header className="sticky top-0 z-40 border-b border-amber-300/15 bg-[#091511]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-500/15 text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-lg font-bold text-amber-50 sm:text-xl">
                  Christmas Surprise CMS
                </h1>
                {isDirty && (
                  <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                    Unsaved
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Manage copy, theme, media & VIP overrides
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loadingConfig}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 shadow-[0_6px_18px_rgba(245,158,11,0.3)] transition hover:brightness-105 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <span>Preview Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.12]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset to Defaults</span>
              <span className="sm:hidden">Reset</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* 6-Tab Navigation Strip */}
        <nav
          aria-label="Admin sections"
          className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-amber-400/50 bg-amber-500/20 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.18)]"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.08]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    active ? "text-amber-300" : "text-slate-400"
                  }`}
                />
                <span>{tab.label}</span>
                {tab.id === "vip" && config.vipOverrides.length > 0 && (
                  <span className="rounded-full bg-amber-400/25 px-1.5 py-0.5 text-[10px] text-amber-200">
                    {config.vipOverrides.length}
                  </span>
                )}
                {tab.id === "replies" && (
                  <span className="rounded-full bg-emerald-400/25 px-1.5 py-0.5 text-[10px] text-emerald-200">
                    {replies.length}
                  </span>
                )}
                {tab.id === "wishes" && (
                  <span className="rounded-full bg-amber-400/25 px-1.5 py-0.5 text-[10px] text-amber-200">
                    {wishes.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        {loadingConfig ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
            <p className="mt-3 text-sm text-amber-100/80">
              Loading configuration...
            </p>
          </div>
        ) : (
          <>
            {activeTab === "general" && (
              <GeneralThemeTab
                general={config.general}
                onChange={(general) => setConfig({ ...config, general })}
              />
            )}

            {activeTab === "checkin" && (
              <CheckInNiceListTab
                checkIn={config.checkIn}
                niceList={config.niceList}
                onChangeCheckIn={(checkIn) => setConfig({ ...config, checkIn })}
                onChangeNiceList={(niceList) =>
                  setConfig({ ...config, niceList })
                }
              />
            )}

            {activeTab === "tree" && (
              <TreeFrostTab
                ornaments={config.ornaments}
                frostWindow={config.frostWindow}
                onChangeOrnaments={(ornaments) =>
                  setConfig({ ...config, ornaments })
                }
                onChangeFrostWindow={(frostWindow) =>
                  setConfig({ ...config, frostWindow })
                }
              />
            )}

            {activeTab === "letter" && (
              <StockingLetterTab
                stocking={config.stocking}
                letter={config.letter}
                onChangeStocking={(stocking) =>
                  setConfig({ ...config, stocking })
                }
                onChangeLetter={(letter) => setConfig({ ...config, letter })}
              />
            )}

            {activeTab === "vip" && (
              <VipOverridesTab
                overrides={config.vipOverrides}
                onChange={(vipOverrides) =>
                  setConfig({ ...config, vipOverrides })
                }
              />
            )}

            {activeTab === "finale" && (
              <FinaleSecurityTab
                finale={config.finale}
                fullConfig={config}
                dbMode={dbMode}
                usingCustomPassword={usingCustomPassword}
                onChangeFinale={(finale) => setConfig({ ...config, finale })}
                onImportConfig={(imported) => setConfig(imported)}
                onNotify={notify}
                onPasswordChanged={onRefreshStatus}
              />
            )}

            {activeTab === "replies" && (
              <RepliesTab
                replies={replies}
                allowedSenders={config.general.allowedSenders}
                defaultSender={config.general.defaultSender || "Santa"}
                loading={loadingReplies}
                onRefresh={() => void refreshReplies()}
                onDeleteOne={handleDeleteReply}
                onClearAll={handleClearAllReplies}
              />
            )}

            {activeTab === "wishes" && (
              <WishVaultTab
                wishes={wishes}
                allowedSenders={config.general.allowedSenders}
                defaultSender={config.general.defaultSender || "Santa"}
                loading={loadingWishes}
                onRefresh={() => void refreshWishes()}
                onDeleteOne={handleDeleteWish}
                onClearAll={handleClearAllWishes}
              />
            )}
          </>
        )}
      </main>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-red-400/35 bg-[#0F1F19] p-6 shadow-2xl">
            <h2 className="font-serif text-2xl font-bold text-amber-50">
              Reset to Defaults?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              This will restore all text, colors, wishes, letter content, and
              clear VIP overrides back to the original factory template. Your
              admin password will not be changed.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/[0.12]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={handleReset}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-red-500 disabled:opacity-60"
              >
                {resetting ? "Resetting..." : "Yes, Reset Everything"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl ${
            toast.type === "success"
              ? "border-emerald-400/40 bg-emerald-950/90 text-emerald-100"
              : "border-red-400/40 bg-red-950/90 text-red-100"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-white/60 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
