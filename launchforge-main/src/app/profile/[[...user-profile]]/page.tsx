import Link from "next/link";
import { Suspense } from "react";
import { UserProfile } from "@clerk/nextjs";
import styles from "../../auth.module.css";
import { SiteNav } from "@/components/site-nav";

const clerkAppearance = {
  variables: {
    colorPrimary: "#6366f1",
    colorBackground: "#0e1422",
    colorText: "#ffffff",
    colorTextSecondary: "#94a3b8",
    colorInputBackground: "#111827",
    colorInputText: "#ffffff",
    colorNeutral: "#ffffff",
    colorTextOnPrimaryBackground: "#ffffff",
    borderRadius: "12px",
    fontFamily: '"Plus Jakarta Sans", sans-serif',
  },
  elements: {
    rootBox: {
      color: "#ffffff",
    },
    card: {
      backgroundColor: "#0e1422",
      border: "1px solid rgba(255, 255, 255, 0.14)",
      boxShadow: "0 20px 50px rgba(0, 0, 0, 0.7)",
      borderRadius: "16px",
      color: "#ffffff",
    },
    scrollBox: {
      backgroundColor: "#0e1422",
    },
    pageScrollBox: {
      backgroundColor: "#0e1422",
    },
    headerTitle: {
      color: "#ffffff",
      fontWeight: "800",
    },
    headerSubtitle: {
      color: "#94a3b8",
    },
    navbar: {
      backgroundColor: "#0b0f19",
      borderRight: "1px solid rgba(255, 255, 255, 0.1)",
    },
    navbarTitle: {
      color: "#94a3b8",
      textTransform: "uppercase",
      letterSpacing: "0.06em",
      fontSize: "0.75rem",
      fontWeight: "700",
    },
    navbarButton: {
      color: "#cbd5e1",
      borderRadius: "8px",
    },
    profileSectionTitle: {
      color: "#ffffff",
    },
    profileSectionTitleText: {
      color: "#ffffff",
      fontWeight: "700",
      fontSize: "1.1rem",
    },
    profileSectionContent: {
      color: "#f8fafc",
    },
    profileSectionItem: {
      color: "#f8fafc",
    },
    profileSectionPrimaryDescription: {
      color: "#94a3b8",
    },
    userPreviewPrimaryIdentifier: {
      color: "#ffffff",
      fontWeight: "600",
    },
    userPreviewSecondaryIdentifier: {
      color: "#94a3b8",
    },
    userPreviewTextContainer: {
      color: "#ffffff",
    },
    profileItem: {
      color: "#f8fafc",
    },
    profileItemContent: {
      color: "#f8fafc",
    },
    identityPreviewText: {
      color: "#ffffff",
    },
    identityPreviewEditButton: {
      color: "#818cf8",
    },
    formButtonPrimary: {
      backgroundColor: "#6366f1",
      color: "#ffffff",
      borderRadius: "10px",
      fontWeight: "700",
    },
    formButtonReset: {
      color: "#818cf8",
      fontWeight: "600",
    },
    profileSectionAction: {
      color: "#818cf8",
      fontWeight: "600",
    },
    menuButton: {
      color: "#94a3b8",
    },
    badge: {
      backgroundColor: "rgba(99, 102, 241, 0.2)",
      color: "#818cf8",
      border: "1px solid rgba(99, 102, 241, 0.4)",
    },
  },
};

export const dynamic = "force-dynamic";

function ProfileContent() {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const hasClerkKey = Boolean(
    clerkKey &&
      clerkKey.startsWith("pk_") &&
      !clerkKey.includes("your_clerk") &&
      !clerkKey.includes("pk_live_xxxx"),
  );

  if (!hasClerkKey) {
    return (
      <div className={styles.setupGuideCard}>
        <h3>Guest Founder Profile</h3>
        <p>
          You are currently in guest preview mode. When you link your Clerk keys in
          <code>.env.local</code>, this page will host full account security settings,
          multi-factor authentication, and connected OAuth accounts.
        </p>
        <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
          <Link href="/build" className={styles.guestActionBtn}>
            Open Builder
          </Link>
          <Link
            href="/showcase"
            className={styles.guestActionBtn}
            style={{ background: "rgba(255, 255, 255, 0.05)" }}
          >
            Explore Showcase
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
      <UserProfile path="/profile" routing="path" appearance={clerkAppearance} />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <main className={styles.page}>
      <SiteNav />

      <section className={styles.profileShell}>
        <div className={styles.profileHeader}>
          <p className={styles.kicker}>Founder Account</p>
          <h1>Manage Account & Security</h1>
          <p>
            Review authentication methods, email preferences, and personal security settings.
          </p>
        </div>

        <Suspense
          fallback={
            <div className={styles.setupGuideCard}>
              <div className="skeleton" style={{ height: 350 }} />
            </div>
          }
        >
          <ProfileContent />
        </Suspense>
      </section>
    </main>
  );
}
