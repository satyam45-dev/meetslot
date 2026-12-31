import { requireHost } from "@/lib/requireHost";

const DashboardPage = async () => {
  await requireHost();

  return <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>;
};

export default DashboardPage;
