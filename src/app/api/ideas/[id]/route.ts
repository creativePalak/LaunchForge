import { NextRequest, NextResponse } from "next/server";
import { likeStartupIdea, deleteStartupIdea } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (isNaN(numId)) {
      return NextResponse.json({ error: "Invalid idea ID." }, { status: 400 });
    }

    const likesCount = await likeStartupIdea(numId);
    return NextResponse.json({ success: true, likesCount });
  } catch (error) {
    console.error("API /api/ideas/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update like status." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (isNaN(numId)) {
      return NextResponse.json({ error: "Invalid idea ID." }, { status: 400 });
    }

    const success = await deleteStartupIdea(numId);
    return NextResponse.json({ success, deletedId: numId });
  } catch (error) {
    console.error("API DELETE /api/ideas/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete startup idea." },
      { status: 500 },
    );
  }
}
