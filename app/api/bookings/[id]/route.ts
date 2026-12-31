import { getApiHost } from "@/lib/api-auth";
import { db } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

// DELETE /api/bookings/:id cancels a meeting and frees its time.
// Only its host can do this, and only before it starts.
export async function DELETE(_request: Request, { params }: Context) {
  const { host, error } = await getApiHost();
  if (error) return error;

  const { id } = await params;
  const { count } = await db.booking.deleteMany({
    where: { id, userId: host.id, startTime: { gt: new Date() } },
  });
  if (count === 0) {
    return Response.json(
      { error: "This meeting doesn't exist or has already started." },
      { status: 404 },
    );
  }

  return Response.json({ id });
}
