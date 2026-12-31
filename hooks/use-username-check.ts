import { useRef, useState } from "react";
import { usernameError, usernameRule } from "@/lib/zod-schemas/username";

// Used by the onboarding form and the dashboard form

export type UsernameStatus =
  | "idle"
  | "invalid"
  | "checking"
  | "free"
  | "taken"
  | "unknown";

// "idle" has no message, so each form shows its own hint
export const usernameMessages: Partial<Record<UsernameStatus, string>> = {
  invalid: usernameRule,
  checking: "Checking...",
  free: "Username is available",
  taken: "This username is already taken. Try another one.",
  unknown: "Could not check this username. Check your internet and type it again.",
};

const askServer = async (username: string): Promise<UsernameStatus> => {
  try {
    const response = await fetch(
      `/api/username?username=${encodeURIComponent(username)}`,
    );
    if (!response.ok) return "unknown";
    const { available } = await response.json();
    return available ? "free" : "taken";
  } catch {
    return "unknown";
  }
};

// currentUsername: the name the user already has, so it isn't shown as taken
export const useUsernameCheck = (
  initialStatus: UsernameStatus,
  currentUsername?: string,
) => {
  const [status, setStatus] = useState(initialStatus);
  const latest = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const checkUsername = (typed: string) => {
    const username = typed.trim().toLowerCase();
    latest.current = username;
    clearTimeout(timer.current);

    if (!username || username === currentUsername) return setStatus("idle");
    if (usernameError(username)) return setStatus("invalid");

    setStatus("checking");
    // Wait until the user stops typing, so we don't ask the server on every key
    timer.current = setTimeout(async () => {
      const result = await askServer(username);
      // Ignore an old answer if the user has typed something else since
      if (latest.current === username) setStatus(result);
    }, 400);
  };

  return { status, setStatus, checkUsername };
};
