"use client";

import { FormEvent, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import styles from "./page.module.css";
import { StartupBrief, StartupIdea } from "@/lib/supabase";
import { StartupPlanTemplate } from "@/components/startup-plan-template";
import { ensureStartupPlan } from "@/lib/plan-generator";
import { StartupPlan } from "@/lib/plan-types";

const PRESETS = [
  {
    label: "Cafe Ordering Bot",
    text: "AI assistant that helps boutique coffee shops automate inventory reordering from supplier WhatsApp chats",
  },
  {
    label: "Airbnb Cleaner Dispatcher",
    text: "Micro-SaaS that analyzes Airbnb reviews and automatically schedules cleaners for recurring guest complaints",
  },
  {
    label: "Dental Emergency Ads",
    text: "Tool that auto-generates localized Google Search Ads for dental clinics based on open emergency calendar slots",
  },
  {
    label: "GitHub CI Healer",
    text: "Autonomous CLI agent that parses failing GitHub Actions CI logs, fixes the code, and creates a verified pull request",
  },
];

const GENERATION_STEPS = [
  "Analyzing market gap & acute friction...",
  "Profiling hyper-specific buyer persona (ICP)...",
  "Specifying 2-week MVP scope (cutting non-essentials)...",
  "Engineering unfair acquisition wedge & launch move...",
  "Compiling strategic risk & validation assumptions...",
];

export function StartupBuilder() {
  const searchParams = useSearchParams();
  const [prompt, setPrompt] = useState(() => searchParams.get("prompt") || "");
  const [brief, setBrief] = useState<StartupBrief | null>(null);
  const [plan, setPlan] = useState<StartupPlan | null>(null);
  const [savedIdea, setSavedIdea] = useState<StartupIdea | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [isAiGenerated, setIsAiGenerated] = useState<boolean | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState("");

  // Rotate generation steps for realistic feedback
  useEffect(() => {
    if (!isLoading) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 1400);
    return () => clearInterval(interval);
  }, [isLoading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setDeleteSuccessMsg("");
    setBrief(null);
    setPlan(null);
    setSavedIdea(null);
    setIsAiGenerated(null);
    setActiveStep(0);
    setConfirmDelete(false);

    const cleanPrompt = prompt.trim();
    if (cleanPrompt.length < 8) {
      setError("Please describe your idea with at least 8 characters.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/generate-startup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: cleanPrompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not generate startup brief.");
      }

      if (!data.brief) {
        throw new Error("Received an unexpected format from generator.");
      }

      setBrief(data.brief);
      setSavedIdea(data.idea || null);
      setIsAiGenerated(Boolean(data.isAiGenerated));

      // Build the full plan from the brief/idea
      const generatedPlan = data.idea?.plan
        ? data.idea.plan
        : ensureStartupPlan({ ...data.brief, prompt: cleanPrompt });
      setPlan(generatedPlan);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not generate startup brief.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteIdea() {
    if (!savedIdea) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/ideas/${savedIdea.id}`, { method: "DELETE" });
      if (res.ok) {
        const deletedName = brief?.name || "Startup idea";
        setBrief(null);
        setPlan(null);
        setSavedIdea(null);
        setDeleteSuccessMsg(`✓ "${deletedName}" was successfully deleted from Supabase.`);
      }
    } catch (err) {
      console.error("Error deleting idea:", err);
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <div className={styles.builderCard}>
      {/* Preset Inspirations */}
      <div className={styles.presetGroup}>
        <span className={styles.presetLabel}>Quick Inspirations:</span>
        <div className={styles.presetButtons}>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={styles.presetBtn}
              onClick={() => setPrompt(preset.text)}
              disabled={isLoading}
            >
              + {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className={styles.inputGroup}>
          <div className={styles.inputHeader}>
            <label className={styles.inputLabel} htmlFor="startup-idea-input">
              What are you trying to build and who should it help?
            </label>
            <span className={styles.charCount}>{prompt.length} chars</span>
          </div>

          <textarea
            id="startup-idea-input"
            className={styles.textarea}
            placeholder="e.g. A lightweight WhatsApp assistant that allows boutique coffee shops to automate bean ordering from roasters..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isLoading}
          />
        </div>

        <div className={styles.actionBar}>
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isLoading || prompt.trim().length < 8}
          >
            {isLoading ? (
              <>
                <span className={styles.spinner} style={{ width: 16, height: 16 }} />
                <span>Forging Blueprint...</span>
              </>
            ) : (
              <>
                <span>Generate Startup Blueprint</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Delete Success Alert */}
      {deleteSuccessMsg && (
        <div
          style={{
            marginTop: "1.25rem",
            padding: "0.85rem 1.15rem",
            background: "rgba(16, 185, 129, 0.12)",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            borderRadius: "10px",
            color: "#34d399",
            fontSize: "0.9rem",
            fontWeight: 600,
          }}
        >
          {deleteSuccessMsg}
        </div>
      )}

      {/* Error Alert */}
      {error && <div className={styles.errorAlert}>{error}</div>}

      {/* Generation Progress */}
      {isLoading && (
        <div className={styles.loadingState}>
          <div className={styles.pulseOrb} />
          <div>
            <h4 className={styles.loadingStepTitle}>
              {GENERATION_STEPS[activeStep]}
            </h4>
            <p className={styles.loadingStepSub}>
              Gemini AI is synthesizing market frictions, wedge strategies, and lean scope.
            </p>
          </div>
        </div>
      )}

      {/* Result - Full Plan Template */}
      {plan && brief && !isLoading && (
        <section style={{ marginTop: "2rem" }}>
          {/* AI / Fallback badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "1rem",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.8rem",
                fontWeight: 600,
                padding: "0.3rem 0.85rem",
                borderRadius: "99px",
                background: isAiGenerated
                  ? "rgba(16, 185, 129, 0.15)"
                  : "rgba(245, 158, 11, 0.15)",
                border: `1px solid ${isAiGenerated ? "rgba(16,185,129,0.4)" : "rgba(245,158,11,0.4)"}`,
                color: isAiGenerated ? "#34d399" : "#fbbf24",
              }}
            >
              {isAiGenerated ? "✦ AI-Generated" : "⚡ Instant Blueprint"}
              {isAiGenerated && (
                <span style={{ opacity: 0.7, fontWeight: 400 }}>via Gemini</span>
              )}
            </div>

            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {savedIdea && (
                <button
                  type="button"
                  onClick={handleDeleteIdea}
                  style={{
                    fontSize: "0.8rem",
                    padding: "0.35rem 0.75rem",
                    borderRadius: "8px",
                    background: confirmDelete
                      ? "rgba(239, 68, 68, 0.2)"
                      : "rgba(255,255,255,0.05)",
                    border: `1px solid ${confirmDelete ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)"}`,
                    color: confirmDelete ? "#f87171" : "#94a3b8",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  {isDeleting ? "Deleting..." : confirmDelete ? "⚠️ Confirm Delete?" : "🗑️ Delete"}
                </button>
              )}

              <Link
                href="/showcase"
                style={{
                  fontSize: "0.8rem",
                  padding: "0.35rem 0.75rem",
                  borderRadius: "8px",
                  background: "rgba(99,102,241,0.12)",
                  border: "1px solid rgba(99,102,241,0.3)",
                  color: "var(--primary-light)",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                }}
              >
                Explore Showcase →
              </Link>
            </div>
          </div>

          {/* The Full Plan Template */}
          <StartupPlanTemplate plan={plan} />

          {/* Supabase Saved Notice */}
          {savedIdea && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "0.825rem",
                color: "var(--text-dim)",
                paddingTop: "1rem",
                marginTop: "1rem",
                borderTop: "1px solid var(--border)",
              }}
            >
              <span>✓ Persisted to Supabase Database (ID #{savedIdea.id})</span>
              <Link
                href="/showcase"
                style={{ color: "var(--primary-light)", textDecoration: "underline" }}
              >
                Explore community ideas →
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
