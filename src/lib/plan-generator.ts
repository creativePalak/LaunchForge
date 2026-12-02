import { StartupPlan } from "./plan-types";

export const SAMPLE_COFFEE_PLAN: StartupPlan = {
  idea: "AI assistant that helps boutique coffee shops automate inventory reordering from supplier WhatsApp chats",
  name: "AssistantSync",
  emoji: "☕",
  tagline: "Never run out of beans or milk. The tool reads supplier chats and writes the reorder. The owner taps Approve.",
  simple: {
    what: "A small app that reads a cafe's WhatsApp chats with its suppliers and warns the owner when stock is low.",
    money: "Each cafe pays a monthly fee, about ₹999 to ₹2,499.",
    first: "Talk to 10 cafe owners before you build anything.",
  },
  scores: [
    { icon: "✅", label: "Problem", value: "Real, every week" },
    { icon: "🛠️", label: "Build", value: "Medium to hard" },
    { icon: "📍", label: "Market", value: "Small, easy to reach" },
  ],
  how: [
    { icon: "💬", text: "Shop chats with suppliers on WhatsApp" },
    { icon: "🤖", text: "Tool reads the orders in the chats" },
    { icon: "📦", text: "Tool checks the stock list", check: { q: "Is any item running low?", no: "Do nothing. Check again tomorrow." } },
    { icon: "✍️", text: "Tool writes the reorder message" },
    { icon: "👆", text: "Owner reads it and taps Approve" },
    { icon: "📤", text: "Message goes to the supplier" },
    { icon: "🔁", text: "Stock list updates when delivery arrives" },
  ],
  customers: [
    { icon: "👩‍🍳", title: "Cafe owner", sub: "1 to 3 outlets, orders by self" },
    { icon: "🧑‍💼", title: "Shop manager", sub: "Checks stock, orders daily" },
    { icon: "🚚", title: "Suppliers", sub: "Roaster, milk, bakery, syrup" },
  ],
  problems: [
    { icon: "🗂️", title: "Chats everywhere", sub: "5 to 10 suppliers" },
    { icon: "🧠", title: "Forgot to reorder", sub: "Beans finish mid-week" },
    { icon: "🥛", title: "Wasted milk", sub: "Over-ordering costs money" },
    { icon: "🔍", title: "Hard to search", sub: "Price fights, old orders" },
  ],
  build: {
    include: ["Connect WhatsApp", "Read items and prices", "Set minimum stock", "Daily low-stock alert", "Owner approves"],
    exclude: ["Billing link", "Demand guessing", "Many outlets", "Auto-order"],
  },
  steps: [
    { icon: "🗣️", title: "Talk to 10 cafe owners", detail: "Ask how they order today. Just listen.", when: "Week 1", check: { q: "Do most of them feel this problem?", no: "Sharpen the idea, then talk to 10 more" } },
    { icon: "✋", title: "Do it by hand for 2 cafes", detail: "Read their chats and send alerts yourself. No code.", when: "Weeks 2–3", check: { q: "Would they pay for it?", no: "Fix the offer or price, then try again" } },
    { icon: "📝", title: "Register your business", detail: "PAN, current bank account, Udyam, DPIIT on Startup India. Ask a CA.", when: "Weeks 3–4" },
    { icon: "💻", title: "Build the first version", detail: "Only the 'Build first' list above.", when: "Weeks 4–9" },
    { icon: "🎁", title: "Free trial with 5 cafes", detail: "Watch where they get stuck.", when: "Weeks 10–13" },
    { icon: "💰", title: "Start charging", detail: "From the second month.", when: "Month 4" },
    { icon: "📈", title: "Grow to 25 paying cafes", detail: "Ask happy owners to introduce you.", when: "Months 5–8" },
  ],
  costs: [
    { icon: "💻", label: "Build first version", min: 250000, max: 800000 },
    { icon: "⚖️", label: "Legal and privacy", min: 40000, max: 150000 },
    { icon: "📝", label: "Company registration", min: 10000, max: 25000 },
    { icon: "☁️", label: "Running cost, 1 year", min: 96000, max: 360000 },
  ],
  pricing: {
    min: 999,
    max: 2499,
    per: "cafe, per month",
    note: "Based on Rs.1,500 per cafe per month.",
    breakeven: [
      { label: "20 cafes: covers running costs", count: 20 },
      { label: "80 cafes: about Rs.1 lakh a month for you", count: 80 },
    ],
  },
  risks: [
    { title: "WhatsApp access rules", note: "Official API can't read personal chats", level: "high" },
    { title: "Messy messages", note: "Voice notes, Hindi and English mix", level: "high" },
    { title: "Data privacy", note: "DPDP Act needs consent", level: "high" },
    { title: "Owners don't trust it", note: "Keep approval on", level: "medium" },
    { title: "Suppliers dislike bots", note: "Send in the owner's name", level: "medium" },
  ],
  thisWeek: [
    "Make a list of 10 cafes near you",
    "Visit 3 of them and ask how they reorder",
    "Write down every problem they mention",
  ],
};

export const SAMPLE_AIRBNB_PLAN: StartupPlan = {
  idea: "Micro-SaaS that analyzes Airbnb reviews and automatically schedules cleaners for recurring guest complaints",
  name: "GuestGuard",
  emoji: "🧹",
  tagline: "Turn negative guest reviews into instant maintenance work-orders before your star rating drops.",
  simple: {
    what: "A tool that reads guest reviews and private feedback, spots cleanliness issues, and notifies your cleaning team instantly.",
    money: "Hosts pay Rs.1,499 to Rs.3,999 per month depending on how many properties they manage.",
    first: "Review the last 50 reviews across 10 local Airbnb hosts to identify common complaints.",
  },
  scores: [
    { icon: "✅", label: "Problem", value: "High urgency, costs stars" },
    { icon: "🛠️", label: "Build", value: "Low to medium" },
    { icon: "📍", label: "Market", value: "Targeted host communities" },
  ],
  how: [
    { icon: "⭐", text: "Guest submits checkout review or private message" },
    { icon: "🤖", text: "GuestGuard extracts negative sentiment or cleanliness mentions" },
    { icon: "🔍", text: "System checks if problem matches known recurring issues", check: { q: "Is cleaning or maintenance needed?", no: "Log sentiment score and archive review." } },
    { icon: "📱", text: "Alert dispatched directly to cleaning crew WhatsApp" },
    { icon: "📸", text: "Cleaner uploads completion photo before next check-in" },
    { icon: "✅", text: "Host dashboard updates status to Verified Clean" },
  ],
  customers: [
    { icon: "🏠", title: "Superhost", sub: "Manages 3-10 properties independently" },
    { icon: "🏢", title: "Property Manager", sub: "Manages 15-50 urban vacation rentals" },
    { icon: "🧽", title: "Turnover Cleaning Agency", sub: "Dispatches local cleaning crews" },
  ],
  problems: [
    { icon: "📉", title: "Lost Superhost status", sub: "One 3-star review drops page rank" },
    { icon: "⏰", title: "Late notice repairs", sub: "Next guest checks in within 2 hours" },
    { icon: "💸", title: "Host refund payouts", sub: "Guests request refunds for dirty linen" },
    { icon: "📋", title: "Manual oversight", sub: "Checking reviews by hand across apps" },
  ],
  build: {
    include: ["Airbnb webhook/scraping alert", "Cleanliness keyword detector", "Cleaner SMS/WhatsApp dispatch", "Host resolution confirmation"],
    exclude: ["Automated pricing engine", "Multi-platform messaging", "Guest dispute arbitration"],
  },
  steps: [
    { icon: "🗣️", title: "Interview 15 active hosts", detail: "Find out their biggest headache between guest check-outs.", when: "Week 1", check: { q: "Do hosts identify cleaning complaints as #1?", no: "Pivot to general maintenance dispatch" } },
    { icon: "✋", title: "Run manual concierge for 3 hosts", detail: "Manually check their reviews daily and text their cleaners.", when: "Weeks 2–3" },
    { icon: "📝", title: "Incorporate & open bank account", detail: "GST, Sole Proprietorship or Pvt Ltd, payment gateway.", when: "Weeks 3–4" },
    { icon: "💻", title: "Develop MVP parser", detail: "Build review watcher and WhatsApp notification trigger.", when: "Weeks 4–8" },
    { icon: "🎁", title: "Pilot with 10 hosts", detail: "Provide 30 days free in exchange for testimonial.", when: "Weeks 9–12" },
    { icon: "💰", title: "Convert to Rs.1,999/mo plan", detail: "Roll out paid subscription.", when: "Month 4" },
    { icon: "📈", title: "Scale to 50 property managers", detail: "Run targeted Facebook group campaigns.", when: "Months 5–8" },
  ],
  costs: [
    { icon: "💻", label: "MVP development", min: 180000, max: 550000 },
    { icon: "⚖️", label: "Terms of Service & privacy", min: 25000, max: 70000 },
    { icon: "📝", label: "Business setup & gateway", min: 10000, max: 20000 },
    { icon: "☁️", label: "Server & WhatsApp API", min: 60000, max: 180000 },
  ],
  pricing: {
    min: 1499,
    max: 3999,
    per: "host, per month",
    note: "Average host with 4 properties pays Rs.2,499/mo.",
    breakeven: [
      { label: "25 hosts: covers all monthly expenses", count: 25 },
      { label: "75 hosts: Rs.1.2 lakh monthly net income", count: 75 },
    ],
  },
  risks: [
    { title: "Platform scraping limits", note: "Airbnb frequently changes review DOM structure", level: "high" },
    { title: "Cleaner turnover", note: "Cleaners frequently change phone numbers", level: "medium" },
    { title: "Seasonal booking drops", note: "Hosts pause subscriptions during low season", level: "medium" },
    { title: "False alarm alerts", note: "Over-alerting cleaners on minor suggestions", level: "low" },
  ],
  thisWeek: [
    "Join 3 local Airbnb host WhatsApp / Facebook communities",
    "Review negative feedback patterns on 20 listings in your city",
    "Draft the 1-page offer sheet for local property managers",
  ],
};

export const SAMPLE_DENTAL_PLAN: StartupPlan = {
  idea: "Tool that auto-generates localized Google Search Ads for dental clinics based on open emergency calendar slots",
  name: "ToothSlot Ads",
  emoji: "🦷",
  tagline: "Dynamic Google Search Ads that automatically bid on emergency toothache terms only when your clinic has open slots.",
  simple: {
    what: "An ad automation system that syncs with clinic calendars and turns on high-intent local search ads when a chair is empty.",
    money: "Clinics pay a flat fee of Rs.3,999 to Rs.8,999/mo or Rs.499 per filled emergency patient.",
    first: "Call 10 dental practices and ask how much an empty chair slot costs them every afternoon.",
  },
  scores: [
    { icon: "✅", label: "Problem", value: "Huge revenue loss per empty chair" },
    { icon: "🛠️", label: "Build", value: "Medium difficulty" },
    { icon: "📍", label: "Market", value: "High-paying local clinics" },
  ],
  how: [
    { icon: "📅", text: "System syncs with clinic Google Calendar or Dentrix" },
    { icon: "🔍", text: "Detector spots an open emergency slot within 4 hours" },
    { icon: "⚡", text: "Activates local Google Ads campaign within 5km radius", check: { q: "Has slot been booked by walk-in?", no: "Keep ads running with highest bid." } },
    { icon: "📞", text: "Patient clicks 'Call Clinic Now' directly from Google search" },
    { icon: "🩺", text: "Reception confirms patient appointment" },
    { icon: "⏸️", text: "Ad automatically pauses until next slot opens" },
  ],
  customers: [
    { icon: "👨‍⚕️", title: "Clinic Owner Dentist", sub: "Operates 2-4 dental chairs, high fixed rent" },
    { icon: "👩‍💼", title: "Practice Manager", sub: "Tracks daily appointments and cancellations" },
    { icon: "🤕", title: "Emergency Patient", sub: "Acute tooth pain, needs care within 2 hours" },
  ],
  problems: [
    { icon: "🪑", title: "Empty dental chairs", sub: "Costs Rs.2,500 to Rs.5,000 in lost doctor hourly overhead" },
    { icon: "💸", title: "Wasted static ads", sub: "Paying for clicks when schedule is completely full" },
    { icon: "⏳", title: "Last-minute no-shows", sub: "Patients cancel 30 minutes before appointment" },
    { icon: "📱", title: "Manual ad toggling", sub: "Receptionists don't know how to operate Google Ads" },
  ],
  build: {
    include: ["Calendar integration", "Google Ads pause/resume trigger", "5km radius geo-fence", "Daily slot efficiency report"],
    exclude: ["Full EHR medical records", "Insurance billing claims", "Multi-specialty hospital suite"],
  },
  steps: [
    { icon: "🗣️", title: "Visit 10 private dental clinics", detail: "Ask the front desk how many slots go empty every week.", when: "Week 1", check: { q: "Do clinics experience 3+ empty slots weekly?", no: "Broaden to physiotherapy or dermatology" } },
    { icon: "✋", title: "Run manual Google Ads test for 1 clinic", detail: "Manually turn ads on/off when clinic texts you empty slots.", when: "Weeks 2–3" },
    { icon: "📝", title: "Company registration & CA setup", detail: "Udyam, MSME certificate, business bank account.", when: "Weeks 3–4" },
    { icon: "💻", title: "Build automated API bridge", detail: "Connect Google Calendar webhook to Google Ads API.", when: "Weeks 4–8" },
    { icon: "🎁", title: "Onboard 5 clinics with free ad management", detail: "Prove 5 emergency bookings per clinic.", when: "Weeks 9–12" },
    { icon: "💰", title: "Introduce monthly retainer", detail: "Rs.4,999/month + client ad spend.", when: "Month 4" },
    { icon: "📈", title: "Expand across 30 city clinics", detail: "Present case study at local Dental Association meets.", when: "Months 5–8" },
  ],
  costs: [
    { icon: "💻", label: "API bridge & dashboard", min: 220000, max: 600000 },
    { icon: "⚖️", label: "Medical advertising compliance", min: 35000, max: 90000 },
    { icon: "📝", label: "Registration & agreements", min: 10000, max: 25000 },
    { icon: "☁️", label: "Infrastructure & monitoring", min: 75000, max: 220000 },
  ],
  pricing: {
    min: 3999,
    max: 8999,
    per: "clinic, per month",
    note: "One single root canal patient (Rs.5,000+) pays for the monthly fee.",
    breakeven: [
      { label: "15 clinics: covers software infrastructure", count: 15 },
      { label: "50 clinics: Rs.2.5 lakh monthly profit", count: 50 },
    ],
  },
  risks: [
    { title: "Google Ads medical policy", note: "Keywords around surgery require certified ad accounts", level: "high" },
    { title: "Calendar syncing latency", note: "Delay in webhook could keep ad running after slot is taken", level: "medium" },
    { title: "Clinic receptionist resistance", note: "Must require zero workflow change for reception staff", level: "medium" },
    { title: "High cost-per-click", note: "Emergency keywords can be competitive in metro areas", level: "medium" },
  ],
  thisWeek: [
    "Call 5 dental clinics within 3 km to ask about emergency slots",
    "Check Google Ads Keyword Planner for local search volume on 'emergency dentist near me'",
    "Create a sample 1-page PDF showing how 1 filled slot pays for the tool",
  ],
};

function pickEmoji(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("coffee") || t.includes("cafe") || t.includes("drink") || t.includes("tea")) return "☕";
  if (t.includes("airbnb") || t.includes("host") || t.includes("clean") || t.includes("property") || t.includes("rental") || t.includes("home")) return "🏠";
  if (t.includes("dental") || t.includes("dentist") || t.includes("tooth") || t.includes("clinic")) return "🦷";
  if (t.includes("github") || t.includes("code") || t.includes("ci") || t.includes("developer") || t.includes("dev")) return "💻";
  if (t.includes("health") || t.includes("doctor") || t.includes("medical") || t.includes("patient")) return "🩺";
  if (t.includes("ai") || t.includes("bot") || t.includes("agent") || t.includes("model")) return "🤖";
  if (t.includes("finance") || t.includes("money") || t.includes("payment") || t.includes("tax") || t.includes("bill")) return "💳";
  if (t.includes("food") || t.includes("restaurant") || t.includes("kitchen") || t.includes("chef")) return "🍕";
  if (t.includes("fitness") || t.includes("gym") || t.includes("workout")) return "💪";
  if (t.includes("school") || t.includes("student") || t.includes("learn") || t.includes("study")) return "📚";
  if (t.includes("car") || t.includes("auto") || t.includes("drive") || t.includes("vehicle")) return "🚗";
  return "💡";
}

export function generatePlanForPrompt(prompt: string, partial?: Partial<StartupPlan>): StartupPlan {
  const p = prompt.trim();
  const lower = p.toLowerCase();

  if (lower.includes("coffee") || lower.includes("cafe")) {
    return { ...SAMPLE_COFFEE_PLAN, idea: p };
  }
  if (lower.includes("airbnb") || lower.includes("cleaner")) {
    return { ...SAMPLE_AIRBNB_PLAN, idea: p };
  }
  if (lower.includes("dental") || lower.includes("tooth")) {
    return { ...SAMPLE_DENTAL_PLAN, idea: p };
  }

  const words = p.split(/\s+/).filter((w) => w.length > 2);
  const keyword = words[0]
    ? words[0].charAt(0).toUpperCase() + words[0].slice(1).replace(/[^a-zA-Z]/g, "")
    : "Launch";
  const name = partial?.name || `${keyword}Flow`;
  const emoji = partial?.emoji || pickEmoji(p);

  return {
    idea: p,
    name,
    emoji,
    tagline: partial?.tagline || `Automate and streamline ${p.slice(0, 60)} with a zero-friction tool that saves hours every week.`,
    simple: partial?.simple || {
      what: `A dedicated tool specifically built to solve: ${p.slice(0, 100)}.`,
      money: `Customers pay a recurring subscription of Rs.1,299 to Rs.3,499 per month.`,
      first: `Interview 10 potential users who experience this pain weekly before building anything.`,
    },
    scores: partial?.scores || [
      { icon: "✅", label: "Problem", value: "High recurring urgency" },
      { icon: "🛠️", label: "Build", value: "Medium (2-3 weeks)" },
      { icon: "📍", label: "Market", value: "Directly reachable niche" },
    ],
    how: partial?.how || [
      { icon: "📥", text: "User connects existing workflow or uploads initial data" },
      { icon: "🤖", text: "System processes inputs and identifies friction points" },
      { icon: "⚙️", text: "Automated engine validates against quality thresholds", check: { q: "Are all parameters verified?", no: "Flag for user review before proceeding." } },
      { icon: "✍️", text: "Generates immediate recommended actions or solutions" },
      { icon: "👆", text: "Operator reviews and confirms with one tap" },
      { icon: "🚀", text: "Execution triggers automatically and logs completion" },
    ],
    customers: partial?.customers || [
      { icon: "🧑‍💼", title: "Primary Operator", sub: "Spends 5+ hours weekly dealing with manual workaround" },
      { icon: "🏢", title: "Team / Business Lead", sub: "Approves tool budget and measures operational ROI" },
      { icon: "👥", title: "End Beneficiary", sub: "Receives faster results with zero communication lag" },
    ],
    problems: partial?.problems || [
      { icon: "⌛", title: "Wasted hours weekly", sub: "Manual copy-pasting and repetitive coordination" },
      { icon: "⚠️", title: "Costly errors", sub: "Things slip through cracks during busy periods" },
      { icon: "🗂️", title: "Fragmented data", sub: "Information scattered across messages, emails, and sheets" },
      { icon: "💸", title: "High overhead", sub: "Hiring additional staff just to manage manual processes" },
    ],
    build: partial?.build || {
      include: [
        "Core automated ingestion pipeline",
        "Single-click validation dashboard",
        "Instant notification webhook (WhatsApp/Slack)",
        "Basic analytics & audit log",
      ],
      exclude: [
        "Complex multi-tenant enterprise RBAC",
        "Predictive AI machine learning models",
        "Custom billing & invoicing engine",
      ],
    },
    steps: partial?.steps || [
      { icon: "🗣️", title: "Interview 10 real users", detail: "Listen to how they solve this problem today without selling.", when: "Week 1", check: { q: "Do at least 7 say it is an active painful problem?", no: "Refine ICP or problem framing" } },
      { icon: "✋", title: "Concierge prototype for 2 users", detail: "Deliver the result by hand using off-the-shelf tools.", when: "Weeks 2–3", check: { q: "Would they pay if it was automated?", no: "Adjust the offer and test again" } },
      { icon: "📝", title: "Business registration", detail: "Udyam, PAN, GST, and business current account.", when: "Weeks 3–4" },
      { icon: "💻", title: "Build the lean MVP", detail: "Focus only on the 'Build first' core features.", when: "Weeks 4–8" },
      { icon: "🎁", title: "Beta test with 5 users", detail: "Observe onboarding friction and polish user experience.", when: "Weeks 9–12" },
      { icon: "💰", title: "Launch paid plans", detail: "Start charging Rs.1,499/month.", when: "Month 4" },
      { icon: "📈", title: "Scale to 25 paying customers", detail: "Acquire via direct outreach and word-of-mouth referrals.", when: "Months 5–8" },
    ],
    costs: partial?.costs || [
      { icon: "💻", label: "MVP development", min: 200000, max: 700000 },
      { icon: "⚖️", label: "Legal, DPDP & privacy", min: 30000, max: 100000 },
      { icon: "📝", label: "Business registration & banking", min: 10000, max: 25000 },
      { icon: "☁️", label: "Hosting & APIs (1 year)", min: 80000, max: 250000 },
    ],
    pricing: partial?.pricing || {
      min: 1299,
      max: 3499,
      per: "customer, per month",
      note: "Based on Rs.1,999 average per client per month.",
      breakeven: [
        { label: "20 clients: covers software running costs", count: 20 },
        { label: "75 clients: over Rs.1.2 lakh monthly net income", count: 75 },
      ],
    },
    risks: partial?.risks || [
      { title: "Integration & API limits", note: "External platforms may throttle or restrict third-party connectors", level: "high" },
      { title: "User workflow inertia", note: "Users may default back to familiar manual habits unless frictionless", level: "medium" },
      { title: "Data confidentiality", note: "Must ensure clean consent and adherence to data privacy regulations", level: "medium" },
      { title: "Feature bloat request", note: "Early users asking for non-core features before MVP is validated", level: "low" },
    ],
    thisWeek: partial?.thisWeek || [
      "Find 10 target profiles on LinkedIn or local business groups",
      "Reach out to 3 operators and ask for a 15-minute feedback chat",
      "Document the exact step-by-step workflow they follow today",
    ],
  };
}

export function ensureStartupPlan(ideaOrBrief: Record<string, unknown>): StartupPlan {
  if (ideaOrBrief && ideaOrBrief.plan && (ideaOrBrief.plan as StartupPlan).name && Array.isArray((ideaOrBrief.plan as StartupPlan).how)) {
    return ideaOrBrief.plan as StartupPlan;
  }

  const prompt = String(ideaOrBrief?.prompt || ideaOrBrief?.idea || ideaOrBrief?.pitch || "Innovative Startup Concept");
  const name = String(ideaOrBrief?.name || "LaunchSync");
  const emoji = pickEmoji(prompt + " " + name + " " + String(ideaOrBrief?.pitch || ""));
  const tagline = String(ideaOrBrief?.pitch || `A specialized solution to ${prompt.slice(0, 80)}`);

  const customerRaw = String(ideaOrBrief?.customer || "");
  const customerTitle = customerRaw ? customerRaw.split(/[,.;]/)[0] : "Target Customer";
  const painRaw = String(ideaOrBrief?.pain || "");
  const painTitle = painRaw ? painRaw.split(/[,.;]/)[0] : "Acute Pain";
  const mvpItems = ideaOrBrief?.mvp ? [String(ideaOrBrief.mvp)] : ["Core MVP flow", "Automated alerts"];

  return generatePlanForPrompt(prompt, {
    name,
    emoji,
    tagline,
    simple: {
      what: String(ideaOrBrief?.offer || ideaOrBrief?.pitch || `A focused tool for ${customerTitle}.`),
      money: `Monthly recurring subscription from Rs.1,499 to Rs.3,499.`,
      first: String(ideaOrBrief?.launchMove || `Talk to 10 prospective buyers before writing code.`),
    },
    customers: [
      { icon: "👤", title: customerTitle, sub: customerRaw || "Primary buyer profile" },
      { icon: "🏢", title: "Decision Maker", sub: "Controls the tool budget & signs off" },
      { icon: "🤝", title: "Partner Channel", sub: "Complementary vendor or referral source" },
    ],
    problems: [
      { icon: "💥", title: painTitle, sub: painRaw || "Recurring friction point" },
      { icon: "⏳", title: "Wasted hours", sub: "Manual, repetitive tasks drain weekly productivity" },
      { icon: "📉", title: "Lost revenue", sub: "Inconsistent execution leads to churn or missed slots" },
    ],
    build: {
      include: mvpItems.concat(["Single-tap operator approval", "Daily email/WhatsApp summary"]),
      exclude: ["Custom enterprise integrations", "Advanced AI forecasting", "Multi-location dashboard"],
    },
    thisWeek: [
      `Contact 5 individuals fitting: ${customerTitle}`,
      `Validate assumption: ${String(ideaOrBrief?.biggestAssumption || "Urgency around this problem")}`,
      `Execute initial launch move: ${String(ideaOrBrief?.launchMove || "Direct outreach")}`,
    ],
  });
}
