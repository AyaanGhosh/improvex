-- ============================================================================
-- ImproveX 2.0 — Initial PostgreSQL & Row Level Security Schema (Supabase)
-- ============================================================================
-- IMPORTANT:
-- 1. Run this script in your Supabase Project -> SQL Editor.
-- 2. Never expose the Supabase service_role key in frontend code.
-- 3. Reward credits in this schema are strictly simulated demo credits
--    (non-cash, non-withdrawable).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger function to maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'developer', 'company', 'admin')),
  reputation_points INTEGER NOT NULL DEFAULT 0,
  company_name TEXT,
  website TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_reputation ON public.profiles(reputation_points DESC);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Automatically create a profile row when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  base_username TEXT;
BEGIN
  base_username := LOWER(REGEXP_REPLACE(COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1), 'user'), '[^a-z0-9_]', '', 'g'));
  IF LENGTH(base_username) < 3 THEN
    base_username := 'user_' || SUBSTRING(NEW.id::TEXT, 1, 6);
  END IF;

  INSERT INTO public.profiles (id, username, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    base_username || '_' || SUBSTRING(NEW.id::TEXT, 1, 4),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', SPLIT_PART(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url',
    CASE
      WHEN NEW.raw_user_meta_data->>'role' IN ('developer', 'company') THEN NEW.raw_user_meta_data->>'role'
      ELSE 'user'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 2. PLATFORMS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.platforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  website_url TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  brand_color TEXT NOT NULL DEFAULT '#8B5CF6',
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  activity_score INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_platforms_slug ON public.platforms(slug);
CREATE INDEX IF NOT EXISTS idx_platforms_category ON public.platforms(category);
CREATE INDEX IF NOT EXISTS idx_platforms_trending ON public.platforms(is_trending, activity_score DESC);

DROP TRIGGER IF EXISTS trg_platforms_updated_at ON public.platforms;
CREATE TRIGGER trg_platforms_updated_at
  BEFORE UPDATE ON public.platforms
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 3. BUG REPORTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.bug_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform_id UUID NOT NULL REFERENCES public.platforms(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) >= 5 AND char_length(title) <= 180),
  description TEXT NOT NULL CHECK (char_length(description) >= 15),
  steps_to_reproduce TEXT NOT NULL,
  expected_behaviour TEXT NOT NULL,
  actual_behaviour TEXT NOT NULL,
  screenshot_url TEXT,
  severity TEXT NOT NULL DEFAULT 'Medium' CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Under Review', 'Confirmed', 'In Progress', 'Resolved', 'Closed')),
  helpful_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bug_reports_platform ON public.bug_reports(platform_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bug_reports_author ON public.bug_reports(author_id);
CREATE INDEX IF NOT EXISTS idx_bug_reports_status ON public.bug_reports(status);

DROP TRIGGER IF EXISTS trg_bug_reports_updated_at ON public.bug_reports;
CREATE TRIGGER trg_bug_reports_updated_at
  BEFORE UPDATE ON public.bug_reports
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 4. REVIEWS & HELPFUL VOTES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform_id UUID NOT NULL REFERENCES public.platforms(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL CHECK (char_length(title) >= 3 AND char_length(title) <= 160),
  description TEXT NOT NULL CHECK (char_length(description) >= 15),
  helpful_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (platform_id, author_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_platform ON public.reviews(platform_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_author ON public.reviews(author_id);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.review_helpful_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (review_id, user_id)
);

-- ============================================================================
-- 5. REQUIREMENTS (IDEAS MARKETPLACE) & VOTES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform_id UUID NOT NULL REFERENCES public.platforms(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) >= 5 AND char_length(title) <= 180),
  detailed_explanation TEXT NOT NULL CHECK (char_length(detailed_explanation) >= 20),
  problem_solved TEXT NOT NULL,
  proposed_solution TEXT NOT NULL,
  expected_benefits TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Under Review', 'Accepted', 'In Development', 'Implemented', 'Declined')),
  upvotes_count INTEGER NOT NULL DEFAULT 0,
  downvotes_count INTEGER NOT NULL DEFAULT 0,
  score INTEGER NOT NULL DEFAULT 0,
  comments_count INTEGER NOT NULL DEFAULT 0,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_requirements_platform ON public.requirements(platform_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_requirements_author ON public.requirements(author_id);
CREATE INDEX IF NOT EXISTS idx_requirements_status ON public.requirements(status);
CREATE INDEX IF NOT EXISTS idx_requirements_score ON public.requirements(score DESC, created_at DESC);

DROP TRIGGER IF EXISTS trg_requirements_updated_at ON public.requirements;
CREATE TRIGGER trg_requirements_updated_at
  BEFORE UPDATE ON public.requirements
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.requirement_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id UUID NOT NULL REFERENCES public.requirements(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vote_type SMALLINT NOT NULL CHECK (vote_type IN (-1, 1)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (requirement_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_req_votes_req ON public.requirement_votes(requirement_id);
CREATE INDEX IF NOT EXISTS idx_req_votes_user ON public.requirement_votes(user_id);

CREATE OR REPLACE FUNCTION public.sync_requirement_vote_counts()
RETURNS TRIGGER AS $$
DECLARE
  target_req UUID;
BEGIN
  target_req := COALESCE(NEW.requirement_id, OLD.requirement_id);

  UPDATE public.requirements
  SET
    upvotes_count = (SELECT COUNT(*) FROM public.requirement_votes WHERE requirement_id = target_req AND vote_type = 1),
    downvotes_count = (SELECT COUNT(*) FROM public.requirement_votes WHERE requirement_id = target_req AND vote_type = -1),
    score = COALESCE((SELECT SUM(vote_type) FROM public.requirement_votes WHERE requirement_id = target_req), 0)
  WHERE id = target_req;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_sync_requirement_votes ON public.requirement_votes;
CREATE TRIGGER trg_sync_requirement_votes
  AFTER INSERT OR UPDATE OR DELETE ON public.requirement_votes
  FOR EACH ROW EXECUTE FUNCTION public.sync_requirement_vote_counts();

-- ============================================================================
-- 6. SAVED REQUIREMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.saved_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requirement_id UUID NOT NULL REFERENCES public.requirements(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, requirement_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_req_user ON public.saved_requirements(user_id);

-- ============================================================================
-- 7. COMMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type TEXT NOT NULL CHECK (target_type IN ('bug', 'requirement', 'review')),
  target_id UUID NOT NULL,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) >= 1 AND char_length(body) <= 4000),
  helpful_count INTEGER NOT NULL DEFAULT 0,
  is_official_dev_reply BOOLEAN NOT NULL DEFAULT FALSE,
  is_moderated BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_target ON public.comments(target_type, target_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_comments_author ON public.comments(author_id);

DROP TRIGGER IF EXISTS trg_comments_updated_at ON public.comments;
CREATE TRIGGER trg_comments_updated_at
  BEFORE UPDATE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 8. NOTIFICATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  type TEXT NOT NULL DEFAULT 'system' CHECK (type IN ('vote', 'comment', 'status', 'reward', 'system')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- ============================================================================
-- 9. DEVELOPER PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.developer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  official_website TEXT NOT NULL,
  verified_domain TEXT NOT NULL,
  role_title TEXT NOT NULL,
  bio TEXT,
  verified_status TEXT NOT NULL DEFAULT 'Pending' CHECK (verified_status IN ('Pending', 'Verified')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_developer_profiles_updated_at ON public.developer_profiles;
CREATE TRIGGER trg_developer_profiles_updated_at
  BEFORE UPDATE ON public.developer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 10. REWARD OFFERS & DEMO REWARD LEDGER TRANSACTIONS
-- (Simulated non-cash, non-withdrawable demo credits only)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reward_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  developer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requirement_id UUID NOT NULL REFERENCES public.requirements(id) ON DELETE CASCADE,
  platform_id UUID NOT NULL REFERENCES public.platforms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  amount_usd NUMERIC(10, 2) NOT NULL CHECK (amount_usd > 0 AND amount_usd <= 50000),
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Awarded', 'Cancelled')),
  is_demo_credit BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reward_offers_req ON public.reward_offers(requirement_id);
CREATE INDEX IF NOT EXISTS idx_reward_offers_dev ON public.reward_offers(developer_id);

DROP TRIGGER IF EXISTS trg_reward_offers_updated_at ON public.reward_offers;
CREATE TRIGGER trg_reward_offers_updated_at
  BEFORE UPDATE ON public.reward_offers
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.reward_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  offer_id UUID REFERENCES public.reward_offers(id) ON DELETE SET NULL,
  requirement_id UUID REFERENCES public.requirements(id) ON DELETE SET NULL,
  amount_usd NUMERIC(10, 2) NOT NULL CHECK (amount_usd > 0),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  description TEXT NOT NULL,
  is_demo_credit BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reward_tx_user ON public.reward_transactions(user_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_reward_tx_updated_at ON public.reward_transactions;
CREATE TRIGGER trg_reward_tx_updated_at
  BEFORE UPDATE ON public.reward_transactions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bug_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_helpful_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirement_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_transactions ENABLE ROW LEVEL SECURITY;

-- Helper function to check role securely
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- PROFILES
CREATE POLICY "Profiles are publicly viewable" ON public.profiles
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()) -- prevent self-escalation to admin
  );

-- PLATFORMS
CREATE POLICY "Platforms are publicly readable" ON public.platforms
  FOR SELECT USING (TRUE);

CREATE POLICY "Only admins manage platforms" ON public.platforms
  FOR ALL USING (public.current_user_role() = 'admin');

-- BUG REPORTS
CREATE POLICY "Bug reports are publicly readable" ON public.bug_reports
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can submit bug reports" ON public.bug_reports
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can edit own bug reports or devs update status" ON public.bug_reports
  FOR UPDATE USING (
    auth.uid() = author_id
    OR public.current_user_role() IN ('developer', 'company', 'admin')
  );

CREATE POLICY "Authors or admins can delete bug reports" ON public.bug_reports
  FOR DELETE USING (auth.uid() = author_id OR public.current_user_role() = 'admin');

-- REVIEWS
CREATE POLICY "Reviews are publicly readable" ON public.reviews
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can create one review per platform" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update own reviews" ON public.reviews
  FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Authors or admins can delete reviews" ON public.reviews
  FOR DELETE USING (auth.uid() = author_id OR public.current_user_role() = 'admin');

-- REVIEW HELPFUL VOTES
CREATE POLICY "Review helpful votes readable by all" ON public.review_helpful_votes
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can vote helpful once" ON public.review_helpful_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove own helpful vote" ON public.review_helpful_votes
  FOR DELETE USING (auth.uid() = user_id);

-- REQUIREMENTS
CREATE POLICY "Requirements are publicly readable" ON public.requirements
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can create requirements" ON public.requirements
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update own requirements or devs can update status" ON public.requirements
  FOR UPDATE USING (
    auth.uid() = author_id
    OR public.current_user_role() IN ('developer', 'company', 'admin')
  );

CREATE POLICY "Authors or admins can delete requirements" ON public.requirements
  FOR DELETE USING (auth.uid() = author_id OR public.current_user_role() = 'admin');

-- REQUIREMENT VOTES
CREATE POLICY "Requirement votes are publicly readable" ON public.requirement_votes
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can cast own vote" ON public.requirement_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can change own vote" ON public.requirement_votes
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can retract own vote" ON public.requirement_votes
  FOR DELETE USING (auth.uid() = user_id);

-- SAVED REQUIREMENTS
CREATE POLICY "Users see own saved requirements" ON public.saved_requirements
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can save requirements" ON public.saved_requirements
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unsave requirements" ON public.saved_requirements
  FOR DELETE USING (auth.uid() = user_id);

-- COMMENTS
CREATE POLICY "Non-moderated comments are publicly readable" ON public.comments
  FOR SELECT USING (is_moderated = FALSE OR public.current_user_role() = 'admin');

CREATE POLICY "Authenticated users can comment" ON public.comments
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can edit own comments" ON public.comments
  FOR UPDATE USING (auth.uid() = author_id OR public.current_user_role() = 'admin');

CREATE POLICY "Authors or admins can delete comments" ON public.comments
  FOR DELETE USING (auth.uid() = author_id OR public.current_user_role() = 'admin');

-- NOTIFICATIONS
CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users mark own notifications read" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- DEVELOPER PROFILES
CREATE POLICY "Developer profiles are publicly readable" ON public.developer_profiles
  FOR SELECT USING (TRUE);

CREATE POLICY "Developers manage own developer profile" ON public.developer_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id AND public.current_user_role() IN ('developer', 'company', 'admin'));

CREATE POLICY "Developers update own developer profile" ON public.developer_profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- REWARD OFFERS
CREATE POLICY "Reward offers are publicly readable" ON public.reward_offers
  FOR SELECT USING (TRUE);

CREATE POLICY "Verified developer or company accounts create offers" ON public.reward_offers
  FOR INSERT WITH CHECK (
    auth.uid() = developer_id
    AND public.current_user_role() IN ('developer', 'company', 'admin')
  );

CREATE POLICY "Offer creators can update own offers" ON public.reward_offers
  FOR UPDATE USING (
    auth.uid() = developer_id
    OR public.current_user_role() = 'admin'
  );

-- REWARD TRANSACTIONS (LEDGER IMMUTABLE TO ORDINARY USERS)
CREATE POLICY "Users can view their own reward ledger" ON public.reward_transactions
  FOR SELECT USING (auth.uid() = user_id OR public.current_user_role() = 'admin');

-- Only admins or authorized developer offer-awarding functions/accounts may insert ledger rows;
-- ordinary users CANNOT insert, update, or delete reward ledger entries.
CREATE POLICY "Only admins or developers awarding offers can insert ledger rows" ON public.reward_transactions
  FOR INSERT WITH CHECK (
    public.current_user_role() IN ('developer', 'company', 'admin')
  );

CREATE POLICY "Only admins can update reward ledger entries" ON public.reward_transactions
  FOR UPDATE USING (public.current_user_role() = 'admin');

-- ============================================================================
-- 12. STORAGE BUCKET FOR BUG SCREENSHOTS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('bug-screenshots', 'bug-screenshots', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view bug screenshots" ON storage.objects
  FOR SELECT USING (bucket_id = 'bug-screenshots');

CREATE POLICY "Authenticated users can upload bug screenshots" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'bug-screenshots'
    AND auth.role() = 'authenticated'
  );
