"use client";

import { Check } from "runeicons-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { websitePages } from "@/configuration/website-pages";
import { useSetupProgress } from "@/features/activity/hooks/use-activity";
import { useConnections } from "@/features/connections/hooks/use-connections";

import { setupTexts } from "../content/setup";

/** The way from a new account to two assistants sharing. */
export function SetupSteps() {
  const { data: connections } = useConnections();
  const { data: progress } = useSetupProgress();
  const [isNeeded, setIsNeeded] = useState(false);
  // Whoever sees the steps also sees the last one ticked.
  // On the next visit they are gone.
  if (!isNeeded && progress && !progress.hasSharedProject) {
    setIsNeeded(true);
  }
  if (!connections || !progress || !isNeeded) return null;

  const { hasSharedProject } = progress;
  const assistantCount = connections.filter(
    (connection) => connection.kind === "assistant",
  ).length;
  return (
    <section
      aria-labelledby="setup-steps"
      className="rounded-lg bg-panel p-6 sm:p-8"
    >
      <h2
        id="setup-steps"
        className="text-3xl tracking-[-0.035em]"
      >
        {setupTexts.title}
      </h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
        <SetupStep
          title={setupTexts.first.title}
          text={setupTexts.first.text}
          isDone={assistantCount > 0}
        >
          {assistantCount === 0 ? (
            <ConnectLink label={setupTexts.first.action} />
          ) : null}
        </SetupStep>
        <SetupStep
          title={setupTexts.second.title}
          text={setupTexts.second.text}
          isDone={assistantCount > 1}
        >
          {assistantCount === 1 ? (
            <ConnectLink label={setupTexts.second.action} />
          ) : null}
        </SetupStep>
        <SetupStep
          title={setupTexts.test.title}
          text={
            hasSharedProject
              ? setupTexts.test.doneText
              : setupTexts.test.text
          }
          isDone={hasSharedProject}
        >
          {!hasSharedProject && assistantCount > 1 ? (
            <p className="text-[0.9375rem] leading-relaxed">
              {setupTexts.test.example}
            </p>
          ) : null}
        </SetupStep>
      </ol>
    </section>
  );
}

function SetupStep({
  title,
  text,
  isDone,
  children,
}: {
  title: string;
  text: string;
  isDone: boolean;
  children: ReactNode;
}) {
  return (
    <li className="flex flex-col items-start gap-3">
      <span
        className={combineClassNames(
          "inline-flex size-7 items-center justify-center rounded-full border",
          isDone
            ? "border-foreground bg-foreground text-background"
            : "border-border-strong",
        )}
      >
        {isDone ? <Icon of={Check} size={16} /> : null}
        <span className="sr-only">
          {isDone ? "Done" : "Still to do"}
        </span>
      </span>
      <div className="grid gap-1">
        <h3 className="text-foreground">{title}</h3>
        <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
          {text}
        </p>
      </div>
      {children}
    </li>
  );
}

function ConnectLink({ label }: { label: string }) {
  return (
    <Button asChild size="small">
      <Link href={websitePages.connections}>{label}</Link>
    </Button>
  );
}
