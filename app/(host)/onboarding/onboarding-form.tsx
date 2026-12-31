"use client";

import {
  startTransition,
  useActionState,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import TimezoneSelect from "@/components/timezone-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  browserTimezone,
  timezoneOption,
  type TimezoneOption,
} from "@/lib/timezone";
import { usernameError } from "@/lib/username";
import { isUsernameFree, saveHost } from "./actions";

type UsernameStatus = "empty" | "invalid" | "checking" | "free" | "taken" | "unknown";

const noSubscribe = () => () => {};

type Props = {
  suggestedUsername: string;
  suggestedStatus: UsernameStatus;
  timezones: TimezoneOption[];
};

const OnboardingForm = ({ suggestedUsername, suggestedStatus, timezones }: Props) => {
  const [state, action, pending] = useActionState(saveHost, {});
  const [username, setUsername] = useState(suggestedUsername);
  const [status, setStatus] = useState(suggestedStatus);
  const [submittedUsername, setSubmittedUsername] = useState<string>();
  const [chosenZone, setChosenZone] = useState<TimezoneOption | null>(null);

  const latestUsername = useRef(suggestedUsername);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const changeUsername = (typed: string) => {
    const value = typed.toLowerCase();
    setUsername(value);
    latestUsername.current = value;
    clearTimeout(timer.current);

    if (!value) return setStatus("empty");
    if (usernameError(value)) return setStatus("invalid");

    setStatus("checking");
    // Wait until the user stops typing, so we don't ask the server on every key
    timer.current = setTimeout(async () => {
      const result = await isUsernameFree(value).then(
        (free) => (free ? "free" : "taken"),
        () => "unknown" as const,
      );
      // Ignore an old answer if the user has typed something else since
      if (latestUsername.current === value) setStatus(result);
    }, 400);
  };

  // Only the browser knows the timezone, so it is empty in the server HTML
  const detected = useSyncExternalStore(noSubscribe, browserTimezone, () => "");
  const detectedZone = detected
    ? (timezones.find((zone) => zone.value === detected) ?? timezoneOption(detected))
    : null;

  const savedError = submittedUsername === username ? state.usernameError : undefined;
  const isError = !!savedError || status === "invalid" || status === "taken";
  const isFree = !isError && status === "free";

  const usernameMessage =
    savedError ??
    {
      empty: "This goes in the link you share with guests.",
      invalid: usernameError(username),
      checking: "Checking...",
      free: "Username is available",
      taken: "This username is already taken. Try another one.",
      unknown: "Could not check this username. Check your internet and type it again.",
    }[status];

  return (
    <form
      // onSubmit instead of action, because React clears the form after an action
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setSubmittedUsername(username);
        startTransition(() => action(formData));
      }}
      className="mt-8 space-y-6"
    >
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
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center"
          >
            {isFree && <CircleCheck className="size-5 text-green-700" />}
            {isError && <CircleX className="size-5 text-destructive" />}
            {!isError && status === "checking" && (
              <LoaderCircle className="size-5 animate-spin text-muted-foreground" />
            )}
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
          value={chosenZone ?? detectedZone}
          onChange={setChosenZone}
          invalid={!!state.timezoneError}
          describedBy="timezone-help"
        />
        <p
          id="timezone-help"
          aria-live="polite"
          className={
            state.timezoneError
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {state.timezoneError ?? "Your weekly hours will use this timezone."}
        </p>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={pending || !isFree}
        className="h-11 w-full text-base"
      >
        {pending ? "Saving..." : "Continue"}
      </Button>
    </form>
  );
};

export default OnboardingForm;
