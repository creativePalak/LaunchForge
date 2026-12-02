import { Suspense } from "react";
import styles from "./page.module.css";
import { SiteNav } from "@/components/site-nav";
import { ShowcaseClient } from "./showcase-client";
import { getStartupIdeas } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function ShowcasePage() {
  const { ideas, source } = await getStartupIdeas({ limit: 40 });

  return (
    <main className={styles.page}>
      <SiteNav />

      <section className={styles.hero}>
        <div className={styles.kicker}>
          <span>✨</span>
          <span>Community Startup Forge</span>
        </div>
        <h1 className={styles.title}>Ideas forged with LaunchForge AI.</h1>
        <p className={styles.subtitle}>
          Browse startup briefs submitted by founders. Every idea is validated,
          broken down into a 2-week MVP scope and distribution wedge, and stored securely in Supabase.
        </p>
      </section>

      <Suspense
        fallback={
          <div className={styles.grid}>
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="skeleton"
                style={{ height: 340, borderRadius: 14 }}
              />
            ))}
          </div>
        }
      >
        <ShowcaseClient initialIdeas={ideas} source={source} />
      </Suspense>
    </main>
  );
}

