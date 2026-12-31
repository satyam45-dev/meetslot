import type { Metadata } from "next";
import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import HostAvatar from "@/components/host-avatar";
import { db } from "@/lib/prisma";
import { usernameSchema } from "@/lib/zod-schemas/username";

type Props = { params: Promise<{ username: string }> };

const getHost = cache(async (typed: string) => {
  const result = usernameSchema.safeParse({ username: typed });
  if (!result.success) return null;

  return db.user.findUnique({
    where: { username: result.data.username },
    select: {
      name: true,
      username: true,
      imageUrl: true,
      
      events: {
        where: { isPrivate: false },
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, description: true, duration: true },
      },
    },
  });
});

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const host = await getHost((await params).username);
  if (!host) return { title: "Page not found | MeetSlot" };
  return { title: `Book a meeting with ${host.name ?? host.username} | MeetSlot` };
};

const HostPage = async ({ params }: Props) => {
  const host = await getHost((await params).username);
  if (!host) notFound();

  const name = host.name ?? host.username;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <HostAvatar name={name} imageUrl={host.imageUrl} className="size-16" />
      <h1 className="mt-5 text-3xl font-semibold tracking-tight wrap-anywhere">
        {name}
      </h1>

      {host.events.length === 0 ? (
        <p className="mt-2 text-muted-foreground">
          There is nothing to book here right now.
        </p>
      ) : (
        <>
          <p className="mt-2 text-muted-foreground">
            Choose a meeting to see the free times.
          </p>
          <ul className="mt-8 divide-y overflow-hidden rounded-2xl border">
            {host.events.map((event) => (
              <li key={event.id}>
                <Link
                  href={`/${host.username}/${event.id}`}
                  className="group flex items-center gap-4 p-5 transition-colors outline-none hover:bg-muted focus-visible:bg-muted"
                >
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold tracking-tight wrap-anywhere">
                      {event.title}
                    </h2>
                    {event.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground wrap-anywhere">
                        {event.description}
                      </p>
                    )}
                    <p className="mt-2 flex items-center gap-1.5 text-sm">
                      <Clock aria-hidden="true" className="size-4" />
                      {event.duration} min
                    </p>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default HostPage;
