export type AnalyticsEvent =
  | "page_viewed"
  | "hero_cta_clicked"
  | "service_viewed"
  | "team_member_opened"
  | "appointment_started"
  | "appointment_slot_selected"
  | "appointment_completed"
  | "appointment_cancelled"
  | "contact_submitted";

export function track(event: AnalyticsEvent, properties: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;

  const analyticsWindow = window as typeof window & {
    mixpanel?: { track: (name: string, values?: Record<string, unknown>) => void };
    clarity?: (command: "event", name: string) => void;
  };

  analyticsWindow.mixpanel?.track(event, properties);
  analyticsWindow.clarity?.("event", event);
}
