import { cache } from "react";
import { getBusyTimes } from "./google-calendar";
import { db } from "./prisma";
import { bookingDays, getSlots } from "./slots";

export const getBookableEvent = cache(async (id: string) => {
  const now = new Date();

  const event = await db.event.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      duration: true,
      user: {
        select: {
          id: true,
          clerkUserId: true,
          name: true,
          username: true,
          imageUrl: true,
          timezone: true,
          availability: { select: { timeGap: true, days: true } },
          bookings: {
            where: { endTime: { gt: now } },
            select: { startTime: true, endTime: true },
          },
        },
      },
    },
  });
  if (!event) return null;

  const { user: host, ...details } = event;

  const until = new Date(now.getTime() + (bookingDays + 1) * 86_400_000);
  const busyTimes = host.availability
    ? await getBusyTimes(host.clerkUserId, now, until).catch((error) => {
        console.error("Could not read busy times", error);
        return [];
      })
    : [];

  const slots = host.availability
    ? getSlots({
        ...host.availability,
        timezone: host.timezone,
        duration: event.duration,
        bookings: [...host.bookings, ...busyTimes],
        now,
      })
    : [];

  return { ...details, host, slots };
});
