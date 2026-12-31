import { requireHost } from "@/lib/require-host";

const AvailabilityPage = async () => {
  await requireHost();

  return <div>Availability Content</div>;
};

export default AvailabilityPage;
