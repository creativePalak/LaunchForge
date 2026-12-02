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
const geminiEndpoint =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const pool = new Pool({
  connectionString: databaseUrl,
  max: 5,
});

const systemPrompt = `You are Launchforge, a concise startup strategist.
Turn the user's rough prompt into only the minimum useful startup brief.
Avoid generic advice, market-size claims, financial projections, and long explanations.
Return beautiful, strict JSON only. Every value must be a single clear sentence or phrase.
Required JSON keys: name, pitch, customer, pain, offer, mvp, wedge, launchMove, biggestAssumption.`;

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
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE INDEX IF NOT EXISTS startup_ideas_created_at_idx
    ON startup_ideas (created_at DESC);
`;

let schemaReady;

app.use(cors({ origin: true }));
app.use(express.json({ limit: "64kb" }));

function ensureSchema() {
  if (!schemaReady) {
    schemaReady = pool.query(createTableSql);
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
    createdAt: row.created_at.toISOString(),
  };
}

function getErrorMessage(error, fallback) {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  const message = String(error || "").trim();
  return message || fallback;
}

async function saveStartupIdea(prompt, brief) {
  await ensureSchema();

  const result = await pool.query(
    `
      INSERT INTO startup_ideas (
        prompt,
        name,
        pitch,
        customer,
        pain,
        offer,
        mvp,
        wedge,
        launch_move,
        biggest_assumption
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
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

  return toStartupIdea(result.rows[0]);
}

app.get("/api/health", async (_request, response) => {
  try {
    await ensureSchema();
    response.json({ ok: true });
  } catch (error) {
    response.status(503).json({
      ok: false,
      error: getErrorMessage(error, "Database is not available."),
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
        LIMIT 24
      `,
    );

    response.json({ ideas: result.rows.map(toStartupIdea) });
  } catch (error) {
    response.status(500).json({
      error: getErrorMessage(error, "Could not load saved startup ideas."),
    });
  }
});

app.post("/api/generate-startup", async (request, response) => {
  if (!geminiApiKey) {
    response
      .status(500)
      .json({ error: "Missing GEMINI_API_KEY in the server environment." });
    return;
  }

  const prompt =
    typeof request.body?.prompt === "string" ? request.body.prompt.trim() : "";

  if (prompt.length < 8) {
    response
      .status(400)
      .json({ error: "Write a little more about the startup idea first." });
    return;
  }

  try {
    const geminiResponse = await fetch(geminiEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 900,
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: Object.fromEntries(
              startupFields.map((field) => [field, { type: "string" }]),
            ),
            required: startupFields,
          },
        },
      }),
    });

    const data = await geminiResponse.json().catch(() => null);

    if (!geminiResponse.ok) {
      response.status(geminiResponse.status).json({
        error:
          data?.error?.message ||
          "Gemini could not generate the startup brief right now.",
      });
      return;
    }

    const result =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text)
        .filter(Boolean)
        .join("\n")
        .trim() || "";

    if (!result) {
      response.status(502).json({
        error: "Gemini returned an empty brief. Try a more specific prompt.",
      });
      return;
    }

    let brief = null;

    try {
      brief = JSON.parse(extractJson(result));
    } catch {
      brief = null;
    }

    if (!isStartupBrief(brief)) {
      response
        .status(502)
        .json({ error: "Gemini returned a brief in an unexpected format." });
      return;
    }

    const idea = await saveStartupIdea(prompt, brief);
    response.json({ brief, idea });
  } catch (error) {
    response.status(500).json({
      error: getErrorMessage(
        error,
        "Could not generate and save the startup idea.",
      ),
    });
  }
});

const server = app.listen(port, () => {
  console.log(`Express API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
