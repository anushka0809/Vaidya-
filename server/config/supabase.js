/* ============================================
   VAIDYA — Supabase Server Config (Service Role)
   ============================================ */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

/** @type {import('@supabase/supabase-js').SupabaseClient | null} */
let supabaseAdmin = null;

/**
 * Get the admin Supabase client (service role — bypasses RLS)
 * Use only in backend APIs, never expose the service key.
 * @returns {import('@supabase/supabase-js').SupabaseClient | null}
 */
export function getAdminClient() {
  if (supabaseAdmin) return supabaseAdmin;

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.warn('⚠️ Supabase admin client not configured');
    return null;
  }

  supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabaseAdmin;
}

/**
 * Create a Supabase client scoped to a specific user's JWT
 * This respects Row Level Security (RLS) policies.
 * @param {string} accessToken - User's JWT access token
 * @returns {import('@supabase/supabase-js').SupabaseClient | null}
 */
export function getUserClient(accessToken) {
  if (!SUPABASE_URL) return null;

  // Use the anon key for RLS-scoped queries
  const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
  if (!SUPABASE_ANON_KEY) return null;

  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
