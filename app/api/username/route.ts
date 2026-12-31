import { getApiHost, getApiUser } from "@/lib/api-auth";
import { db, isDuplicateError } from "@/lib/prisma";
import { usernameSchema } from "@/lib/zod-schemas/username";

export async function GET(request: Request) {
  // Onboarding uses this too, so the host may not exist yet
  const { error } = await getApiUser();
  if (error) return error;

  const result = usernameSchema.safeParse({
    username: new URL(request.url).searchParams.get("username"),
  });
  if (!result.success) return Response.json({ available: false });

  const taken = await db.user.findUnique({
    where: { username: result.data.username },
    select: { id: true },
  });
  return Response.json({ available: !taken });
}

export async function PATCH(request: Request) {
  const { host, error } = await getApiHost();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const result = usernameSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const { username } = result.data;
  try {
    await db.user.update({ where: { id: host.id }, data: { username } });
  } catch (error) {
    if (!isDuplicateError(error)) throw error;
    return Response.json(
      { error: "This username is already taken. Try another one." },
      { status: 409 },
    );
  }

  return Response.json({ username });
}
