"use client";

import EventForm, { type EventItem } from "@/components/event-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type EventDialogProps = {
  event?: EventItem; // empty when creating a new one
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const EventDialog = ({ event, open, onOpenChange }: EventDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => onOpenChange(isOpen)}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {event ? "Edit event" : "Create event"}
          </DialogTitle>
        </DialogHeader>
        <EventForm event={event} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default EventDialog;
