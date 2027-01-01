import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import BookingForm from "@/components/booking-form";
import EventSummary from "@/components/event-summary";
import { getBookableEvent } from "@/lib/bookable-event";
import { listTimezones } from "@/lib/timezone";

type Props = { params: Promise<{ username: string; eventId: string }> };

const getEvent = async ({ params }: Props) => {
  const { username, eventId } = await params;
  if (!z.uuid().safeParse(eventId).success) return null;

  const event = await getBookableEvent(eventId);
  // The event must belong to the host in the link
  return event?.host.username === username.toLowerCase() ? event : null;
};

export const generateMetadata = async (props: Props): Promise<Metadata> => {
  const event = await getEvent(props);
  return { title: `${event?.title ?? "Page not found"} | MeetSlot` };
};

const EventPage = async (props: Props) => {
  const event = await getEvent(props);
  if (!event) notFound();

  // Guests don't have to sign in, but if they did, we know these already
  const user = await currentUser();

  const hostName = event.host.name ?? event.host.username;

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] lg:gap-12">
      <EventSummary
        title={event.title}
        description={event.description}
        duration={event.duration}
        hostName={hostName}
        hostImage={event.host.imageUrl}
      />

      <BookingForm
        eventId={event.id}
        title={event.title}
        hostName={hostName}
        duration={event.duration}
        slots={event.slots.map((slot) => slot.toISOString())}
        timezones={listTimezones()}
        guestName={user?.fullName ?? ""}
        guestEmail={user?.primaryEmailAddress?.emailAddress ?? ""}
      />
    </div>
  );
};

export default EventPage;
