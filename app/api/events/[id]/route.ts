import { getApiHost } from "@/lib/api-auth";
import { db } from "@/lib/prisma";
import { eventSchema } from "@/lib/zod-schemas/event";

type Context = { params: Promise<{ id: string }> };

// Same answer for "doesn't exist" and "belongs to someone else"
const notFound = () =>
  Response.json({ error: "Event not found" }, { status: 404 });

// PATCH /api/events/:id
export async function PATCH(request: Request, { params }: Context) {
  const { host, error } = await getApiHost();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const result = eventSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const { id } = await params;
  // userId in "where" stops a host from changing another host's event
  const { count } = await db.event.updateMany({
    where: { id, userId: host.id },
    data: { ...result.data, description: result.data.description || null },
  });
  if (count === 0) return notFound();

  return Response.json({ id });
}

// DELETE /api/events/:id
export async function DELETE(_request: Request, { params }: Context) {
  const { host, error } = await getApiHost();
  if (error) return error;

  const { id } = await params;
  try {
    const { count } = await db.event.deleteMany({
      where: { id, userId: host.id },
    });
    if (count === 0) return notFound();
  } catch (error) {
    // The database refuses to delete an event that has bookings
    const bookings = await db.booking.count({ where: { eventId: id } });
    if (bookings === 0) throw error;

    return Response.json(
      {
        error:
          "This event has been booked before, so it can't be deleted. You can hide it from your public page instead.",
      },
      { status: 409 },
    );
  }

  return Response.json({ id });
}
