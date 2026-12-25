"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";

import { sectionIds } from "../content/section-ids";
import {
  type StepKey,
  steps,
  stepsTexts,
} from "../content/steps";
import { StepExample } from "./step-examples";

const CURVE = [0.23, 1, 0.32, 1] as const;

/** How to use it: four steps, each with a live example. */
export function StepsSection() {
  const [openKey, setOpenKey] =
    useState<StepKey>("connect");
  const sectionKey = useId();
  return (
    <section
      id={sectionIds.steps}
      className={combineClassNames(
        sectionWidthStyle,
        "scroll-mt-0 pt-20 sm:pt-28",
      )}
    >
      <h2
        className={combineClassNames(
          sectionTitleStyle,
          "mx-auto max-w-[16ch] text-center lg:max-w-none",
        )}
      >
        {stepsTexts.title}
      </h2>
      <div className="mt-8 grid overflow-hidden rounded-xl border lg:h-[clamp(23rem,calc(100svh-18rem),30rem)] lg:grid-cols-[5fr_7fr]">
        <ol className="grid content-start lg:content-stretch lg:border-r">
          {steps.map(({ key, title, text }) => {
            const isOpen = key === openKey;
            const panelId = `${sectionKey}-${key}`;
            return (
              <li
                key={key}
                className={combineClassNames(
                  "flex flex-col not-last:border-b",
                  isOpen && "bg-panel",
                )}
              >
                <h3
                  className={combineClassNames(
                    "flex",
                    !isOpen && "flex-1",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenKey(key)}
                    className={combineClassNames(
                      "flex-1 cursor-pointer px-5 py-4 text-left text-[0.9375rem] leading-tight tracking-[-0.02em] transition-colors duration-150 focus-visible:-outline-offset-2",
                      isOpen
                        ? "lg:pb-1.5"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {title}
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="px-5 pb-4"
                >
                  <p className="max-w-[26rem] text-[0.8125rem] leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                  <div className="-mx-3 mt-6 lg:hidden">
                    <StepExample stepKey={key} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="relative hidden overflow-hidden bg-panel/60 lg:grid">
          <div
            aria-hidden
            className="runtime-grid pointer-events-none absolute inset-0"
          />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={openKey}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: CURVE }}
              className="relative w-full max-w-[34rem] self-center justify-self-center px-8 py-6"
            >
              <StepExample stepKey={openKey} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
