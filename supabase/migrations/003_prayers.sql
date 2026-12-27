-- Private prayer journal. Each user can only see and change their own rows.
CREATE TABLE IF NOT EXISTS public.prayers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  category text NOT NULL CHECK (char_length(category) <= 50),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 10000),
  answered boolean NOT NULL DEFAULT false,
  reflection text CHECK (char_length(reflection) <= 10000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS prayers_user_created_idx
  ON public.prayers (user_id, created_at DESC);

ALTER TABLE public.prayers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage their own prayers" ON public.prayers;
CREATE POLICY "Users manage their own prayers" ON public.prayers
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

REVOKE ALL ON TABLE public.prayers FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.prayers TO authenticated;
