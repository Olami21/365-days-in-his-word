CREATE FUNCTION public.my_partner_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE WHEN inviter = auth.uid() THEN invitee ELSE inviter END
  FROM public.partnerships WHERE id = public.my_partnership_id()
$$;

-- Chat
CREATE TABLE public.partner_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid NOT NULL DEFAULT public.my_partnership_id()
    REFERENCES public.partnerships (id) ON DELETE CASCADE,
  sender uuid NOT NULL DEFAULT auth.uid(),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.partner_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.partner_messages FROM anon, authenticated;
GRANT SELECT, INSERT (body), UPDATE (read_at) ON public.partner_messages TO authenticated;
CREATE POLICY read_chat ON public.partner_messages FOR SELECT TO authenticated
  USING (partnership_id = public.my_partnership_id());
CREATE POLICY send_chat ON public.partner_messages FOR INSERT TO authenticated
  WITH CHECK (partnership_id = public.my_partnership_id() AND sender = auth.uid());
CREATE POLICY mark_chat_read ON public.partner_messages FOR UPDATE TO authenticated
  USING (partnership_id = public.my_partnership_id() AND sender <> auth.uid());

-- Prayers: ones written before this stay private; new ones are shared.
ALTER TABLE public.prayers ADD COLUMN shared boolean NOT NULL DEFAULT false;
ALTER TABLE public.prayers ALTER COLUMN shared SET DEFAULT true;
CREATE POLICY partner_reads_shared ON public.prayers FOR SELECT TO authenticated
  USING (shared AND user_id = public.my_partner_id());

-- Partner stats (numbers only)
CREATE FUNCTION public.partner_stats() RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT json_build_object(
    'passages', (SELECT COALESCE(sum(jsonb_array_length(to_jsonb(completed_passage_ids))), 0)
                 FROM public.reading_progress WHERE user_id = public.my_partner_id()),
    'attempts', (SELECT count(*) FROM public.assessment_attempts
                 WHERE user_id = public.my_partner_id()),
    'completed_at', (SELECT COALESCE(json_agg(assessment_completed_at), '[]'::json)
                     FROM public.reading_progress
                     WHERE user_id = public.my_partner_id() AND assessment_completed_at IS NOT NULL))
$$;

REVOKE EXECUTE ON FUNCTION public.my_partner_id(), public.partner_stats() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_partner_id(), public.partner_stats() TO authenticated;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.partner_messages;
  END IF;
END $$;
