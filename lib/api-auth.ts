import { auth } from "@clerk/nextjs/server";
import { db } from "./prisma";

// Login checks for API routes. Pages use requireHost, which redirects;
// these return a status code for fetch to read.
//
// const { host, error } = await getApiHost();
// if (error) return error;

// Signed in, but may not have finished onboarding yet
export const getApiUser = async () => {
  const { userId } = await auth();
  if (!userId) {
    return {
      error: Response.json({ error: "Not signed in" }, { status: 401 }),
    };
  }

  return { userId };
};

// Signed in and finished onboarding
export const getApiHost = async () => {
  const { userId, error } = await getApiUser();
  if (error) return { error };

  const host = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!host) {
    return {
      error: Response.json({ error: "Finish your setup first" }, { status: 403 }),
    };
  }

  return { host };
};
