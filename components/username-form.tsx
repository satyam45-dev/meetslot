"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import UsernameStatusIcon from "@/components/username-status-icon";
import { useUsernameCheck, usernameMessages } from "@/hooks/use-username-check";
import { cn } from "@/lib/utils";
import { usernameSchema, type UsernameInput } from "@/lib/zod-schemas/username";

type UsernameFormProps = {
  siteDomain: string;
  currentUsername: string;
};

const UsernameForm = ({ siteDomain, currentUsername }: UsernameFormProps) => {
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UsernameInput>({
    resolver: zodResolver(usernameSchema),
    defaultValues: { username: currentUsername },
  });

  const { status, setStatus, checkUsername } = useUsernameCheck(
    "idle",
    currentUsername,
  );

  // Runs only when the username passes usernameSchema
  const onSubmit = async (data: UsernameInput) => {
    setIsSaved(false);
    try {
      const response = await fetch("/api/username", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      // Someone else took this name after the green tick
      if (response.status === 409) return setStatus("taken");
      if (!response.ok) {
        setError("username", { message: result.error });
        return;
      }

      reset({ username: result.username });
      setStatus("idle");
      setIsSaved(true);
      // Load the page data again, so the link at the top changes too
      router.refresh();
    } catch {
      setError("username", { message: "Could not save. Please try again." });
    }
  };

  // Bring back the username they have now
  const cancelChange = () => {
    reset();
    checkUsername(currentUsername);
    setIsSaved(false);
  };

  const isError =
    !!errors.username || status === "invalid" || status === "taken";
  const isFree = !isError && status === "free";
  const showSaved = isSaved && !isDirty;

  const message =
    errors.username?.message ??
    usernameMessages[status] ??
    (showSaved
      ? "Username updated"
      : "Type a new username to change your link. The old link will stop working.");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        {/* A label, so clicking anywhere in the box focuses the input */}
        <label
          htmlFor="username"
          className="flex cursor-text items-baseline py-[9px] md:py-[11px] rounded-lg border border-input transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20"
        >
          <span className="max-w-[55%] shrink-0 truncate pl-3 text-base text-muted-foreground md:text-sm">
            {siteDomain}/
          </span>
          <Input
            id="username"
            {...register("username", {
              onChange: (event) => checkUsername(event.target.value),
            })}
            aria-invalid={isError}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby="username-help"
            className="h-auto border-0 py-0 pl-0.5 focus-visible:ring-0 aria-invalid:ring-0"
          />
          <span className="self-center pr-3">
            <UsernameStatusIcon
              isError={isError}
              isFree={isFree}
              isChecking={status === "checking"}
            />
          </span>
        </label>
        <p
          id="username-help"
          aria-live="polite"
          className={cn(
            "text-sm text-muted-foreground",
            (isFree || showSaved) && "text-green-700",
            isError && "text-destructive",
          )}
        >
          {message}
        </p>
      </div>

      <div className="flex gap-2">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || status !== "free"}
          className="h-11 flex-1 px-5 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 sm:flex-none"
        >
          {isSubmitting ? "Saving..." : "Update username"}
        </Button>
        {isDirty && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={cancelChange}
            disabled={isSubmitting}
            className="h-11 px-5"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default UsernameForm;
