"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { StartupIdea } from "@/lib/supabase";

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
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);

  async function handleLike(id: number) {
    if (likedIds.has(id)) return;

    // Optimistic UI update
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

  function handleCopy(idea: StartupIdea) {
    const text = `# ${idea.name}
> ${idea.pitch}

- Customer: ${idea.customer}
- Pain: ${idea.pain}
- MVP: ${idea.mvp}
- Launch Wedge: ${idea.wedge}
- Fatal Assumption: ${idea.biggestAssumption}
`;
    navigator.clipboard.writeText(text);
    setCopiedId(idea.id);
    setTimeout(() => setCopiedId(null), 2000);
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

      {filteredIdeas.length === 0 ? (
        <div className={styles.emptyState}>
          <h3 className={styles.emptyTitle}>No startup ideas match your filter</h3>
          <p className={styles.emptyDesc}>
            Try clearing your search or jump into the builder to forge a new startup blueprint right now.
          </p>
          <Link
            href="/build"
            className={styles.forkLink}
            style={{ padding: "0.6rem 1.25rem", fontSize: "0.95rem" }}
          >
            Launch Builder →
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredIdeas.map((idea) => {
            const isLiked = likedIds.has(idea.id);
            const isCopied = copiedId === idea.id;
            const isConfirming = confirmDeleteId === idea.id;
            const isDeleting = isDeletingId === idea.id;

            return (
              <article key={idea.id} className={styles.card}>
                <div>
                  <div className={styles.cardTop}>
                    <div className={styles.cardHeaderLeft}>
                      <div className={styles.cardMonogram}>
                        {idea.name.charAt(0)}
                      </div>
                      <div>
                        <h2 className={styles.cardName}>{idea.name}</h2>
                        <p className={styles.cardDate}>
                          {idea.createdAt
                            ? new Intl.DateTimeFormat("en-US", {
                                month: "short",
                                day: "numeric",
                              }).format(new Date(idea.createdAt))
                            : "Recent"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`${styles.likeBtn} ${
                        isLiked ? styles.likeBtnLiked : ""
                      }`}
                      onClick={() => handleLike(idea.id)}
                      title="Upvote this startup idea"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill={isLiked ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                      <span>{idea.likesCount}</span>
                    </button>
                  </div>

                  <p className={styles.cardPitch}>{idea.pitch}</p>

                  <div className={styles.cardPromptBlock}>
                    <span className={styles.cardPromptLabel}>Original Prompt</span>
                    <p>{idea.prompt}</p>
                  </div>

                  <div className={styles.detailsList}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailTag}>Buyer:</span>
                      <span className={styles.detailVal}>{idea.customer}</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailTag}>Pain:</span>
                      <span className={styles.detailVal}>{idea.pain}</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailTag}>MVP:</span>
                      <span className={styles.detailVal}>{idea.mvp}</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailTag}>Wedge:</span>
                      <span className={styles.detailVal}>{idea.wedge}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => handleCopy(idea)}
                      className={styles.forkLink}
                      style={{ background: "rgba(255, 255, 255, 0.04)", color: "var(--text-muted)" }}
                    >
                      {isCopied ? "✓ Copied" : "📋 Copy"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(idea.id)}
                      disabled={isDeleting}
                      className={`${styles.deleteBtn} ${isConfirming ? styles.deleteBtnConfirm : ""}`}
                      title={isConfirming ? "Click again to permanently delete" : "Delete this startup idea"}
                    >
                      {isDeleting ? (
                        <span>Deleting...</span>
                      ) : isConfirming ? (
                        <span>⚠️ Delete?</span>
                      ) : (
                        <>
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          >
                            <path d="M3 6h18" />
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          </svg>
                          <span>Delete</span>
                        </>
                      )}
                    </button>
                  </div>

                  <Link
                    href={`/build?prompt=${encodeURIComponent(idea.prompt)}`}
                    className={styles.forkLink}
                  >
                    <span>Fork</span>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
