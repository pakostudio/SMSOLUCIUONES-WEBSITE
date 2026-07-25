import "server-only";
import { createClient } from "@supabase/supabase-js";

export function hasSupabaseConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const schema = process.env.SUPABASE_DB_SCHEMA ?? "sm_soluciones";
  if (!url || !key) throw new Error("Supabase server configuration is incomplete.");

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    db: { schema },
    global: { headers: { "x-application-name": "sm-soluciones-web" } },
  });
}

export function createAnonServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const schema = process.env.SUPABASE_DB_SCHEMA ?? "sm_soluciones";
  if (!url || !key) throw new Error("Supabase public configuration is incomplete.");

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    db: { schema },
  });
}
