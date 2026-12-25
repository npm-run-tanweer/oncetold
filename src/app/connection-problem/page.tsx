import type { Metadata } from "next";
import Link from "next/link";

import { SinglePageFrame } from "@/components/layout/single-page-frame";
import { Button } from "@/components/user-interface/button";
import { websitePages } from "@/configuration/website-pages";

export const metadata: Metadata = {
  title: "Connection problem",
};

/** Anyone can write this address, so only codes are shown. */
const ERROR_CODE = /^[a-z_]{1,60}$/i;

export default async function Page({
  searchParams,
}: PageProps<"/connection-problem">) {
  const { error } = await searchParams;
  const errorCode =
    typeof error === "string" && ERROR_CODE.test(error)
      ? error
      : null;
  return (
    <SinglePageFrame
      title="That didn't connect"
      text="Nothing was shared. Go back to your assistant, remove the connector if it is listed there, and add it once more."
    >
      <div className="grid gap-5">
        {errorCode ? (
          <p className="text-[0.9375rem] text-muted-foreground">
            If you ask for help, mention this code:{" "}
            <code className="font-mono text-foreground">
              {errorCode}
            </code>
          </p>
        ) : null}
        <Button asChild size="large" variant="outline">
          <Link href={websitePages.connections}>
            Open your connections
          </Link>
        </Button>
      </div>
    </SinglePageFrame>
  );
}
