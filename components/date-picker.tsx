import { cn } from "@/lib/utils";

const DAY = 24 * 60 * 60 * 1000;

type DatePickerProps = {
  dates: string[]; 
  selected: string;
  onSelect: (date: string) => void;
};

// These are plain dates, not moments, so everything here is read as UTC
const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(date);

const DatePicker = ({ dates, selected, onSelect }: DatePickerProps) => {
  const first = new Date(dates[0]);
  const last = new Date(dates[dates.length - 1]);

  // Full weeks, from the Monday before the first date
  const monday = first.getTime() - ((first.getUTCDay() + 6) % 7) * DAY;
  const weeks = Math.floor((last.getTime() - monday) / (7 * DAY)) + 1;
  const cells = Array.from(
    { length: weeks * 7 },
    (_, index) => new Date(monday + index * DAY),
  );

  return (
    <div>
      <div
        aria-hidden="true"
        className="grid grid-cols-7 text-center text-xs text-muted-foreground"
      >
        {cells.slice(0, 7).map((date) => (
          <span key={date.getTime()} className="py-2">
            {format(date, { weekday: "short" })}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, index) => {
          const key = date.toISOString().slice(0, 10);
          const isFree = dates.includes(key);
          // Name the month where it starts
          const showMonth = index === 0 || date.getUTCDate() === 1;

          return (
            <button
              key={key}
              type="button"
              disabled={!isFree}
              aria-pressed={key === selected}
              aria-label={format(date, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
              onClick={() => onSelect(key)}
              className={cn(
                "flex h-12 flex-col items-center justify-center rounded-lg text-sm font-medium tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-14",
                isFree
                  ? "bg-muted hover:bg-foreground/15"
                  : "font-normal text-muted-foreground/60",
                key === selected &&
                  "bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              {showMonth && (
                <span className="text-[0.6875rem] leading-tight font-normal">
                  {format(date, { month: "short" })}
                </span>
              )}
              {date.getUTCDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DatePicker;
