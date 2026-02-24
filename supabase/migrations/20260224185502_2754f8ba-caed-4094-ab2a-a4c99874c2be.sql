
-- Create submissions table
CREATE TABLE public.submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT false
);

-- Enable RLS
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (anonymous submissions)
CREATE POLICY "Anyone can submit anonymously"
  ON public.submissions
  FOR INSERT
  WITH CHECK (true);

-- Only approved submissions are visible
CREATE POLICY "Only approved submissions are visible"
  ON public.submissions
  FOR SELECT
  USING (is_approved IS TRUE);

-- No updates allowed via client
CREATE POLICY "No updates allowed"
  ON public.submissions
  FOR UPDATE
  USING (false);

-- No deletes allowed via client
CREATE POLICY "No deletes allowed"
  ON public.submissions
  FOR DELETE
  USING (false);
