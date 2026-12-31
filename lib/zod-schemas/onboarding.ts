import { z } from "zod";
import { isTimezone } from "@/lib/timezone";
import { usernameSchema } from "./username";

const message = "Choose a timezone from the list.";

export const onboardingSchema = usernameSchema.extend({
  timezone: z.string(message).refine(isTimezone, message),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
