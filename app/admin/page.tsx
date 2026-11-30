"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginScreen } from "@/components/admin/AdminLoginScreen";

interface AdminStatusResponse {
  authenticated: boolean;
  usingCustomPassword: boolean;
  dbMode?: "turso" | "local";
}

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [status, setStatus] = useState<AdminStatusResponse>({
    authenticated: false,
    usingCustomPassword: false,
    dbMode: "local",
  });

  const refreshStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AdminStatusResponse;
        setStatus({
          authenticated: Boolean(data.authenticated),
          usingCustomPassword: Boolean(data.usingCustomPassword),
          dbMode: data.dbMode ?? "local",
        });
      }
    } catch {
      setStatus((prev) => ({ ...prev, authenticated: false }));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const checkInitialStatus = async () => {
      try {
        const res = await fetch("/api/admin/status", { cache: "no-store" });
        if (!cancelled && res.ok) {
          const data = (await res.json()) as AdminStatusResponse;
          setStatus({
            authenticated: Boolean(data.authenticated),
            usingCustomPassword: Boolean(data.usingCustomPassword),
            dbMode: data.dbMode ?? "local",
          });
        }
      } catch {
        if (!cancelled) {
          setStatus((prev) => ({ ...prev, authenticated: false }));
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    };
    void checkInitialStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#07120E] text-amber-100">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
        <p className="mt-3 text-sm text-amber-200/80">
          Checking North Pole session...
        </p>
      </div>
    );
  }

  if (!status.authenticated) {
    return <AdminLoginScreen onSuccess={() => void refreshStatus()} />;
  }

  return (
    <AdminDashboard
      dbMode={status.dbMode ?? "local"}
      usingCustomPassword={status.usingCustomPassword}
      onLoggedOut={() =>
        setStatus((prev) => ({ ...prev, authenticated: false }))
      }
      onRefreshStatus={() => void refreshStatus()}
    />
  );
}
