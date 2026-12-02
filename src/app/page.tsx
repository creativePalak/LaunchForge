import Link from "next/link";
import styles from "./page.module.css";
import { SiteNav } from "@/components/site-nav";

const quickPrompts = [
  "AI assistant that automates weekly inventory reordering for boutique cafes",
  "Micro-SaaS for Airbnb hosts that monitors guest reviews and auto-dispatches cleaners",
  "Developer CLI tool that automatically fixes failing GitHub Action CI steps with AI",
  "Google Search ad optimizer that only bids on emergency dental slots when clinic has vacancies",
];

export default function Home() {
  return (
    <div className={styles.page}>
      <SiteNav />

      <main>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <div className={styles.kickerBadge}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "var(--accent-emerald)",
                }}
              />
              <span>Powered by Gemini 2.0 & Supabase</span>
            </div>

            <h1 className={styles.heroTitle}>
              Turn a messy idea into a{" "}
              <span className={styles.gradientText}>startup you can launch.</span>
            </h1>

            <p className={styles.lede}>
              Describe your raw concept in one sentence. LaunchForge generates a
              laser-focused customer persona, 2-week MVP scope, unfair go-to-market wedge,
              and Day-1 launch playbook — backed by secure Clerk authentication and Supabase persistence.
            </p>

            <div className={styles.heroActions}>
              <Link href="/build" className={styles.primaryCta}>
                <span>Open Idea Builder</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <Link href="/showcase" className={styles.secondaryCta}>
                <span>Explore Showcase</span>
              </Link>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className={styles.heroPreviewCard}>
            <div className={styles.previewTop}>
              <span className={styles.previewBadge}>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                AI Generated Blueprint
              </span>
              <span
                style={{
                  fontSize: "0.75rem",
                  fontFamily: "JetBrains Mono, monospace",
                  color: "var(--text-dim)",
                }}
              >
                Gemini 2.0 Flash
              </span>
            </div>

            <h2 className={styles.previewName}>BeanFlow AI</h2>
            <p className={styles.previewPitch}>
              Autonomous inventory ordering for specialty coffee shops parsed directly
              from messy supplier WhatsApp messages.
            </p>

            <div className={styles.previewGrid}>
              <div className={styles.previewItem}>
                <span>Target ICP</span>
                <p>Independent specialty cafe owners managing 2-5 busy locations.</p>
              </div>
              <div className={styles.previewItem}>
                <span>Acute Pain</span>
                <p>Losing 5-8 hours weekly reconciling bean bags on clipboards.</p>
              </div>
              <div className={styles.previewItem}>
                <span>2-Week MVP Scope</span>
                <p>Telegram/WhatsApp webhook that parses bean delivery photos & updates Google Sheets.</p>
              </div>
              <div className={styles.previewItem}>
                <span>Distribution Wedge</span>
                <p>Partner with artisan roasters who hate fielding chaotic text orders.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Prompts Section */}
        <section className={styles.quickPromptsSection}>
          <p className={styles.quickPromptsTitle}>
            Try one of these real-world ideas in the builder:
          </p>
          <div className={styles.promptPills}>
            {quickPrompts.map((promptText) => (
              <Link
                key={promptText}
                href={`/build?prompt=${encodeURIComponent(promptText)}`}
                className={styles.promptPill}
              >
                <span>âœ¨</span>
                <span>{promptText}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Feature Pillars */}
        <section className={styles.featuresGrid}>
          <article className={styles.featureCard}>
            <span className={styles.featureNumber}>01 / ICP</span>
            <h3>Find Your First 10 Buyers</h3>
            <p>
              Avoid broad, fictional market sizes. LaunchForge narrows your idea
              down to one hyper-specific persona with an urgent, burning pain point.
            </p>
          </article>

          <article className={styles.featureCard}>
            <span className={styles.featureNumber}>02 / MVP</span>
            <h3>Cut 80% of Useless Features</h3>
            <p>
              Get a ruthless 2-week MVP specification. Know exactly what to build first
              and what to leave out so you can launch before running out of steam.
            </p>
          </article>

          <article className={styles.featureCard}>
            <span className={styles.featureNumber}>03 / Wedge</span>
            <h3>Day-1 Unfair Distribution</h3>
            <p>
              Never launch to silence. Receive tactical, contrarian go-to-market moves
              specifically tailored to where your exact buyers hang out today.
            </p>
          </article>
        </section>

        {/* Final CTA Banner */}
        <section className={styles.ctaBanner}>
          <div className={styles.ctaInner}>
            <h2>Ready to pressure-test your next idea?</h2>
            <p>
              Stop overthinking in private notes. Generate your complete startup brief
              and launch strategy in under 10 seconds.
            </p>
            <Link href="/build" className={styles.primaryCta}>
              <span>Launch Builder Now</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

