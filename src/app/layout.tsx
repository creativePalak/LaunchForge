import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppAuthProvider } from "@/components/auth-provider";

export const viewport: Viewport = {
  themeColor: "#07090e",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: "LaunchForge - AI Startup Builder & Strategy Forge",
  description:
    "Turn raw startup ideas into razor-sharp business briefs, target audience personas, 2-week MVP roadmaps, and go-to-market wedges using Gemini AI, Clerk Auth & Supabase.",
  keywords: [
    "AI startup generator",
    "startup validator",
    "Gemini API",
    "Supabase startup showcase",
    "Clerk authentication",
    "micro-SaaS ideas",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark", backgroundColor: "#07090e" }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&family=Public+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ backgroundColor: "#07090e", color: "#f8fafc", colorScheme: "dark" }}>
        <AppAuthProvider clerkPublishableKey={clerkPublishableKey}>
          {children}
        </AppAuthProvider>
      </body>
    </html>
  );
}
