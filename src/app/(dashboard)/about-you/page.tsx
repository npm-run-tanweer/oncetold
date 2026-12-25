import type { Metadata } from "next";

import { AboutYouPage } from "@/features/about-you/components/about-you-page";

export const metadata: Metadata = { title: "About you" };

export default function Page() {
  return <AboutYouPage />;
}
