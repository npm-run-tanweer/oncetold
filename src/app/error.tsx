"use client";

import { SinglePageFrame } from "@/components/layout/single-page-frame";
import { Button } from "@/components/user-interface/button";

export default function ErrorPage({
  retry,
}: {
  retry: () => void;
}) {
  return (
    <SinglePageFrame
      title="This page didn't load"
      text="Something went wrong on our side. What you have saved is still there."
    >
      <Button size="large" onClick={retry}>
        Try again
      </Button>
    </SinglePageFrame>
  );
}
