import AvailabilityForm from "@/components/availability-form";
import { db } from "@/lib/prisma";
import { requireHost } from "@/lib/require-host";

const AvailabilityPage = async () => {
  const host = await requireHost();

  const availability = await db.availability.findUnique({
    where: { userId: host.id },
    select: {
      timeGap: true,
      days: { select: { day: true, startMinute: true, endMinute: true } },
    },
  });

  return (
    <div className="space-y-6">
      <p className="-mt-4 text-muted-foreground">
        The hours guests can book you, in {host.timezone.replaceAll("_", " ")}{" "}
        time.
      </p>
      <AvailabilityForm saved={availability} />
    </div>
  );
};

export default AvailabilityPage;
