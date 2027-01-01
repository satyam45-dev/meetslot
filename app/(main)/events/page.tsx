import CreateEventDialog from "@/components/create-event-dialog";
import EventCard from "@/components/event-card";
import { db } from "@/lib/prisma";
import { requireHost } from "@/lib/require-host";

const EventsPage = async () => {
  const host = await requireHost();

  const events = await db.event.findMany({
    where: { userId: host.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      duration: true,
      isPrivate: true,
      _count: { select: { bookings: { where: { cancelledAt: null } } } },
    },
  });

  return (
    <div className="space-y-6">
      <p className="-mt-4 text-muted-foreground">
        The meetings guests can book with you.
      </p>

      <CreateEventDialog hasEvents={events.length > 0} />

      {events.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-4">
          {events.map(({ _count, ...event }) => (
            <li key={event.id}>
              <EventCard
                event={event}
                username={host.username}
                bookings={_count.bookings}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default EventsPage;
