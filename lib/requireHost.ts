import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "./prisma";

// Use this first in every host page and server action.
// Not logged in: goes to sign-in. Logged in but not set up: goes to onboarding.
export const requireHost = async () => {
  const { userId } = await auth.protect();

  const host = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!host) redirect("/onboarding");

  return host;
};
