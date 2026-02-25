-- Create storage bucket for processed images
INSERT INTO storage.buckets (id, name, public)
VALUES ('processed-images', 'processed-images', false);

-- Users can upload to their own folder
CREATE POLICY "Users can upload own images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'processed-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can read their own images
CREATE POLICY "Users can read own images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'processed-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can delete their own images
CREATE POLICY "Users can delete own images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'processed-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
