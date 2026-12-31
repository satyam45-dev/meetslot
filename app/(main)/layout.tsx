"use client";

import { useUser } from "@clerk/nextjs";
import {
  BarChart,
  CalendarHeart,
  Clock,
  PanelLeft,
  User,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarLoader } from "react-spinners";
import UserMenu from "@/components/user-menu";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

type AppLayoutProps = {
  children: React.ReactNode;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart },
  { href: "/events", label: "Events", icon: CalendarHeart },
  { href: "/meetings", label: "Meetings", icon: User },
  { href: "/availability", label: "Availability", icon: Clock },
];

const AppLayout = ({ children }: AppLayoutProps) => {
  const { isLoaded } = useUser();
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Also matches pages inside it, like /events/123
  const activeItem = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return (
    <>
      {/* Fixed height, so the page doesn't jump when the loader goes away */}
      <div className="h-1">
        {!isLoaded && <BarLoader width="100%" color="#171717" />}
      </div>

      <div className="md:flex">
        {/* The header is 65px high and the loader line is 4px */}
        <aside
          data-sidebar
          className={cn(
            "shrink-0 pt-3 md:sticky md:top-[65px] md:flex md:h-[calc(100dvh-69px)] md:flex-col md:border-r md:transition-[width] md:duration-200 motion-reduce:transition-none",
            isCollapsed ? "md:w-[65px]" : "md:w-60",
          )}
        >
          <div className="mb-2 hidden px-3 md:block">
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? "Open sidebar" : "Close sidebar"}
              title={isCollapsed ? "Open sidebar" : "Close sidebar"}
              className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <PanelLeft aria-hidden="true" className="size-4" />
            </button>
          </div>

          <nav
            aria-label="Host pages"
            className="px-4 sm:px-6 md:flex-1 md:px-3"
          >
            {/* A row on phones, a column on bigger screens */}
            <ul className="flex justify-between gap-1 max-[359px]:flex-wrap md:flex-col">
              {navItems.map((item) => {
                const isActive = item === activeItem;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      title={isCollapsed ? item.label : undefined}
                      className={cn(
                        "flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium max-[374px]:px-1.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:px-3",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <item.icon
                        aria-hidden="true"
                        className="hidden size-4 shrink-0 md:block"
                      />
                      <span className={cn(isCollapsed && "md:sr-only")}>
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

      
          <div className="hidden min-h-15 border-t px-3 py-2 md:block">
            <UserMenu inSidebar showName={!isCollapsed} />
          </div>
        </aside>
        
        <div className="min-w-0 flex-1 px-4 py-8 sm:px-6 md:px-10 md:py-10">
          <div className="max-w-6xl">
            <h1 className="mb-6 text-3xl font-semibold tracking-tight">
              {activeItem?.label}
            </h1>
            {children}
          </div>
        </div>
      </div>
    </>
  );
};

export default AppLayout;
