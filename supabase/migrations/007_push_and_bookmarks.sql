CREATE TABLE public.push_subscriptions (
  endpoint text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  subscription jsonb NOT NULL
);
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
-- Only the server reads or writes these.
REVOKE ALL ON public.push_subscriptions FROM anon, authenticated;

CREATE TABLE public.user_bookmarks (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
  items text[] NOT NULL DEFAULT '{}'
);
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_bookmarks ON public.user_bookmarks FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.user_bookmarks FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.user_bookmarks TO authenticated;
