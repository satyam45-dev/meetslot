"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { eventSchema, type EventInput } from "@/lib/zod-schemas/event";

export type EventItem = Omit<EventInput, "description"> & {
  id: string;
  description: string | null;
};

type EventFormProps = {
  event?: EventItem; 
  onSaved: () => void;
};

const EventForm = ({ event, onSaved }: EventFormProps) => {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EventInput>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: event?.title ?? "",
      description: event?.description ?? "",
      duration: event?.duration ?? 30,
      isPrivate: event?.isPrivate ?? false,
    },
  });

  // Runs only when the values pass eventSchema
  const onSubmit = async (data: EventInput) => {
    try {
      const response = await fetch(
        event ? `/api/events/${event.id}` : "/api/events",
        {
          method: event ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
      );
      if (!response.ok) {
        const result = await response.json();
        setError("root", { message: result.error });
        return;
      }

      onSaved();
      // Load the page data again, so the list shows the change
      router.refresh();
    } catch {
      setError("root", { message: "Could not save. Please try again." });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6"
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            {...register("title")}
            placeholder="Intro call"
            autoComplete="off"
            aria-invalid={!!errors.title}
            aria-describedby="title-error"
            className="h-11"
          />
          <p id="title-error" role="alert" className="text-sm text-destructive empty:hidden">
            {errors.title?.message}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="duration">Length in minutes</Label>
          <Input
            id="duration"
            type="number"
            inputMode="numeric"
            {...register("duration", { valueAsNumber: true })}
            aria-invalid={!!errors.duration}
            aria-describedby="duration-error"
            className="h-11"
          />
          <p id="duration-error" role="alert" className="text-sm text-destructive empty:hidden">
            {errors.duration?.message}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">
            Description{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="description"
            {...register("description")}
            placeholder="What is this meeting about?"
            aria-invalid={!!errors.description}
            aria-describedby="description-error"
            className="max-h-60 min-h-24"
          />
          <p id="description-error" role="alert" className="text-sm text-destructive empty:hidden">
            {errors.description?.message}
          </p>
        </div>

        <Controller
          control={control}
          name="isPrivate"
          render={({ field }) => (
            <div className="flex gap-3">
              <Checkbox
                id="public"
                ref={field.ref}
                checked={!field.value}
                onCheckedChange={(checked) => field.onChange(!checked)}
                onBlur={field.onBlur}
                aria-describedby="public-help"
                className="mt-0.5"
              />
              <div className="space-y-1.5">
                <Label htmlFor="public">Show on my public page</Label>
                <p id="public-help" className="text-sm text-muted-foreground">
                  If this is off, only people with the event link can book it.
                </p>
              </div>
            </div>
          )}
        />
      </div>

      <div className="space-y-3">
        {errors.root && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.message}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-11 w-full text-base"
        >
          {isSubmitting ? "Saving..." : event ? "Save changes" : "Create event"}
        </Button>
      </div>
    </form>
  );
};

export default EventForm;
