import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteVisitorWishById } from "@/lib/db";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: rawId } = await context.params;
    const id = Number(rawId);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Valid wish id is required." },
        { status: 400 }
      );
    }

    await deleteVisitorWishById(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/wishes/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete wish." },
      { status: 500 }
    );
  }
}
