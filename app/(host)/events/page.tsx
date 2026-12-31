import { requireHost } from "@/lib/requireHost";

const EventsPage = async () => {
  await requireHost();

  return <h1 className="text-2xl font-semibold tracking-tight">Events</h1>;
};

export default EventsPage;
