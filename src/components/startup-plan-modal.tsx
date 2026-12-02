"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { StartupPlanTemplate } from "./startup-plan-template";
import { ensureStartupPlan } from "@/lib/plan-generator";

interface StartupPlanModalProps {
  ideaOrPlan: Record<string, unknown> | null;
  onClose: () => void;
}

export function StartupPlanModal({ ideaOrPlan, onClose }: StartupPlanModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!ideaOrPlan) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [ideaOrPlan, onClose]);

  if (!mounted || !ideaOrPlan) return null;

  const plan = ensureStartupPlan(ideaOrPlan);

  const modal = (
    <div
      style={{
        position: "fixed",
        inset: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999999,
        background: "rgba(0,0,0,0.82)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        overflowY: "auto",
        padding: "40px 16px 80px",
        animation: "fadeInOverlay 0.18s ease-out",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "860px",
          background: "#0b1120",
          border: "1px solid rgba(99,102,241,0.3)",
          borderRadius: "20px",
          boxShadow: "0 30px 80px -10px rgba(0,0,0,0.9), 0 0 50px -8px rgba(99,102,241,0.15)",
          position: "relative",
          overflow: "hidden",
          animation: "slideUpModal 0.24s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          title="Close (Esc)"
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            zIndex: 10,
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.14)",
            color: "#94a3b8",
            display: "grid",
            placeItems: "center",
            fontSize: "15px",
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget;
            btn.style.background = "rgba(239,68,68,0.2)";
            btn.style.borderColor = "rgba(239,68,68,0.4)";
            btn.style.color = "#f87171";
            btn.style.transform = "rotate(90deg)";
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget;
            btn.style.background = "rgba(255,255,255,0.08)";
            btn.style.borderColor = "rgba(255,255,255,0.14)";
            btn.style.color = "#94a3b8";
            btn.style.transform = "rotate(0deg)";
          }}
        >
          ✕
        </button>

        <StartupPlanTemplate plan={plan} onClose={onClose} showCloseBtn={false} />
      </div>

      <style>{`
        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes slideUpModal {
          from { opacity: 0; transform: translateY(28px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
      `}</style>
    </div>
  );

  return createPortal(modal, document.body);
}
