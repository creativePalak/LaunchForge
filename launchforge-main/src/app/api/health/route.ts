import { NextResponse } from "next/server";
import { getSupabaseConfigStatus } from "@/lib/supabase";
import { getGeminiConfigStatus } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabaseStatus = getSupabaseConfigStatus();
  const geminiStatus = getGeminiConfigStatus();
  const clerkPublishable = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const isClerkConfigured = Boolean(
    clerkPublishable &&
      clerkPublishable.trim().length > 10 &&
      !clerkPublishable.includes("pk_live_xxxx") &&
      !clerkPublishable.includes("your_clerk"),
  );

  return NextResponse.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    services: {
      supabase: {
        connected: supabaseStatus.isConfigured,
        type: supabaseStatus.type,
      },
      gemini: {
        active: geminiStatus.isConfigured,
        model: geminiStatus.model,
      },
      clerk: {
        configured: isClerkConfigured,
      },
    },
  });
}
