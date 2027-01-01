import { z } from "zod";

// What the guest types
export const guestSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Use 100 characters or less."),
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
  additionalInfo: z.string().trim().max(500, "Use 500 characters or less."),
});

// What the API receives
export const bookingSchema = guestSchema.extend({
  eventId: z.uuid("This event doesn't exist."),
  startTime: z.iso.datetime("Choose a time."), 
});

export const rescheduleSchema = bookingSchema.pick({ startTime: true });

export type GuestInput = z.infer<typeof guestSchema>;
