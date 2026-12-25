"use client";

import { useRef } from "react";

import {
  gsap,
  MOTION_ALLOWED,
  useGSAP,
} from "@/components/motion/gsap";

import {
  FLAT_SHAPE_SIZE,
  type FlatShapeName,
  flatShapes,
} from "./flat-shapes";

/** Turns one shape into another while you scroll. */
export function ScrolledShape({
  from,
  to,
  start,
  end,
  isFirstAtRest = false,
  className,
}: {
  from: FlatShapeName;
  to: FlatShapeName;
  /** Positions as ScrollTrigger writes them. */
  start: string;
  end: string;
  /** Without motion, the first shape stays. */
  isFirstAtRest?: boolean;
  className?: string;
}) {
  const shapeReference = useRef<SVGSVGElement>(null);
  const pathReference = useRef<SVGPathElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_ALLOWED, () => {
        gsap.fromTo(
          pathReference.current,
          { morphSVG: flatShapes[from] },
          {
            morphSVG: flatShapes[to],
            ease: "none",
            scrollTrigger: {
              trigger: shapeReference.current,
              start,
              end,
              scrub: 0.4,
            },
          },
        );
      });
    },
    { dependencies: [from, to, start, end] },
  );
  return (
    <svg
      ref={shapeReference}
      aria-hidden
      viewBox={`0 0 ${FLAT_SHAPE_SIZE} ${FLAT_SHAPE_SIZE}`}
      fill="currentColor"
      className={className}
    >
      <path
        ref={pathReference}
        d={flatShapes[isFirstAtRest ? from : to]}
      />
    </svg>
  );
}
