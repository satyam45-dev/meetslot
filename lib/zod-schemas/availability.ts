import { z } from "zod";

export const weekDays = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export const endTimeRule = "End time must be after start time.";

// Minutes after midnight in the host's timezone: 540 is 9:00 AM, 1440 is midnight
const minute = z.number().int().min(0).max(1440).multipleOf(15);

export const availabilitySchema = z.object({
  timeGap: z.number().int().min(0).max(10080),
  days: z
    .array(
      z
        .object({
          day: z.enum(weekDays),
          startMinute: minute,
          endMinute: minute,
        })
        .refine((day) => day.endMinute > day.startMinute, endTimeRule),
    )
    .refine(
      (days) => new Set(days.map((day) => day.day)).size === days.length,
      "Each day can only be added once.",
    ),
});

export type AvailabilityInput = z.infer<typeof availabilitySchema>;
