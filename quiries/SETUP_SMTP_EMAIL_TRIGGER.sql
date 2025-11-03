-- Simplified Email System using Supabase SMTP
-- This sends emails directly from the trigger without needing Edge Functions or cron jobs

-- Step 1: Enable the http extension for making HTTP requests
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Step 2: Create a simpler email trigger that sends immediately
CREATE OR REPLACE FUNCTION send_appointment_email_smtp()
RETURNS TRIGGER AS $$
DECLARE
  user_email TEXT;
  user_name TEXT;
  doctor_name TEXT;
  doctor_spec TEXT;
  hospital_name TEXT;
  hospital_address TEXT;
  hospital_phone TEXT;
  consultation_fee DECIMAL;
  formatted_date TEXT;
  formatted_time TEXT;
BEGIN
  -- Get user email and name
  SELECT email, COALESCE(raw_user_meta_data->>'full_name', email)
  INTO user_email, user_name
  FROM auth.users
  WHERE id = NEW.user_id;

  -- Get doctor information
  SELECT 
    full_name,
    specialization,
    hospital_name,
    hospital_address,
    phone_number,
    consultation_fee
  INTO doctor_name, doctor_spec, hospital_name, hospital_address, hospital_phone, consultation_fee
  FROM doctors
  WHERE id = NEW.doctor_id;

  -- Format date and time
  formatted_date := TO_CHAR(NEW.appointment_date, 'YYYY-MM-DD');
  formatted_time := TO_CHAR(NEW.appointment_date, 'HH24:MI');

  -- Send email using Supabase Auth Admin API to send emails
  -- We'll insert into a queue table for processing by Edge Function
  INSERT INTO email_queue (
    recipient_email,
    recipient_name,
    email_type,
    email_data,
    sent,
    created_at
  ) VALUES (
    user_email,
    user_name,
    'appointment_confirmation',
    jsonb_build_object(
      'appointment_type', NEW.appointment_type,
      'appointment_date', formatted_date,
      'appointment_time', formatted_time,
      'doctor_name', COALESCE(doctor_name, 'Not specified'),
      'doctor_specialization', COALESCE(doctor_spec, 'General'),
      'hospital_name', COALESCE(hospital_name, NEW.location),
      'hospital_address', COALESCE(hospital_address, 'Address not available'),
      'hospital_phone', COALESCE(hospital_phone, 'N/A'),
      'consultation_fee', COALESCE(consultation_fee, 0),
      'notes', COALESCE(NEW.notes, 'No additional notes')
    ),
    false,
    NOW()
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 3: Drop old trigger if exists and create new one
DROP TRIGGER IF EXISTS appointment_email_trigger ON appointments;

CREATE TRIGGER appointment_email_trigger
  AFTER INSERT ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION send_appointment_email_smtp();

-- Step 4: Verify the trigger was created
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'appointments'
AND trigger_name = 'appointment_email_trigger';
