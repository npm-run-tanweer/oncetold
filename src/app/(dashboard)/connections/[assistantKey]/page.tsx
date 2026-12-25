import { notFound } from "next/navigation";

import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { GuidePage } from "@/features/connections/components/guide-page";

export default async function Page({
  params,
}: PageProps<"/connections/[assistantKey]">) {
  const { assistantKey } = await params;
  if (!Object.hasOwn(assistants, assistantKey)) notFound();
  return (
    <GuidePage
      assistantKey={assistantKey as AssistantKey}
    />
  );
}
