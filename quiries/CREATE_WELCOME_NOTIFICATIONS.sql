-- ====================================================
-- CREATE WELCOME NOTIFICATIONS FOR EXISTING USERS
-- Run this AFTER running CREATE_NOTIFICATIONS_TABLES.sql
-- ====================================================

-- This script creates welcome notifications for all existing users
-- who don't already have one

INSERT INTO notifications (user_id, type, title, message, icon)
SELECT 
  id, 
  'welcome', 
  'Welcome to Baby Companion! 👶', 
  'We''re so excited to have you here! Start by adding your baby''s profile and tracking their daily activities.',
  'hand-wave'
FROM auth.users
WHERE id NOT IN (
  SELECT user_id 
  FROM notifications 
  WHERE type = 'welcome'
);

-- ====================================================
-- DONE! Welcome notifications created for all users
-- ====================================================
