-- Portfolio presentation layer (IZZO creation engine).
--
-- Projects already live in portfolio_items / portfolio_item_images and the
-- public portfolio already renders from profiles.slug at /p/[slug]. What was
-- missing is the presentation record: which template a portfolio wears,
-- whether the designed portfolio is live, and where an existing external
-- portfolio URL lives. One settings row per profile keeps project data
-- independent of presentation, so a second portfolio later can reference the
-- same projects without copying assets.

-- OPTION A: an existing portfolio published elsewhere.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS external_portfolio_url TEXT
  CHECK (external_portfolio_url IS NULL OR external_portfolio_url ~* '^https?://');

-- Professional title used across the portfolio templates (e.g. "Architect",
-- "Interior designer"). Falls back to the latest experience entry when unset.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS professional_title TEXT;

-- PORTFOLIO SETTINGS
CREATE TABLE IF NOT EXISTS public.portfolio_settings (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  template TEXT NOT NULL DEFAULT 'studio'
    CHECK (template IN ('editorial', 'studio', 'minimal', 'experimental', 'professional', 'archive')),
  published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  accent_color TEXT
    CHECK (accent_color IS NULL OR accent_color ~* '^#[0-9a-fA-F]{6}$'),
  section_visibility JSONB NOT NULL DEFAULT '{"projects": true, "about": true, "posts": false, "contact": true}'::jsonb,
  typography JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_settings ENABLE ROW LEVEL SECURITY;

-- Only published portfolios are publicly readable; unpublished rows stay owner-only.
CREATE POLICY "Public can read published portfolio settings" ON public.portfolio_settings
  FOR SELECT USING (published = true);

CREATE POLICY "Owners can read their own portfolio settings" ON public.portfolio_settings
  FOR SELECT TO authenticated
  USING (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id));

CREATE POLICY "Owners can insert their own portfolio settings" ON public.portfolio_settings
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id));

CREATE POLICY "Owners can update their own portfolio settings" ON public.portfolio_settings
  FOR UPDATE TO authenticated
  USING (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id))
  WITH CHECK (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id));

CREATE TRIGGER update_portfolio_settings_updated_at
  BEFORE UPDATE ON public.portfolio_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Uploaded files may also be documents (PDFs) alongside images.
ALTER TABLE public.portfolio_item_images
  ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'image'
  CHECK (kind IN ('image', 'document'));

-- PDF support for project uploads, stored in its own bucket.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('portfolio-documents', 'portfolio-documents', true, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Allow public read access to portfolio documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolio-documents');

CREATE POLICY "Allow authenticated owner to insert portfolio documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Allow authenticated owner to delete portfolio documents"
  ON storage.objects FOR DELETE TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- AI suggestion cache: one analysis per (user, action, asset). The same image
-- is never re-analysed; rows are written only by the server-side route.
CREATE TABLE IF NOT EXISTS public.portfolio_ai_cache (
  cache_key TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  result JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS portfolio_ai_cache_user_idx ON public.portfolio_ai_cache(user_id, created_at);

ALTER TABLE public.portfolio_ai_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can read their own AI suggestions" ON public.portfolio_ai_cache
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Allow public read access to portfolio documents"
  ON storage.objects FOR DELETE TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  )the presentation record: which template a portfolio wears,
-- whether the designed portfolio is live, and where an existing external
-- portfolio URL lives. One settings row per profile keeps project data
-- independent of presentation, so a second portfolio later can reference the
-- same projects without copying assets.

-- OPTION A: an existing portfolio published elsewhere.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS external_portfolio_url TEXT
  CHECK (external_portfolio_url IS NULL OR external_portfolio_url ~* '^https?://');

-- Professional title used across the portfolio templates (e.g. "Architect",
-- "Interior designer"). Falls back to the latest experience entry when unset.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS professional_title TEXT;

-- PORTFOLIO SETTINGS
CREATE TABLE IF NOT EXISTS public.portfolio_settings (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  template TEXT NOT NULL DEFAULT 'studio'
    CHECK (template IN ('editorial', 'studio', 'minimal', 'experimental', 'professional', 'archive')),
  published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  accent_color TEXT
    CHECK (accent_color IS NULL OR accent_color ~* '^#[0-9a-fA-F]{6}$'),
  section_visibility JSONB NOT NULL DEFAULT '{"projects": true, "about": true, "posts": false, "contact": true}'::jsonb,
  typography JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_settings ENABLE ROW LEVEL SECURITY;

-- Only published portfolios are publicly readable; unpublished rows stay owner-only.
CREATE POLICY "Public can read published portfolio settings" ON public.portfolio_settings
  FOR SELECT USING (published = true);

CREATE POLICY "Owners can read their own portfolio settings" ON public.portfolio_settings
  FOR SELECT TO authenticated
  USING (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id));

CREATE POLICY "Owners can insert their own portfolio settings" ON public.portfolio_settings
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id));

CREATE POLICY "Owners can update their own portfolio settings" ON public.portfolio_settings
  FOR UPDATE TO authenticated
  USING (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id))
  WITH CHECK (auth.uid() = (SELECT user_id FROM public.profiles WHERE id = profile_id));

CREATE TRIGGER update_portfolio_settings_updated_at
  BEFORE UPDATE ON public.portfolio_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Uploaded files may also be documents (PDFs) alongside images.
ALTER TABLE public.portfolio_item_images
  ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'image'
  CHECK (kind IN ('image', 'document'));

-- PDF support for project uploads, stored in its own bucket.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('portfolio-documents', 'portfolio-documents', true, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Allow public read access to portfolio documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolio-documents');

CREATE POLICY "Allow authenticated owner to insert portfolio documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Allow authenticated owner to delete portfolio documents"
  ON storage.objects FOR DELETE TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- AI suggestion cache: one analysis per (user, action, asset). The same image
-- is never re-analysed; rows are written only by the server-side route.
CREATE TABLE IF NOT EXISTS public.portfolio_ai_cache (
  cache_key TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  result JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS portfolio_ai_cache_user_idx ON public.portfolio_ai_cache(user_id, created_at);

ALTER TABLE public.portfolio_ai_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can read their own AI suggestions" ON public.portfolio_ai_cache
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Allow public read access to portfolio documents"
  ON storage.objects FOR DELETE TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );