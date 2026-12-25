"use client";

import { useRef } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  gsap,
  MOTION_ALLOWED,
  useGSAP,
} from "@/components/motion/gsap";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import {
  BRAND_MARK_QUARTERS,
  BRAND_MARK_TOLD,
} from "@/configuration/brand";
import { callsToAction } from "@/features/website-frame/content/frame-texts";

import { closingTexts } from "../content/closing";

/** Four separate speech bubbles, in the logo's box. */
const BUBBLES = [
  "M-6 -5H4A2 2 0 0 1 6 -3V1A2 2 0 0 1 4 3H-1L-4 6V3H-6A2 2 0 0 1 -8 1V-3A2 2 0 0 1 -6 -5Z",
  "M19 -4H29A2 2 0 0 1 31 -2V2A2 2 0 0 1 29 4H28V7L25 4H19A2 2 0 0 1 17 2V-2A2 2 0 0 1 19 -4Z",
  "M20 17H30A2 2 0 0 1 32 19V23A2 2 0 0 1 30 25H25L22 28V25H20A2 2 0 0 1 18 23V19A2 2 0 0 1 20 17Z",
  "M-8 16H2A2 2 0 0 1 4 18V22A2 2 0 0 1 2 24H1V27L-2 24H-8A2 2 0 0 1 -10 22V18A2 2 0 0 1 -8 16Z",
];

const PIECES = [...BRAND_MARK_QUARTERS, BRAND_MARK_TOLD];

/** Four chats become one: our logo, while you scroll. */
export function ClosingSection() {
  const sectionReference = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_ALLOWED, () => {
        const timeline = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 1 },
          scrollTrigger: {
            trigger: sectionReference.current,
            start: "top 65%",
            end: "bottom bottom",
            scrub: 0.5,
          },
        });
        const pieces = gsap.utils.toArray<SVGPathElement>(
          "[data-closing-piece]",
        );
        for (const [index, piece] of pieces.entries()) {
          timeline.fromTo(
            piece,
            { morphSVG: BUBBLES[index] ?? "" },
            { morphSVG: PIECES[index] ?? "" },
            index * 0.12,
          );
        }
      });
    },
    { scope: sectionReference },
  );
  return (
    <section
      ref={sectionReference}
      className={combineClassNames(
        sectionWidthStyle,
        "pb-6 sm:pb-10",
      )}
    >
      <div className="grid items-center gap-14 overflow-hidden rounded-xl border border-accent-border bg-accent-panel p-6 py-12 sm:p-12 lg:grid-cols-[6fr_5fr] lg:gap-16 lg:p-20">
        <svg
          aria-hidden
          viewBox="-11 -6 44 36"
          className="w-full overflow-visible lg:order-last"
        >
          {PIECES.map((path) => (
            <path
              key={path}
              data-closing-piece
              d={path}
              className={
                path === BRAND_MARK_TOLD
                  ? "fill-accent"
                  : "fill-foreground"
              }
            />
          ))}
        </svg>
        <div className="grid justify-items-start gap-7">
          <h2 className="max-w-[13ch] text-[clamp(2.5rem,5vw,4.75rem)] leading-none tracking-[-0.05em]">
            {closingTexts.title}
          </h2>
          <p className="max-w-[30rem] text-lg leading-relaxed text-muted-foreground">
            {closingTexts.text}
          </p>
          <PrimaryButton
            address={callsToAction.createAccount.address}
            size="large"
          >
            {callsToAction.createAccount.label}
          </PrimaryButton>
        </div>
      </div>
    </section>
  );
}
