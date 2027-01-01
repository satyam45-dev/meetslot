"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import CopyLinkButton from "@/components/copy-link-button";
import DeleteButton from "@/components/delete-button";
import EventDialog from "@/components/event-dialog";
import type { EventItem } from "@/components/event-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type EventCardProps = {
  event: EventItem;
  username: string;
  bookings: number;
};

const EventCard = ({ event, username, bookings }: EventCardProps) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article className="flex h-full flex-col rounded-2xl border p-6 shadow-xs">
      <h2 className="line-clamp-2 text-xl font-semibold tracking-tight wrap-anywhere">
        {event.title}
      </h2>
      <div className="mt-1.5 flex justify-between gap-4 text-sm text-muted-foreground">
        <p>
          {event.duration} min
          <span aria-hidden="true" className="mx-2 text-border">
            |
          </span>
          {event.isPrivate ? "Private" : "Public"}
        </p>
        <p>
          {bookings} {bookings === 1 ? "booking" : "bookings"}
        </p>
      </div>
      <p
        className={cn(
          "mt-5 mb-6 line-clamp-2 wrap-anywhere",
          !event.description && "text-muted-foreground",
        )}
      >
        {event.description ?? "No description"}
      </p>

      <div className="mt-auto grid grid-cols-2 gap-2 sm:flex">
        <CopyLinkButton
          path={`/${username}/${event.id}`}
          variant="outline"
          className="col-span-2 h-10 sm:w-32"
        />
        <Button
          variant="outline"
          onClick={() => setIsEditing(true)}
          aria-label={`Edit ${event.title}`}
          className="h-10 px-4"
        >
          <Pencil aria-hidden="true" />
          Edit
        </Button>
        <DeleteButton
          url={`/api/events/${event.id}`}
          label={`Delete ${event.title}`}
          question={`Delete ${event.title}?`}
          description="Its link will stop working. You can't undo this."
          confirmText="Delete event"
          className="bg-destructive px-4 text-white hover:bg-destructive/85 hover:text-white aria-expanded:bg-destructive aria-expanded:text-white"
        >
          <Trash2 aria-hidden="true" />
          Delete
        </DeleteButton>
      </div>

      <EventDialog event={event} open={isEditing} onOpenChange={setIsEditing} />
    </article>
  );
};

export default EventCard;
