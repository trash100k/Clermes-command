import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Server-side client. Prefers the service-role key (set SUPABASE_SERVICE_ROLE_KEY in
// Vercel for locked-down RLS); falls back to the anon key; returns null in demo mode.
let serverClient: SupabaseClient | null | undefined;

export function getServerSupabase(): SupabaseClient | null {
  if (serverClient !== undefined) return serverClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  serverClient = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return serverClient;
}

// Browser client for realtime subscriptions. Null in demo mode (LiveFeed then simulates).
let browserClient: SupabaseClient | null | undefined;

export function getBrowserSupabase(): SupabaseClient | null {
  if (browserClient !== undefined) return browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  browserClient = url && key ? createClient(url, key) : null;
  return browserClient;
}

export const isLive = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
