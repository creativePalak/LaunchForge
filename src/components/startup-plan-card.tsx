"use client";

import React, { useState } from "react";
import Link from "next/link";
import styles from "./startup-plan-card.module.css";
import { ensureStartupPlan } from "@/lib/plan-generator";
import { StartupIdea } from "@/lib/supabase";

interface StartupPlanCardProps {
  idea: StartupIdea | Record<string, unknown>;
  onSelect: (idea: StartupIdea | Record<string, unknown>) => void;
  onLike?: (id: number) => void;
  isLiked?: boolean;
  onDelete?: (id: number) => void;
  isDeleting?: boolean;
  isConfirmingDelete?: boolean;
}

function formatMoney(n: number | string): string {
  const num = Number(n) || 0;
  if (num >= 1e5) return "₹" + Math.round(num / 1e4) / 10 + "L";
  if (num >= 1e3) return "₹" + Math.round(num / 1e3) + "K";
  return "₹" + num;
}

export function StartupPlanCard({
  idea,
  onSelect,
  onLike,
  isLiked = false,
  onDelete,
  isDeleting = false,
  isConfirmingDelete = false,
}: StartupPlanCardProps) {
  const [copied, setCopied] = useState(false);
  const plan = ensureStartupPlan(idea as Record<string, unknown>);
  const ideaAsAny = idea as Record<string, unknown>;

  const costs = plan.costs || [];
  const totCosts = costs.reduce(
    (acc: number[], c) => [acc[0] + (+c.min || 0), acc[1] + (+c.max || 0)],
    [0, 0]
  );
  const capitalStr =
    totCosts[0] > 0
      ? `${formatMoney(totCosts[0])}–${formatMoney(totCosts[1])}`
      : "Lean MVP";

  const pricing = plan.pricing;
  const pricingStr = pricing
    ? `₹${(+pricing.min).toLocaleString("en-IN")}–₹${(+pricing.max).toLocaleString("en-IN")}`
    : "SaaS";

  const buyer =
    plan.customers?.[0]?.title ||
    (ideaAsAny.customer as string) ||
    "Target ICP";
  const problem =
    plan.problems?.[0]?.title ||
    (ideaAsAny.pain as string) ||
    "Core Friction";

  const tags = (ideaAsAny.tags as string[]) || ["AI", "SaaS"];

  function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    const summary = `${plan.emoji || "💡"} ${plan.name}\n${plan.tagline}\n- Target: ${buyer}\n- Problem: ${problem}\n- Capital: ${capitalStr}\n- Pricing: ${pricingStr}`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleCardClick(e: React.MouseEvent<HTMLDivElement>) {
    // Don't trigger if clicking a button/link inside footer
    const target = e.target as HTMLElement;
    if (target.closest("[data-no-select]")) return;
    onSelect(idea);
  }

  return (
    <div
      className={styles.card}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect(idea);
      }}
      aria-label={`View full plan for ${plan.name}`}
    >
      {/* ── Header ── */}
      <div className={styles.cardTop}>
        <div className={styles.emojiWrap}>
          <span className={styles.emojiInner}>{plan.emoji || "💡"}</span>
        </div>
        <div className={styles.headerText}>
          <h3 className={styles.name}>{plan.name}</h3>
          <p className={styles.tagline}>{plan.tagline}</p>
        </div>
      </div>

      {/* ── Divider ── */}
      <div className={styles.divider} />

      {/* ── Stats ── */}
      <div className={styles.statsGrid}>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>🎯 Target</span>
          <span className={styles.statVal}>{buyer}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>💥 Problem</span>
          <span className={styles.statVal}>{problem}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>💰 Capital</span>
          <span className={styles.statVal}>{capitalStr}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>💵 Price/mo</span>
          <span className={styles.statVal}>{pricingStr}</span>
        </div>
      </div>

      {/* ── Tags ── */}
      <div className={styles.tagsRow}>
        {tags.slice(0, 4).map((tag: string) => (
          <span key={tag} className={styles.tag}>
            {tag}
          </span>
        ))}
      </div>

      {/* ── CTA ── */}
      <div className={styles.viewCta}>
        <span>View Full Plan</span>
        <span className={styles.ctaArrow}>→</span>
      </div>

      {/* ── Footer (data-no-select prevents modal trigger) ── */}
      <div className={styles.cardFooter} data-no-select>
        {onLike && ideaAsAny.id && (
          <button
            type="button"
            data-no-select
            className={`${styles.actionBtn} ${isLiked ? styles.likedBtn : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onLike(ideaAsAny.id as number);
            }}
          >
            {isLiked ? "❤️" : "🤍"} {String(ideaAsAny.likesCount || 0)}
          </button>
        )}

        <button
          type="button"
          data-no-select
          className={styles.actionBtn}
          onClick={handleCopy}
        >
          {copied ? "✓ Copied" : "📋 Copy"}
        </button>

        {onDelete && ideaAsAny.id && (
          <button
            type="button"
            data-no-select
            className={`${styles.actionBtn} ${
              isConfirmingDelete ? styles.deleteConfirmBtn : styles.deleteBtn
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(ideaAsAny.id as number);
            }}
          >
            {isDeleting ? "…" : isConfirmingDelete ? "⚠️ Sure?" : "🗑️"}
          </button>
        )}

        <Link
          href={`/build?prompt=${encodeURIComponent(
            String(ideaAsAny.prompt || plan.idea)
          )}`}
          className={styles.forkBtn}
          data-no-select
          onClick={(e) => e.stopPropagation()}
        >
          ⚡ Fork
        </Link>
      </div>
    </div>
  );
}
