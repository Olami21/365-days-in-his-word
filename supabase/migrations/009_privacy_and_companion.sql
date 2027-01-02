CREATE TABLE public.privacy_settings (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
  share_stats boolean NOT NULL DEFAULT true,
  share_prayers boolean NOT NULL DEFAULT true,
  allow_questions boolean NOT NULL DEFAULT true
);
ALTER TABLE public.privacy_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_privacy ON public.privacy_settings FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.privacy_settings FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.privacy_settings TO authenticated;

-- What my partner currently allows.
CREATE FUNCTION public.partner_allows(what text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT COALESCE((
    SELECT CASE what WHEN 'stats' THEN share_stats WHEN 'prayers' THEN share_prayers ELSE allow_questions END
    FROM public.privacy_settings WHERE user_id = public.my_partner_id()), true)
$$;

DROP POLICY partner_reads_shared ON public.prayers;
CREATE POLICY partner_reads_shared ON public.prayers FOR SELECT TO authenticated
  USING (shared AND user_id = public.my_partner_id() AND public.partner_allows('prayers'));

DROP POLICY ask ON public.shared_questions;
CREATE POLICY ask ON public.shared_questions FOR INSERT TO authenticated
  WITH CHECK (partnership_id = public.my_partnership_id() AND author = auth.uid() AND public.partner_allows('questions'));

ALTER FUNCTION public.partner_stats() RENAME TO partner_stats_all;
REVOKE EXECUTE ON FUNCTION public.partner_stats_all() FROM authenticated;
CREATE FUNCTION public.partner_stats() RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE WHEN public.partner_allows('stats') THEN public.partner_stats_all()
    ELSE '{"hidden":true,"passages":0,"attempts":0,"completed_at":[]}'::json END
$$;

CREATE OR REPLACE FUNCTION public.partner_summary()
RETURNS TABLE (name text, days_completed bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT COALESCE(f.display_name, 'Your partner'),
    CASE WHEN public.partner_allows('stats') THEN
      (SELECT count(*) FROM public.reading_progress r
       WHERE r.user_id = f2.other AND r.assessment_completed_at IS NOT NULL)
    END
  FROM (SELECT public.my_partner_id() AS other) f2
  LEFT JOIN public.profiles f ON f.id = f2.other
  WHERE f2.other IS NOT NULL
$$;

-- AI companion: 10 questions per person per day.
CREATE TABLE public.ai_usage (
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  day date NOT NULL DEFAULT current_date,
  used int NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, day)
);
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_usage FROM anon, authenticated;

CREATE FUNCTION public.claim_ai_question() RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  INSERT INTO public.ai_usage (user_id) VALUES (auth.uid())
  ON CONFLICT (user_id, day) DO UPDATE SET used = public.ai_usage.used + 1
  WHERE public.ai_usage.used < 10;
  RETURN FOUND;
END $$;

REVOKE EXECUTE ON FUNCTION public.partner_allows(text), public.partner_stats(), public.claim_ai_question() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.partner_allows(text), public.partner_stats(), public.claim_ai_question() TO authenticated;
