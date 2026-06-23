-- ============================================================================
-- FitCheck — Complete Database Schema
-- Migration: 001_initial_schema.sql
-- Description: All tables, RLS policies, triggers, functions, and storage buckets
-- ============================================================================

-- ============================================================================
-- 1. HELPER FUNCTIONS
-- ============================================================================

-- Check if a user is an administrator (security definer to bypass RLS recursion)
CREATE OR REPLACE FUNCTION public.check_is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND is_admin = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Auto-update the updated_at column on row modification
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Auto-create a blank profile row when a new user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Increment likes_count on gallery_posts when a new like is inserted
CREATE OR REPLACE FUNCTION public.increment_likes(target_post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.gallery_posts
  SET likes_count = likes_count + 1
  WHERE id = target_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Decrement likes_count on gallery_posts when a like is removed
CREATE OR REPLACE FUNCTION public.decrement_likes(target_post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.gallery_posts
  SET likes_count = GREATEST(likes_count - 1, 0)
  WHERE id = target_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 2. TABLES
-- ============================================================================

-- ---------------------------------------------------------------------------
-- profiles — extended user data, linked 1:1 with auth.users
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       TEXT DEFAULT '',
  avatar_url      TEXT DEFAULT '',
  email           TEXT DEFAULT '',
  body_shape      TEXT DEFAULT '',
  skin_tone       TEXT DEFAULT '',
  gender          TEXT DEFAULT '',
  age_range       TEXT DEFAULT '',
  preferred_colors TEXT[] DEFAULT '{}',
  disliked_colors  TEXT[] DEFAULT '{}',
  budget_min      INTEGER DEFAULT 0,
  budget_max      INTEGER DEFAULT 0,
  preferred_brands TEXT[] DEFAULT '{}',
  style_goals     TEXT DEFAULT '',
  is_admin        BOOLEAN DEFAULT false,
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at      TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------------------------------------
-- outfits — AI-generated or user-curated outfit combinations
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.outfits (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name          TEXT NOT NULL DEFAULT '',
  occasion      TEXT DEFAULT '',
  category      TEXT DEFAULT '',
  budget_used   INTEGER DEFAULT 0,
  style_notes   TEXT DEFAULT '',
  items         JSONB DEFAULT '[]'::jsonb,
  is_public     BOOLEAN DEFAULT false,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------------------------------------
-- saved_outfits — bookmarked outfits per user
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saved_outfits (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  outfit_id   UUID REFERENCES public.outfits(id) ON DELETE CASCADE NOT NULL,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (user_id, outfit_id)
);

-- ---------------------------------------------------------------------------
-- wardrobe_items — individual clothing pieces in a user's digital closet
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wardrobe_items (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name            TEXT NOT NULL,
  category        TEXT NOT NULL,       -- 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear'
  color           TEXT DEFAULT '',
  brand           TEXT DEFAULT '',
  size            TEXT DEFAULT '',
  purchase_price  INTEGER DEFAULT 0,
  image_url       TEXT DEFAULT '',
  tags            TEXT[] DEFAULT '{}',
  notes           TEXT DEFAULT '',
  times_worn      INTEGER DEFAULT 0 NOT NULL,
  last_worn       DATE,
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------------------------------------
-- try_on_results — Fal AI virtual try-on generation results
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.try_on_results (
  id                UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id           UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  person_image_url  TEXT NOT NULL,
  garment_image_url TEXT NOT NULL,
  result_image_url  TEXT DEFAULT '',
  status            TEXT NOT NULL DEFAULT 'pending',  -- 'pending' | 'completed' | 'failed'
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------------------------------------
-- gallery_posts — community-shared outfit posts
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_posts (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  outfit_id     UUID REFERENCES public.outfits(id) ON DELETE SET NULL,
  caption       TEXT DEFAULT '',
  occasion_tag  TEXT DEFAULT '',
  style_tag     TEXT DEFAULT '',
  likes_count   INTEGER DEFAULT 0 NOT NULL,
  is_public     BOOLEAN DEFAULT true,
  is_flagged    BOOLEAN DEFAULT false,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------------------------------------
-- post_likes — tracks which users liked which posts
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.post_likes (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  post_id     UUID REFERENCES public.gallery_posts(id) ON DELETE CASCADE NOT NULL,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (user_id, post_id)
);

-- ---------------------------------------------------------------------------
-- contact_messages — public contact form submissions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  subject     TEXT DEFAULT '',
  message     TEXT NOT NULL DEFAULT '',
  is_read     BOOLEAN DEFAULT false,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ---------------------------------------------------------------------------
-- testimonials — user-submitted testimonials (admin-approved)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.testimonials (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content     TEXT NOT NULL DEFAULT '',
  rating      INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  is_approved BOOLEAN DEFAULT false,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 3. INDEXES (performance)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_outfits_user_id ON public.outfits(user_id);
CREATE INDEX IF NOT EXISTS idx_outfits_is_public ON public.outfits(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_saved_outfits_user_id ON public.saved_outfits(user_id);
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_user_id ON public.wardrobe_items(user_id);
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_category ON public.wardrobe_items(user_id, category);
CREATE INDEX IF NOT EXISTS idx_try_on_results_user_id ON public.try_on_results(user_id);
CREATE INDEX IF NOT EXISTS idx_gallery_posts_user_id ON public.gallery_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_gallery_posts_public ON public.gallery_posts(is_public, created_at DESC) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id ON public.post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_id ON public.post_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_contact_messages_read ON public.contact_messages(is_read);
CREATE INDEX IF NOT EXISTS idx_testimonials_approved ON public.testimonials(is_approved) WHERE is_approved = true;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wardrobe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.try_on_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

-- Users can read their own profile
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow the trigger function to insert a profile on signup
CREATE POLICY "profiles_insert_on_signup"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Admins can read all profiles (for admin dashboard)
CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT
  USING (
    public.check_is_admin(auth.uid())
  );

-- ---------------------------------------------------------------------------
-- outfits
-- ---------------------------------------------------------------------------

-- Users can CRUD their own outfits
CREATE POLICY "outfits_select_own"
  ON public.outfits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "outfits_insert_own"
  ON public.outfits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "outfits_update_own"
  ON public.outfits FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "outfits_delete_own"
  ON public.outfits FOR DELETE
  USING (auth.uid() = user_id);

-- Anyone authenticated can view public outfits
CREATE POLICY "outfits_select_public"
  ON public.outfits FOR SELECT
  USING (is_public = true);

-- ---------------------------------------------------------------------------
-- saved_outfits
-- ---------------------------------------------------------------------------

CREATE POLICY "saved_outfits_all_own"
  ON public.saved_outfits FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- wardrobe_items
-- ---------------------------------------------------------------------------

CREATE POLICY "wardrobe_items_all_own"
  ON public.wardrobe_items FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- try_on_results
-- ---------------------------------------------------------------------------

CREATE POLICY "try_on_results_all_own"
  ON public.try_on_results FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- gallery_posts
-- ---------------------------------------------------------------------------

-- Users can CRUD their own posts
CREATE POLICY "gallery_posts_select_own"
  ON public.gallery_posts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "gallery_posts_insert_own"
  ON public.gallery_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "gallery_posts_update_own"
  ON public.gallery_posts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "gallery_posts_delete_own"
  ON public.gallery_posts FOR DELETE
  USING (auth.uid() = user_id);

-- Authenticated users can view all public posts
CREATE POLICY "gallery_posts_select_public"
  ON public.gallery_posts FOR SELECT
  TO authenticated
  USING (is_public = true);

-- ---------------------------------------------------------------------------
-- post_likes
-- ---------------------------------------------------------------------------

-- Users can insert their own likes
CREATE POLICY "post_likes_insert_own"
  ON public.post_likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own likes
CREATE POLICY "post_likes_delete_own"
  ON public.post_likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- All authenticated users can see likes (for counts, checking own like status)
CREATE POLICY "post_likes_select_all"
  ON public.post_likes FOR SELECT
  TO authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- contact_messages
-- ---------------------------------------------------------------------------

-- Anyone (including anonymous) can submit a contact message
CREATE POLICY "contact_messages_insert_public"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only admins can read contact messages
CREATE POLICY "contact_messages_select_admin"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  );

-- Only admins can update contact messages (mark as read)
CREATE POLICY "contact_messages_update_admin"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  )
  WITH CHECK (
    public.check_is_admin(auth.uid())
  );

-- ---------------------------------------------------------------------------
-- testimonials
-- ---------------------------------------------------------------------------

-- Authenticated users can submit a testimonial
CREATE POLICY "testimonials_insert_authenticated"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Only admins can view all testimonials
CREATE POLICY "testimonials_select_admin"
  ON public.testimonials FOR SELECT
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  );

-- Authenticated users can see their own testimonials
CREATE POLICY "testimonials_select_own"
  ON public.testimonials FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Anyone can view approved testimonials (for landing page)
CREATE POLICY "testimonials_select_approved"
  ON public.testimonials FOR SELECT
  USING (is_approved = true);

-- Only admins can update testimonials (approve/reject)
CREATE POLICY "testimonials_update_admin"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  )
  WITH CHECK (
    public.check_is_admin(auth.uid())
  );

-- ============================================================================
-- 5. TRIGGERS
-- ============================================================================

-- Auto-create profile on user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at on profiles
CREATE OR REPLACE TRIGGER on_profiles_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 6. STORAGE BUCKETS
-- ============================================================================

-- wardrobe-images — private, 10MB per file
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wardrobe-images',
  'wardrobe-images',
  false,
  10485760,  -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- tryon-uploads — private, 10MB per file
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tryon-uploads',
  'tryon-uploads',
  false,
  10485760,  -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- avatars — public, 2MB per file
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152,  -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 7. STORAGE RLS POLICIES
-- ============================================================================

-- ---------------------------------------------------------------------------
-- wardrobe-images: users manage their own folder (<user_id>/*)
-- ---------------------------------------------------------------------------
CREATE POLICY "wardrobe_images_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'wardrobe-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "wardrobe_images_select_own"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'wardrobe-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "wardrobe_images_update_own"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'wardrobe-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "wardrobe_images_delete_own"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'wardrobe-images' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- tryon-uploads: users manage their own folder (<user_id>/*)
-- ---------------------------------------------------------------------------
CREATE POLICY "tryon_uploads_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'tryon-uploads' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "tryon_uploads_select_own"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'tryon-uploads' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "tryon_uploads_update_own"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'tryon-uploads' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "tryon_uploads_delete_own"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'tryon-uploads' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- avatars: public read, users manage their own folder
-- ---------------------------------------------------------------------------
CREATE POLICY "avatars_select_public"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "avatars_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "avatars_update_own"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "avatars_delete_own"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );
