
-- Create songs table
CREATE TABLE public.songs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  cover_url TEXT,
  audio_url TEXT NOT NULL,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.songs ENABLE ROW LEVEL SECURITY;

-- Anyone can listen (read)
CREATE POLICY "Anyone can view songs" ON public.songs FOR SELECT USING (true);

-- Authenticated users can upload
CREATE POLICY "Authenticated users can upload songs" ON public.songs FOR INSERT WITH CHECK (auth.uid() = uploaded_by);

-- Users can delete their own songs
CREATE POLICY "Users can delete their own songs" ON public.songs FOR DELETE USING (auth.uid() = uploaded_by);

-- Create storage bucket for audio files
INSERT INTO storage.buckets (id, name, public) VALUES ('songs', 'songs', true);

-- Storage policies
CREATE POLICY "Anyone can view song files" ON storage.objects FOR SELECT USING (bucket_id = 'songs');
CREATE POLICY "Authenticated users can upload song files" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'songs' AND auth.uid() IS NOT NULL);
CREATE POLICY "Users can delete their own song files" ON storage.objects FOR DELETE USING (bucket_id = 'songs' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create storage bucket for cover images
INSERT INTO storage.buckets (id, name, public) VALUES ('covers', 'covers', true);

CREATE POLICY "Anyone can view cover images" ON storage.objects FOR SELECT USING (bucket_id = 'covers');
CREATE POLICY "Authenticated users can upload covers" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'covers' AND auth.uid() IS NOT NULL);
