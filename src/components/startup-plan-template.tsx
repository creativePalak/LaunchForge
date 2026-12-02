"use client";

import React, { useState } from "react";
import styles from "./startup-plan-template.module.css";
import { StartupPlan } from "@/lib/plan-types";

interface StartupPlanTemplateProps {
  plan: StartupPlan;
  onClose?: () => void;
  showCloseBtn?: boolean;
}

function fmt(n: number | string): string {
  const num = Number(n) || 0;
  if (num >= 1e5) return "₹" + Math.round(num / 1e4) / 10 + "L";
  if (num >= 1e3) return "₹" + Math.round(num / 1e3) + "K";
  return "₹" + num;
}

export function StartupPlanTemplate({ plan, onClose, showCloseBtn = false }: StartupPlanTemplateProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [jsonText] = useState(() => JSON.stringify(plan, null, 2));
  const [copyFeedback, setCopyFeedback] = useState(false);

  const costs = plan.costs || [];
  const totCosts = costs.reduce((acc, c) => [acc[0] + +c.min, acc[1] + +c.max], [0, 0]);
  const maxCost = Math.max(...costs.map((c) => +c.max), 1);

  const pricing = plan.pricing || { min: 999, max: 2499, per: "month", note: "", breakeven: [] };
  const maxBE = Math.max(...(pricing.breakeven || []).map((x) => x.count), 1);

  function handleCopy() {
    const md = `# ${plan.emoji} ${plan.name}\n> ${plan.tagline}\n\n## Idea\n${plan.idea}\n\n## Simple Summary\n- What: ${plan.simple?.what}\n- Money: ${plan.simple?.money}\n- First step: ${plan.simple?.first}\n\n## Steps\n${(plan.steps || []).map((s, i) => `${i + 1}. **${s.title}** (${s.when}): ${s.detail}`).join("\n")}\n\n---\n*LaunchForge*`;
    navigator.clipboard.writeText(md).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  }

  return (
    <div className={styles.container}>
      <div className={styles.mainWrapper}>

        {/* Top bar: actions only */}
        <div className={styles.topBar}>
          <div className={styles.actionBtns}>
            <button type="button" className={styles.toolBtn} onClick={handleCopy}>
              {copyFeedback ? "✓ Copied!" : "📋 Copy Markdown"}
            </button>
            <button type="button" className={styles.toolBtn} onClick={() => window.print()}>
              🖨️ Print / PDF
            </button>
            {showCloseBtn && onClose && (
              <button
                type="button"
                className={styles.toolBtn}
                onClick={onClose}
                style={{ color: "#f87171", borderColor: "rgba(239,68,68,0.3)" }}
              >
                ✕ Close
              </button>
            )}
          </div>
        </div>

        {/* ── HERO ── */}
        <div className={styles.hero}>
          <p className={styles.ideaLabel}>Plan for</p>
          <p className={styles.ideaText}>{plan.idea}</p>

          <h1 className={styles.heroName}>
            {plan.emoji} {plan.name}
          </h1>
          <p className={styles.heroTagline}>{plan.tagline}</p>

          <div className={styles.scoresRow}>
            {(plan.scores || []).map((s, i) => (
              <div key={i} className={styles.scoreChip}>
                <span className={styles.scoreIcon}>{s.icon}</span>
                <div>
                  <span className={styles.scoreLabel}>{s.label}</span>
                  <span className={styles.scoreVal}>{s.value}</span>
                </div>
              </div>
            ))}
            <div className={styles.capitalChip}>
              <div>
                <span className={styles.capitalAmount}>{fmt(totCosts[0])}–{fmt(totCosts[1]).replace("₹", "")}</span>
                <span className={styles.capitalLabel}>Needed to start</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── THE IDEA IN SIMPLE WORDS ── */}
        {plan.simple && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>The idea in simple words</h2>
            <div className={styles.q3}>
              {[
                { icon: "🧩", label: "What is it?", text: plan.simple.what },
                { icon: "💵", label: "How does it make money?", text: plan.simple.money },
                { icon: "👉", label: "What do I do first?", text: plan.simple.first },
              ].map((item, i) => (
                <div key={i} className={styles.qc}>
                  <span className={styles.qcIcon}>{item.icon}</span>
                  <span className={styles.qcTitle}>{item.label}</span>
                  <p className={styles.qcText}>{item.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── HOW IT WORKS ── */}
        {plan.how && plan.how.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>How it works</h2>
            <p className={styles.sectionSub}>Follow the flow from top to bottom.</p>
            <div className={styles.flow}>
              {plan.how.map((step, i) => {
                const isLast = i === plan.how.length - 1;
                return (
                  <React.Fragment key={i}>
                    <div className={styles.flowNode}>
                      <span className={styles.flowNodeIcon}>{step.icon}</span>
                      <span className={styles.flowNodeTitle}>{step.text}</span>
                    </div>
                    {step.check ? (
                      <>
                        <div className={styles.flowArrow} />
                        <div className={styles.decisionRow}>
                          <div className={styles.decisionQ}>
                            <span>❓</span>
                            <span>{step.check.q}</span>
                          </div>
                          <div className={styles.decisionNo}>
                            <span className={styles.decisionNoLabel}>No: </span>
                            {step.check.no}
                          </div>
                        </div>
                        {!isLast && (
                          <div className={styles.flowArrow}>
                            <span className={styles.flowArrowLabel}>Yes</span>
                          </div>
                        )}
                      </>
                    ) : !isLast ? (
                      <div className={styles.flowArrow} />
                    ) : null}
                  </React.Fragment>
                );
              })}
            </div>
          </section>
        )}

        {/* ── WHO PAYS ── */}
        {plan.customers && plan.customers.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Who pays</h2>
            <div className={styles.tileGrid}>
              {plan.customers.map((c, i) => (
                <div key={i} className={styles.tile}>
                  <span className={styles.tileIcon}>{c.icon}</span>
                  <span className={styles.tileTitle}>{c.title}</span>
                  <span className={styles.tileSub}>{c.sub}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── THE PROBLEM ── */}
        {plan.problems && plan.problems.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>The problem</h2>
            <div className={styles.tileGrid}>
              {plan.problems.map((p, i) => (
                <div key={i} className={styles.tile}>
                  <span className={styles.tileIcon}>{p.icon}</span>
                  <span className={styles.tileTitle}>{p.title}</span>
                  <span className={styles.tileSub}>{p.sub}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── WHAT TO BUILD FIRST ── */}
        {plan.build && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>What to build first</h2>
            <div className={styles.buildSection}>
              <div className={styles.buildGroup}>
                <span className={styles.buildGroupTitle}>✔ Build now (MVP)</span>
                <div className={styles.chips}>
                  {(plan.build.include || []).map((x, i) => (
                    <span key={i} className={styles.chipYes}>{x}</span>
                  ))}
                </div>
              </div>
              <div className={styles.buildGroup}>
                <span className={styles.buildGroupTitle}>✖ Leave for later</span>
                <div className={styles.chips}>
                  {(plan.build.exclude || []).map((x, i) => (
                    <span key={i} className={styles.chipNo}>{x}</span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── STEPS TO START ── */}
        {plan.steps && plan.steps.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Steps to start</h2>
            <p className={styles.sectionSub}>Do in order. Dashed boxes are decision checkpoints — only continue if the answer is Yes.</p>
            <div className={styles.flow}>
              {plan.steps.map((st, i) => {
                const isLast = i === plan.steps.length - 1;
                return (
                  <React.Fragment key={i}>
                    <div className={styles.flowNode}>
                      <span className={styles.flowNodeStep}>{i + 1}</span>
                      <div className={styles.flowNodeBody}>
                        <span className={styles.flowNodeTitle}>{st.icon} {st.title}</span>
                        {st.detail && <span className={styles.flowNodeDetail}>{st.detail}</span>}
                      </div>
                      {st.when && <span className={styles.flowNodeWhen}>{st.when}</span>}
                    </div>
                    {st.check ? (
                      <>
                        <div className={styles.flowArrow} />
                        <div className={styles.decisionRow}>
                          <div className={styles.decisionQ}>
                            <span>❓</span>
                            <span>{st.check.q}</span>
                          </div>
                          <div className={styles.decisionNo}>
                            <span className={styles.decisionNoLabel}>No: </span>
                            {st.check.no}
                          </div>
                        </div>
                        {!isLast && (
                          <div className={styles.flowArrow}>
                            <span className={styles.flowArrowLabel}>Yes</span>
                          </div>
                        )}
                      </>
                    ) : !isLast ? (
                      <div className={styles.flowArrow} />
                    ) : null}
                  </React.Fragment>
                );
              })}
            </div>
          </section>
        )}

        {/* ── TIMELINE ── */}
        {plan.steps && plan.steps.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Timeline at a glance</h2>
            <div className={styles.timelineStrip}>
              {plan.steps.map((s, i) => (
                <div key={i} className={styles.timelineCard}>
                  <span className={styles.timelineIcon}>{s.icon}</span>
                  <span className={styles.timelineTitle}>{s.title}</span>
                  <span className={styles.timelineWhen}>{s.when}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── MONEY NEEDED ── */}
        {costs.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Money needed</h2>
            <p className={styles.sectionSub}>Rough estimates. L = Lakh (₹1,00,000).</p>
            <div className={styles.budgetCard}>
              {costs.map((c, i) => {
                const leftPct = (c.min / maxCost) * 100;
                const widthPct = Math.max(((c.max - c.min) / maxCost) * 100, 3);
                return (
                  <div key={i} className={styles.budgetRow}>
                    <div className={styles.budgetRowTop}>
                      <span className={styles.budgetRowName}>{c.icon} {c.label}</span>
                      <span className={styles.budgetRowAmt}>{fmt(c.min)} – {fmt(c.max)}</span>
                    </div>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill} style={{ left: `${leftPct}%`, width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
              <div className={styles.budgetAxis}>
                <span>₹0</span>
                <span>{fmt(maxCost)}</span>
              </div>
              <div className={styles.budgetTotal}>
                <span>Total to start</span>
                <span>{fmt(totCosts[0])} – {fmt(totCosts[1])}</span>
              </div>
            </div>
          </section>
        )}

        {/* ── PRICING ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Pricing & break-even</h2>
          <div className={styles.pricingCard}>
            <div>
              <div className={styles.pricingAmount}>
                ₹{(+pricing.min).toLocaleString("en-IN")} – ₹{(+pricing.max).toLocaleString("en-IN")}
              </div>
              <div className={styles.pricingPer}>per {pricing.per}</div>
            </div>

            {pricing.note && <p className={styles.pricingNote}>{pricing.note}</p>}

            {(pricing.breakeven || []).map((x, i) => (
              <div key={i} className={styles.breakevenBar}>
                <div className={styles.breakevenFill} style={{ width: `${(x.count / maxBE) * 100}%` }} />
                <span className={styles.breakevenLabel}>{x.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── RISKS ── */}
        {plan.risks && plan.risks.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>What can go wrong</h2>
            <div className={styles.risksGrid}>
              {plan.risks.map((r, i) => (
                <div key={i} className={styles.riskCard}>
                  <span className={`${styles.riskDot} ${styles[`risk${r.level.charAt(0).toUpperCase() + r.level.slice(1)}` as "riskHigh" | "riskMedium" | "riskLow"]}`} />
                  <div>
                    <span className={styles.riskTitle}>{r.title}</span>
                    <span className={styles.riskNote}>{r.note}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.riskLegend}>
              {(["High", "Medium", "Low"] as const).map((l) => (
                <span key={l}>
                  <span className={`${styles.riskLegendDot} ${styles[`risk${l}` as "riskHigh" | "riskMedium" | "riskLow"]}`} />
                  {l} risk
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ── DO THIS WEEK ── */}
        {plan.thisWeek && plan.thisWeek.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Do this week</h2>
            <p className={styles.sectionSub}>Tick each one when done.</p>
            <div className={styles.checklist}>
              {plan.thisWeek.map((item, i) => (
                <label key={i} className={styles.checklistItem}>
                  <input
                    type="checkbox"
                    checked={Boolean(checked[i])}
                    onChange={() => setChecked((prev) => ({ ...prev, [i]: !prev[i] }))}
                  />
                  <span className={styles.checklistText}>{item}</span>
                </label>
              ))}
            </div>
          </section>
        )}

        {/* Disclaimer */}
        <div className={styles.disclaimer}>
          ⚠️ This plan is an AI-generated starting point. Costs, regulations, and market conditions vary — verify with an expert and test with real customers before committing capital.
        </div>

        {/* Dev JSON Panel */}
        <details className={styles.devPanel}>
          <summary>Developer: Inspect plan JSON</summary>
          <textarea className={styles.devTextarea} readOnly value={jsonText} />
          <button
            type="button"
            className={styles.devCopyBtn}
            onClick={() => { navigator.clipboard.writeText(jsonText); }}
          >
            📋 Copy JSON
          </button>
        </details>

      </div>
    </div>
  );
}
