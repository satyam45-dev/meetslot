import { auth } from "@clerk/nextjs/server";

const MeetingsPage = async () => {
  await auth.protect();

  return <h1 className="text-2xl font-semibold tracking-tight">Meetings</h1>;
};

export default MeetingsPage;
