"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CalendarX, CircleCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import DatePicker from "@/components/date-picker";
import TimezoneSelect from "@/components/timezone-select";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  browserTimezone,
  timezoneOption,
  type TimezoneOption,
} from "@/lib/timezone";
import { cn } from "@/lib/utils";
import { guestSchema, type GuestInput } from "@/lib/zod-schemas/booking";

export type BookingFormProps = {
  bookingId?: string;
  eventId: string;
  title: string;
  hostName: string;
  duration: number;
  slots: string[]; 
  timezones: TimezoneOption[];
  guestName: string; 
  guestEmail: string;
};

type Booked = {
  id: string;
  startTime: string;
  endTime: string;
  isInvited: boolean; 
  meetLink: string | null;
};

const noSubscribe = () => () => {};

// "2027-01-04", the date of a slot in the guest's timezone
const groupByDate = (slots: string[], timeZone: string) => {
  const format = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const groups = new Map<string, string[]>();
  for (const slot of slots) {
    const date = format.format(new Date(slot));
    groups.set(date, [...(groups.get(date) ?? []), slot]);
  }
  return groups;
};

const googleCalendarLink = (title: string, start: string, end: string) => {
  const short = (date: string) =>
    new Date(date).toISOString().replace(/[-:]|\.\d+/g, "");
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${short(start)}/${short(end)}`,
  })}`;
};

const BookingForm = ({
  bookingId,
  eventId,
  title,
  hostName,
  duration,
  slots,
  timezones,
  guestName,
  guestEmail,
}: BookingFormProps) => {
  const router = useRouter();
  const [chosenZone, setChosenZone] = useState<TimezoneOption | null>(null);
  const [chosenDate, setChosenDate] = useState("");
  const [slot, setSlot] = useState<string>();
  const [slotError, setSlotError] = useState<string>();
  const [booked, setBooked] = useState<Booked>();
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<GuestInput>({
    resolver: zodResolver(guestSchema),
    defaultValues: { name: guestName, email: guestEmail, additionalInfo: "" },
  });

  // Only the browser knows the guest's timezone, so it is empty on the server
  const detected = useSyncExternalStore(noSubscribe, browserTimezone, () => "");
  if (!detected) {
    return <div aria-hidden="true" className="h-120 rounded-2xl bg-muted" />;
  }

  const zone =
    chosenZone ??
    timezones.find((option) => option.value === detected) ??
    timezoneOption(detected);

  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: zone.value,
      ...options,
    }).format(new Date(date));
  const time = (date: string) =>
    format(date, { hour: "numeric", minute: "2-digit" });
  // On that date, because the offset changes with daylight saving
  const offset = (date: string) =>
    format(date, { timeZoneName: "shortOffset" }).split(" ").at(-1);
  const longDate = (date: string) =>
    format(date, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const onSubmit = async (guest: GuestInput) => {
    try {
      const response = await fetch(
        bookingId ? `/api/bookings/${bookingId}` : "/api/bookings",
        {
          method: bookingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            bookingId
              ? { startTime: slot }
              : { ...guest, eventId, startTime: slot },
          ),
        },
      );
      const result = await response.json();
      if (response.ok) {
        setBooked(result);
        if (bookingId) router.refresh();
      } else if (response.status === 409) {
        // Someone was faster: go back, and load the free times again
        setSlot(undefined);
        setSlotError(result.error);
        router.refresh();
      } else {
        setError("root", { message: result.error });
      }
    } catch {
      setError("root", { message: "Something went wrong. Please try again." });
    }
  };

  if (booked) {
    return (
      <div role="status" className="rounded-2xl border p-6 sm:p-8">
        <CircleCheck aria-hidden="true" className="size-8 text-green-700" />
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">
          {bookingId ? "Your meeting is moved" : "Your meeting is booked"}
        </h2>
        <p className="mt-4 font-medium">{longDate(booked.startTime)}</p>
        <p>
          {time(booked.startTime)} to {time(booked.endTime)}
        </p>
        <p className="text-muted-foreground">
          {zone.label} ({offset(booked.startTime)})
        </p>
        {booked.isInvited ? (
          <>
            <p className="mt-4 text-muted-foreground wrap-anywhere">
              {bookingId
                ? `We sent the new time to ${getValues("email")}.`
                : `We sent a calendar invite to ${getValues("email")}. Open the email and click Yes to add it to your calendar.`}
            </p>
            {booked.meetLink && (
              <a
                href={booked.meetLink}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block font-medium underline underline-offset-4 wrap-anywhere"
              >
                {booked.meetLink.replace("https://", "")}
              </a>
            )}
          </>
        ) : (
          <>
            <p className="mt-4 text-muted-foreground">
              {bookingId
                ? `Save the new time in your calendar. We can't email ${hostName} about this, so please tell them too.`
                : "Save this time in your calendar, so you don't forget it."}
            </p>
            <a
              href={googleCalendarLink(
                `${title} with ${hostName}`,
                booked.startTime,
                booked.endTime,
              )}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ size: "lg" }), "mt-6 h-11 px-5")}
            >
              Add to Google Calendar
            </a>
          </>
        )}
        <p className="mt-6 border-t pt-4 text-sm text-muted-foreground">
          Need to change something?{" "}
          <a
            href={`/booking/${booked.id}`}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Reschedule or cancel
          </a>
        </p>
      </div>
    );
  }

  if (slot) {
    const end = new Date(
      new Date(slot).getTime() + duration * 60_000,
    ).toISOString();

    return (
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-2xl border p-6 sm:p-8"
      >
        <div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setSlot(undefined)}
            disabled={isSubmitting}
            className="-ml-2.5 h-10 text-muted-foreground"
          >
            <ArrowLeft aria-hidden="true" />
            Change time
          </Button>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            {longDate(slot)}
          </h2>
          <p className="mt-1">
            {time(slot)} to {time(end)}{" "}
            <span className="text-muted-foreground">
              {zone.label} ({offset(slot)})
            </span>
          </p>
        </div>

        {!bookingId && (
          <>
            <div className="space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                {...register("name")}
                autoComplete="name"
                autoFocus
                aria-invalid={!!errors.name}
                aria-describedby="name-error"
                className="h-11"
              />
              <p id="name-error" role="alert" className="text-sm text-destructive empty:hidden">
                {errors.name?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Your email</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby="email-error"
                className="h-11"
              />
              <p id="email-error" role="alert" className="text-sm text-destructive empty:hidden">
                {errors.email?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="additionalInfo">
                Anything {hostName} should know?{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="additionalInfo"
                {...register("additionalInfo")}
                aria-invalid={!!errors.additionalInfo}
                aria-describedby="additionalInfo-error"
                className="max-h-60 min-h-24"
              />
              <p id="additionalInfo-error" role="alert" className="text-sm text-destructive empty:hidden">
                {errors.additionalInfo?.message}
              </p>
            </div>
          </>
        )}

        {errors.root && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.message}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-11 w-full px-6 text-base sm:w-auto"
        >
          {bookingId
            ? isSubmitting
              ? "Moving..."
              : "Move meeting"
            : isSubmitting
              ? "Booking..."
              : "Book meeting"}
        </Button>
      </form>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-muted px-6 py-16 text-center">
        <CalendarX
          aria-hidden="true"
          className="size-8 text-muted-foreground"
          strokeWidth={1.5}
        />
        <h2 className="mt-4 text-lg font-semibold">No free times</h2>
        <p className="mt-1 max-w-sm text-muted-foreground">
          {hostName} has no free times in the next 30 days. Please check again
          later.
        </p>
      </div>
    );
  }

  const slotsByDate = groupByDate(slots, zone.value);
  const dates = [...slotsByDate.keys()];
  // The chosen date can disappear when the timezone or the free times change
  const date = slotsByDate.has(chosenDate) ? chosenDate : dates[0];
  const dateSlots = slotsByDate.get(date) ?? [];

  return (
    <div className="space-y-6">
      {slotError && (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {slotError}
        </p>
      )}

      <div className="grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-6">
          <DatePicker dates={dates} selected={date} onSelect={setChosenDate} />
          <div className="space-y-2">
            <Label htmlFor="timezone">Your timezone</Label>
            <TimezoneSelect
              id="timezone"
              name="timezone"
              options={timezones}
              value={zone}
              onChange={setChosenZone}
            />
          </div>
        </div>

        <div>
          <h2 className="py-1.5 font-semibold">
            {format(dateSlots[0], {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h2>
          <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 md:-mr-2 md:max-h-104 md:grid-cols-1 md:overflow-y-auto md:p-1 md:pr-2 md:[scrollbar-width:thin]">
            {dateSlots.map((start) => (
              <li key={start}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSlot(start);
                    setSlotError(undefined);
                  }}
                  className="h-11 w-full tabular-nums hover:border-foreground"
                >
                  {time(start)}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
