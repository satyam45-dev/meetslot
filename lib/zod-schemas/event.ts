import { z } from "zod";

const durationRule = "Enter a length between 5 and 480 minutes.";

export const eventSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(100, "Use 100 characters or less."),
  description: z.string().trim().max(500, "Use 500 characters or less."),
  duration: z
    .number(durationRule)
    .int("Use whole minutes.")
    .min(5, durationRule)
    .max(480, durationRule),
  isPrivate: z.boolean(),
});

export type EventInput = z.infer<typeof eventSchema>;
