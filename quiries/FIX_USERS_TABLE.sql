-- Fix the users table to have proper defaults and handle the role column

-- Option 1: Add default value to role column (recommended)
ALTER TABLE public.users 
ALTER COLUMN role SET DEFAULT 'user';

-- Option 2: Make role nullable if you prefer (alternative)
-- ALTER TABLE public.users 
-- ALTER COLUMN role DROP NOT NULL;

-- Update any existing users without a role
UPDATE public.users 
SET role = 'user' 
WHERE role IS NULL;

-- Also ensure updated_at has a default
ALTER TABLE public.users 
ALTER COLUMN updated_at SET DEFAULT NOW();
