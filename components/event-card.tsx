"use client";

import { EyeOff, Pencil } from "lucide-react";
import { useState } from "react";
import CopyLinkButton from "@/components/copy-link-button";
import DeleteEventButton from "@/components/delete-event-button";
import EventDialog from "@/components/event-dialog";
import type { EventItem } from "@/components/event-form";
import { Button } from "@/components/ui/button";

type EventCardProps = {
  event: EventItem;
  username: string;
};

const EventCard = ({ event, username }: EventCardProps) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article className="flex h-full flex-col rounded-2xl border transition-colors hover:border-foreground/25">
      <div className="flex flex-1 gap-4 p-5">
        <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-muted">
          <span className="text-lg leading-tight font-semibold tabular-nums">
            {event.duration}
          </span>
          <span className="text-xs text-muted-foreground">min</span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-lg leading-snug font-semibold tracking-tight wrap-anywhere">
            {event.title}
          </h2>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground wrap-anywhere">
            {event.description ?? "No description"}
          </p>
          {event.isPrivate && (
            <p className="mt-2 flex items-center gap-1.5 text-sm">
              <EyeOff aria-hidden="true" className="size-4" />
              Link only
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 border-t px-5 py-3">
        <CopyLinkButton
          path={`/${username}/${event.id}`}
          variant="outline"
          className="mr-auto h-10 w-32"
        />
        <Button
          variant="ghost"
          onClick={() => setIsEditing(true)}
          aria-label={`Edit ${event.title}`}
          title="Edit"
          className="size-10 text-muted-foreground"
        >
          <Pencil aria-hidden="true" />
        </Button>
        <DeleteEventButton id={event.id} title={event.title} />
      </div>

      <EventDialog event={event} open={isEditing} onOpenChange={setIsEditing} />
    </article>
  );
};

export default EventCard;
