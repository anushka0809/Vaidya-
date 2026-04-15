/* ============================================
   VAIDYA — Supabase Client
   ============================================ */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { QueryOptions } from '../types/index.js';

const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let supabase: SupabaseClient | null = null;

/**
 * Get or create the Supabase client instance (singleton)
 */
export function getSupabase(): SupabaseClient | null {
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
 */
export function isSupabaseReady(): boolean {
  return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Helper: Fetch data from a Supabase table
 */
export async function fetchFromTable<T = unknown>(
  table: string,
  options: QueryOptions = {}
): Promise<{ data: T[]; error: string | null }> {
  const client = getSupabase();
  if (!client) return { data: [] as T[], error: 'Supabase not configured' };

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
  return { data: (data || []) as T[], error: error?.message || null };
}

/**
 * Helper: Insert data into a Supabase table
 */
export async function insertIntoTable<T = unknown>(
  table: string,
  rows: Record<string, unknown> | Record<string, unknown>[]
): Promise<{ data: T | null; error: string | null }> {
  const client = getSupabase();
  if (!client) return { data: null, error: 'Supabase not configured' };

  const { data, error } = await client.from(table).insert(rows).select();
  return { data: data as T | null, error: error?.message || null };
}

/**
 * Helper: Subscribe to realtime changes on a table
 */
export function subscribeToTable(
  table: string,
  callback: (payload: unknown) => void
): ReturnType<SupabaseClient['channel']> | null {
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
