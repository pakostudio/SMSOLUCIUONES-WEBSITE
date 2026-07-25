import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("el stack obligatorio está declarado", async () => {
  const pkg = JSON.parse(await read("package.json"));
  for (const dependency of ["next", "react", "typescript", "tailwindcss", "gsap", "framer-motion", "lenis", "@supabase/supabase-js"]) {
    assert.ok(pkg.dependencies?.[dependency] || pkg.devDependencies?.[dependency], `Falta ${dependency}`);
  }
});

test("el home contiene las áreas principales", async () => {
  const source = await read("components/marketing/MarketingPage.tsx");
  for (const id of ["nosotros", "soluciones", "industrias", "casos", "equipo", "insights", "agenda", "contacto"]) {
    assert.match(source, new RegExp(`id="${id}"`));
  }
});

test("la migración activa RLS y evita solapamientos", async () => {
  const sql = await read("supabase/migrations/202607250001_initial_schema.sql");
  assert.match(sql, /create schema if not exists sm_soluciones/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /exclude using gist/);
  assert.match(sql, /create_appointment_atomic/);
  assert.match(sql, /check_rate_limit/);
  assert.match(sql, /integration_tokens/);
  assert.doesNotMatch(sql, /(?:table|function|policy .* on|alter table) public\./);
});

test("los casos placeholder no pueden publicarse", async () => {
  const sql = await read("supabase/migrations/202607250001_initial_schema.sql");
  assert.match(sql, /only_validated_cases_published/);
  assert.match(sql, /status <> 'published' or is_placeholder = false/);
});

test("no se versionan secretos reales", async () => {
  const env = await read(".env.example");
  assert.doesNotMatch(env, /eyJ[a-zA-Z0-9_-]{40,}/);
  assert.doesNotMatch(env, /sk_(live|test)_[a-zA-Z0-9]+/);
  assert.match(env, /SUPABASE_SERVICE_ROLE_KEY=replace-/);
});
