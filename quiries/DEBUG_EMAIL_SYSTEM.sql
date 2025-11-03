-- Debug email system - run this to see what's happening

-- 1. Check if there are any emails in the queue
SELECT 
  'QUEUED EMAILS' as status,
  id,
  recipient_email,
  recipient_name,
  email_type,
  sent,
  error,
  created_at
FROM email_queue
ORDER BY created_at DESC
LIMIT 10;

-- 2. Check if the trigger exists
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table
FROM information_schema.triggers 
WHERE event_object_table = 'appointments';

-- 3. Check recent appointments
SELECT 
  id,
  appointment_type,
  appointment_date,
  doctor_id,
  user_id,
  created_at
FROM appointments
ORDER BY created_at DESC
LIMIT 3;

-- 4. Check if cron job exists
SELECT 
  jobid,
  schedule,
  command,
  nodename,
  nodeport,
  database,
  username,
  active,
  jobname
FROM cron.job 
WHERE jobname = 'process-email-queue';

-- 5. Check cron job run history
SELECT 
  jobid,
  runid,
  job_pid,
  database,
  username,
  command,
  status,
  return_message,
  start_time,
  end_time
FROM cron.job_run_details
ORDER BY start_time DESC
LIMIT 5;
