import { StartupPlan } from "./plan-types";
import {
  SAMPLE_COFFEE_PLAN,
  SAMPLE_AIRBNB_PLAN,
  SAMPLE_DENTAL_PLAN,
  ensureStartupPlan,
} from "./plan-generator";

export type { StartupPlan };

export type StartupBrief = {
  name: string;
  pitch: string;
  customer: string;
  pain: string;
  offer: string;
  mvp: string;
  wedge: string;
  launchMove: string;
  biggestAssumption: string;
  tags?: string[];
  plan?: StartupPlan;
};

export type StartupIdea = StartupBrief & {
  id: number;
  userId?: string | null;
  userEmail?: string | null;
  userName?: string | null;
  prompt: string;
  likesCount: number;
  tags: string[];
  createdAt: string;
  plan?: StartupPlan;
};

// Curated in-memory fallback cache with rich template plans
const memoryIdeas: StartupIdea[] = [
  {
    id: 1,
    userId: "demo-user-1",
    userEmail: "alex@example.com",
    userName: "Alex Chen",
    prompt:
      "AI assistant that helps boutique coffee shops automate inventory reordering from supplier WhatsApp chats",
    name: "AssistantSync",
    pitch:
      "Never run out of beans or milk. The tool reads supplier chats and writes the reorder. The owner taps Approve.",
    customer: "Cafe owner (1 to 3 outlets, orders by self)",
    pain: "Chats everywhere across 5 to 10 suppliers; forgetting to reorder beans mid-week.",
    offer: "A small app that reads a cafe's WhatsApp chats with suppliers and warns when stock is low.",
    mvp: "Connect WhatsApp, read items and prices, set minimum stock, and daily low-stock alert.",
    wedge: "Partner with local artisan roasters who hate fielding manual text orders from baristas.",
    launchMove: "Talk to 10 cafe owners before building anything, then do it manually for 2 cafes.",
    biggestAssumption: "Cafe owners trust an automated approval system to trigger recurring supplier orders.",
    tags: ["AI", "B2B", "Automation"],
    likesCount: 24,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    plan: SAMPLE_COFFEE_PLAN,
  },
  {
    id: 2,
    userId: "demo-user-2",
    userEmail: "sarah@example.com",
    userName: "Sarah Jenkins",
    prompt:
      "Micro-SaaS that analyzes Airbnb reviews and automatically schedules cleaners for recurring guest complaints",
    name: "GuestGuard",
    pitch:
      "Turn negative guest reviews into instant maintenance work-orders before your star rating drops.",
    customer: "Short-term rental hosts and property managers with 5-30 listings.",
    pain: "One sub-4 star cleanliness review can push a listing off Airbnb page 1, costing $1,500+ in lost monthly bookings.",
    offer: "Automated review monitoring that syncs with cleaners to auto-dispatch deep cleans when guests mention dust or odors.",
    mvp: "A daily scraper that alerts hosts when a private review mentions cleanliness issues and texts cleaner via WhatsApp.",
    wedge: "Integrate directly into existing Turno & Hostaway property management dashboards.",
    launchMove: "Post teardowns of 10 popular Superhost listings in Airbnb Host Facebook groups showing recurring cleanliness patterns.",
    biggestAssumption: "Hosts are willing to pay ₹1,999/mo for reactive cleaning alerts rather than inspecting manually.",
    tags: ["SaaS", "Real Estate", "Automation"],
    likesCount: 38,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    plan: SAMPLE_AIRBNB_PLAN,
  },
  {
    id: 3,
    userId: "demo-user-3",
    userEmail: "marcus@example.com",
    userName: "Marcus Vance",
    prompt:
      "Tool that auto-generates localized Google Search Ads for dental clinics based on open emergency calendar slots",
    name: "ToothSlot Ads",
    pitch:
      "Dynamic Google Search Ads that automatically bid on emergency toothache terms only when your clinic has open slots.",
    customer: "Private dental practice owners with high chair vacancy rates on weekdays.",
    pain: "Empty dental chairs cost practices $300-$500 per lost hour in overhead, but running static Google Ads brings no-shows.",
    offer: "A calendar sync app that boosts emergency root-canal & crown ads within a 5-mile radius when appointment gaps occur.",
    mvp: "A Google Ads API bridge that triggers an ad group switch based on Google Calendar appointment vacancy checks.",
    wedge: "Direct integration with Dentrix and Curve Dental scheduling systems.",
    launchMove: "Cold outreach to 50 dental practices within a 20-mile radius offering to fill 3 emergency slots for free.",
    biggestAssumption: "Patients in acute dental pain book the first open appointment found on Google within 2 hours.",
    tags: ["HealthTech", "AdTech", "AI"],
    likesCount: 19,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    plan: SAMPLE_DENTAL_PLAN,
  },
];

export function getSupabaseConfigStatus() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isSupabaseConfigured = Boolean(
    url &&
      key &&
      !url.includes("your-project-ref") &&
      !key.includes("your_supabase"),
  );

  return {
    isConfigured: isSupabaseConfigured,
    type: isSupabaseConfigured ? "supabase" : "demo",
    url: url || null,
  };
}

function getSupabaseHeaders(key: string) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

function rowToIdea(row: Record<string, unknown>): StartupIdea {
  const idea: StartupIdea = {
    id: Number(row.id),
    userId: typeof row.user_id === "string" ? row.user_id : null,
    userEmail: typeof row.user_email === "string" ? row.user_email : null,
    userName: typeof row.user_name === "string" ? row.user_name : null,
    prompt: String(row.prompt || ""),
    name: String(row.name || ""),
    pitch: String(row.pitch || ""),
    customer: String(row.customer || ""),
    pain: String(row.pain || ""),
    offer: String(row.offer || ""),
    mvp: String(row.mvp || ""),
    wedge: String(row.wedge || ""),
    launchMove: String(row.launch_move || ""),
    biggestAssumption: String(row.biggest_assumption || ""),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : ["AI", "SaaS"],
    likesCount: Number(row.likes_count || 0),
    createdAt: row.created_at
      ? new Date(String(row.created_at)).toISOString()
      : new Date().toISOString(),
  };

  idea.plan = ensureStartupPlan(idea);
  return idea;
}

/**
 * Fetch startup ideas with optional search, category, and user filter
 */
export async function getStartupIdeas(options?: {
  search?: string;
  category?: string;
  userId?: string;
  limit?: number;
}): Promise<{ ideas: StartupIdea[]; source: "supabase" | "demo" }> {
  const { search, category, userId, limit = 30 } = options || {};
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key && !url.includes("your-project-ref") && !key.includes("your_supabase")) {
    try {
      const endpoint = new URL(`${url.replace(/\/$/, "")}/rest/v1/startup_ideas`);
      endpoint.searchParams.set("select", "*");
      endpoint.searchParams.set("order", "created_at.desc");
      endpoint.searchParams.set("limit", String(limit));

      if (userId) {
        endpoint.searchParams.set("user_id", `eq.${userId}`);
      }

      if (category && category !== "All") {
        endpoint.searchParams.set("tags", `cs.{${category}}`);
      }

      if (search && search.trim()) {
        const term = search.trim();
        endpoint.searchParams.set(
          "or",
          `(name.ilike.*${term}*,pitch.ilike.*${term}*,customer.ilike.*${term}*)`,
        );
      }

      const res = await fetch(endpoint.toString(), {
        method: "GET",
        headers: getSupabaseHeaders(key),
        next: { revalidate: 0 },
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          return {
            ideas: data.map((item) => rowToIdea(item)),
            source: "supabase",
          };
        }
      }
    } catch (err) {
      console.warn("Supabase REST query error, falling back to demo store:", err);
    }
  }

  // Fallback to In-Memory Demo Store
  let filtered = [...memoryIdeas];

  if (userId) {
    filtered = filtered.filter((i) => i.userId === userId);
  }

  if (category && category !== "All") {
    filtered = filtered.filter((i) =>
      i.tags?.some((t) => t.toLowerCase() === category.toLowerCase()),
    );
  }

  if (search && search.trim()) {
    const s = search.toLowerCase().trim();
    filtered = filtered.filter(
      (i) =>
        i.name.toLowerCase().includes(s) ||
        i.pitch.toLowerCase().includes(s) ||
        i.customer.toLowerCase().includes(s),
    );
  }

  return {
    ideas: filtered.slice(0, limit),
    source: "demo",
  };
}

/**
 * Save newly generated startup idea to Supabase (or memory fallback)
 */
export async function saveStartupIdea(params: {
  prompt: string;
  brief: StartupBrief;
  userId?: string | null;
  userEmail?: string | null;
  userName?: string | null;
}): Promise<StartupIdea> {
  const { prompt, brief, userId, userEmail, userName } = params;
  const tags = brief.tags && brief.tags.length > 0 ? brief.tags : ["AI", "SaaS"];
  const plan = brief.plan || ensureStartupPlan({ ...brief, prompt });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key && !url.includes("your-project-ref") && !key.includes("your_supabase")) {
    try {
      const endpoint = `${url.replace(/\/$/, "")}/rest/v1/startup_ideas`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          ...getSupabaseHeaders(key),
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          user_id: userId || null,
          user_email: userEmail || null,
          user_name: userName || "Anonymous Founder",
          prompt,
          name: brief.name,
          pitch: brief.pitch,
          customer: brief.customer,
          pain: brief.pain,
          offer: brief.offer,
          mvp: brief.mvp,
          wedge: brief.wedge,
          launch_move: brief.launchMove,
          biggest_assumption: brief.biggestAssumption,
          tags,
          likes_count: 0,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data[0]) {
          const saved = rowToIdea(data[0]);
          saved.plan = plan;
          return saved;
        }
      }
    } catch (err) {
      console.warn("Supabase REST insert error, falling back to local memory:", err);
    }
  }

  // Fallback to memory store
  const newIdea: StartupIdea = {
    id: Date.now(),
    userId: userId || null,
    userEmail: userEmail || null,
    userName: userName || "Anonymous Founder",
    prompt,
    name: brief.name,
    pitch: brief.pitch,
    customer: brief.customer,
    pain: brief.pain,
    offer: brief.offer,
    mvp: brief.mvp,
    wedge: brief.wedge,
    launchMove: brief.launchMove,
    biggestAssumption: brief.biggestAssumption,
    tags,
    likesCount: 1,
    createdAt: new Date().toISOString(),
    plan,
  };

  memoryIdeas.unshift(newIdea);
  return newIdea;
}

/**
 * Increment like count on an idea
 */
export async function likeStartupIdea(id: number): Promise<number> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key && !url.includes("your-project-ref") && !key.includes("your_supabase")) {
    try {
      const getRes = await fetch(
        `${url.replace(/\/$/, "")}/rest/v1/startup_ideas?id=eq.${id}&select=likes_count`,
        { headers: getSupabaseHeaders(key) },
      );
      if (getRes.ok) {
        const data = await getRes.json();
        const currentCount = (data?.[0]?.likes_count || 0) + 1;

        await fetch(
          `${url.replace(/\/$/, "")}/rest/v1/startup_ideas?id=eq.${id}`,
          {
            method: "PATCH",
            headers: getSupabaseHeaders(key),
            body: JSON.stringify({ likes_count: currentCount }),
          },
        );

        return currentCount;
      }
    } catch (err) {
      console.warn("Error liking idea in Supabase:", err);
    }
  }

  const found = memoryIdeas.find((i) => i.id === id);
  if (found) {
    found.likesCount = (found.likesCount || 0) + 1;
    return found.likesCount;
  }

  return 1;
}

/**
 * Delete a startup idea from Supabase (or memory fallback)
 */
export async function deleteStartupIdea(id: number): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key && !url.includes("your-project-ref") && !key.includes("your_supabase")) {
    try {
      const endpoint = `${url.replace(/\/$/, "")}/rest/v1/startup_ideas?id=eq.${id}`;
      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: getSupabaseHeaders(key),
      });

      if (res.ok) {
        return true;
      }
    } catch (err) {
      console.warn("Error deleting idea from Supabase:", err);
    }
  }

  const index = memoryIdeas.findIndex((i) => i.id === id);
  if (index !== -1) {
    memoryIdeas.splice(index, 1);
    return true;
  }

  return true;
}
