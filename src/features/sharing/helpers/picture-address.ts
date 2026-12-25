import type { AssistantKey } from "@/configuration/assistants";
import type { PublicPageKey } from "@/configuration/public-pages";

/** What a picture for a shared link is about. */
export type PictureKey = PublicPageKey | AssistantKey;

const FILE_ENDING = ".png";

export const PICTURE_SIZE = { width: 1200, height: 630 };

/** Some apps only accept addresses that end like a file. */
export function createPictureFileName(
  key: PictureKey,
): string {
  return `${key}${FILE_ENDING}`;
}

export function createPictureAddress(
  key: PictureKey,
): string {
  return `/sharing-images/${createPictureFileName(key)}`;
}

export function readPictureKey(fileName: string): string {
  return fileName.endsWith(FILE_ENDING)
    ? fileName.slice(0, -FILE_ENDING.length)
    : "";
}
