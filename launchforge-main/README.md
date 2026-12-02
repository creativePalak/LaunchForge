# 🚀 LaunchForge — AI Startup Strategy & Builder

**LaunchForge** is a production-grade, AI-powered startup architect built with **Next.js 16 (App Router)**, **Google Gemini 2.0 Flash API (Free Tier)**, **Clerk Authentication**, and **Supabase (PostgreSQL)**.

Turn rough, unstructured ideas into actionable, battle-tested startup blueprints — complete with customer ICP, acute pain points, 2-week MVP scope, unfair acquisition wedges, and day-1 launch playbooks.

---

## 🌟 Key Features & Redesign Highlights

- ⚡ **Google Gemini 2.0 Flash (Free Tier)**: Generates structured, contrarian, YC-style startup blueprints with model failover (`gemini-2.0-flash` → `gemini-1.5-flash`).
- 🔐 **Clerk Authentication**: Full user signup, login, session protection, and user profile management with passwordless magic links, Google OAuth, and GitHub sign-in.
- 🗄️ **Supabase Cloud Database**: Real-time cloud persistence for every generated startup idea with Row-Level Security (RLS) and author attribution.
- 🎨 **Modern Dark/Light SaaS UI/UX**: Premium aesthetic featuring glassmorphism cards, interactive inspiration pills, real-time generation progress steps, and responsive layout.
- 📋 **One-Click Export & Sharing**: Copy formatted Markdown pitches to clipboard with live toast feedback, download complete `.md` blueprints, and fork ideas directly into the builder.
- 🚀 **Interactive Community Showcase**: Live search, category filtering (AI, SaaS, B2B, HealthTech, DevTools), and optimistic upvoting/liking.
- 🛡️ **Zero-Crash Resilience**: Runs out of the box with zero errors even before API keys are plugged in, providing friendly setup guides and demo fallbacks.

---

## 🛠️ Tech Stack

- **Frontend & API**: Next.js 16, React 19, TypeScript
- **AI Model**: Google Gemini 2.0 Flash / Gemini 1.5 Flash (Free Tier from Google AI Studio)
- **Authentication**: Clerk (`@clerk/nextjs`)
- **Database**: Supabase PostgreSQL (`@supabase/supabase-js`)
- **Styling**: Modern CSS Modules & Custom Glass Design System

---

## 📋 Quick Setup Guide

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Silly-Programmer/launchforge.git
cd launchforge
npm install
```

### 2. Configure Environment Variables

Create `.env.local` by copying `.env.example`:

```bash
cp .env.example .env.local
```

Open `.env.local` and add your free credentials:

```ini
# ------------------------------------------------------------------------------
# 1. Clerk Authentication (Free at https://dashboard.clerk.com)
# ------------------------------------------------------------------------------
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/signup
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/build
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/build

# ------------------------------------------------------------------------------
# 2. Google Gemini Free Tier API (https://aistudio.google.com/app/apikey)
# ------------------------------------------------------------------------------
GEMINI_API_KEY=AIzaSy...

# ------------------------------------------------------------------------------
# 3. Supabase Cloud Database (Free at https://supabase.com)
# ------------------------------------------------------------------------------
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### 3. Initialize Supabase Database Table

In your [Supabase Dashboard](https://supabase.com/dashboard):
1. Navigate to **SQL Editor** (`/sql`).
2. Open `supabase/schema.sql` from this repository and paste its contents into the editor.
3. Click **Run**. This creates the `startup_ideas` table, indexes, and Row Level Security policies.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Architecture

```
launchforge/
├── src/
│   ├── app/
│   │   ├── page.tsx                     # Landing page with hero & quick prompts
│   │   ├── layout.tsx                   # Root layout with Clerk Auth Provider
│   │   ├── globals.css                  # Modern obsidian & glow design tokens
│   │   ├── build/
│   │   │   ├── page.tsx                 # Protected builder workspace
│   │   │   └── startup-builder.tsx      # Real-time AI blueprint generator
│   │   ├── showcase/
│   │   │   ├── page.tsx                 # Community showcase page
│   │   │   └── showcase-client.tsx      # Interactive search, filters & upvotes
│   │   ├── login/[[...sign-in]]/        # Clerk login page
│   │   ├── signup/[[...sign-up]]/       # Clerk signup page
│   │   ├── profile/[[...user-profile]]/ # Clerk profile & account security
│   │   └── api/
│   │       ├── generate-startup/        # Gemini AI generation & Supabase save
│   │       ├── ideas/                   # Supabase ideas query endpoint
│   │       ├── ideas/[id]/              # Like / upvote endpoint
│   │       └── health/                  # System status healthcheck
│   ├── components/
│   │   ├── site-nav.tsx                 # Sticky navigation with live status pills
│   │   └── auth-provider.tsx            # Resilient Clerk authentication wrapper
│   ├── lib/
│   │   ├── gemini.ts                    # Gemini 2.0 Flash prompt & model failover
│   │   └── supabase.ts                  # Supabase client & database layer
│   └── proxy.ts                         # Next.js 16 Proxy / Middleware
├── supabase/
│   └── schema.sql                       # Complete PostgreSQL schema & RLS policies
├── package.json
└── next.config.ts
```

---

## 🧪 Production Build & Quality Check

```bash
# Type check and lint
npm run lint

# Production build
npm run build

# Start production server
npm start
```

---

## 📄 License

MIT License
