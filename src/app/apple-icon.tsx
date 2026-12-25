import { ImageResponse } from "next/og";

import {
  BRAND_INK,
  BRAND_MARK_QUARTERS,
  BRAND_MARK_SIZE,
  BRAND_MARK_TOLD,
  BRAND_PAPER,
  BRAND_VIOLET,
} from "@/configuration/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const MARK_SIZE = 112;

/** Our logo for the home screen of a phone. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        backgroundColor: BRAND_INK,
      }}
    >
      <svg
        width={MARK_SIZE}
        height={MARK_SIZE}
        viewBox={`0 0 ${BRAND_MARK_SIZE} ${BRAND_MARK_SIZE}`}
      >
        <path
          d={BRAND_MARK_QUARTERS.join("")}
          fill={BRAND_PAPER}
        />
        <path d={BRAND_MARK_TOLD} fill={BRAND_VIOLET} />
      </svg>
    </div>,
    size,
  );
}
