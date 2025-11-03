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
CREATE INDEX idx_moments_user_id ON moments(user_id);
CREATE INDEX idx_moments_baby_id ON moments(baby_id);
CREATE INDEX idx_moments_captured_at ON moments(captured_at DESC);
CREATE INDEX idx_moments_milestone_type ON moments(milestone_type);

-- RLS Policies for moments
ALTER TABLE moments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own moments"
  ON moments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own moments"
  ON moments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own moments"
  ON moments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own moments"
  ON moments FOR DELETE
  USING (auth.uid() = user_id);

-- Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE moments;
