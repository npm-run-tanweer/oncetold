import Link from "next/link";

import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { sectionWidthStyle } from "@/components/page/section-styles";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { publicPages } from "@/configuration/public-pages";
import { callsToAction } from "@/features/website-frame/content/frame-texts";

import { closingTexts } from "../content/closing";

const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

/** Theme-aware editorial ember-grain CTA section. */
export function ClosingSection() {
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pb-16 sm:pb-20",
      )}
    >
      <div className="relative overflow-hidden rounded-2xl border border-accent-border bg-accent-panel px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16 dark:bg-[#120b07]">
        <div
          aria-hidden
          className="cta-curtain pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden
          className="grain-overlay pointer-events-none absolute inset-0"
        />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="grid justify-items-start gap-4">
            <p className="font-mono text-[0.6875rem] tracking-[0.06em] text-accent uppercase">
              Ready in under two minutes
            </p>
            <h2 className="max-w-[16ch] font-serif text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1.02] tracking-[-0.025em] text-foreground">
              {closingTexts.title}
            </h2>
            <p className="max-w-[29rem] text-[0.9375rem] leading-relaxed text-muted-foreground">
              {closingTexts.text}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Link
                href={callsToAction.createAccount.address}
                className="inline-flex h-10 items-center justify-center rounded-full bg-accent px-5 text-sm text-accent-foreground transition-[background-color,transform] duration-150 hover:bg-accent/90 active:scale-[0.98] dark:bg-[#f4f1ec] dark:text-[#090807] dark:hover:bg-white"
              >
                {callsToAction.createAccount.label}
              </Link>
              <Link
                href={publicPages.documentation.address}
                className="inline-flex h-10 items-center justify-center rounded-full border border-border-strong/50 bg-background/60 px-4 text-sm text-foreground backdrop-blur-sm transition-colors duration-150 hover:border-foreground/50 hover:bg-background/80 dark:border-white/20 dark:bg-black/25 dark:hover:border-white/40 dark:hover:bg-black/40"
              >
                Read the docs
              </Link>
            </div>
          </div>

          <ul className="flex flex-wrap gap-2 lg:max-w-[19rem] lg:justify-end">
            {ASSISTANT_KEYS.map((key) => (
              <li
                key={key}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs text-foreground backdrop-blur-sm dark:border-white/12 dark:bg-black/30 dark:text-[#e7e0d8]"
              >
                <AssistantLogo
                  assistantKey={key}
                  className="size-3.5"
                />
                <span>{assistants[key].name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
