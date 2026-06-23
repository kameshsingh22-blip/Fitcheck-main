-- Create try_on_results table
CREATE TABLE IF NOT EXISTS public.try_on_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  person_image_url TEXT NOT NULL,
  garment_image_url TEXT NOT NULL,
  result_image_url TEXT NOT NULL,
  status TEXT NOT NULL, -- 'pending' | 'completed' | 'failed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on try_on_results
ALTER TABLE public.try_on_results ENABLE ROW LEVEL SECURITY;

-- RLS policies for try_on_results
CREATE POLICY "Users can manage their own try-on results"
  ON public.try_on_results
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Insert try-on-uploads bucket into storage.buckets if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'try-on-uploads',
  'try-on-uploads',
  false, -- Private bucket (requires signed URLs to view)
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for try-on-uploads bucket
-- Note: Subfolder path structure will be structured as: <user_id>/<filename>
CREATE POLICY "Users can upload their own try-on assets"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'try-on-uploads' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can select their own try-on assets"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'try-on-uploads' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own try-on assets"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'try-on-uploads' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );
