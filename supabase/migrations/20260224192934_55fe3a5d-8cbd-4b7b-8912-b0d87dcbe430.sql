
-- Add device_id column to submissions
ALTER TABLE public.submissions ADD COLUMN device_id text;

-- Create RPC function to count recent submissions by device
CREATE OR REPLACE FUNCTION public.count_recent_submissions(p_device_id text)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer
  FROM public.submissions
  WHERE device_id = p_device_id
    AND created_at > now() - interval '24 hours';
$$;
