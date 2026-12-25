"use client";

import Link from "next/link";

import { useServiceDetails } from "@/browser/service-details";
import { CopyField } from "@/components/copy/copy-field";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTextStyle,
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { publicPages } from "@/configuration/public-pages";
import { NextPage } from "@/features/website-frame/components/next-page";

import { assistantsPageTexts } from "../content/public-guides";
import { AssistantRows } from "./assistant-rows";
import { AssistantsOpening } from "./assistants-opening";

/** All guides, and what to do without a connection. */
export function PublicAssistantsPage() {
  const { connectorUrl } = useServiceDetails();
  const { withoutConnection, otherApps } =
    assistantsPageTexts;
  return (
    <>
      <AssistantsOpening />
      <section
        aria-label={publicPages.assistants.name}
        className={combineClassNames(
          sectionWidthStyle,
          "pt-24 sm:pt-36",
        )}
      >
        <AssistantRows hasDetails />
        <p className="max-w-[44rem] pt-5 text-muted-foreground">
          {assistantsPageTexts.checkedOn}
        </p>
      </section>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "grid gap-10 pt-28 sm:pt-40",
        )}
      >
        <div className="grid gap-5">
          <h2 className={sectionTitleStyle}>
            {withoutConnection.title}
          </h2>
          <p className={sectionTextStyle}>
            {withoutConnection.text}
          </p>
        </div>
        <ol className="grid gap-x-10 gap-y-8 md:grid-cols-3">
          {withoutConnection.steps.map(
            ({ title, text }) => (
              <li
                key={title}
                className="grid content-start gap-2 border-t pt-5"
              >
                <h3 className="text-xl tracking-[-0.03em]">
                  {title}
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </li>
            ),
          )}
        </ol>
      </section>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "pt-28 sm:pt-40",
        )}
      >
        <div className="grid gap-8 rounded-xl bg-panel p-6 sm:p-10 lg:grid-cols-2 lg:items-center lg:gap-16 lg:p-14">
          <div className="grid gap-4">
            <h2 className="text-4xl tracking-[-0.045em] sm:text-5xl">
              {otherApps.title}
            </h2>
            <p className={sectionTextStyle}>
              {otherApps.text}
            </p>
          </div>
          <div className="grid gap-4">
            <CopyField
              text={connectorUrl}
              label={otherApps.copyAddress}
            />
            <Link
              href={publicPages.connectorReference.address}
              className="w-fit rounded-sm underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
            >
              {otherApps.reference}
            </Link>
          </div>
        </div>
      </section>
      <NextPage pageKey="assistants" />
    </>
  );
}
