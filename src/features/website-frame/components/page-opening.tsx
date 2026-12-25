import type { ReactNode } from "react";

import { IsometricDiagram } from "@/components/shapes/isometric-diagram";
import type { MenuPageKey } from "@/configuration/public-pages";

import { OpeningLayer } from "./opening-layer";

const ACTIVE_LAYER_BY_PAGE: Record<MenuPageKey, number> = {
  howItWorks: 1,
  assistants: 3,
  documentation: 2,
  trust: 1,
  status: 3,
  commandLine: 0,
  connectorReference: 3,
  apiReference: 2,
};

/** Opening banner with a crisp projected isometric stack. */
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
        <IsometricDiagram
          activeIndex={ACTIVE_LAYER_BY_PAGE[pageKey]}
        />
      }
    >
      {children}
    </OpeningLayer>
  );
}
