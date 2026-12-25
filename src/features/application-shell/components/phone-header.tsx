"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search } from "runeicons-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";

import { Icon } from "@/components/icons/icon";
import { ProductName } from "@/components/layout/product-name";
import { Button } from "@/components/user-interface/button";
import { overlayStyle } from "@/components/user-interface/dialog-styles";
import { websitePages } from "@/configuration/website-pages";

import { SideMenu } from "./side-menu";

/** On small screens the side menu opens from the edge. */
export function PhoneHeader() {
  // The menu belongs to the page it was opened on, so it
  // closes with every step to another page.
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(
    null,
  );
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b bg-background px-5 sm:px-8 lg:hidden">
      <ProductName address={websitePages.home} />
      <div className="-mr-2.5 flex">
        <Button asChild variant="ghost" size="icon">
          <Link
            href={websitePages.search}
            aria-label="Search"
          >
            <Icon of={Search} size={20} />
          </Link>
        </Button>
        <DialogPrimitive.Root
          open={openedAt === pathname}
          onOpenChange={(isOpen) =>
            setOpenedAt(isOpen ? pathname : null)
          }
        >
          <DialogPrimitive.Trigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open the menu"
            >
              <Icon of={Menu} size={20} />
            </Button>
          </DialogPrimitive.Trigger>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay
              className={overlayStyle}
            />
            <DialogPrimitive.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-50 w-[min(20rem,86vw)] bg-panel duration-300 ease-out outline-none data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
              onClick={(event) => {
                const { target } = event;
                if (
                  target instanceof Element &&
                  target.closest("a")
                ) {
                  setOpenedAt(null);
                }
              }}
            >
              <DialogPrimitive.Title className="sr-only">
                Menu
              </DialogPrimitive.Title>
              <SideMenu />
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      </div>
    </header>
  );
}
