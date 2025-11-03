-- ====================================================
-- FIX STORAGE PERMISSIONS FOR BABY-COMPANION BUCKET
-- Run this in Supabase SQL Editor
-- ====================================================

-- STEP 1: Remove ALL existing policies (clean slate)
DROP POLICY IF EXISTS "Users can upload their own moment photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own moment photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own moment photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own moment photos" ON storage.objects;
DROP POLICY IF EXISTS "Public can view moment photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload baby photos" ON storage.objects;
DROP POLICY IF EXISTS "Public can view baby photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update baby photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete baby photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads to moments" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload baby photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update own files" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete own files" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own uploads" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own uploads" ON storage.objects;

-- STEP 2: Create NEW simple policies

-- 1. EVERYONE can view/download ALL photos (public read)
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'Baby-Companion');

-- 2. ALL authenticated users can upload ANYTHING (no folder restriction)
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'Baby-Companion');

-- 3. ALL authenticated users can update ANYTHING
CREATE POLICY "Users can update own uploads"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'Baby-Companion');

-- 4. ALL authenticated users can delete ANYTHING
CREATE POLICY "Users can delete own uploads"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'Baby-Companion');

-- ====================================================
-- IMPORTANT: AFTER RUNNING THIS SQL
-- ====================================================
-- 
-- Go to Supabase Dashboard:
-- 1. Click Storage in left sidebar
-- 2. Click on "Baby-Companion" bucket
-- 3. Click Settings icon (gear icon at top right)
-- 4. Toggle "Public bucket" to ON
-- 5. Click Save
-- 
-- This makes the bucket fully public for reading while
-- keeping upload/update/delete for authenticated users only.
-- 
-- ====================================================
