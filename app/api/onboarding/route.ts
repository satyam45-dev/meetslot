import { currentUser } from "@clerk/nextjs/server";
import { db, isDuplicateError } from "@/lib/prisma";
import { onboardingSchema } from "@/lib/zod-schemas/onboarding";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });

  const email = user.primaryEmailAddress?.emailAddress;
  if (!email) {
    return Response.json(
      { error: "Your account needs an email address." },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);
  const result = onboardingSchema.safeParse(body);
  if (!result.success) {
    const issue = result.error.issues[0];
    return Response.json(
      { error: issue.message, field: issue.path[0] },
      { status: 400 },
    );
  }

  const { username, timezone } = result.data;
  try {

    await db.user.create({
      data: {
        clerkUserId: user.id,
        email,
        name: user.fullName,
        imageUrl: user.imageUrl,
        username,
        timezone,
      },
    });
  } catch (error) {
    if (!isDuplicateError(error)) throw error;

    const alreadySaved = await db.user.findUnique({
      where: { clerkUserId: user.id },
    });
    
    if (alreadySaved) return Response.json({ username: alreadySaved.username });

    const usernameTaken = await db.user.findUnique({ where: { username } });
    return Response.json(
      usernameTaken
        ? {
            error: "This username is already taken. Try another one.",
            field: "username",
          }
        : { error: "This email already belongs to another account." },
      { status: 409 },
    );
  }

  return Response.json({ username }, { status: 201 });
}
