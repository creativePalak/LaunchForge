"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { StartupIdea } from "@/lib/supabase";
import { StartupPlanCard } from "@/components/startup-plan-card";
import { StartupPlanModal } from "@/components/startup-plan-modal";

const CATEGORIES = [
  "All",
  "AI",
  "SaaS",
  "B2B",
  "Automation",
  "HealthTech",
  "DevTools",
];

export function ShowcaseClient({
  initialIdeas,
  source,
}: {
  initialIdeas: StartupIdea[];
  source: string;
}) {
  const [ideas, setIdeas] = useState<StartupIdea[]>(initialIdeas);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);
  const [selectedIdea, setSelectedIdea] = useState<StartupIdea | null>(null);

  async function handleLike(id: number) {
    if (likedIds.has(id)) return;
    setLikedIds((prev) => new Set(prev).add(id));
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, likesCount: item.likesCount + 1 } : item,
      ),
    );
    try {
      await fetch(`/api/ideas/${id}`, { method: "POST" });
    } catch {
      // Ignore network errors in optimistic UI
    }
  }

  async function handleDelete(id: number) {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }

    setIsDeletingId(id);
    try {
      const res = await fetch(`/api/ideas/${id}`, { method: "DELETE" });
      if (res.ok) {
        setIdeas((prev) => prev.filter((item) => item.id !== id));
        if (selectedIdea?.id === id) setSelectedIdea(null);
      }
    } catch (err) {
      console.error("Failed to delete idea:", err);
    } finally {
      setIsDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  const filteredIdeas = ideas.filter((idea) => {
    const matchesCategory =
      selectedCategory === "All" ||
      idea.tags?.some((t) => t.toLowerCase() === selectedCategory.toLowerCase());

    const term = search.toLowerCase().trim();
    const matchesSearch =
      !term ||
      idea.name.toLowerCase().includes(term) ||
      idea.pitch.toLowerCase().includes(term) ||
      idea.customer.toLowerCase().includes(term) ||
      idea.prompt.toLowerCase().includes(term);

    return matchesCategory && matchesSearch;
  });

  return (
    <>
      {/* Search & Filter Controls */}
      <div className={styles.controlsBar}>
        <div className={styles.searchRow}>
          <div className={styles.searchInputWrapper}>
            <svg
              className={styles.searchIcon}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by keyword, customer, problem, or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={styles.categoriesWrapper}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`${styles.categoryBtn} ${
                  selectedCategory === cat ? styles.categoryBtnActive : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {source === "supabase" && (
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--accent-emerald)",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <span>●</span>
            <span>Live synced with Supabase PostgreSQL cloud database</span>
          </div>
        )}
      </div>

      {/* Ideas Grid */}
      {filteredIdeas.length === 0 ? (
        <div className={styles.emptyState}>
          <h3 className={styles.emptyTitle}>No startup ideas match your filter</h3>
          <p className={styles.emptyDesc}>
            Try clearing your search or{" "}
            <Link href="/build" style={{ color: "var(--primary-light)" }}>
              generate a new startup idea
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredIdeas.map((idea) => (
            <StartupPlanCard
              key={idea.id}
              idea={idea}
              onSelect={(i) => setSelectedIdea(i as StartupIdea)}
              onLike={handleLike}
              isLiked={likedIds.has(idea.id)}
              onDelete={handleDelete}
              isDeleting={isDeletingId === idea.id}
              isConfirmingDelete={confirmDeleteId === idea.id}
            />
          ))}
        </div>
      )}

      {/* Detail Modal — rendered via portal at document.body */}
      <StartupPlanModal
        ideaOrPlan={selectedIdea as unknown as Record<string, unknown> | null}
        onClose={() => setSelectedIdea(null)}
      />
    </>
  );
}
