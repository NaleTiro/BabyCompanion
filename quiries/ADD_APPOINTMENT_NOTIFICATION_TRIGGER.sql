-- ====================================================
-- ADD NOTIFICATION TRIGGER TO EXISTING APPOINTMENTS TABLE
-- Run this in Supabase SQL Editor
-- ====================================================

-- Function to create appointment notification
CREATE OR REPLACE FUNCTION create_appointment_notification()
RETURNS TRIGGER AS $$
DECLARE
  formatted_date TEXT;
  formatted_time TEXT;
BEGIN
  -- Format date and time for readability
  formatted_date := TO_CHAR(NEW.appointment_date, 'Mon DD, YYYY');
  formatted_time := TO_CHAR(NEW.appointment_date, 'HH12:MI AM');
  
  -- Create notification
  INSERT INTO notifications (user_id, type, title, message, icon, action_type, action_data)
  VALUES (
    NEW.user_id,
    'appointment',
    'Appointment Scheduled 📅',
    'Your appointment "' || NEW.title || '" is scheduled for ' || formatted_date || ' at ' || formatted_time || '.',
    'calendar-check',
    'view_appointment',
    jsonb_build_object('appointment_id', NEW.id)
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if it exists
DROP TRIGGER IF EXISTS trigger_appointment_notification ON appointments;

-- Create trigger to send notification when appointment is created
CREATE TRIGGER trigger_appointment_notification
AFTER INSERT ON appointments
FOR EACH ROW
EXECUTE FUNCTION create_appointment_notification();

-- ====================================================
-- DONE! Appointment notifications will now be sent automatically
-- ====================================================
