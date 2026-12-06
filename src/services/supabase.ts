import {createClient, SupabaseClient} from '@supabase/supabase-js';
import {AppConfigInstance} from '../config/env';

let client: SupabaseClient | null | undefined;

/**
 * Anonymous Supabase client. The anon key is public by design; all sensitive
 * writes go through the `sync-user` Edge Function (service role stays server-side).
 * Supabase Auth is NOT used: Firebase is the identity provider.
 */
export const getSupabase = (): SupabaseClient | null => {
  if (client !== undefined) {
    return client;
  }
  const {supabaseUrl, supabaseAnonKey} = AppConfigInstance;
  client =
    supabaseUrl && supabaseAnonKey
      ? createClient(supabaseUrl, supabaseAnonKey, {
          auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false},
        })
      : null;
  return client;
};

export const resetSupabaseForTests = (): void => {
  client = undefined;
};
