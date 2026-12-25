import { readFile } from "node:fs/promises";
import path from "node:path";

import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";

import { assistants } from "@/configuration/assistants";
import { publicPages } from "@/configuration/public-pages";
import { SharingPicture } from "@/features/sharing/components/sharing-picture";
import {
  createPictureFileName,
  PICTURE_SIZE,
  type PictureKey,
  readPictureKey,
} from "@/features/sharing/helpers/picture-address";

const PICTURE_KEYS = [
  ...Object.keys(publicPages),
  ...Object.keys(assistants),
] as PictureKey[];

const FONT_FILE = path.join(
  process.cwd(),
  "node_modules/geist/dist/fonts/geist-sans/Geist-Medium.ttf",
);

// All pictures are drawn once, while building.
export const dynamic = "force-static";

export function generateStaticParams() {
  return PICTURE_KEYS.map((key) => ({
    fileName: createPictureFileName(key),
  }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/sharing-images/[fileName]">,
): Promise<Response> {
  const { fileName } = await params;
  const pictureKey = PICTURE_KEYS.find(
    (key) => key === readPictureKey(fileName),
  );
  if (!pictureKey) notFound();
  return new ImageResponse(
    <SharingPicture pictureKey={pictureKey} />,
    {
      ...PICTURE_SIZE,
      fonts: [
        {
          name: "Geist",
          data: await readFile(FONT_FILE),
          weight: 500,
          style: "normal",
        },
      ],
    },
  );
}
