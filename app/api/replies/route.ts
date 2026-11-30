import { connection, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  createReply,
  deleteAllReplies,
  deleteReplyById,
  getConfig,
  getReplies,
} from "@/lib/db";
import { resolveAllowedSender } from "@/lib/personalize";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      visitorName?: string;
      senderName?: string;
      message?: string;
    };

    const visitorName =
      typeof body?.visitorName === "string"
        ? body.visitorName.trim().slice(0, 60)
        : "";
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (!visitorName) {
      return NextResponse.json(
        { error: "Visitor name is required." },
        { status: 400 }
      );
    }

    if (!message) {
      return NextResponse.json(
        { error: "Reply message cannot be empty." },
        { status: 400 }
      );
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { error: "Reply message must be 1000 characters or fewer." },
        { status: 400 }
      );
    }

    const config = await getConfig();
    const validatedSenderName = resolveAllowedSender(
      body?.senderName,
      config.general.allowedSenders,
      config.general.defaultSender || "Santa"
    );

    const reply = await createReply(visitorName, validatedSenderName, message);
    return NextResponse.json({ success: true, reply }, { status: 201 });
  } catch (error) {
    console.error("POST /api/replies error:", error);
    return NextResponse.json(
      { error: "Failed to save reply." },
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

    const replies = await getReplies();
    return NextResponse.json(
      { replies },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/replies error:", error);
    return NextResponse.json(
      { error: "Failed to load replies." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const clearAll = searchParams.get("all");

    if (clearAll === "true") {
      await deleteAllReplies();
      return NextResponse.json({ success: true });
    }

    const idParam = searchParams.get("id");
    const id = idParam ? Number(idParam) : NaN;
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Valid reply id or ?all=true is required." },
        { status: 400 }
      );
    }

    await deleteReplyById(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/replies error:", error);
    return NextResponse.json(
      { error: "Failed to delete reply." },
      { status: 500 }
    );
  }
}
