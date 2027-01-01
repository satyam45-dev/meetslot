import { auth, currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import ConnectCalendar from "@/components/connect-calendar";
import OnboardingForm from "@/components/onboarding-form";
import { buttonVariants } from "@/components/ui/button";
import { calendarScope, isCalendarConnected } from "@/lib/google-calendar";
import { db } from "@/lib/prisma";
import { listTimezones } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import { usernameError } from "@/lib/zod-schemas/username";


const OnboardingPage = async ({ searchParams }: PageProps<"/onboarding">) => {

  const { userId } = await auth.protect();

  const host = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (host) {
    const { step } = await searchParams;
    if (step !== "calendar") redirect("/dashboard");

    const isConnected = await isCalendarConnected(userId);
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-3xl font-semibold tracking-tight">
          {isConnected ? "You're all set" : "Add your calendar"}
        </h1>
        <p className="mt-2 mb-8 text-muted-foreground">
          {isConnected
            ? "Next, set your weekly hours and create an event."
            : "This is optional. You can also do it later from your dashboard."}
        </p>
        <ConnectCalendar isConnected={isConnected} scope={calendarScope} />
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({
              variant: isConnected ? "default" : "ghost",
              size: "lg",
            }),
            "mt-4 h-11 w-full text-base",
          )}
        >
          {isConnected ? "Go to dashboard" : "Skip for now"}
        </Link>
      </div>
    );
  }

  const user = await currentUser();
  const suggestedUsername = (user?.fullName ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 30)
    .replace(/^-|-$/g, "");
  const suggestedStatus = !suggestedUsername
    ? "idle"
    : usernameError(suggestedUsername)
      ? "invalid"
      : (await db.user.findUnique({ where: { username: suggestedUsername } }))
        ? "taken"
        : "free";

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 sm:px-6 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight">Set up your page</h1>
      <p className="mt-2 text-muted-foreground">
        Two quick things before guests can book you.
      </p>
      <OnboardingForm
        suggestedUsername={suggestedUsername}
        suggestedStatus={suggestedStatus}
        timezones={listTimezones()}
      />
    </div>
  );
};

export default OnboardingPage;
