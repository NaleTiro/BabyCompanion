-- Create doctors table and fix the relationship with appointments
-- Run this in Supabase SQL Editor

-- Step 1: Create doctors table
CREATE TABLE IF NOT EXISTS public.doctors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  hospital_name TEXT NOT NULL,
  hospital_address TEXT,
  phone_number TEXT,
  email TEXT,
  consultation_fee DECIMAL(10,2) DEFAULT 0,
  profile_image_url TEXT,
  availability_days TEXT[] DEFAULT ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  availability_hours TEXT DEFAULT '09:00-17:00',
  rating DECIMAL(3,2) DEFAULT 4.5,
  years_of_experience INTEGER DEFAULT 5,
  qualifications TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 2: Add doctor_id column to appointments table
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'appointments' 
        AND column_name = 'doctor_id'
    ) THEN
        ALTER TABLE public.appointments 
        ADD COLUMN doctor_id UUID;
    END IF;
END $$;

-- Step 3: Add the foreign key constraint
ALTER TABLE public.appointments 
DROP CONSTRAINT IF EXISTS appointments_doctor_id_fkey;

ALTER TABLE public.appointments 
ADD CONSTRAINT appointments_doctor_id_fkey 
FOREIGN KEY (doctor_id) 
REFERENCES public.doctors(id) 
ON DELETE CASCADE;

-- Step 4: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_doctors_hospital ON public.doctors(hospital_name);
CREATE INDEX IF NOT EXISTS idx_doctors_specialization ON public.doctors(specialization);
CREATE INDEX IF NOT EXISTS idx_doctors_available ON public.doctors(is_available);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON public.appointments(doctor_id);

-- Step 5: Enable RLS on doctors table
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;

-- Step 6: Create RLS policies for doctors table
DROP POLICY IF EXISTS "Anyone can view doctors" ON public.doctors;
CREATE POLICY "Anyone can view doctors" 
ON public.doctors FOR SELECT 
USING (true);

-- Also allow public access (non-authenticated users)
DROP POLICY IF EXISTS "Public can view doctors" ON public.doctors;
CREATE POLICY "Public can view doctors" 
ON public.doctors FOR SELECT 
TO anon 
USING (true);

-- Step 7: Insert sample doctors data
INSERT INTO public.doctors (full_name, specialization, hospital_name, hospital_address, phone_number, email, consultation_fee, qualifications, years_of_experience, availability_days, rating)
VALUES 
  ('Dr. Sarah Johnson', 'Pediatrician', 'Childrens Hospital', '123 Health Street, Sandton', '011-234-5678', 'sarah.johnson@childrenshospital.co.za', 850.00, 'MBChB, FCPaed (SA)', 12, ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 4.8),
  ('Dr. Michael Chen', 'Neonatologist', 'Netcare Milpark Hospital', '9 Guild Road, Parktown', '011-480-5600', 'michael.chen@netcare.co.za', 1200.00, 'MBChB, DCH, FCPaed (SA), Cert Neonatology', 15, ARRAY['Monday', 'Wednesday', 'Friday'], 4.9),
  ('Dr. Amina Patel', 'Pediatrician', 'Life Healthcare Fourways', 'Cedar Road West, Fourways', '011-875-3000', 'amina.patel@lifehealthcare.co.za', 900.00, 'MBChB, DCH, FCPaed (SA)', 8, ARRAY['Tuesday', 'Thursday', 'Saturday'], 4.7),
  ('Dr. John Williams', 'General Practitioner', 'Mediclinic Sandton', 'Peter Place, Lyme Park', '011-709-2000', 'john.williams@mediclinic.co.za', 650.00, 'MBChB, Dip Paed', 20, ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 4.6),
  ('Dr. Lerato Mokoena', 'Pediatrician', 'Charlotte Maxeke Hospital', 'Parktown', '011-488-3111', 'lerato.mokoena@gauteng.gov.za', 750.00, 'MBChB, FCPaed (SA)', 10, ARRAY['Monday', 'Wednesday', 'Friday'], 4.8)
ON CONFLICT (id) DO NOTHING;

-- Step 8: Verify the setup
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_name='appointments'
AND kcu.column_name = 'doctor_id';
