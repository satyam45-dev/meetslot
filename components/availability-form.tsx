"use client";

import { useState } from "react";
import {
  Controller,
  useForm,
  type Control,
  type ControllerProps,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  endTimeRule,
  weekDays,
  type AvailabilityInput,
} from "@/lib/zod-schemas/availability";

// The form always has 7 rows. The API only gets the open ones.
type FormValues = {
  timeGap: number;
  week: { isOpen: boolean; startMinute: number; endMinute: number }[];
};

const toFormValues = (saved: AvailabilityInput | null): FormValues => ({
  timeGap: saved?.timeGap ?? 0,
  week: weekDays.map((day, index) => {
    const hours = saved?.days.find((item) => item.day === day);
    return {
      // Nothing saved yet: suggest Monday to Friday
      isOpen: saved ? !!hours : index < 5,
      startMinute: hours?.startMinute ?? 540,
      endMinute: hours?.endMinute ?? 1020,
    };
  }),
});

const timeLabel = (minute: number) => {
  if (minute === 1440) return "Midnight";
  const hour = Math.floor(minute / 60);
  const minutes = String(minute % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
};

// Every 15 minutes, from 12:00 AM to midnight
const times = Array.from({ length: 97 }, (_, index) => ({
  value: index * 15,
  label: timeLabel(index * 15),
}));

const gaps = [
  { value: 0, label: "No minimum" },
  { value: 30, label: "30 minutes" },
  { value: 60, label: "1 hour" },
  { value: 120, label: "2 hours" },
  { value: 240, label: "4 hours" },
  { value: 1440, label: "1 day" },
  { value: 2880, label: "2 days" },
];

type SelectName =
  | "timeGap"
  | `week.${number}.startMinute`
  | `week.${number}.endMinute`;

type SelectFieldProps = Omit<
  React.ComponentProps<typeof SelectTrigger>,
  "name" | "value"
> & {
  control: Control<FormValues>;
  name: SelectName;
  rules?: ControllerProps<FormValues, SelectName>["rules"];
  options: { value: number; label: string }[];
};

// The shadcn select, connected to the form
const SelectField = ({
  control,
  name,
  rules,
  options,
  className = "",
  ...props
}: SelectFieldProps) => (
  <Controller
    control={control}
    name={name}
    rules={rules}
    render={({ field }) => (
      <Select
        items={options}
        value={field.value}
        onValueChange={field.onChange}
        inputRef={field.ref}
      >
        <SelectTrigger
          {...props}
          onBlur={field.onBlur}
          className={`min-w-0 bg-background px-3 tabular-nums data-[size=default]:h-10 ${className}`}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className="max-h-[min(18rem,var(--available-height))] min-w-0 p-1 [scrollbar-width:thin]"
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="py-2 pl-2 tabular-nums"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )}
  />
);

type AvailabilityFormProps = {
  saved: AvailabilityInput | null; 
};

const AvailabilityForm = ({ saved }: AvailabilityFormProps) => {
  const [hasSaved, setHasSaved] = useState(saved !== null);
  const [justSaved, setJustSaved] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<FormValues>({ defaultValues: toFormValues(saved) });

  const onSubmit = async (values: FormValues) => {
    const body: AvailabilityInput = {
      timeGap: values.timeGap,
      days: values.week.flatMap(({ isOpen, startMinute, endMinute }, index) =>
        isOpen ? [{ day: weekDays[index], startMinute, endMinute }] : [],
      ),
    };

    try {
      const response = await fetch("/api/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const result = await response.json();
        setError("root", { message: result.error });
        return;
      }

      // These are the saved values now, so Cancel comes back to them
      reset(values);
      setHasSaved(true);
      setJustSaved(true);
    } catch {
      setError("root", { message: "Could not save. Please try again." });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-2xl space-y-6"
    >
      <ul className="divide-y rounded-2xl border">
        {weekDays.map((day, index) => {
          const name = day[0] + day.slice(1).toLowerCase();
          const error = errors.week?.[index]?.endMinute;

          return (
            <li key={day} className="px-5 py-3">
              <Controller
                control={control}
                name={`week.${index}.isOpen`}
                render={({ field }) => (
                  <div className="flex min-h-10 flex-col justify-center gap-x-4 gap-y-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        id={day}
                        ref={field.ref}
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        onBlur={field.onBlur}
                      />
                      <Label htmlFor={day} className="py-2">
                        {name}
                      </Label>
                      {!field.value && (
                        <span className="ml-auto text-sm text-muted-foreground sm:hidden">
                          Unavailable
                        </span>
                      )}
                    </div>
                    {field.value ? (
                      <div className="flex items-center gap-2">
                        <SelectField
                          control={control}
                          name={`week.${index}.startMinute`}
                          rules={{ deps: `week.${index}.endMinute` }}
                          options={times.slice(0, -1)}
                          aria-label={`${name} start time`}
                          className="flex-1 sm:w-32 sm:flex-none"
                        />
                        <span className="text-sm text-muted-foreground">
                          to
                        </span>
                        <SelectField
                          control={control}
                          name={`week.${index}.endMinute`}
                          rules={{
                            validate: (end, { week }) =>
                              !week[index].isOpen ||
                              Number(end) > week[index].startMinute ||
                              endTimeRule,
                          }}
                          options={times.slice(1)}
                          aria-label={`${name} end time`}
                          aria-invalid={!!error}
                          aria-describedby={`${day}-error`}
                          className="flex-1 sm:w-32 sm:flex-none"
                        />
                      </div>
                    ) : (
                      <span className="hidden text-sm text-muted-foreground sm:inline">
                        Unavailable
                      </span>
                    )}
                  </div>
                )}
              />
              <p
                id={`${day}-error`}
                role="alert"
                className="mt-1 text-sm text-destructive empty:hidden sm:text-right"
              >
                {error?.message}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Label htmlFor="time-gap">Minimum notice</Label>
          <p id="time-gap-help" className="text-sm text-muted-foreground">
            Guests can&apos;t book a time that starts sooner than this.
          </p>
        </div>
        <SelectField
          control={control}
          name="timeGap"
          options={gaps}
          id="time-gap"
          aria-describedby="time-gap-help"
          className="w-full sm:w-40"
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || (hasSaved && !isDirty)}
          className="h-11 px-5 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
        >
          {isSubmitting ? "Saving..." : "Save hours"}
        </Button>
        {isDirty && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => {
              reset();
              setJustSaved(false);
            }}
            disabled={isSubmitting}
            className="h-11 px-5"
          >
            Cancel
          </Button>
        )}
        <p
          role="status"
          className={`text-sm ${errors.root ? "text-destructive" : "text-muted-foreground"}`}
        >
          {errors.root?.message ??
            (!hasSaved
              ? "Not saved yet. Guests can book you after you save."
              : justSaved && !isDirty
                ? "Hours saved"
                : "")}
        </p>
      </div>
    </form>
  );
};

export default AvailabilityForm;
