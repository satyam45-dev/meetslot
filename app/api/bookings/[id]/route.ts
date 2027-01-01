import { getApiHost } from "@/lib/api-auth";
import { deleteCalendarEvent } from "@/lib/google-calendar";
import { db } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

// DELETE /api/bookings/:id cancels a meeting and frees its time.
// Only its host can do this, and only before it starts.
export async function DELETE(_request: Request, { params }: Context) {
  const { host, error } = await getApiHost();
  if (error) return error;

  const { id } = await params;
  const booking = await db.booking.findFirst({
    where: { id, userId: host.id, startTime: { gt: new Date() } },
  });
  if (!booking) {
    return Response.json(
      { error: "This meeting doesn't exist or has already started." },
      { status: 404 },
    );
  }

  if (booking.googleEventId) {
    try {
      await deleteCalendarEvent(host.clerkUserId, booking.googleEventId);
    } catch (error) {
      console.error("Could not delete the Google Calendar event", error);
      return Response.json(
        { error: "Could not remove it from Google Calendar. Please try again." },
        { status: 502 },
      );
    }
  }

  await db.booking.deleteMany({ where: { id } });
  return Response.json({ id });
}
