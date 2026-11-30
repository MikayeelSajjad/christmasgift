import { connection, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getConfig, saveConfig } from "@/lib/db";
import type { ChristmasConfig } from "@/lib/types";

export async function GET() {
  await connection();
  try {
    const config = await getConfig();
    return NextResponse.json(
      { config },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/config error:", error);
    return NextResponse.json(
      { error: "Failed to load configuration" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as
      | { config?: Partial<ChristmasConfig> }
      | Partial<ChristmasConfig>;
    const payload =
      body && typeof body === "object" && "config" in body && body.config
        ? body.config
        : (body as Partial<ChristmasConfig>);

    const updated = await saveConfig(payload);
    return NextResponse.json({ ok: true, config: updated });
  } catch (error) {
    console.error("PUT /api/config error:", error);
    return NextResponse.json(
      { error: "Failed to save configuration" },
      { status: 500 }
    );
  }
}
