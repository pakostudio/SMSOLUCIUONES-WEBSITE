"use client";

const CALENDLY_URL = "https://calendly.com/jbsanchezmejorada";

export function BookingApp({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "w-full" : "mx-auto w-full max-w-5xl"}>
      <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-soft">
        <iframe
          src={CALENDLY_URL}
          title="Agenda con Juan Sánchez Mejorada"
          className="block w-full border-0"
          style={{ minHeight: compact ? 760 : 820 }}
          loading="lazy"
          allow="payment"
        />
      </div>
    </div>
  );
}
