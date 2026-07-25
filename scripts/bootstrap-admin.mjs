import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

if (!url || !serviceKey || !email || !password || password.length < 12) {
  console.error("Define NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, BOOTSTRAP_ADMIN_EMAIL y una BOOTSTRAP_ADMIN_PASSWORD de 12+ caracteres.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
  db: { schema: process.env.SUPABASE_DB_SCHEMA || "sm_soluciones" },
});
const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
if (error && !error.message.toLowerCase().includes("already")) throw error;

let userId = data.user?.id;
if (!userId) {
  const { data: users, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) throw listError;
  userId = users.users.find((user) => user.email?.toLowerCase() === email.toLowerCase())?.id;
}
if (!userId) throw new Error("No se encontró el usuario administrativo.");

const { error: profileError } = await supabase.from("admin_profiles").upsert({ user_id: userId, role: "owner", is_active: true });
if (profileError) throw profileError;
console.log(`Administrador listo: ${email}`);
