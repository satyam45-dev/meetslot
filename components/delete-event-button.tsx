"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type DeleteEventButtonProps = {
  id: string;
  title: string;
};

const DeleteEventButton = ({ id, title }: DeleteEventButtonProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string>();

  const deleteEvent = async () => {
    setIsDeleting(true);
    setError(undefined);
    try {
      const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
      // 404 means it's already gone, for example deleted in another tab
      if (response.ok || response.status === 404) {
        setIsOpen(false);
        router.refresh();
      } else {
        setError((await response.json()).error);
      }
    } catch {
      setError("Could not delete. Please try again.");
    }
    setIsDeleting(false);
  };

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        setError(undefined);
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            aria-label={`Delete ${title}`}
            title="Delete"
            className="size-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-[calc(100%-2rem)]">
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">
            Delete {title}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Its link will stop working. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel className="h-10 px-4">Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={deleteEvent}
            disabled={isDeleting}
            className="h-10 px-4"
          >
            {isDeleting ? "Deleting..." : "Delete event"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteEventButton;
