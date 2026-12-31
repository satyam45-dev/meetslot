import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found | MeetSlot",
};

const NotFound = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:py-32">
      <p className="text-7xl font-semibold tracking-tight sm:text-8xl">404</p>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="mt-2 text-muted-foreground">
        This page doesn&apos;t exist, or the link is wrong.
      </p>
      <Link
        href="/"
        className={cn(buttonVariants({ size: "lg" }), "mt-8 h-11 px-6 text-base")}
      >
        Go to home page
      </Link>
    </div>
  );
};

export default NotFound;
