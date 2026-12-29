-- Run once in the Supabase SQL Editor after replacing both placeholders.
-- Do not commit this file with your real secret in it.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
SELECT cron.schedule('daily-reminders', '*/15 * * * *', $$
  SELECT net.http_post(
    url := 'https://YOUR-SITE/api/reminders',
    headers := '{"Authorization": "Bearer YOUR-CRON-SECRET"}'::jsonb
  );
$$);
