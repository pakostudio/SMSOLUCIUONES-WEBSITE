import "server-only";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";

export const ADMIN_COOKIE = "sm-admin-access-token";

export async function getAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  const supabase = createServiceClient();
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("role, is_active")
    .eq("user_id", userData.user.id)
    .eq("is_active", true)
    .single<{ role: "owner" | "editor" | "scheduler" | "viewer"; is_active: boolean }>();

  if (profileError || !profile) return null;
  return { user: userData.user, role: profile.role };
}
