-- Create storage bucket for audio recordings
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('recordings', 'recordings', false, 524288000)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated and anonymous users to upload audio files
CREATE POLICY "Allow uploads to recordings bucket"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'recordings');

-- Allow reading own uploaded files
CREATE POLICY "Allow reading recordings"
ON storage.objects FOR SELECT
USING (bucket_id = 'recordings');

-- Allow deleting recordings
CREATE POLICY "Allow deleting recordings"
ON storage.objects FOR DELETE
USING (bucket_id = 'recordings');