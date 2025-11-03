-- ====================================================
-- CREATE STATS/TRACKING TABLES FOR BABY COMPANION APP
-- Run this in Supabase SQL Editor
-- ====================================================

-- Pumping Sessions Table
CREATE TABLE IF NOT EXISTS pumping_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  session_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  duration_minutes INTEGER NOT NULL,
  amount_ml INTEGER,
  breast_side TEXT CHECK (breast_side IN ('left', 'right', 'both')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Diaper Changes Table
CREATE TABLE IF NOT EXISTS diaper_changes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  change_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  diaper_type TEXT NOT NULL CHECK (diaper_type IN ('wet', 'dirty', 'both', 'dry')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Nursing Sessions Table
CREATE TABLE IF NOT EXISTS nursing_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  session_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  duration_minutes INTEGER NOT NULL,
  breast_side TEXT CHECK (breast_side IN ('left', 'right', 'both')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Growth Tracking Table
CREATE TABLE IF NOT EXISTS growth_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  measurement_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  weight_kg DECIMAL(5,2),
  height_cm DECIMAL(5,2),
  head_circumference_cm DECIMAL(5,2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bottle Feeding Table (separate from nursing)
CREATE TABLE IF NOT EXISTS bottle_feeding (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  feeding_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  amount_ml INTEGER NOT NULL,
  formula_type TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Health Records Table
CREATE TABLE IF NOT EXISTS health_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  record_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  record_type TEXT NOT NULL CHECK (record_type IN ('temperature', 'medication', 'symptom', 'vaccination', 'doctor_visit')),
  temperature_celsius DECIMAL(4,2),
  medication_name TEXT,
  medication_dosage TEXT,
  symptom_description TEXT,
  vaccination_name TEXT,
  doctor_notes TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update babies table to track selected baby
ALTER TABLE babies ADD COLUMN IF NOT EXISTS is_selected BOOLEAN DEFAULT FALSE;

-- ====================================================
-- INDEXES for better performance
-- ====================================================

CREATE INDEX IF NOT EXISTS idx_pumping_baby_date ON pumping_sessions(baby_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_pumping_user ON pumping_sessions(user_id);

CREATE INDEX IF NOT EXISTS idx_diapers_baby_date ON diaper_changes(baby_id, change_date DESC);
CREATE INDEX IF NOT EXISTS idx_diapers_user ON diaper_changes(user_id);

CREATE INDEX IF NOT EXISTS idx_nursing_baby_date ON nursing_sessions(baby_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_nursing_user ON nursing_sessions(user_id);

CREATE INDEX IF NOT EXISTS idx_growth_baby_date ON growth_tracking(baby_id, measurement_date DESC);
CREATE INDEX IF NOT EXISTS idx_growth_user ON growth_tracking(user_id);

CREATE INDEX IF NOT EXISTS idx_bottle_baby_date ON bottle_feeding(baby_id, feeding_date DESC);
CREATE INDEX IF NOT EXISTS idx_bottle_user ON bottle_feeding(user_id);

CREATE INDEX IF NOT EXISTS idx_health_baby_date ON health_records(baby_id, record_date DESC);
CREATE INDEX IF NOT EXISTS idx_health_user ON health_records(user_id);
CREATE INDEX IF NOT EXISTS idx_health_type ON health_records(record_type);

CREATE INDEX IF NOT EXISTS idx_babies_selected ON babies(user_id, is_selected);

-- ====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================

-- Enable RLS for all tables
ALTER TABLE pumping_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE diaper_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE nursing_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE growth_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE bottle_feeding ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_records ENABLE ROW LEVEL SECURITY;

-- Pumping Sessions Policies
CREATE POLICY "Users can view own pumping sessions" ON pumping_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own pumping sessions" ON pumping_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own pumping sessions" ON pumping_sessions FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own pumping sessions" ON pumping_sessions FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Diaper Changes Policies
CREATE POLICY "Users can view own diaper changes" ON diaper_changes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own diaper changes" ON diaper_changes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own diaper changes" ON diaper_changes FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own diaper changes" ON diaper_changes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Nursing Sessions Policies
CREATE POLICY "Users can view own nursing sessions" ON nursing_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own nursing sessions" ON nursing_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own nursing sessions" ON nursing_sessions FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own nursing sessions" ON nursing_sessions FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Growth Tracking Policies
CREATE POLICY "Users can view own growth records" ON growth_tracking FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own growth records" ON growth_tracking FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own growth records" ON growth_tracking FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own growth records" ON growth_tracking FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Bottle Feeding Policies
CREATE POLICY "Users can view own bottle feeding" ON bottle_feeding FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own bottle feeding" ON bottle_feeding FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own bottle feeding" ON bottle_feeding FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own bottle feeding" ON bottle_feeding FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Health Records Policies
CREATE POLICY "Users can view own health records" ON health_records FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own health records" ON health_records FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own health records" ON health_records FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own health records" ON health_records FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ====================================================
-- FUNCTION to ensure only one baby is selected at a time
-- ====================================================

CREATE OR REPLACE FUNCTION ensure_single_selected_baby()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_selected = TRUE THEN
    -- Deselect all other babies for this user
    UPDATE babies
    SET is_selected = FALSE
    WHERE user_id = NEW.user_id AND id != NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS trigger_ensure_single_selected_baby ON babies;

-- Create trigger
CREATE TRIGGER trigger_ensure_single_selected_baby
BEFORE INSERT OR UPDATE ON babies
FOR EACH ROW
EXECUTE FUNCTION ensure_single_selected_baby();

-- ====================================================
-- ENABLE REAL-TIME for stats tables
-- ====================================================

ALTER PUBLICATION supabase_realtime ADD TABLE pumping_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE diaper_changes;
ALTER PUBLICATION supabase_realtime ADD TABLE nursing_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE growth_tracking;
ALTER PUBLICATION supabase_realtime ADD TABLE bottle_feeding;
ALTER PUBLICATION supabase_realtime ADD TABLE health_records;

-- ====================================================
-- DONE! Stats tracking system ready
-- ====================================================
