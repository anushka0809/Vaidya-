/* ============================================
   VAIDYA — Supabase Server Config (Service Role)
   ============================================ */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL: string = process.env.VITE_SUPABASE_URL || '';
const SUPABASE_SERVICE_KEY: string = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

let supabaseAdmin: SupabaseClient | null = null;

/**
 * Get the admin Supabase client (service role — bypasses RLS)
 */
export function getAdminClient(): SupabaseClient | null {
  if (supabaseAdmin) return supabaseAdmin;

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.warn('⚠️ Supabase admin client not configured');
    return null;
  }

  supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return supabaseAdmin;
}

/**
 * Create a Supabase client scoped to a specific user's JWT
 */
export function getUserClient(accessToken: string): SupabaseClient | null {
  if (!SUPABASE_URL) return null;

  const SUPABASE_ANON_KEY: string = process.env.VITE_SUPABASE_ANON_KEY || '';
  if (!SUPABASE_ANON_KEY) return null;

  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
