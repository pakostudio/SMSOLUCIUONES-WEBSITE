import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

type AnySchemaSupabaseClient = SupabaseClient<any, any, any>;

export function requestFingerprint(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  const salt = process.env.IP_HASH_SALT ?? "development-only-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function enforceRateLimit(
  supabase: AnySchemaSupabaseClient,
  fingerprint: string,
  action: string,
  limit: number,
  windowSeconds: number,
) {
  const { data, error } = await supabase.rpc("check_rate_limit", {
    p_key_hash: fingerprint,
    p_action: action,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error) throw new Error("Rate limit check failed.");
  return Boolean(data);
}
