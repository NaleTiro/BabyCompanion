-- Create doctors table for appointment booking system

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

-- Add doctor_id to appointments table
ALTER TABLE public.appointments 
ADD COLUMN IF NOT EXISTS doctor_id UUID REFERENCES public.doctors(id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_doctors_hospital ON public.doctors(hospital_name);
CREATE INDEX IF NOT EXISTS idx_doctors_specialization ON public.doctors(specialization);
CREATE INDEX IF NOT EXISTS idx_doctors_available ON public.doctors(is_available);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON public.appointments(doctor_id);

-- Enable RLS
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;

-- RLS Policies for doctors table
CREATE POLICY "Doctors are viewable by everyone"
  ON public.doctors
  FOR SELECT
  USING (true);

CREATE POLICY "Only admins can insert doctors"
  ON public.doctors
  FOR INSERT
  WITH CHECK (false); -- Only allow via admin panel

CREATE POLICY "Only admins can update doctors"
  ON public.doctors
  FOR UPDATE
  USING (false);

-- Insert sample doctors based on the hospitals from the search image
INSERT INTO public.doctors (full_name, specialization, hospital_name, hospital_address, phone_number, email, consultation_fee, profile_image_url, rating, years_of_experience, qualifications) VALUES
-- Bryantson Baby and Family Clinic
('Dr. Sarah Mitchell', 'Pediatrician', 'Bryantson Baby and Family Clinic', '2988 William Nicol Drive, Bryanston', '082 538 2446', 'sarah.mitchell@bryantson.co.za', 850.00, 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400', 4.8, 12, 'MBChB, FCPaed (SA)'),
('Dr. Michael Chen', 'Pediatric Cardiologist', 'Bryantson Baby and Family Clinic', '2988 William Nicol Drive, Bryanston', '082 538 2446', 'michael.chen@bryantson.co.za', 1200.00, 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400', 4.9, 15, 'MBChB, FCPaed (SA), Cert Cardiology'),

-- Praxis Kids Paediatrics
('Dr. Thandiwe Nkosi', 'General Pediatrician', 'Praxis Kids Paediatrics', 'Parktown, Johannesburg', '011 673 1854', 'thandiwe.nkosi@praxiskids.co.za', 750.00, 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400', 4.7, 10, 'MBChB, DCH, FCPaed (SA)'),
('Dr. James Robertson', 'Neonatologist', 'Praxis Kids Paediatrics', 'Parktown, Johannesburg', '011 673 1854', 'james.robertson@praxiskids.co.za', 1500.00, 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400', 4.9, 18, 'MBChB, FCPaed (SA), Cert Neonatology'),

-- Dr. Nicolette Heystek Britta McLaren
('Dr. Nicolette Heystek', 'Pediatrician', 'Dr. Nicolette Heystek Practice', 'Sandton', '010 592 9191', 'info@drheystek.co.za', 900.00, 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400', 4.8, 14, 'MBChB, MMed Paediatrics'),

-- Nelson Mandela Childrens Hospital
('Dr. Sipho Mthembu', 'Pediatric Surgeon', 'Nelson Mandela Childrens Hospital', 'Parktown, Johannesburg', '011 470 5000', 'sipho.mthembu@nmch.org.za', 2000.00, 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400', 4.9, 20, 'MBChB, FCS (SA) Paed Surgery'),
('Dr. Lerato Mokoena', 'Pediatric Neurologist', 'Nelson Mandela Childrens Hospital', 'Parktown, Johannesburg', '011 470 5000', 'lerato.mokoena@nmch.org.za', 1800.00, 'https://images.unsplash.com/photo-1638202993928-7267aad84c31?w=400', 4.8, 16, 'MBChB, FCPaed (SA), MMed Neurology'),
('Dr. Amanda Visser', 'General Pediatrician', 'Nelson Mandela Childrens Hospital', 'Parktown, Johannesburg', '011 470 5000', 'amanda.visser@nmch.org.za', 950.00, 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=400', 4.7, 11, 'MBChB, DCH, FCPaed (SA)'),

-- Additional Doctors at Various Hospitals
('Dr. Kagiso Motsepe', 'Pediatric Allergist', 'Sandton Mediclinic', 'Sandton', '011 709 2000', 'kagiso.motsepe@mediclinic.co.za', 1100.00, 'https://images.unsplash.com/photo-1612349316228-5942a9b489c2?w=400', 4.7, 13, 'MBChB, FCPaed (SA), Cert Allergy'),
('Dr. Emily Jacobs', 'Developmental Pediatrician', 'Morningside Mediclinic', 'Morningside', '011 282 5000', 'emily.jacobs@mediclinic.co.za', 1300.00, 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400', 4.8, 15, 'MBChB, FCPaed (SA), MMed Dev Paeds'),
('Dr. Thabo Radebe', 'Pediatric Gastroenterologist', 'Chris Hani Baragwanath Hospital', 'Soweto', '011 933 0000', 'thabo.radebe@chbh.org.za', 800.00, 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400', 4.6, 9, 'MBChB, FCPaed (SA), Cert Gastro'),
('Dr. Linda van der Berg', 'General Pediatrician', 'Netcare Milpark Hospital', 'Parktown West', '011 480 5600', 'linda.vandeberg@netcare.co.za', 850.00, 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?w=400', 4.7, 10, 'MBChB, DCH, FCPaed (SA)');

-- Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE public.doctors;

-- Create a function to get doctor's full details
CREATE OR REPLACE FUNCTION get_doctor_info(doctor_uuid UUID)
RETURNS TABLE (
  doctor_name TEXT,
  hospital TEXT,
  specialization TEXT,
  fee DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.full_name,
    d.hospital_name,
    d.specialization,
    d.consultation_fee
  FROM public.doctors d
  WHERE d.id = doctor_uuid;
END;
$$ LANGUAGE plpgsql;
