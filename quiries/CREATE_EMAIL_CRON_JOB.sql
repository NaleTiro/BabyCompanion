-- Create cron job to send emails every minute
-- This will call the dynamic-task Edge Function to process the email queue

-- First, enable required extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Drop existing job if it exists
SELECT cron.unschedule('process-email-queue');

-- Create the cron job using http extension
SELECT cron.schedule(
  'process-email-queue',
  '* * * * *',
  $$
    SELECT extensions.http_post(
      'https://uwysjzlowydatulhqjzg.supabase.co/functions/v1/dynamic-task',
      '{}',
      'application/json'
    );
  $$
);

-- Verify the cron job was created
SELECT jobid, schedule, command, nodename, active, jobname 
FROM cron.job 
WHERE jobname = 'process-email-queue';
