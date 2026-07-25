import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookingApp } from "@/components/booking/BookingApp";

export const metadata: Metadata = {
  title: "Agenda una sesión estratégica",
  description: "Selecciona consultor, fecha y horario para conversar con SM Soluciones.",
};

export default function AgendaPage() {
  return (
    <main className="min-h-screen bg-mist p-4 py-8 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-8 inline-flex"><Image src="/brand/sm-soluciones-logo.png" alt="SM Soluciones" width={150} height={92} className="h-14 w-auto object-contain object-left" /></Link>
        <BookingApp compact />
      </div>
    </main>
  );
}
