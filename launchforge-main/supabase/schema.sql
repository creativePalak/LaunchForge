-- ==============================================================================
-- LaunchForge: Supabase Database Schema
-- ==============================================================================
-- 1. Create startup_ideas table
CREATE TABLE IF NOT EXISTS public.startup_ideas (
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
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Indexes for fast queries
CREATE INDEX IF NOT EXISTS startup_ideas_created_at_idx ON public.startup_ideas (created_at DESC);
CREATE INDEX IF NOT EXISTS startup_ideas_user_id_idx ON public.startup_ideas (user_id);
CREATE INDEX IF NOT EXISTS startup_ideas_likes_count_idx ON public.startup_ideas (likes_count DESC);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.startup_ideas ENABLE ROW LEVEL SECURITY;

-- 4. Set RLS Policies
DROP POLICY IF EXISTS "Public can view ideas" ON public.startup_ideas;
CREATE POLICY "Public can view ideas" ON public.startup_ideas
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert ideas" ON public.startup_ideas;
CREATE POLICY "Anyone can insert ideas" ON public.startup_ideas
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can like or update ideas" ON public.startup_ideas;
CREATE POLICY "Anyone can like or update ideas" ON public.startup_ideas
  FOR UPDATE USING (true);

-- 5. Seed initial showcase ideas (optional starter data)
INSERT INTO public.startup_ideas (
  user_id,
  user_name,
  prompt,
  name,
  pitch,
  customer,
  pain,
  offer,
  mvp,
  wedge,
  launch_move,
  biggest_assumption,
  tags,
  likes_count
) VALUES (
  'user_demo_1',
  'Alex Chen',
  'AI assistant that helps boutique coffee shops automate inventory reordering from supplier WhatsApp chats',
  'BeanFlow AI',
  'Autonomous inventory ordering for specialty coffee shops parsed directly from supplier WhatsApp messages.',
  'Independent specialty cafe owners managing 2-5 locations.',
  'Losing 5-8 hours weekly reconciling bean bags against messy supplier chat messages and handwritten clipboards.',
  'A WhatsApp bot that reads roaster messages, updates stock levels, and drafts one-tap reorders when beans hit low thresholds.',
  'A Telegram/WhatsApp webhook that parses bean delivery photos and updates a Google Sheet with 1-click supplier order triggers.',
  'Partner with local artisan roasters who already hate fielding manual text orders from cafe baristas.',
  'Walk into 20 local third-wave cafes during afternoon lull and set up the WhatsApp bot for free in 5 minutes.',
  'Cafe owners trust an automated system to trigger recurring $1,200 bean orders without manual confirmation.',
  ARRAY['AI', 'B2B', 'Automation'],
  24
);
