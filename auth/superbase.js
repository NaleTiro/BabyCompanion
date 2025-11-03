import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://uwysjzlowydatulhqjzg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3eXNqemxvd3lkYXR1bGhxanpnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEyNjE3MDAsImV4cCI6MjA3NjgzNzcwMH0.2MZL5dRpepMkYaEDWtRwOQD2XbgFBb2v3Th88wId4cQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

