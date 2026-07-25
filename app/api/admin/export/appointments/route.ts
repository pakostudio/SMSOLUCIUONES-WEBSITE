import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = await getAdmin().catch(() => null);
  if (!admin) return NextResponse.json({ message: "No autorizado." }, { status: 401 });
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("id,starts_at,ends_at,status,contact_name,company,email,phone,reason,meet_url,created_at")
    .order("starts_at", { ascending: false });
  if (error) return NextResponse.json({ message: "No fue posible exportar." }, { status: 500 });

  const columns = ["id", "starts_at", "ends_at", "status", "contact_name", "company", "email", "phone", "reason", "meet_url", "created_at"];
  const lines = [columns.join(","), ...(data ?? []).map((row) => columns.map((column) => csv((row as Record<string, unknown>)[column])).join(","))];
  return new NextResponse(`\uFEFF${lines.join("\n")}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="citas-sm-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}

function csv(value: unknown) {
  const text = value == null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}
