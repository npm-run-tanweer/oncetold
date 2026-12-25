import type { Metadata } from "next";

import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { product } from "@/configuration/product";
import {
  type PublicPageKey,
  publicPages,
} from "@/configuration/public-pages";
import { websitePages } from "@/configuration/website-pages";

import {
  createPictureAddress,
  PICTURE_SIZE,
  type PictureKey,
} from "./picture-address";

/** The tags that a page needs in every app it is shared in. */
export function createPageMetadata(
  pageKey: PublicPageKey,
): Metadata {
  const { address, title, description } =
    publicPages[pageKey];
  return createMetadata({
    address,
    title:
      pageKey === "landing"
        ? `${product.name}: ${title}`
        : `${title} | ${product.name}`,
    description,
    pictureKey: pageKey,
  });
}

export function createGuideMetadata(
  assistantKey: AssistantKey,
): Metadata {
  const { name } = assistants[assistantKey];
  return createMetadata({
    address: websitePages.publicGuide(assistantKey),
    title: `Connect ${name} | ${product.name}`,
    description: `Every step to connect ${name} to ${product.name}, so it knows what you told your other AI assistants.`,
    pictureKey: assistantKey,
  });
}

function createMetadata({
  address,
  title,
  description,
  pictureKey,
}: {
  address: string;
  title: string;
  description: string;
  pictureKey: PictureKey;
}): Metadata {
  const picture = {
    ...PICTURE_SIZE,
    url: createPictureAddress(pictureKey),
    alt: title,
    type: "image/png",
  };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: address },
    openGraph: {
      type: "website",
      siteName: product.name,
      locale: "en_US",
      url: address,
      title,
      description,
      images: [picture],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [picture],
    },
  };
}
