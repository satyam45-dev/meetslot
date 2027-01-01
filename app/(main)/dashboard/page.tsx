import { headers } from "next/headers";
import { CalendarDays, ExternalLink } from "lucide-react";
import ConnectCalendar from "@/components/connect-calendar";
import CopyLinkButton from "@/components/copy-link-button";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import UsernameForm from "@/components/username-form";
import { calendarScope, isCalendarConnected } from "@/lib/google-calendar";
import { db } from "@/lib/prisma";
import { requireHost } from "@/lib/require-host";
import { cn } from "@/lib/utils";

const DashboardPage = async () => {
  const host = await requireHost();

  const siteDomain = (await headers()).get("host") ?? "";

  const [meetings, isConnected] = await Promise.all([
    db.booking.findMany({
      where: {
        userId: host.id,
        cancelledAt: null,
        endTime: { gt: new Date() },
      },
      orderBy: { startTime: "asc" },
      take: 5,
      select: {
        id: true,
        name: true,
        startTime: true,
        endTime: true,
        event: { select: { title: true } },
      },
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

  return (
    <div className="space-y-6">
      <p className="-mt-4 text-muted-foreground">
        Welcome, {host.name ?? host.username}
      </p>

      <section className="flex flex-col gap-6 rounded-2xl bg-muted p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm text-muted-foreground">Your booking link</h2>
          <p className="mt-2 text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">
            <span className="text-muted-foreground">{siteDomain}/</span>
            {host.username}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <a
            href={`/${host.username}`}
            target="_blank"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 px-5",
            )}
          >
            <ExternalLink aria-hidden="true" />
            View page
          </a>
          <CopyLinkButton path={`/${host.username}`} className="h-11 px-5 sm:w-36" />
        </div>
      </section>

      <ConnectCalendar isConnected={isConnected} scope={calendarScope} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming meetings</CardTitle>
            <CardDescription>
              Times are in {host.timezone.replaceAll("_", " ")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {meetings.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                <CalendarDays
                  aria-hidden="true"
                  className="size-8 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <p className="mt-4 font-medium">No meetings yet</p>
                <p className="mt-1 text-muted-foreground">
                  Share your link, and bookings will show up here.
                </p>
              </div>
            ) : (
              <ul className="divide-y">
                {meetings.map((meeting) => (
                  <li
                    key={meeting.id}
                    className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-muted">
                      <span className="text-xs text-muted-foreground">
                        {format(meeting.startTime, { month: "short" })}
                      </span>
                      <span className="text-base leading-tight font-semibold">
                        {format(meeting.startTime, { day: "numeric" })}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {meeting.event.title} with {meeting.name}
                      </p>
                      <p className="text-muted-foreground">
                        {format(meeting.startTime, { weekday: "long" })},{" "}
                        {time(meeting.startTime)} to {time(meeting.endTime)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change your link</CardTitle>
          </CardHeader>
          <CardContent>
            <UsernameForm
              siteDomain={siteDomain}
              currentUsername={host.username}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
