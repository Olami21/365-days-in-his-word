-- Only the trusted server route may create verified assessment attempts.
REVOKE INSERT ON TABLE public.assessment_attempts FROM authenticated;
REVOKE INSERT ON TABLE public.assessment_attempts FROM anon;

-- Clients may update reading progress, but cannot set assessment completion.
-- The server route alone writes assessment_completed_at after a verified pass.
REVOKE INSERT, UPDATE ON TABLE public.reading_progress FROM authenticated;
REVOKE INSERT (assessment_completed_at) ON TABLE public.reading_progress FROM authenticated;
REVOKE UPDATE (assessment_completed_at) ON TABLE public.reading_progress FROM authenticated;

GRANT INSERT (user_id, day_id, completed_passage_ids, reading_completed_at, updated_at)
  ON TABLE public.reading_progress TO authenticated;
GRANT UPDATE (user_id, day_id, completed_passage_ids, reading_completed_at, updated_at)
  ON TABLE public.reading_progress TO authenticated;
