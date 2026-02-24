
-- Add image_url column to submissions
ALTER TABLE public.submissions ADD COLUMN image_url text;

-- Create replies table
CREATE TABLE public.replies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  device_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on replies
ALTER TABLE public.replies ENABLE ROW LEVEL SECURITY;

-- Anyone can read replies (on approved submissions only via join logic in app)
CREATE POLICY "Replies are publicly readable"
ON public.replies FOR SELECT
USING (true);

-- Anyone can insert replies anonymously
CREATE POLICY "Anyone can reply anonymously"
ON public.replies FOR INSERT
WITH CHECK (true);

-- No updates or deletes
CREATE POLICY "No reply updates"
ON public.replies FOR UPDATE
USING (false);

CREATE POLICY "No reply deletes"
ON public.replies FOR DELETE
USING (false);

-- Create storage bucket for submission images
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('submission-images', 'submission-images', true, 1048576);

-- Storage policies
CREATE POLICY "Anyone can upload submission images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'submission-images');

CREATE POLICY "Submission images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'submission-images');

-- Enable realtime for replies
ALTER PUBLICATION supabase_realtime ADD TABLE public.replies;
