import { Clock } from "lucide-react";
import HostAvatar from "@/components/host-avatar";

type EventSummaryProps = {
  title: string;
  description: string | null;
  duration: number;
  hostName: string;
  hostImage: string | null;
};

const EventSummary = ({
  title,
  description,
  duration,
  hostName,
  hostImage,
}: EventSummaryProps) => (
  <div>
    <div className="flex items-center gap-3">
      <HostAvatar name={hostName} imageUrl={hostImage} className="size-10" />
      <p className="min-w-0 text-muted-foreground wrap-anywhere">{hostName}</p>
    </div>
    <h1 className="mt-5 text-3xl font-semibold tracking-tight wrap-anywhere">
      {title}
    </h1>
    <p className="mt-3 flex items-center gap-1.5 text-muted-foreground">
      <Clock aria-hidden="true" className="size-4" />
      {duration} min
    </p>
    {description && (
      <p className="mt-4 whitespace-pre-line wrap-anywhere">{description}</p>
    )}
  </div>
);

export default EventSummary;
