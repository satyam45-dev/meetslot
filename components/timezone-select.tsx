"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown, Search } from "lucide-react";
import { useState } from "react";
import { toSearchText, type TimezoneOption } from "@/lib/timezone";

// "india", "new york", "uk" and "gmt+5:30" should all find something
const search = (options: TimezoneOption[], query: string) => {
  const words = toSearchText(query).trim().split(/[\s_]+/);
  const hasWholeWords = (option: TimezoneOption) => {
    const parts = option.searchText.split(/[\s/()]+/);
    return words.every((word) => parts.includes(word));
  };

  const found = options.filter((option) =>
    words.every((word) => option.searchText.includes(word)),
  );
  // Whole words first, so "india" shows India before Indiana
  return [
    ...found.filter(hasWholeWords),
    ...found.filter((option) => !hasWholeWords(option)),
  ];
};

type Props = {
  id: string;
  name: string;
  options: TimezoneOption[];
  value: TimezoneOption | null;
  onChange: (option: TimezoneOption | null) => void;
  invalid?: boolean;
  describedBy?: string;
};

const TimezoneSelect = ({
  id,
  name,
  options,
  value,
  onChange,
  invalid,
  describedBy,
}: Props) => {
  const [query, setQuery] = useState("");

  return (
    <Combobox.Root
      name={name}
      items={options}
      value={value}
      onValueChange={onChange}
      isItemEqualToValue={(a, b) => a.value === b.value}
      filteredItems={query ? search(options, query) : options}
      inputValue={query}
      onInputValueChange={setQuery}
      autoHighlight
    >
      <Combobox.Trigger
        id={id}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-lg border border-input px-2.5 text-left text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive data-popup-open:border-ring md:text-sm"
      >
        <span className="truncate">
          {value ? value.label : <span className="text-muted-foreground">Choose a timezone</span>}
        </span>
        <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
          {value?.offset}
          <ChevronDown className="size-4" />
        </span>
      </Combobox.Trigger>

      <Combobox.Portal>
        <Combobox.Positioner sideOffset={6} className="z-50">
          <Combobox.Popup
            aria-label="Choose a timezone"
            className="w-(--anchor-width) overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg outline-none"
          >
            <div className="flex items-center gap-2 border-b px-3">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <Combobox.Input
                placeholder="Search country or city"
                aria-label="Search timezones"
                className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
              />
            </div>
            <Combobox.Empty>
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                No timezone found. Try a country or a big city.
              </p>
            </Combobox.Empty>
            <Combobox.List className="max-h-[min(17rem,calc(var(--available-height)-3rem))] scroll-py-1 overflow-y-auto overscroll-contain p-1 empty:p-0">
              {(option: TimezoneOption) => (
                <Combobox.Item
                  key={option.value}
                  value={option}
                  className="flex min-h-12 cursor-default items-center gap-2 rounded-lg px-2 text-sm outline-none data-highlighted:bg-accent data-selected:font-medium"
                >
                  <span className="flex size-4 shrink-0">
                    <Combobox.ItemIndicator>
                      <Check className="size-4" />
                    </Combobox.ItemIndicator>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{option.label}</span>
                    {option.country && (
                      <span className="block truncate text-xs font-normal text-muted-foreground">
                        {option.country}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 font-normal text-muted-foreground tabular-nums">
                    {option.offset}
                  </span>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
};

export default TimezoneSelect;
