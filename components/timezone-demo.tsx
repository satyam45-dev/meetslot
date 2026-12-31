"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const HOST = { city: "Mumbai", zone: "Asia/Kolkata" };

const GUESTS = [
  { city: "San Francisco", zone: "America/Los_Angeles" },
  { city: "New York", zone: "America/New_York" },
  { city: "Tokyo", zone: "Asia/Tokyo" },
  { city: "Sydney", zone: "Australia/Sydney" },
];

// Sample slots: a Tuesday, 9:00 to 10:30 AM in Mumbai, stored in UTC
const SLOTS = [
  "2027-01-12T03:30:00Z",
  "2027-01-12T04:00:00Z",
  "2027-01-12T04:30:00Z",
  "2027-01-12T05:00:00Z",
];

function format(slot: string, timeZone: string) {
  const date = new Date(slot);
  return {
    day: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(date),
    time: new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    })
      .format(date)
      // Some browsers put a special narrow space before AM/PM
      .replace(/\s/g, " "),
  };
}

const TimezoneDemo = () => {
  const [guest, setGuest] = useState(GUESTS[0]);
  const [picked, setPicked] = useState(SLOTS[1]);

  const hostTime = format(picked, HOST.zone);
  const guestTime = format(picked, guest.zone);

  return (
    <div className="rounded-2xl border bg-background p-4 shadow-xl shadow-black/5 sm:p-6">
      <p id="demo-guest" className="text-sm text-muted-foreground">
        Your guest is in
      </p>
      <div role="group" aria-labelledby="demo-guest" className="mt-2 flex flex-wrap gap-2">
        {GUESTS.map((option) => (
          <button
            key={option.zone}
            type="button"
            aria-pressed={option.zone === guest.zone}
            onClick={() => setGuest(option)}
            className={cn(
              "h-9 rounded-full border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              option.zone === guest.zone
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:bg-muted",
            )}
          >
            {option.city}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 px-3 text-sm text-muted-foreground sm:px-4">
        <span>You, {HOST.city}</span>
        <span>Guest, {guest.city}</span>
      </div>
      <ul className="mt-2 space-y-2">
        {SLOTS.map((slot) => {
          const host = format(slot, HOST.zone);
          const other = format(slot, guest.zone);
          const active = slot === picked;
          return (
            <li key={slot}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setPicked(slot)}
                className={cn(
                  "grid h-12 w-full grid-cols-2 items-center rounded-lg border px-3 text-left text-sm tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-4 sm:text-base",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "hover:bg-muted",
                )}
              >
                {[host, other].map((value, i) => (
                  <span key={i}>
                    <span className={active ? "opacity-70" : "text-muted-foreground"}>
                      {value.day}
                    </span>{" "}
                    <span className="font-medium">{value.time}</span>
                  </span>
                ))}
              </button>
            </li>
          );
        })}
      </ul>

      <p aria-live="polite" className="mt-4 text-sm text-muted-foreground">
        {hostTime.day === guestTime.day
          ? "Same day for both of you, at different hours."
          : `${hostTime.day} for you is ${guestTime.day} for your guest. Both see the right day.`}
      </p>
    </div>
  );
};

export default TimezoneDemo;
