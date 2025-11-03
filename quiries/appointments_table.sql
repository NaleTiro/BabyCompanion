CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  appointment_type TEXT NOT NULL,
  appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT,
  doctor_name TEXT,
  notes TEXT,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled')),
  reminder_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own appointments"
  ON appointments
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own appointments"
  ON appointments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own appointments"
  ON appointments
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own appointments"
  ON appointments
  FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_appointments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_appointments_timestamp
  BEFORE UPDATE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION update_appointments_updated_at();

-- ====================================================
-- NOTIFICATION TRIGGER FOR APPOINTMENTS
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

-- Trigger to create notification when appointment is created
DROP TRIGGER IF EXISTS trigger_appointment_notification ON appointments;

CREATE TRIGGER trigger_appointment_notification
AFTER INSERT ON appointments
FOR EACH ROW
EXECUTE FUNCTION create_appointment_notification();

CREATE INDEX idx_appointments_user_id ON appointments(user_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);
