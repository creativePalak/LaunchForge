import { StartupBrief } from "./supabase";

const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-3.8-flash",
];

const STARTUP_SYSTEM_PROMPT = `You are Launchforge, an elite startup architect and YC-style venture strategist.
Transform the founder's raw idea prompt into an actionable, razor-sharp startup brief.
Be specific, contrarian, and brutally honest. Avoid generic buzzwords, fake TAM market sizes, and vague hand-waving.

Return STRICT, VALID JSON ONLY. No markdown conversational prose. Every field must be a punchy, concrete sentence or phrase directly tailored to the idea topic.
Required JSON structure:
{
  "name": "Catchy, modern startup name (1-2 words)",
  "pitch": "One compelling sentence explaining what it is and why it wins",
  "customer": "Hyper-specific Ideal Customer Profile (ICP) beachhead who feels urgent pain",
  "pain": "The acute financial, operational, or emotional pain point they endure right now",
  "offer": "The exact core solution / product being sold",
  "mvp": "The leanest 2-week MVP specification (what to build and what to leave out)",
  "wedge": "The unfair distribution wedge or unique technical/market angle",
  "launchMove": "The exact day-1 tactical move to get the first 10 paying customers",
  "biggestAssumption": "The single fatal risk/assumption that must be validated in 48 hours",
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

function generateTopicFallbackBrief(prompt: string): StartupBrief {
  const words = prompt.split(/\s+/).filter((w) => w.length > 2);
  const keyword = words[0]
    ? words[0].charAt(0).toUpperCase() + words[0].slice(1).replace(/[^a-zA-Z]/g, "")
    : "Launch";
  const name = `${keyword}Sync`;

  return {
    name,
    pitch: `A specialized tool designed to solve "${prompt.trim()}" with targeted workflow automation.`,
    customer: `Operators, managers, and individuals actively struggling with "${prompt.slice(0, 60)}..." daily.`,
    pain: `Wasting hours each week on manual, repetitive tasks and error-prone coordination related to this exact problem.`,
    offer: `A dedicated solution that directly addresses "${prompt.slice(0, 80)}" with zero bloat.`,
    mvp: `A minimal web dashboard and automated notification bot delivering the core solution in under 2 weeks.`,
    wedge: `Direct integration into users' existing workflows with a 5-minute setup and immediate ROI.`,
    launchMove: `Direct outreach to 25 prospective users facing this exact challenge, offering a free prototype in exchange for feedback.`,
    biggestAssumption: `Target users have high enough urgency around this specific problem to switch from their existing workarounds.`,
    tags: ["AI", "Automation"],
  };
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
      const parsed = JSON.parse(cleaned) as StartupBrief;

      if (parsed.name && parsed.pitch && parsed.customer && parsed.mvp) {
        return {
          brief: {
            ...parsed,
            tags: Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags : ["AI", "SaaS"],
          },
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
