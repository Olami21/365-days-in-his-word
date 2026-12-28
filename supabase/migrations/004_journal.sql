CREATE TABLE IF NOT EXISTS public.journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('soap', 'verse')),
  reference text NOT NULL CHECK (char_length(reference) <= 100),
  scripture text NOT NULL CHECK (char_length(scripture) <= 5000),
  observation text NOT NULL DEFAULT '' CHECK (char_length(observation) <= 5000),
  application text NOT NULL DEFAULT '' CHECK (char_length(application) <= 5000),
  prayer text NOT NULL DEFAULT '' CHECK (char_length(prayer) <= 5000),
  memorised boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their own journal" ON public.journal_entries;
CREATE POLICY "Users manage their own journal" ON public.journal_entries
  FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON TABLE public.journal_entries FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.journal_entries TO authenticated;
