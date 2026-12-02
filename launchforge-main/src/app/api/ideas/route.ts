import { NextRequest, NextResponse } from "next/server";
import { getStartupIdeas } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const category = searchParams.get("category") || undefined;
    const userId = searchParams.get("userId") || undefined;
    const limit = Number(searchParams.get("limit") || "30");

    const { ideas, source } = await getStartupIdeas({
      search,
      category,
      userId,
      limit,
    });

    return NextResponse.json({
      ideas,
      source,
      total: ideas.length,
    });
  } catch (error) {
    console.error("API /api/ideas error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch startup ideas.",
      },
      { status: 500 },
    );
  }
}
