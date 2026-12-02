import { StartupBrief } from "./supabase";
import { StartupPlan } from "./plan-types";
import { generatePlanForPrompt } from "./plan-generator";

const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-3.8-flash",
];

const STARTUP_SYSTEM_PROMPT = `You are Launchforge, an elite startup architect and YC-style venture strategist.
Transform the founder's raw idea prompt into an actionable, comprehensive startup plan.
Be specific, contrarian, and brutally honest. Avoid generic buzzwords.
Return STRICT, VALID JSON ONLY. No markdown conversational prose. Every field must be a punchy, concrete sentence or phrase tailored to the prompt.

Required JSON structure:
{
  "name": "Catchy startup name (1-2 words)",
  "emoji": "Relevant emoji (e.g. ☕, 🧹, 🦷, 💻, 🤖)",
  "tagline": "Punchy 1-2 sentence core value proposition",
  "simple": {
    "what": "Plain English 1-sentence explanation of the tool",
    "money": "How it makes money and typical monthly pricing in INR (₹)",
    "first": "The exact first validation move before writing code"
  },
  "scores": [
    { "icon": "✅", "label": "Problem", "value": "Real, every week" },
    { "icon": "🛠️", "label": "Build", "value": "Medium difficulty" },
    { "icon": "📍", "label": "Market", "value": "Reachable niche" }
  ],
  "how": [
    { "icon": "💬", "text": "Step 1 in workflow" },
    { "icon": "🤖", "text": "Step 2 in workflow" },
    { "icon": "📦", "text": "Step 3 with check", "check": { "q": "Decision check question?", "no": "Action if no" } },
    { "icon": "✍️", "text": "Step 4 in workflow" },
    { "icon": "👆", "text": "Step 5 in workflow" },
    { "icon": "📤", "text": "Step 6 in workflow" }
  ],
  "customers": [
    { "icon": "👩‍🍳", "title": "Primary buyer", "sub": "Specific context/size" },
    { "icon": "🧑‍💼", "title": "Secondary operator", "sub": "Role description" },
    { "icon": "🚚", "title": "Partner channel", "sub": "Role description" }
  ],
  "problems": [
    { "icon": "🗂️", "title": "Pain point 1", "sub": "Why it hurts" },
    { "icon": "🧠", "title": "Pain point 2", "sub": "Why it hurts" },
    { "icon": "🥛", "title": "Pain point 3", "sub": "Why it hurts" },
    { "icon": "🔍", "title": "Pain point 4", "sub": "Why it hurts" }
  ],
  "build": {
    "include": ["MVP feature 1", "MVP feature 2", "MVP feature 3", "MVP feature 4"],
    "exclude": ["Deferred feature 1", "Deferred feature 2", "Deferred feature 3"]
  },
  "steps": [
    { "icon": "🗣️", "title": "Talk to 10 buyers", "detail": "Tactical guidance", "when": "Week 1", "check": { "q": "Validation question?", "no": "Fallback action" } },
    { "icon": "✋", "title": "Do it manually for 2 clients", "detail": "No-code concierge", "when": "Weeks 2–3", "check": { "q": "Would they pay?", "no": "Pivot offer" } },
    { "icon": "📝", "title": "Register business", "detail": "PAN, bank account, MSME", "when": "Weeks 3–4" },
    { "icon": "💻", "title": "Build lean MVP", "detail": "Only core features", "when": "Weeks 4–9" },
    { "icon": "🎁", "title": "Pilot with 5 clients", "detail": "Free trial for feedback", "when": "Weeks 10–13" },
    { "icon": "💰", "title": "Start charging", "detail": "Convert to paid subscription", "when": "Month 4" },
    { "icon": "📈", "title": "Scale to 25 paying users", "detail": "Referrals & outreach", "when": "Months 5–8" }
  ],
  "costs": [
    { "icon": "💻", "label": "Build first version", "min": 200000, "max": 750000 },
    { "icon": "⚖️", "label": "Legal and privacy", "min": 30000, "max": 120000 },
    { "icon": "📝", "label": "Company registration", "min": 10000, "max": 25000 },
    { "icon": "☁️", "label": "Running cost, 1 year", "min": 80000, "max": 300000 }
  ],
  "pricing": {
    "min": 999,
    "max": 2999,
    "per": "client, per month",
    "note": "Based on ₹1,500 average per client per month.",
    "breakeven": [
      { "label": "20 clients: covers running costs", "count": 20 },
      { "label": "80 clients: about ₹1 lakh a month profit", "count": 80 }
    ]
  },
  "risks": [
    { "title": "Platform API restriction", "note": "Third-party dependency risk", "level": "high" },
    { "title": "Data privacy", "note": "Compliance with DPDP Act", "level": "high" },
    { "title": "Customer habit inertia", "note": "Must be simpler than manual spreadsheets", "level": "medium" },
    { "title": "Competitor cloning", "note": "Maintain direct customer relationships", "level": "low" }
  ],
  "thisWeek": [
    "Identify 10 potential buyers online",
    "Reach out to 3 target users for discovery calls",
    "Document exact current manual workflow"
  ],
  "tags": ["AI", "SaaS"]
}`;

function cleanJsonText(raw: string): string {
  let cleaned = raw.trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) {
    cleaned = fenced[1].trim();
  }
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

export function getGeminiConfigStatus() {
  const key = process.env.GEMINI_API_KEY;
  const isConfigured = Boolean(
    key &&
      key.trim().length > 10 &&
      !key.includes("xxxxxxxx") &&
      !key.includes("your_gemini"),
  );

  return {
    isConfigured,
    model: "gemini-2.5-flash (Live)",
  };
}

function planToBrief(plan: StartupPlan, tags: string[]): StartupBrief {
  const customer = plan.customers?.[0]
    ? `${plan.customers[0].title} (${plan.customers[0].sub})`
    : "Target Customer";
  const pain =
    plan.problems?.map((p) => p.title).join("; ") || "Operational inefficiency";
  const mvp =
    plan.build?.include?.join(", ") || "Core MVP automation and notification webhook";
  const wedge =
    plan.scores?.map((s) => `${s.label}: ${s.value}`).join(" | ") ||
    "High urgency direct distribution";
  const launchMove =
    plan.simple?.first || plan.steps?.[0]?.title || "Interview 10 target buyers";
  const biggestAssumption = plan.risks?.[0]
    ? `${plan.risks[0].title}: ${plan.risks[0].note}`
    : "Buyers will pay for automation over manual workaround";

  return {
    name: plan.name,
    pitch: plan.tagline,
    customer,
    pain,
    offer: plan.simple?.what || plan.tagline,
    mvp,
    wedge,
    launchMove,
    biggestAssumption,
    tags,
    plan,
  };
}

function generateTopicFallbackBrief(prompt: string): StartupBrief {
  const plan = generatePlanForPrompt(prompt);
  return planToBrief(plan, ["AI", "SaaS", "Automation"]);
}

export async function generateStartupBrief(prompt: string): Promise<{
  brief: StartupBrief;
  isAiGenerated: boolean;
  modelUsed?: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (
    !apiKey ||
    apiKey.trim().length < 10 ||
    apiKey.includes("xxxxxxxx") ||
    apiKey.includes("your_gemini")
  ) {
    return {
      brief: generateTopicFallbackBrief(prompt),
      isAiGenerated: false,
    };
  }

  for (const model of GEMINI_MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${STARTUP_SYSTEM_PROMPT}\n\nFounder Idea Prompt:\n"${prompt}"` }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096,
            responseMimeType: "application/json",
          },
        }),
      });

      if (!res.ok) {
        continue;
      }

      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        continue;
      }

      const cleaned = cleanJsonText(text);
      const parsed = JSON.parse(cleaned) as StartupPlan & { tags?: string[] };

      if (parsed.name && parsed.tagline && parsed.scores && parsed.build) {
        const fullPlan: StartupPlan = {
          idea: prompt,
          name: parsed.name,
          emoji: parsed.emoji || "💡",
          tagline: parsed.tagline,
          simple: parsed.simple || {
            what: parsed.tagline,
            money: "Monthly subscription",
            first: "Talk to 10 prospective customers",
          },
          scores: parsed.scores || [],
          how: parsed.how || [],
          customers: parsed.customers || [],
          problems: parsed.problems || [],
          build: parsed.build || { include: [], exclude: [] },
          steps: parsed.steps || [],
          costs: parsed.costs || [],
          pricing: parsed.pricing || { min: 999, max: 2999, per: "month", note: "", breakeven: [] },
          risks: parsed.risks || [],
          thisWeek: parsed.thisWeek || [],
        };

        const tags = Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags : ["AI", "SaaS"];
        const brief = planToBrief(fullPlan, tags);

        return {
          brief,
          isAiGenerated: true,
          modelUsed: model,
        };
      }
    } catch (err) {
      console.warn(`Failed with Gemini model ${model}:`, err);
    }
  }

  return {
    brief: generateTopicFallbackBrief(prompt),
    isAiGenerated: false,
  };
}
