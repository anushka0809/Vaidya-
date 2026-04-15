/* ============================================
   VAIDYA — Supabase Client
   ============================================ */

import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Configuration
 * Reads from Vite environment variables (VITE_ prefix)
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

/** @type {import('@supabase/supabase-js').SupabaseClient | null} */
let supabase = null;

/**
 * Get or create the Supabase client instance (singleton)
 * @returns {import('@supabase/supabase-js').SupabaseClient | null}
 */
export function getSupabase() {
  if (supabase) return supabase;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn(
      '⚠️ Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env'
    );
    return null;
  }

  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });

  console.log('🔗 Supabase client initialized');
  return supabase;
}

/**
 * Check if Supabase is configured and available
 * @returns {boolean}
 */
export function isSupabaseReady() {
  return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Helper: Fetch data from a Supabase table
 * @param {string} table - Table name
 * @param {object} [options] - Query options
 * @returns {Promise<{data: any[], error: any}>}
 */
export async function fetchFromTable(table, options = {}) {
  const client = getSupabase();
  if (!client) return { data: [], error: 'Supabase not configured' };

  let query = client.from(table).select(options.select || '*');

  if (options.filters) {
    for (const [col, val] of Object.entries(options.filters)) {
      query = query.eq(col, val);
    }
  }

  if (options.order) {
    query = query.order(options.order.column, {
      ascending: options.order.ascending ?? false,
    });
  }

  if (options.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  return { data: data || [], error };
}

/**
 * Helper: Insert data into a Supabase table
 * @param {string} table - Table name
 * @param {object|object[]} rows - Data to insert
 * @returns {Promise<{data: any, error: any}>}
 */
export async function insertIntoTable(table, rows) {
  const client = getSupabase();
  if (!client) return { data: null, error: 'Supabase not configured' };

  const { data, error } = await client.from(table).insert(rows).select();
  return { data, error };
}

/**
 * Helper: Subscribe to realtime changes on a table
 * @param {string} table - Table name
 * @param {function} callback - Callback for changes
 * @returns {object} Subscription object
 */
export function subscribeToTable(table, callback) {
  const client = getSupabase();
  if (!client) {
    console.warn('⚠️ Cannot subscribe: Supabase not configured');
    return null;
  }

  const subscription = client
    .channel(`public:${table}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, callback)
    .subscribe();

  return subscription;
}
