import { TZDate } from "@date-fns/tz";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { clerkClient } from "@clerk/nextjs/server";

// Lets us read, add and delete events in the host's calendar
export const calendarScope = "https://www.googleapis.com/auth/calendar.events";

const eventsUrl =
  "https://www.googleapis.com/calendar/v3/calendars/primary/events";

// Clerk keeps the host's Google token and refreshes it.
// Returns undefined if the host hasn't connected their calendar.
const getToken = async (clerkUserId: string) => {
  try {
    const client = await clerkClient();
    const { data } = await client.users.getUserOauthAccessToken(
      clerkUserId,
      "google",
    );
    return data.find((item) => item.scopes?.includes(calendarScope))?.token;
  } catch (error) {
    // 4xx: no Google account, or the host removed our access
    if (
      isClerkAPIResponseError(error) &&
      error.status < 500 &&
      error.status !== 429
    ) {
      return undefined;
    }
    throw error;
  }
};

export const isCalendarConnected = async (clerkUserId: string) => {
  try {
    return !!(await getToken(clerkUserId));
  } catch (error) {
    console.error("Could not check the calendar connection", error);
    return false;
  }
};

const callGoogle = (token: string, url: string, init?: RequestInit) =>
  fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

type GoogleTime = { dateTime?: string; date?: string };
type GoogleEvent = {
  id: string;
  start: GoogleTime;
  end: GoogleTime;
  transparency?: string;
  attendees?: { self?: boolean; responseStatus?: string }[];
};

// The times when the host is busy in Google Calendar
export const getBusyTimes = async (
  clerkUserId: string,
  from: Date,
  to: Date,
) => {
  const token = await getToken(clerkUserId);
  if (!token) return [];

  const query = new URLSearchParams({
    timeMin: from.toISOString(),
    timeMax: to.toISOString(),
    singleEvents: "true", // repeating events come as separate ones
    maxResults: "2500",
    maxAttendees: "1", // only the host's own answer
    // Only times. We don't need titles or other private details.
    fields:
      "timeZone,items(id,start,end,transparency,attendees(self,responseStatus))",
  });
  const response = await callGoogle(token, `${eventsUrl}?${query}`);
  if (!response.ok) throw new Error(`Google Calendar: ${response.status}`);
  const calendar: { timeZone: string; items?: GoogleEvent[] } =
    await response.json();

  // All-day events have only a date, so they start at midnight for the host
  const toDate = ({ dateTime, date }: GoogleTime) => {
    if (dateTime) return new Date(dateTime);
    const [year, month, day] = date!.split("-").map(Number);
    return new Date(
      new TZDate(year, month - 1, day, calendar.timeZone).getTime(),
    );
  };

  return (calendar.items ?? [])
    .filter(
      (event) =>
        event.transparency !== "transparent" && // marked as "Free"
        !event.attendees?.some(
          (guest) => guest.self && guest.responseStatus === "declined",
        ),
    )
    .map((event) => ({
      googleEventId: event.id,
      startTime: toDate(event.start),
      endTime: toDate(event.end),
    }));
};

type NewCalendarEvent = {
  clerkUserId: string;
  bookingId: string;
  title: string;
  description?: string;
  guest: { name: string; email: string };
  startTime: Date;
  endTime: Date;
};

// Adds the meeting to the host's calendar. Google emails the guest an invite.
// Returns null if the host hasn't connected their calendar.
export const createCalendarEvent = async ({
  clerkUserId,
  bookingId,
  title,
  description,
  guest,
  startTime,
  endTime,
}: NewCalendarEvent) => {
  const token = await getToken(clerkUserId);
  if (!token) return null;

  const response = await callGoogle(
    token,
    `${eventsUrl}?sendUpdates=all&conferenceDataVersion=1`,
    {
      method: "POST",
      body: JSON.stringify({
        summary: title,
        description,
        start: { dateTime: startTime.toISOString() },
        end: { dateTime: endTime.toISOString() },
        attendees: [{ email: guest.email, displayName: guest.name }],
        conferenceData: {
          createRequest: {
            requestId: bookingId,
            conferenceSolutionKey: { type: "hangoutsMeet" },
          },
        },
      }),
    },
  );
  if (!response.ok) throw new Error(`Google Calendar: ${response.status}`);

  const event: { id: string; hangoutLink?: string } = await response.json();
  return { googleEventId: event.id, meetLink: event.hangoutLink ?? null };
};

export const moveCalendarEvent = async (
  clerkUserId: string,
  googleEventId: string,
  startTime: Date,
  endTime: Date,
) => {
  const token = await getToken(clerkUserId);
  if (!token) return false;

  const response = await callGoogle(
    token,
    `${eventsUrl}/${googleEventId}?sendUpdates=all`,
    {
      method: "PATCH",
      body: JSON.stringify({
        start: { dateTime: startTime.toISOString() },
        end: { dateTime: endTime.toISOString() },
      }),
    },
  );
  if (response.status === 404 || response.status === 410) return false;
  if (!response.ok) throw new Error(`Google Calendar: ${response.status}`);
  return true;
};

// Google removes it from both calendars and emails the guest
export const deleteCalendarEvent = async (
  clerkUserId: string,
  googleEventId: string,
) => {
  const token = await getToken(clerkUserId);
  if (!token) return;

  const response = await callGoogle(
    token,
    `${eventsUrl}/${googleEventId}?sendUpdates=all`,
    { method: "DELETE" },
  );
  // 404 and 410 mean the host already deleted it in Google
  if (!response.ok && response.status !== 404 && response.status !== 410) {
    throw new Error(`Google Calendar: ${response.status}`);
  }
};
