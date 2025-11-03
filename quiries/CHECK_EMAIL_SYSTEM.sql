-- Check if email system is set up correctly

-- 1. Check if email_queue table exists and has data
SELECT 'Email Queue Records:' as check_type, COUNT(*) as count 
FROM email_queue;

-- 2. Show recent email queue entries
SELECT 
  id,
  recipient_email,
  recipient_name,
  email_type,
  sent,
  sent_at,
  created_at,
  error
FROM email_queue 
ORDER BY created_at DESC 
LIMIT 5;

-- 3. Check if trigger exists on appointments table
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'appointments'
AND trigger_name LIKE '%email%';

-- 4. Check if doctor_id column exists in appointments
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'appointments'
AND column_name = 'doctor_id';

-- 5. Check recent appointments with doctor info
SELECT 
  a.id,
  a.appointment_type,
  a.appointment_date,
  a.doctor_id,
  d.full_name as doctor_name,
  u.email as user_email
FROM appointments a
LEFT JOIN doctors d ON a.doctor_id = d.id
LEFT JOIN auth.users u ON a.user_id = u.id
ORDER BY a.created_at DESC
LIMIT 3;
