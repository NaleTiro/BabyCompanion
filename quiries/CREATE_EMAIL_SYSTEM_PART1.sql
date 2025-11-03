-- PART 1: Create email queue table and trigger function
-- Run this first

-- Create email queue table
CREATE TABLE IF NOT EXISTS public.email_queue (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_email TEXT NOT NULL,
  recipient_name TEXT,
  email_type TEXT NOT NULL,
  email_data JSONB NOT NULL,
  sent BOOLEAN DEFAULT false,
  sent_at TIMESTAMP WITH TIME ZONE,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_email_queue_sent ON public.email_queue(sent, created_at);

-- Enable RLS on email_queue
ALTER TABLE public.email_queue ENABLE ROW LEVEL SECURITY;

-- Only allow system to manage emails
DROP POLICY IF EXISTS "System can manage email queue" ON public.email_queue;

CREATE POLICY "System can manage email queue"
  ON public.email_queue
  FOR ALL
  USING (false);

-- Create trigger function
CREATE OR REPLACE FUNCTION send_appointment_confirmation_email()
RETURNS TRIGGER AS $$
DECLARE
  user_email TEXT;
  user_name TEXT;
  doctor_info RECORD;
  appointment_date_formatted TEXT;
  appointment_time_formatted TEXT;
BEGIN
  IF (TG_OP = 'INSERT') THEN
    
    -- Get user email
    SELECT email INTO user_email FROM auth.users WHERE id = NEW.user_id;
    
    -- Get user name (try from users table, fallback to email)
    SELECT full_name INTO user_name FROM public.users WHERE id = NEW.user_id;
    
    -- Get doctor information (use aliases to avoid ambiguity)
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
    
    -- Insert into email queue
    INSERT INTO public.email_queue (
      recipient_email, recipient_name, email_type, email_data, created_at
    ) VALUES (
      user_email,
      COALESCE(user_name, 'Parent'),
      'appointment_confirmation',
      jsonb_build_object(
        'appointment_title', NEW.title,
        'appointment_type', NEW.appointment_type,
        'appointment_date', appointment_date_formatted,
        'appointment_time', appointment_time_formatted,
        'doctor_name', doctor_info.doctor_full_name,
        'doctor_specialization', doctor_info.doctor_specialization,
        'hospital_name', doctor_info.doctor_hospital_name,
        'hospital_address', doctor_info.doctor_hospital_address,
        'hospital_phone', doctor_info.doctor_phone_number,
        'consultation_fee', doctor_info.doctor_consultation_fee,
        'notes', COALESCE(NEW.notes, 'No additional notes'),
        'appointment_id', NEW.id
      ),
      NOW()
    );
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger
DROP TRIGGER IF EXISTS appointment_confirmation_email_trigger ON public.appointments;

CREATE TRIGGER appointment_confirmation_email_trigger
  AFTER INSERT ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION send_appointment_confirmation_email();
