import { getBookableEvent } from "@/lib/bookable-event";
import { deleteCalendarEvent, moveCalendarEvent } from "@/lib/google-calendar";
import { db, isOverlapError } from "@/lib/prisma";
import { rescheduleSchema } from "@/lib/zod-schemas/booking";


type Context = { params: Promise<{ id: string }> };

const findUpcoming = (id: string) =>
  db.booking.findFirst({
    where: { id, cancelledAt: null, startTime: { gt: new Date() } },
    include: { user: { select: { clerkUserId: true } } },
  });

const notFound = () =>
  Response.json(
    { error: "This meeting doesn't exist or has already started." },
    { status: 404 },
  );

const slotTaken = () =>
  Response.json(
    { error: "This time is no longer available. Please choose another one." },
    { status: 409 },
  );

// PATCH /api/bookings/:id moves a meeting to another free time
export async function PATCH(request: Request, { params }: Context) {
  const body = await request.json().catch(() => null);
  const result = rescheduleSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const { id } = await params;
  const booking = await findUpcoming(id);
  const event = booking && (await getBookableEvent(booking.eventId, id));
  if (!event) return notFound();

  const startTime = new Date(result.data.startTime);
  const isFree = event.slots.some(
    (slot) => slot.getTime() === startTime.getTime(),
  );
  if (!isFree) return slotTaken();
  const endTime = new Date(startTime.getTime() + event.duration * 60_000);

  try {
    const isInvited = await db.$transaction(
      async (tx) => {
        const { count } = await tx.booking.updateMany({
          where: { id, cancelledAt: null },
          data: { startTime, endTime },
        });
        if (count === 0) return null;
        if (!booking.googleEventId) return false;
        return moveCalendarEvent(
          booking.user.clerkUserId,
          booking.googleEventId,
          startTime,
          endTime,
        );
      },
      { timeout: 20_000 },
    );
    if (isInvited === null) return notFound();

    return Response.json({
      id,
      startTime,
      endTime,
      isInvited,
      meetLink: booking.meetLink,
    });
  } catch (error) {
    if (isOverlapError(error)) return slotTaken();
    console.error("Could not move the booking", error);
    return Response.json(
      { error: "Could not move the meeting. Please try again." },
      { status: 502 },
    );
  }
}

// DELETE /api/bookings/:id cancels a meeting and frees its time.
// The booking stays in the database, so the host can still see it.
export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  const booking = await findUpcoming(id);
  if (!booking) return notFound();

  if (booking.googleEventId) {
    try {
      await deleteCalendarEvent(booking.user.clerkUserId, booking.googleEventId);
    } catch (error) {
      console.error("Could not delete the Google Calendar event", error);
      return Response.json(
        { error: "Could not remove it from Google Calendar. Please try again." },
        { status: 502 },
      );
    }
  }

  await db.booking.updateMany({
    where: { id, cancelledAt: null },
    data: { cancelledAt: new Date() },
  });
  return Response.json({ id });
}
