"use client";

import { CalendarPlus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import EventDialog from "@/components/event-dialog";
import { Button } from "@/components/ui/button";

// The header button links to /events?create=true, so the URL decides
// if the dialog is open
const CreateEventDialog = ({ hasEvents }: { hasEvents: boolean }) => {
  const isOpen = useSearchParams().get("create") === "true";

  // Next.js keeps useSearchParams in step with this, without loading the page
  const setIsOpen = (open: boolean) =>
    window.history.replaceState(
      null,
      "",
      open ? "/events?create=true" : "/events",
    );

  return (
    <>
      {!hasEvents && (
        <div className="flex flex-col items-center rounded-2xl bg-muted px-6 py-16 text-center">
          <CalendarPlus
            aria-hidden="true"
            className="size-8 text-muted-foreground"
            strokeWidth={1.5}
          />
          <h2 className="mt-4 text-lg font-semibold">No events yet</h2>
          <p className="mt-1 max-w-sm text-muted-foreground">
            Create one, like a 30 minute call, and guests can book it.
          </p>
          <Button
            size="lg"
            onClick={() => setIsOpen(true)}
            className="mt-6 h-11 px-5"
          >
            Create event
          </Button>
        </div>
      )}
      <EventDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

export default CreateEventDialog;
