import { cache } from "react";
import { db } from "./prisma";
import { getSlots } from "./slots";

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
  const slots = host.availability
    ? getSlots({
        ...host.availability,
        timezone: host.timezone,
        duration: event.duration,
        bookings: host.bookings,
        now,
      })
    : [];

  return { ...details, host, slots };
});
