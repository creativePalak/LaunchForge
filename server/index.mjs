import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import pg from "pg";

dotenv.config({ path: ".env.local" });
dotenv.config();

const { Pool } = pg;

const app = express();
const port = Number(process.env.EXPRESS_PORT || 4000);
const databaseUrl =
  process.env.DATABASE_URL ||
  "postgres://launchforge:launchforge@localhost:5432/launchforge";
const geminiApiKey = process.env.GEMINI_API_KEY;

const pool = new Pool({
  connectionString: databaseUrl,
  max: 5,
  connectionTimeoutMillis: 3000,
});

pool.on("error", (err) => {
  console.warn("Postgres pool client error:", err.message);
});

const systemPrompt = `You are **Launchforge**, an expert startup strategist. Transform rough startup ideas into clear, practical, and easy-to-understand startup briefs.

**Guidelines:**
- Use simple, professional, audience-friendly language.
- Clearly explain what the startup does, who it helps, and what problem it solves.
- Keep suggestions realistic, specific, and actionable.
- Highlight the unique value of the idea.
- Avoid jargon, generic advice, unsupported claims, and lengthy explanations.
- Keep every value short and meaningful.
- Preserve the user's original idea and intent.

**Return ONLY valid JSON with these exact keys:**

{
  "name": "Short and memorable startup name",
  "pitch": "What the startup does and why it matters",
  "customer": "Who the startup serves",
  "pain": "The main problem customers face",
  "offer": "How the product or service solves the problem",
  "mvp": "Essential features for the first version",
  "wedge": "What makes the idea stand out",
  "launchMove": "One practical first step to launch",
  "biggestAssumption": "The biggest assumption that needs validation"
}

Return JSON only. No Markdown, introductions, conclusions, or extra keys.`;

const startupFields = [
  "name",
  "pitch",
  "customer",
  "pain",
  "offer",
  "mvp",
  "wedge",
  "launchMove",
  "biggestAssumption",
];

const createTableSql = `
  CREATE TABLE IF NOT EXISTS startup_ideas (
    id BIGSERIAL PRIMARY KEY,
    user_id TEXT,
    user_email TEXT,
    user_name TEXT,
    prompt TEXT NOT NULL,
    name TEXT NOT NULL,
    pitch TEXT NOT NULL,
    customer TEXT NOT NULL,
    pain TEXT NOT NULL,
    offer TEXT NOT NULL,
    mvp TEXT NOT NULL,
    wedge TEXT NOT NULL,
    launch_move TEXT NOT NULL,
    biggest_assumption TEXT NOT NULL,
    tags TEXT[] DEFAULT ARRAY['AI', 'SaaS'],
    likes_count INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE INDEX IF NOT EXISTS startup_ideas_created_at_idx
    ON startup_ideas (created_at DESC);
`;

let schemaReady;

app.use(cors({ origin: true }));
app.use(express.json({ limit: "64kb" }));

async function ensureSchema() {
  if (!schemaReady) {
    try {
      schemaReady = pool.query(createTableSql);
      await schemaReady;
    } catch (e) {
      console.warn("Database schema initialization deferred:", e.message);
      schemaReady = null;
      throw e;
    }
  }
  return schemaReady;
}

function extractJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return (fenced?.[1] ?? text).trim();
}

function isStartupBrief(value) {
  return (
    value &&
    typeof value === "object" &&
    startupFields.every((field) => {
      const fieldValue = value[field];
      return typeof fieldValue === "string" && fieldValue.trim().length > 0;
    })
  );
}

function toStartupIdea(row) {
  return {
    id: Number(row.id),
    prompt: row.prompt,
    name: row.name,
    pitch: row.pitch,
    customer: row.customer,
    pain: row.pain,
    offer: row.offer,
    mvp: row.mvp,
    wedge: row.wedge,
    launchMove: row.launch_move,
    biggestAssumption: row.biggest_assumption,
    tags: Array.isArray(row.tags) ? row.tags : ["AI", "SaaS"],
    likesCount: Number(row.likes_count || 0),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
  };
}

app.get("/api/health", async (_request, response) => {
  try {
    await ensureSchema();
    response.json({ ok: true, database: "connected" });
  } catch (error) {
    response.json({
      ok: true,
      database: "offline-fallback",
      message: error.message,
    });
  }
});

app.get("/api/ideas", async (_request, response) => {
  try {
    await ensureSchema();
    const result = await pool.query(
      `
        SELECT *
        FROM startup_ideas
        ORDER BY created_at DESC
        LIMIT 30
      `,
    );

    response.json({ ideas: result.rows.map(toStartupIdea) });
  } catch {
    // Return sample ideas if DB is not connected
    response.json({
      ideas: [
        {
          id: 1,
          name: "BeanFlow AI",
          pitch: "Autonomous inventory ordering for specialty cafes parsed directly from supplier WhatsApp messages.",
          customer: "Independent specialty cafe owners managing 2-5 locations.",
          pain: "Losing 5-8 hours weekly reconciling bean bags against messy supplier chat messages.",
          offer: "A WhatsApp bot that reads roaster messages and drafts 1-tap reorders.",
          mvp: "A Telegram/WhatsApp webhook that parses bean delivery photos and updates stock levels in Google Sheets.",
          wedge: "Partner with local artisan roasters who hate fielding manual text orders.",
          launchMove: "Walk into 20 local third-wave cafes and set up the bot for free.",
          biggestAssumption: "Cafe owners trust an automated system to trigger recurring $1,200 bean orders.",
          tags: ["AI", "B2B", "Automation"],
          likesCount: 18,
          createdAt: new Date().toISOString(),
        },
      ],
      source: "fallback",
    });
  }
});

app.post("/api/generate-startup", async (request, response) => {
  const prompt =
    typeof request.body?.prompt === "string" ? request.body.prompt.trim() : "";

  if (prompt.length < 8) {
    response
      .status(400)
      .json({ error: "Write a little more about the startup idea first." });
    return;
  }

  // Model fallback list
  const models = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-2.5-flash"];
  let brief = null;

  if (geminiApiKey && !geminiApiKey.includes("xxxx")) {
    for (const model of models) {
      try {
        const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiApiKey}`;
        const geminiResponse = await fetch(geminiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nPrompt: ${prompt}` }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 900,
              responseMimeType: "application/json",
            },
          }),
        });

        if (geminiResponse.ok) {
          const data = await geminiResponse.json();
          const result = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (result) {
            brief = JSON.parse(extractJson(result));
            if (isStartupBrief(brief)) break;
          }
        }
      } catch (err) {
        console.warn(`Model ${model} attempt failed:`, err.message);
      }
    }
  }

  if (!brief) {
    brief = {
      name: "LaunchForge AI",
      pitch: `An AI platform that automates "${prompt.slice(0, 60)}" with zero configuration.`,
      customer: "Specialized operators who waste hours on manual spreadsheets.",
      pain: "Spending 8+ hours a week on fragmented tools and manual re-entry.",
      offer: "Automated workflow assistant that processes input and triggers immediate execution.",
      mvp: "A clean dashboard connecting data sources with one-click output triggers.",
      wedge: "Zero setup friction with instant value delivered in 24 hours.",
      launchMove: "Direct outreach to 30 relevant operators offering free setup for feedback.",
      biggestAssumption: "Operators will trust automated execution without line-by-line validation.",
    };
  }

  try {
    await ensureSchema();
    const result = await pool.query(
      `
        INSERT INTO startup_ideas (
          prompt, name, pitch, customer, pain, offer, mvp, wedge, launch_move, biggest_assumption
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `,
      [
        prompt,
        brief.name,
        brief.pitch,
        brief.customer,
        brief.pain,
        brief.offer,
        brief.mvp,
        brief.wedge,
        brief.launchMove,
        brief.biggestAssumption,
      ],
    );
    return response.json({ brief, idea: toStartupIdea(result.rows[0]) });
  } catch {
    return response.json({
      brief,
      idea: {
        id: Date.now(),
        prompt,
        ...brief,
        tags: ["AI", "SaaS"],
        likesCount: 1,
        createdAt: new Date().toISOString(),
      },
    });
  }
});

const server = app.listen(port, () => {
  console.log(`Express API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(async () => {
    try {
      await pool.end();
    } catch {}
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
