"use client";

import Link from "next/link";
import {
  LogOut,
  Settings2,
  UnfoldVertical,
} from "runeicons-react";

import { Icon } from "@/components/icons/icon";
import { ThemeSwitch } from "@/components/theme/theme-switch";
import { Button } from "@/components/user-interface/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/user-interface/dropdown-menu";
import { websitePages } from "@/configuration/website-pages";
import { useAccount } from "@/features/accounts/components/account-provider";
import { signOut } from "@/features/authentication/helpers/sign-out";

export function AccountMenu() {
  const { email } = useAccount();
  return (
    <div className="flex items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="min-w-0 flex-1 shrink justify-between rounded-md px-3 font-normal"
          >
            <span className="truncate">{email}</span>
            <Icon
              of={UnfoldVertical}
              size={14}
              className="text-muted-foreground"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top">
          <DropdownMenuItem asChild>
            <Link href={websitePages.settings}>
              <Icon of={Settings2} size={16} />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void signOut()}>
            <Icon of={LogOut} size={16} />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ThemeSwitch />
    </div>
  );
}
