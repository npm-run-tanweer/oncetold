import {
  Activity,
  ArrowLeftRight,
  CircleUser,
  House,
  type IconComponent,
  Import,
  Search,
} from "runeicons-react";

import { websitePages } from "@/configuration/website-pages";

interface NavigationEntry {
  label: string;
  address: string;
  icon: IconComponent;
}

export const navigationEntries: NavigationEntry[] = [
  {
    label: "Home",
    address: websitePages.home,
    icon: House,
  },
  {
    label: "Search",
    address: websitePages.search,
    icon: Search,
  },
  {
    label: "About you",
    address: websitePages.aboutYou,
    icon: CircleUser,
  },
  {
    label: "Connections",
    address: websitePages.connections,
    icon: ArrowLeftRight,
  },
  {
    label: "Import",
    address: websitePages.import,
    icon: Import,
  },
  {
    label: "Activity",
    address: websitePages.activity,
    icon: Activity,
  },
];
