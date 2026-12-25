"use client";

import { useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import { gsap, useGSAP } from "@/components/motion/gsap";

import {
  FLAT_SHAPE_SIZE,
  type FlatShapeName,
  flatShapes,
} from "./flat-shapes";

const SECONDS = 0.55;

/** One flat shape that turns into the next one. */
export function MorphingShape({
  shape,
  className,
}: {
  shape: FlatShapeName;
  className?: string;
}) {
  const pathReference = useRef<SVGPathElement>(null);
  const isStill = useReducedMotion();
  // React draws the first shape only. GSAP does the rest.
  const [first] = useState(shape);
  useGSAP(
    () => {
      gsap.to(pathReference.current, {
        morphSVG: flatShapes[shape],
        duration: isStill ? 0 : SECONDS,
        ease: "power3.inOut",
        overwrite: true,
      });
    },
    { dependencies: [shape, isStill] },
  );
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${FLAT_SHAPE_SIZE} ${FLAT_SHAPE_SIZE}`}
      fill="currentColor"
      className={className}
    >
      <path ref={pathReference} d={flatShapes[first]} />
    </svg>
  );
}
