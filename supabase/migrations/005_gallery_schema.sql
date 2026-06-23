-- Create gallery_posts table
CREATE TABLE IF NOT EXISTS public.gallery_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  outfit_id UUID REFERENCES public.outfits(id) ON DELETE CASCADE NOT NULL,
  caption TEXT,
  occasion_tag TEXT,
  style_tag TEXT,
  likes_count INTEGER DEFAULT 0 NOT NULL,
  is_public BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create post_likes table
CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES public.gallery_posts(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, post_id)
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.gallery_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for gallery_posts
DROP POLICY IF EXISTS "Anyone can select public gallery posts" ON public.gallery_posts;
CREATE POLICY "Anyone can select public gallery posts"
  ON public.gallery_posts
  FOR SELECT
  USING (is_public = true OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own gallery posts" ON public.gallery_posts;
CREATE POLICY "Users can manage their own gallery posts"
  ON public.gallery_posts
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for post_likes
DROP POLICY IF EXISTS "Anyone can select post likes" ON public.post_likes;
CREATE POLICY "Anyone can select post likes"
  ON public.post_likes
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can manage their own post likes" ON public.post_likes;
CREATE POLICY "Users can manage their own post likes"
  ON public.post_likes
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Update RLS Policies for public.profiles to allow public viewing of user summaries
DROP POLICY IF EXISTS "Users can select their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Anyone can select profiles" ON public.profiles;
CREATE POLICY "Anyone can select profiles"
  ON public.profiles
  FOR SELECT
  USING (true);

-- Update RLS Policies for public.outfits to allow viewing outfits referenced in public gallery posts
DROP POLICY IF EXISTS "Anyone can view outfits referenced in public gallery posts" ON public.outfits;
CREATE POLICY "Anyone can view outfits referenced in public gallery posts"
  ON public.outfits
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.gallery_posts gp
      WHERE gp.outfit_id = public.outfits.id AND gp.is_public = true
    )
    OR auth.uid() = user_id
  );

-- Database function for incrementing likes
CREATE OR REPLACE FUNCTION public.increment_likes(target_post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.gallery_posts
  SET likes_count = likes_count + 1
  WHERE id = target_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Database function for decrementing likes
CREATE OR REPLACE FUNCTION public.decrement_likes(target_post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.gallery_posts
  SET likes_count = GREATEST(0, likes_count - 1)
  WHERE id = target_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
