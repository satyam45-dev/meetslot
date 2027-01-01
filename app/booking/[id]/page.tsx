import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import EventSummary from "@/components/event-summary";
import ManageBooking from "@/components/manage-booking";
import { getBookableEvent } from "@/lib/bookable-event";
import { db } from "@/lib/prisma";
import { listTimezones } from "@/lib/timezone";

export const metadata: Metadata = {
  title: "Your meeting | MeetSlot",
  robots: { index: false },
};

// The guest's private link. Guests have no account, so the long random
// booking id in the link is what gives them access.
const BookingPage = async ({ params }: PageProps<"/booking/[id]">) => {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const booking = await db.booking.findUnique({
    where: { id },
    select: {
      eventId: true,
      name: true,
      email: true,
      startTime: true,
      endTime: true,
      meetLink: true,
      googleEventId: true,
    },
  });
  const event = booking && (await getBookableEvent(booking.eventId, id));
  if (!event) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          This meeting was cancelled
        </h1>
        <p className="mt-2 text-muted-foreground">
          It no longer exists. To meet, book a new time with the host&apos;s
          link.
        </p>
      </div>
    );
  }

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
      <ManageBooking
        startTime={booking.startTime.toISOString()}
        endTime={booking.endTime.toISOString()}
        meetLink={booking.meetLink}
        isInvited={!!booking.googleEventId}
        hasStarted={booking.startTime <= new Date()}
        form={{
          bookingId: id,
          eventId: event.id,
          title: event.title,
          hostName,
          duration: event.duration,
          slots: event.slots.map((slot) => slot.toISOString()),
          timezones: listTimezones(),
          guestName: booking.name,
          guestEmail: booking.email,
        }}
      />
    </div>
  );
};

export default BookingPage;
