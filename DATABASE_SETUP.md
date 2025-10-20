# Database Setup for User Profiles

## 1. Create User Profiles Table

Run this SQL in your Supabase SQL Editor:

```sql
-- Create user profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    email TEXT,
    first_name TEXT,
    last_name TEXT,
    full_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    date_of_birth DATE,
    is_active BOOLEAN DEFAULT true,
    last_sign_in_at TIMESTAMP WITH TIME ZONE,
    
    -- Baby tracking specific fields
    babies_count INTEGER DEFAULT 0,
    primary_baby_name TEXT,
    due_date DATE,
    
    -- Preferences
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    marketing_emails BOOLEAN DEFAULT false,
    
    CONSTRAINT profiles_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles table
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT 
USING (true);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Users can delete their own profile" 
ON public.profiles FOR DELETE 
USING (auth.uid() = id);

-- Create function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (
        id, 
        email, 
        first_name, 
        last_name, 
        full_name,
        created_at
    )
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'first_name',
        NEW.raw_user_meta_data->>'last_name',
        NEW.raw_user_meta_data->>'full_name',
        NEW.created_at
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at on profile changes
DROP TRIGGER IF EXISTS on_profile_updated ON public.profiles;
CREATE TRIGGER on_profile_updated
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
```

## 2. Additional Tables (Optional)

### Baby Profiles Table
```sql
CREATE TABLE IF NOT EXISTS public.babies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    name TEXT NOT NULL,
    date_of_birth DATE,
    due_date DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    birth_weight DECIMAL,
    birth_length DECIMAL,
    avatar_url TEXT,
    
    is_primary BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true
);

ALTER TABLE public.babies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own babies" 
ON public.babies FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own babies" 
ON public.babies FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own babies" 
ON public.babies FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own babies" 
ON public.babies FOR DELETE 
USING (auth.uid() = user_id);
```

### Tracking Records Table
```sql
CREATE TABLE IF NOT EXISTS public.tracking_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    baby_id UUID REFERENCES public.babies(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    record_type TEXT NOT NULL CHECK (record_type IN ('nursing', 'pumping', 'bottle', 'diaper', 'sleep', 'growth', 'medication', 'milestone')),
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    duration_minutes INTEGER,
    
    -- Nursing specific
    side TEXT CHECK (side IN ('left', 'right', 'both')),
    
    -- Bottle/Pumping specific
    amount_ml DECIMAL,
    
    -- Diaper specific
    diaper_type TEXT CHECK (diaper_type IN ('wet', 'dirty', 'mixed', 'dry')),
    
    -- Growth specific
    weight_kg DECIMAL,
    height_cm DECIMAL,
    head_circumference_cm DECIMAL,
    
    -- General notes
    notes TEXT,
    mood TEXT CHECK (mood IN ('happy', 'fussy', 'sleepy', 'alert', 'crying'))
);

ALTER TABLE public.tracking_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own tracking records" 
ON public.tracking_records FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tracking records" 
ON public.tracking_records FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tracking records" 
ON public.tracking_records FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tracking records" 
ON public.tracking_records FOR DELETE 
USING (auth.uid() = user_id);
```