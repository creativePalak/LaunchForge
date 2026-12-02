import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { StartupBuilder } from "./startup-builder";
import styles from "./page.module.css";
import { SiteNav } from "@/components/site-nav";

export const dynamic = "force-dynamic";

export default async function BuildPage() {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const hasClerkKey = Boolean(
    clerkKey &&
      clerkKey.startsWith("pk_") &&
      !clerkKey.includes("your_clerk") &&
      !clerkKey.includes("pk_live_xxxx"),
  );

  if (hasClerkKey) {
    const session = await auth();
    if (!session?.userId) {
      redirect("/login?redirect_url=/build");
    }
  }

  return (
    <main className={styles.page}>
      <SiteNav />

      <section className={styles.shell}>
        <div className={styles.intro}>
          <div className={styles.kicker}>
            <span>✦</span>
            <span>Idea Workspace & Strategy Forge</span>
          </div>
          <h1 className={styles.title}>Describe the startup you want to build.</h1>
          <p className={styles.subtitle}>
            Write a rough prompt. Google Gemini turns it into an actionable,
            battle-tested startup brief, MVP scope, and launch strategy in seconds.
          </p>
        </div>

        <Suspense
          fallback={
            <div className={styles.builderCard}>
              <div
                className="skeleton"
                style={{ width: "100%", height: 220 }}
              />
            </div>
          }
        >
          <StartupBuilder />
        </Suspense>
      </section>
    </main>
  );
}
