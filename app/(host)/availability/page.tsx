import { auth } from "@clerk/nextjs/server";

const AvailabilityPage = async () => {
  await auth.protect();

  return <h1 className="text-2xl font-semibold tracking-tight">Availability</h1>;
};

export default AvailabilityPage;
