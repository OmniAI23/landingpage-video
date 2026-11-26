import { createClient } from '@supabase/supabase-js';

// NEXT.JS Support: Prioritize process.env (Next.js) over import.meta.env (Vite)
const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const isValidHttpUrl = (url?: string) => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const supabaseUrl = isValidHttpUrl(envUrl) ? envUrl! : 'https://placeholder.supabase.co';
const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseAnonKey = rawKey && rawKey.length > 20 ? rawKey : 'placeholder-key-01234567890123456789';

// Check if we have valid-looking values (not placeholders)
export const isSupabaseConfigured = 
    supabaseUrl && 
    supabaseUrl !== 'https://placeholder.supabase.co' && 
    supabaseAnonKey && 
    supabaseAnonKey !== 'placeholder-key-01234567890123456789' &&
    supabaseAnonKey.length > 10;

// Singleton Instance with enhanced auth settings
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    // Add custom storage or handling if necessary, but default usually works for browser
  }
});
