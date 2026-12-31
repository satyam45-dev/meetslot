import { Outfit } from "next/font/google";
import Link from "next/link";
import TimezoneDemo from "@/components/timezone-demo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const outfit = Outfit({ subsets: ["latin"], weight: "600" });

const steps = [
  {
    title: "Set your weekly hours",
    text: "Choose the days and times you are free, in your own timezone. Leave a gap for lunch.",
  },
  {
    title: "Share one link",
    text: "Send it by email or chat. Your guest does not need an account.",
  },
  {
    title: "Get booked",
    text: "Your guest picks a free slot, and the meeting shows up in your list.",
  },
];

const details = [
  {
    title: "One slot, one guest",
    text: "If two people go for the same time, only the first one gets it.",
  },
  {
    title: "Clock changes handled",
    text: "When daylight saving starts or ends, 9 AM for you stays 9 AM.",
  },
  {
    title: "Only times that work",
    text: "Past and booked slots never show up on your page.",
  },
];

export default function Home() {
  return (
    <>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div>
          <h1
            className={cn(
              outfit.className,
              "text-5xl leading-[1.05] tracking-tight text-balance sm:text-6xl",
            )}
          >
            Share your hours. They pick the time.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Tell Meetslot when you are free and send one link. Guests anywhere
            see your open slots in their own timezone.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/events?create=true"
              className={cn(buttonVariants({ size: "lg" }), "h-12 px-6 text-base")}
            >
              Create Event
            </Link>
            <Link
              href="#how-it-works"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "h-12 px-5 text-base",
              )}
            >
              How it works
            </Link>
          </div>
        </div>
        <TimezoneDemo />
      </section>

      <section id="how-it-works" className="scroll-mt-16 border-t bg-muted/50">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <h2 className={cn(outfit.className, "text-3xl tracking-tight sm:text-4xl")}>
            Three steps, no back and forth
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t-2 border-foreground pt-5">
                <span className="text-sm text-muted-foreground tabular-nums">
                  Step {i + 1}
                </span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <h2
            className={cn(
              outfit.className,
              "text-3xl tracking-tight text-balance sm:text-4xl",
            )}
          >
            The tricky parts are taken care of
          </h2>
          <dl className="divide-y">
            {details.map((detail) => (
              <div
                key={detail.title}
                className="grid gap-1 py-6 first:pt-0 last:pb-0 sm:grid-cols-[13rem_1fr] sm:gap-6"
              >
                <dt className="font-semibold">{detail.title}</dt>
                <dd className="leading-relaxed text-muted-foreground">{detail.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-4 py-16 sm:px-6 sm:py-20 md:flex-row md:items-center md:justify-between">
          <h2
            className={cn(
              outfit.className,
              "text-3xl tracking-tight text-balance sm:text-4xl",
            )}
          >
            Your next meeting is one link away
          </h2>
          <Link
            href="/events?create=true"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "h-12 px-6 text-base",
            )}
          >
            Create Event
          </Link>
        </div>
      </section>
    </>
  );
}
