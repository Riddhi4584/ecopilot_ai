/**
 * Supabase Client Configuration
 *
 * Exports:
 * - supabase: browser client (uses VITE_SUPABASE_ANON_KEY, RLS enforced)
 * - createServerClient: server-side client factory (uses SUPABASE_SERVICE_ROLE_KEY)
 *
 * Usage:
 * - In React components: import { supabase } from '@/lib/supabase'
 * - In server functions: import { createServerClient } from '@/lib/supabase'
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please copy .env.example to .env and fill in your values.'
  );
}

/** Browser client — respects Row Level Security */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

/** Server-side client factory (bypasses RLS — use only in server functions) */
export function createServerSupabaseClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set. Required for server functions.');
  }
  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export type { Database };
