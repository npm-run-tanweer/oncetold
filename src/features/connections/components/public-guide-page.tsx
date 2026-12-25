"use client";

import Link from "next/link";

import { useServiceDetails } from "@/browser/service-details";
import { AssistantTile } from "@/components/assistants/assistant-tile";
import { DottedLogo } from "@/components/assistants/dotted-logo";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import {
  type AssistantKey,
  assistants,
  CHAT_ASSISTANTS,
} from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";
import { OpeningLayer } from "@/features/website-frame/components/opening-layer";

import {
  addOnTexts,
  createAddOnSteps,
} from "../content/add-on-guide";
import { createGuide } from "../content/guides";
import { publicGuideTexts } from "../content/public-guides";
import { ASSISTANT_KEYS } from "./assistant-rows";
import { GuideSteps } from "./guide-steps";

const CHAT_ASSISTANT_KEYS: ReadonlySet<AssistantKey> =
  new Set(CHAT_ASSISTANTS);

/** One guide, for people who don't have an account yet. */
export function PublicGuidePage({
  assistantKey,
}: {
  assistantKey: AssistantKey;
}) {
  const { connectorUrl, isOnThisComputer, addOn } =
    useServiceDetails();
  const { name, colour } = assistants[assistantKey];
  const guide = createGuide(assistantKey, connectorUrl);
  const addOnSteps =
    addOn && createAddOnSteps(assistantKey, addOn);
  const isUnreachable =
    isOnThisComputer &&
    CHAT_ASSISTANT_KEYS.has(assistantKey);
  return (
    <>
      <OpeningLayer
        title={`Connect ${name}`}
        text={guide.requirement}
        picture={
          <DottedLogo
            assistantKey={assistantKey}
            colour={colour}
            className="size-full"
          />
        }
      />
      <div
        className={combineClassNames(
          sectionWidthStyle,
          "grid gap-16 pt-16 sm:pt-24",
        )}
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <PrimaryButton
            address={websitePages.signIn}
            size="large"
          >
            {publicGuideTexts.start}
          </PrimaryButton>
          <p className="max-w-[34rem] text-lg leading-snug">
            {publicGuideTexts.startText}
          </p>
        </div>
        {isUnreachable ? (
          <p className="max-w-[44rem] rounded-lg bg-panel p-5 leading-relaxed">
            {publicGuideTexts.onThisComputer(name)}
          </p>
        ) : null}
        <section className="grid gap-8">
          <h2 className={sectionTitleStyle}>
            {publicGuideTexts.steps}
          </h2>
          <GuideSteps
            isPublic
            steps={guide.steps}
            assistantName={name}
          />
          {guide.companyNote ? (
            <p className="max-w-[68ch] text-lg leading-relaxed text-muted-foreground">
              {guide.companyNote}
            </p>
          ) : null}
          {guide.alternative ? (
            <p className="max-w-[68ch] text-lg leading-relaxed text-muted-foreground">
              {guide.alternative}
            </p>
          ) : null}
        </section>
        {addOnSteps ? (
          <section className="grid gap-8">
            <div className="grid gap-4">
              <h2 className={sectionTitleStyle}>
                {addOnTexts.title}
              </h2>
              <p className="max-w-[60ch] text-lg leading-relaxed text-muted-foreground">
                {addOnTexts.text}
              </p>
            </div>
            <GuideSteps
              isPublic
              steps={addOnSteps}
              assistantName={name}
            />
          </section>
        ) : null}
        <nav
          aria-labelledby="other-guides"
          className="grid gap-6 pb-28"
        >
          <h2
            id="other-guides"
            className="text-2xl tracking-[-0.035em]"
          >
            {publicGuideTexts.others}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {ASSISTANT_KEYS.filter(
              (key) => key !== assistantKey,
            ).map((key) => (
              <li key={key}>
                <Link
                  href={websitePages.publicGuide(key)}
                  className="flex items-center gap-3 rounded-lg border py-2 pr-5 pl-2 text-lg transition-colors duration-150 hover:bg-panel"
                >
                  <AssistantTile assistantKey={key} />
                  {assistants[key].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
