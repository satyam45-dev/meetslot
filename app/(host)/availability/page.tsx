import { requireHost } from "@/lib/requireHost";

const AvailabilityPage = async () => {
  await requireHost();

  return <h1 className="text-2xl font-semibold tracking-tight">Availability</h1>;
};

export default AvailabilityPage;
