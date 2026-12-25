"use client";

import { ChevronLeft } from "runeicons-react";
import Link from "next/link";

import { useServiceDetails } from "@/browser/service-details";
import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { Icon } from "@/components/icons/icon";
import { DocumentTitle } from "@/components/page/document-title";
import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";
import {
  type AssistantKey,
  assistants,
  CHAT_ASSISTANTS,
} from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";

import {
  addOnTexts,
  createAddOnSteps,
} from "../content/add-on-guide";
import { createGuide } from "../content/guides";
import { ConnectionStatus } from "./connection-status";
import { GuideSteps } from "./guide-steps";
import { UnreachableNotice } from "./unreachable-notice";

const CHAT_ASSISTANT_KEYS: ReadonlySet<AssistantKey> =
  new Set(CHAT_ASSISTANTS);

/** Everything needed to connect one assistant. */
export function GuidePage({
  assistantKey,
}: {
  assistantKey: AssistantKey;
}) {
  const { connectorUrl, isOnThisComputer, addOn } =
    useServiceDetails();
  const { name } = assistants[assistantKey];
  const guide = createGuide(assistantKey, connectorUrl);
  const addOnSteps =
    addOn && createAddOnSteps(assistantKey, addOn);
  const isUnreachable =
    isOnThisComputer &&
    CHAT_ASSISTANT_KEYS.has(assistantKey);
  const title = `Connect ${name}`;
  return (
    <PageBody>
      <DocumentTitle text={title} />
      <PageHeader
        above={
          <Link
            href={websitePages.connections}
            className="-ml-1 inline-flex items-center gap-1 rounded-md hover:text-foreground"
          >
            <Icon of={ChevronLeft} size={16} />
            Connections
          </Link>
        }
        title={
          <span className="inline-flex items-center gap-[0.35em]">
            <AssistantLogo
              assistantKey={assistantKey}
              className="size-[0.85em] shrink-0"
            />
            {title}
          </span>
        }
        text={guide.requirement}
      />
      {isUnreachable ? (
        <UnreachableNotice assistantKey={assistantKey} />
      ) : (
        <ConnectionStatus assistantKey={assistantKey} />
      )}
      {guide.alternative ? (
        <p className="max-w-[68ch] leading-relaxed">
          {guide.alternative}
        </p>
      ) : null}
      <GuideSteps
        steps={guide.steps}
        assistantName={name}
      />
      {guide.companyNote ? (
        <p className="max-w-[68ch] leading-relaxed text-muted-foreground">
          {guide.companyNote}
        </p>
      ) : null}
      {addOnSteps ? (
        <section className="mt-8 grid gap-8">
          <div className="grid gap-3">
            <h2 className="text-4xl leading-[1.05] tracking-[-0.035em]">
              {addOnTexts.title}
            </h2>
            <p className="max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
              {addOnTexts.text}
            </p>
          </div>
          <GuideSteps
            steps={addOnSteps}
            assistantName={name}
          />
        </section>
      ) : null}
    </PageBody>
  );
}
