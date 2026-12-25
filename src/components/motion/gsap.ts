import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin, useGSAP);
// The address bar of a phone changes the height all the
// time. That must not start a scene again.
ScrollTrigger.config({ ignoreMobileResize: true });

export { useGSAP } from "@gsap/react";
export { gsap } from "gsap";
export { ScrollTrigger } from "gsap/ScrollTrigger";

/** Scenes only move for people who are fine with that. */
export const MOTION_ALLOWED =
  "(prefers-reduced-motion: no-preference)";
