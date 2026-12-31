"use client";

import { UserButton } from "@clerk/nextjs";
import { CalendarDays, ChartNoAxesColumn } from "lucide-react";

// Sidebar version: picture, then name, and the whole row is the button
const wideButton = {
  elements: {
    rootBox: { width: "100%" },
    userButtonTrigger: {
      width: "100%",
      padding: "0.5rem 0.375rem",
      "&:hover": { backgroundColor: "var(--muted)" },
    },
    userButtonBox: {
      width: "100%",
      minWidth: 0,
      gap: "0.625rem",
      // Clerk puts the name first, so reverse it
      flexDirection: "row-reverse" as const,
      justifyContent: "flex-end",
    },
    userButtonOuterIdentifier: {
      paddingInlineStart: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap" as const,
    },
  },
};

type Props = { inSidebar?: boolean; showName?: boolean };

const UserMenu = ({ inSidebar = false, showName = false }: Props) => {
  return (
    <UserButton
      showName={showName}
      appearance={inSidebar ? wideButton : undefined}
    >
      <UserButton.MenuItems>
        <UserButton.Link
          label="Dashboard"
          labelIcon={<ChartNoAxesColumn size={16} />}
          href="/dashboard"
        />
        <UserButton.Link
          label="Events"
          labelIcon={<CalendarDays size={16} />}
          href="/events"
        />
        {/* Clerk's own item, listed here so it comes after Events */}
        <UserButton.Action label="manageAccount" />
      </UserButton.MenuItems>
    </UserButton>
  );
};

export default UserMenu;
