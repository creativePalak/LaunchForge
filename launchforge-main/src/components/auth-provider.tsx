"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";

const clerkDarkAppearance = {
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
    rootBox: {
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
    },
    headerSubtitle: {
      color: "#94a3b8",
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
    },
    formFieldLabel: {
      color: "#f1f5f9",
      fontWeight: "600",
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
    },
    footerActionText: {
      color: "#94a3b8",
    },
    footerActionLink: {
      color: "#818cf8",
      fontWeight: "700",
    },
    userPreviewPrimaryIdentifier: {
      color: "#ffffff",
      fontWeight: "600",
    },
    userPreviewSecondaryIdentifier: {
      color: "#94a3b8",
    },
  },
};

type FallbackAuthContextType = {
  isConfigured: boolean;
  isSignedIn: boolean;
  user: {
    id: string;
    fullName: string;
    primaryEmailAddress?: { emailAddress: string };
  } | null;
  signIn: () => void;
  signOut: () => void;
};

const FallbackAuthContext = createContext<FallbackAuthContextType>({
  isConfigured: false,
  isSignedIn: false,
  user: null,
  signIn: () => {},
  signOut: () => {},
});

export function useAppAuth() {
  return useContext(FallbackAuthContext);
}

export function AppAuthProvider({
  children,
  clerkPublishableKey,
}: {
  children: ReactNode;
  clerkPublishableKey?: string;
}) {
  const [guestSignedIn, setGuestSignedIn] = useState(true);

  const hasValidClerk = Boolean(
    clerkPublishableKey &&
      clerkPublishableKey.startsWith("pk_") &&
      !clerkPublishableKey.includes("your_clerk") &&
      !clerkPublishableKey.includes("pk_test_your") &&
      !clerkPublishableKey.includes("pk_live_xxxx"),
  );

  if (hasValidClerk) {
    return (
      <ClerkProvider
        publishableKey={clerkPublishableKey}
        signInUrl="/login"
        signUpUrl="/signup"
        afterSignOutUrl="/"
        appearance={clerkDarkAppearance}
      >
        {children}
      </ClerkProvider>
    );
  }

  // Graceful fallback when Clerk keys haven't been added to .env.local yet
  const fallbackValue: FallbackAuthContextType = {
    isConfigured: false,
    isSignedIn: guestSignedIn,
    user: guestSignedIn
      ? {
          id: "guest-founder-1",
          fullName: "Guest Founder",
          primaryEmailAddress: { emailAddress: "founder@launchforge.dev" },
        }
      : null,
    signIn: () => setGuestSignedIn(true),
    signOut: () => setGuestSignedIn(false),
  };

  return (
    <FallbackAuthContext.Provider value={fallbackValue}>
      {children}
    </FallbackAuthContext.Provider>
  );
}
