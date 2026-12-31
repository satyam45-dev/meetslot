import { getApiHost } from "@/lib/api-auth";
import { db } from "@/lib/prisma";
import { availabilitySchema } from "@/lib/zod-schemas/availability";

// PUT /api/availability replaces the whole week
// { "timeGap": 60, "days": [{ "day": "MONDAY", "startMinute": 540, "endMinute": 1020 }] }
export async function PUT(request: Request) {
  const { host, error } = await getApiHost();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const result = availabilitySchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const { timeGap, days } = result.data;
  // Create the first time, update after that. Prisma runs this as one
  // transaction, so if adding the new days fails, the old ones stay.
  await db.availability.upsert({
    where: { userId: host.id },
    create: { userId: host.id, timeGap, days: { create: days } },
    update: { timeGap, days: { deleteMany: {}, create: days } },
  });

  return Response.json({ timeGap, days });
}
