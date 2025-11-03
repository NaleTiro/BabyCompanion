-- ====================================================
-- RUN THIS ENTIRE FILE IN SUPABASE SQL EDITOR
-- This will create all the tables needed for your app
-- ====================================================

-- ====================================
-- FEEDING ACTIVITIES TABLE
-- ====================================
CREATE TABLE IF NOT EXISTS feeding_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  feeding_type VARCHAR(50) NOT NULL CHECK (feeding_type IN ('breast', 'bottle', 'solid')),
  amount_ml DECIMAL(10, 2), -- For bottle feeding
  duration_minutes INTEGER, -- For breastfeeding
  notes TEXT,
  fed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for feeding activities
CREATE INDEX IF NOT EXISTS idx_feeding_user_id ON feeding_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_feeding_baby_id ON feeding_activities(baby_id);
CREATE INDEX IF NOT EXISTS idx_feeding_fed_at ON feeding_activities(fed_at DESC);

-- RLS Policies for feeding activities
ALTER TABLE feeding_activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own feeding activities" ON feeding_activities;
CREATE POLICY "Users can view their own feeding activities"
  ON feeding_activities FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own feeding activities" ON feeding_activities;
CREATE POLICY "Users can insert their own feeding activities"
  ON feeding_activities FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own feeding activities" ON feeding_activities;
CREATE POLICY "Users can update their own feeding activities"
  ON feeding_activities FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own feeding activities" ON feeding_activities;
CREATE POLICY "Users can delete their own feeding activities"
  ON feeding_activities FOR DELETE
  USING (auth.uid() = user_id);

-- Enable real-time (if not already enabled)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'feeding_activities'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE feeding_activities;
  END IF;
END $$;


-- ====================================
-- SLEEP ACTIVITIES TABLE
-- ====================================
CREATE TABLE IF NOT EXISTS sleep_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  sleep_type VARCHAR(50) NOT NULL CHECK (sleep_type IN ('nap', 'night', 'other')),
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  duration_minutes INTEGER GENERATED ALWAYS AS (
    CASE 
      WHEN end_time IS NOT NULL 
      THEN EXTRACT(EPOCH FROM (end_time - start_time)) / 60
      ELSE NULL 
    END
  ) STORED,
  quality VARCHAR(50) CHECK (quality IN ('excellent', 'good', 'fair', 'poor')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for sleep activities
CREATE INDEX IF NOT EXISTS idx_sleep_user_id ON sleep_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_sleep_baby_id ON sleep_activities(baby_id);
CREATE INDEX IF NOT EXISTS idx_sleep_start_time ON sleep_activities(start_time DESC);

-- RLS Policies for sleep activities
ALTER TABLE sleep_activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own sleep activities" ON sleep_activities;
CREATE POLICY "Users can view their own sleep activities"
  ON sleep_activities FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own sleep activities" ON sleep_activities;
CREATE POLICY "Users can insert their own sleep activities"
  ON sleep_activities FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own sleep activities" ON sleep_activities;
CREATE POLICY "Users can update their own sleep activities"
  ON sleep_activities FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own sleep activities" ON sleep_activities;
CREATE POLICY "Users can delete their own sleep activities"
  ON sleep_activities FOR DELETE
  USING (auth.uid() = user_id);

-- Enable real-time (if not already enabled)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'sleep_activities'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE sleep_activities;
  END IF;
END $$;


-- ====================================
-- PLAY ACTIVITIES TABLE
-- ====================================
CREATE TABLE IF NOT EXISTS play_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  play_type VARCHAR(50) NOT NULL CHECK (play_type IN ('solo', 'parent', 'outdoor', 'other')),
  duration_minutes INTEGER NOT NULL,
  activity_name VARCHAR(255),
  notes TEXT,
  played_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for play activities
CREATE INDEX IF NOT EXISTS idx_play_user_id ON play_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_play_baby_id ON play_activities(baby_id);
CREATE INDEX IF NOT EXISTS idx_play_played_at ON play_activities(played_at DESC);

-- RLS Policies for play activities
ALTER TABLE play_activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own play activities" ON play_activities;
CREATE POLICY "Users can view their own play activities"
  ON play_activities FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own play activities" ON play_activities;
CREATE POLICY "Users can insert their own play activities"
  ON play_activities FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own play activities" ON play_activities;
CREATE POLICY "Users can update their own play activities"
  ON play_activities FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own play activities" ON play_activities;
CREATE POLICY "Users can delete their own play activities"
  ON play_activities FOR DELETE
  USING (auth.uid() = user_id);

-- Enable real-time (if not already enabled)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'play_activities'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE play_activities;
  END IF;
END $$;


-- ====================================
-- MOMENTS TABLE
-- ====================================
CREATE TABLE IF NOT EXISTS moments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  title VARCHAR(255),
  description TEXT,
  photo_url TEXT NOT NULL,
  milestone_type VARCHAR(100) CHECK (milestone_type IN ('first_smile', 'first_word', 'first_step', 'first_tooth', 'first_food', 'birthday', 'holiday', 'everyday', 'other')),
  captured_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for moments
CREATE INDEX IF NOT EXISTS idx_moments_user_id ON moments(user_id);
CREATE INDEX IF NOT EXISTS idx_moments_baby_id ON moments(baby_id);
CREATE INDEX IF NOT EXISTS idx_moments_captured_at ON moments(captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_moments_milestone_type ON moments(milestone_type);

-- RLS Policies for moments
ALTER TABLE moments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own moments" ON moments;
CREATE POLICY "Users can view their own moments"
  ON moments FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own moments" ON moments;
CREATE POLICY "Users can insert their own moments"
  ON moments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own moments" ON moments;
CREATE POLICY "Users can update their own moments"
  ON moments FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own moments" ON moments;
CREATE POLICY "Users can delete their own moments"
  ON moments FOR DELETE
  USING (auth.uid() = user_id);

-- Enable real-time (if not already enabled)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'moments'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE moments;
  END IF;
END $$;

-- ====================================================
-- DONE! All tables created successfully
-- You can now use Feeding, Sleep, Play, and Moments features
-- ====================================================
