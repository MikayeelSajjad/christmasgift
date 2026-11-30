import { NextResponse } from "next/server";
import { hashPassword, isAdminAuthenticated, verifyPassword } from "@/lib/auth";
import { setAdminPasswordHash } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword.trim() : "";
    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters" },
        { status: 400 }
      );
    }

    if (typeof body?.currentPassword === "string" && body.currentPassword) {
      const matches = await verifyPassword(body.currentPassword);
      if (!matches) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 }
        );
      }
    }

    const hash = hashPassword(newPassword);
    await setAdminPasswordHash(hash);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/admin/password error:", error);
    return NextResponse.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}
