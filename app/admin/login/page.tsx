import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { AdminLogin } from "@/components/admin/AdminLogin";

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-mist p-5">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-5 block"><Image src="/brand/sm-soluciones-logo.png" alt="SM Soluciones" width={145} height={90} className="h-14 w-auto object-contain object-left" /></Link>
        <Suspense><AdminLogin /></Suspense>
      </div>
    </main>
  );
}
