import { CalendarDays } from "lucide-react";
import CopyLinkButton from "@/components/copy-link-button";
import DeleteButton from "@/components/delete-button";
import { isCalendarConnected } from "@/lib/google-calendar";
import { db } from "@/lib/prisma";
import { requireHost } from "@/lib/require-host";

const MeetingsPage = async () => {
  const host = await requireHost();

  const now = new Date();
  const select = {
    id: true,
    name: true,
    email: true,
    additionalInfo: true,
    startTime: true,
    endTime: true,
    meetLink: true,
    googleEventId: true,
    cancelledAt: true,
    event: { select: { title: true } },
  };
  const [upcoming, past, cancelled, isConnected] = await Promise.all([
    db.booking.findMany({
      where: { userId: host.id, cancelledAt: null, endTime: { gt: now } },
      orderBy: { startTime: "asc" },
      select,
    }),
    db.booking.findMany({
      where: { userId: host.id, cancelledAt: null, endTime: { lte: now } },
      orderBy: { startTime: "desc" },
      take: 20,
      select,
    }),
    db.booking.findMany({
      where: { userId: host.id, cancelledAt: { not: null } },
      orderBy: { cancelledAt: "desc" },
      take: 20,
      select,
    }),
    isCalendarConnected(host.clerkUserId),
  ]);

  const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: host.timezone,
      ...options,
    }).format(date);
  const time = (date: Date) =>
    format(date, { hour: "numeric", minute: "2-digit" });

  const showMeetings = (meetings: typeof upcoming) => (
    <ul className="divide-y rounded-2xl border">
      {meetings.map((meeting) => (
        <li
          key={meeting.id}
          className="flex flex-col gap-x-6 gap-y-3 p-5 sm:flex-row sm:items-start"
        >
          <div className="shrink-0 sm:w-52">
            <p className="font-medium">
              {format(meeting.startTime, {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <p className="text-sm text-muted-foreground">
              {time(meeting.startTime)} to {time(meeting.endTime)}
            </p>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium wrap-anywhere">
              {meeting.event.title} with {meeting.name}
            </p>
            <a
              href={`mailto:${meeting.email}`}
              className="text-sm text-muted-foreground underline-offset-4 wrap-anywhere hover:underline"
            >
              {meeting.email}
            </a>
            {meeting.meetLink && !meeting.cancelledAt && meeting.endTime > now && (
              <a
                href={meeting.meetLink}
                target="_blank"
                rel="noreferrer"
                className="mt-1 block w-fit text-sm font-medium underline underline-offset-4"
              >
                Join with Google Meet
              </a>
            )}
            {meeting.additionalInfo && (
              <p className="mt-2 text-sm whitespace-pre-line wrap-anywhere">
                {meeting.additionalInfo}
              </p>
            )}
          </div>
          {meeting.cancelledAt && (
            <span className="self-start rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
              Cancelled
            </span>
          )}
          {!meeting.cancelledAt && meeting.startTime > now && (
            <DeleteButton
              url={`/api/bookings/${meeting.id}`}
              label={`Cancel the meeting with ${meeting.name}`}
              question={`Cancel the meeting with ${meeting.name}?`}
              description={
                isConnected && meeting.googleEventId
                  ? `Google will remove it from both calendars and email ${meeting.name}. Other guests can book this time again.`
                  : `Other guests can book this time again. We can't email ${meeting.name} about this, so please tell them at ${meeting.email}.`
              }
              confirmText="Cancel meeting"
              cancelText="Keep it"
              className="-ml-3 self-start px-3 sm:ml-0"
            >
              Cancel
            </DeleteButton>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="space-y-8">
      <p className="-mt-4 text-muted-foreground">
        Times are in {host.timezone.replaceAll("_", " ")}.
      </p>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Upcoming</h2>
        {upcoming.length > 0 ? (
          showMeetings(upcoming)
        ) : (
          <div className="flex flex-col items-center rounded-2xl bg-muted px-6 py-12 text-center">
            <CalendarDays
              aria-hidden="true"
              className="size-8 text-muted-foreground"
              strokeWidth={1.5}
            />
            <p className="mt-4 mb-6 max-w-sm text-muted-foreground">
              No upcoming meetings. Share your link so guests can book you.
            </p>
            <CopyLinkButton path={`/${host.username}`} />
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Past</h2>
          {showMeetings(past)}
        </section>
      )}

      {cancelled.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Cancelled</h2>
          {showMeetings(cancelled)}
        </section>
      )}
    </div>
  );
};

export default MeetingsPage;
