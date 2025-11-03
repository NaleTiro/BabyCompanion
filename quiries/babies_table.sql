CREATE TABLE IF NOT EXISTS babies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  height DECIMAL(5,2),
  weight DECIMAL(5,2),
  picture_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE babies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own babies"
  ON babies
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own babies"
  ON babies
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own babies"
  ON babies
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own babies"
  ON babies
  FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_babies_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_babies_timestamp
  BEFORE UPDATE ON babies
  FOR EACH ROW
  EXECUTE FUNCTION update_babies_updated_at();
