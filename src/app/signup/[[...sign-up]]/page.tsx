import Link from "next/link";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import styles from "../../auth.module.css";
import { SiteNav } from "@/components/site-nav";
import { PasswordEnforcer } from "@/components/password-enforcer";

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
    card: {
      backgroundColor: "#0e1422",
      border: "1px solid rgba(255, 255, 255, 0.14)",
      boxShadow: "0 20px 50px rgba(0, 0, 0, 0.7)",
      borderRadius: "16px",
      color: "#ffffff",
    },
    headerTitle: {
      color: "#ffffff",
      fontWeight: "800",
      fontSize: "1.45rem",
    },
    headerSubtitle: {
      color: "#94a3b8",
      fontSize: "0.925rem",
    },
    socialButtonsBlockButton: {
      backgroundColor: "#172033",
      border: "1px solid rgba(255, 255, 255, 0.16)",
      color: "#ffffff",
    },
    socialButtonsBlockButtonText: {
      color: "#ffffff",
      fontWeight: "600",
    },
    dividerLine: {
      backgroundColor: "rgba(255, 255, 255, 0.14)",
    },
    dividerText: {
      color: "#94a3b8",
      textTransform: "uppercase",
      fontWeight: "600",
      fontSize: "0.8rem",
    },
    formFieldLabel: {
      color: "#f1f5f9",
      fontWeight: "600",
      fontSize: "0.875rem",
    },
    formFieldInput: {
      backgroundColor: "#111827",
      border: "1px solid rgba(255, 255, 255, 0.18)",
      color: "#ffffff",
    },
    formButtonPrimary: {
      backgroundColor: "#6366f1",
      color: "#ffffff",
      fontWeight: "700",
      boxShadow: "0 4px 16px rgba(99, 102, 241, 0.45)",
    },
    footerActionText: {
      color: "#94a3b8",
    },
    footerActionLink: {
      color: "#818cf8",
      fontWeight: "700",
    },
    identityPreviewText: {
      color: "#ffffff",
    },
  },
};

export const dynamic = "force-dynamic";

function SignUpPanel() {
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
        <h3>Create Founder Account</h3>
        <p>
          Connect your free Clerk authentication keys in <code>.env.local</code> to activate
          instant sign-up with Google, GitHub, and email:
        </p>
        <div className={styles.codeSnippet}>
          NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...<br />
          CLERK_SECRET_KEY=sk_test_...
        </div>
        <p style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>
          Get free keys: <a href="https://dashboard.clerk.com" target="_blank" rel="noreferrer" style={{ color: "var(--primary-light)", textDecoration: "underline" }}>dashboard.clerk.com</a>
        </p>
      </div>
    );
  }

  return (
    <div className={styles.authPanel} style={{ flexDirection: "column", alignItems: "center" }}>
      <PasswordEnforcer />
      <SignUp
        path="/signup"
        routing="path"
        signInUrl="/login"
        fallbackRedirectUrl="/build"
        appearance={clerkAppearance}
      />
    </div>
  );
}

export default function SignUpPage() {
  return (
    <main className={styles.page}>
      <SiteNav />

      <section className={styles.shell}>
        <div className={styles.copy}>
          <p className={styles.kicker}>Join LaunchForge</p>
          <h1>Forge your startup with AI intelligence.</h1>
          <p>
            Create your account to unlock unlimited Gemini startup generations,
            store your private and public idea blueprints in Supabase, and get
            personalized launch checklists.
          </p>

          <div className={styles.proof}>
            <div className={styles.proofItem}>
              <span className={styles.proofIcon}>✓</span>
              <div>
                <strong>Password Policy: 15+ Characters</strong>
                <span>Meets Clerk's 15-character security policy.</span>
              </div>
            </div>

            <div className={styles.proofItem}>
              <span className={styles.proofIcon}>✓</span>
              <div>
                <strong>Protected Builder Access</strong>
                <span>All startup forging features require a verified founder session.</span>
              </div>
            </div>

            <div className={styles.proofItem}>
              <span className={styles.proofIcon}>✓</span>
              <div>
                <strong>Supabase Persistence & Gemini 2.5</strong>
                <span>Real-time storage for every startup idea you forge.</span>
              </div>
            </div>
          </div>
        </div>

        <Suspense fallback={<div className={styles.setupGuideCard}><div className="skeleton" style={{ height: 260 }} /></div>}>
          <SignUpPanel />
        </Suspense>
      </section>
    </main>
  );
}

