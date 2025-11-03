-- Simplified Email System - Send email immediately when appointment is created
-- No cron job needed!

-- Step 1: Create a function to call the Edge Function directly
CREATE OR REPLACE FUNCTION send_appointment_email_immediately()
RETURNS TRIGGER AS $$
DECLARE
  user_email TEXT;
  user_name TEXT;
  doctor_info RECORD;
  appointment_date_formatted TEXT;
  appointment_time_formatted TEXT;
  email_payload JSONB;
BEGIN
  -- Get user email
  SELECT email INTO user_email FROM auth.users WHERE id = NEW.user_id;
  
  -- Get user name (fallback to email)
  SELECT COALESCE(raw_user_meta_data->>'full_name', email) INTO user_name 
  FROM auth.users WHERE id = NEW.user_id;
  
  -- Get doctor information
  SELECT 
    d.full_name AS doctor_full_name, 
    d.specialization AS doctor_specialization, 
    d.hospital_name AS doctor_hospital_name, 
    d.hospital_address AS doctor_hospital_address, 
    d.phone_number AS doctor_phone_number, 
    d.consultation_fee AS doctor_consultation_fee
  INTO doctor_info
  FROM public.doctors d
  WHERE d.id = NEW.doctor_id;
  
  -- Format date and time
  appointment_date_formatted := TO_CHAR(NEW.appointment_date, 'Day, DD Month YYYY');
  appointment_time_formatted := TO_CHAR(NEW.appointment_date, 'HH24:MI');
  
  -- Build email payload
  email_payload := jsonb_build_object(
    'recipient_email', user_email,
    'recipient_name', user_name,
    'email_data', jsonb_build_object(
      'appointment_type', NEW.appointment_type,
      'appointment_date', appointment_date_formatted,
      'appointment_time', appointment_time_formatted,
      'doctor_name', doctor_info.doctor_full_name,
      'doctor_specialization', doctor_info.doctor_specialization,
      'hospital_name', doctor_info.doctor_hospital_name,
      'hospital_address', doctor_info.doctor_hospital_address,
      'hospital_phone', doctor_info.doctor_phone_number,
      'consultation_fee', doctor_info.doctor_consultation_fee,
      'notes', COALESCE(NEW.notes, 'No additional notes')
    )
  );
  
  -- Call Edge Function to send email (async, fire and forget)
  PERFORM net.http_post(
    url := 'https://uwysjzlowydatulhqjzg.supabase.co/functions/v1/dynamic-task',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := email_payload
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Create trigger to call this function
DROP TRIGGER IF EXISTS send_email_on_appointment_create ON public.appointments;

CREATE TRIGGER send_email_on_appointment_create
  AFTER INSERT ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION send_appointment_email_immediately();

-- Verify trigger was created
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers 
WHERE event_object_table = 'appointments'
AND trigger_name = 'send_email_on_appointment_create';
