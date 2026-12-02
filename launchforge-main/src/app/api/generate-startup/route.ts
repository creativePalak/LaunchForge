import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { generateStartupBrief } from "@/lib/gemini";
import { saveStartupIdea } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt || prompt.length < 8) {
      return NextResponse.json(
        { error: "Please write at least 8 characters describing your startup idea." },
        { status: 400 },
      );
    }

    const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    const hasClerkKey = Boolean(
      clerkKey &&
        clerkKey.startsWith("pk_") &&
        !clerkKey.includes("your_clerk") &&
        !clerkKey.includes("pk_live_xxxx"),
    );

    let userId: string | null = null;
    let userEmail: string | null = null;
    let userName: string | null = null;

    if (hasClerkKey) {
      try {
        const session = await auth();
        if (!session?.userId) {
          return NextResponse.json(
            { error: "Authentication required. Please log in to forge startups." },
            { status: 401 },
          );
        }
        userId = session.userId;
        const user = await currentUser();
        userEmail = user?.emailAddresses?.[0]?.emailAddress || null;
        userName =
          user?.firstName && user?.lastName
            ? `${user.firstName} ${user.lastName}`
            : user?.firstName || user?.username || "Authenticated Founder";
      } catch {
        return NextResponse.json(
          { error: "Authentication session expired. Please log in again." },
          { status: 401 },
        );
      }
    }

    // Generate startup brief via Gemini (with automatic model failover & topic fallback)
    const { brief, isAiGenerated, modelUsed } = await generateStartupBrief(prompt);

    // Persist to Supabase
    const idea = await saveStartupIdea({
      prompt,
      brief,
      userId,
      userEmail,
      userName,
    });

    return NextResponse.json({
      brief,
      idea,
      isAiGenerated,
      modelUsed,
      savedTo: "supabase",
    });
  } catch (error) {
    console.error("API /api/generate-startup error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate startup brief. Please try again.",
      },
      { status: 500 },
    );
  }
}
