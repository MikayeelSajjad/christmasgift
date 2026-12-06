import { connection, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  createVisitorWish,
  deleteAllVisitorWishes,
  getConfig,
  getVisitorWishes,
} from "@/lib/db";
import { resolveAllowedSender } from "@/lib/personalize";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      visitorName?: string;
      visitor_name?: string;
      senderName?: string;
      sender_name?: string;
      wishText?: string;
      wish_text?: string;
    };

    const rawVisitor = body?.visitorName ?? body?.visitor_name;
    const rawSender = body?.senderName ?? body?.sender_name;
    const rawWish = body?.wishText ?? body?.wish_text;

    const visitorName =
      typeof rawVisitor === "string" && rawVisitor.trim()
        ? rawVisitor.trim().slice(0, 60)
        : "Friend";
    const wishText = typeof rawWish === "string" ? rawWish.trim() : "";

    if (!wishText) {
      return NextResponse.json(
        { error: "Please enter a wish before sending." },
        { status: 400 }
      );
    }

    if (wishText.length > 500) {
      return NextResponse.json(
        { error: "Wish must be 500 characters or fewer." },
        { status: 400 }
      );
    }

    const config = await getConfig();
    const validatedSenderName = resolveAllowedSender(
      rawSender,
      config.general.allowedSenders,
      config.general.defaultSender || "Santa"
    );

    const wish = await createVisitorWish(
      visitorName,
      validatedSenderName,
      wishText
    );
    return NextResponse.json({ success: true, wish }, { status: 201 });
  } catch (error) {
    console.error("POST /api/wishes error:", error);
    return NextResponse.json(
      { error: "Failed to save wish." },
      { status: 500 }
    );
  }
}

export async function GET() {
  await connection();
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const wishes = await getVisitorWishes();
    return NextResponse.json(
      { wishes },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/wishes error:", error);
    return NextResponse.json(
      { error: "Failed to load wishes." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await deleteAllVisitorWishes();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/wishes error:", error);
    return NextResponse.json(
      { error: "Failed to clear wishes." },
      { status: 500 }
    );
  }
}
