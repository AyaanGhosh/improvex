-- ============================================================================
-- ImproveX 2.0 — Seed Platforms & Moderation Reports Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.moderation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type TEXT NOT NULL CHECK (target_type IN ('bug', 'requirement', 'review', 'comment')),
  target_id UUID NOT NULL,
  target_title TEXT NOT NULL,
  reason TEXT NOT NULL,
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Resolved', 'Dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.moderation_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can flag content" ON public.moderation_reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Only admins can view and manage moderation reports" ON public.moderation_reports
  FOR ALL USING (public.current_user_role() = 'admin');

-- Seed initial platforms (ImproveX is an independent community feedback platform and is not officially affiliated with listed platforms)
INSERT INTO public.platforms (slug, name, description, category, website_url, logo_url, brand_color, is_trending, activity_score)
VALUES
  ('youtube', 'YouTube', 'Video sharing, live streaming, Shorts, and creator monetization platform.', 'Entertainment', 'https://www.youtube.com', 'https://cdn.simpleicons.org/youtube/FF0000', '#FF0000', TRUE, 98),
  ('instagram', 'Instagram', 'Visual social network for Reels, Stories, messaging, and creator discovery.', 'Social', 'https://www.instagram.com', 'https://cdn.simpleicons.org/instagram/E4405F', '#E4405F', TRUE, 95),
  ('facebook', 'Facebook', 'Social networking, Marketplace, Groups, and community events.', 'Social', 'https://www.facebook.com', 'https://cdn.simpleicons.org/facebook/0866FF', '#0866FF', FALSE, 82),
  ('whatsapp', 'WhatsApp', 'End-to-end encrypted messaging, voice/video calls, and Channels.', 'Communication', 'https://www.whatsapp.com', 'https://cdn.simpleicons.org/whatsapp/25D366', '#25D366', TRUE, 91),
  ('spotify', 'Spotify', 'Audio streaming platform for music, podcasts, audiobooks, and AI playlists.', 'Entertainment', 'https://open.spotify.com', 'https://cdn.simpleicons.org/spotify/1DB954', '#1DB954', TRUE, 93),
  ('netflix', 'Netflix', 'Subscription streaming service for films, series, and interactive games.', 'Entertainment', 'https://www.netflix.com', 'https://cdn.simpleicons.org/netflix/E50914', '#E50914', FALSE, 84),
  ('discord', 'Discord', 'Voice, video, and text communities for developers, creators, and gamers.', 'Communication', 'https://discord.com', 'https://cdn.simpleicons.org/discord/5865F2', '#5865F2', TRUE, 94),
  ('reddit', 'Reddit', 'Community-moderated forums, discussions, and real-time topic feeds.', 'Social', 'https://www.reddit.com', 'https://cdn.simpleicons.org/reddit/FF4500', '#FF4500', FALSE, 87),
  ('github', 'GitHub', 'Code hosting, pull requests, Actions CI/CD, and Copilot developer ecosystem.', 'Developer Tools', 'https://github.com', 'https://cdn.simpleicons.org/github/FFFFFF', '#8B5CF6', TRUE, 97),
  ('chatgpt', 'ChatGPT', 'Conversational AI assistant for coding, research, voice, and reasoning.', 'AI & Productivity', 'https://chatgpt.com', 'https://cdn.simpleicons.org/openai/10A37F', '#10A37F', TRUE, 99),
  ('google', 'Google', 'Web search, Workspace, Maps, Chrome, and consumer cloud ecosystem.', 'Search & Cloud', 'https://www.google.com', 'https://cdn.simpleicons.org/google/4285F4', '#4285F4', FALSE, 89),
  ('amazon', 'Amazon', 'Global e-commerce marketplace, Prime delivery, and digital storefront.', 'E-Commerce', 'https://www.amazon.com', 'https://cdn.simpleicons.org/amazon/FF9900', '#FF9900', FALSE, 86),
  ('notion', 'Notion', 'Connected workspace for docs, databases, wikis, and project tracking.', 'AI & Productivity', 'https://www.notion.so', 'https://cdn.simpleicons.org/notion/FFFFFF', '#EC4899', TRUE, 92),
  ('x', 'X', 'Real-time public conversation, Spaces, creator subscriptions, and news.', 'Social', 'https://x.com', 'https://cdn.simpleicons.org/x/FFFFFF', '#22D3EE', FALSE, 85),
  ('linkedin', 'LinkedIn', 'Professional networking, job marketplace, and B2B creator publishing.', 'Social', 'https://www.linkedin.com', 'https://cdn.simpleicons.org/linkedin/0A66C2', '#0A66C2', FALSE, 81),
  ('microsoft', 'Microsoft', 'Windows, Microsoft 365, Teams, Edge, and Azure productivity suite.', 'Search & Cloud', 'https://www.microsoft.com', 'https://cdn.simpleicons.org/microsoft/00A4EF', '#00A4EF', FALSE, 83)
ON CONFLICT (slug) DO NOTHING;
