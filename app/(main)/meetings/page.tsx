import { requireHost } from "@/lib/require-host";

const MeetingsPage = async () => {
  await requireHost();

  return <div>Meetings Content</div>;
};

export default MeetingsPage;
