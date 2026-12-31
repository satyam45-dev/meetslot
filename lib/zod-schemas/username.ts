import { z } from "zod";

// One rule for onboarding, the dashboard form and the server
const pattern = /^[a-z0-9-]{3,30}$/;
export const usernameRule =
  "Use 3 to 30 characters: letters, numbers and hyphens only.";

export const usernameError = (username: string) =>
  pattern.test(username) ? undefined : usernameRule;

export const usernameSchema = z.object({
  username: z.string().trim().toLowerCase().regex(pattern, usernameRule),
});

export type UsernameInput = z.infer<typeof usernameSchema>;
