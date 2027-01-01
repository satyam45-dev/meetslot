"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import TimezoneSelect from "@/components/timezone-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import UsernameStatusIcon from "@/components/username-status-icon";
import {
  browserTimezone,
  timezoneOption,
  type TimezoneOption,
} from "@/lib/timezone";
import {
  useUsernameCheck,
  usernameMessages,
  type UsernameStatus,
} from "@/hooks/use-username-check";

type SaveError = { error: string; field?: "username" | "timezone" };

const noSubscribe = () => () => {};

type Props = {
  suggestedUsername: string;
  suggestedStatus: UsernameStatus;
  timezones: TimezoneOption[];
};

const OnboardingForm = ({ suggestedUsername, suggestedStatus, timezones }: Props) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<SaveError>();
  const [username, setUsername] = useState(suggestedUsername);
  const { status, checkUsername } = useUsernameCheck(suggestedStatus);
  const [submittedUsername, setSubmittedUsername] = useState<string>();
  const [chosenZone, setChosenZone] = useState<TimezoneOption | null>(null);

  const changeUsername = (typed: string) => {
    setUsername(typed.toLowerCase());
    checkUsername(typed);
  };

  // Only the browser knows the timezone, so it is empty in the server HTML
  const detected = useSyncExternalStore(noSubscribe, browserTimezone, () => "");
  const detectedZone = detected
    ? (timezones.find((zone) => zone.value === detected) ?? timezoneOption(detected))
    : null;

  const timezone = chosenZone ?? detectedZone;

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setSaveError(undefined);
    setSubmittedUsername(username);
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, timezone: timezone?.value }),
      });
      if (response.ok) {
        // Keep the button off until the next step opens
        router.replace("/onboarding?step=calendar");
        return;
      }
      setSaveError(await response.json());
    } catch {
      setSaveError({ error: "Could not save. Please try again." });
    }
    setIsSaving(false);
  };

  const savedError =
    saveError?.field === "username" && submittedUsername === username
      ? saveError.error
      : undefined;
  const timezoneError =
    saveError?.field === "timezone" ? saveError.error : undefined;
  const isError = !!savedError || status === "invalid" || status === "taken";
  const isFree = !isError && status === "free";

  const usernameMessage =
    savedError ??
    usernameMessages[status] ??
    "This goes in the link you share with guests.";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <div className="relative">
          <Input
            id="username"
            name="username"
            value={username}
            onChange={(event) => changeUsername(event.target.value)}
            required
            maxLength={30}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={isError}
            aria-describedby="username-help"
            className="h-11 pr-10"
          />
          <span
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center"
          >
            <UsernameStatusIcon
              isError={isError}
              isFree={isFree}
              isChecking={status === "checking"}
            />
          </span>
        </div>
        <p
          id="username-help"
          aria-live="polite"
          className={
            isError
              ? "text-sm text-destructive"
              : isFree
                ? "text-sm text-green-700"
                : "text-sm text-muted-foreground"
          }
        >
          {usernameMessage}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="timezone">Timezone</Label>
        <TimezoneSelect
          id="timezone"
          name="timezone"
          options={timezones}
          value={timezone}
          onChange={setChosenZone}
          invalid={!!timezoneError}
          describedBy="timezone-help"
        />
        <p
          id="timezone-help"
          aria-live="polite"
          className={
            timezoneError
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {timezoneError ?? "Your weekly hours will use this timezone."}
        </p>
      </div>

      {saveError && !saveError.field && (
        <p role="alert" className="text-sm text-destructive">
          {saveError.error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={isSaving || !isFree}
        className="h-11 w-full text-base"
      >
        {isSaving ? "Saving..." : "Continue"}
      </Button>
    </form>
  );
};

export default OnboardingForm;
