"use client";

import { useReverification, useUser } from "@clerk/nextjs";
import { CalendarCheck, CalendarPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type ConnectCalendarProps = {
  isConnected: boolean;
  scope: string; 
};

const ConnectCalendar = ({ isConnected, scope }: ConnectCalendarProps) => {
  const { user } = useUser();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string>();

  // Clerk may ask the host to confirm it's them before linking an account
  const linkGoogle = useReverification((redirectUrl: string) =>
    user?.createExternalAccount({
      strategy: "oauth_google",
      redirectUrl,
      additionalScopes: [scope],
      oidcPrompt: "consent",
    }),
  );

  const connect = async () => {
    setIsConnecting(true);
    setError(undefined);
    try {
      const redirectUrl = window.location.href;
      // Signed in with Google: ask for one more permission.
      // Signed in another way: link a Google account first.
      const google = user?.externalAccounts.find(
        (account) => account.provider === "google",
      );
      const account = google
        ? await google.reauthorize({
            redirectUrl,
            additionalScopes: [scope],
            oidcPrompt: "consent", 
          })
        : await linkGoogle(redirectUrl);

      const url = account?.verification?.externalVerificationRedirectURL;
      if (!url) throw new Error("No Google link");
      window.location.assign(url.href);
    } catch {
      setError("Could not connect to Google. Please try again.");
      setIsConnecting(false);
    }
  };

  const Icon = isConnected ? CalendarCheck : CalendarPlus;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div className="flex min-w-0 gap-4">
        <Icon
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-muted-foreground"
        />
        <div>
          <h2 className="font-medium">
            {isConnected
              ? "Google Calendar is connected"
              : "Connect Google Calendar"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isConnected
              ? "New bookings are added to it, and guests can't book when you're busy."
              : "Add bookings to your calendar, send guests an invite with a Meet link, and hide times when you're busy."}
          </p>
          {error && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
      {!isConnected && (
        <Button
          size="lg"
          onClick={connect}
          disabled={!user || isConnecting}
          className="h-11 shrink-0 px-5"
        >
          {isConnecting ? "Connecting..." : "Connect"}
        </Button>
      )}
    </section>
  );
};

export default ConnectCalendar;
