import type { Metadata } from "next";
import Link from "next/link";

import { SinglePageFrame } from "@/components/layout/single-page-frame";
import { Button } from "@/components/user-interface/button";
import { websitePages } from "@/configuration/website-pages";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFoundPage() {
  return (
    <SinglePageFrame
      title="Nothing lives here"
      text="The address may have a typo in it, or the page was removed."
    >
      <Button asChild size="large" variant="outline">
        <Link href={websitePages.home}>Go to Home</Link>
      </Button>
    </SinglePageFrame>
  );
}
