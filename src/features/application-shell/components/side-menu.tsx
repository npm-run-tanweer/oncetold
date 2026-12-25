import { Icon } from "@/components/icons/icon";
import { ProductName } from "@/components/layout/product-name";
import { websitePages } from "@/configuration/website-pages";

import { navigationEntries } from "../content/navigation";
import { AccountMenu } from "./account-menu";
import { NavigationLink } from "./navigation-link";
import { ProjectNavigation } from "./project-navigation";

/** The way around: pages, projects and the account. */
export function SideMenu() {
  return (
    <div className="flex h-full flex-col gap-6 px-3 pt-5 pb-3">
      <ProductName
        address={websitePages.home}
        className="mx-3 w-fit"
      />
      <nav
        aria-label="Main"
        className="-mx-3 flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto overscroll-contain px-3 pb-4"
      >
        <ul className="grid gap-0.5">
          {navigationEntries.map((entry) => (
            <li key={entry.address}>
              <NavigationLink address={entry.address}>
                <Icon of={entry.icon} />
                {entry.label}
              </NavigationLink>
            </li>
          ))}
        </ul>
        <ProjectNavigation />
      </nav>
      <AccountMenu />
    </div>
  );
}
