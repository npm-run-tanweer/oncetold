"use client";

import {
  motion,
  useReducedMotion,
  useSpring,
} from "motion/react";
import Link from "next/link";
import {
  type PointerEvent,
  type ReactNode,
  useRef,
} from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  gsap,
  MOTION_ALLOWED,
  useGSAP,
} from "@/components/motion/gsap";

const MotionLink = motion.create(Link);

const LAYER_COLOURS = [
  "var(--violet-one)",
  "var(--violet-two)",
  "var(--violet-three)",
  "var(--violet-four)",
];

const SIZES = {
  small: "h-9 px-4 text-[0.9375rem]",
  default: "h-11 px-5 text-[0.9375rem]",
  large: "h-14 px-8 text-lg",
};

/** One layer, on its way from below the button to full. */
const LAYER_SHAPES = {
  hidden: "M0 104C25 104 75 104 100 104L100 104L0 104Z",
  rising: "M0 66C25 14 75 98 100 40L100 104L0 104Z",
  full: "M0 -4C25 -4 75 -4 100 -4L100 104L0 104Z",
};

/** How far the button follows the pointer. */
const PULL = 0.22;
const PULL_SPRING = {
  stiffness: 260,
  damping: 18,
  mass: 0.6,
};

/**
 * The website's main button. Four layers rise inside it,
 * and it leans towards the pointer.
 */
export function PrimaryButton({
  address,
  size = "default",
  className,
  onClick,
  children,
}: {
  address: string;
  size?: keyof typeof SIZES;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const linkReference = useRef<HTMLAnchorElement>(null);
  const timelineReference =
    useRef<gsap.core.Timeline>(null);
  const isStill = useReducedMotion();
  const left = useSpring(0, PULL_SPRING);
  const top = useSpring(0, PULL_SPRING);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_ALLOWED, () => {
        const timeline = gsap.timeline({ paused: true });
        const layers = gsap.utils.toArray("[data-layer]");
        for (const [index, layer] of layers.entries()) {
          timeline.to(
            layer as SVGPathElement,
            {
              keyframes: [
                {
                  attr: { d: LAYER_SHAPES.rising },
                  ease: "power2.in",
                },
                {
                  attr: { d: LAYER_SHAPES.full },
                  ease: "power2.out",
                },
              ],
              duration: 0.42,
            },
            index * 0.075,
          );
        }
        timeline.to(
          "[data-label]",
          { color: "var(--ink)", duration: 0.12 },
          0.12,
        );
        timelineReference.current = timeline;
      });
    },
    { scope: linkReference },
  );

  function fill(): void {
    timelineReference.current?.timeScale(1).play();
  }

  function empty(): void {
    timelineReference.current?.timeScale(1.7).reverse();
    left.set(0);
    top.set(0);
  }

  function lean(event: PointerEvent<HTMLElement>): void {
    if (isStill || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    left.set(
      (event.clientX - box.left - box.width / 2) * PULL,
    );
    top.set(
      (event.clientY - box.top - box.height / 2) * PULL,
    );
  }

  return (
    <MotionLink
      ref={linkReference}
      href={address}
      style={{ x: left, y: top }}
      whileTap={{ scale: 0.96 }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") fill();
      }}
      onPointerMove={lean}
      onPointerLeave={empty}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) {
          fill();
        }
      }}
      onBlur={empty}
      onClick={onClick}
      className={combineClassNames(
        "relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-foreground whitespace-nowrap text-background select-none motion-reduce:hover:bg-(--violet-four) motion-reduce:hover:text-ink",
        SIZES[size],
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 -z-10 size-full motion-reduce:hidden"
      >
        {LAYER_COLOURS.map((colour) => (
          <path
            key={colour}
            data-layer
            d={LAYER_SHAPES.hidden}
            fill={colour}
          />
        ))}
      </svg>
      <span data-label>{children}</span>
    </MotionLink>
  );
}
