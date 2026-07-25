import { z } from "zod";

export const appointmentSchema = z.object({
  meetingTypeId: z.string().uuid(),
  consultantId: z.string().uuid(),
  startsAt: z.string().datetime({ offset: true }),
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(160),
  email: z.string().email().max(200),
  phone: z.string().trim().min(8).max(30),
  reason: z.string().trim().min(10).max(1200),
  website: z.string().max(0).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().max(160).optional(),
  email: z.string().email().max(200),
  phone: z.string().trim().max(30).optional(),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(0).optional(),
});
