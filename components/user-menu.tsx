"use client";

import { UserButton } from "@clerk/nextjs";
import { CalendarDays } from "lucide-react";

const UserMenu = () => {
  return (
    <UserButton>
      <UserButton.MenuItems>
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
