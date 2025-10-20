# Supabase Setup Instructions

## 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new account or sign in
3. Create a new project
4. Wait for the project to be set up

## 2. Get Your Project Credentials
1. Go to your project dashboard
2. Click on "Settings" in the sidebar
3. Click on "API" 
4. Copy your Project URL and anon public key

## 3. Update Your Configuration
Your credentials are already configured in `lib/supabase.js`:
- Project URL: `https://aqhtogmdcseuuwirofii.supabase.co`
- Anon Key: `eyJhbGciOiJIUz...` (already set)

## 4. Authentication Features Enabled

The app now supports:
- ✅ User Registration (Sign Up)
- ✅ User Login (Sign In)
- ✅ Password Reset
- ✅ User Sign Out
- ✅ Session Management
- ✅ User Profile Display

## 5. Database Tables (Optional)
If you want to store additional user data, you can create tables in your Supabase dashboard:

```sql
-- Example: User profiles table
create table profiles (
  id uuid references auth.users on delete cascade,
  updated_at timestamp with time zone,
  first_name text,
  last_name text,
  avatar_url text,
  primary key (id)
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );
```

## 6. Email Templates (Optional)
You can customize email templates in Supabase Dashboard:
1. Go to Authentication > Email Templates
2. Customize the signup confirmation and password reset emails

## 7. Social Login (Optional)
Enable social login providers in:
1. Authentication > Providers
2. Enable Google, Apple, etc.
3. Add provider credentials

## 8. Testing
- Try signing up with a new email
- Check your email for verification
- Try signing in
- Test password reset
- Test sign out functionality

## Security Notes
- The anon key is safe to use in client applications
- Row Level Security (RLS) should be enabled on your tables
- Never expose your service role key in client code