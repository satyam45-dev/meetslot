"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Prisma } from "@/lib/generated/prisma/client";
import { db } from "@/lib/prisma";
import { isTimezone } from "@/lib/timezone";
import { usernameError } from "@/lib/username";

export type OnboardingState = {
  usernameError?: string;
  timezoneError?: string;
  error?: string;
};

// Only a hint while typing. The unique rule in the database decides on save.
export const isUsernameFree = async (username: string) => {
  await auth.protect();
  if (typeof username !== "string" || usernameError(username)) return false;
  const taken = await db.user.findUnique({
    where: { username },
    select: { id: true },
  });
  return !taken;
};

export const saveHost = async (
  _previous: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> => {
  await auth.protect();
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!user || !email) return { error: "Your account needs an email address." };

  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const timezone = String(formData.get("timezone") ?? "");

  const invalid = usernameError(username);
  if (invalid) return { usernameError: invalid };
  if (!isTimezone(timezone)) {
    return { timezoneError: "Choose a timezone from the list." };
  }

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
    // P2002 = a unique field is already used. Find out which one.
    const isDuplicate =
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002";
    if (!isDuplicate) throw error;

    const alreadySaved = await db.user.findUnique({
      where: { clerkUserId: user.id },
    });
    if (!alreadySaved) {
      const usernameTaken = await db.user.findUnique({ where: { username } });
      return usernameTaken
        ? { usernameError: "This username is already taken. Try another one." }
        : { error: "This email already belongs to another account." };
    }
  }

  // Outside try/catch, because redirect() works by throwing
  redirect("/dashboard");
};
