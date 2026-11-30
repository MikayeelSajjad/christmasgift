import { connection, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminPasswordHash } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const authenticated = await isAdminAuthenticated();
    const customHash = authenticated ? await getAdminPasswordHash() : null;
    const dbMode = process.env.TURSO_DATABASE_URL?.trim() ? "turso" : "local";
    return NextResponse.json(
      {
        authenticated,
        usingCustomPassword: Boolean(customHash),
        dbMode: authenticated ? dbMode : undefined,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/admin/status error:", error);
    return NextResponse.json(
      { authenticated: false, usingCustomPassword: false },
      { status: 500 }
    );
  }
}
