import { auth } from "@clerk/nextjs/server";

const EventsPage = async () => {
  await auth.protect();

  return <h1 className="text-2xl font-semibold tracking-tight">Events</h1>;
};

export default EventsPage;
