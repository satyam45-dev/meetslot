"use client";

import { ArrowLeft } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import BookingForm, { type BookingFormProps } from "@/components/booking-form";
import DeleteButton from "@/components/delete-button";
import { Button } from "@/components/ui/button";
import { browserTimezone } from "@/lib/timezone";

type ManageBookingProps = {
  startTime: string;
  endTime: string;
  meetLink: string | null;
  isInvited: boolean;
  hasStarted: boolean;
  form: BookingFormProps & { bookingId: string };
};

const noSubscribe = () => () => {};

const ManageBooking = ({
  startTime,
  endTime,
  meetLink,
  isInvited,
  hasStarted,
  form,
}: ManageBookingProps) => {
  const [isRescheduling, setIsRescheduling] = useState(false);

  const timeZone = useSyncExternalStore(noSubscribe, browserTimezone, () => "");
  if (!timeZone) {
    return <div aria-hidden="true" className="h-72 rounded-2xl bg-muted" />;
  }

  if (isRescheduling) {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          onClick={() => setIsRescheduling(false)}
          className="-ml-2.5 h-10 text-muted-foreground"
        >
          <ArrowLeft aria-hidden="true" />
          Back to your meeting
        </Button>
        <BookingForm {...form} />
      </div>
    );
  }

  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone, ...options }).format(
      new Date(date),
    );
  const time = (date: string) =>
    format(date, { hour: "numeric", minute: "2-digit" });

  return (
    <div className="rounded-2xl border p-6 sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight">Your meeting</h2>
      <p className="mt-4 font-medium">
        {format(startTime, {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </p>
      <p>
        {time(startTime)} to {time(endTime)}
      </p>
      <p className="text-muted-foreground">
        {timeZone.replaceAll("_", " ")} (
        {format(startTime, { timeZoneName: "shortOffset" }).split(" ").at(-1)})
      </p>
      {meetLink && (
        <a
          href={meetLink}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block font-medium underline underline-offset-4 wrap-anywhere"
        >
          {meetLink.replace("https://", "")}
        </a>
      )}

      {hasStarted ? (
        <p className="mt-6 text-muted-foreground">
          This meeting has already started, so it can&apos;t be changed.
        </p>
      ) : (
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            size="lg"
            onClick={() => setIsRescheduling(true)}
            className="h-11 px-5"
          >
            Reschedule
          </Button>
          <DeleteButton
            url={`/api/bookings/${form.bookingId}`}
            label="Cancel this meeting"
            question={`Cancel your meeting with ${form.hostName}?`}
            description={
              isInvited
                ? "It will also be removed from both Google calendars."
                : `We can't email ${form.hostName} about this, so please tell them too.`
            }
            confirmText="Cancel meeting"
            cancelText="Keep it"
            className="h-11 px-5"
          >
            Cancel meeting
          </DeleteButton>
        </div>
      )}
    </div>
  );
};

export default ManageBooking;
