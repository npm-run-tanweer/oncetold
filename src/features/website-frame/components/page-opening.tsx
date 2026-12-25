import type { ReactNode } from "react";

import { pageShapes } from "@/components/shapes/flat-shapes";
import { ScrolledShape } from "@/components/shapes/scrolled-shape";
import type { MenuPageKey } from "@/configuration/public-pages";

import { findNextPage } from "../helpers/find-next-page";
import { OpeningLayer } from "./opening-layer";

/**
 * The first screen of a page, with the page's own shape.
 * It turns into the next page's as you leave it.
 */
export function PageOpening({
  pageKey,
  title,
  text,
  children,
}: {
  pageKey: MenuPageKey;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <OpeningLayer
      title={title}
      text={text}
      picture={
        <ScrolledShape
          from={pageShapes[pageKey]}
          to={pageShapes[findNextPage(pageKey)]}
          start="top top"
          end="bottom top"
          isFirstAtRest
          className="size-full overflow-visible text-accent"
        />
      }
    >
      {children}
    </OpeningLayer>
  );
}
