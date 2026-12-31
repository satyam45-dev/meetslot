import { auth } from "@clerk/nextjs/server";

const DashboardPage = async () => {
  await auth.protect();

  return <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>;
};

export default DashboardPage;
