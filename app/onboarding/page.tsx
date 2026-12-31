import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import OnboardingForm from "@/components/onboarding-form";
import { db } from "@/lib/prisma";
import { listTimezones } from "@/lib/timezone";
import { usernameError } from "@/lib/zod-schemas/username";

const OnboardingPage = async () => {
  // Not requireHost() here: it sends new users to this page, so it would loop
  const { userId } = await auth.protect();

  const host = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (host) redirect("/dashboard");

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
