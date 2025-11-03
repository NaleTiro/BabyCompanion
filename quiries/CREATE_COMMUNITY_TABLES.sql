-- ====================================================
-- CREATE COMMUNITY POSTS TABLES FOR BABY COMPANION APP
-- Run this in Supabase SQL Editor
-- ====================================================

-- Community Posts Table
CREATE TABLE IF NOT EXISTS community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_avatar TEXT,
  caption TEXT NOT NULL,
  image_url TEXT,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Post Likes Table
CREATE TABLE IF NOT EXISTS post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Post Comments Table
CREATE TABLE IF NOT EXISTS post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_avatar TEXT,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- INDEXES for better performance
-- ====================================================

CREATE INDEX IF NOT EXISTS idx_community_posts_user_id ON community_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_created_at ON community_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_id ON post_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_created_at ON post_comments(created_at DESC);

-- ====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================

-- Enable RLS
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;

-- Community Posts: Everyone can view
CREATE POLICY "Anyone can view posts"
ON community_posts FOR SELECT
TO public
USING (true);

-- Community Posts: Authenticated users can create posts
CREATE POLICY "Users can create posts"
ON community_posts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Community Posts: Users can update their own posts
CREATE POLICY "Users can update own posts"
ON community_posts FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Community Posts: Users can delete their own posts
CREATE POLICY "Users can delete own posts"
ON community_posts FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Post Likes: Everyone can view likes
CREATE POLICY "Anyone can view likes"
ON post_likes FOR SELECT
TO public
USING (true);

-- Post Likes: Users can like posts
CREATE POLICY "Users can like posts"
ON post_likes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Post Likes: Users can unlike posts
CREATE POLICY "Users can unlike posts"
ON post_likes FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Post Comments: Everyone can view comments
CREATE POLICY "Anyone can view comments"
ON post_comments FOR SELECT
TO public
USING (true);

-- Post Comments: Authenticated users can add comments
CREATE POLICY "Users can add comments"
ON post_comments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Post Comments: Users can update their own comments
CREATE POLICY "Users can update own comments"
ON post_comments FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Post Comments: Users can delete their own comments
CREATE POLICY "Users can delete own comments"
ON post_comments FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ====================================================
-- FUNCTIONS to update counts automatically
-- ====================================================

-- Function to update post likes count
CREATE OR REPLACE FUNCTION update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE community_posts 
    SET likes_count = likes_count + 1 
    WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE community_posts 
    SET likes_count = GREATEST(likes_count - 1, 0)
    WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update post comments count
CREATE OR REPLACE FUNCTION update_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE community_posts 
    SET comments_count = comments_count + 1 
    WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE community_posts 
    SET comments_count = GREATEST(comments_count - 1, 0)
    WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ====================================================
-- TRIGGERS
-- ====================================================

-- Drop triggers if they exist
DROP TRIGGER IF EXISTS trigger_update_post_likes_count ON post_likes;
DROP TRIGGER IF EXISTS trigger_update_post_comments_count ON post_comments;

-- Trigger for likes count
CREATE TRIGGER trigger_update_post_likes_count
AFTER INSERT OR DELETE ON post_likes
FOR EACH ROW
EXECUTE FUNCTION update_post_likes_count();

-- Trigger for comments count
CREATE TRIGGER trigger_update_post_comments_count
AFTER INSERT OR DELETE ON post_comments
FOR EACH ROW
EXECUTE FUNCTION update_post_comments_count();

-- ====================================================
-- ENABLE REAL-TIME for post interactions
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

-- Add tables to real-time publication
ALTER PUBLICATION supabase_realtime ADD TABLE community_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE post_likes;
ALTER PUBLICATION supabase_realtime ADD TABLE post_comments;

-- ====================================================
-- INSERT SAMPLE POSTS (optional - for testing)
-- ====================================================

-- Note: Replace 'USER_ID_HERE' with an actual user ID from your auth.users table
-- Or comment out these inserts and create posts from the app

-- INSERT INTO community_posts (user_id, user_name, user_avatar, caption, image_url, likes_count, comments_count)
-- VALUES 
-- (
--   'USER_ID_HERE',
--   'Sarah Johnson',
--   'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
--   'My little one just smiled for the first time! 😍 Best moment ever!',
--   'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400',
--   45,
--   12
-- ),
-- (
--   'USER_ID_HERE',
--   'Mike Anderson',
--   'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
--   'Tummy time success! He''s getting so strong 💪',
--   'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=400',
--   32,
--   8
-- );

-- ====================================================
-- DONE! Community system ready
-- ====================================================
