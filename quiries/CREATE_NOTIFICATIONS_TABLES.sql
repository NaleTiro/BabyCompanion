-- ====================================================
-- CREATE NOTIFICATIONS TABLES FOR BABY COMPANION APP
-- Run this in Supabase SQL Editor
-- ====================================================

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('welcome', 'appointment', 'reminder', 'community', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  icon TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  action_type TEXT,
  action_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- INDEXES for better performance
-- ====================================================

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- ====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users can only view their own notifications
CREATE POLICY "Users can view own notifications"
ON notifications FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
ON notifications FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- System can insert notifications for users
CREATE POLICY "System can insert notifications"
ON notifications FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications"
ON notifications FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ====================================================
-- FUNCTION to create welcome notification for new users
-- ====================================================

CREATE OR REPLACE FUNCTION create_welcome_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, message, icon)
  VALUES (
    NEW.id,
    'welcome',
    'Welcome to Baby Companion! 👶',
    'We''re so excited to have you here! Start by adding your baby''s profile and tracking their daily activities.',
    'hand-wave'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================
-- TRIGGER to send welcome notification
-- ====================================================

-- Drop trigger if exists
DROP TRIGGER IF EXISTS trigger_create_welcome_notification ON auth.users;

-- Create trigger for new user signups
CREATE TRIGGER trigger_create_welcome_notification
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION create_welcome_notification();

-- ====================================================
-- FUNCTION to create appointment notification
-- ====================================================

CREATE OR REPLACE FUNCTION create_appointment_notification()
RETURNS TRIGGER AS $$
DECLARE
  appointment_date TEXT;
  appointment_time TEXT;
BEGIN
  -- Format date and time
  appointment_date := TO_CHAR(NEW.appointment_date, 'Mon DD, YYYY');
  appointment_time := TO_CHAR(NEW.appointment_time, 'HH12:MI AM');
  
  INSERT INTO notifications (user_id, type, title, message, icon, action_type, action_data)
  VALUES (
    NEW.user_id,
    'appointment',
    'Appointment Scheduled 📅',
    'Your appointment "' || NEW.title || '" is scheduled for ' || appointment_date || ' at ' || appointment_time || '.',
    'calendar-check',
    'view_appointment',
    jsonb_build_object('appointment_id', NEW.id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================
-- TRIGGER for appointment notifications
-- ====================================================

-- Note: This will be activated when appointments table is created
-- For now, we'll add it manually after appointments table exists

-- ====================================================
-- ENABLE REAL-TIME for notifications
-- ====================================================

DO $$ 
BEGIN
  -- Check if publication exists before trying to create it
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

-- Add notifications to real-time publication
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- ====================================================
-- HELPER FUNCTION to get unread count
-- ====================================================

CREATE OR REPLACE FUNCTION get_unread_notifications_count(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  unread_count INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO unread_count
  FROM notifications
  WHERE user_id = p_user_id AND is_read = FALSE;
  
  RETURN unread_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================
-- FUNCTION to mark all notifications as read
-- ====================================================

CREATE OR REPLACE FUNCTION mark_all_notifications_read(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE notifications
  SET is_read = TRUE
  WHERE user_id = p_user_id AND is_read = FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================
-- DONE! Notifications system ready
-- ====================================================

-- Note: To test the welcome notification for existing users, run:
-- INSERT INTO notifications (user_id, type, title, message, icon)
-- SELECT id, 'welcome', 'Welcome to Baby Companion! 👶', 
--        'We''re so excited to have you here! Start by adding your baby''s profile and tracking their daily activities.',
--        'hand-wave'
-- FROM auth.users
-- WHERE id NOT IN (SELECT user_id FROM notifications WHERE type = 'welcome');
