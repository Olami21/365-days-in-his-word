-- One partner each. A partner sees your name, completed-day count and shared
-- questions only. Journals and prayers stay private.
CREATE TABLE public.partnerships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inviter uuid NOT NULL UNIQUE REFERENCES auth.users (id) ON DELETE CASCADE,
  invitee uuid UNIQUE REFERENCES auth.users (id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::text, '-', ''),
  CHECK (inviter <> invitee)
);
ALTER TABLE public.partnerships ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.partnerships FROM anon, authenticated;

CREATE FUNCTION public.my_partnership_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT id FROM public.partnerships
  WHERE auth.uid() IN (inviter, invitee) AND invitee IS NOT NULL
$$;

CREATE FUNCTION public.create_invite() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE result text;
BEGIN
  IF auth.uid() IS NULL OR public.my_partnership_id() IS NOT NULL THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  INSERT INTO public.partnerships (inviter) VALUES (auth.uid())
  ON CONFLICT (inviter) DO UPDATE SET inviter = EXCLUDED.inviter
  RETURNING code INTO result;
  RETURN result;
END $$;

CREATE FUNCTION public.join_partner(invite text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(365);
  IF auth.uid() IS NULL OR public.my_partnership_id() IS NOT NULL THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  UPDATE public.partnerships SET invitee = auth.uid()
  WHERE code = invite AND invitee IS NULL AND inviter <> auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'invalid code'; END IF;
  DELETE FROM public.partnerships WHERE inviter = auth.uid();
END $$;

CREATE FUNCTION public.leave_partner() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  DELETE FROM public.partnerships WHERE auth.uid() IN (inviter, invitee)
$$;

CREATE FUNCTION public.partner_summary()
RETURNS TABLE (name text, days_completed bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT COALESCE(f.display_name, 'Your partner'),
    (SELECT count(*) FROM public.reading_progress r
     WHERE r.user_id = x.other AND r.assessment_completed_at IS NOT NULL)
  FROM (
    SELECT CASE WHEN inviter = auth.uid() THEN invitee ELSE inviter END AS other
    FROM public.partnerships WHERE id = public.my_partnership_id()
  ) x
  LEFT JOIN public.profiles f ON f.id = x.other
$$;

CREATE TABLE public.shared_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid NOT NULL DEFAULT public.my_partnership_id()
    REFERENCES public.partnerships (id) ON DELETE CASCADE,
  author uuid NOT NULL DEFAULT auth.uid(),
  question text NOT NULL CHECK (char_length(question) BETWEEN 1 AND 2000),
  answer text CHECK (char_length(answer) <= 5000),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.shared_questions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shared_questions FROM anon, authenticated;
GRANT SELECT, INSERT (question), UPDATE (answer) ON public.shared_questions TO authenticated;
CREATE POLICY read_shared ON public.shared_questions FOR SELECT TO authenticated
  USING (partnership_id = public.my_partnership_id());
CREATE POLICY ask ON public.shared_questions FOR INSERT TO authenticated
  WITH CHECK (partnership_id = public.my_partnership_id() AND author = auth.uid());
CREATE POLICY answer_partner ON public.shared_questions FOR UPDATE TO authenticated
  USING (partnership_id = public.my_partnership_id() AND author <> auth.uid());

REVOKE EXECUTE ON FUNCTION public.my_partnership_id(), public.create_invite(),
  public.join_partner(text), public.leave_partner(), public.partner_summary() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_partnership_id(), public.create_invite(),
  public.join_partner(text), public.leave_partner(), public.partner_summary() TO authenticated;
