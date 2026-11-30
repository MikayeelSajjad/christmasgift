import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { resetConfig } from "@/lib/db";

export async function POST() {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const config = await resetConfig();
    return NextResponse.json({ ok: true, config });
  } catch (error) {
    console.error("POST /api/config/reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset configuration" },
      { status: 500 }
    );
  }
}
