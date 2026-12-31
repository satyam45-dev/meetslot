import { Suspense } from "react";
import { Show, SignInButton } from "@clerk/nextjs";
import { Outfit } from "next/font/google";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import UserMenu from "@/components/user-menu";
import { cn } from "@/lib/utils";

const outfit = Outfit({ subsets: ["latin"], weight: "600" });

const Header = () => {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-sm">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 group-has-[[data-sidebar]]/body:max-w-none sm:px-6"
      >
        <Link
          href="/"
          aria-label="MeetSlot home"
          className={cn(
            outfit.className,
            "inline-flex shrink-0 items-center text-2xl leading-none tracking-[-0.03em]",
          )}
        >
          Meetsl
          {/* The "o" is a clock */}
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="mt-[0.16em] mr-[0.03em] ml-[0.05em] h-[0.56em] w-auto"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="50" cy="50" r="41" strokeWidth="18" />
            <path d="M50 30V52L64 60" strokeWidth="11" />
          </svg>
          t
        </Link>

        <div className="flex items-center gap-2">
          <Suspense>
            <Show when="signed-out">
              <SignInButton>
                <Button variant="ghost" size="lg">
                  Sign in
                </Button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              {/* Not needed next to the sidebar. Small phones have it in the user menu. */}
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "group-has-[[data-sidebar]]/body:hidden max-[399px]:hidden",
                )}
              >
                Dashboard
              </Link>
            </Show>
          </Suspense>
          <Link
            href="/events?create=true"
            className={cn(buttonVariants({ size: "lg" }), "px-3 sm:px-4")}
          >
            Create Event
          </Link>
          <Suspense>
            <Show when="signed-in">
              {/* On big screens the sidebar shows it instead */}
              <div className="flex md:group-has-[[data-sidebar]]/body:hidden">
                <UserMenu />
              </div>
            </Show>
          </Suspense>
        </div>
      </nav>
    </header>
  );
};

export default Header;
