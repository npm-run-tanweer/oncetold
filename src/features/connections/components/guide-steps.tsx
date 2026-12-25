import { ArrowUpRight } from "runeicons-react";
import Link from "next/link";

import { CopyField } from "@/components/copy/copy-field";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { websitePages } from "@/configuration/website-pages";

import type { GuideStep } from "../content/guide-types";
import { SessionKeyForm } from "./session-key-form";

/** Numbered steps, each with what it needs beside it. */
export function GuideSteps({
  steps,
  assistantName,
  isPublic = false,
}: {
  steps: GuideStep[];
  assistantName: string;
  /** Readers without an account can't make a key here. */
  isPublic?: boolean;
}) {
  return (
    <ol className="border-b">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="grid gap-x-12 gap-y-4 border-t py-7 lg:grid-cols-2"
        >
          <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] content-start">
            <span
              aria-hidden
              className="text-2xl leading-none text-muted-foreground"
            >
              {index + 1}
            </span>
            <div className="grid gap-1.5">
              <h3 className="text-lg leading-snug">
                {step.title}
              </h3>
              {step.text ? (
                <p className="leading-relaxed text-muted-foreground">
                  {step.text}
                </p>
              ) : null}
            </div>
          </div>
          <StepTools
            step={step}
            assistantName={assistantName}
            isPublic={isPublic}
          />
        </li>
      ))}
    </ol>
  );
}

function StepTools({
  step: { link, pastes = [], hasKeyForm = false },
  assistantName,
  isPublic,
}: {
  step: GuideStep;
  assistantName: string;
  isPublic: boolean;
}) {
  if (!link && !hasKeyForm && pastes.length === 0) {
    return null;
  }
  return (
    <div className="grid content-start gap-2 pl-10 lg:pl-0">
      {link ? (
        <Button asChild variant="outline" className="w-fit">
          <a
            href={link.address}
            target="_blank"
            rel="noreferrer"
          >
            {link.label}
            <Icon of={ArrowUpRight} size={16} />
            <span className="sr-only">
              (opens in a new tab)
            </span>
          </a>
        </Button>
      ) : null}
      {pastes.map((paste) => (
        <CopyField key={paste.text} {...paste} />
      ))}
      {hasKeyForm && isPublic ? (
        <Button asChild variant="outline" className="w-fit">
          <Link href={websitePages.signIn}>
            Sign in to make a key
          </Link>
        </Button>
      ) : null}
      {hasKeyForm && !isPublic ? (
        <SessionKeyForm assistantName={assistantName} />
      ) : null}
    </div>
  );
}
