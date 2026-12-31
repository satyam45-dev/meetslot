import { getApiHost } from "@/lib/api-auth";
import { db } from "@/lib/prisma";
import { eventSchema } from "@/lib/zod-schemas/event";

// POST /api/events
// { "title": "Intro call", "description": "", "duration": 30, "isPrivate": false }
export async function POST(request: Request) {
  const { host, error } = await getApiHost();
  if (error) return error;

  // If the body is not JSON, null fails the check below
  const body = await request.json().catch(() => null);
  const result = eventSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const event = await db.event.create({
    // userId comes from the login, never from the request
    data: {
      ...result.data,
      description: result.data.description || null,
      userId: host.id,
    },
    select: { id: true },
  });

  return Response.json(event, { status: 201 });
}
