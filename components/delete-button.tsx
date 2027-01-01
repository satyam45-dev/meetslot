"use client";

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
import { cn } from "@/lib/utils";

type DeleteButtonProps = {
  url: string; 
  label: string;
  question: string;
  description: string;
  confirmText: string;
  cancelText?: string;
  className?: string;
  children: React.ReactNode; 
};

const DeleteButton = ({
  url,
  label,
  question,
  description,
  confirmText,
  cancelText = "Cancel",
  className,
  children,
}: DeleteButtonProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string>();

  const sendDelete = async () => {
    setIsDeleting(true);
    setError(undefined);
    try {
      const response = await fetch(url, { method: "DELETE" });
      // 404 means it's already gone, for example deleted in another tab
      if (response.ok || response.status === 404) {
        setIsOpen(false);
        router.refresh();
      } else {
        setError((await response.json()).error);
      }
    } catch {
      setError("Something went wrong. Please try again.");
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
            aria-label={label}
            title={label}
            className={cn(
              "h-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
              className,
            )}
          />
        }
      >
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-[calc(100%-2rem)] p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">
            {question}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter className="m-0 border-0 bg-transparent p-0 pt-2">
          <AlertDialogCancel className="h-10 px-4">{cancelText}</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={sendDelete}
            disabled={isDeleting}
            className="h-10 px-4"
          >
            {isDeleting ? "Please wait..." : confirmText}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteButton;
