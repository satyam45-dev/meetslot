import { TZDate } from "@date-fns/tz";
import type { AvailabilityInput } from "@/lib/zod-schemas/availability";

// Guests can book from today up to this many days ahead
export const bookingDays = 30;

const dayNames = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

const MINUTE = 60_000;

type SlotOptions = AvailabilityInput & {
  timezone: string; 
  duration: number; 
  bookings: { startTime: Date; endTime: Date }[]; 
  now: Date;
};

// Every start time a guest can book, in UTC.
// The booking page shows these, and the booking API accepts only these.
export const getSlots = ({
  days,
  timeGap,
  timezone,
  duration,
  bookings,
  now,
}: SlotOptions) => {
  const slots: Date[] = [];
  const length = duration * MINUTE;
  const earliest = now.getTime() + timeGap * MINUTE;

  // Today's date where the host is. It can differ from the date in UTC.
  const today = new TZDate(now, timezone);
  const year = today.getFullYear();
  const month = today.getMonth();

  for (let i = 0; i < bookingDays; i++) {
    const date = today.getDate() + i; // 32 January becomes 1 February
    const weekday = new Date(Date.UTC(year, month, date)).getUTCDay();
    const hours = days.find((item) => item.day === dayNames[weekday]);
    if (!hours) continue;

    // The host's clock time on this date, as an exact moment. TZDate knows the
    // offset for each date, so 9:00 AM stays 9:00 AM when clocks change.
    const toUtc = (minute: number) =>
      new TZDate(
        year,
        month,
        date,
        Math.floor(minute / 60),
        minute % 60,
        timezone,
      ).getTime();
    const dayEnd = toUtc(hours.endMinute);

    for (
      let start = toUtc(hours.startMinute);
      start + length <= dayEnd;
      start += length
    ) {
      const end = start + length;
      const isBooked = bookings.some(
        (booking) =>
          start < booking.endTime.getTime() && end > booking.startTime.getTime(),
      );
      if (start >= earliest && start > now.getTime() && !isBooked) {
        slots.push(new Date(start));
      }
    }
  }

  return slots;
};
