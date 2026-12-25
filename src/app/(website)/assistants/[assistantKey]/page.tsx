import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { PublicGuidePage } from "@/features/connections/components/public-guide-page";
import { createGuideMetadata } from "@/features/sharing/helpers/create-page-metadata";

type GuideAddress = PageProps<"/assistants/[assistantKey]">;

export async function generateMetadata({
  params,
}: GuideAddress): Promise<Metadata> {
  const { assistantKey } = await params;
  return createGuideMetadata(
    requireAssistant(assistantKey),
  );
}

export default async function Page({
  params,
}: GuideAddress) {
  const { assistantKey } = await params;
  return (
    <PublicGuidePage
      assistantKey={requireAssistant(assistantKey)}
    />
  );
}

function requireAssistant(key: string): AssistantKey {
  if (!Object.hasOwn(assistants, key)) notFound();
  return key as AssistantKey;
}
