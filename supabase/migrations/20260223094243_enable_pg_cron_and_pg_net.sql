/*
  # Enable pg_cron and pg_net for automatic daily raffle

  1. Extensions
    - `pg_cron` - Job scheduler for PostgreSQL
    - `pg_net` - Async HTTP client for calling edge functions

  2. Cron Job
    - Runs every day at 13:00 Turkey time (10:00 UTC)
    - Calls the daily-draw edge function via HTTP
    - Uses service role key for authentication

  3. Notes
    - Turkey is UTC+3, so 13:00 TR = 10:00 UTC
    - The edge function handles all raffle logic
    - If already drawn for the period, it safely returns without duplicating
*/

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

SELECT cron.schedule(
  'gunluk-cekilis-13-00',
  '0 10 * * *',
  $$
  SELECT net.http_post(
    url := current_setting('app.settings.supabase_url') || '/functions/v1/daily-draw',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);
