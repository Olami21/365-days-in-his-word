CREATE TABLE public.reminder_preferences (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  remind_at time NOT NULL DEFAULT '07:00',
  timezone text NOT NULL DEFAULT 'Africa/Lagos',
  last_sent date
);
ALTER TABLE public.reminder_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_reminder ON public.reminder_preferences FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.reminder_preferences FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.reminder_preferences TO authenticated;

-- Marks and returns everyone whose reminder is due, once per local day.
CREATE FUNCTION public.claim_due_reminders() RETURNS SETOF uuid
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.reminder_preferences p
  SET last_sent = (now() AT TIME ZONE p.timezone)::date
  WHERE p.enabled
    AND (now() AT TIME ZONE p.timezone)::time >= p.remind_at
    AND p.last_sent IS DISTINCT FROM (now() AT TIME ZONE p.timezone)::date
    AND EXISTS (SELECT 1 FROM pg_catalog.pg_timezone_names z WHERE z.name = p.timezone)
  RETURNING p.user_id
$$;
REVOKE EXECUTE ON FUNCTION public.claim_due_reminders() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_due_reminders() TO service_role;
