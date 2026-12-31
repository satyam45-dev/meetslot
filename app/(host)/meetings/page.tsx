import { requireHost } from "@/lib/requireHost";

const MeetingsPage = async () => {
  await requireHost();

  return <h1 className="text-2xl font-semibold tracking-tight">Meetings</h1>;
};

export default MeetingsPage;
