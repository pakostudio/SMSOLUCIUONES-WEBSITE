import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/server";

const allowedBuckets = new Set([
  "sm-soluciones-team",
  "sm-soluciones-services",
  "sm-soluciones-cases",
  "sm-soluciones-insights",
]);
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export async function POST(request: Request) {
  const admin = await getAdmin().catch(() => null);
  if (!admin || admin.role === "viewer") return NextResponse.json({ message: "No autorizado." }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  const bucket = String(form.get("bucket") ?? "");
  if (!(file instanceof File) || !allowedBuckets.has(bucket) || !allowedTypes.has(file.type) || file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ message: "Archivo, formato o bucket no válido." }, { status: 400 });
  }

  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
  const supabase = createServiceClient();
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) return NextResponse.json({ message: "No fue posible subir la imagen." }, { status: 500 });
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return NextResponse.json({ path, url: data.publicUrl }, { status: 201 });
}
