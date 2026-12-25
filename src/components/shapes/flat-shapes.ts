import type { MenuPageKey } from "@/configuration/public-pages";

export const FLAT_SHAPE_SIZE = 24;

/**
 * Flat shapes in a box of 24 by 24. Each one is a single
 * outline, so that any of them can turn into another.
 */
export const flatShapes = {
  stairs: "M2 22V15.5H8.5V10H15V4H22V22Z",
  speech:
    "M6 2.5H18A4 4 0 0 1 22 6.5V13A4 4 0 0 1 18 17H12.5L6 22V17A4 4 0 0 1 2 13V6.5A4 4 0 0 1 6 2.5Z",
  answer:
    "M6 2.5H18A4 4 0 0 1 22 6.5V13A4 4 0 0 1 18 17V22L11.5 17H6A4 4 0 0 1 2 13V6.5A4 4 0 0 1 6 2.5Z",
  page: "M5 1.5H14L20.5 8V20.5A2 2 0 0 1 18.5 22.5H5A2 2 0 0 1 3 20.5V3.5A2 2 0 0 1 5 1.5Z",
  exchange: "M8.5 4V9H15.5V4L23 12L15.5 20V15H8.5V20L1 12Z",
  prompt: "M3.5 5.5L8 1.5L20.5 12L8 22.5L3.5 18.5L11 12Z",
  plug: "M6.5 1H10V6H14V1H17.5V6H21V12A8.5 8.5 0 0 1 14 20.3V23H10V20.3A8.5 8.5 0 0 1 3 12V6H6.5Z",
  pulse:
    "M1 13.5V10H6L9.6 1.5L14.6 15.5L16.4 10H23V13.5H18.8L14.6 22.5L9.6 9.5L8.2 13.5Z",
  shield:
    "M12 1L21 4.5V11.5C21 17.5 17 21 12 23C7 21 3 17.5 3 11.5V4.5Z",
} as const;

export type FlatShapeName = keyof typeof flatShapes;

/** The shape that stands for each page. */
export const pageShapes: Record<
  MenuPageKey,
  FlatShapeName
> = {
  howItWorks: "stairs",
  assistants: "speech",
  documentation: "page",
  apiReference: "exchange",
  commandLine: "prompt",
  connectorReference: "plug",
  status: "pulse",
  trust: "shield",
};
