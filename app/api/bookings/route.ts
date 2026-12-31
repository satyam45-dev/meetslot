import { getBookableEvent } from "@/lib/bookable-event";
import { db, isOverlapError } from "@/lib/prisma";
import { bookingSchema } from "@/lib/zod-schemas/booking";

const slotTaken = () =>
  Response.json(
    { error: "This time is no longer available. Please choose another one." },
    { status: 409 },
  );

// POST /api/bookings
// Guests don't sign in, so there is no login check here.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = bookingSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const { eventId, name, email, additionalInfo } = result.data;
  const event = await getBookableEvent(eventId);
  if (!event) {
    return Response.json({ error: "This event doesn't exist." }, { status: 404 });
  }

  // Never trust the time from the browser: it must be one of the free slots.
  // This blocks past times, days off and times that are already booked.
  const startTime = new Date(result.data.startTime);
  const isFree = event.slots.some(
    (slot) => slot.getTime() === startTime.getTime(),
  );
  if (!isFree) return slotTaken();

  // The length comes from the event, not from the browser
  const endTime = new Date(startTime.getTime() + event.duration * 60_000);

  try {
    await db.booking.create({
      data: {
        eventId,
        userId: event.host.id,
        name,
        email,
        additionalInfo: additionalInfo || null,
        startTime,
        endTime,
      },
    });
  } catch (error) {
    if (isOverlapError(error)) return slotTaken();
    throw error;
  }

  return Response.json({ startTime, endTime }, { status: 201 });
}
