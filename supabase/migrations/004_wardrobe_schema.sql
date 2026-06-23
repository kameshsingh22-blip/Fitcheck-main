-- Create wardrobe_items table
CREATE TABLE IF NOT EXISTS public.wardrobe_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear'
  color TEXT,
  brand TEXT,
  size TEXT,
  purchase_price INTEGER,
  image_url TEXT,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  times_worn INTEGER DEFAULT 0 NOT NULL,
  last_worn DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.wardrobe_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wardrobe_items
CREATE POLICY "Users can manage their own wardrobe items"
  ON public.wardrobe_items
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Insert wardrobe-images bucket into storage.buckets if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wardrobe-images',
  'wardrobe-images',
  false, -- Private bucket
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for wardrobe-images bucket
-- Note: Subfolder path structure will be structured as: <user_id>/<filename>
CREATE POLICY "Users can upload their own wardrobe images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'wardrobe-images' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can select their own wardrobe images"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'wardrobe-images' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own wardrobe images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'wardrobe-images' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );
