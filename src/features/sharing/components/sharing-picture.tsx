import type { ReactNode } from "react";

import {
  FLAT_SHAPE_SIZE,
  flatShapes,
  pageShapes,
} from "@/components/shapes/flat-shapes";
import {
  ASSISTANT_LOGO_PATHS,
  ASSISTANT_LOGO_SIZE,
} from "@/configuration/assistant-logos";
import {
  type AssistantKey,
  assistants,
  CHAT_ASSISTANTS,
} from "@/configuration/assistants";
import {
  BRAND_BORDER,
  BRAND_INK,
  BRAND_MARK_QUARTERS,
  BRAND_MARK_SIZE,
  BRAND_MARK_TOLD,
  BRAND_PANEL,
  BRAND_PAPER,
  BRAND_VIOLET,
  PICTURE_COLOURS,
} from "@/configuration/brand";
import { product } from "@/configuration/product";
import { publicPages } from "@/configuration/public-pages";
import { openingTexts } from "@/features/landing/content/opening";

import type { PictureKey } from "../helpers/picture-address";

const EDGE = 64;

/**
 * The picture that comes with a shared link. It is drawn
 * without a browser, so every size is written out and
 * colours can't come from the style sheet.
 */
export function SharingPicture({
  pictureKey,
}: {
  pictureKey: PictureKey;
}) {
  if (pictureKey === "landing") return <LandingPicture />;
  if (Object.hasOwn(assistants, pictureKey)) {
    return (
      <GuidePicture
        assistantKey={pictureKey as AssistantKey}
      />
    );
  }
  const shape =
    pageShapes[pictureKey as keyof typeof pageShapes];
  const { title } =
    publicPages[pictureKey as keyof typeof publicPages];
  return (
    <Layer title={title}>
      <svg
        width={430}
        height={430}
        viewBox={`0 0 ${FLAT_SHAPE_SIZE} ${FLAT_SHAPE_SIZE}`}
      >
        <path d={flatShapes[shape]} fill={BRAND_VIOLET} />
      </svg>
    </Layer>
  );
}

function LandingPicture() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        height: "100%",
        padding: EDGE,
        backgroundColor: BRAND_INK,
        color: BRAND_PAPER,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 680,
          height: "100%",
        }}
      >
        <Name />
        <Title lines={openingTexts.title} />
        <div style={{ display: "flex", gap: 14 }}>
          {CHAT_ASSISTANTS.map((key) => (
            <div
              key={key}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 72,
                height: 72,
                borderRadius: 10,
                border: `2px solid ${BRAND_BORDER}`,
                backgroundColor: BRAND_PANEL,
              }}
            >
              <Logo assistantKey={key} size={38} />
            </div>
          ))}
        </div>
      </div>
      <Mark size={390} />
    </div>
  );
}

function GuidePicture({
  assistantKey,
}: {
  assistantKey: AssistantKey;
}) {
  const { name } = assistants[assistantKey];
  return (
    <Layer title={`Connect ${name}`}>
      <Logo assistantKey={assistantKey} size={420} />
    </Layer>
  );
}

/** A title, and a large flat shape. */
function Layer({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        height: "100%",
        padding: EDGE,
        backgroundColor: BRAND_PANEL,
        color: BRAND_PAPER,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 560,
          height: "100%",
        }}
      >
        <Name />
        <Title lines={[title]} />
      </div>
      {children}
    </div>
  );
}

function Title({ lines }: { lines: readonly string[] }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        fontSize: 90,
        lineHeight: 1,
        letterSpacing: "-0.055em",
      }}
    >
      {lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  );
}

function Name() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        fontSize: 38,
        letterSpacing: "-0.03em",
      }}
    >
      <Mark size={44} />
      {product.name}
    </div>
  );
}

function Mark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${BRAND_MARK_SIZE} ${BRAND_MARK_SIZE}`}
    >
      <path
        d={BRAND_MARK_QUARTERS.join("")}
        fill={BRAND_PAPER}
      />
      <path d={BRAND_MARK_TOLD} fill={BRAND_VIOLET} />
    </svg>
  );
}

function Logo({
  assistantKey,
  size,
}: {
  assistantKey: AssistantKey;
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${ASSISTANT_LOGO_SIZE} ${ASSISTANT_LOGO_SIZE}`}
    >
      <path
        d={ASSISTANT_LOGO_PATHS[assistantKey]}
        fill={
          PICTURE_COLOURS[assistants[assistantKey].colour]
        }
        fillRule="evenodd"
      />
    </svg>
  );
}
