"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import type { PointerEvent } from "react";

import { useServiceDetails } from "@/browser/service-details";
import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { HighlightedCode } from "@/components/code/highlighted-code";
import { CopyButton } from "@/components/copy/copy-button";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { publicPages } from "@/configuration/public-pages";
import { websitePages } from "@/configuration/website-pages";
import { callsToAction } from "@/features/website-frame/content/frame-texts";

import { openingTexts } from "../content/opening";

const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

const SPOT_SPRING = {
  stiffness: 110,
  damping: 22,
  mass: 0.75,
};

const PARALLAX_SPRING = {
  stiffness: 85,
  damping: 20,
  mass: 0.9,
};

const OPACITY_SPRING = {
  stiffness: 160,
  damping: 24,
};

/**
 * Full-screen editorial serif hero with spring-physics
 * spotlight glow and parallax fluted amber curtains.
 */
export function OpeningSection() {
  const { addOn } = useServiceDetails();
  const { createAccount } = callsToAction;
  const isStill = useReducedMotion();

  const rawX = useMotionValue(50);
  const rawY = useMotionValue(35);
  const rawActive = useMotionValue(0);

  const springX = useSpring(rawX, SPOT_SPRING);
  const springY = useSpring(rawY, SPOT_SPRING);
  const spotOpacity = useSpring(rawActive, OPACITY_SPRING);

  const parallaxX = useSpring(rawX, PARALLAX_SPRING);
  const parallaxY = useSpring(rawY, PARALLAX_SPRING);

  const curtainShiftX = useTransform(
    parallaxX,
    [0, 100],
    [14, -14],
  );
  const curtainShiftY = useTransform(
    parallaxY,
    [0, 100],
    [10, -10],
  );
  const contentShiftX = useTransform(
    parallaxX,
    [0, 100],
    [-6, 6],
  );
  const contentShiftY = useTransform(
    parallaxY,
    [0, 100],
    [-4, 4],
  );

  const spotlight = useMotionTemplate`radial-gradient(560px circle at ${springX}% ${springY}%, rgba(255, 172, 100, 0.2), rgba(241, 99, 34, 0.08) 40%, transparent 72%)`;

  function trackPointer(
    event: PointerEvent<HTMLElement>,
  ): void {
    if (isStill) return;
    const box = event.currentTarget.getBoundingClientRect();
    rawX.set(
      ((event.clientX - box.left) / box.width) * 100,
    );
    rawY.set(
      ((event.clientY - box.top) / box.height) * 100,
    );
    rawActive.set(1);
  }

  function resetPointer(): void {
    rawX.set(50);
    rawY.set(35);
    rawActive.set(0);
  }

  return (
    <section
      onPointerMove={trackPointer}
      onPointerLeave={resetPointer}
      className="relative flex min-h-svh flex-col overflow-hidden border-b"
    >
      <motion.div
        aria-hidden
        style={
          isStill
            ? undefined
            : { x: curtainShiftX, y: curtainShiftY }
        }
        className="fluted-curtain pointer-events-none absolute -inset-6 will-change-transform"
      />
      <div
        aria-hidden
        className="grain-overlay pointer-events-none absolute inset-0"
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: isStill ? 0 : spotOpacity,
          background: spotlight,
        }}
      />

      <motion.div
        style={
          isStill
            ? undefined
            : { x: contentShiftX, y: contentShiftY }
        }
        className="relative mx-auto flex w-full max-w-[74rem] flex-1 flex-col items-center justify-center px-5 pt-28 pb-16 text-center will-change-transform sm:px-8 lg:px-10"
      >
        <div className="grid justify-items-center gap-5">
          <motion.div
            whileHover={
              isStill ? undefined : { y: -2, scale: 1.02 }
            }
            whileTap={isStill ? undefined : { scale: 0.98 }}
            transition={{
              type: "spring",
              stiffness: 360,
              damping: 20,
            }}
          >
            <Link
              href={publicPages.connectorReference.address}
              className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-background/60 px-3 py-1 font-mono text-[0.6875rem] tracking-[0.04em] text-foreground backdrop-blur-sm transition-[border-color,background-color] duration-200 hover:border-accent hover:bg-accent-panel/80"
            >
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-accent"
              />
              MCP connector · zero chat storage
            </Link>
          </motion.div>

          <h1 className="max-w-[16ch] font-serif text-[clamp(3.1rem,6.8vw,5.4rem)] leading-[0.98] tracking-[-0.025em]">
            {openingTexts.title.map((line, index) => (
              <span
                key={line}
                className="block overflow-hidden pb-[0.06em]"
              >
                <span
                  className={
                    index === 1
                      ? "opening-line block italic"
                      : "opening-line block"
                  }
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="max-w-[32rem] text-[0.9375rem] leading-relaxed text-muted-foreground sm:text-base">
            {openingTexts.text}
          </p>

          <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
            <motion.div
              whileHover={
                isStill ? undefined : { y: -2, scale: 1.02 }
              }
              whileTap={
                isStill ? undefined : { scale: 0.97 }
              }
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 20,
              }}
            >
              <PrimaryButton
                address={createAccount.address}
                size="large"
              >
                {createAccount.label}
              </PrimaryButton>
            </motion.div>
            {addOn ? (
              <OpeningCommand
                command={`${addOn.command} login`}
                isStill={Boolean(isStill)}
              />
            ) : (
              <motion.div
                whileHover={
                  isStill
                    ? undefined
                    : { y: -2, scale: 1.02 }
                }
                whileTap={
                  isStill ? undefined : { scale: 0.97 }
                }
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 20,
                }}
              >
                <Link
                  href={publicPages.documentation.address}
                  className="inline-flex h-10 items-center rounded-full border bg-background/70 px-4 text-sm text-foreground backdrop-blur-sm transition-colors duration-150 hover:border-border-strong hover:bg-panel"
                >
                  Read the docs
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      <div className="relative border-t bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[74rem] flex-wrap items-center justify-center gap-x-7 gap-y-2.5 px-5 py-3.5 sm:px-8 lg:justify-between lg:px-10">
          <p className="font-mono text-[0.6875rem] tracking-[0.04em] text-muted-foreground uppercase max-sm:w-full max-sm:text-center">
            {openingTexts.worksWith}
          </p>
          <ul className="contents">
            {ASSISTANT_KEYS.map((key) => (
              <motion.li
                key={key}
                whileHover={
                  isStill ? undefined : { y: -1.5 }
                }
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 22,
                }}
              >
                <Link
                  href={websitePages.publicGuide(key)}
                  className="flex items-center gap-2 rounded-md text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  <AssistantLogo
                    assistantKey={key}
                    className="size-3.5"
                  />
                  {assistants[key].name}
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function OpeningCommand({
  command,
  isStill,
}: {
  command: string;
  isStill: boolean;
}) {
  return (
    <motion.p
      whileHover={
        isStill ? undefined : { y: -2, scale: 1.02 }
      }
      transition={{
        type: "spring",
        stiffness: 380,
        damping: 20,
      }}
      className="flex h-10 items-center gap-2.5 rounded-full border bg-background/75 pr-1.5 pl-4 font-mono text-xs backdrop-blur-sm transition-colors duration-150 hover:border-border-strong"
    >
      <span>
        <span
          aria-hidden
          className="text-muted-foreground select-none"
        >
          {"$ "}
        </span>
        <HighlightedCode code={command} language="shell" />
      </span>
      <CopyButton
        text={command}
        label={openingTexts.copyCommand}
        isIconOnly
        variant="ghost"
        size="icon-small"
      />
    </motion.p>
  );
}
