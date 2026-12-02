"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Show, SignOutButton } from "@clerk/nextjs";
import styles from "./site-nav.module.css";

export function SiteNav() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const hasClerkKey = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith("pk_") &&
      !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("your_clerk"),
  );

  return (
    <header className={styles.navWrapper}>
      <div className={styles.navInner}>
        <Link className={styles.brand} href="/" aria-label="LaunchForge Home">
          <div className={styles.brandIcon}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
              <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
              <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
              <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
            </svg>
          </div>
          <span>LaunchForge</span>
          <span className={styles.brandBadge}>AI Forge</span>
        </Link>

        <nav className={styles.navLinks} aria-label="Main Navigation">
          <Link
            href="/"
            className={`${styles.navLink} ${pathname === "/" ? styles.activeLink : ""}`}
          >
            Home
          </Link>
          <Link
            href="/build"
            className={`${styles.navLink} ${pathname === "/build" ? styles.activeLink : ""}`}
          >
            Builder
          </Link>
          <Link
            href="/showcase"
            className={`${styles.navLink} ${pathname === "/showcase" ? styles.activeLink : ""}`}
          >
            Showcase
          </Link>
        </nav>

        <div className={styles.authGroup}>
          {!mounted ? (
            <div style={{ width: 80, height: 32 }} />
          ) : hasClerkKey ? (
            <>
              <Show when="signed-in">
                <Link
                  href="/profile"
                  className={`${styles.userProfileLink} ${pathname === "/profile" ? styles.activeProfileLink : ""}`}
                  aria-label="Founder Profile"
                >
                  <span className={styles.profileAvatarIcon}>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <span>Profile</span>
                </Link>
                <SignOutButton redirectUrl="/">
                  <button type="button" className={styles.loginBtn}>
                    Log out
                  </button>
                </SignOutButton>
              </Show>
              <Show when="signed-out">
                <Link href="/login" className={styles.loginBtn}>
                  Log in
                </Link>
                <Link href="/signup" className={styles.signupBtn}>
                  Sign up
                  <svg
                    width="14"
                    height="14"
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
              </Show>
            </>
          ) : (
            <>
              <Link href="/profile" className={styles.userProfileLink}>
                <span className={styles.profileAvatarIcon}>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <span>Profile</span>
              </Link>
              <Link href="/login" className={styles.loginBtn}>
                Log in
              </Link>
              <Link href="/signup" className={styles.signupBtn}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
