import Image from "next/image";
import Link from "next/link";
import { ManageAppointment } from "@/components/booking/ManageAppointment";

export default async function ManageAppointmentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="min-h-screen bg-mist p-5 py-10">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="mb-7 inline-flex"><Image src="/brand/sm-soluciones-logo.png" alt="SM Soluciones" width={145} height={90} className="h-14 w-auto object-contain object-left" /></Link>
        <ManageAppointment token={token} />
      </div>
    </main>
  );
}
