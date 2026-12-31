import { requireHost } from "@/lib/require-host";

const EventsPage = async () => {
  await requireHost();

  return <div>Events Content</div>;
};

export default EventsPage;
